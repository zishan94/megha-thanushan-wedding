import { SmallLotus } from './Mandala'

export default function Header() {
  return (
    <header className="relative overflow-hidden pt-safe" style={{
      background: 'linear-gradient(160deg,#5A1010 0%,#7B1C1C 50%,#8B2020 100%)',
    }}>
      {/* Top gold line */}
      <div className="h-[2px] w-full" style={{background:'linear-gradient(90deg,transparent,#E2C46B,#C9A540,#E2C46B,transparent)'}}/>

      {/* Radial glows */}
      <div className="absolute top-0 left-0 w-48 h-48 pointer-events-none opacity-[0.12]"
        style={{background:'radial-gradient(circle at 0 0,#E2C46B,transparent 65%)'}}/>
      <div className="absolute top-0 right-0 w-48 h-48 pointer-events-none opacity-[0.12]"
        style={{background:'radial-gradient(circle at 100% 0,#E2C46B,transparent 65%)'}}/>

      {/* Dot grid */}
      <div className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{backgroundImage:'radial-gradient(circle,#E2C46B 1px,transparent 1px)',backgroundSize:'20px 20px'}}/>

      <div className="relative z-10 px-4 pt-8 pb-4 text-center">
        <div className="text-3xl mb-2 float-anim select-none">🪔</div>
        <p className="font-display text-[10px] tracking-[0.4em] uppercase mb-2" style={{color:'#E2C46B',opacity:.75}}>
          The Wedding of
        </p>
        <h1 className="font-serif leading-none select-none"
          style={{color:'#F5E8C0',textShadow:'0 2px 20px rgba(0,0,0,0.4)'}}>
          <span className="gold-shimmer block" style={{fontSize:'clamp(2.4rem,11vw,4rem)',fontWeight:700}}>Megha</span>
          <span className="block" style={{color:'#E2C46B',fontSize:'clamp(0.9rem,4vw,1.5rem)',fontWeight:300,letterSpacing:'0.35em',margin:'2px 0'}}>
            &amp;
          </span>
          <span className="gold-shimmer block" style={{fontSize:'clamp(2.4rem,11vw,4rem)',fontWeight:700}}>Thanushan</span>
        </h1>
        <div className="flex items-center justify-center gap-3 mt-3 mb-2">
          <SmallLotus size={22}/>
          <span style={{color:'#C9A540',fontSize:12,opacity:.7,letterSpacing:6}}>❁ ✦ ❁</span>
          <SmallLotus size={22}/>
        </div>
        <p className="font-display italic text-base" style={{color:'#F5E8C0',opacity:.8}}>
          Share Your Precious Memories
        </p>
      </div>

      {/* Wave bottom */}
      <div className="relative -mb-px">
        <svg viewBox="0 0 800 44" preserveAspectRatio="none" className="w-full block" style={{height:44}}>
          <path d="M0,28 Q200,-2 400,20 Q600,42 800,12 L800,44 L0,44Z" fill="#FDF5E8"/>
        </svg>
        <svg viewBox="0 0 800 44" preserveAspectRatio="none" className="w-full block absolute top-0 left-0" style={{height:44}}>
          <defs>
            <linearGradient id="wg" x1="0%" x2="100%">
              <stop offset="0%"   stopColor="#C9A540" stopOpacity="0"/>
              <stop offset="35%"  stopColor="#E2C46B" stopOpacity=".7"/>
              <stop offset="65%"  stopColor="#E2C46B" stopOpacity=".7"/>
              <stop offset="100%" stopColor="#C9A540" stopOpacity="0"/>
            </linearGradient>
          </defs>
          <path d="M0,28 Q200,-2 400,20 Q600,42 800,12" fill="none" stroke="url(#wg)" strokeWidth="1.5"/>
        </svg>
      </div>
    </header>
  )
}
