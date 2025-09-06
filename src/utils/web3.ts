import { ethers, Contract } from 'ethers';
import type { NetworkConfig, ContractMethods } from '../types';
import GenerativeNFT from '../contracts/GenerativeNFT.json';

const CONTRACT_ADDRESS: string = import.meta.env.VITE_CONTRACT_ADDRESS as string;
const SEPOLIA_CHAIN_ID: string = "0xaa36a7"; // 11155111 in hex as string
const CUSTOMRPCURL: string = import.meta.env.VITE_CUSTOM_RPC_URL as string;

const SEPOLIA_CONFIG: NetworkConfig = {
  chainId: SEPOLIA_CHAIN_ID,
  chainName: 'Sepolia Test Network',
  nativeCurrency: { name: 'ETH', symbol: 'ETH', decimals: 18 },
  rpcUrls: [CUSTOMRPCURL],
  blockExplorerUrls: ['https://sepolia.etherscan.io'],
};

declare global {
  interface Window {
    ethereum?: any;
  }
}

// ------------------ WALLET ------------------

export const connectWallet = async (): Promise<boolean> => {
  if (!window.ethereum) {
    alert('Please install MetaMask!');
    return false;
  }

  try {
    await window.ethereum.request({ method: 'eth_requestAccounts' });

    // Try switching to Sepolia
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: SEPOLIA_CHAIN_ID }],
      });
    } catch (switchError: any) {
      if (switchError.code === 4902) {
        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [SEPOLIA_CONFIG],
        });
      }
    }

    return true;
  } catch (error) {
    console.error('Failed to connect wallet:', error);
    return false;
  }
};

export const getAccount = async (): Promise<string | null> => {
  if (!window.ethereum) return null;

  try {
    const accounts: string[] = await window.ethereum.request({
      method: 'eth_accounts',
    });
    return accounts[0] || null;
  } catch (error) {
    console.error('Error getting account:', error);
    return null;
  }
};

// ------------------ CONTRACT ------------------

export const getContract = async (): Promise<Contract & ContractMethods> => {
  if (!window.ethereum) {
    throw new Error('MetaMask not found');
  }

  const provider = new ethers.BrowserProvider(window.ethereum);
  const signer = await provider.getSigner(); // ✅ must await
  return new ethers.Contract(
    CONTRACT_ADDRESS,
    GenerativeNFT.abi,
    signer
  ) as Contract & ContractMethods;
};

// ------------------ UTILS ------------------

export const getBalance = async (address: string): Promise<string> => {
  if (!window.ethereum) {
    throw new Error('MetaMask not found');
  }

  const provider = new ethers.BrowserProvider(window.ethereum);
  const balance = await provider.getBalance(address);
  return ethers.formatEther(balance); // ✅ ethers v6 uses formatEther, not utils.formatEther
};

export const getChainId = async (): Promise<string | null> => {
  if (!window.ethereum) return null;

  try {
    return await window.ethereum.request({ method: 'eth_chainId' });
  } catch (error) {
    console.error('Error getting chain ID:', error);
    return null;
  }
};
