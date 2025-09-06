import type { GeneratedArt, IPFSUploadResponse, NFTMetadata } from '../types';

const PINATA_API_KEY: string = import.meta.env.VITE_PINATA_API_KEY;
const PINATA_SECRET_KEY: string = import.meta.env.VITE_PINATA_SECRET_KEY;

interface PinataMetadata {
  name: string;
}

interface PinataRequest {
  pinataContent: NFTMetadata;
  pinataMetadata: PinataMetadata;
}

export const uploadToIPFS = async (artData: GeneratedArt): Promise<string> => {
  try {
    // Upload image to IPFS
    const imageFormData = new FormData();
    const svgBlob = new Blob([artData.svg], { type: 'image/svg+xml' });
    imageFormData.append('file', svgBlob, 'nft-art.svg');
    
    const imageResponse = await fetch('https://api.pinata.cloud/pinning/pinFileToIPFS', {
      method: 'POST',
      headers: {
        'pinata_api_key': PINATA_API_KEY,
        'pinata_secret_api_key': PINATA_SECRET_KEY,
      },
      body: imageFormData
    });
    
    if (!imageResponse.ok) {
      throw new Error(`Image upload failed: ${imageResponse.statusText}`);
    }
    
    const imageResult: IPFSUploadResponse = await imageResponse.json();
    const imageHash: string = imageResult.IpfsHash;
    
    // Create metadata with IPFS image URL
    const metadata: NFTMetadata = {
      ...artData.metadata,
      image: `ipfs://${imageHash}`,
      image_url: `https://gateway.pinata.cloud/ipfs/${imageHash}`
    };
    
    // Upload metadata to IPFS
    const metadataRequest: PinataRequest = {
      pinataContent: metadata,
      pinataMetadata: {
        name: `${metadata.name}-metadata`
      }
    };
    
    const metadataResponse = await fetch('https://api.pinata.cloud/pinning/pinJSONToIPFS', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'pinata_api_key': PINATA_API_KEY,
        'pinata_secret_api_key': PINATA_SECRET_KEY,
      },
      body: JSON.stringify(metadataRequest)
    });
    
    if (!metadataResponse.ok) {
      throw new Error(`Metadata upload failed: ${metadataResponse.statusText}`);
    }
    
    const metadataResult: IPFSUploadResponse = await metadataResponse.json();
    return metadataResult.IpfsHash;
    
  } catch (error) {
    console.error('IPFS upload failed:', error);
    throw error;
  }
};
