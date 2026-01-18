"use client";

import React from "react";
import {
    Activity,
    PauseCircle,
    PlayCircle,
    RefreshCw,
    LogOut,
    TrendingUp,
    Wallet,
    ArrowRightLeft
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { MOCK_POSITIONS, MOCK_LOGS, MOCK_PNL_DATA } from "@/lib/mockData";
import LiFiRebalanceModal from "@/components/LiFiRebalanceModal";

export default function DashboardPage() {
    const [isRebalanceOpen, setIsRebalanceOpen] = React.useState(false);

    return (
        <div className="min-h-screen bg-gray-950 text-white pb-20">

            {/* 1. Header Metrics */}
            <div className="max-w-7xl mx-auto px-6 py-8">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                    <MetricCard label="Total Value Locked" value="$12,450.00" sub="+2.4%" icon={<Wallet className="text-blue-400" />} />
                    <MetricCard label="24h PnL" value="+$320.50" sub="+1.2%" icon={<TrendingUp className="text-green-400" />} />
                    <MetricCard label="Active Strategy" value="Delta Neutral" sub="Medium Risk" icon={<Activity className="text-purple-400" />} />
                    <MetricCard label="Cross-Chain Vol" value="$4,200" sub="via LiFi" icon={<ArrowRightLeft className="text-orange-400" />} />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* 2. Main Chart & Positions (Left Column - 2/3 width) */}
                    <div className="lg:col-span-2 space-y-8">

                        {/* Chart */}
                        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
                            <h3 className="text-lg font-semibold mb-6">Performance Analytics</h3>
                            <div className="h-[300px] w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={MOCK_PNL_DATA}>
                                        <XAxis dataKey="name" stroke="#6b7280" />
                                        <YAxis stroke="#6b7280" />
                                        <Tooltip
                                            contentStyle={{ backgroundColor: '#111827', borderColor: '#374151' }}
                                            itemStyle={{ color: '#fff' }}
                                        />
                                        <Line type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={3} dot={false} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Active Positions Table */}
                        <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
                            <div className="p-6 border-b border-gray-800 flex justify-between items-center">
                                <h3 className="text-lg font-semibold flex items-center gap-2">
                                    <img src="/pear-logo-placeholder.png" alt="" className="w-5 h-5 bg-gray-700 rounded-full" />
                                    Pear Protocol Positions
                                </h3>
                                <span className="text-xs bg-green-900 text-green-300 px-2 py-1 rounded">Live Executing</span>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead className="bg-gray-950/50 text-gray-400 text-sm">
                                        <tr>
                                            <th className="p-4">Asset</th>
                                            <th className="p-4">Side</th>
                                            <th className="p-4">Leverage</th>
                                            <th className="p-4">Entry</th>
                                            <th className="p-4">PnL</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-800">
                                        {MOCK_POSITIONS.map((pos) => (
                                            <tr key={pos.id} className="hover:bg-gray-800/50 transition-colors">
                                                <td className="p-4 font-medium">{pos.asset}</td>
                                                <td className={`p-4 ${pos.type === 'Long' ? 'text-green-400' : 'text-red-400'}`}>{pos.type}</td>
                                                <td className="p-4 text-yellow-500">{pos.leverage}</td>
                                                <td className="p-4">${pos.entry}</td>
                                                <td className={`p-4 font-bold ${pos.pnl.startsWith('+') ? 'text-green-400' : 'text-red-400'}`}>{pos.pnl}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    {/* 3. Controls & Logs (Right Column - 1/3 width) */}
                    <div className="space-y-8">

                        {/* Control Panel */}
                        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
                            <h3 className="text-lg font-semibold mb-2">Salt Bot Controls</h3>

                            <button
                                onClick={() => setIsRebalanceOpen(true)}
                                className="w-full flex items-center justify-between p-4 bg-gray-800 hover:bg-gray-750 rounded-xl transition-all border border-transparent hover:border-blue-500/50 group"
                            >
                                <div className="flex items-center gap-3">
                                    <RefreshCw className="text-blue-500 group-hover:rotate-180 transition-transform duration-500" />
                                    <div className="text-left">
                                        <div className="font-medium group-hover:text-blue-400 transition-colors">Force Rebalance</div>
                                        <div className="text-xs text-gray-400">Trigger LiFi bridge & Swap</div>
                                    </div>
                                </div>
                            </button>

                            <button className="w-full flex items-center justify-between p-4 bg-gray-800 hover:bg-gray-750 rounded-xl transition-all border border-transparent hover:border-gray-600">
                                <div className="flex items-center gap-3">
                                    <PauseCircle className="text-yellow-500" />
                                    <div className="text-left">
                                        <div className="font-medium">Pause Strategy</div>
                                        <div className="text-xs text-gray-400">Stop opening new positions</div>
                                    </div>
                                </div>
                            </button>

                            <button className="w-full flex items-center justify-between p-4 bg-red-900/20 hover:bg-red-900/30 rounded-xl transition-all border border-red-900/50 hover:border-red-500/50">
                                <div className="flex items-center gap-3">
                                    <LogOut className="text-red-500" />
                                    <div className="text-left">
                                        <div className="font-medium text-red-200">Emergency Exit</div>
                                        <div className="text-xs text-red-400">Close all & withdraw to wallet</div>
                                    </div>
                                </div>
                            </button>
                        </div>

                        {/* AI Activity Log */}
                        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 h-[400px] flex flex-col">
                            <h3 className="text-lg font-semibold mb-4">Orchestrator Logs</h3>
                            <div className="flex-1 overflow-y-auto space-y-4 pr-2 scrollbar-thin scrollbar-thumb-gray-700">
                                {MOCK_LOGS.map((log) => (
                                    <div key={log.id} className="border-l-2 border-gray-700 pl-4 py-1">
                                        <div className="flex justify-between items-center text-xs text-gray-500 mb-1">
                                            <span>{log.time}</span>
                                            <span className="bg-gray-800 px-2 py-0.5 rounded text-blue-300">{log.action}</span>
                                        </div>
                                        <p className="text-sm text-gray-300">{log.message}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
}

// Simple Helper Component for Header Metrics
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-expect-error
function MetricCard({ label, value, sub, icon }) {
    return (
        <div className="bg-gray-900 border border-gray-800 p-5 rounded-xl flex items-start justify-between">
            <div>
                <p className="text-gray-400 text-sm">{label}</p>
                <h2 className="text-2xl font-bold text-white mt-1">{value}</h2>
                <p className="text-xs text-green-400 mt-1">{sub}</p>
            </div>
            <div className="p-2 bg-gray-800 rounded-lg">{icon}</div>
        </div>
    );
}