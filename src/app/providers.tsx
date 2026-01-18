"use client";

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { WagmiProvider, createConfig, http } from 'wagmi';
import { arbitrum } from 'wagmi/chains';
import { injected } from 'wagmi/connectors';

export function Providers({ children }: { children: ReactNode }) {
    const [config] = useState(() =>
        createConfig({
            chains: [arbitrum],
            transports: {
                [arbitrum.id]: http(),
            },
            connectors: [injected()], // MetaMask, Coinbase Wallet, etc.
        })
    );

    const [queryClient] = useState(() => new QueryClient());

    return (
        <WagmiProvider config={config}>
            <QueryClientProvider client={queryClient}>
                {children}
            </QueryClientProvider>
        </WagmiProvider>
    );
}