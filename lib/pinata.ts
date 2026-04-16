import axios from "axios";

import type { HeritageMetadata } from "./types";

const pinataEndpoint = "https://api.pinata.cloud/pinning/pinJSONToIPFS";

export async function uploadMetadataToPinata(metadata: HeritageMetadata) {
  const apiKey = process.env.PINATA_API_KEY;
  const secretApiKey = process.env.PINATA_SECRET_API_KEY;

  if (!apiKey || !secretApiKey) {
    throw new Error(
      "PINATA_API_KEY and PINATA_SECRET_API_KEY must be configured in frontend/.env.local.",
    );
  }

  const response = await axios.post(pinataEndpoint, metadata, {
    headers: {
      "Content-Type": "application/json",
      pinata_api_key: apiKey,
      pinata_secret_api_key: secretApiKey,
    },
  });

  const cid = response.data.IpfsHash as string;

  return {
    cid,
    ipfsUri: `ipfs://${cid}`,
    gatewayUrl: `https://gateway.pinata.cloud/ipfs/${cid}`,
  };
}
