/* eslint-disable @typescript-eslint/ban-ts-comment */
"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sliders, ArrowRight, ShieldAlert, Zap, TrendingUp, Loader2 } from "lucide-react";
import { useAccount, useWriteContract, useSwitchChain, usePublicClient } from 'wagmi';
import { privateKeyToAccount, generatePrivateKey } from 'viem/accounts';
import { getAddress, parseAbi } from 'viem';
import { arbitrum } from 'wagmi/chains';

// --- Configuration Constants ---
const PEAR_BUILDER_ADDRESS = "0xA47D4d99191db54A4829cdf3de2417E527c3b042";
const HYPERLIQUID_EXCHANGE = "0xAE191Ca066b446E150965e574591247E665E48d2".toLocaleLowerCase();

const EXCHANGE_ABI = parseAbi([
  'function approveBuilderFee(address builder, uint256 maxFeeRate)',
  'function approveAgent(address agent)'
]);

export default function PreferencesPage() {
  const router = useRouter();
  const [risk, setRisk] = useState("Medium");
  const [status, setStatus] = useState<string>(""); // For UI feedback
  const [isDeploying, setIsDeploying] = useState(false);

  // Wagmi Hooks
  const { address, isConnected } = useAccount();
  const { switchChainAsync } = useSwitchChain();
  const { writeContractAsync } = useWriteContract();
  const publicClient = usePublicClient();

  // --- The Core Logic ---
  const handleDeployBot = async () => {
    if (!isConnected) {
      alert("Please connect your wallet first via the top right button.");
      return;
    }

    setIsDeploying(true);
    setStatus("Initiating deployment sequence...");

    try {
      // 1. Switch to Arbitrum
      setStatus("1/4 Switching to Arbitrum...");
      await switchChainAsync({ chainId: arbitrum.id });

      // 2. Approve Builder Fee
      setStatus("2/4 Approving Builder Permissions (Check Wallet)...");
      try {
        const builderTx = await writeContractAsync({
          // @ts-expect-error
          address: HYPERLIQUID_EXCHANGE,
          abi: EXCHANGE_ABI,
          functionName: 'approveBuilderFee',
          // @ts-expect-error
          args: [getAddress(PEAR_BUILDER_ADDRESS), 100n], // 100 = 1% max fee
        });
        setStatus("Waiting for Builder TX confirmation...");
        await publicClient?.waitForTransactionReceipt({ hash: builderTx });
      } catch (e) {
        console.warn("Builder approval skipped or failed (might already be approved)", e);
      }

      // 3. Create & Approve Agent
      setStatus("3/4 Generating AI Agent Wallet...");
      const newAgentPrivateKey = generatePrivateKey();
      const newAgentAccount = privateKeyToAccount(newAgentPrivateKey);

      // Store credentials for the Dashboard to use later
      localStorage.setItem('AGENT_ADDRESS', newAgentAccount.address);
      localStorage.setItem('AGENT_KEY', newAgentPrivateKey);

      setStatus("4/4 Authorizing Agent On-Chain...");
      const agentTx = await writeContractAsync({
        // @ts-expect-error
        address: HYPERLIQUID_EXCHANGE,
        abi: EXCHANGE_ABI,
        functionName: 'approveAgent',
        args: [newAgentAccount.address],
      });

      setStatus("Finalizing Agent Registration...");
      await publicClient?.waitForTransactionReceipt({ hash: agentTx });

      // 4. Success & Redirect
      setStatus("✅ Deployment Complete! Redirecting...");
      setTimeout(() => {
        router.push('/dashboard');
      }, 1000);
    } catch (err) {
      console.error(err);
      // @ts-expect-error
      setStatus(`❌ Error: ${err.message.slice(0, 50)}...`);
      setIsDeploying(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white p-8 flex flex-col items-center justify-center">
      <div className="max-w-2xl w-full space-y-8">

        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
            Configure Your AI Agent
          </h1>
          <p className="text-gray-400">
            Define your goals. Our AI orchestrates LiFi, Pear, and Salt to execute.
          </p>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 space-y-8 shadow-2xl relative">

          {/* Overlay for Loading State */}
          {isDeploying && (
            <div className="absolute inset-0 bg-gray-900/90 z-10 flex flex-col items-center justify-center rounded-2xl p-8 backdrop-blur-sm">
              <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">Deploying Strategy</h3>
              <p className="text-blue-300 font-mono text-sm">{status}</p>
            </div>
          )}

          {/* Risk Appetite Selection */}
          <div className="space-y-4">
            <label className="text-sm font-medium text-gray-300 uppercase tracking-wider">Risk Appetite</label>
            <div className="grid grid-cols-3 gap-4">
              {['Low', 'Medium', 'High'].map((level) => (
                <button
                  key={level}
                  onClick={() => setRisk(level)}
                  className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all ${risk === level
                    ? "bg-blue-600/20 border-blue-500 text-blue-400"
                    : "bg-gray-800 border-gray-700 hover:border-gray-600 text-gray-400"
                    }`}
                >
                  {level === 'Low' && <ShieldAlert size={24} />}
                  {level === 'Medium' && <TrendingUp size={24} />}
                  {level === 'High' && <Zap size={24} />}
                  <span className="font-semibold">{level}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Form Inputs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm text-gray-400">Initial Capital (USDC)</label>
              <input
                type="number"
                placeholder="5000"
                className="w-full bg-gray-950 border border-gray-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm text-gray-400">Target Chains</label>
              <select className="w-full bg-gray-950 border border-gray-700 rounded-lg p-3 text-white outline-none">
                <option>Arbitrum (Primary)</option>
              </select>
            </div>
          </div>

          {/* Action Button */}
          <button
            onClick={handleDeployBot}
            disabled={isDeploying}
            className={`w-full font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all transform hover:scale-[1.02] ${isDeploying
              ? "bg-gray-700 text-gray-400 cursor-not-allowed"
              : "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white"
              }`}
          >
            <span>Generate Strategy & Deploy Bot</span>
            {!isDeploying && <ArrowRight size={20} />}
          </button>

          <p className="text-xs text-center text-gray-500">
            This will trigger <span className="text-gray-300">Wallet Signatures</span> to authorize the AI Agent.
          </p>
        </div>
      </div>
    </div>
  );
}