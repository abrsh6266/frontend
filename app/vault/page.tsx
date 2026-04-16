import type { Metadata } from "next";

import { VaultGallery } from "@/components/vault-gallery";

export const metadata: Metadata = {
  title: "Vault",
  description:
    "Review minted heritage certificates and manage inheritance transfers.",
};

export default function VaultPage() {
  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-12 sm:px-8 lg:px-10">
      <div className="max-w-3xl space-y-4">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-olive">
          Certificate Vault
        </p>
        <h1 className="font-display text-5xl font-semibold tracking-tight text-ink sm:text-6xl">
          Review every minted heirloom record and orchestrate inheritance when
          needed.
        </h1>
        <p className="max-w-2xl text-base leading-8 text-ink/70 sm:text-lg">
          Each certificate below resolves its metadata directly from IPFS so the
          item story, appraisal, and ownership trail remain transparent and
          tamper-resistant.
        </p>
      </div>

      <VaultGallery />
    </section>
  );
}
