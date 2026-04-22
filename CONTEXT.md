# INEXSEC Prototype — Session Context
Last updated: April 13 2026

## Project
React + Vite prototype at localhost:5175. iPhone 15 Pro frame. 5-tab nav: Home / Portfolio / Basket / Rebalance / Market. Brand: #6500FF primary, #8C52FF accent. DM Sans font. Dark theme, no drop shadows.

## Persona
Accumulator — Beau. $28,800 portfolio. trust_score 2. Perth-based.

Holdings: NVDA 13sh $6,334 22% | MSFT 12sh $5,062 17.6% | AMD 19sh $3,390 11.8% | AAPL 13sh $2,790 9.7% | VTI 10sh $2,319 8.1% | IBIT 44sh $1,707 5.9% | Cash $7,200 25%

## Screen Status
- Home: FUNCTIONAL. 6 signal types rendered as widgets — Earnings (NVDA card), Analyst (MSFT), Theme (AI Infrastructure), Rotation (Defence Tech teal card), Cash Nudge, Loop Close. All cards route to insight screens. Gear icon opens widget settings sheet (coming soon stub).
- Portfolio: LOCKED. Chart fixed (steady upward curve $22.1k→$28.8k), correct holdings. Holdings use card format with logo, ticker, value, weight, gain.
- Basket: FUNCTIONAL. Buy/sell toggle. THEMES carousel (horizontal peek scroll, 3 staged themes). Card body tap → ThemeDetailScreen (basketMode). "Execute →" tap → TradeStackScreen preloaded with that theme. Back from TradeStack/ThemeDetail returns to Basket tab via origin tracking.
- Rebalancer: FUNCTIONAL. Manual + suggested modes. New position system (5% fixed start, proportional funding). Global range ±5–20%. Exit state at 1% floor (plan exists to remove — see jiggly-twirling-pearl.md). Single CTA when arriving from rotation flow (Schedule Rebalance only).
- Market: FUNCTIONAL. Today tab (agent briefing, active stories all routing, theme pill cards). Themes tab (slim editorial cards — name, thesis, constituent pills with today's move, exposure line, Explore theme →). Theme cards → ThemeDetailScreen. Agent briefing card restructured: bold headline + muted context line (no more single truncated string). Spacing tightened — all three sections (Agent, Active Stories, Themes) visible above the fold.
- ThemeDetailScreen: FUNCTIONAL. Full-screen theme research surface. Separate from SignalDetailScreen — user-initiated deep dive, not agent-driven insight. Supports `basketMode` prop: when true, shows single full-width "Launch TradeStack" CTA only (no Rebalancer button). See ThemeDetailScreen section below.
- AssetDetailScreen: REBUILT. Section order: Price → Your Position → Chart → WHY IT'S MOVING → Analyst Rating → Earnings History → Key Stats → About → Recent Coverage. Purple colour system throughout (no traffic lights). Position block shows Current Value / Since Entry / Cost Basis. All held tickers have full data. Needs further polish — position card feels disconnected from Portfolio holding card pattern, density issues noted.
- SignalDetailScreen: FUNCTIONAL. Handles 5 variants: earnings (individual), earnings_multi, analyst, theme, rotation, loop_close.
- TradeScreenV2: FUNCTIONAL. Circular dial, agent observation strip, all-time profit header, fixed pill CTA.
- TradeStackScreen: FUNCTIONAL. Theme-aware — accepts themeId prop, resolves correct tickers/thesis from mockState. Supports 2 or 3 tickers with proportional weight sliders.

## Three Investor Demo Flows — ALL VERIFIED
Flow 1 — Insight to Trade: Home NVDA earnings card → Earnings Insight Detail → TradeScreenV2 → TradeConfirm → TradeSuccess ✅
Flow 2 — Theme to TradeStack: Home AI Infrastructure card → Theme Insight Detail → TradeStack (NVDA/MSFT/AMD pre-loaded) → TradeStackConfirm → TradeStackSuccess ✅
Flow 3 — Rotation to Rebalancer: Home Defence Tech card → Rotation Insight Detail → Rebalancer (PLTR + LMT pre-loaded as new positions at 5%) → RebalancerSuccess ✅

Note: PortfolioContext does NOT mutate state on execution (Option B — demo stays perpetually runnable). Success screens celebrate without zeroing cash.

## Signal Architecture (mockState.active_signals)
- SIG_001: earnings, amber border, NVDA → insight_detail (default/earnings variant)
- SIG_002: analyst, purple border, MSFT → insight_detail (default/analyst variant)
- SIG_003: rotation, teal border, Defence Tech → insight_detail (rotation variant) → Rebalancer suggested mode
- SIG_004: theme, purple, AI Infrastructure → insight_detail (theme variant) → TradeStack
- SIG_005: earnings_multi, amber, NVDA+MSFT → insight_detail (earnings_multi variant) — two ticker cards, per-ticker Review CTA
- SIG_006: loop_close, green, AI Infrastructure rebalance Jan 18 → insight_detail (loop_close variant)

## Theme Architecture (mockState.theme_baskets)
- THEME_AI: AI Infrastructure — NVDA, MSFT, AMD. already_held: all three. Routes to SIG_004.
- THEME_DEFENCE: Defence Tech — PLTR, LMT. already_held: none. Routes to SIG_003. suggested_weights: [5,5]. newPositions: ['PLTR','LMT'].
- THEME_CRYPTO: Crypto Infrastructure — IBIT, COIN, MSTR. already_held: [IBIT].

## ThemeDetailScreen Architecture

### Section order
Performance → Agent Thesis → Constituents → Earnings This Week (conditional) → Analyst View → Tailwinds → Headwinds

### ETF Proxy data contract
`perf7d` and `chart7d` represent the **sector ETF**, not constituent stock performance. Using constituents is circular — you picked performers, they performed. ETF is independent and defensible.

| Theme | ETF Ticker | ETF Name |
|---|---|---|
| AI Infrastructure | SMH | VanEck Semiconductor ETF (~$23B AUM) |
| Defence Tech | SHLD | Global X Defense Tech ETF (~$7.8B AUM) |
| Crypto Infrastructure | BLOK | Amplify Blockchain Technology ETF (~$1.2B AUM) |

Chart legend shows ETF ticker (e.g. "SMH") not theme name. Performance subline shows "SMH vs S&P 500 +2.1% this week."

### Constituents — two-tier layout (no "Also in theme" label)
Visual contrast between tiers carries the held/not-held distinction — no label needed.

**Held** (full portfolio card, matches Portfolio tab exactly):
- Logo 44px, `TICKER · Company Name` inline, `+$gainDollar · +gainPct%` green below
- `$positionValue` top-right, `portfolioPct%` bottom-right
- Faint theme-color background tint (`color + '0D'`)
- Data fields: `positionValue`, `gainDollar`, `gainPct`, `portfolioPct`

**Not-held** (discovery row — no financial data):
- Logo 40px, `TICKER` bold + `name` muted (stacked vertically)
- Ghost `+` circle right (28px, `rgba(255,255,255,0.15)` border)
- No price, no % change — avoids confusion with portfolio data language
- Mixed state: hairline divider only (`rgba(255,255,255,0.06)`), no "Also in theme" text

### Agent Thesis — collapsible
Collapsed to 3 lines (`WebkitLineClamp: 3`). Toggle: "Why this? →" / "Show less" in theme color.

### Analyst View — insight-card pattern (no firm names)
Large upgrade count + PT right-aligned → conviction bar (fill = upgrades/15) → upside line. Firm names removed — agent has synthesised, raw sources are noise.

### Tailwinds / Headwinds — fixed colors (not theme-color)
- Tailwinds: `#6500FF` (purple) for label, border, arrow — always
- Headwinds: `rgba(255,255,255,0.5)` (muted white) for label, border, arrow — always

### Dynamic theme card style
```js
const themeCard = {
  background: `${color}14`,
  border: `1px solid ${color}33`,
  borderLeft: `3px solid ${color}`,
  borderRadius: 14, padding: 16,
}
```
All section labels, card accents, analyst stat labels use `color` variable.

### News thumbnails (AssetDetailScreen)
All articles on one screen use the same thumbnail — consistency per screen, variety across screens.
NVDA → AITechThumbnail | MSFT → EarningsThumbnail | AMD → DefenceThumbnail | AAPL/VTI → MarketThumbnail | IBIT → CryptoThumbnail

### Portfolio card design language
Used in Portfolio tab and ThemeDetailScreen held constituent rows:
```
[Logo 44px]  TICKER · Company Name          $positionValue
             +$gainDollar · +gainPct%       portfolioPct%
```

## Key Design Decisions (locked)
- Agent frames, never instructs — no target weight language in UI, no concentration cap language
- No tab structure on Asset Detail — single scroll
- No standing Rebalance CTA on Asset Detail — agent-triggered contextual only
- Rebalancer new position: fixed 5% start, funded proportionally from unlocked non-CASH holdings
- Every Home card has a deep dive insight screen — no card dead-ends into a tab
- Basket is a holding area — theme flows bypass Basket and go direct to TradeStack
- Market Themes tab cards: hook only (name + thesis + pills + exposure) — no WHY IT'S MOVING on card
- WHY IT'S MOVING lives on insight screens only
- News = "Recent Coverage", always visible at bottom of Asset Detail, no collapsible gate
- PortfolioContext: no state mutation on execution (demo-safe)
- Colour system: #6500FF primary, #8C52FF accent, #10B981 positive P&L only, #EF4444 losses only. No traffic light colours anywhere.
- Earnings dots: purple (#6500FF) for beats, not green
- Analyst bar: purple / muted white / near-invisible — not green/amber/red

## Asset Detail — Next Session Priority
Position block needs redesign for continuity with Portfolio holding card pattern:
- Portfolio card shows: logo circle + ticker · name / gain USD · gain% / value right-aligned / weight right-aligned
- Asset Detail position block currently shows three columns (Current Value / Since Entry / Cost Basis) — feels disconnected
- Direction: adopt Portfolio card layout structure, adapted for single-stock context
- Other issues: section density (too compressed), news could use read-more on long headlines, about section fine as-is
- Reference: Portfolio holding card screenshot captured in session (NVDA · NVIDIA Corp. · $6,334 · $2,272 +56.0% · 22.0%)

## mockState.js — Key Structure
- portfolioDisplayValue: 28800 (single source of truth for display)
- active_signals: array of 6 signals (SIG_001–SIG_006)
- theme_baskets: array of 3 themes (THEME_AI, THEME_DEFENCE, THEME_CRYPTO)
- rebalancer.suggested_weights: cash deploy defaults (not used in rotation flow)
- pending_tradestack: default cash deploy tickers (VTI/AAPL/IBIT) — overridden by themeId prop in TradeStackScreen

## Workflow
1. Design decisions + copy in Claude.ai chat (this interface)
2. Mockups in Claude.ai before any build
3. Claude Code instructions written here, submitted to Claude Code app
4. Screenshot verification before moving on
5. Model: Sonnet default for UI/styling, Sonnet medium for logic fixes, Opus high for system rewrites

## Files (key)
- src/data/mockState.js — single source of truth for all portfolio/signal/theme data
- src/components/AppShell.jsx — all routing, flow state, screen transitions. Key state: `tradeStackOrigin` ('home'|'basket'), `themeDetailOrigin` ('market'|'basket') — back nav returns to correct tab
- src/components/HomeScreen.jsx — 6 widget types, draggable order
- src/components/SignalDetailScreen.jsx — 5 insight variants
- src/components/RebalancerScreen.jsx — manual + suggested modes, new position system
- src/components/TradeStackScreen.jsx — theme-aware, themeId prop
- src/components/MarketScreen.jsx — Today + Themes tabs. `onSelectTheme` prop → ThemeDetailScreen
- src/components/ThemeDetailScreen.jsx — full theme research surface, self-contained data + ETF proxies
- src/components/AssetDetailScreen.jsx — rebuilt, needs position block polish
- src/components/NewsThumbnails.jsx — 5 SVG thumbnail components, brightened for NVDA/MSFT/AMD
- src/context/PortfolioContext.jsx — no state mutation on execution

## Fixed Positioning Coordinate System (critical)
Phone shell has CSS transform applied → it is the containing block for all `position: fixed` children (not the viewport).
- `bottom: 66` = flush with nav top (use for confirmation/receipt sheets)
- `bottom: 86` = ~20px float above nav (use for standalone CTAs)
- Nav bar height = 66px. Shell = 852px tall.

## Nav Bar (current state)
- Home indicator: removed
- `navItems`: `justifyContent: center`, `gap: 28px`, `paddingBottom: 16px`
- Content `paddingBottom: 91px`

## Basket THEMES Carousel (current state)
- Section label: "THEMES" (was "SMART STACK")
- Card layout: 2 lines — (1) theme name + perf%, (2) ticker pills + "Execute →"
- Card width: 70%, horizontal peek scroll
- Colors: THEME_AI #6500FF, THEME_DEFENCE #00BCD4, THEME_CRYPTO #F59E0B
- Interactions: card body → ThemeDetailScreen (basketMode=true), "Execute →" → TradeStack

## Drag-to-Dismiss Pattern (TradeSheet, ThemeDetailScreen, AssetDetailScreen)
- Use `onPointerDown/Move/Up` — NOT touch events
- Do NOT use `setPointerCapture` — blocks child button clicks
- 8px movement threshold before engaging drag; >80px drag triggers dismiss

## On the Horizon
- Asset Detail position block redesign (match Portfolio card pattern)
- Asset Detail density + polish pass
- AIF P004/P006/P010 overhaul (target weight language in prompts — separate session)
- Per-play pricing revenue line to add to financial model v15
- Seed raise materials: prototype + Figma shown separately
- SG MAS licensing (Y2+)
- Back to Basics v1, AIF, and product discovery docs need updating to reflect current prototype state

## Dev Server
- Vite on port `5173`
- Launch config: `.claude/launch.json`, server name `inexsec`
- Preview MCP server ID changes each session — always restart with `preview_start` name: `inexsec`
