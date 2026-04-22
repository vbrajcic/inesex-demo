import { useState, useMemo, useEffect } from 'react'
import {
  AreaChart, Area,
  XAxis, YAxis, Tooltip,
  ResponsiveContainer, ReferenceLine, ReferenceDot,
} from 'recharts'

// ─── Seeded helpers ───────────────────────────────────────────────────────────

function seed(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

function lerp(a, b, t) { return a + (b - a) * t }

// ─── Mock data generators ─────────────────────────────────────────────────────

// Inception: 180 daily points (~6 months).
// Story: Month 1 climb $42k→$47k · Month 2 dip →$44k · Month 3 recovery →$49k
//        Month 4 surge →$55k · Month 5 consolidation $53–56k · Month 6 surge →live
const WAYPOINTS = [
  { i: 0,   v: 42000 },
  { i: 30,  v: 47000 },
  { i: 60,  v: 44000 },
  { i: 90,  v: 49000 },
  { i: 120, v: 55000 },
  { i: 150, v: 54200 },
  { i: 179, v: null  },  // filled with liveValue
]

function buildInception(liveValue) {
  const WP = WAYPOINTS.map(w => w.v === null ? { ...w, v: liveValue } : w)

  return Array.from({ length: 180 }, (_, i) => {
    let lo = WP[0], hi = WP[WP.length - 1]
    for (let w = 0; w < WP.length - 1; w++) {
      if (i >= WP[w].i && i < WP[w + 1].i) { lo = WP[w]; hi = WP[w + 1]; break }
    }
    const t     = hi.i === lo.i ? 1 : (i - lo.i) / (hi.i - lo.i)
    const base  = lerp(lo.v, hi.v, t)
    // Taper noise to zero near endpoint so the line lands exactly on liveValue
    const scale = i >= 170 ? (179 - i) / 9 : 1
    const noise = (seed(i * 7 + 3) - 0.5) * base * 0.014 * scale
    return { i, value: i === 179 ? liveValue : Math.round(base + noise) }
  })
}

// 1D: 24 hourly points trending from yesterday's close → live value
function build1D(liveValue, pctToday) {
  const open = liveValue / (1 + (pctToday ?? 0) / 100)
  return Array.from({ length: 24 }, (_, i) => ({
    i,
    value: i === 23
      ? liveValue
      : Math.round(lerp(open, liveValue, i / 23) + (seed(i * 17 + 41) - 0.5) * open * 0.006),
  }))
}

// ─── Bar colours ──────────────────────────────────────────────────────────────

const BAR_COLORS = {
  NVDA: '#6500FF',
  MSFT: '#6500FF',
  AMD:  '#A374FF',
  SMCI: '#7B61FF',
  IBIT: '#f7931a',
  VTI:  '#D1D5DB',
  CASH: '#2A2A2A',
}

// ─── Period tabs ──────────────────────────────────────────────────────────────

const PERIODS = ['1D', '1W', '1M', '3M', 'All']

// ─── SVG labels ──────────────────────────────────────────────────────────────

function AvgLabel({ viewBox, value }) {
  if (!viewBox) return null
  const { x, y } = viewBox
  const text = `$${(value / 1000).toFixed(1)}k`
  const w = 46, h = 18
  return (
    <g>
      <rect x={x} y={y - h / 2} width={w} height={h} rx={h / 2}
        fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.18)" strokeWidth={1} />
      <text x={x + w / 2} y={y + 1} textAnchor="middle" dominantBaseline="middle"
        fill="rgba(255,255,255,0.65)" fontSize={10} fontWeight={700} fontFamily="var(--font)">
        {text}
      </text>
    </g>
  )
}

function HighLabel({ viewBox, value }) {
  if (!viewBox) return null
  const { x, y, width } = viewBox
  return (
    <text x={x + width - 2} y={y - 4} textAnchor="end"
      fill="rgba(255,255,255,0.4)" fontSize={9} fontWeight={600} fontFamily="var(--font)">
      ${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
    </text>
  )
}

function LowLabel({ viewBox, value }) {
  if (!viewBox) return null
  const { x, y, width } = viewBox
  return (
    <text x={x + width - 2} y={y + 11} textAnchor="end"
      fill="rgba(255,255,255,0.4)" fontSize={9} fontWeight={600} fontFamily="var(--font)">
      ${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
    </text>
  )
}

function CurrentValueLabel({ viewBox, value }) {
  if (!viewBox) return null
  const { x, y } = viewBox
  const text = `$${(value / 1000).toFixed(1)}k`
  const w = 46, h = 18
  return (
    <g>
      <rect x={x} y={y - h / 2} width={w} height={h} rx={h / 2}
        fill="rgba(101,0,255,0.2)" stroke="#6500FF" strokeWidth={1} />
      <text x={x + w / 2} y={y + 1} textAnchor="middle" dominantBaseline="middle"
        fill="#FFFFFF" fontSize={10} fontWeight={700} fontFamily="var(--font)">
        {text}
      </text>
    </g>
  )
}

// ─── Icons ────────────────────────────────────────────────────────────────────

function LineIcon({ color }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <polyline points="2,13 6,8 10,10 16,4"
        stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function BarIcon({ color }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <rect x="2"  y="8"  width="3" height="8"  rx="1" fill={color} />
      <rect x="7"  y="4"  width="3" height="12" rx="1" fill={color} />
      <rect x="12" y="11" width="3" height="5"  rx="1" fill={color} />
    </svg>
  )
}

function SlidersIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <line x1="2" y1="4"  x2="14" y2="4"  stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="5"  cy="4"  r="2" fill="#1A1A1A" stroke="rgba(255,255,255,0.55)" strokeWidth="1.5" />
      <line x1="2" y1="8"  x2="14" y2="8"  stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="11" cy="8"  r="2" fill="#1A1A1A" stroke="rgba(255,255,255,0.55)" strokeWidth="1.5" />
      <line x1="2" y1="12" x2="14" y2="12" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="7"  cy="12" r="2" fill="#1A1A1A" stroke="rgba(255,255,255,0.55)" strokeWidth="1.5" />
    </svg>
  )
}

// ─── Recharts tooltips ────────────────────────────────────────────────────────

function LineTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  return (
    <div style={ts.tooltip}>
      ${payload[0].value.toLocaleString('en-US', { maximumFractionDigits: 0 })}
    </div>
  )
}

const ts = {
  tooltip: {
    background: '#1A1A1A',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 8,
    padding: '5px 10px',
    fontFamily: 'var(--font)',
    fontSize: 12,
    fontWeight: 600,
    color: '#FFFFFF',
  },
}

// ─── BarView ──────────────────────────────────────────────────────────────────

const SCALE_MAX = 45  // % — top of scale axis

function BarView({ holdings }) {
  const [animated, setAnimated] = useState(false)

  useEffect(() => {
    setAnimated(false)
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setAnimated(true)))
    return () => cancelAnimationFrame(id)
  }, [holdings])

  return (
    <div style={{ padding: '0 8px 4px' }}>
      {/* Scale line */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
        <span style={{
          fontFamily: 'var(--font)', fontSize: 9, fontWeight: 600,
          color: '#D1D5DB', flexShrink: 0,
        }}>
          {SCALE_MAX}%
        </span>
        <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.07)' }} />
      </div>

      {/* Bar columns */}
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        {holdings.map(h => {
          const fillPct = Math.min((h.weight_pct / SCALE_MAX) * 100, 100)
          const color = BAR_COLORS[h.ticker] || '#D1D5DB'
          return (
            <div key={h.ticker} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              {/* Grey capsule track */}
              <div style={{
                width: 10,
                height: 110,
                borderRadius: 999,
                background: 'rgba(255,255,255,0.06)',
                position: 'relative',
                overflow: 'hidden',
                marginBottom: 8,
              }}>
                {/* Coloured fill — grows from bottom */}
                <div style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  height: animated ? `${fillPct}%` : '0%',
                  background: color,
                  borderRadius: 999,
                  transition: 'height 0.5s cubic-bezier(0.22, 1, 0.36, 1)',
                }} />
              </div>
              <span style={{
                fontFamily: 'var(--font)', fontSize: 11, fontWeight: 700,
                color: '#FFFFFF', letterSpacing: '0.02em',
              }}>
                {h.ticker}
              </span>
              <span style={{
                fontFamily: 'var(--font)', fontSize: 10,
                color: '#D1D5DB', marginTop: 2,
              }}>
                {h.weight_pct.toFixed(1)}%
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ─── PortfolioChart ───────────────────────────────────────────────────────────

export default function PortfolioChart({ holdings, portfolio, chartData }) {
  const [chartType, setChartType] = useState('bar')
  const [period,    setPeriod]   = useState('All')

  const base     = portfolio.total_value_usd
  const pctToday = portfolio.pct_change_today ?? 0

  // Inception data is the master series — other periods slice from it (fallback only)
  const inceptionData = useMemo(() => buildInception(base), [base])

  const lineData = useMemo(() => {
    // Use provided chartData if available
    if (chartData?.[period]) {
      return chartData[period].map((value, i) => ({ i, value }))
    }
    // Fallback to generated data
    if (period === '1D') return build1D(base, pctToday)
    if (period === '1W') return inceptionData.slice(-7).map((d, i)  => ({ ...d, i }))
    if (period === '1M') return inceptionData.slice(-30).map((d, i) => ({ ...d, i }))
    if (period === '3M') return inceptionData.slice(-90).map((d, i) => ({ ...d, i }))
    return inceptionData
  }, [period, chartData, base, pctToday, inceptionData])

  const avgValue  = useMemo(() =>
    lineData.reduce((s, d) => s + d.value, 0) / lineData.length,
    [lineData]
  )
  const dataMin   = Math.min(...lineData.map(d => d.value))
  const dataMax   = Math.max(...lineData.map(d => d.value))
  const pad       = (dataMax - dataMin) * 0.05
  const domainMin = dataMin - pad
  const domainMax = dataMax + pad
  const avgPct    = ((domainMax - avgValue) / (domainMax - domainMin) * 100).toFixed(1)

  const N = lineData.length

  return (
    <div style={s.wrap}>
      {/* Chart type toggle */}
      <div style={s.toggleRow}>
        <div style={s.toggleGroup}>
          <button
            style={{ ...s.toggleBtn, ...(chartType === 'bar' ? s.toggleActive : {}) }}
            onClick={() => setChartType('bar')}
          >
            <BarIcon color={chartType === 'bar' ? '#FFFFFF' : '#D1D5DB'} />
          </button>
          <button
            style={{ ...s.toggleBtn, ...(chartType === 'line' ? s.toggleActive : {}) }}
            onClick={() => setChartType('line')}
          >
            <LineIcon color={chartType === 'line' ? '#FFFFFF' : '#D1D5DB'} />
          </button>
        </div>
      </div>

      {/* ── Line chart ── */}
      {chartType === 'line' && (
        <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={lineData} margin={{ top: 8, right: 8, bottom: 14, left: 0 }}>
              <defs>
                {/* Green above avg → red below avg */}
                <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset={`${avgPct}%`} stopColor="#00C896" />
                  <stop offset={`${avgPct}%`} stopColor="#FF3B30" />
                </linearGradient>
                {/* Subtle purple fill below line */}
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%"   stopColor="#6500FF" stopOpacity={0.12} />
                  <stop offset="100%" stopColor="#6500FF" stopOpacity={0}    />
                </linearGradient>
              </defs>

              <XAxis dataKey="i" hide />
              <YAxis hide domain={[domainMin, domainMax]} />
              <Tooltip
                content={<LineTooltip />}
                cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 1 }}
              />

              {/* Average line — neutral dashed + grey pill */}
              <ReferenceLine
                y={avgValue}
                stroke="rgba(255,255,255,0.6)"
                strokeWidth={1}
                strokeDasharray="4 3"
                label={<AvgLabel value={avgValue} />}
              />

              {/* Current value — invisible line, purple pill on left */}
              <ReferenceLine
                y={base}
                stroke="transparent"
                label={<CurrentValueLabel value={base} />}
              />

              {/* High / low range labels — right edge */}
              <ReferenceLine y={dataMax} stroke="transparent" label={<HighLabel value={dataMax} />} />
              <ReferenceLine y={dataMin} stroke="transparent" label={<LowLabel value={dataMin} />} />

              {/* Area with green/red line + purple fill */}
              <Area
                type="monotone"
                dataKey="value"
                stroke="url(#lineGrad)"
                strokeWidth={2}
                fill="url(#areaGrad)"
                dot={false}
                activeDot={{ r: 4, fill: '#6500FF', stroke: '#FFFFFF', strokeWidth: 2 }}
                isAnimationActive={false}
              />


            </AreaChart>
          </ResponsiveContainer>
      )}

      {/* ── Bar chart ── */}
      {chartType === 'bar' && <BarView holdings={holdings} />}

      {/* ── Segmented control (line view only) ── */}
      {chartType === 'line' && (
        <div style={s.segmented}>
          {PERIODS.map(p => (
            <button
              key={p}
              style={{
                ...s.segBtn,
                background: period === p ? '#3A3A3C' : 'none',
                color: period === p ? '#FFFFFF' : '#D1D5DB',
              }}
              onClick={() => setPeriod(p)}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const s = {
  wrap: {
    margin: '0 16px 12px',
    borderRadius: 16,
    padding: '12px 8px 10px',
    position: 'relative',
  },
  toggleRow: {
    paddingLeft: 4,
    marginBottom: 8,
  },
  toggleGroup: {
    display: 'flex',
    gap: 1,
    background: '#2A2A2A',
    borderRadius: 99,
    padding: 2,
    width: 'fit-content',
  },
  toggleBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '3px 8px',
    borderRadius: 99,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'background 0.15s',
  },
  toggleActive: {
    background: '#3A3A3C',
  },
  segmented: {
    display: 'flex',
    alignItems: 'center',
    background: '#2A2A2A',
    borderRadius: 20,
    height: 22,
    padding: '2px 3px',
    gap: 1,
    alignSelf: 'center',
    width: 'fit-content',
    margin: '10px auto 0',
  },
  segBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontFamily: 'var(--font)',
    fontSize: 11,
    fontWeight: 500,
    padding: '0 10px',
    height: 18,
    borderRadius: 16,
    letterSpacing: '0.01em',
    transition: 'background 0.15s, color 0.15s',
    whiteSpace: 'nowrap',
  },
}
