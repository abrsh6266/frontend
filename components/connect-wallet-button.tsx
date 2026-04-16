"use client";

import { formatAddress } from "@/lib/format";
import { useWallet } from "@/lib/wallet-context";

import { StatusPill } from "./status-pill";

export function ConnectWalletButton() {
  const {
    account,
    chainId,
    connectWallet,
    error,
    hasMetaMask,
    isConnecting,
    networkWarning,
  } = useWallet();

  return (
    <div className="flex flex-col items-end gap-2">
      <button
        type="button"
        onClick={() => {
          void connectWallet();
        }}
        disabled={!hasMetaMask || isConnecting}
        className="inline-flex min-w-[196px] items-center justify-center rounded-full border border-bronze/20 bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-ink/90 disabled:cursor-not-allowed disabled:bg-ink/40"
      >
        {account
          ? formatAddress(account)
          : isConnecting
            ? "Connecting..."
            : hasMetaMask
              ? "Connect MetaMask"
              : "MetaMask Required"}
      </button>

      {account ? (
        <div className="flex flex-wrap items-center justify-end gap-2 text-right">
          <StatusPill tone="olive">{`Chain ${chainId ?? "?"}`}</StatusPill>
          <StatusPill tone="bronze">Connected</StatusPill>
        </div>
      ) : null}

      {networkWarning ? (
        <p className="max-w-xs text-right text-sm text-[#9a4a35]">
          {networkWarning}
        </p>
      ) : null}

      {!networkWarning && error ? (
        <p className="max-w-xs text-right text-sm text-[#9a4a35]">{error}</p>
      ) : null}
    </div>
  );
}
