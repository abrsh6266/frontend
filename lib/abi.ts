import { ethers } from "ethers";

export const heritageVaultAbi = [
  "function owner() view returns (address)",
  "function totalSupply() view returns (uint256)",
  "function tokenByIndex(uint256 index) view returns (uint256)",
  "function ownerOf(uint256 tokenId) view returns (address)",
  "function tokenURI(uint256 tokenId) view returns (string)",
  "function heirOf(uint256 tokenId) view returns (address)",
  "function mintCertificate(address recipient, string tokenUri) returns (uint256)",
  "function setHeir(uint256 tokenId, address heir)",
  "function executeInheritanceTransfer(uint256 tokenId)",
  "event HeritageCertificateMinted(uint256 indexed tokenId, address indexed recipient, string tokenUri)",
] as const;

export const heritageVaultInterface = new ethers.Interface(heritageVaultAbi);
