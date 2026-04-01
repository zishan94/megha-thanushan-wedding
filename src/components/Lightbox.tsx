import { useEffect } from 'react'
import { X, Download, ChevronLeft, ChevronRight, Share2 } from 'lucide-react'
import { useSwipe } from '../hooks/useSwipe'
import type { Photo } from '../App'

interface Props {
  photos: Photo[]
  index: number
  onClose: () => void
  onNav: (i: number) => void
  onDownload: (photo: Photo) => void
}

export default function Lightbox({ photos, index, onClose, onNav, onDownload }: Props) {
  const photo = photos[index]

  // Keyboard nav
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft')  onNav((index - 1 + photos.length) % photos.length)
      if (e.key === 'ArrowRight') onNav((index + 1) % photos.length)
      if (e.key === 'Escape')     onClose()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [index, photos.length, onClose, onNav])

  // Prevent body scroll
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  const swipe = useSwipe(
    () => onNav((index + 1) % photos.length),
    () => onNav((index - 1 + photos.length) % photos.length),
  )

  const handleShare = async () => {
    if (navigator.share) {
      try {
        const res  = await fetch(photo.url)
        const blob = await res.blob()
        const file = new File([blob], photo.name, { type: blob.type })
        await navigator.share({ files: [file], title: 'Megha & Thanushan Wedding' })
      } catch {
        // user cancelled or not supported
      }
    } else {
      onDownload(photo)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col" style={{background:'rgba(0,0,0,0.96)'}}>
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-3 pt-safe flex-shrink-0"
        style={{background:'linear-gradient(180deg,rgba(0,0,0,0.7),transparent)'}}>
        <button onClick={onClose} className="p-2 rounded-full active:scale-90"
          style={{background:'rgba(255,255,255,0.1)',color:'white'}}>
          <X size={20}/>
        </button>
        <span className="font-serif italic text-sm" style={{color:'#C9A540',opacity:.85}}>
          {index+1} / {photos.length}
        </span>
        <button onClick={handleShare} className="p-2 rounded-full active:scale-90"
          style={{background:'rgba(255,255,255,0.1)',color:'white'}}>
          <Share2 size={20}/>
        </button>
      </div>

      {/* Image area with swipe */}
      <div className="flex-1 flex items-center justify-center relative overflow-hidden px-1"
        {...swipe}>
        {/* Prev arrow */}
        {photos.length > 1 && (
          <button onClick={() => onNav((index-1+photos.length)%photos.length)}
            className="absolute left-2 z-10 p-3 rounded-full active:scale-90 hidden sm:flex"
            style={{background:'rgba(255,255,255,0.1)',color:'white'}}>
            <ChevronLeft size={26}/>
          </button>
        )}

        <img
          key={photo.id}
          src={photo.url}
          alt={photo.name}
          className="max-w-full max-h-full object-contain rounded-lg fade-up"
          style={{maxHeight:'calc(100vh - 160px)',boxShadow:'0 0 60px rgba(201,165,64,0.1)'}}
          draggable={false}
        />

        {/* Next arrow */}
        {photos.length > 1 && (
          <button onClick={() => onNav((index+1)%photos.length)}
            className="absolute right-2 z-10 p-3 rounded-full active:scale-90 hidden sm:flex"
            style={{background:'rgba(255,255,255,0.1)',color:'white'}}>
            <ChevronRight size={26}/>
          </button>
        )}

        {/* Swipe dots indicator */}
        {photos.length > 1 && (
          <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-1.5">
            {photos.map((_,i) => (
              <div key={i} onClick={() => onNav(i)} className="cursor-pointer transition-all"
                style={{
                  width: i===index ? 20 : 6,
                  height: 6,
                  borderRadius: 3,
                  background: i===index ? '#C9A540' : 'rgba(255,255,255,0.3)',
                }}/>
            ))}
          </div>
        )}
      </div>

      {/* Bottom action bar */}
      <div className="px-4 pb-safe pt-3 flex-shrink-0"
        style={{background:'linear-gradient(0deg,rgba(0,0,0,0.75),transparent)'}}>
        <button
          onClick={() => onDownload(photo)}
          className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl font-sans font-bold text-base active:scale-[.98] transition-transform"
          style={{background:'linear-gradient(135deg,#C9A540,#E2C46B)',color:'#5A1010',
            boxShadow:'0 4px 20px rgba(201,165,64,0.35)'}}>
          <Download size={20}/>
          Save Photo
        </button>
      </div>
    </div>
  )
}
