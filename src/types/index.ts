export interface NFTTraits {
  background: BackgroundTrait;
  primaryColor: string;
  pattern: string;
  shape: string;
  size: string;
  animation: string;
}

export interface BackgroundTrait {
  name: string;
  gradient: string;
}

export interface NFTAttribute {
  trait_type: string;
  value: string;
}

export interface NFTMetadata {
  name: string;
  description: string;
  attributes: NFTAttribute[];
  generated_for: string;
  generation_algorithm: string;
  image?: string;
  image_url?: string;
}

export interface GeneratedArt {
  traits: NFTTraits;
  svg: string;
  metadata: NFTMetadata;
}

export interface ContractMethods {
  mintPersonalizedNFT: (ipfsHash: string) => Promise<any>;
  hasMinted: (address: string) => Promise<boolean>;
  totalSupply: () => Promise<any>;
  setMintActive: (active: boolean) => Promise<any>;
}

export interface WalletState {
  connected: boolean;
  account: string | null;
  balance: string;
  chainId: string | null;
}

export interface MintState {
  loading: boolean;
  step: 'preview' | 'uploading' | 'minting' | 'success';
  txHash: string;
  ipfsHash: string;
  hasMinted: boolean;
  needsFunds: boolean;
  previewArt: GeneratedArt | null;
}

export interface IPFSUploadResponse {
  IpfsHash: string;
  PinSize: number;
  Timestamp: string;
}

export interface NetworkConfig {
  chainId: string;
  chainName: string;
  nativeCurrency: {
    name: string;
    symbol: string;
    decimals: number;
  };
  rpcUrls: string[];
  blockExplorerUrls: string[];
}
