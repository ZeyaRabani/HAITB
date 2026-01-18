export const MOCK_POSITIONS = [
    { id: 1, asset: "ETH-USD", type: "Long", leverage: "5x", entry: 2250, current: 2310, pnl: "+12.4%", protocol: "Pear Protocol" },
    { id: 2, asset: "BTC-USD", type: "Short", leverage: "3x", entry: 45000, current: 44800, pnl: "+1.2%", protocol: "Pear Protocol" },
    { id: 3, asset: "ARB-USD", type: "Long", leverage: "10x", entry: 1.8, current: 1.6, pnl: "-11.0%", protocol: "Pear Protocol" },
];

export const MOCK_LOGS = [
    { id: 1, time: "10:42 AM", action: "SALT Bot", message: "Rebalancing triggers hit. Scheduling execution." },
    { id: 2, time: "10:41 AM", action: "LiFi Router", message: "Bridged 5000 USDC from Optimism to Arbitrum." },
    { id: 3, time: "09:30 AM", action: "Pear Protocol", message: "Batch executed: 2 Longs, 1 Short." },
];

export const MOCK_PNL_DATA = [
    { name: 'Mon', value: 1000 },
    { name: 'Tue', value: 1200 },
    { name: 'Wed', value: 1150 },
    { name: 'Thu', value: 1400 },
    { name: 'Fri', value: 1650 },
    { name: 'Sat', value: 1600 },
    { name: 'Sun', value: 1850 },
];