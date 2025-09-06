<template>
  <div id="app">
    <header class="app-header">
      <h1>🎨 Personalized NFT Collection</h1>
      <p class="subtitle">Free algorithmically generated digital art</p>
    </header>
    
    <main class="app-main">
      <WalletConnect @account-changed="handleAccountChange" />
      <MintNFT v-if="account" :account="account" />
    </main>
    
    <footer class="app-footer">
      <p>Powered by Ethereum • Built with Vue.js + TypeScript & Hardhat</p>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import WalletConnect from './components/WalletConnect.vue';
import MintNFT from './components/MintNFT.vue';

const account = ref<string | null>(null);

const handleAccountChange = (newAccount: string | null): void => {
  account.value = newAccount;
};
</script>

<style>
#app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #333;
}

.app-header {
  text-align: center;
  padding: 3rem 2rem 2rem;
  color: white;
}

.app-header h1 {
  font-size: 3rem;
  margin-bottom: 0.5rem;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
}

.subtitle {
  font-size: 1.2rem;
  opacity: 0.9;
}

.app-main {
  flex: 1;
  background: white;
  margin: 2rem;
  border-radius: 20px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.app-footer {
  text-align: center;
  padding: 1rem;
  color: white;
  opacity: 0.8;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}
</style>
