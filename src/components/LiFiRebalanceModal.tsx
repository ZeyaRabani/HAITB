/* eslint-disable @typescript-eslint/ban-ts-comment */
"use client";

import { useState } from "react";
import { X, ArrowRight, Loader2, ArrowRightLeft } from "lucide-react";
import { useAccount, useSendTransaction, useSwitchChain } from "wagmi";
import { getLiFiQuote } from "@/lib/lifi";

// Chain IDs
const OPTIMISM_CHAIN_ID = 10;
const ARBITRUM_CHAIN_ID = 42161;

// USDC Addresses (Native USDC usually)
const USDC_OPTIMISM = "0x0b2c639c533813f4aa9d7837caf992837bd5787f";
const USDC_ARBITRUM = "0xaf88d065e77c8cC2239327C5EDb3A432268e5831";

export default function LiFiRebalanceModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
    const { address, chain } = useAccount();
    const { sendTransactionAsync } = useSendTransaction();
    const { switchChainAsync } = useSwitchChain();

    const [amount, setAmount] = useState("10"); // Default 10 USDC
    const [status, setStatus] = useState("IDLE"); // IDLE, QUOTING, BRIDGING, SUCCESS, ERROR
    const [log, setLog] = useState("");

    if (!isOpen) return null;

    const handleBridge = async () => {
        if (!address) return;

        try {
            // 1. Switch Chain if not on Optimism (Source Chain)
            if (chain?.id !== OPTIMISM_CHAIN_ID) {
                setLog("Switching wallet to Optimism...");
                await switchChainAsync({ chainId: OPTIMISM_CHAIN_ID });
            }

            setStatus("QUOTING");
            setLog("Fetching best route via Li.Fi...");

            // 2. Get Quote from LiFi
            // 10 USDC (6 decimals) = 10 * 10^6 = 10000000
            const amountInWei = (Number(amount) * 1000000).toString();

            const quote = await getLiFiQuote({
                fromChain: OPTIMISM_CHAIN_ID.toString(),
                toChain: ARBITRUM_CHAIN_ID.toString(),
                fromToken: USDC_OPTIMISM,
                toToken: USDC_ARBITRUM,
                fromAmount: amountInWei,
                fromAddress: address,
            });

            setLog(`Quote received! Est Gas: $${quote.estimate.gasCosts[0].amountUSD}`);

            // 3. Execute Transaction
            setStatus("BRIDGING");
            setLog("Please sign the transaction in your wallet...");

            const txHash = await sendTransactionAsync({
                to: quote.transactionRequest.to,
                data: quote.transactionRequest.data,
                value: BigInt(quote.transactionRequest.value), // Usually 0 for ERC20
            });

            setStatus("SUCCESS");
            setLog(`Bridge Sent! Tx: ${txHash.slice(0, 10)}...`);

        } catch (error) {
            console.error(error);
            setStatus("ERROR");
            // @ts-expect-error
            setLog(`Error: ${error.message.slice(0, 50)}`);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
            <div className="bg-gray-900 border border-gray-800 p-6 rounded-2xl w-full max-w-md relative shadow-2xl">

                {/* Header */}
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold flex items-center gap-2">
                        <ArrowRightLeft className="text-blue-500" />
                        Li.Fi Rebalance
                    </h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-white"><X size={20} /></button>
                </div>

                {/* Visual Route */}
                <div className="flex justify-between items-center bg-gray-950 p-4 rounded-xl mb-6 border border-gray-800">
                    <div className="text-center">
                        <div className="text-xs text-red-400 font-bold mb-1">OPTIMISM</div>
                        <div className="text-2xl font-bold">USDC</div>
                    </div>
                    <ArrowRight className="text-gray-600" />
                    <div className="text-center">
                        <div className="text-xs text-blue-400 font-bold mb-1">ARBITRUM</div>
                        <div className="text-2xl font-bold">USDC</div>
                    </div>
                </div>

                {/* Input */}
                <div className="mb-6">
                    <label className="text-sm text-gray-400 mb-1 block">Amount to Bridge</label>
                    <input
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="w-full bg-gray-800 border border-gray-700 rounded-lg p-3 text-white focus:outline-none focus:border-blue-500"
                    />
                </div>

                {/* Logs / Status */}
                {log && (
                    <div className={`text-xs p-3 rounded mb-4 font-mono ${status === 'ERROR' ? 'bg-red-900/20 text-red-400' : 'bg-blue-900/20 text-blue-300'}`}>
                        {log}
                    </div>
                )}

                {/* Action Button */}
                <button
                    onClick={handleBridge}
                    disabled={status === "QUOTING" || status === "BRIDGING"}
                    className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${status === "SUCCESS"
                        ? "bg-green-600 text-white"
                        : "bg-blue-600 hover:bg-blue-500 text-white"
                        }`}
                >
                    {status === "QUOTING" || status === "BRIDGING" ? (
                        <Loader2 className="animate-spin" />
                    ) : status === "SUCCESS" ? (
                        "Bridge Initiated"
                    ) : (
                        "Execute Rebalance Strategy"
                    )}
                </button>

                <div className="mt-4 text-center text-xs text-gray-500">
                    Powered by Li.Fi Aggregation Protocol
                </div>
            </div>
        </div>
    );
}