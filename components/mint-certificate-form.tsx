"use client";

import { type FormEvent, useState } from "react";
import { ethers } from "ethers";

import {
  isContractConfigured,
  mintHeritageCertificate,
  parseContractError,
} from "@/lib/heritage-vault";
import type { HeritageMetadata } from "@/lib/types";
import { useWallet } from "@/lib/wallet-context";

type MintFormValues = {
  itemName: string;
  description: string;
  imageUrl: string;
  originalOwner: string;
  appraisalValue: string;
  yearAcquired: string;
  condition: string;
  currentLocation: string;
  familyStory: string;
  clientWalletAddress: string;
};

const initialFormValues: MintFormValues = {
  itemName: "",
  description: "",
  imageUrl: "",
  originalOwner: "",
  appraisalValue: "",
  yearAcquired: "",
  condition: "",
  currentLocation: "",
  familyStory: "",
  clientWalletAddress: "",
};

const fieldClassName =
  "w-full rounded-3xl border border-[#dbcdb8] bg-white/90 px-4 py-3 text-sm text-ink outline-none transition placeholder:text-ink/35 focus:border-bronze focus:ring-2 focus:ring-bronze/20";

export function MintCertificateForm() {
  const [values, setValues] = useState<MintFormValues>(initialFormValues);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [progress, setProgress] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { account, connectWallet, networkWarning } = useWallet();

  const contractReady = isContractConfigured();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (!account) {
      await connectWallet();
      return;
    }

    if (networkWarning) {
      setError(networkWarning);
      return;
    }

    if (!contractReady) {
      setError("Set NEXT_PUBLIC_CONTRACT_ADDRESS before minting certificates.");
      return;
    }

    if (!ethers.isAddress(values.clientWalletAddress.trim())) {
      setError("Client wallet address is not a valid Ethereum address.");
      return;
    }

    const metadata: HeritageMetadata = {
      name: values.itemName.trim(),
      description: values.description.trim(),
      image: values.imageUrl.trim() || undefined,
      attributes: {
        originalOwner: values.originalOwner.trim(),
        appraisalValue: values.appraisalValue.trim(),
        yearAcquired: values.yearAcquired.trim(),
        condition: values.condition.trim(),
        currentLocation: values.currentLocation.trim(),
        familyStory: values.familyStory.trim(),
      },
    };

    setIsSubmitting(true);

    try {
      setProgress(
        "Uploading metadata to Pinata and pinning the certificate JSON to IPFS.",
      );

      const uploadResponse = await fetch("/api/pinata/metadata", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(metadata),
      });

      const uploadData = (await uploadResponse.json()) as
        | { error?: string; gatewayUrl?: string; ipfsUri?: string }
        | undefined;

      if (!uploadResponse.ok || !uploadData?.ipfsUri || !uploadData.gatewayUrl) {
        throw new Error(uploadData?.error ?? "Pinata upload failed.");
      }

      setProgress("Awaiting MetaMask confirmation for the on-chain mint transaction.");

      const result = await mintHeritageCertificate(
        values.clientWalletAddress.trim(),
        uploadData.ipfsUri,
      );

      setProgress(null);
      setSuccess(
        `Certificate minted${result.tokenId ? ` as token #${result.tokenId}` : ""}. Transaction: ${result.txHash}. Metadata: ${uploadData.gatewayUrl}`,
      );
      setValues(initialFormValues);
    } catch (caughtError) {
      setProgress(null);
      setError(parseContractError(caughtError));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_360px]">
      <form
        onSubmit={(event) => {
          void handleSubmit(event);
        }}
        className="rounded-[2rem] border border-white/70 bg-white/65 p-6 shadow-card backdrop-blur sm:p-8"
      >
        <div className="grid gap-5 md:grid-cols-2">
          <label className="space-y-2 md:col-span-2">
            <span className="text-sm font-semibold text-ink">Item name</span>
            <input
              className={fieldClassName}
              placeholder="Antique Necklace"
              value={values.itemName}
              onChange={(event) =>
                setValues((current) => ({
                  ...current,
                  itemName: event.target.value,
                }))
              }
              required
            />
          </label>

          <label className="space-y-2 md:col-span-2">
            <span className="text-sm font-semibold text-ink">Description</span>
            <textarea
              className={`${fieldClassName} min-h-[110px] resize-y`}
              placeholder="Gold necklace passed through generations."
              value={values.description}
              onChange={(event) =>
                setValues((current) => ({
                  ...current,
                  description: event.target.value,
                }))
              }
              required
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-semibold text-ink">
              Original owner name
            </span>
            <input
              className={fieldClassName}
              placeholder="Margaret Ellis"
              value={values.originalOwner}
              onChange={(event) =>
                setValues((current) => ({
                  ...current,
                  originalOwner: event.target.value,
                }))
              }
              required
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-semibold text-ink">
              Image URL (optional)
            </span>
            <input
              className={fieldClassName}
              placeholder="https://..."
              value={values.imageUrl}
              onChange={(event) =>
                setValues((current) => ({
                  ...current,
                  imageUrl: event.target.value,
                }))
              }
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-semibold text-ink">Appraisal value</span>
            <input
              className={fieldClassName}
              placeholder="$18,500"
              value={values.appraisalValue}
              onChange={(event) =>
                setValues((current) => ({
                  ...current,
                  appraisalValue: event.target.value,
                }))
              }
              required
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-semibold text-ink">Year acquired</span>
            <input
              className={fieldClassName}
              inputMode="numeric"
              placeholder="1954"
              value={values.yearAcquired}
              onChange={(event) =>
                setValues((current) => ({
                  ...current,
                  yearAcquired: event.target.value,
                }))
              }
              required
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-semibold text-ink">Condition</span>
            <input
              className={fieldClassName}
              placeholder="Excellent"
              value={values.condition}
              onChange={(event) =>
                setValues((current) => ({
                  ...current,
                  condition: event.target.value,
                }))
              }
              required
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-semibold text-ink">Current location</span>
            <input
              className={fieldClassName}
              placeholder="Boston climate-controlled vault"
              value={values.currentLocation}
              onChange={(event) =>
                setValues((current) => ({
                  ...current,
                  currentLocation: event.target.value,
                }))
              }
              required
            />
          </label>

          <label className="space-y-2 md:col-span-2">
            <span className="text-sm font-semibold text-ink">Family story</span>
            <textarea
              className={`${fieldClassName} min-h-[180px] resize-y`}
              placeholder="Describe the provenance, memory, and significance of the heirloom."
              value={values.familyStory}
              onChange={(event) =>
                setValues((current) => ({
                  ...current,
                  familyStory: event.target.value,
                }))
              }
              required
            />
          </label>

          <label className="space-y-2 md:col-span-2">
            <span className="text-sm font-semibold text-ink">
              Client wallet address
            </span>
            <input
              className={fieldClassName}
              placeholder="0x..."
              value={values.clientWalletAddress}
              onChange={(event) =>
                setValues((current) => ({
                  ...current,
                  clientWalletAddress: event.target.value,
                }))
              }
              required
            />
          </label>
        </div>

        <div className="mt-6 flex flex-col gap-4 border-t border-[#eadcca] pt-6">
          {progress ? (
            <div className="rounded-3xl border border-bronze/20 bg-bronze/10 px-4 py-3 text-sm text-ink">
              {progress}
            </div>
          ) : null}

          {error ? (
            <div className="rounded-3xl border border-[#d9a696] bg-[#f7e1da] px-4 py-3 text-sm text-[#7d3420]">
              {error}
            </div>
          ) : null}

          {success ? (
            <div className="rounded-3xl border border-olive/20 bg-olive/10 px-4 py-3 text-sm text-olive">
              {success}
            </div>
          ) : null}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-ink/60">
              Metadata uploads run through a secure Next.js API route so your
              Pinata credentials stay off the client.
            </p>

            <button
              type="submit"
              disabled={isSubmitting || Boolean(networkWarning)}
              className="inline-flex items-center justify-center rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white transition hover:bg-ink/90 disabled:cursor-not-allowed disabled:bg-ink/35"
            >
              {isSubmitting
                ? "Processing..."
                : account
                  ? "Mint Heritage Certificate"
                  : "Connect Wallet to Mint"}
            </button>
          </div>
        </div>
      </form>

      <aside className="rounded-[2rem] border border-white/70 bg-[#fbf7ef] p-6 shadow-card sm:p-8">
        <div className="space-y-6">
          <div className="space-y-3">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-bronze">
              Minting Checklist
            </p>
            <h2 className="font-display text-3xl font-semibold text-ink">
              Prepare a certificate that can stand up to probate, family review,
              and future appraisal.
            </h2>
          </div>

          <ul className="space-y-4 text-sm leading-7 text-ink/70">
            <li>
              Use the client wallet as the NFT recipient so the family owns the
              asset from day one.
            </li>
            <li>
              Add a stable image URL if you have one, or leave it blank and rely
              on the written provenance.
            </li>
            <li>
              The family story becomes part of the immutable IPFS metadata, so
              review it with the client before minting.
            </li>
            <li>
              Once the certificate is minted, the current owner can nominate an
              heir from the Vault page.
            </li>
          </ul>

          <div className="rounded-[1.5rem] border border-[#e5d7c3] bg-white/80 p-5">
            <p className="text-sm font-semibold text-ink">Connected agency wallet</p>
            <p className="mt-2 break-all text-sm text-ink/60">
              {account ?? "Connect MetaMask to mint certificates."}
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}
