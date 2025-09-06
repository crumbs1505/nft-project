<template>
  <div class="mint-container">
    <div v-if="!account" class="no-account">
      <p>Please connect your wallet to generate your personalized NFT</p>
    </div>

    <div v-else-if="mintState.needsFunds" class="needs-funds">
      <h2>⛽ Need Testnet Funds</h2>
      <p>You need some testnet ETH to cover gas fees for minting.</p>
      <a :href="getFaucetLink()" target="_blank" class="faucet-link">
        Get Free Testnet ETH →
      </a>
      <button @click="checkBalance" class="button">Check Balance Again</button>
    </div>

    <div v-else-if="mintState.hasMinted" class="already-minted">
      <h2>✅ You've Already Minted!</h2>
      <p>You have already generated your personalized NFT</p>
      <a v-if="mintState.txHash" :href="getEtherscanLink()" target="_blank" class="etherscan-link">
        View on Etherscan →
      </a>
    </div>

    <div v-else class="mint-section">
      <h2>🎨 Your Personalized NFT</h2>
      <p>Generated uniquely from your wallet address: {{ formatAddress(account) }}</p>
      
      <div v-if="mintState.previewArt" class="preview-container">
        <div class="art-preview" v-html="mintState.previewArt.svg"></div>
        
        <div class="traits-container">
          <h3>Your NFT Traits:</h3>
          <div 
            v-for="(trait, index) in mintState.previewArt.metadata.attributes" 
            :key="index" 
            class="trait"
          >
            <strong>{{ trait.trait_type }}:</strong> {{ trait.value }}
          </div>
        </div>
      </div>
      
      <button 
        v-if="mintState.step === 'preview'" 
        @click="mintNFT" 
        class="mint-btn"
        :disabled="mintState.loading"
      >
        🎯 Mint My Personalized NFT
      </button>
      
      <div v-if="mintState.loading" class="loading-container">
        <div class="spinner"></div>
        <div v-if="mintState.step === 'uploading'">
          <p>Uploading to IPFS...</p>
        </div>
        <div v-if="mintState.step === 'minting'">
          <p>Minting NFT on blockchain...</p>
          <p class="note">Please confirm transaction in MetaMask</p>
        </div>
      </div>
      
      <div v-if="mintState.step === 'success'" class="success-container">
        <h3>🎉 NFT Minted Successfully!</h3>
        <p><strong>IPFS Hash:</strong> {{ mintState.ipfsHash }}</p>
        <p><strong>Transaction:</strong></p>
        <a :href="getEtherscanLink()" target="_blank" class="etherscan-link">
          View on Etherscan →
        </a>
        <p class="note">Your NFT will appear in your wallet shortly!</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, watch, onMounted } from 'vue';
import { getContract, getBalance } from '../utils/web3';
import { generatePersonalizedArt } from '../utils/artGenerator';
import { uploadToIPFS } from '../utils/ipfsUpload';
import type { MintState, GeneratedArt } from '../types';

interface Props {
  account: string | null;
}

const props = defineProps<Props>();

const mintState = reactive<MintState>({
  loading: false,
  step: 'preview',
  txHash: '',
  ipfsHash: '',
  hasMinted: false,
  needsFunds: false,
  previewArt: null
});

const checkMintStatus = async (): Promise<void> => {
  if (!props.account) return;
  
  try {
    const contract = getContract();
    const minted = await contract.hasMinted(props.account);
    mintState.hasMinted = minted;
  } catch (error) {
    console.error('Error checking mint status:', error);
  }
};

const checkBalance = async (): Promise<void> => {
  if (!props.account) return;
  
  try {
    const balance = await getBalance(props.account);
    if (parseFloat(balance) < 0.001) {
      mintState.needsFunds = true;
    } else {
      mintState.needsFunds = false;
    }
  } catch (error) {
    console.error('Error checking balance:', error);
  }
};

const generatePreview = (): void => {
  if (props.account) {
    const artData: GeneratedArt = generatePersonalizedArt(props.account);
    mintState.previewArt = artData;
  }
};

const mintNFT = async (): Promise<void> => {
  if (!mintState.previewArt) return;
  
  try {
    mintState.loading = true;
    mintState.step = 'uploading';
    
    console.log('Uploading to IPFS...');
    const hash = await uploadToIPFS(mintState.previewArt);
    mintState.ipfsHash = hash;
    
    mintState.step = 'minting';
    console.log('Minting NFT with IPFS hash:', hash);
    
    const contract = getContract();
    const tx = await contract.mintPersonalizedNFT(hash);
    mintState.txHash = tx.hash;
    
    console.log('Transaction sent:', tx.hash);
    await tx.wait();
    
    mintState.step = 'success';
    mintState.hasMinted = true;
    
  } catch (error: any) {
    console.error('Minting failed:', error);
    
    if (error.code === 'INSUFFICIENT_FUNDS') {
      mintState.needsFunds = true;
    } else if (error.reason) {
      alert(error.reason);
    } else if (error.message.includes('user rejected')) {
      alert('Transaction cancelled by user');
    } else {
      alert('Minting failed: ' + error.message);
    }
    
    mintState.step = 'preview';
  } finally {
    mintState.loading = false;
  }
};

const getFaucetLink = (): string => {
  const network = import.meta.env.VITE_NETWORK || 'sepolia';
  const faucets: Record<string, string> = {
    sepolia: 'https://sepoliafaucet.com/',
    goerli: 'https://goerlifaucet.com/',
    mumbai: 'https://faucet.polygon.technology/'
  };
  return faucets[network] || faucets.sepolia;
};

const getEtherscanLink = (): string => {
  return `https://sepolia.etherscan.io/tx/${mintState.txHash}`;
};

const formatAddress = (addr: string | null): string => {
  if (!addr) return '';
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
};

watch(() => props.account, (newAccount) => {
  if (newAccount) {
    checkMintStatus();
    generatePreview();
    checkBalance();
  }
});

onMounted(() => {
  if (props.account) {
    checkMintStatus();
    generatePreview();
    checkBalance();
  }
});
</script>

<style scoped>
/* Same styles as before */
.mint-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem;
}

.preview-container {
  display: flex;
  gap: 2rem;
  margin: 2rem 0;
  align-items: flex-start;
  flex-wrap: wrap;
}

.art-preview {
  flex: 1;
  min-width: 300px;
  border: 2px solid #ddd;
  border-radius: 10px;
  padding: 1rem;
  background-color: #f8f9fa;
}

.traits-container {
  flex: 1;
  min-width: 300px;
  text-align: left;
  background-color: #f8f9fa;
  padding: 1rem;
  border-radius: 10px;
}

.trait {
  margin: 0.5rem 0;
  padding: 0.5rem;
  background-color: white;
  border-radius: 5px;
}

.mint-btn {
  background: linear-gradient(45deg, #28a745, #20c997);
  color: white;
  border: none;
  padding: 1rem 2rem;
  font-size: 1.1rem;
  border-radius: 8px;
  cursor: pointer;
  transition: transform 0.2s;
}

.mint-btn:hover:not(:disabled) {
  transform: translateY(-2px);
}

.mint-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.loading-container {
  margin: 2rem 0;
  text-align: center;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #007bff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.success-container,
.already-minted {
  background: #d4edda;
  border: 1px solid #c3e6cb;
  padding: 2rem;
  border-radius: 10px;
  margin: 2rem 0;
  text-align: center;
}

.needs-funds {
  background: #fff3cd;
  border: 1px solid #ffeaa7;
  padding: 2rem;
  border-radius: 10px;
  text-align: center;
}

.etherscan-link {
  color: #007bff;
  text-decoration: none;
  font-weight: bold;
  font-size: 1.1rem;
}

.faucet-link {
  display: inline-block;
  background: #28a745;
  color: white;
  padding: 1rem 2rem;
  text-decoration: none;
  border-radius: 8px;
  margin: 1rem;
}

.button {
  background: #007bff;
  color: white;
  border: none;
  padding: 1rem 2rem;
  border-radius: 8px;
  cursor: pointer;
  margin: 1rem;
}

.note {
  font-size: 0.9rem;
  color: #6c757d;
  margin-top: 0.5rem;
}

@media (max-width: 768px) {
  .preview-container {
    flex-direction: column;
  }
  
  .art-preview,
  .traits-container {
    min-width: 100%;
  }
}
</style>
