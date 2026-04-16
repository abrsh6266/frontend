import type { Metadata } from "next";

import { MintCertificateForm } from "@/components/mint-certificate-form";

export const metadata: Metadata = {
  title: "Mint Certificate",
  description:
    "Create a blockchain-backed heritage certificate for a client heirloom.",
};

export default function MintPage() {
  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-12 sm:px-8 lg:px-10">
      <div className="max-w-3xl space-y-4">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-bronze">
          Agency Mint Console
        </p>
        <h1 className="font-display text-5xl font-semibold tracking-tight text-ink sm:text-6xl">
          Issue an heirloom certificate with provenance, valuation, and family
          story.
        </h1>
        <p className="max-w-2xl text-base leading-8 text-ink/70 sm:text-lg">
          HeritageVault stores the narrative off-chain in IPFS and anchors the
          certificate on-chain as an ERC-721 NFT, ready for future transfer to a
          nominated heir.
        </p>
      </div>

      <MintCertificateForm />
    </section>
  );
}
