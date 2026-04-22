# INEXSEC Prototype Audit

Exhaustive audit of the React prototype state for reconciliation against engineering specification documents. Every design decision, colour value, routing rule, agent card pattern, data field, formatting choice, and inline comment found in `src/components/`, `src/context/`, and `src/data/` is captured below. Structured by screen/component in the order a developer is likely to implement them.

---

## 0. Project Overview

### Entry point + shell
- `DeviceFrame.jsx` wraps the app in a 393×852 iPhone mock with an 8px `#3A3A3A` border, radius 55, and renders volume-up, volume-down, and power side buttons plus a 126×37 dynamic island pill. Desktop background is `#0D0D0D` at `100svh`. The word "INEXSEC" is rendered as a watermark bottom-24, DM Sans 11px 700 `rgba(255,255,255,0.12)` with 0.25em letter-spacing. The content container uses `transform: translate3d(0,0,0)` so fixed-position children are scoped inside the phone frame (explicit comment in file).
- `AppShell.jsx` is the top-level router and provider host. Provider order is:
  1. `PriceProvider` (live tick prices)
  2. `PortfolioProvider` (holdings + cash + executed-action ledger)
  3. `BasketProvider` (buy / sell queues + theme baskets)
- Tab bar order: `home`, `portfolio`, `basket`, `rebalance`, `market`.
- Flow screens (full-bleed, not in a scroll container): `trade`, `trade_confirm`, `trade_success`, `tradestack`, `tradestack_confirm`, `tradestack_success`, `rebalancer`, `rebalancer_success`, `cash_distribution`, `signal_detail`, `asset_detail`.
- Nav bar: `rgba(10,10,10,0.85)` background with `backdropFilter: blur(20px)`, home-indicator 134×5 `rgba(255,255,255,0.3)`, labels 10px; active `#6500FF`, inactive `#D1D5DB`.

### Directories / dead files
- Four `*_diff.jsx` files (`AppShell_diff`, `AppShell_rebalancer_diff`, `AppShell_signal_diff`, `AppShell_trade_diff`), the original `inexsec_news_thumbnail_design_set.jsx`, and `TradeScreenV2.jsx` are present on disk but **not imported anywhere in `AppShell`**. Treat them as archived diffs / dead code.
- `src/components/icons/` contains: `IconHome.jsx`, `IconPortfolio.jsx`, `IconBasket.jsx`, `IconRebalance.jsx`, `IconMarket.jsx`. All are 24×24 SVGs accepting a `color` prop (default `#D1D5DB`) with 1.8px stroke, round joins.

### Canonical palette (global)
| Role | Value | Notes |
|---|---|---|
| Background shell | `#0A0A0A` | App body |
| Card surface | `#161616` | Most cards / sheets |
| Card surface alt | `#1A1A1A` / `#1C1C1E` / `#1E1E1E` | Variations by component |
| Card alt dark | `#111118` / `#111120` / `#13132A` | AssetDetail + Home widgets |
| Primary brand purple (deep) | `#5500FF` | Borders, CTAs, dial arc |
| Primary brand purple (bright) | `#6500FF` | Accents, icons, pills |
| Primary purple (lighter) | `#6600FF` | Gradient top stop of CTAs |
| Purple tint | `#8B5CF6` / `#8B52FF` / `#A174FF` | Theme chips, news thumb nodes |
| Purple soft | `#A78BFA` | Market section labels |
| Positive green | `#00C896` | Gains, up-day labels |
| Positive green alt | `#34D399` | Market story card |
| Negative red | `#FF3B30` / `#FF4D4D` | Losses |
| Warning amber | `#F59E0B` | Earnings, NVDA highlight |
| Teal (rotation/defence) | `#00BCD4` / `#1ED3E8` / `#63EAF7` | Defence theme |
| Crypto orange | `#FFBF47` / `#F7B23A` / `#FFC55C` / `#f7931a` | Crypto theme + IBIT badge |
| Cash nudge pink | `#FF2D9B` | Cash widget accent |
| Neutral text primary | `#FFFFFF` | Headlines |
| Neutral text secondary | `#D1D5DB` | Subtitles, labels |
| Neutral text soft | `#E5E7EB` | Body paragraphs |
| Hair dividers | `rgba(255,255,255,0.05)` / `0.06` / `0.08` | Row dividers |

### Canonical type
- `var(--font)` is the primary body/UI font; `var(--font-headline)` is used only for big numeric headlines (portfolio value, dial centre, confirm screens).
- Labels (uppercase SECTION tags) are 10–13px, weight 600–700, letter-spacing `0.08em`–`0.1em`.
- Big values: 28–42px, weight 700, letter-spacing typically `-0.3px` to `-1.5px`.

### Canonical layout patterns
- **Bottom sheets**: absolute/fixed `bottom: 100, left: 16, right: 16, borderRadius: 24, zIndex ~111–113`, backdrop `rgba(0,0,0,0.55)` at `zIndex: 110`. CashDeploySheet overrides to `max 393px wide` and borderRadius-top-only. AssetDetail sheet uses `bottom: 83, left/right 12` with a gradient surface.
- **Screen padding**: scroll screens `paddingTop: 64, paddingBottom: 83`. Flow/`NO_SCROLL` screens use `paddingTop: 72` with fixed footer at `bottom: 83`.
- **Pinned CTA bars**: `position: fixed, bottom: 83, left:0, right:0, background: rgba(10,10,10,0.95), backdropFilter: blur(12px), borderTop: 1px rgba(255,255,255,0.06), padding: 10–12px 16px, zIndex 10–18`.
- **Agent observation cards**: `#161616` background, `3px solid #5500FF` left border, 12px radius, purple 7×7 dot + 10px 700 uppercase label + 14px body. This pattern repeats in Home, Trade, SignalDetail, AssetDetail, Cash, Rebalancer, Success screens.

---

## 1. Data: `src/data/mockState.js`

Single source of truth for every mock screen. Imported directly by most components; many components spread parts of it over live computed values.

### `user`
```
{ name: 'Beau', archetype: 'accumulator', trust_score: 2,
  investor_style: 'growth', active_thesis: 'active_growth',
  experience_level: 'experienced', onboarding_complete: true,
  member_since: '2024-09-12' }
```
`trust_score <= 2` drives the "Why this?" expand/collapse button in `SignalDetailScreen`.

### `portfolioDisplayValue: 28800`
Explicit single source of truth for the headline total that `HomeScreen`'s `PortfolioPulseWidget` and `PortfolioScreen` header both display. Live value computed from the tick simulation is intentionally overwritten with this constant before render.

### `portfolio`
```
total_value_usd:      28_800
invested_usd:         21_600.80
uninvested_cash_usd:  7_200
cash_pct:             25
pct_change_today:     +2.07
pct_change_today_usd: +584.00
pct_change_7d:        +4.6
pct_change_30d:       +11.8
all_time_gain_pct:    +12.7
all_time_gain_usd:    +3_240
```

### `weights` (percent of total, keyed by ticker)
`NVDA 22, MSFT 17.6, AMD 11.8, AAPL 9.7, VTI 8.1, IBIT 5.9, cash 25`.

### `holdings` (6 entries, full row each)
Schema: `ticker, name, sector, theme_tag, shares, avg_cost, current_price, value_usd, weight_pct, pct_change_today, change_today_usd, pct_change_7d, pct_change_30d, unrealised_pnl_pct, analyst_pt, analyst_consensus`.

| Ticker | Shares | Avg cost | Px now | Value | Wt | Today% | 7d% | 30d% | Unreal% | PT | Consensus |
|---|---|---|---|---|---|---|---|---|---|---|---|
| NVDA | 13 | 312.40 | 487.20 | 6,333.60 | 22.0 | +4.20 | +8.40 | +12.7 | +55.95 | 600 | buy |
| MSFT | 12 | 380.10 | 421.80 | 5,061.60 | 17.6 | +1.80 | +3.20 | +5.2 | +10.97 | 520 | buy |
| AMD | 19 | 142.30 | 178.40 | 3,389.60 | 11.8 | +3.10 | +5.80 | +14.3 | +25.37 | 215 | buy |
| AAPL | 13 | 195.20 | 214.60 | 2,789.80 | 9.7 | +0.60 | +1.20 | +3.1 | +9.94 | 240 | buy |
| VTI | 10 | 218.40 | 231.90 | 2,319.00 | 8.1 | +0.40 | +0.80 | +2.2 | +6.18 | — | — |
| IBIT | 44 | 34.20 | 38.80 | 1,707.20 | 5.9 | +3.80 | +6.10 | +15.8 | +13.45 | — | — |

All six have `sector` (Electronic Technology / Technology Services / Finance) and `theme_tag` tags (AI Infrastructure, Diversified, Crypto).

### `watchlist` (single entry)
```
PLTR · Palantir Technologies · $21.80 · +1.20% · PT 28 · hold
```

### `active_insights` (6 entries)
- **SIG_001** earnings / amber · "NVDA reports Thursday" · badge `THIS WEEK` · routes `insight_detail` → default variant.
- **SIG_002** analyst / purple · "MSFT price target $520 · +23% upside" · badge `HIGH` · routes `asset_detail` (special-cased — MSFT goes to AssetDetail not SignalDetail).
- **SIG_003** rotation / teal · "Capital rotating into Defence Tech" · `tickers_preview: [PLTR, LMT]`, `theme_id: THEME_DEFENCE` · routes `insight_detail` → rotation variant.
- **SIG_004** theme / purple · "AI Infrastructure up 6.8% this week" · `tickers_preview: [NVDA, MSFT, AMD]`, `theme_id: THEME_AI` · routes `insight_detail` → theme variant.
- **SIG_005** earnings_multi · "Your two biggest positions report this week" · `earnings[]` with per-ticker `{eps_est, rev_est, weight_pct, shares, agent_note, when}` for NVDA (Thu) and MSFT (Fri) · routes `insight_detail` → earnings_multi variant.
- **SIG_006** loop_close · "Your AI Infrastructure rebalance is paying off" · `loop: { action_summary, executed_at: 'Jan 18', portfolio_impact_usd: 1247, positions: [NVDA +12.1%, MSFT +4.3%, AMD +2.8%], agent_note }` · routes `insight_detail` → loop_close variant.

Initial ordering in `AppShell.insights` state is deliberately `['SIG_002','SIG_001','SIG_003','SIG_004','SIG_005','SIG_006']` (MSFT analyst first, earnings second), derived from the mockState list.

### `earnings_strip`
`NVDA Thu 7.24 EPS · MSFT Fri 3.11 EPS` — feeds the EarningsWidget on Home.

### `theme_baskets` (3 entries)
- **THEME_AI** "AI Infrastructure" · perf_7d +6.8% · tickers [NVDA, MSFT, AMD] · suggested_weights [40, 38, 22] · all `is_held: true` · combined 51.4% of portfolio.
- **THEME_DEFENCE** "Defence Tech" · perf_7d +4.2% · tickers [PLTR, LMT] · suggested_weights [60, 40] (note: Rebalancer's defence flow overrides to 5/5) · `is_held: false`.
- **THEME_CRYPTO** "Crypto Infrastructure" · perf_7d +8.4% · tickers [IBIT (held), COIN, MSTR] · suggested_weights [60, 25, 15].

### `memory`
- `signal_history`: ignored NVDA +14% (never acted), accepted MSFT +13.8% (still held).
- `action_history`: MSFT buy $2,400, rebalance Jan 18 2025 +8.2%.
- `last_rebalance_date`: `'2025-01-18'` (AppShell computes "62 days" for Rebalancer banners).
- `preference_state`: `concentration_cap_pct: 30`, `concentration_cap_pct_theme: 55`, `auto_confirm_insights: false`. Used by `RebalancerSuccessScreen` agent note ("This brings NVDA within your 30% cap.").

### `pending_tradestack`
```
theme: null, tickers: [VTI, AAPL, IBIT], weights: [45, 35, 20], max_budget: 7_200
```
Used only by `TradeStackConfirmScreen` and `TradeStackSuccessScreen` as the default fallback body.

### `rebalancer`
`current_weights` and `suggested_weights` maps with `impact_summary`. Suggested: `NVDA 22, MSFT 18, AMD 13, AAPL 12, VTI 10, IBIT 7, CASH 18`.

### `chartData`
Five series keyed `'1D', '1W', '1M', '3M', 'All'`. `1D` is 30 points climbing `28216 → 28800`. `All` is 60 points climbing `22100 → 28800`. Consumed by `PortfolioChart` as both a line chart and (via `holdings`) a bar view.

### `agent_ticker_lines` (4)
Rotated by `HomeScreen.AgentTicker` every 4 seconds with a 400ms crossfade:
1. "NVDA reports Thursday — four consecutive earnings beats"
2. "AI Infrastructure up +6.8% this week"
3. "Morgan Stanley raised MSFT PT to $520"
4. "$7,200 cash ready to deploy"

---

## 2. Context / Providers

### `PriceContext.jsx`
- `HIGH_VOL = new Set(['NVDA','SMCI','IBIT'])` — comment in source: "high-vol names get ±0.25% max move, everyone else ±0.15%".
- `buildCurrentPrices()` seeds from `holdings + watchlist`.
- `buildOpenPrices()` computes each ticker's yesterday open = `currentPrice / (1 + pctToday/100)` (constant for the session so "+X% today" resolves to live price - open).
- Tick interval: `3000 + Math.random()*1000` (3–4 seconds).
- Exposes `usePrices()` → `{ prices, openPrices }`.

### `PortfolioContext.jsx`
- `PortfolioProvider`: holdings + cash (from mockState) + `executedActions: Set<string>` of trade-action ids. Methods: `executeTradeStack`, `executeSell`, `executeRebalance` — all currently just insert an action id into the ledger (no actual holding mutation).
- `useLivePortfolio()` derives:
  - `rawHoldings`: each holding spread with live `current_price` + recomputed `value_usd` + `pct_change_today` from `openPrices`.
  - `liveHoldings`: raw holdings with `weight_pct` recomputed from live total.
  - `livePortfolio`: spreads `mockState.portfolio` then overwrites `total_value_usd, invested_usd, cash_pct, pct_change_today, pct_change_today_usd` with live values.
- Screens that need the pinned "$28,800" headline explicitly overlay `mockState.portfolioDisplayValue` / `mockState.portfolio` fields over the live spread — see `PortfolioScreen` and `PortfolioPulseWidget`.

### `BasketContext.jsx`
- `INITIAL_BUY_THEMES` is seeded from `theme_baskets[0]` (AI Infrastructure) with `{ id, name, perf7d, tickers }`.
- State shape: `buyThemes[]`, `buyStocks[]`, `sellQueue: Set<string>`.
- Methods: `addStock(array-or-single)`, `addTheme`, `addToSellQueue(ticker)`, dedup by ticker or theme id.

---

## 3. `AppShell.jsx` — routing + top-level state

### Screen state machine
`currentScreen` can be any tab (`home|portfolio|basket|rebalance|market`) or a flow screen listed in §0.

`NO_SCROLL_SCREENS = Set([trade, trade_confirm, trade_success, tradestack_confirm, tradestack_success, rebalancer_success, signal_detail, asset_detail])`.

`FLOW_SCREENS` = the same set plus `tradestack`, `rebalancer`, `cash_distribution` — these bypass the tab bar / scroll container.

### Insight tap routing (`handleInsightTap`)
```
if insight.routes_to === 'rebalancer' → currentScreen = 'rebalancer'
else if insight.routes_to === 'asset_detail' → asset_detail (ticker from insight.ticker)
else → signal_detail
```
The initial insight order is hard-coded in `AppShell.jsx`:
```
['SIG_002','SIG_001','SIG_003','SIG_004','SIG_005','SIG_006']
```
`handleThemeInsightTap` (called from Market theme tiles) always loads `SIG_004` (AI Infrastructure) regardless of which theme was tapped. **Inconsistency note**: Market's `handleSelectTheme` passes `insightId` per-theme but the shell resolver still normalises to SIG_004. Defence/crypto tiles only reach SignalDetail's theme variant by going through this resolver.

### Cash Deploy routing (passed to `HomeScreen` + `PortfolioScreen`)
```
onAddToExisting → cash_distribution
onInvestNew     → home + market tab switch
onKeepCash      → set suppressedUntil = now + 7 days (no screen change)
```

### Rebalancer routing
```
if isDefenceFlow (selectedInsight?.theme_id === 'THEME_DEFENCE')
  → mode 'suggested', targets = hard-coded PLTR 5 / LMT 5 + existing holdings rescaled
else if selectedInsight?.routes_to === 'rebalancer' (theme cards, manual mode)
  → mode 'suggested', targets = mockState.rebalancer.suggested_weights
else
  → mode 'manual'
```

### Other shell handlers
- `SignalDetailScreen.onTrade(ticker)` creates a synthetic `EARNINGS_TRADE` insight and routes to `trade`.
- `asset_detail.onBack` always returns to `home` (regardless of where it was entered from).
- `handleNavigateToAsset` is passed down to PortfolioScreen and only triggers for `NVDA` (other holdings open the in-portfolio holding sheet instead).

---

## 4. `HomeScreen.jsx`

### Layout order (vertical, from top)
1. Greeting header (time-based "Good morning/afternoon/evening, Beau")
2. **PortfolioPulseWidget** (always pinned, not draggable)
3. **AgentTicker** chip (always shown)
4. Draggable widget stack — default order:
   1. `portfolio_pulse` (rendered separately above, excluded from drag list)
   2. `nvda_critical`
   3. `earnings`
   4. `analyst`
   5. `rotation_signal`
   6. `theme`
   7. `cash_nudge`
   8. `loop_close`
5. Nothing below the stack (direct to nav bar)

Drag-and-drop is HTML5 (`DraggableWidget`): `scale(1.015)` on hover, drop target gets `outline: 2px rgba(101,0,255,0.45)`.

### Keyframes
`trustPulse` (injected in a `<style>` on mount): `0%/100% opacity 1, 50% opacity 0.45`. Used on the 6×6 dot inside the agent ticker.

### `getGreeting(h)` ranges
`h < 12` → "Good morning", `h < 17` → "Good afternoon", else "Good evening".

### `SPARKLINE_DATA`
Hard-coded `[57800, 58900, 58400, 59700, 60100, 60800, 61548]` — used as a pure visual polyline in the pulse widget (intentionally unrelated to the $28,800 displayed number — comment explains "decorative only").

### `AgentTicker`
- Rotates through `mockState.agent_ticker_lines` every 4000ms. 400ms opacity crossfade.
- Background `rgba(101,0,255,0.08)`, border `rgba(101,0,255,0.2)`, border-radius 12, padding 10 14.
- Leading 6×6 `#6500FF` dot with `trustPulse` animation.
- Text 13px 500 `#E5E7EB`.

### Widgets

**`PortfolioPulseWidget`** (`#161616`, radius 14, padding 16, left border `3px #5500FF`)
- Header label `"PORTFOLIO"` — 12px 700 letter-spacing `0.08em` `#D1D5DB`.
- Big value: 32px 700 `#FFFFFF` letter-spacing `-0.8px`, formatted as `$28,800` (no cents) — **explicitly overrides live value** via `{ ...livePortfolio, total_value_usd: mockState.portfolioDisplayValue }`.
- Sub line: `+$584 · +2.07% today` — signed, colour `#00C896` when `pct_change_today >= 0`, else `#FF3B30`.
- Right-aligned 60×32 sparkline polyline, stroke `#6500FF` 1.75px.
- Divider `rgba(255,255,255,0.06)`.
- Footer: purple dot + uppercase label `"UP TODAY"` + narrative sentence "NVDA earnings momentum driving today's gain."

**`NvdaEarningsWidget`**
- Background `#1A1A2E`, amber gradient overlay `linear-gradient(135deg, rgba(245,158,11,0.16) 0%, transparent 60%)`.
- Left border `3px rgba(245,158,11,0.6)`.
- Uppercase label `"NVDA"` (16px 700), headline body "NVDA reports Thursday after close. EPS estimate $7.24. Worth reviewing before the print."
- Footer link "Review position →" colour `#F59E0B`.
- Tap → `handleInsightTap(SIG_001)` → SignalDetail default variant.

**`EarningsWidget`**
- `linear-gradient(135deg, rgba(245,158,11,0.13) 0%, #111120 65%)`, left border 4px `#F59E0B`.
- `"EARNINGS"` label 11px 700 `#F59E0B`.
- Two per-ticker blocks (NVDA row / MSFT row): logo 32 + ticker pill + EPS est + day/session label.
  - NVDA $7.24 est · Thu · After close
  - MSFT $3.11 est · Fri · After close
- Footer line "Your two biggest positions report this week. Tap to review →" colour `#6500FF`.
- Tap → SIG_005 (earnings_multi variant).

**`AnalystWidget`**
- `linear-gradient(135deg, rgba(139,92,246,0.12) 0%, #13132A 60%)`, left border 4px `#8B5CF6`.
- `"ANALYST"` label 11px 700 `#8B5CF6`.
- Right-aligned `"HIGH"` pill `rgba(139,92,246,0.2)` bg, `#A78BFA` text.
- MSFT pill chip `rgba(139,92,246,0.2)` + logo + "MSFT".
- Headline "PT raised $415 → $520" 15px 700 `#FFFFFF`.
- Footer "+25% upside gap · Tap to explore →" `#6500FF`.
- Tap → `handleInsightTap(SIG_002)` → routes to `asset_detail` (MSFT).

**`RotationSignalWidget`**
- `linear-gradient(135deg, rgba(0,188,212,0.10) 0%, #111120 65%)`, left border 4px `#00BCD4`.
- `"ROTATION"` label 11px 700 `#00BCD4`.
- Headline "Capital rotating into Defence Tech. You have no exposure." 15px 700.
- Two constituent chips (PLTR, LMT) using `rgba(0,188,212,0.15)` bg + `rgba(0,188,212,0.35)` border.
- Footer "Explore rotation →" `#00BCD4`.
- Tap → SIG_003 (rotation variant).

**`ThemeTrackerWidget`**
- `linear-gradient(225deg, rgba(101,0,255,0.12) 0%, #1A1A2E 65%)`, left border 3px `#6500FF`.
- `"THEME"` label, `"+6.8% this week"` green pill `rgba(0,200,150,0.15)` bg `#00C896` text.
- Headline "AI Infrastructure" 16px 700.
- Three ticker chips (NVDA, MSFT, AMD) with a 5×5 `#8B5CF6` "held" dot before each.
- Tap → SIG_004.

**`CashNudge`**
- `linear-gradient(90deg, rgba(255,45,155,0.12) 0%, #13132A 60%)`, left border 4px `#FF2D9B`.
- 20×20 piggy bank icon, "$X uninvested" + "Deploy →" link colour `#FF2D9B`.
- Amount pulled from `mockState.portfolio.uninvested_cash_usd` (→ `$7,200`).
- Tap → opens `CashDeploySheet`.

**`LoopCloseCard`**
- `linear-gradient(120deg, rgba(16,185,129,0.08) 0%, #111120 65%)`, left border 4px `#00C896`.
- `"LOOP CLOSE"` label 11px 700 `#00C896` + "7 days ago" timestamp.
- "AI Infrastructure basket · Jan 18" 11px subtitle.
- Performance line "NVDA +12.1% · MSFT +4.3% · AMD +2.8%" 14px 700.
- Narrative "AI Infrastructure basket deployed".
- Impact line "+$1,247 portfolio impact since execution" `#00C896`.
- Tap → SIG_006 (loop_close variant).

**`WidgetSettingsSheet`**
- Bottom sheet invoked from a gear icon at top of widget list. Currently a placeholder "Coming soon" with a single `Close` button.

---

## 5. `MarketScreen.jsx`

Header `"Market"` 28px 800 with a `Today` / `Themes` segmented tab bar below (rgba white pill container, active tab `#6500FF`).

### Global maps
- `BADGE_COLORS`: `NVDA #76b900, MSFT #00a4ef, AMD #ED1C24, LMT #003087, RTX #cc0000, PLTR #1a1a2e, IBIT #f7931a, COIN #0052ff, MSTR #ff6b00`.
- Uses the same `CLEARBIT_DOMAINS` / `FULL_BLEED` / `PADDED` / `INVERTED` logo conventions as other screens.

### `TodayTab`
1. **Briefing card** — purple gradient (`linear-gradient(135deg, rgba(101,0,255,0.18) 0%, #120E1F 70%)`), "AGENT BRIEFING" label, narrative with inline clickable ticker links (NVDA·Thu, MSFT·Fri, AMD↑).
2. **ACTIVE STORIES** horizontal scroll — each card `width: 72%`, border-radius 16, inline left-border of the story's accent colour.
   - `ACTIVE_STORIES` (3):
     - **NVDA**: accent `#F59E0B`, background `linear-gradient(135deg, rgba(245,158,11,0.15) 0%, #111118 70%)`, headline "NVDA earnings Thursday", sub "EPS est $7.24", pctChange `+4.2`, 20-point sparkline, CTA "View NVDA →", routes `asset`.
     - **AMD**: accent `#34D399`, headline "AMD upgraded today", sub "Morgan Stanley PT $220", pctChange `+3.1`, CTA "View AMD →".
     - **MSFT**: accent `#8B5CF6`, headline "MSFT analyst upgrade", sub "PT raised to $520", pctChange `+1.8`, CTA "View MSFT →".
   - Tapping any story routes to `asset_detail` via `onNavigateToAsset(ticker)`.
3. **THEMES** horizontal scroll — pills `width: 78%`, border-radius 16, theme accent left border.

### `ThemesTab`
Intro copy (top): _"Themes are multi-name theses filtered to what's relevant for your portfolio right now."_ 13px 500 `#D1D5DB`.

Then a full-width vertical stack of `ThemeCard` components (see §21).

### `THEMES` data
| id | name | color | perf7d | exposureLabel | insightId |
|---|---|---|---|---|---|
| ai | AI Infrastructure | `#6500FF` | +6.8% | "You hold 51% across NVDA, MSFT, AMD" | SIG_004 |
| defence | Defence Tech | `#00BCD4` | +4.2% | "You have no exposure" | SIG_003 |
| crypto | Crypto Infrastructure | `#F59E0B` | +8.4% | "IBIT in portfolio (5.9%)" | — |

Each theme has `bg` (gradient), `borderColor`, `color` (accent), `accentColor` (chip dot), `whyMovingLabel`, `whyMoving`, `analystNote`, `tickers` (with `held` boolean), `cashAvailable: 7200`.

### `handleSelectTheme(theme)`
Routes to `onSelectThemeInsight({ insightId: theme.insightId })` if present (AI and Defence), otherwise does nothing. **Inconsistency**: Crypto card has no insightId and is therefore untappable — a dead tap target.

### Ticker pill styling
Both in the Today horizontal scroll and the Themes full cards, constituent pills use:
- Background `${theme.color}22` (hex alpha 13%)
- Border `1px solid ${theme.color}55` (hex alpha 33%)
- Held dot: 6×6 filled `theme.accentColor`; unheld is the same dot at lower opacity or hollow

(Recent edit: pills were unified to `theme.color` after previously being a generic grey; see git history.)

### Section labels
`#a78bfa` uppercase 11px 700 letter-spacing `0.08em`.

---

## 6. `PortfolioScreen.jsx`

### Layout order
1. Header block (`padding: 8px 20px 0`)
   - Uppercase label `"Portfolio"` 13px 600 `#D1D5DB`
   - Total value 38px 700 `#FFFFFF` letter-spacing `-1.5px`, formatted `en-US` with 2 decimals → `$28,800.00` (pulled from `mockState.portfolio.total_value_usd`, **not** the live value)
   - Day change line: `+$584.00 · +2.07% today` colour `#00C896`, interior separator `#D1D5DB`
   - All-time gain sub-line `+12.7% all time` 13px 500 `#D1D5DB`
2. `AgentNarrativeCard` — `#161616` bg, 3px `#5500FF` left, 7×7 `#6500FF` dot, hard-coded text "NVDA +4.2% post-earnings driving today's gain. AMD pulling back slightly."
3. `PortfolioChart` (line + bar view toggle — see §19)
4. Holdings header row: `"Holdings"` label + `SortDropdown`
5. Holdings list (6 rows + CASH row)
6. `HoldingSheet` (conditional bottom sheet)
7. `BasketQueueSheet` (conditional bottom sheet)
8. Toast (conditional)
9. `CashDeploySheet` (conditional bottom sheet)

### Holding rows
`HoldingRow` — padding `10px 20px`, divider `1px rgba(255,255,255,0.05)`.
- 32×32 TickerLogo (`logoFallback` radius 10, same Clearbit config as other screens).
- Left col:
  - `TICKER · Display Name` (13px 700 white + 12px 400 `#D1D5DB`) — `DISPLAY_NAMES` map overrides holding.name.
  - **All-time gain** line: `+$X · +Y.Y%` (11px 500, green/red). Computed from `(current - avg_cost) * shares` and `(current - avg) / avg * 100`. Gains are formatted as absolute USD, no decimals, and a single signed percent with 1 decimal.
- Right col:
  - Position `value_usd` 14px 700 white (`$X,XXX` no decimals, recomputed from `shares * current_price`)
  - Weight `weight_pct` 11px 500 `#D1D5DB`, 1 decimal.
- Only `NVDA` navigates to `asset_detail` (explicit `if (h.ticker !== 'NVDA') return;` comment is intentional — guards other tickers from opening the unfinished asset detail). Other rows open the `HoldingSheet` bottom sheet instead.

### `CashRow`
- Custom row: 32×32 `PiggyBank.svg` asset.
- Left: `CASH · Uninvested cash` + link `"Deploy capital →"` 11px 600 `#6500FF` (opens `CashDeploySheet`).
- Right: `$7,200` + `25.0%`.

### `HoldingSheet`
- Header: logo + `TICKER · Display Name` + current price (2 decimals) + today % (signed, green/red, 12px 500).
- Two actions: **Add to Basket** (outline ghost button) and **Trade** (purple gradient) — `linear-gradient(180deg, #6600FF 0%, #5500FF 100%)`, boxShadow `rgba(85,0,255,0.35)`.

### `BasketQueueSheet`
Prompt "How would you like to queue this asset?" + two buttons (`Sell` outline, `Buy` purple). Triggers toast `"Added to basket ✓"` or `"Added to sell queue ✓"` for 2000ms.

### `SortDropdown`
Options: `['Value', 'P/L: High to Low', 'P/L: Low to High']`. Sort by value is `value_usd` descending; P/L options use computed gain. Pill styled: `rgba(255,255,255,0.07)` bg, border-radius 99, 11px 500 `#D1D5DB`. Open state shows check-mark in front of active item, menu `#1E1E1E` background.

### Toast
`position: fixed, bottom: 110, transform: translateX(-50%)`, rounded pill, 13px 600, box shadow.

---

## 7. `SignalDetailScreen.jsx` (insight detail — 5 variants)

Sticky header pattern for all variants: back arrow + centred `headerLabel` (uppercase small) + `headerTicker` (20px 700 white) + 40px spacer for symmetry.

Shared style keys (`s.rationaleBlock`, `s.agentDot`, `s.rationaleLabel`, `s.rationaleText`, `s.ctaPrimary`, `s.ctaOutline`, `s.dismissLink`, `s.footer`) render the same "agent observation" card pattern used elsewhere: `#161616` bg, 3px `#5500FF` left border, `box-shadow: 0 4px 24px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.06)`.

Utility maps at top of file: `CLEARBIT_DOMAINS` (adds PLTR/LMT/RTX), `BADGE_COLORS_SIG` (`PLTR #1a1a3e`, `LMT #003087`, `RTX #cc0000`), same `FULL_BLEED/PADDED/INVERTED` sets.

`ASSET_FUNDAMENTALS` (per-ticker price target, upside, analyst count, buy %, upgrades) and `EARNINGS_HISTORY` (4 quarters each for NVDA, MSFT, AMD) are both declared in this file — duplicated from `AssetDetailScreen.MOCK` (see §10, **Known inconsistencies**).

`MARKET_STATUS = { state: 'after_hours', afterHoursChange: -0.80, afterHoursChangeUSD: -3.90 }` — not currently rendered in this file but duplicated from AssetDetail.

`PriceSparkline()` uses a hard-coded `NVDA_7D = [856, 869, 852, 868, 882, 897, 924.80]` series. W×H 350×80, PAD 10. Cubic-bezier smoothed via the local `smoothPath()` helper. Gradient `linear-gradient` `#5500FF` 0.25 → 0. 7-day/"Today" labels below.

`getMemoryReference(insight)` looks up `memory.signal_history` for an accepted `prompt_id` match and returns `"You added {ticker} on a similar insight — +X% since."` (italic line under the rationale). Only shown in the **Default** variant.

### Variant A — **Rotation** (`insight.type === 'rotation'`)
Header label colour `#00BCD4`, title "Defence Tech".

Body order:
1. Perf line `+4.2% this week · Defence Tech theme`
2. Teal sparkline (350×80) blending normalised `DEFENCE_7D_PLTR = [19.2, 19.8, 20.1, 20.6, 21.0, 21.4, 21.8]` and `DEFENCE_7D_LMT = [438, 441, 445, 449, 452, 456, 461]`. Stroke `#00BCD4`, gradient `#00BCD4` 0.25 → 0.
3. `CONSTITUENTS` label 11px 700 `#00BCD4`.
4. Two ticker rows (PLTR, LMT) — logo 38 + ticker 15px 700 + name 12px + right-aligned price `$21.80` / `$461.00` + signed change pct (green/red).
5. `"WHAT'S DRIVING THE MOVE"` agent rationale card with dot, label "Capital rotating into Defence Tech", body paragraph about NATO spend / Government AI contracts.
6. Analyst Backing box — `rgba(255,255,255,0.04)` bg, 3px `#6500FF` left: "2 upgrades across PLTR and LMT in the last 30 days".
7. `"Dismiss this insight"` link button.

Footer: single full-width CTA `"Open in Rebalancer →"` → `onRebalance` → AppShell sets rebalancer mode `suggested` with Defence targets.

### Variant B — **Theme** (`insight.type === 'theme'`)
Header label purple (default), title "AI Infrastructure".

Body:
1. Perf line `+6.8% this week · AI Infrastructure theme` `#6500FF` + `#D1D5DB`.
2. Purple sparkline using `THEME_7D = [26890, 27234, 27812, 28089, 28312, 28601, 28800]`. Stroke `#5500FF`.
3. `CONSTITUENTS` — three rows (NVDA, MSFT, AMD) with logo, ticker, name, held status, right-aligned `value` (formatted `$6,334` / `$5,062` / `$3,390`) + weight% (`22.0% / 17.6% / 11.8%`).
4. Agent rationale card "AI Infrastructure up 6.8% this week" with driver paragraph (NVDA earnings, AMD upgrade, 51% exposure, $7,200 cash).
5. Analyst Backing box — "11 upgrades across NVDA, MSFT, and AMD in the last 30 days".
6. Dismiss link.

Footer: `"Open in TradeStack →"` → `onAddToBasket`.

### Variant C — **Earnings Multi** (`insight.type === 'earnings_multi'`)
Header label `#F59E0B` `"EARNINGS INSIGHT"`, title `"This Week"`.

Body:
1. Agent rationale card — "Two positions report this week" + `insight.context` paragraph.
2. Per-ticker amber-bordered cards (iterated over `insight.earnings` from mockState SIG_005):
   - Border: `1px rgba(245,158,11,0.15)` + 3px `rgba(245,158,11,0.6)` left.
   - Row: logo 38 + ticker 15px 700 + name 11px + right-aligned `when` pill (e.g. `"Thu · After close"`) 12px 700 `#F59E0B`.
   - Stats row (3 columns, divider `1px rgba(255,255,255,0.06)`):
     - `EPS Est.` — from `e.eps_est`
     - `Rev Est.` — from `e.rev_est`
     - `Your Position` — computed live: `$<h.value_usd rounded> · <e.weight_pct>%`
   - Agent note paragraph (12px 400 `rgba(255,255,255,0.65)`).
   - Per-ticker CTA `"Review NVDA →"` / `"Review MSFT →"` — purple gradient, 11px vertical padding, 13px font.
3. Dismiss link.

### Variant D — **Loop Close** (`insight.type === 'loop_close'`)
Header label `#00C896` `"LOOP CLOSE"`, title "AI Infrastructure".

Body:
1. Executed card — `rgba(16,185,129,0.08)` bg, `1px rgba(16,185,129,0.2)` border, radius 12. Label `"EXECUTED · Jan 18"` + `loop.action_summary`.
2. `"SINCE JAN 18 REBALANCE"` label.
3. Three position rows (NVDA, MSFT, AMD). Per-row uses a hard-coded local map `USD_SINCE = { NVDA: 764, MSFT: 219, AMD: 95 }` for the dollar gain under the ticker name, followed by `· +X%` from `loop.positions`.
4. "Portfolio impact since execution" card — `#161616`, 3px `#00C896` left border. Value `+$1,247` 17px 700 `#00C896`.
5. Agent note card — standard rationale block with dot, label "Since your last rebalance", body 13px `loop.agent_note`.

Footer: single CTA `"Back to portfolio"` → `onBack`.

### Variant E — **Default** (earnings/analyst/agent generic)
Used for SIG_001 (NVDA earnings).

Body:
1. **Portfolio holding card** (if `holding` exists) — `#161616`, 3px `#6500FF` left, radius 12, padded 14/16. Logo 36 + `TICKER · Name` + signed gain `$X · Y.Y%` in green/red. Right: position value + weight.
2. **Agent observation block** — `rationaleBlock` with dot + label ("Reports Thursday after close" for earnings / "Analyst move today" for analyst) + `insight.context`.
   - If `rationaleExpanded` false → shows only `context.split('.')[0] + '.'`.
   - Memory reference italic line shown via `<ClockIcon />` if `memRef` exists.
   - If `user.trust_score <= 2` the "Why this?" chevron toggle is shown; expanded state shows "Show less".
3. **Earnings history card** — `#161616`, 3px `#6500FF` left. Label `"EARNINGS HISTORY"` or `"TRACK RECORD"`, right side badge `"N beats in a row"` if `beats >= 3`. Row of four 12×12 circles: filled `#6500FF` for beat, white hollow for miss, dim grey ring for upcoming. Quarter labels (`Q3'24` … `Q2'25`).
4. **Analyst view** — 12px header `"ANALYST VIEW"` + inline SVG progress bar: current price between 52-week low and price target, upside fill `#6500FF`, white+purple dot at current position. Footer line `"+X% upside · N upgrades in the last 30 days"`.
5. Dismiss link.

Footer: two buttons side-by-side — `Add to basket` outline + `Trade TICKER` purple gradient.

---

## 8. `AssetDetailScreen.jsx`

Section order (9 sections, gap 24 between):

### 1. Price block
- Price 34px 700 `var(--font-headline)` letter-spacing `-1px`.
- State icon:
  - `after_hours` → purple moon SVG.
  - `pre_market` → 🌅 emoji.
  - `live` → uppercase `LIVE` 10px 700 `#6500FF`.
- Regular-session pct/usd change (signed, green/red) + label `"Regular session"`.
- If after_hours, a second line `+/- X% · ±$X.XX · After hours` using `MARKET_STATUS.afterHoursChange` and `...ChangeUSD` (hard-coded to `-0.80%` / `-$3.90`).

### 2. Your Position
Shown only if `HELD_POSITIONS[ticker]` exists. `#111118` bg, 3px `#6500FF` left.
- Logo 36 + `TICKER · Full name`
- Green gain line `gainUSD · gainPct` (strings pre-formatted in the `HELD_POSITIONS` map)
- Right: `currentValue` (no decimals) + `portfolioPct%` (1 decimal)

### 3. Chart (`Sparkline`)
- SVG 320×110, `preserveAspectRatio: 'none'`, smoothed cubic-bezier.
- 20-point `SPARKLINE[ticker]` series (hard-coded per-ticker normalised 0–100 values).
- Stroke `#6500FF` 2px; area fill `linearGradient` `#6500FF` 0.22 → 0.
- Dashed horizontal line at the cost-basis Y position + floating `$cost_basis` pill on the chart.
- Range bar below: `['1D', '1W', '1M', '6M', '1Y', 'All']` — default `1M`. Active pill is `#6500FF` background.

### 4. Why it's moving
- `rgba(101,0,255,0.06)` bg, 3px `#6500FF` left, radius `0 12px 12px 0`.
- Label = `data.cardHeadline` (e.g. "Earnings Thursday", "Analyst upgrade today").
- Body = `data.agentView` paragraph (ticker-specific narrative).

### 5. Analyst Rating
Shown only if `analystRatings.priceTarget` is not null.
- `"Analyst Rating"` section label (10px 700 `#6500FF`).
- `analystCard` bg `rgba(255,255,255,0.04)`.
- Split horizontal bar (height 4) — purple buy / grey hold / darker sell. Widths from `buy / hold / sell` percents.
- Legend row: `Buy X%` `Hold Y%` `Sell Z%`.
- Divider + bottom row: "Price target (1Y)" `$620` + `+27.2% upside` (green).

### 6. Earnings History
Same dot-pattern design as SignalDetail: row of 5 dots for `Q3'24 … Q3'25`, beat filled, miss hollow white, upcoming hollow dim, + optional `"N consecutive beats"` label if `consecutiveBeats >= 3`. Card bg `rgba(255,255,255,0.03)`.

### 7. Key Stats
`#111118` container. Four rows with divider `1px rgba(255,255,255,0.05)`:
- Market cap
- Volume (24h)
- 52-week high
- 52-week low

### 8. About
`#111118` container. Sector pill `rgba(101,0,255,0.12)` bg + `rgba(101,0,255,0.4)` border + `#6500FF` text. Description paragraph 13px `#E5E7EB` line-height 1.6.

### 9. Recent Coverage
`#111118` container. Per-article row:
- 52×52 radius-8 thumbnail — dispatched by `getNewsThumbnail(source)`:
  - source contains `coindesk` or `blackrock` → `<CryptoThumbnail />`
  - source contains `morgan` or `barron` → `<EarningsThumbnail />`
  - otherwise → `<AITechThumbnail />`
- Uppercase source + "· time ago".
- Headline 13px 500 `#E5E7EB`.

### Fixed CTA row
`ctaRow` fixed at `bottom: 83`:
- If user holds the asset: `Add to basket` (outline) + `Trade` (purple gradient).
- If not held (watchlist): `Add to basket` + `Buy`.

### Basket bottom sheet
Two states (`'prompt'` → `'confirmed'`):
- Surface: `linear-gradient(160deg, #1C0F3F 0%, #110A2A 60%, #0D0D1A 100%)`, radius 24, box-shadow `0 -4px 60px rgba(101,0,255,0.25), 0 0 0 1px rgba(101,0,255,0.15)`.
- Drag handle 36×4 `rgba(255,255,255,0.2)`.
- **Prompt state**: "Add to basket" header + "How would you like to queue {ticker}?" + `Buy` (purple gradient) / `Sell` (outline).
- **Confirmed state**: green check badge + "Added to basket" + "{fullName} ({ticker}) has been added to your basket." + two buttons (`Go to basket` outline → `onAddToBasket`, `Close` purple).
- Touch + mouse drag: if `dragY > 80` the sheet dismisses, else it springs back with `transition: transform 0.3s cubic-bezier(0.32, 0.72, 0, 1)`.
- Body's `overflow: hidden` + `pointerEvents: none` while sheet open.

### `MOCK` map (per-ticker)
Rich fixture for NVDA, MSFT, AMD, AAPL, VTI, IBIT, each with `fullName, cardHeadline, price, changePercent, changeUSD, agentView, analystRatings, earnings, keyStats, about, news`.

`HELD_POSITIONS` map provides `currentValue, gainPct, gainUSD, costBasis, portfolioPct` for the 6 held tickers — these values are **hard-coded inside this file**, not pulled from `mockState.holdings`. (**Known inconsistency** — see §23.)

---

## 9. `TradeScreen.jsx`

### Header
- Back arrow, center meta (`TICKER` 20px 700 + tiny row `$price pct_today · all-time gain`), placeholder right column for symmetry.

### Mode toggle
Two-segment pill: `Schedule` / `Real-time`. When switching to Real-time a confirmation sheet is shown (see below).

### Agent observation card
Only rendered when `insight.context` exists. `#161616`, 3px `#5500FF` left border, 10px 700 uppercase label (`"Reason to trade"` or insight-specific) + 14px body.

### CircularDial (the centrepiece)
- SVG geometry constants: `RADIUS = 134`, `STROKE = 11`, `CENTER = RADIUS + STROKE + 24` (so the SVG viewport is `CENTER * 2` px square).
- 60 minor tick marks around the rim (`rgba(255,255,255,0.1)`), 4 major ticks (white, brighter).
- Track ring stroke `rgba(255,255,255,0.08)`.
- Progress arc stroke `#6500FF`, strokeLinecap `round`, sweeps clockwise from 12 o'clock.
- Handle: `rgba(101,0,255,0.9)` fill with outer glow `rgba(101,0,255,0.4)` blur 8.
- Reset tap target: a 40×40 invisible rect at the top (12 o'clock) reseting `tradeAmount` to 0.

### Dial centre content
Two states driven by `showInfo = tradeAmount !== 0`:

**Idle** — single label `"Slide to Trade"` 13px 600 uppercase `rgba(255,255,255,0.75)`.

**Active** — vertical stack (gap 5):
1. Lightning bolt SVG (`#6500FF`) only when `isRealtime`.
2. Pill `→ Buying` / `← Selling` — 9px 700 uppercase, bg `rgba(101,0,255,0.35)` + border `rgba(101,0,255,0.6)`.
3. **Big number** 38px 700 `var(--font-headline)` `#FFFFFF` letter-spacing `-1px` — displays **`newHeldValue`** (the position value that the trade will leave you with), formatted `$X` no decimals.
4. **Delta line** 14px 600 — `+$X` in `#00C896` when buying, `-$X` in `#FF3B30` when selling. Value is `proposedUSD` (absolute) with explicit sign prefix.
5. Weight row: `newPct%` 17px 600 + signed `deltaPct%` 14px 600 (green/red) when `currentHeldPct > 0`.
6. `"Cash Remaining"` label 9px 700 uppercase `rgba(255,255,255,0.65)`.
7. Cash remaining value 18px 700 `var(--font-headline)`, computed as `isBuying ? availableCash - proposedUSD : availableCash + proposedUSD`.

(Plan note: this was recently changed from showing `proposedUSD` as the headline to showing `newHeldValue` with the delta line beneath — `/Users/beausummers/.claude/plans/jiggly-twirling-pearl.md` describes the change and it is already applied in the current source.)

### Preset fractions
Four chips below the dial: `25%`, `50%`, `75%`, `MAX`. Active chip is purple gradient. Each computes as a fraction of `availableCash` (buy) or held value (sell).

### Realtime confirm sheet
Dark bottom sheet with a lightning bolt circle header, title "Enable real-time execution?", body explaining slippage/market hours, and two buttons (`Cancel` outline / `Continue` purple).

### Footer CTA
- If `tradeAmount === 0`: single disabled text `"Drag dial to set position"` 15px 600 `rgba(255,255,255,0.5)`.
- Else: `"Review · Buy $X <TICKER>"` / `"Review · Sell $X <TICKER>"` purple gradient. Sign/label flips based on `isBuying`.

### Global static maps
`HIGH_VOL`, `BADGE_COLORS`, `CLEARBIT_DOMAINS`, `FULL_BLEED/PADDED/INVERTED` duplicated from other screens.

---

## 10. `TradeConfirmScreen.jsx`

### Header
Back arrow + title `"Review Order"` + subtitle `"TICKER · $price"`.

### Mode chip (centered)
- Schedule mode: grey pill `⏱ Scheduled · Next market open`, bg `rgba(255,255,255,0.05)`.
- Realtime: amber pill `[bolt] Real-time execution`, bg `rgba(245,158,11,0.08)` + border `rgba(245,158,11,0.25)`.

### Summary card (`#161616`, radius 14, padding 18 20)
Rows (label / value, divider `rgba(255,255,255,0.05)`):
- `Action` — `Buy NVDA` / `Sell NVDA`
- `Amount` — formatted `$6,334` no decimals
- `Est. shares` — 4-decimal float
- `Price` — 2-decimal
- `Order type` — `Market order` (hard-coded)

### Agent context card
`rgba(85,0,255,0.06)` bg, `1px rgba(85,0,255,0.15)` border, 10px radius, purple dot + first sentence of `insight.context`.

### Disclaimer
13px 400 `rgba(255,255,255,0.55)` line-height 1.5: _"Orders are executed at best available market price. Confirmations take a few seconds."_

### Footer
Two buttons:
- Primary: `Trade Now · TICKER` (realtime) or `Schedule · TICKER` (schedule). Sell variants use `"Sell"` instead. Purple gradient.
- Secondary: `Edit` — outline, calls `onBack`.

---

## 11. `TradeSuccessScreen.jsx`

- 48×48 circle `rgba(85,0,255,0.15)` containing a white-centered `#5500FF` check-mark polyline.
- Title `"Order placed"` 28px 700.
- Subtitle `"{ticker} position updated"` 16px 400 `#D1D5DB`.
- Amount `"$X invested"` 15px 500 `#5500FF`.
- Single CTA `"Back to Home"` purple gradient.

---

## 12. `BasketScreen.jsx`

### Header
`"Basket"` 30px 700.

### Sections
1. **READY TO DEPLOY** (uppercase 11px 700 `#6500FF` letter-spacing `0.08em`)
   - `ThemeDeployCard` per item in `buyThemes`:
     - Margin 16px, `#161616` bg, 3px `#6500FF` left border, radius 16.
     - Theme name 16px 700 + green perf pill `rgba(0,200,150,0.12)` bg / `#00C896` text.
     - Ticker chips row (each `rgba(255,255,255,0.07)` bg).
     - CTA `"Launch TradeStack →"` purple gradient (`180deg #6600FF → #4800DD`, shadow `rgba(85,0,255,0.35)`).
2. **STOCKS** section:
   - Segmented `Buy` / `Sell` toggle — active pill white on `#0A0A0A`, container `rgba(255,255,255,0.07)`.
   - **Buy tab**:
     - `BuyRow` per stock in `buyStocks`:
       - Logo + `TICKER · name`
       - `ChangeLabel` — `↑3.4% · +$0.73` or `↓1.2% · -$0.15` (signed)
       - Right: current price 14px 700 + weight% 11px
     - Empty state: "No stocks in your buy queue" centred.
   - **Sell tab**:
     - `SellHoldingRow` per ticker in `sellQueue`:
       - Pulls from `liveHoldings`, same row layout but uses `holding.value_usd` and `weight_pct`.
     - Empty state: "No positions queued for sale".

### Sticky footer
Shown only when `buyStocks.length > 0 || sellQueue.size > 0`:
- CTA `"Start executing »"` — purple gradient (`180deg #6600FF 0%, #4800DD 100%`), shadow `rgba(85,0,255,0.35)`.
- Position: `bottom: 100, left: 16, right: 16, maxWidth: 361`.

---

## 13. `TradeStackScreen.jsx`

Allocation flow for deploying a theme basket.

### Data resolution
- Tries `themeId` param first, falls back to `mockState.pending_tradestack` (which has `theme: null`, `tickers: [VTI, AAPL, IBIT]`, `weights: [45, 35, 20]`, `max_budget: 7200`).
- `initWeights`: if `resolvedTheme.suggested_weights` matches the ticker count, use it; else equal split with remainder assigned to the last ticker.

### Layout
1. Header: theme name 18px 700 (or `"Deploy Cash"` if no theme) + thesis 13px.
2. `"Adding to existing: TICKER · TICKER"` row when `already_held.length > 0`.
3. **DEPLOY** section:
   - Uppercase label
   - Budget 42px 700 `var(--font-headline)` letter-spacing `-1px` — formatted `$X` no decimals.
   - Slider min `$100`, max `max_budget`, step `$100`.
   - Range labels `$100` / `$X,XXX`.
4. **ALLOCATION** section:
   - Per-ticker row: ticker label (38 min width, 13px 700) + slider + pct% (13px 600) + right-aligned `$amount`.
   - `handleWeightChange`: proportional redistribution keeping sum = 100, floor 1%, ceiling 99%.

### Fixed footer
`"Review Order"` purple gradient → `onReview(budget, weights)`.

---

## 14. `TradeStackConfirmScreen.jsx`

### Header
`"Review TradeStack"`.

### Line-item card (`#161616`, radius 14, padding 16 18)
Per ticker (from `pending_tradestack.tickers`):
- 36 TickerLogo + "Buy TICKER"
- Sub-line: `≈ X.XXXX shares @ $Y.YY`
- Right: `$amount` (no decimals)

### Total row
Divider `rgba(255,255,255,0.12)`, "Total" 14px 500 + value 18px 700 white.

### Agent line
`rgba(85,0,255,0.08)` bg, 10 radius: `"{theme_name} basket. N new position(s) alongside existing {already_held.join(' + ')}."`

> **Inconsistency**: this screen hard-codes `theme_baskets[0]` (AI Infrastructure) rather than using the resolved theme from the previous screen, and also lists tickers from `pending_tradestack.tickers` (VTI/AAPL/IBIT). The narrative therefore always says "AI Infrastructure" even when a different theme is in flight. See §23.

### Disclaimer
Standard line-height-1.5 grey paragraph.

### Footer
`"Schedule TradeStack"` purple gradient → `executeTradeStack(tickers, weights, budget) + onConfirm()`.

---

## 15. `TradeStackSuccessScreen.jsx`

- Purple check circle 56×56 `rgba(85,0,255,0.15)` + `#5500FF` check polyline.
- `"TradeStack deployed"` 28px 700.
- `"{theme_name} basket active"` 15px — again hard-coded to `theme_baskets[0]` (AI Infrastructure).
- Summary card `#1A1A1A`: `"$X invested across N position(s)"` + `"TICKERS · TICKERS added to portfolio"` (from `pending_tradestack.tickers`).
- CTA `"Back to Home"` purple gradient.

---

## 16. `RebalancerScreen.jsx`

### Global constants
```
REBALANCE_FLOOR     = 1.0    // min target weight per holding
GLOBAL_RANGE_MIN    = 5
GLOBAL_RANGE_MAX    = 20
GLOBAL_RANGE_STEP   = 5
```
`TICKER_NAMES`, `BADGE_COLORS`, `CLEARBIT_DOMAINS` maps. `SEARCHABLE_TICKERS` (curated list for the add-position search): `PLTR, LMT, RTX, AMZN, GOOGL, META, TSLA, COIN`.

### Modes
- **Manual** (default) — user adjusts sliders from current weights.
- **Suggested** — entered via insight routing; seeded with preset targets.

### `ManualModeBanner`
Rendered in manual mode when `nvdaPct >= 20`.
- Purple card (`rgba(101,0,255,0.08)` bg + `1px rgba(101,0,255,0.2)` border + 3px `#6500FF` left).
- Label `"YOUR LARGEST POSITION HAS GROWN"` 10px 700 `#6500FF`.
- Body: "NVDA is now XX.X% of your portfolio. Review to rebalance."
- Dismissible via `×` button top-right.

### `SuggestedModeThesisNote`
Rendered in suggested mode at the top of the body.
- `rgba(101,0,255,0.08)` bg, 3px `#6500FF` left, 12 radius.
- Uppercase label `"SUGGESTED REBALANCE"`.
- Narrative passed in from AppShell (Defence flow vs AI flow).

### Sort dropdown
`RB_SORT_OPTIONS = ['Value', 'P/L: High to Low', 'P/L: Low to High']`. Same pill styling as PortfolioScreen.

### `HoldingRow`
- Logo + `TICKER · Name` + computed gain line (`+$X · +Y%` signed green/red).
- Right: live `value_usd` + live `weight_pct`.
- Lock icon — toggles exclusion from redistribution.
- Slider with `min: 0, max: currentPct + globalRange, step: 0.5` (clamped).
- Slider end-labels: the min / max of the slider range.
- Centre tick mark at `REBALANCE_FLOOR`.
- When `targetPct <= REBALANCE_FLOOR` the row is highlighted red (exit-this-holding state).

### `NewPositionRow`
New positions always centred at `5%`. Slider `min = max(0, 5 - globalRange)`, `max = 5 + globalRange`. Row shows a `"New position"` label to differentiate.

### `AddPositionRow` / `AddPositionSheet`
- Tappable row at the bottom of the holdings list: `+ Add position`.
- Opens a search sheet with a text input filtering `SEARCHABLE_TICKERS`.
- Selecting a ticker appends it as a `NewPositionRow` at 5%.

### `redistributeProportional(targets, lockedTickers, changedIdx)`
Cascading algorithm:
1. Compute how much the changed slider moved.
2. Distribute the delta proportionally among unlocked, non-changed holdings.
3. Apply the `REBALANCE_FLOOR` (1%) floor — if any slider would go below, pin it to 1 and re-cascade the remainder.
4. Return exactly 100%.

### Auto-expand globalRange
If any slider touches its max, `globalRange` advances one step (capped at `GLOBAL_RANGE_MAX`). Comment in source explains this is so users can always push a little further without manually choosing a range.

### Footer
`"Schedule Rebalance"` purple gradient → `executeRebalance(targets) + onSchedule(targets)`.

---

## 17. `RebalancerSuccessScreen.jsx`

- Purple circle 64×64 `rgba(85,0,255,0.15)` with a clock/check SVG composite (`#5500FF` polyline).
- `"Rebalance scheduled"` 28px 700.
- `"Est. execution: next market window"` 14px 500 `#D1D5DB`.
- Summary card `#161616`, 14 radius, padding 16 20:
  - `"N position adjustment(s)"` + `"· Largest move TICKER +X%"`.
- Agent italic line `#6500FF`: `"This brings NVDA within your 30% cap."` (uses `memory.preference_state.concentration_cap_pct = 30`).
- Note sentence (14px 400 `#D1D5DB`): _"You'll receive a confirmation once the trades execute."_
- CTA `"Back to Home"` purple gradient.

---

## 18. `CashDistributionScreen.jsx` + `CashDeploySheet.jsx`

### `CashDeploySheet`
Bottom sheet with three tap options:
1. `"Add to existing positions"` — `PortfolioIcon` — navigates to `cash_distribution`.
2. `"Invest in something new"` — `BasketIcon` — returns home + switches to market tab.
3. `"Keep as cash for now"` — `ClockIcon` — sets `suppressedUntil = +7 days`.

Each row:
- 40×40 icon wrap `rgba(140,82,255,0.12)` bg, 12 radius.
- Title 15px 600, sub 12px 400 `#D1D5DB`.
- Right `›` chevron 20px `#D1D5DB`.

Sheet surface: `#161616` bg, `borderRadius: 24` **top only** (`borderRadius: '24px 24px 0 0'`), max-width 393px, centred.

### `CashDistributionScreen`
1. Header `"Distribute Cash"` + back arrow.
2. **DEPLOYING** section:
   - Label `"DEPLOYING"` uppercase 11px 700 `#D1D5DB`.
   - Budget 32px 700 `var(--font-headline)`.
   - `"of $7,200 available"` 13px 500 `#00C896`.
   - Slider min $100 / max `max_budget`.
3. Agent context card (dynamic):
   - If `NVDA > 35%` → "NVDA is over 35% of your portfolio — consider spreading new capital to other holdings."
   - If `IBIT < 6%` → "IBIT exposure is thin — you could rebalance crypto while deploying."
   - Else → default "MSFT and AMD are both showing strength — they can absorb additional weight."
   - Card: `#161616`, 3px `#5500FF` left.
4. **ALLOCATION** section:
   - Row per holding: TickerLogo + `TICKER · name` + computed gain line + `$amount` + weight% + lock icon + slider.
   - Weight floor `WEIGHT_FLOOR = 1%`.
5. Fixed footer CTA `"Review Order"` → `onDeploy(weights, budget)`.

---

## 19. `PortfolioChart.jsx`

### Line view
- Uses Recharts `AreaChart`.
- Five period tabs: `['1D', '1W', '1M', '3M', 'All']`.
- Data sources:
  - `1D` → derived via `build1D()` from 24 hourly points spanning yesterday's close to current live value.
  - Others → direct `chartData[period]` arrays from `mockState`.
- Gradient fill is split at `avgPct` (the average of the period): green above, red below.
- Purple fill tint (`#6500FF` 0.18 → 0) beneath the line.
- Reference lines:
  - **Avg** — grey pill (`AvgLabel`)
  - **Current value** — purple pill (`CurrentValueLabel`) with the live price formatted `$X,XXX`
  - **High** — right-edge label (`HighLabel`) top
  - **Low** — right-edge label (`LowLabel`) bottom
- `LineTooltip` shows a formatted USD value (`$28,800` style).

### Bar view
- `BarView` component:
  - `SCALE_MAX = 45%` — every bar's height is scaled so the largest holding reaches 110px.
  - Each column is 10px wide, 110px tall, radius 5 (capsule).
  - Animated fill: `transition: 0.5s cubic-bezier(0.4, 0, 0.2, 1)`.
  - Ticker label 11px 600 below each bar + weight% 10px 500.
- `BAR_COLORS` map:
  - NVDA `#6500FF`
  - MSFT `#6500FF`
  - AMD `#A374FF`
  - SMCI `#7B61FF`
  - IBIT `#f7931a`
  - VTI `#D1D5DB`
  - CASH `#2A2A2A`

### View toggle
`LineIcon` / `BarIcon` — two 16×16 SVG icons in a 36×36 wrap, active = `#6500FF` fill, inactive = `#D1D5DB`.

### Waypoints (for "All" chart)
180-day synthetic inception series: `42k → 47k → 44k → 49k → 55k → 54.2k → live`. Comment in source: `WAYPOINTS encodes the inception → now narrative; gaps are interpolated for the line path`.

---

## 20. `NewsThumbnails.jsx`

Five named SVG exports, all `viewBox="0 0 400 400"` width/height 100%, rendered into whatever their container is. Shared `<Grid />` helper draws thin `rgba(255,255,255,0.035)` lines at `x/y ∈ {80, 140, 200, 260, 320}`.

- **`AITechThumbnail`** — radial purple core (`#7E38FF` → transparent), central rounded-rect CPU frame, 16 pulse nodes at grid intersections, connecting lines. Accent `#8B52FF`.
- **`DefenceThumbnail`** — teal radar concentric circles (`#1ED3E8`), two tilted ellipses, scan arc strokes. Accent `#63EAF7`.
- **`CryptoThumbnail`** — orange hexagon stack (`#F7B23A`), glowing centre, 6 concentric hexagons with displacement offsets.
- **`EarningsThumbnail`** — three upward curves (`#8B52FF`), five ascending dots, orbit ring.
- **`MarketThumbnail`** — grayscale scatter (`#F5F5F5`) of 14 points of varying opacity, plus 6 concentric rings on the right.

---

## 21. `ThemeCard.jsx`

Used in Market Themes tab.

### Outer wrapper
- Gradient border: `linear-gradient(rgba(85,0,255,0.6), rgba(85,0,255,0.1))`, 1px padding.
- Inner `#161616`, 15 radius.

### Top row
- Theme tag chip (left) — uses the theme's accent colour.
- Performance pill (right) — `rgba(0,200,150,0.1)` bg, `rgba(0,200,150,0.2)` border, `#00C896` text, e.g. `+6.8%`.

### Name
18px 700 `var(--font-headline)` letter-spacing `-0.3px`.

### Constituents row
`TickerChip` — held = filled `#5500FF` chip with white text + `●` marker, not-held = `rgba(85,0,255,0.5)` border + `○` marker.

### Upgrades footer
Small purple dot + narrative (e.g. "11 upgrades across NVDA, MSFT, AMD in last 30 days").

### CTAs
- `ctaPrimary` "Review TradeStack" — purple gradient.
- `ctaSecondary` "Dismiss" — outline.

---

## 22. Supporting components

### `DeviceFrame.jsx`
See §0. Also renders a 8px rgba bezel, device buttons positioned absolutely (`left: -10` for volume, `right: -10` for power), and the Dynamic Island.

### Icons (`src/components/icons/*.jsx`)
All are 24×24 SVGs with `fill="none"`, stroke-based, 1.8px width, round caps/joins. Accept a single `color` prop (default `#D1D5DB`).
- **IconHome** — house outline
- **IconPortfolio** — four-square grid
- **IconBasket** — shopping basket
- **IconRebalance** — two rotating arrows
- **IconMarket** — bar chart columns

### `TickerLogo` pattern
Redeclared in most screens (not extracted into a shared component). Common logic:
- Lookup `CLEARBIT_DOMAINS[ticker]`; if missing or image fails, render a coloured fallback `div` with `BADGE_COLORS[ticker]` and a 4-char ticker label.
- `FULL_BLEED = Set(['NVDA','AMD','VTI','COIN'])` → transparent container, `object-fit: cover`, 100% size.
- `PADDED = Set(['MSFT'])` → white container, 88% size.
- `INVERTED = Set(['IBIT'])` → `filter: invert(1)`.
- All other tickers → white container, 75% size, `object-fit: contain`.
- Clearbit URL template: `https://img.logo.dev/${domain}?token=pk_LQF1Je4nTKKoy1tsSg6rPg`.

---

## 23. Known inconsistencies / risks

These will likely matter for the developer handoff:

1. **`TradeStackConfirmScreen` and `TradeStackSuccessScreen` ignore the resolved theme**. They always render `theme_baskets[0].theme_name` ("AI Infrastructure") in their narrative and line-item lists, and they source tickers from `pending_tradestack.tickers` (`VTI, AAPL, IBIT`) regardless of which theme was tapped in Market. A Defence Tech or Crypto tradestack will currently confirm and succeed as "AI Infrastructure".

2. **Market crypto tile is a dead tap target** — `THEMES.crypto` has no `insightId`, so `handleSelectTheme` does nothing for it. The visual card is fully rendered.

3. **`handleThemeInsightTap` always maps to `SIG_004`** in AppShell — any Market theme that _does_ have an insightId (currently only AI and Defence) will route to the AI Infrastructure theme variant of SignalDetail, not the Defence rotation variant. Defence theme routing therefore only works via the dedicated rotation widget on Home / SIG_003.

4. **`HELD_POSITIONS` in `AssetDetailScreen` is hard-coded** rather than derived from `mockState.holdings`. NVDA shows `currentValue: 6334, gainUSD: '+$2,272', gainPct: '+56.0%'` — but `mockState.holdings.NVDA.value_usd = 6333.60` and the computed all-time gain is `+$2,274` (13 × (487.20 - 312.40)). Numbers drift ~$2.

5. **`ASSET_FUNDAMENTALS` in `SignalDetailScreen.jsx`** is a separate copy of the same price target / analyst stats that also live in `AssetDetailScreen.MOCK`. Any revision needs to update both.

6. **`SPARKLINE_DATA` on the Home pulse widget is `57,800 → 61,548`** — completely unrelated to the `$28,800` headline. The comment calls this decorative but it could confuse a developer expecting the sparkline to match the total.

7. **PortfolioScreen only navigates to AssetDetail for `NVDA`**. All other holdings short-circuit to the `HoldingSheet` bottom sheet with `if (h.ticker !== 'NVDA') return`. This is an explicit guard but will need to be removed when the other asset detail pages ship.

8. **Provider values vs mockState overlay**: `useLivePortfolio()` returns live prices and live totals, but `HomeScreen.PortfolioPulseWidget` and `PortfolioScreen` header _both_ overlay `mockState.portfolioDisplayValue`/`mockState.portfolio.*` on top of the live data. The two screens stay pinned to `$28,800` even though holdings rows below them are live-updating every 3–4s. Day-change amounts will slowly drift out of sync.

9. **`MARKET_STATUS` is `after_hours` everywhere** — AssetDetailScreen prints the "After hours" row, SignalDetailScreen has the constant but doesn't render it. If MARKET_STATUS flips to `live` in one file it must flip in both.

10. **`already_held` array** isn't populated anywhere in `pending_tradestack` — TradeStackConfirmScreen's narrative `".join(' + ')"` will produce an empty string or stale value if the resolver doesn't set it.

11. **`TradeScreenV2.jsx` is present but unused** — confirmed not imported in `AppShell`. Safe to delete.

12. **`inexsec_news_thumbnail_design_set.jsx`** (original combined file) is also unused — `NewsThumbnails.jsx` is the live export source.

13. **Four `AppShell_*_diff.jsx` files** are archived intermediate diffs — safe to delete.

---

## 24. Agent card pattern reference (for consistency checks)

Every "agent says" surface in the app uses one of three canonical shells:

### A. Left-border card
- Background: `#161616` (or a translucent tint — purple `rgba(101,0,255,0.06)`, green `rgba(16,185,129,0.08)`, amber `rgba(245,158,11,0.08)`, teal `rgba(0,188,212,0.08)`).
- Border: `3px solid` in the matching accent (`#5500FF` / `#6500FF` / `#00C896` / `#F59E0B` / `#00BCD4`) on the **left** edge.
- Radius: 12.
- Padding: `14px 16px` (or `10px 14px` for compact variants).
- Optional `box-shadow: 0 2px 8px rgba(85,0,255,0.15)` or `0 4px 24px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.06)`.

### B. Label + body stack inside the card
- Small 7×7 dot matching the accent, `flex-shrink: 0`, `margin-top: 1-4px`.
- Uppercase label 10–11px 700 letter-spacing `0.08em–0.1em`, colour = accent.
- Body 13–14px 400 `rgba(255,255,255,0.65)–0.85)` or `#E5E7EB`, line-height 1.4–1.55.
- Optional italic memory reference 13px `#D1D5DB` with clock icon prefix.

### C. Standalone pill / chip
- e.g. AgentTicker: `rgba(101,0,255,0.08)` bg, `1px rgba(101,0,255,0.2)` border, radius 12, padding `10px 14px`, dot + body text.
- Perf pill (green): `rgba(0,200,150,0.1)` bg, `rgba(0,200,150,0.2)` border, `#00C896` text.

---

## 25. Data-field formatting conventions

| Field | Format | Used where |
|---|---|---|
| Portfolio total | `$28,800.00` (2 dp) | PortfolioScreen header |
| Portfolio total | `$28,800` (0 dp) | Home pulse widget, Trade dial cash |
| Holding value | `$6,334` (0 dp) | All holding rows |
| Holding weight | `22.0%` (1 dp) | All holding rows, dial |
| Position gain (USD) | `+$2,272` (0 dp, signed) | Portfolio all-time, AssetDetail |
| Position gain (%) | `+55.9%` (1 dp, signed) | Portfolio all-time, AssetDetail, dial |
| Today %/USD | `+2.07% / +$584.00` (2 dp) | Header bars, day-change lines |
| Ticker price | `$487.20` (2 dp) | Headers, sheet, asset detail |
| Trade amount | `$6,334` (0 dp) | Trade dial, TradeConfirm |
| Estimated shares | `13.0000` (4 dp) | TradeConfirm line item |
| Cash remaining | `$7,200` (0 dp) | Dial, cash distribution |
| Theme perf 7d | `+6.8%` (1 dp) | Theme cards, widgets, market |
| Earnings EPS est | `$7.24` (2 dp) | Earnings widget, earnings_multi |
| Analyst price target | `$620` (0 dp) | SignalDetail + AssetDetail |
| Upside | `+27.2%` (1 dp) | Analyst cards |

Negative values use a single `-$X` / `-Y%` with no parentheses. Zero is treated as positive (unsigned).

---

## 26. Screen order reference map

For quick navigation during the reconciliation review:

```
HomeScreen          → widget stack, agent ticker, pulse, cash nudge
 ↓ (insight tap)
 ├─ SignalDetail (5 variants)
 │   ├─ rotation   → Rebalancer (Defence flow)
 │   ├─ theme      → TradeStack
 │   ├─ earnings_multi → per-ticker Trade
 │   ├─ loop_close → back to Home
 │   └─ default    → Trade / Add to basket
 │
 ├─ AssetDetail (MSFT analyst only; NVDA via portfolio row)
 │   └─ Trade
 │       └─ TradeConfirm → TradeSuccess → Home
 │
 └─ CashDeploySheet
     ├─ onAddToExisting → CashDistributionScreen → Review Order
     ├─ onInvestNew     → Market tab
     └─ onKeepCash      → 7-day suppression

MarketScreen  → ThemeCard → SIG_004 (AI theme variant)
             → ActiveStory → AssetDetail

PortfolioScreen → HoldingRow (NVDA) → AssetDetail
              → HoldingRow (other) → HoldingSheet → Trade / Add to basket
              → CashRow → CashDeploySheet

BasketScreen → ThemeDeployCard → TradeStackScreen → TradeStackConfirm → TradeStackSuccess
            → StartExecuting footer (future aggregated flow)

RebalancerScreen → Schedule → RebalancerSuccess → Home
```

---

*End of audit. All 25 screens/components and 3 providers visible in the source tree are covered above.*
