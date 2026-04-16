"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { ConnectWalletButton } from "./connect-wallet-button";

const navigation = [
  { href: "/", label: "Home" },
  { href: "/mint", label: "Mint" },
  { href: "/vault", label: "Vault" },
];

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-white/60 bg-parchment/85 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-6 px-6 py-5 sm:px-8 lg:px-10">
        <div className="flex items-center gap-10">
          <Link href="/" className="flex flex-col">
            <span className="font-display text-3xl font-semibold tracking-tight text-ink">
              HeritageVault
            </span>
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-ink/55">
              Blockchain Provenance System
            </span>
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            {navigation.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === item.href
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`text-sm font-semibold transition ${
                    isActive ? "text-ink" : "text-ink/60 hover:text-ink"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <ConnectWalletButton />
      </div>
    </header>
  );
}
