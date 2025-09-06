<template>
  <div class="wallet-connect">
    <div v-if="!walletState.connected" class="connect-section">
      <h2>Connect Your Wallet</h2>
      <p>Connect MetaMask to generate your personalized NFT</p>
      <button @click="handleConnect" :disabled="connecting" class="connect-btn">
        {{ connecting ? 'Connecting...' : '🦊 Connect MetaMask' }}
      </button>
    </div>
    
    <div v-else class="connected-section">
      <div class="account-info">
        <p><strong>Connected:</strong> {{ formatAddress(walletState.account) }}</p>
        <p><strong>Network:</strong> Sepolia Testnet</p>
        <p><strong>Balance:</strong> {{ walletState.balance }} ETH</p>
      </div>
      <button @click="disconnect" class="disconnect-btn">Disconnect</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { connectWallet, getAccount, getBalance, getChainId } from '../utils/web3';
import type { WalletState } from '../types';

// Define emits
const emit = defineEmits<{
  'account-changed': [account: string | null]
}>();

// Reactive state
const connecting = ref<boolean>(false);
const walletState = reactive<WalletState>({
  connected: false,
  account: null,
  balance: '0',
  chainId: null
});

const checkConnection = async (): Promise<void> => {
  try {
    const account = await getAccount();
    if (account) {
      walletState.account = account;
      walletState.connected = true;
      await updateBalance();
      await updateChainId();
      emit('account-changed', account);
    }
  } catch (error) {
    console.error('Error checking connection:', error);
  }
};

const updateBalance = async (): Promise<void> => {
  if (walletState.account) {
    try {
      const balance = await getBalance(walletState.account);
      walletState.balance = parseFloat(balance).toFixed(4);
    } catch (error) {
      console.error('Error getting balance:', error);
    }
  }
};

const updateChainId = async (): Promise<void> => {
  try {
    const chainId = await getChainId();
    walletState.chainId = chainId;
  } catch (error) {
    console.error('Error getting chain ID:', error);
  }
};

const handleConnect = async (): Promise<void> => {
  connecting.value = true;
  try {
    const success = await connectWallet();
    if (success) {
      await checkConnection();
    }
  } catch (error) {
    console.error('Connection failed:', error);
  } finally {
    connecting.value = false;
  }
};

const disconnect = (): void => {
  walletState.connected = false;
  walletState.account = null;
  walletState.balance = '0';
  walletState.chainId = null;
  emit('account-changed', null);
};

const formatAddress = (addr: string | null): string => {
  if (!addr) return '';
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
};

onMounted(() => {
  checkConnection();
  
  // Listen for account changes
  if (typeof window.ethereum !== 'undefined') {
    window.ethereum.on('accountsChanged', (accounts: string[]) => {
      if (accounts.length === 0) {
        disconnect();
      } else {
        walletState.account = accounts[0];
        walletState.connected = true;
        updateBalance();
        emit('account-changed', accounts[0]);
      }
    });

    window.ethereum.on('chainChanged', () => {
      window.location.reload();
    });
  }
});
</script>

<style scoped>
.wallet-connect {
  text-align: center;
  padding: 2rem;
}

.connect-btn {
  background: linear-gradient(45deg, #007bff, #0056b3);
  color: white;
  border: none;
  padding: 1rem 2rem;
  font-size: 1.1rem;
  border-radius: 8px;
  cursor: pointer;
  transition: transform 0.2s;
}

.connect-btn:hover {
  transform: translateY(-2px);
}

.connect-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.connected-section {
  background: #f8f9fa;
  border-radius: 10px;
  padding: 1.5rem;
}

.account-info {
  margin-bottom: 1rem;
}

.account-info p {
  margin: 0.5rem 0;
}

.disconnect-btn {
  background: #dc3545;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 5px;
  cursor: pointer;
}
</style>
