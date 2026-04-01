import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { ImagePlus, Loader2, CheckCircle } from 'lucide-react'

interface Props {
  onUpload: (files: File[]) => Promise<void>
}

export default function UploadZone({ onUpload }: Props) {
  const [state, setState] = useState<'idle'|'uploading'|'done'>('idle')
  const [count, setCount] = useState(0)
  const onDrop = useCallback(async (files: File[]) => {
    if (!files.length) return
    setCount(files.length); setState('uploading')
    await onUpload(files)
    setState('done')
    setTimeout(() => setState('idle'), 2800)
  }, [onUpload])

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop, accept:{'image/*':[]}, multiple:true, noClick:true,
  })

  return (
    <section className="px-4 pt-3 pb-1 max-w-lg mx-auto">
      <div
        {...getRootProps()}
        className={`upload-zone rounded-2xl p-5 text-center ${isDragActive?'drag-active':''}`}
        style={{background:'linear-gradient(135deg,#FDF5E8,#FAF0D8)'}}
      >
        <input {...getInputProps()} />

        {state==='uploading' ? (
          <div className="flex flex-col items-center gap-3 py-3">
            <Loader2 size={38} className="animate-spin" style={{color:'#C9A540'}}/>
            <div>
              <p className="font-serif text-lg" style={{color:'#7B1C1C'}}>
                Uploading {count} photo{count!==1?'s':''}…
              </p>
              <p className="text-xs mt-1" style={{color:'#9B2626',opacity:.55}}>
                Everyone will see them in a moment
              </p>
            </div>
          </div>
        ) : state==='done' ? (
          <div className="flex flex-col items-center gap-2 py-3">
            <CheckCircle size={38} style={{color:'#3A8A3A'}}/>
            <p className="font-serif text-lg" style={{color:'#3A8A3A'}}>
              {count} photo{count!==1?'s':''} shared 🌸
            </p>
          </div>
        ) : isDragActive ? (
          <div className="flex flex-col items-center gap-2 py-3">
            <ImagePlus size={40} style={{color:'#C9A540'}}/>
            <p className="font-serif text-lg" style={{color:'#7B1C1C'}}>Drop here ✨</p>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            {/* Icon */}
            <div className="p-3.5 rounded-2xl flex-shrink-0"
              style={{background:'linear-gradient(135deg,#F5E8C0,#FAF0D8)',border:'1.5px solid #C9A540'}}>
              <ImagePlus size={30} style={{color:'#7B1C1C'}}/>
            </div>
            {/* Text + button */}
            <div className="flex-1 text-left">
              <p className="font-serif text-base font-semibold" style={{color:'#7B1C1C'}}>Share a memory</p>
              <p className="text-xs mt-0.5" style={{color:'#9B2626',opacity:.55}}>
                JPG · PNG · HEIC · WebP
              </p>
            </div>
            <button
              onClick={open}
              className="flex-shrink-0 px-4 py-3 rounded-xl font-bold text-sm active:scale-95 transition-transform"
              style={{background:'linear-gradient(135deg,#7B1C1C,#9B2626)',color:'#F5E8C0',
                boxShadow:'0 4px 14px rgba(123,28,28,0.35)'}}>
              📷 Add
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
