// ─── AppShell.jsx — DIFF ONLY ─────────────────────────────────────────────────
// One block changes — the insight_detail case inside renderScreen()
//
// FIND:
//   case 'insight_detail':
//     return selectedInsight ? (
//       <SignalDetailScreen
//         insight={selectedInsight}
//         onBack={handleBack}
//         onTrade={handleTrade}
//         onDismiss={() => handleDismissInsight(selectedInsight.signal_id)}
//       />
//     ) : null
//
// REPLACE WITH:
//   case 'insight_detail':
//     return selectedInsight ? (
//       <SignalDetailScreen
//         insight={selectedInsight}
//         onBack={handleBack}
//         onTrade={handleTrade}
//         onAddToBasket={() => {
//           setActiveTab('basket')
//           setScreen('home')
//         }}
//         onDismiss={() => handleDismissInsight(selectedInsight.signal_id)}
//       />
//     ) : null
//
// That's the only change needed.
