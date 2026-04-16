export type HeritageMetadataAttributes = {
  originalOwner: string;
  appraisalValue: string;
  yearAcquired: string;
  condition: string;
  currentLocation: string;
  familyStory: string;
};

export type HeritageMetadata = {
  name: string;
  description: string;
  image?: string;
  attributes: HeritageMetadataAttributes;
};

export type CertificateRecord = {
  tokenId: number;
  owner: string;
  heir: string | null;
  tokenUri: string;
  metadata: HeritageMetadata;
};

export type MintResult = {
  tokenId: number | null;
  txHash: string;
};
