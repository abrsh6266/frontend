import Link from "next/link";

import { ConnectWalletButton } from "@/components/connect-wallet-button";
import { StatusPill } from "@/components/status-pill";

const highlights = [
  {
    title: "Immutable provenance",
    description:
      "Anchor each heirloom to a wallet-held ERC-721 certificate so the chain of custody remains auditable.",
  },
  {
    title: "Narrative-rich metadata",
    description:
      "Store appraisal details, location, and the family story in IPFS without bloating on-chain storage.",
  },
  {
    title: "Inheritance readiness",
    description:
      "Nominate heirs on each certificate and execute a managed transfer when a family is ready.",
  },
];

const steps = [
  "Connect the agency wallet with MetaMask.",
  "Upload a heritage certificate JSON to IPFS via the minting console.",
  "Mint the ERC-721 to the client wallet and review the certificate inside the vault.",
  "Set an heir and execute inheritance transfer when an estate plan needs to move the heirloom.",
];

export default function HomePage() {
  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-20 px-6 py-12 sm:px-8 lg:px-10">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_420px] lg:items-center">
        <div className="space-y-8">
          <div className="flex flex-wrap gap-3">
            <StatusPill tone="bronze">ERC-721 Provenance</StatusPill>
            <StatusPill tone="olive">IPFS Metadata</StatusPill>
            <StatusPill tone="clay">Inheritance Workflow</StatusPill>
          </div>

          <div className="space-y-5">
            <h1 className="font-display text-6xl font-semibold tracking-tight text-ink sm:text-7xl">
              Preserve heirloom history with digital certificates families can
              trust.
            </h1>
            <p className="max-w-2xl text-lg leading-9 text-ink/70">
              HeritageVault gives senior move managers a polished, professional
              workflow for minting provenance records, storing appraisal-backed
              metadata on IPFS, and preparing inheritance transfers before a
              family needs them.
            </p>
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <Link
              href="/mint"
              className="inline-flex items-center justify-center rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white transition hover:bg-ink/90"
            >
              Start Minting
            </Link>
            <Link
              href="/vault"
              className="inline-flex items-center justify-center rounded-full border border-ink/15 bg-white/70 px-6 py-3 text-sm font-semibold text-ink transition hover:bg-white"
            >
              Open Vault
            </Link>
          </div>
        </div>

        <div className="rounded-[2rem] border border-white/70 bg-white/70 p-8 shadow-card backdrop-blur">
          <div className="space-y-5">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-bronze">
              Agency Access
            </p>
            <h2 className="font-display text-4xl font-semibold text-ink">
              Connect MetaMask and begin issuing heritage certificates.
            </h2>
            <p className="text-base leading-8 text-ink/65">
              The minting experience is designed for operational teams, not
              crypto natives, so the interface stays grounded in trust,
              storytelling, and estate readiness.
            </p>
            <div className="pt-2">
              <ConnectWalletButton />
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {highlights.map((highlight) => (
          <article
            key={highlight.title}
            className="rounded-[2rem] border border-white/70 bg-white/70 p-6 shadow-card"
          >
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-olive">
              {highlight.title}
            </p>
            <p className="mt-4 text-base leading-8 text-ink/70">
              {highlight.description}
            </p>
          </article>
        ))}
      </div>

      <div className="grid gap-6 rounded-[2rem] border border-white/70 bg-white/60 p-8 shadow-card lg:grid-cols-[360px_minmax(0,1fr)]">
        <div className="space-y-4">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-bronze">
            Workflow
          </p>
          <h2 className="font-display text-4xl font-semibold text-ink">
            From family intake to inheritance transfer.
          </h2>
          <p className="text-base leading-8 text-ink/65">
            The flow below mirrors how an agency would handle a real heirloom
            record in a move management or estate planning engagement.
          </p>
        </div>

        <div className="grid gap-4">
          {steps.map((step, index) => (
            <div
              key={step}
              className="flex gap-4 rounded-[1.5rem] border border-[#e8dbc9] bg-[#fbf7ef] p-5"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink text-sm font-semibold text-white">
                {index + 1}
              </div>
              <p className="text-base leading-8 text-ink/70">{step}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
