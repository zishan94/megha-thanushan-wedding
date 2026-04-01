import { useState, useCallback, useEffect } from 'react'
import Header from './components/Header'
import UploadZone from './components/UploadZone'
import Gallery from './components/Gallery'
import { SmallLotus } from './components/Mandala'
import { ToastProvider, useToast } from './hooks/useToast'

export interface Photo { id:string; name:string; url:string; thumbUrl?:string }

function Inner() {
  const toast = useToast()
  const [photos, setPhotos]   = useState<Photo[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(false)

  /* ── fetch ── */
  const fetchPhotos = useCallback(async () => {
    setError(false)
    try {
      const r = await fetch('/api/photos')
      setPhotos(await r.json())
    } catch { setError(true) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchPhotos() }, [fetchPhotos])

  /* ── SSE live updates ── */
  useEffect(() => {
    const es = new EventSource('/api/events')
    es.addEventListener('new-photos', e => {
      const added: Photo[] = JSON.parse((e as MessageEvent).data)
      setPhotos(prev => {
        const ids = new Set(prev.map(p => p.id))
        const fresh = added.filter(p => !ids.has(p.id))
        return fresh.length ? [...fresh, ...prev] : prev
      })
    })
    return () => es.close()
  }, [])

  /* ── upload ── */
  const handleUpload = useCallback(async (files: File[]) => {
    const form = new FormData()
    files.forEach(f => form.append('photos', f))
    try {
      const r = await fetch('/api/upload',{method:'POST',body:form})
      if (!r.ok) throw new Error()
      const added: Photo[] = await r.json()
      setPhotos(prev => {
        const ids = new Set(prev.map(p => p.id))
        return [...added.filter(p => !ids.has(p.id)), ...prev]
      })
      toast(`${added.length} photo${added.length!==1?'s':''} uploaded! 🌸`)
      setTimeout(()=>document.getElementById('gallery')?.scrollIntoView({behavior:'smooth'}),200)
    } catch { toast('Upload failed. Please try again.','error') }
  }, [toast])

  /* ── remove ── */
  const handleRemove = useCallback(async (ids: string[]) => {
    setPhotos(prev => prev.filter(p => !ids.includes(p.id)))
    await Promise.all(ids.map(id => fetch(`/api/photos/${id}`,{method:'DELETE'})))
  }, [])

  /* ── pull-to-refresh ── */
  useEffect(() => {
    let startY = 0, refreshing = false
    const onStart = (e: TouchEvent) => { startY = e.touches[0].clientY }
    const onEnd   = (e: TouchEvent) => {
      if (window.scrollY === 0 && e.changedTouches[0].clientY - startY > 80 && !refreshing) {
        refreshing = true; fetchPhotos().finally(()=>{ refreshing=false })
      }
    }
    window.addEventListener('touchstart', onStart, {passive:true})
    window.addEventListener('touchend',   onEnd,   {passive:true})
    return () => { window.removeEventListener('touchstart',onStart); window.removeEventListener('touchend',onEnd) }
  }, [fetchPhotos])

  return (
    <div className="min-h-screen" style={{background:'#FDF5E8'}}>
      <Header/>

      <main>
        {/* Upload zone */}
        <div className="pt-3">
          <UploadZone onUpload={handleUpload}/>
        </div>

        {/* Divider */}
        <div className="flex items-center gap-3 px-5 my-4">
          <div className="flex-1 h-px" style={{background:'linear-gradient(90deg,transparent,rgba(201,165,64,0.35))'}}/>
          <SmallLotus size={20}/>
          <div className="flex-1 h-px" style={{background:'linear-gradient(90deg,rgba(201,165,64,0.35),transparent)'}}/>
        </div>

        {/* Gallery */}
        <div id="gallery">
          {loading ? (
            <SkeletonGrid/>
          ) : error ? (
            <div className="text-center py-10 px-4">
              <p className="text-sm mb-3" style={{color:'#9B2626'}}>⚠️ Could not load photos</p>
              <button onClick={fetchPhotos}
                className="px-5 py-2.5 rounded-xl text-sm font-bold active:scale-95"
                style={{background:'#7B1C1C',color:'#F5E8C0'}}>
                Try Again
              </button>
            </div>
          ) : photos.length > 0 ? (
            <Gallery photos={photos} onRemove={() => {}} />
          ) : (
            <EmptyState/>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center py-8 px-4 pb-safe" style={{borderTop:'1px solid rgba(201,165,64,0.12)'}}>
        <p className="font-serif italic" style={{color:'#7B1C1C',opacity:.45,fontSize:15}}>
          With love — Megha & Thanushan 🌸
        </p>
      </footer>
    </div>
  )
}

function SkeletonGrid() {
  return (
    <div className="px-2" style={{columns:'2 160px',columnGap:'8px'}}>
      {Array.from({length:6}).map((_,i)=>(
        <div key={i} className="skeleton mb-2 rounded-xl" style={{height:[160,220,180,200,140,210][i]}}/>
      ))}
    </div>
  )
}

function EmptyState() {
  return (
    <div className="text-center py-14 px-6">
      <div className="flex justify-center gap-2 mb-4 opacity-25">
        <SmallLotus size={28}/><SmallLotus size={28}/><SmallLotus size={28}/>
      </div>
      <p className="font-display italic text-xl" style={{color:'#7B1C1C',opacity:.5}}>
        Be the first to share a memory
      </p>
      <p className="text-xs mt-2" style={{color:'#9B2626',opacity:.3}}>
        Long-press any photo to enter select mode
      </p>
    </div>
  )
}

export default function App() {
  return <ToastProvider><Inner/></ToastProvider>
}
