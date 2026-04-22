// ─── AppShell.jsx — DIFF ONLY ─────────────────────────────────────────────────
// Only the MarketScreen render block changes. Everything else stays identical.
//
// REPLACE this block (inside renderTab()):
//
//   if (activeTab === 'market') return (
//     <MarketScreen
//       onTrade={(stock) => {
//         setActiveTab('home')
//         handleTradeStackTap()
//       }}
//       onNavigateToAsset={handleAssetDetail}
//     />
//   )
//
// WITH:
//
//   if (activeTab === 'market') return (
//     <MarketScreen
//       onTrade={(stock) => {
//         setActiveTab('home')
//         handleTradeStackTap()
//       }}
//       onNavigateToAsset={handleAssetDetail}
//       onNavigateToBasket={() => {
//         setActiveTab('basket')
//       }}
//       onNavigateToRebalancer={() => {
//         setActiveTab('rebalance')
//       }}
//     />
//   )
//
// That's it. No other changes to AppShell.jsx.
