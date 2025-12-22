#!/usr/bin/env node

/**
 * Test script for Zcash NOWNodes integration
 * This script tests the connection to Zcash network via NOWNodes API
 */

require('dotenv').config();
const zcashService = require('./src/services/zcashService');

async function testZcashIntegration() {
  console.log('🧪 Testing Zcash NOWNodes Integration');
  console.log('=====================================');
  
  // Test 1: Connection Test
  console.log('\n1. Testing connection to Zcash network...');
  try {
    const isConnected = await zcashService.testConnection();
    if (isConnected) {
      console.log('✅ Connection successful!');
    } else {
      console.log('❌ Connection failed');
      return;
    }
  } catch (error) {
    console.log('❌ Connection error:', error.message);
    return;
  }

  // Test 2: Network Info
  console.log('\n2. Getting network information...');
  try {
    const networkInfo = await zcashService.getNetworkInfo();
    console.log('✅ Network Info:');
    console.log(`   - Version: ${networkInfo.version}`);
    console.log(`   - Subversion: ${networkInfo.subversion}`);
    console.log(`   - Protocol Version: ${networkInfo.protocolversion}`);
    console.log(`   - Connections: ${networkInfo.connections}`);
  } catch (error) {
    console.log('❌ Network info error:', error.message);
  }

  // Test 3: Blockchain Info
  console.log('\n3. Getting blockchain information...');
  try {
    const blockchainInfo = await zcashService.getBlockchainInfo();
    console.log('✅ Blockchain Info:');
    console.log(`   - Chain: ${blockchainInfo.chain}`);
    console.log(`   - Blocks: ${blockchainInfo.blocks}`);
    console.log(`   - Headers: ${blockchainInfo.headers}`);
    console.log(`   - Best Block Hash: ${blockchainInfo.bestblockhash}`);
    console.log(`   - Difficulty: ${blockchainInfo.difficulty}`);
  } catch (error) {
    console.log('❌ Blockchain info error:', error.message);
  }

  // Test 4: Address Validation
  console.log('\n4. Testing address validation...');
  const testAddresses = [
    't1YWnKzPqtdmwyG8VkqhkhsQMWhqzQoQraV', // Example transparent address
    'zs1z7rejlpsa98s2rrrfkwmaxu53e4ue0ulcrw0h4x5g8jl04tak0d3mm47vdtahatqrlkngh9sly', // Example shielded address
    'invalid-address'
  ];

  for (const address of testAddresses) {
    try {
      const isValid = await zcashService.isValidAddress(address);
      console.log(`   - ${address.substring(0, 20)}...: ${isValid ? '✅ Valid' : '❌ Invalid'}`);
    } catch (error) {
      console.log(`   - ${address.substring(0, 20)}...: ❌ Error - ${error.message}`);
    }
  }

  // Test 5: Balance Check (for a known address)
  console.log('\n5. Testing balance check...');
  const testAddress = 't1YWnKzPqtdmwyG8VkqhkhsQMWhqzQoQraV'; // Example address
  try {
    const balance = await zcashService.getBalance(testAddress);
    console.log('✅ Balance check successful:');
    console.log(`   - Confirmed: ${balance.confirmed} ZEC`);
    console.log(`   - Unconfirmed: ${balance.unconfirmed} ZEC`);
    console.log(`   - Total: ${balance.total} ZEC`);
  } catch (error) {
    console.log('❌ Balance check error:', error.message);
  }

  // Test 6: Transaction History
  console.log('\n6. Testing transaction history...');
  try {
    const transactions = await zcashService.getTransactionHistory(testAddress, 5);
    console.log(`✅ Transaction history retrieved: ${transactions.length} transactions`);
    if (transactions.length > 0) {
      console.log('   Recent transactions:');
      transactions.slice(0, 3).forEach((tx, index) => {
        console.log(`   ${index + 1}. ${tx.txid.substring(0, 16)}... (${tx.confirmations} confirmations)`);
      });
    }
  } catch (error) {
    console.log('❌ Transaction history error:', error.message);
  }

  console.log('\n🎉 Zcash integration test completed!');
  console.log('\nConfiguration used:');
  console.log(`- API URL: ${process.env.ZCASH_API_URL}`);
  console.log(`- API Key: ${process.env.ZCASH_API_KEY ? '***' + process.env.ZCASH_API_KEY.slice(-4) : 'Not set'}`);
}

// Run the test
testZcashIntegration().catch(error => {
  console.error('Test failed:', error);
  process.exit(1);
});