"use client";
import { useAccount, useConnect, useDisconnect } from "wagmi";
import { Wallet, LogOut } from "lucide-react";

export default function ConnectButton() {
    const { address, isConnected } = useAccount();
    const { connect, connectors } = useConnect();
    const { disconnect } = useDisconnect();

    const handleConnect = () => {
        // Simply connect using the first available connector (usually MetaMask/Injected)
        connect({ connector: connectors[0] });
    };

    if (isConnected) {
        return (
            <button
                onClick={() => disconnect()}
                className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium bg-green-500/10 text-green-400 border border-green-500/50 hover:bg-green-500/20 transition-all"
            >
                <span>{address?.slice(0, 6)}...{address?.slice(-4)}</span>
                <LogOut size={16} />
            </button>
        );
    }

    return (
        <button
            onClick={handleConnect}
            className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium bg-blue-600 hover:bg-blue-700 text-white transition-all"
        >
            <Wallet size={18} />
            <span>Connect Wallet</span>
        </button>
    );
}