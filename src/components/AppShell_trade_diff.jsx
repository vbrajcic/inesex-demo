// ─── AppShell.jsx — DIFF ONLY ─────────────────────────────────────────────────
// Two small changes to pass trade mode through the flow.
//
// ── CHANGE 1 — Add tradeMode state at top of AppShellContent ──────────────────
//
// Find this line:
//   const [stackBudget, setStackBudget] = useState(0)
//
// Add this line directly above it:
//   const [tradeMode, setTradeMode] = useState('schedule')
//
//
// ── CHANGE 2 — handleReview function ─────────────────────────────────────────
//
// Find:
//   function handleReview(amount) {
//     setTradeAmount(amount)
//     setScreen('trade_confirm')
//   }
//
// Replace with:
//   function handleReview(amount, mode = 'schedule') {
//     setTradeAmount(amount)
//     setTradeMode(mode)
//     setScreen('trade_confirm')
//   }
//
//
// ── CHANGE 3 — trade_confirm case in renderScreen() ──────────────────────────
//
// Find:
//   case 'trade_confirm':
//     return selectedInsight ? (
//       <TradeConfirmScreen
//         insight={selectedInsight}
//         amount={tradeAmount}
//         onBack={handleBack}
//         onConfirm={handleConfirm}
//       />
//     ) : null
//
// Replace with:
//   case 'trade_confirm':
//     return selectedInsight ? (
//       <TradeConfirmScreen
//         insight={selectedInsight}
//         amount={tradeAmount}
//         mode={tradeMode}
//         onBack={handleBack}
//         onConfirm={handleConfirm}
//       />
//     ) : null
//
// That's all three changes.
