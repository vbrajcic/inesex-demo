import React from "react";

// INEXSEC Abstract Thumbnail Set — elevated prototype pass
// Square news thumbnails for asset detail views
// Premium, editorial, dark, system-based visual language

const Thumbnail = ({ children }) => (
  <div className="w-full aspect-square rounded-[22px] overflow-hidden bg-[#0A0A0A] ring-1 ring-white/[0.04] shadow-[0_0_0_1px_rgba(255,255,255,0.02),0_20px_60px_rgba(0,0,0,0.35)] flex items-center justify-center">
    {children}
  </div>
);

const Grid = () => (
  <>
    {[80, 140, 200, 260, 320].map((v, i) => (
      <React.Fragment key={i}>
        <line x1={v} y1="56" x2={v} y2="344" stroke="white" opacity="0.035" />
        <line x1="56" y1={v} x2="344" y2={v} stroke="white" opacity="0.035" />
      </React.Fragment>
    ))}
  </>
);

export default function InexsecThumbnails() {
  return (
    <div className="min-h-screen bg-[#050505] p-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-6">

          {/* AI & Technology */}
          <Thumbnail>
            <svg viewBox="0 0 400 400" className="w-full h-full">
              <defs>
                <radialGradient id="bgFadeA" cx="50%" cy="50%" r="65%">
                  <stop offset="0%" stopColor="#121212" />
                  <stop offset="100%" stopColor="#0A0A0A" />
                </radialGradient>
                <radialGradient id="aiCore" cx="50%" cy="50%" r="42%">
                  <stop offset="0%" stopColor="#7E38FF" stopOpacity="0.95" />
                  <stop offset="45%" stopColor="#6500FF" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#6500FF" stopOpacity="0" />
                </radialGradient>
                <filter id="blurA"><feGaussianBlur stdDeviation="16" /></filter>
              </defs>

              <rect width="400" height="400" fill="url(#bgFadeA)" />
              <Grid />
              <circle cx="200" cy="200" r="82" fill="url(#aiCore)" filter="url(#blurA)" opacity="0.9" />

              <rect x="164" y="164" width="72" height="72" rx="16" fill="none" stroke="#8B52FF" strokeWidth="1.5" opacity="0.9" />
              <rect x="178" y="178" width="44" height="44" rx="10" fill="none" stroke="#8B52FF" strokeWidth="1.2" opacity="0.65" />

              {[
                [120,120],[200,98],[280,120],[98,200],[302,200],[120,280],[200,302],[280,280],
                [150,88],[250,88],[88,150],[312,150],[88,250],[312,250],[150,312],[250,312]
              ].map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r={i < 8 ? 4.2 : 3.2} fill="#8B52FF" opacity={i < 8 ? 0.95 : 0.55} />
              ))}

              {[
                [164,164,120,120],[200,164,200,98],[236,164,280,120],[164,200,98,200],[236,200,302,200],[164,236,120,280],[200,236,200,302],[236,236,280,280],
                [178,178,150,88],[222,178,250,88],[178,222,88,250],[222,222,312,250],[178,222,150,312],[222,222,250,312],[178,178,88,150],[222,178,312,150]
              ].map(([x1,y1,x2,y2], i) => (
                <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#7B30FF" strokeWidth="1.25" opacity={i < 8 ? 0.55 : 0.22} />
              ))}

              {[164,200,236].map((x, i) => (
                <line key={i} x1={x} y1="140" x2={x} y2="260" stroke="#8B52FF" strokeWidth="1" opacity="0.18" />
              ))}
              {[164,200,236].map((y, i) => (
                <line key={i} x1="140" y1={y} x2="260" y2={y} stroke="#8B52FF" strokeWidth="1" opacity="0.18" />
              ))}
            </svg>
          </Thumbnail>

          {/* Defence Tech */}
          <Thumbnail>
            <svg viewBox="0 0 400 400" className="w-full h-full">
              <defs>
                <radialGradient id="bgFadeB" cx="50%" cy="50%" r="65%">
                  <stop offset="0%" stopColor="#111315" />
                  <stop offset="100%" stopColor="#0A0A0A" />
                </radialGradient>
                <radialGradient id="defGlow" cx="50%" cy="50%" r="44%">
                  <stop offset="0%" stopColor="#42E4F5" stopOpacity="0.5" />
                  <stop offset="100%" stopColor="#00BCD4" stopOpacity="0" />
                </radialGradient>
                <filter id="blurB"><feGaussianBlur stdDeviation="18" /></filter>
              </defs>

              <rect width="400" height="400" fill="url(#bgFadeB)" />
              <Grid />
              <circle cx="200" cy="200" r="76" fill="url(#defGlow)" filter="url(#blurB)" />

              {[72, 110, 148].map((r, i) => (
                <circle key={i} cx="200" cy="200" r={r} stroke="#1ED3E8" strokeWidth={i === 1 ? 1.4 : 1.1} fill="none" opacity={0.18 + i * 0.09} />
              ))}

              <ellipse cx="200" cy="200" rx="148" ry="86" stroke="#1ED3E8" strokeWidth="1" fill="none" opacity="0.16" transform="rotate(-24 200 200)" />
              <ellipse cx="200" cy="200" rx="124" ry="62" stroke="#1ED3E8" strokeWidth="1" fill="none" opacity="0.14" transform="rotate(28 200 200)" />

              <circle cx="200" cy="200" r="6" fill="#63EAF7" opacity="0.9" />
              {[[292,122],[122,292],[278,252],[150,118]].map(([x,y], i) => (
                <circle key={i} cx={x} cy={y} r={i === 0 ? 4.2 : 3.2} fill="#63EAF7" opacity={0.85 - i*0.12} />
              ))}

              <path d="M200 128 A72 72 0 0 1 265 170" stroke="#63EAF7" strokeWidth="1.2" fill="none" opacity="0.28" />
              <path d="M150 270 A110 110 0 0 0 292 212" stroke="#63EAF7" strokeWidth="1" fill="none" opacity="0.18" />
            </svg>
          </Thumbnail>

          {/* Crypto */}
          <Thumbnail>
            <svg viewBox="0 0 400 400" className="w-full h-full">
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
                <polygon
                  key={i}
                  points="200,122 266,161 266,239 200,278 134,239 134,161"
                  fill="none"
                  stroke="#F7B23A"
                  strokeWidth={h.w}
                  opacity={h.o}
                  transform={`translate(${h.dx} ${h.dy})`}
                />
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
          </Thumbnail>

          {/* Earnings */}
          <Thumbnail>
            <svg viewBox="0 0 400 400" className="w-full h-full">
              <defs>
                <radialGradient id="bgFadeD" cx="50%" cy="50%" r="65%">
                  <stop offset="0%" stopColor="#120E1A" />
                  <stop offset="100%" stopColor="#0A0A0A" />
                </radialGradient>
                <radialGradient id="earnGlow" cx="50%" cy="50%" r="44%">
                  <stop offset="0%" stopColor="#8B52FF" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#6500FF" stopOpacity="0" />
                </radialGradient>
                <filter id="blurD"><feGaussianBlur stdDeviation="16" /></filter>
              </defs>

              <rect width="400" height="400" fill="url(#bgFadeD)" />
              <Grid />
              <circle cx="202" cy="212" r="74" fill="url(#earnGlow)" filter="url(#blurD)" />

              {[78, 110, 144].map((r, i) => (
                <path
                  key={i}
                  d={`M ${200 - r} ${226 + r*0.18} A ${r} ${r} 0 0 1 ${200 + r} ${176 - r*0.52}`}
                  stroke="#8B52FF"
                  strokeWidth={i === 1 ? 2.2 : 1.7}
                  fill="none"
                  opacity={0.2 + i * 0.16}
                />
              ))}

              {[90, 122, 156].map((r, i) => (
                <path
                  key={`inner-${i}`}
                  d={`M ${200 - r*0.72} ${224 + r*0.08} A ${r*0.72} ${r*0.72} 0 0 1 ${200 + r*0.72} ${184 - r*0.34}`}
                  stroke="#A174FF"
                  strokeWidth="1"
                  fill="none"
                  opacity={0.08 + i * 0.05}
                />
              ))}

              {[[126,238],[168,214],[214,186],[266,152],[318,114]].map(([x,y], i) => (
                <circle key={i} cx={x} cy={y} r={i === 4 ? 4.4 : 3.3} fill="#A174FF" opacity={0.42 + i * 0.12} />
              ))}

              <circle cx="200" cy="226" r="26" fill="none" stroke="#8B52FF" strokeWidth="1.2" opacity="0.22" />
            </svg>
          </Thumbnail>

          {/* General Market */}
          <Thumbnail>
            <svg viewBox="0 0 400 400" className="w-full h-full">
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
                <circle key={`ghost-${i}`} cx={x} cy={286 - i * 24} r="9" fill="none" stroke="#FFFFFF" strokeWidth="1" opacity={0.03 + i*0.012} />
              ))}

              <rect x="122" y="120" width="156" height="156" rx="78" fill="none" stroke="#FFFFFF" opacity="0.045" />
            </svg>
          </Thumbnail>
        </div>
      </div>
    </div>
  );
}
