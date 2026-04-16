"use client";

import type { ReactNode } from "react";

import { WalletProvider } from "@/lib/wallet-context";

type ProvidersProps = {
  children: ReactNode;
};

export function Providers({ children }: ProvidersProps) {
  return <WalletProvider>{children}</WalletProvider>;
}
