const express = require('express')
const multer  = require('multer')
const cors    = require('cors')
const path    = require('path')
const fs      = require('fs')
const sharp   = require('sharp')

const app        = express()
const PORT       = 3001
const UPLOAD_DIR  = path.join(__dirname, 'uploads')
const THUMB_DIR   = path.join(__dirname, 'uploads', '_thumbs')
const META_FILE  = path.join(UPLOAD_DIR, '_meta.json')

fs.mkdirSync(THUMB_DIR, { recursive: true })

// Ensure upload dirs exist
fs.mkdirSync(UPLOAD_DIR, { recursive: true })

// Load / save metadata (original filenames + upload order)
function loadMeta() {
  try { return JSON.parse(fs.readFileSync(META_FILE, 'utf8')) } catch { return [] }
}
function saveMeta(meta) {
  fs.writeFileSync(META_FILE, JSON.stringify(meta, null, 2))
}

// ── Migrate existing photos: generate missing thumbs ─────────
async function migrateExistingThumbs() {
  const meta = loadMeta()
  let changed = false
  for (const entry of meta) {
    const thumbName = `thumb_${entry.id.replace(/\.[^.]+$/, '')}.webp`
    const thumbPath = path.join(THUMB_DIR, thumbName)
    const srcPath   = path.join(UPLOAD_DIR, entry.id)
    if (!fs.existsSync(thumbPath) && fs.existsSync(srcPath)) {
      try {
        await sharp(srcPath).rotate().resize({ width: 600, withoutEnlargement: true }).webp({ quality: 72 }).toFile(thumbPath)
        console.log('  thumb:', thumbName)
      } catch (e) { console.error('  thumb fail:', entry.id, e.message) }
    }
    if (!entry.thumbUrl) {
      entry.thumbUrl = `/uploads/_thumbs/${thumbName}`
      changed = true
    }
  }
  if (changed) saveMeta(meta)
  console.log('✅  Thumbnail migration done')
}
migrateExistingThumbs()

app.use(cors())
app.use(express.json())

// Serve uploaded files
app.use('/uploads', express.static(UPLOAD_DIR))

// Multer: save with unique timestamp prefix
const storage = multer.diskStorage({
  destination: UPLOAD_DIR,
  filename: (req, file, cb) => {
    const safe = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_')
    cb(null, `${Date.now()}-${safe}`)
  },
})
const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100 MB per file
  fileFilter: (req, file, cb) => {
    cb(null, file.mimetype.startsWith('image/'))
  },
})

// ── GET /api/photos ──────────────────────────────────────────
app.get('/api/photos', (req, res) => {
  const meta = loadMeta()
  // Filter out files that were deleted from disk
  const alive = meta.filter(m => {
    try { fs.accessSync(path.join(UPLOAD_DIR, m.id)); return true } catch { return false }
  })
  if (alive.length !== meta.length) saveMeta(alive)
  res.json(alive.reverse()) // newest first
})

// ── POST /api/upload ─────────────────────────────────────────
app.post('/api/upload', upload.array('photos', 50), async (req, res) => {
  if (!req.files || !req.files.length) {
    return res.status(400).json({ error: 'No images received' })
  }
  const meta = loadMeta()

  const added = await Promise.all(req.files.map(async f => {
    const thumbName = `thumb_${f.filename.replace(/\.[^.]+$/, '')}.webp`
    const thumbPath = path.join(THUMB_DIR, thumbName)
    try {
      await sharp(f.path)
        .rotate()                     // auto-rotate from EXIF
        .resize({ width: 600, withoutEnlargement: true })
        .webp({ quality: 72 })
        .toFile(thumbPath)
    } catch (e) {
      console.error('Thumb generation failed for', f.filename, e.message)
    }
    return {
      id:       f.filename,
      name:     f.originalname,
      url:      `/uploads/${f.filename}`,
      thumbUrl: `/uploads/_thumbs/${thumbName}`,
    }
  }))

  saveMeta([...meta, ...added])
  broadcast('new-photos', added)
  res.json(added)
})

// ── DELETE /api/photos/:id ───────────────────────────────────
app.delete('/api/photos/:id', (req, res) => {
  const id   = path.basename(req.params.id) // prevent path traversal
  const file = path.join(UPLOAD_DIR, id)
  try { fs.unlinkSync(file) } catch {}
  const meta = loadMeta().filter(m => m.id !== id)
  saveMeta(meta)
  res.json({ ok: true })
})

// ── SSE: /api/events — push new-photo events to all clients ──
const clients = new Set()

app.get('/api/events', (req, res) => {
  res.set({
    'Content-Type':  'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection':    'keep-alive',
  })
  res.flushHeaders()
  res.write('data: connected\n\n')

  const heartbeat = setInterval(() => res.write(': ping\n\n'), 25000)
  clients.add(res)
  req.on('close', () => { clearInterval(heartbeat); clients.delete(res) })
})

function broadcast(event, data) {
  const msg = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`
  clients.forEach(c => c.write(msg))
}


app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n🌸  Wedding photo server running`)
  console.log(`   Local:   http://localhost:${PORT}`)
  const nets = require('os').networkInterfaces()
  Object.values(nets).flat().filter(n => n.family === 'IPv4' && !n.internal)
    .forEach(n => console.log(`   Network: http://${n.address}:${PORT}`))
  console.log()
})
