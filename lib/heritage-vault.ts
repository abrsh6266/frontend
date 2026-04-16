import { ethers } from "ethers";

import { heritageVaultAbi, heritageVaultInterface } from "./abi";
import { resolveIpfsUrl } from "./ipfs";
import type { CertificateRecord, HeritageMetadata, MintResult } from "./types";

const contractAddress = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS ?? "";
const fallbackRpcUrl = process.env.NEXT_PUBLIC_RPC_URL ?? "http://127.0.0.1:8545";

function createFallbackMetadata(tokenId: number): HeritageMetadata {
  return {
    name: `Heritage Certificate #${tokenId}`,
    description: "Metadata could not be resolved from IPFS.",
    attributes: {
      originalOwner: "Unavailable",
      appraisalValue: "Unavailable",
      yearAcquired: "Unavailable",
      condition: "Unavailable",
      currentLocation: "Unavailable",
      familyStory:
        "Metadata retrieval failed. Check the pinned JSON and IPFS gateway configuration.",
    },
  };
}

function getContractAddress() {
  if (!contractAddress) {
    throw new Error("NEXT_PUBLIC_CONTRACT_ADDRESS is not configured.");
  }

  return contractAddress;
}

function getReadProvider() {
  if (!process.env.NEXT_PUBLIC_RPC_URL && typeof window !== "undefined" && window.ethereum) {
    return new ethers.BrowserProvider(window.ethereum);
  }

  return new ethers.JsonRpcProvider(fallbackRpcUrl);
}

function getContract(runner: ethers.ContractRunner) {
  return new ethers.Contract(getContractAddress(), heritageVaultAbi, runner);
}

async function getWritableContract() {
  if (typeof window === "undefined" || !window.ethereum) {
    throw new Error("MetaMask is required for write operations.");
  }

  const provider = new ethers.BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();

  return getContract(signer);
}

async function fetchMetadata(tokenUri: string, tokenId: number) {
  const resolvedUrl = resolveIpfsUrl(tokenUri);

  if (!resolvedUrl) {
    return createFallbackMetadata(tokenId);
  }

  try {
    const response = await fetch(resolvedUrl, {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`Metadata request failed with status ${response.status}.`);
    }

    return (await response.json()) as HeritageMetadata;
  } catch {
    return createFallbackMetadata(tokenId);
  }
}

function parseMintedTokenId(receipt: ethers.TransactionReceipt | null) {
  if (!receipt) {
    return null;
  }

  for (const log of receipt.logs) {
    try {
      const parsed = heritageVaultInterface.parseLog(log);
      if (parsed?.name === "HeritageCertificateMinted") {
        return Number(parsed.args.tokenId);
      }
    } catch {
      continue;
    }
  }

  return null;
}

export function isContractConfigured() {
  return contractAddress.length > 0;
}

export async function fetchVaultSnapshot() {
  const provider = getReadProvider();
  const contract = getContract(provider);
  const [owner, totalSupplyRaw] = await Promise.all([
    contract.owner(),
    contract.totalSupply(),
  ]);
  const totalSupply = Number(totalSupplyRaw);

  const certificates = await Promise.all(
    Array.from({ length: totalSupply }, async (_, index) => {
      const tokenIdRaw = await contract.tokenByIndex(index);
      const tokenId = Number(tokenIdRaw);
      const [tokenOwner, tokenUri, heirAddress] = await Promise.all([
        contract.ownerOf(tokenIdRaw),
        contract.tokenURI(tokenIdRaw),
        contract.heirOf(tokenIdRaw),
      ]);
      const metadata = await fetchMetadata(tokenUri, tokenId);

      return {
        tokenId,
        owner: tokenOwner as string,
        heir:
          heirAddress === ethers.ZeroAddress ? null : (heirAddress as string),
        tokenUri: tokenUri as string,
        metadata,
      } satisfies CertificateRecord;
    }),
  );

  return {
    contractOwner: owner as string,
    certificates: certificates.sort((left, right) => right.tokenId - left.tokenId),
  };
}

export async function mintHeritageCertificate(
  recipient: string,
  tokenUri: string,
): Promise<MintResult> {
  const contract = await getWritableContract();
  const transaction = await contract.mintCertificate(recipient, tokenUri);
  const receipt = await transaction.wait();

  return {
    tokenId: parseMintedTokenId(receipt),
    txHash: transaction.hash,
  };
}

export async function setCertificateHeir(tokenId: number, heirAddress: string) {
  const contract = await getWritableContract();
  const transaction = await contract.setHeir(BigInt(tokenId), heirAddress);

  await transaction.wait();
}

export async function executeInheritanceTransfer(tokenId: number) {
  const contract = await getWritableContract();
  const transaction = await contract.executeInheritanceTransfer(BigInt(tokenId));

  await transaction.wait();
}

export function parseContractError(error: unknown) {
  if (
    typeof error === "object" &&
    error !== null &&
    "shortMessage" in error &&
    typeof error.shortMessage === "string"
  ) {
    return error.shortMessage;
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "reason" in error &&
    typeof error.reason === "string"
  ) {
    return error.reason;
  }

  if (error instanceof Error && error.message.length > 0) {
    return error.message;
  }

  return "Something went wrong while talking to the contract.";
}
