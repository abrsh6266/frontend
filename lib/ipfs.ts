const gatewayBaseUrl =
  process.env.NEXT_PUBLIC_IPFS_GATEWAY ?? "https://gateway.pinata.cloud/ipfs/";

export function resolveIpfsUrl(uri?: string | null) {
  if (!uri) {
    return null;
  }

  if (uri.startsWith("ipfs://")) {
    return `${gatewayBaseUrl}${uri.replace("ipfs://", "")}`;
  }

  return uri;
}
