// ─── AppShell.jsx — DIFF ONLY ─────────────────────────────────────────────────
// Two blocks change. Everything else stays identical.
//
// ── CHANGE 1 — rebalancer case inside renderScreen() ──────────────────────────
//
// FIND:
//   case 'rebalancer':
//     return (
//       <RebalancerScreen
//         onBack={handleBack}
//         onSchedule={handleScheduleRebalance}
//         deployHandlers={cashDeployHandlers}
//       />
//     )
//
// REPLACE WITH:
//   case 'rebalancer':
//     return (
//       <RebalancerScreen
//         mode={selectedInsight?.routes_to === 'rebalancer' ? 'suggested' : 'manual'}
//         suggestion={
//           selectedInsight?.routes_to === 'rebalancer'
//             ? {
//                 targets: mockState.rebalancer.suggested_weights,
//                 thesis:  mockState.rebalancer.impact_summary,
//               }
//             : null
//         }
//         onBack={handleBack}
//         onSchedule={handleScheduleRebalance}
//         onExplore={() => { setScreen('home'); setActiveTab('market') }}
//         deployHandlers={cashDeployHandlers}
//       />
//     )
//
//
// ── CHANGE 2 — rebalancer render inside renderTab() ───────────────────────────
//
// FIND:
//   if (activeTab === 'rebalance') return (
//     <RebalancerScreen
//       onSchedule={handleScheduleRebalance}
//       onBack={() => setActiveTab('home')}
//       deployHandlers={cashDeployHandlers}
//     />
//   )
//
// REPLACE WITH:
//   if (activeTab === 'rebalance') return (
//     <RebalancerScreen
//       mode="manual"
//       onSchedule={handleScheduleRebalance}
//       onBack={() => setActiveTab('home')}
//       deployHandlers={cashDeployHandlers}
//     />
//   )
//
//
// ── ALSO: add mockState import at top of AppShell if not already present ──────
//
// import mockState from '../data/mockState'
//
// (Check — it may already be there since it's used for active_signals init.)
// Looking at the current AppShell: yes, mockState IS already imported. No change needed.
//
// That's it. Two block replacements.
