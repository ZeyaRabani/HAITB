/* eslint-disable @typescript-eslint/no-explicit-any */
const LIFI_API = "https://li.quest/v1";

interface QuoteParams {
    fromChain: string; // e.g., '10' for Optimism
    toChain: string;   // e.g., '42161' for Arbitrum
    fromToken: string; // Token address on source chain
    toToken: string;   // Token address on dest chain
    fromAmount: string;// Amount in wei
    fromAddress: string; // User's wallet address
}

export async function getLiFiQuote(params: QuoteParams) {
    const searchParams = new URLSearchParams(params as any);

    // Fetch quote from LiFi API
    const response = await fetch(`${LIFI_API}/quote?${searchParams.toString()}`);

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to fetch LiFi quote");
    }

    const data = await response.json();
    return data;
}