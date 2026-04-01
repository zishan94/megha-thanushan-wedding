import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'

type Kind = 'success' | 'error' | 'info'
interface Toast { id: number; msg: string; kind: Kind; out?: boolean }

const Ctx = createContext<(msg: string, kind?: Kind) => void>(() => {})

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const show = useCallback((msg: string, kind: Kind = 'success') => {
    const id = Date.now()
    setToasts(p => [...p, { id, msg, kind }])
    setTimeout(() => {
      setToasts(p => p.map(t => t.id === id ? { ...t, out: true } : t))
      setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 300)
    }, 2800)
  }, [])

  const icon = (k: Kind) => k === 'success' ? '✓' : k === 'error' ? '✕' : 'ℹ'
  const bg   = (k: Kind) => k === 'success'
    ? 'linear-gradient(135deg,#2D6A2D,#3A8A3A)'
    : k === 'error'
      ? 'linear-gradient(135deg,#8A1C1C,#B22222)'
      : 'linear-gradient(135deg,#5A1010,#7B1C1C)'

  return (
    <Ctx.Provider value={show}>
      {children}
      <div className="fixed top-4 left-0 right-0 z-[999] flex flex-col items-center gap-2 px-4 pointer-events-none">
        {toasts.map(t => (
          <div key={t.id} className={`${t.out ? 'toast-out' : 'toast-in'} pointer-events-auto`}
            style={{
              background: bg(t.kind),
              color: 'white',
              borderRadius: '14px',
              padding: '12px 18px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              fontSize: '14px',
              fontWeight: 500,
              boxShadow: '0 6px 24px rgba(0,0,0,0.25)',
              maxWidth: '340px',
              width: '100%',
            }}>
            <span style={{
              width:22,height:22,borderRadius:'50%',
              background:'rgba(255,255,255,0.2)',
              display:'flex',alignItems:'center',justifyContent:'center',
              fontWeight:700,fontSize:12,flexShrink:0
            }}>{icon(t.kind)}</span>
            {t.msg}
          </div>
        ))}
      </div>
    </Ctx.Provider>
  )
}

export const useToast = () => useContext(Ctx)
