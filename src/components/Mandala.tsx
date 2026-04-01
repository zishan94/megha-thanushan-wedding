export function SmallLotus({ size = 24, className = '' }: { size?: number; className?: string }) {
  const c = size / 2
  const r = size * 0.25
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className={className}>
      {[0,45,90,135,180,225,270,315].map((a, i) => (
        <ellipse key={i}
          cx={c + Math.sin(a*Math.PI/180)*r}
          cy={c - Math.cos(a*Math.PI/180)*r}
          rx={size*0.085} ry={size*0.21}
          transform={`rotate(${a},${c+Math.sin(a*Math.PI/180)*r},${c-Math.cos(a*Math.PI/180)*r})`}
          fill="#C9A540" opacity=".78"
        />
      ))}
      <circle cx={c} cy={c} r={size*0.12} fill="#E2C46B"/>
      <circle cx={c} cy={c} r={size*0.055} fill="#7B1C1C"/>
    </svg>
  )
}
