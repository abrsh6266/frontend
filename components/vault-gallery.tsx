"use client";
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useState } from "react";
import { ethers } from "ethers";

import { formatAddress } from "@/lib/format";
import {
  executeInheritanceTransfer,
  fetchVaultSnapshot,
  isContractConfigured,
  parseContractError,
  setCertificateHeir,
} from "@/lib/heritage-vault";
import { resolveIpfsUrl } from "@/lib/ipfs";
import type { CertificateRecord } from "@/lib/types";
import { useWallet } from "@/lib/wallet-context";

import { StatusPill } from "./status-pill";

const fieldClassName =
  "w-full rounded-full border border-[#dbcdb8] bg-white/90 px-4 py-3 text-sm text-ink outline-none transition placeholder:text-ink/35 focus:border-bronze focus:ring-2 focus:ring-bronze/20";

type VaultSnapshot = {
  contractOwner: string;
  certificates: CertificateRecord[];
};

export function VaultGallery() {
  const [snapshot, setSnapshot] = useState<VaultSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeAction, setActiveAction] = useState<string | null>(null);
  const [heirInputs, setHeirInputs] = useState<Record<number, string>>({});
  const { account, chainId, connectWallet, networkWarning } = useWallet();

  const contractReady = isContractConfigured();

  const loadVault = useCallback(async () => {
    if (!contractReady) {
      setError("Set NEXT_PUBLIC_CONTRACT_ADDRESS to load the certificate vault.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const nextSnapshot = await fetchVaultSnapshot();
      setSnapshot(nextSnapshot);
      setHeirInputs((current) => {
        const merged = { ...current };
        for (const certificate of nextSnapshot.certificates) {
          if (merged[certificate.tokenId] === undefined) {
            merged[certificate.tokenId] = certificate.heir ?? "";
          }
        }
        return merged;
      });
    } catch (caughtError) {
      setError(parseContractError(caughtError));
    } finally {
      setLoading(false);
    }
  }, [contractReady]);

  useEffect(() => {
    void loadVault();
  }, [account, chainId, loadVault]);

  async function handleSetHeir(tokenId: number) {
    if (!account) {
      await connectWallet();
      return;
    }

    if (networkWarning) {
      setError(networkWarning);
      return;
    }

    const heirAddress = heirInputs[tokenId]?.trim() ?? "";

    if (!ethers.isAddress(heirAddress)) {
      setError("Enter a valid Ethereum address for the heir.");
      return;
    }

    setActiveAction(`heir-${tokenId}`);
    setStatus(`Submitting heir update for token #${tokenId}.`);
    setError(null);

    try {
      await setCertificateHeir(tokenId, heirAddress);
      await loadVault();
      setStatus(`Heir updated for token #${tokenId}.`);
    } catch (caughtError) {
      setError(parseContractError(caughtError));
    } finally {
      setActiveAction(null);
    }
  }

  async function handleExecuteTransfer(tokenId: number) {
    if (!account) {
      await connectWallet();
      return;
    }

    if (networkWarning) {
      setError(networkWarning);
      return;
    }

    setActiveAction(`transfer-${tokenId}`);
    setStatus(`Executing inheritance transfer for token #${tokenId}.`);
    setError(null);

    try {
      await executeInheritanceTransfer(tokenId);
      await loadVault();
      setStatus(`Inheritance transfer completed for token #${tokenId}.`);
    } catch (caughtError) {
      setError(parseContractError(caughtError));
    } finally {
      setActiveAction(null);
    }
  }

  if (loading) {
    return (
      <div className="rounded-[2rem] border border-white/70 bg-white/70 p-8 text-sm text-ink/60 shadow-card">
        Loading certificate vault from the configured contract...
      </div>
    );
  }

  if (!snapshot || snapshot.certificates.length === 0) {
    return (
      <div className="rounded-[2rem] border border-white/70 bg-white/70 p-8 shadow-card">
        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-bronze">
          Empty Vault
        </p>
        <h2 className="mt-3 font-display text-4xl font-semibold text-ink">
          No heritage certificates have been minted yet.
        </h2>
        <p className="mt-4 max-w-2xl text-base leading-8 text-ink/65">
          Mint the first certificate from the agency console to start building a
          searchable provenance record for your clients.
        </p>
      </div>
    );
  }

  const connectedAccount = account?.toLowerCase() ?? null;
  const contractOwner = snapshot.contractOwner.toLowerCase();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-[2rem] border border-white/70 bg-white/70 p-6 shadow-card sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-bronze">
            Live On-Chain Snapshot
          </p>
          <div className="flex flex-wrap gap-3">
            <StatusPill tone="olive">{`${snapshot.certificates.length} Certificates`}</StatusPill>
            <StatusPill tone="clay">{`Agency ${formatAddress(snapshot.contractOwner)}`}</StatusPill>
          </div>
        </div>

        {status ? (
          <p className="max-w-md text-sm leading-7 text-ink/65">{status}</p>
        ) : null}
      </div>

      {error ? (
        <div className="rounded-3xl border border-[#d9a696] bg-[#f7e1da] px-4 py-3 text-sm text-[#7d3420]">
          {error}
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        {snapshot.certificates.map((certificate) => {
          const ownerAddress = certificate.owner.toLowerCase();
          const canSetHeir = connectedAccount === ownerAddress;
          const canExecute =
            connectedAccount === ownerAddress || connectedAccount === contractOwner;
          const isUpdatingHeir = activeAction === `heir-${certificate.tokenId}`;
          const isTransferring = activeAction === `transfer-${certificate.tokenId}`;
          const imageUrl = resolveIpfsUrl(certificate.metadata.image);

          return (
            <article
              key={certificate.tokenId}
              className="overflow-hidden rounded-[2rem] border border-white/70 bg-white/75 shadow-card"
            >
              <div className="relative h-64 overflow-hidden bg-[radial-gradient(circle_at_top,_rgba(143,103,68,0.32),_rgba(54,84,70,0.12),_transparent_75%)]">
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt={certificate.metadata.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-end bg-[linear-gradient(135deg,rgba(246,240,227,0.95),rgba(199,179,156,0.55))] p-6">
                    <div className="rounded-[1.5rem] bg-white/70 px-4 py-3 backdrop-blur">
                      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-bronze">
                        Heritage Certificate
                      </p>
                      <p className="mt-2 font-display text-3xl font-semibold text-ink">
                        #{certificate.tokenId}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-6 p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-2">
                      <StatusPill tone="bronze">{`Token #${certificate.tokenId}`}</StatusPill>
                      <StatusPill tone="olive">
                        {certificate.metadata.attributes.condition}
                      </StatusPill>
                    </div>
                    <h2 className="font-display text-4xl font-semibold text-ink">
                      {certificate.metadata.name}
                    </h2>
                    <p className="max-w-xl text-sm leading-7 text-ink/65">
                      {certificate.metadata.description}
                    </p>
                  </div>

                  <div className="rounded-[1.5rem] border border-[#e5d7c3] bg-[#fbf7ef] px-4 py-3 text-right">
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-ink/45">
                      Appraisal
                    </p>
                    <p className="mt-2 text-lg font-semibold text-ink">
                      {certificate.metadata.attributes.appraisalValue}
                    </p>
                  </div>
                </div>

                <dl className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-[1.5rem] border border-[#eee3d3] bg-[#fbf7ef] p-4">
                    <dt className="text-xs font-semibold uppercase tracking-[0.22em] text-ink/45">
                      Original owner
                    </dt>
                    <dd className="mt-2 text-sm text-ink">
                      {certificate.metadata.attributes.originalOwner}
                    </dd>
                  </div>
                  <div className="rounded-[1.5rem] border border-[#eee3d3] bg-[#fbf7ef] p-4">
                    <dt className="text-xs font-semibold uppercase tracking-[0.22em] text-ink/45">
                      Year acquired
                    </dt>
                    <dd className="mt-2 text-sm text-ink">
                      {certificate.metadata.attributes.yearAcquired}
                    </dd>
                  </div>
                  <div className="rounded-[1.5rem] border border-[#eee3d3] bg-[#fbf7ef] p-4">
                    <dt className="text-xs font-semibold uppercase tracking-[0.22em] text-ink/45">
                      Current location
                    </dt>
                    <dd className="mt-2 text-sm text-ink">
                      {certificate.metadata.attributes.currentLocation}
                    </dd>
                  </div>
                  <div className="rounded-[1.5rem] border border-[#eee3d3] bg-[#fbf7ef] p-4">
                    <dt className="text-xs font-semibold uppercase tracking-[0.22em] text-ink/45">
                      Current owner
                    </dt>
                    <dd className="mt-2 break-all text-sm text-ink">
                      {formatAddress(certificate.owner)}
                    </dd>
                  </div>
                </dl>

                <div className="rounded-[1.5rem] border border-[#eee3d3] bg-[#fbf7ef] p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-ink/45">
                    Family story
                  </p>
                  <p className="mt-3 text-sm leading-7 text-ink/75">
                    {certificate.metadata.attributes.familyStory}
                  </p>
                </div>

                <div className="grid gap-4 rounded-[1.5rem] border border-[#ece1d1] bg-white p-5">
                  <div className="flex flex-wrap gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-ink/45">
                    <span>{`Owner ${formatAddress(certificate.owner)}`}</span>
                    <span>
                      {certificate.heir
                        ? `Heir ${formatAddress(certificate.heir)}`
                        : "Heir Not Set"}
                    </span>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
                    <input
                      className={fieldClassName}
                      placeholder="0x heir wallet address"
                      value={heirInputs[certificate.tokenId] ?? ""}
                      onChange={(event) =>
                        setHeirInputs((current) => ({
                          ...current,
                          [certificate.tokenId]: event.target.value,
                        }))
                      }
                      disabled={!canSetHeir || Boolean(networkWarning)}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        void handleSetHeir(certificate.tokenId);
                      }}
                      disabled={!canSetHeir || isUpdatingHeir || Boolean(networkWarning)}
                      className="inline-flex items-center justify-center rounded-full border border-bronze/20 bg-bronze/10 px-5 py-3 text-sm font-semibold text-bronze transition hover:bg-bronze/15 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isUpdatingHeir ? "Saving..." : "Set Heir"}
                    </button>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-ink/55">
                      Owners nominate heirs. The agency admin or current owner can
                      execute the transfer.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        void handleExecuteTransfer(certificate.tokenId);
                      }}
                      disabled={!canExecute || isTransferring || Boolean(networkWarning)}
                      className="inline-flex items-center justify-center rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-ink/90 disabled:cursor-not-allowed disabled:bg-ink/35"
                    >
                      {isTransferring ? "Transferring..." : "Execute Inheritance Transfer"}
                    </button>
                  </div>

                  <a
                    href={resolveIpfsUrl(certificate.tokenUri) ?? certificate.tokenUri}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm font-semibold text-olive underline-offset-4 hover:underline"
                  >
                    View raw metadata
                  </a>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
