"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { ethers } from "ethers";

type WalletContextValue = {
  account: string | null;
  chainId: number | null;
  connectWallet: () => Promise<void>;
  error: string | null;
  hasMetaMask: boolean;
  isConnecting: boolean;
  networkWarning: string | null;
};

const WalletContext = createContext<WalletContextValue | undefined>(undefined);

type WalletProviderProps = {
  children: ReactNode;
};

function getExpectedChainId() {
  const rawChainId = process.env.NEXT_PUBLIC_EXPECTED_CHAIN_ID;

  if (!rawChainId) {
    return null;
  }

  const parsedChainId = Number(rawChainId);

  return Number.isFinite(parsedChainId) ? parsedChainId : null;
}

export function WalletProvider({ children }: WalletProviderProps) {
  const [account, setAccount] = useState<string | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const expectedChainId = getExpectedChainId();
  const hasMetaMask =
    typeof window !== "undefined" && typeof window.ethereum !== "undefined";

  async function syncWalletState() {
    if (!window.ethereum) {
      setAccount(null);
      setChainId(null);
      return;
    }

    const provider = new ethers.BrowserProvider(window.ethereum);
    const accounts = (await window.ethereum.request({
      method: "eth_accounts",
    })) as string[];
    const network = await provider.getNetwork();

    setAccount(accounts[0] ?? null);
    setChainId(Number(network.chainId));
  }

  async function connectWallet() {
    if (!window.ethereum) {
      setError("MetaMask was not detected in this browser.");
      return;
    }

    setIsConnecting(true);
    setError(null);

    try {
      await window.ethereum.request({
        method: "eth_requestAccounts",
      });
      await syncWalletState();
    } catch (caughtError) {
      if (caughtError instanceof Error) {
        setError(caughtError.message);
      } else {
        setError("Wallet connection was rejected.");
      }
    } finally {
      setIsConnecting(false);
    }
  }

  useEffect(() => {
    if (!window.ethereum) {
      return;
    }

    void syncWalletState();

    const handleAccountsChanged = (accounts: string[]) => {
      setAccount(accounts[0] ?? null);
    };

    const handleChainChanged = (nextChainId: string) => {
      setChainId(Number.parseInt(nextChainId, 16));
    };

    window.ethereum.on?.("accountsChanged", handleAccountsChanged);
    window.ethereum.on?.("chainChanged", handleChainChanged);

    return () => {
      window.ethereum?.removeListener?.("accountsChanged", handleAccountsChanged);
      window.ethereum?.removeListener?.("chainChanged", handleChainChanged);
    };
  }, []);

  const networkWarning = useMemo(() => {
    if (!expectedChainId || !chainId) {
      return null;
    }

    if (chainId !== expectedChainId) {
      return `Connected to chain ${chainId}, but this app expects chain ${expectedChainId}. Switch MetaMask networks before sending transactions.`;
    }

    return null;
  }, [chainId, expectedChainId]);

  return (
    <WalletContext.Provider
      value={{
        account,
        chainId,
        connectWallet,
        error,
        hasMetaMask,
        isConnecting,
        networkWarning,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);

  if (!context) {
    throw new Error("useWallet must be used within the WalletProvider.");
  }

  return context;
}
