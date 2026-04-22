// Named thumbnail exports extracted from inexsec_news_thumbnail_design_set.jsx
// Each renders at whatever size the container dictates via width/height 100%

const Grid = () => (
  <>
    {[80, 140, 200, 260, 320].map((v, i) => (
      <g key={i}>
        <line x1={v} y1="56" x2={v} y2="344" stroke="white" opacity="0.035" />
        <line x1="56" y1={v} x2="344" y2={v} stroke="white" opacity="0.035" />
      </g>
    ))}
  </>
)

export function AITechThumbnail() {
  return (
    <svg viewBox="0 0 400 400" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="bgFadeA" cx="50%" cy="50%" r="65%">
          <stop offset="0%" stopColor="#1A1228" />
          <stop offset="100%" stopColor="#0C0A14" />
        </radialGradient>
        <radialGradient id="aiCore" cx="50%" cy="50%" r="52%">
          <stop offset="0%" stopColor="#9B5FFF" stopOpacity="1" />
          <stop offset="45%" stopColor="#7B2FFF" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#6500FF" stopOpacity="0" />
        </radialGradient>
        <filter id="blurA"><feGaussianBlur stdDeviation="14" /></filter>
      </defs>
      <rect width="400" height="400" fill="url(#bgFadeA)" />
      <Grid />
      <circle cx="200" cy="200" r="96" fill="url(#aiCore)" filter="url(#blurA)" opacity="1" />
      <rect x="164" y="164" width="72" height="72" rx="16" fill="none" stroke="#A87AFF" strokeWidth="2" opacity="1" />
      <rect x="178" y="178" width="44" height="44" rx="10" fill="none" stroke="#A87AFF" strokeWidth="1.5" opacity="0.85" />
      {[
        [120,120],[200,98],[280,120],[98,200],[302,200],[120,280],[200,302],[280,280],
        [150,88],[250,88],[88,150],[312,150],[88,250],[312,250],[150,312],[250,312]
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i < 8 ? 5 : 3.8} fill="#B48FFF" opacity={i < 8 ? 1 : 0.72} />
      ))}
      {[
        [164,164,120,120],[200,164,200,98],[236,164,280,120],[164,200,98,200],[236,200,302,200],[164,236,120,280],[200,236,200,302],[236,236,280,280],
        [178,178,150,88],[222,178,250,88],[178,222,88,250],[222,222,312,250],[178,222,150,312],[222,222,250,312],[178,178,88,150],[222,178,312,150]
      ].map(([x1,y1,x2,y2], i) => (
        <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#9B5FFF" strokeWidth="1.5" opacity={i < 8 ? 0.75 : 0.38} />
      ))}
      {[164,200,236].map((x, i) => (
        <line key={i} x1={x} y1="140" x2={x} y2="260" stroke="#A87AFF" strokeWidth="1.2" opacity="0.32" />
      ))}
      {[164,200,236].map((y, i) => (
        <line key={i} x1="140" y1={y} x2="260" y2={y} stroke="#A87AFF" strokeWidth="1.2" opacity="0.32" />
      ))}
    </svg>
  )
}

export function DefenceThumbnail() {
  return (
    <svg viewBox="0 0 400 400" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="bgFadeB" cx="50%" cy="50%" r="65%">
          <stop offset="0%" stopColor="#0C1A1E" />
          <stop offset="100%" stopColor="#080E10" />
        </radialGradient>
        <radialGradient id="defGlow" cx="50%" cy="50%" r="52%">
          <stop offset="0%" stopColor="#42E4F5" stopOpacity="0.75" />
          <stop offset="55%" stopColor="#00BCD4" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#00BCD4" stopOpacity="0" />
        </radialGradient>
        <filter id="blurB"><feGaussianBlur stdDeviation="14" /></filter>
      </defs>
      <rect width="400" height="400" fill="url(#bgFadeB)" />
      <Grid />
      <circle cx="200" cy="200" r="88" fill="url(#defGlow)" filter="url(#blurB)" />
      {[72, 110, 148].map((r, i) => (
        <circle key={i} cx="200" cy="200" r={r} stroke="#2EDDEE" strokeWidth={i === 1 ? 2 : 1.4} fill="none" opacity={0.35 + i * 0.18} />
      ))}
      <ellipse cx="200" cy="200" rx="148" ry="86" stroke="#2EDDEE" strokeWidth="1.4" fill="none" opacity="0.32" transform="rotate(-24 200 200)" />
      <ellipse cx="200" cy="200" rx="124" ry="62" stroke="#2EDDEE" strokeWidth="1.2" fill="none" opacity="0.26" transform="rotate(28 200 200)" />
      <circle cx="200" cy="200" r="7" fill="#7DF0FB" opacity="1" />
      {[[292,122],[122,292],[278,252],[150,118]].map(([x,y], i) => (
        <circle key={i} cx={x} cy={y} r={i === 0 ? 5.5 : 4} fill="#7DF0FB" opacity={1 - i*0.15} />
      ))}
      <path d="M200 128 A72 72 0 0 1 265 170" stroke="#7DF0FB" strokeWidth="1.8" fill="none" opacity="0.55" />
      <path d="M150 270 A110 110 0 0 0 292 212" stroke="#7DF0FB" strokeWidth="1.5" fill="none" opacity="0.38" />
    </svg>
  )
}

export function CryptoThumbnail() {
  return (
    <svg viewBox="0 0 400 400" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="bgFadeC" cx="50%" cy="50%" r="65%">
          <stop offset="0%" stopColor="#15110A" />
          <stop offset="100%" stopColor="#0A0A0A" />
        </radialGradient>
        <radialGradient id="cryptoGlow" cx="50%" cy="50%" r="44%">
          <stop offset="0%" stopColor="#FFBF47" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
        <filter id="blurC"><feGaussianBlur stdDeviation="16" /></filter>
      </defs>
      <rect width="400" height="400" fill="url(#bgFadeC)" />
      <Grid />
      <circle cx="200" cy="200" r="84" fill="url(#cryptoGlow)" filter="url(#blurC)" />
      {[
        {dx:0,dy:0,o:0.92,w:1.6},
        {dx:-42,dy:-24,o:0.46,w:1.2},
        {dx:42,dy:-24,o:0.46,w:1.2},
        {dx:-42,dy:24,o:0.34,w:1.1},
        {dx:42,dy:24,o:0.34,w:1.1},
        {dx:0,dy:48,o:0.22,w:1.0}
      ].map((h, i) => (
        <polygon key={i} points="200,122 266,161 266,239 200,278 134,239 134,161"
          fill="none" stroke="#F7B23A" strokeWidth={h.w} opacity={h.o}
          transform={`translate(${h.dx} ${h.dy})`} />
      ))}
      {[
        [200,122],[266,161],[266,239],[200,278],[134,239],[134,161],
        [158,146],[242,146],[242,254],[158,254]
      ].map(([x,y], i) => (
        <circle key={i} cx={x} cy={y} r={i < 6 ? 3.6 : 2.8} fill="#FFC55C" opacity={i < 6 ? 0.78 : 0.35} />
      ))}
      {[
        [158,146,242,146],[242,146,266,161],[266,239,242,254],[158,254,134,239],[134,161,158,146],[158,254,242,254]
      ].map(([x1,y1,x2,y2], i) => (
        <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#F7B23A" strokeWidth="1" opacity="0.18" />
      ))}
    </svg>
  )
}

export function EarningsThumbnail() {
  return (
    <svg viewBox="0 0 400 400" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="bgFadeD" cx="50%" cy="50%" r="65%">
          <stop offset="0%" stopColor="#16102A" />
          <stop offset="100%" stopColor="#0C0A18" />
        </radialGradient>
        <radialGradient id="earnGlow" cx="50%" cy="50%" r="56%">
          <stop offset="0%" stopColor="#A066FF" stopOpacity="0.75" />
          <stop offset="55%" stopColor="#7B2FFF" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#6500FF" stopOpacity="0" />
        </radialGradient>
        <filter id="blurD"><feGaussianBlur stdDeviation="13" /></filter>
      </defs>
      <rect width="400" height="400" fill="url(#bgFadeD)" />
      <Grid />
      <circle cx="202" cy="212" r="88" fill="url(#earnGlow)" filter="url(#blurD)" />
      {[78, 110, 144].map((r, i) => (
        <path key={i}
          d={`M ${200 - r} ${226 + r*0.18} A ${r} ${r} 0 0 1 ${200 + r} ${176 - r*0.52}`}
          stroke="#B38AFF" strokeWidth={i === 1 ? 2.8 : 2} fill="none" opacity={0.42 + i * 0.22} />
      ))}
      {[90, 122, 156].map((r, i) => (
        <path key={i}
          d={`M ${200 - r*0.72} ${224 + r*0.08} A ${r*0.72} ${r*0.72} 0 0 1 ${200 + r*0.72} ${184 - r*0.34}`}
          stroke="#C9A8FF" strokeWidth="1.4" fill="none" opacity={0.18 + i * 0.12} />
      ))}
      {[[126,238],[168,214],[214,186],[266,152],[318,114]].map(([x,y], i) => (
        <circle key={i} cx={x} cy={y} r={i === 4 ? 5.5 : 4.2} fill="#C9A8FF" opacity={0.65 + i * 0.1} />
      ))}
      <circle cx="200" cy="226" r="26" fill="none" stroke="#B38AFF" strokeWidth="1.8" opacity="0.45" />
    </svg>
  )
}

export function MarketThumbnail() {
  return (
    <svg viewBox="0 0 400 400" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="bgFadeE" cx="50%" cy="50%" r="65%">
          <stop offset="0%" stopColor="#111113" />
          <stop offset="100%" stopColor="#0A0A0A" />
        </radialGradient>
        <radialGradient id="marketGlow" cx="50%" cy="50%" r="48%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.14" />
          <stop offset="48%" stopColor="#CDBDFF" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#6500FF" stopOpacity="0" />
        </radialGradient>
        <filter id="blurE"><feGaussianBlur stdDeviation="18" /></filter>
      </defs>
      <rect width="400" height="400" fill="url(#bgFadeE)" />
      <Grid />
      <circle cx="200" cy="200" r="104" fill="url(#marketGlow)" filter="url(#blurE)" />
      {[
        [116,246,2.8,0.20],[144,224,3.2,0.32],[170,212,3.4,0.46],[192,198,3.6,0.58],[220,182,3.8,0.68],[246,166,4.0,0.78],[274,148,4.2,0.88],[302,132,4.5,0.96],
        [112,160,2.4,0.10],[152,272,2.2,0.10],[228,254,2.6,0.10],[292,214,2.2,0.11],[256,104,2.3,0.10],[176,136,2.0,0.10]
      ].map(([x,y,r,o], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#F5F5F5" opacity={o} />
      ))}
      {[100,138,176,214,252,290].map((x, i) => (
        <circle key={i} cx={x} cy={286 - i * 24} r="9" fill="none" stroke="#FFFFFF" strokeWidth="1" opacity={0.03 + i*0.012} />
      ))}
      <rect x="122" y="120" width="156" height="156" rx="78" fill="none" stroke="#FFFFFF" opacity="0.045" />
    </svg>
  )
}
