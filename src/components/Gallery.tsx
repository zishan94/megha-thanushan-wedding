import { useState, useRef } from 'react'
import { Download, CheckCheck, Square, X } from 'lucide-react'
import Lightbox from './Lightbox'
import { SmallLotus } from './Mandala'
import { useToast } from '../hooks/useToast'
import type { Photo } from '../App'

interface Props {
  photos: Photo[]
  onRemove: (ids: string[]) => void
}

export default function Gallery({ photos, onRemove: _onRemove }: Props) {
  const toast = useToast()
  const [lightboxIdx, setLightboxIdx] = useState<number|null>(null)
  const [selected, setSelected]       = useState<Set<string>>(new Set())
  const [selectMode, setSelectMode]   = useState(false)
  const pressTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  /* ── select helpers ── */
  const toggle = (id: string) => {
    setSelected(p => { const n=new Set(p); n.has(id)?n.delete(id):n.add(id); return n })
  }
  const enterSelect = (id: string) => {
    if ('vibrate' in navigator) navigator.vibrate(30)
    setSelectMode(true)
    setSelected(new Set([id]))
  }
  const exitSelect = () => { setSelectMode(false); setSelected(new Set()) }
  const allOn = selected.size === photos.length

  /* ── download ── */
  const downloadPhoto = (photo: Photo) => {
    const a = document.createElement('a')
    a.href = photo.url; a.download = photo.name || 'photo.jpg'
    document.body.appendChild(a); a.click(); document.body.removeChild(a)
    toast('Photo saved! 🌸')
  }

  const downloadSelected = () => {
    photos.filter(p => selected.has(p.id)).forEach(p => downloadPhoto(p))
    exitSelect()
  }

  const downloadAll = () => {
    photos.forEach(p => downloadPhoto(p))
    toast(`All ${photos.length} photos saved! 🌸`)
  }

  /* ── touch long-press ── */
  const startPress = (id: string) => {
    pressTimer.current = setTimeout(() => enterSelect(id), 480)
  }
  const endPress = () => clearTimeout(pressTimer.current)

  /* ── tap ── */
  const handleTap = (photo: Photo, idx: number) => {
    if (selectMode) { toggle(photo.id) }
    else { setLightboxIdx(idx) }
  }

  return (
    <>
      {/* ── Header row ── */}
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <SmallLotus size={22}/>
          <span className="font-serif text-lg" style={{color:'#7B1C1C'}}>Memories</span>
          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full"
            style={{background:'linear-gradient(135deg,#C9A540,#E2C46B)',color:'#5A1010'}}>
            {photos.length}
          </span>
        </div>

        {!selectMode ? (
          <div className="flex gap-2">
            <button onClick={downloadAll}
              className="flex items-center gap-1 px-3 py-2 rounded-xl text-sm font-semibold active:scale-95 transition-transform"
              style={{background:'linear-gradient(135deg,#7B1C1C,#9B2626)',color:'#F5E8C0',
                boxShadow:'0 3px 10px rgba(123,28,28,0.3)'}}>
              <Download size={14}/> All
            </button>
            <button onClick={() => setSelectMode(true)}
              className="flex items-center gap-1 px-3 py-2 rounded-xl text-sm font-semibold active:scale-95 transition-transform"
              style={{background:'#F5E8C0',color:'#7B1C1C',border:'1.5px solid #C9A540'}}>
              Select
            </button>
          </div>
        ) : (
          <div className="flex gap-2">
            <button onClick={allOn ? () => setSelected(new Set()) : () => setSelected(new Set(photos.map(p=>p.id)))}
              className="flex items-center gap-1 px-3 py-2 rounded-xl text-sm font-semibold active:scale-95"
              style={{background:'#F5E8C0',color:'#7B1C1C',border:'1.5px solid #C9A540'}}>
              {allOn ? <Square size={14}/> : <CheckCheck size={14}/>}
              {allOn ? 'None':'All'}
            </button>
            <button onClick={exitSelect}
              className="p-2 rounded-xl active:scale-95"
              style={{background:'#F5E8C0',color:'#9B2626',border:'1.5px solid rgba(155,38,38,0.25)'}}>
              <X size={16}/>
            </button>
          </div>
        )}
      </div>

      {selectMode && (
        <p className="text-center text-xs pb-2" style={{color:'#C9A540'}}>
          {selected.size === 0 ? 'Tap photos to select' : `${selected.size} selected`}
        </p>
      )}

      {/* ── Masonry grid ── */}
      <div className="px-2 pb-28" style={{columns:'2 160px',columnGap:'8px'}}>
        {photos.map((photo, idx) => {
          const isSelected = selected.has(photo.id)
          return (
            <div
              key={photo.id}
              className="photo-card relative mb-2 rounded-xl overflow-hidden cursor-pointer"
              style={{
                breakInside: 'avoid',
                border: `2.5px solid ${isSelected ? '#C9A540' : 'transparent'}`,
                animationDelay: `${idx * 35}ms`,
              } as React.CSSProperties}
              onClick={() => handleTap(photo, idx)}
              onMouseDown={() => startPress(photo.id)}
              onMouseUp={endPress}
              onTouchStart={() => startPress(photo.id)}
              onTouchEnd={endPress}
              onTouchMove={endPress}
            >
              {/* Thumbnail for display, full URL only on download */}
              <img
                src={photo.thumbUrl || photo.url} alt={photo.name} loading="lazy"
                className="w-full h-auto block"
              />

              {/* Selection tint overlay — absolutely positioned, no layout impact */}
              <div
                className="absolute inset-0 pointer-events-none transition-opacity duration-150"
                style={{
                  background: 'rgba(201,165,64,0.18)',
                  opacity: isSelected ? 1 : 0,
                }}
              />

              {/* Checkbox — visible when selectMode OR selected */}
              {(selectMode || isSelected) && (
                <div className="absolute top-2 left-2 pointer-events-none">
                  <div className={`check-ring ${isSelected ? 'on' : ''}`}>
                    {isSelected && (
                      <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                        <path d="M2 6.5L5.2 9.5L11 3.5" stroke="#5A1010" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    )}
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* ── Floating action bar (select mode) ── */}
      <div className={`slide-up ${selectMode && selected.size > 0 ? 'open' : ''} fixed bottom-0 left-0 right-0 z-40 px-3 pb-safe pt-2`}>
        <div className="rounded-2xl overflow-hidden"
          style={{background:'linear-gradient(135deg,#5A1010,#7B1C1C)',boxShadow:'0 -4px 30px rgba(90,16,16,0.45)'}}>
          <div className="flex items-center gap-2 p-3">
            <span className="flex-1 font-sans text-xs font-semibold" style={{color:'#E2C46B'}}>
              {selected.size} photo{selected.size !== 1 ? 's' : ''} selected
            </span>
            <button onClick={downloadSelected}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-bold active:scale-95"
              style={{background:'linear-gradient(135deg,#C9A540,#E2C46B)',color:'#5A1010',
                boxShadow:'0 3px 12px rgba(201,165,64,0.3)'}}>
              <Download size={14}/> Save ({selected.size})
            </button>
          </div>
        </div>
      </div>

      {/* ── Lightbox ── */}
      {lightboxIdx !== null && (
        <Lightbox
          photos={photos}
          index={lightboxIdx}
          onClose={() => setLightboxIdx(null)}
          onNav={setLightboxIdx}
          onDownload={downloadPhoto}
        />
      )}
    </>
  )
}
