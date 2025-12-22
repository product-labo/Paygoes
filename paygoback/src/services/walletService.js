const crypto = require('crypto');
const zcashService = require('./zcashService');
const blockchainService = require('./blockchainService');
const User = require('../models/Users');
const Wallet = require('../models/wallet');

class WalletService {
  constructor() {
    this.supportedTokens = ['ZEC', 'WZEC', 'USDT', 'USDC', 'ETH', 'DAI'];
    this.tokenAddresses = {
      ETH: '0x0000000000000000000000000000000000000000',
      USDC: '0x036CbD53842c5426634e7929541eC2318f3dCF7e',
      USDT: '0x6B3c8397c4e5e7e0b8b8b8b8b8b8b8b8b8b8b8b8'
    };
  }

  generatePayGoUID(userId) {
    return zcashService.generatePayGoUID(userId);
  }

  async createWallet(userId, userPassword) {
    try {
      const paygoUID = this.generatePayGoUID(userId);
      const zcashWallet = await zcashService.generateShieldedAddress();
      const encryptedPrivateKey = zcashService.encryptPrivateKey(
        zcashWallet.privateKey, 
        userPassword || userId.toString()
      );
      const ethWallet = crypto.randomBytes(20);
      const ethAddress = `0x${ethWallet.toString('hex')}`;

      const wallet = await Wallet.create({
        userId,
        paygoUID,
        zcashAddress: zcashWallet.address,
        zcashEncryptedPrivateKey: JSON.stringify(encryptedPrivateKey),
        viewingKey: zcashWallet.viewingKey,
        zcashAccountIndex: zcashWallet.accountIndex,
        erc20Address: ethAddress,
        balance: 100, // Start with $100 for testing
        isSynced: false,
        lastSyncHeight: 0,
        transactions: []
      });

      return {
        paygoUID,
        zcashAddress: zcashWallet.address,
        ethAddress: ethAddress,
        balance: 100,
        supportedTokens: this.supportedTokens,
        walletId: wallet._id
      };
    } catch (error) {
      console.error('Error creating wallet:', error);
      throw new Error('Failed to create wallet');
    }
  }

  async getBalance(userAddress, paygoUID) {
    try {
      const wallet = await Wallet.findOne({ paygoUID });
      if (!wallet) {
        return {
          balances: { PAYG: 0 },
          totalUSD: '0.00',
          paygoUID,
          supportedTokens: this.supportedTokens
        };
      }

      return {
        balances: { PAYG: wallet.balance || 0 },
        totalUSD: (wallet.balance || 0).toFixed(2),
        paygoUID,
        supportedTokens: this.supportedTokens
      };
    } catch (error) {
      console.error('Error getting balance:', error);
      throw new Error('Failed to get balance');
    }
  }

  async processPayment(paygoUID, amount, serviceType, sessionId, userRole) {
    try {
      if (userRole !== 'user') {
        return {
          success: false,
          error: 'Access denied. Only normal users can be charged for sessions.',
          userRole
        };
      }

      const wallet = await Wallet.findOne({ paygoUID });
      if (!wallet) {
        throw new Error('Wallet not found');
      }

      if (wallet.balance < amount) {
        return {
          success: false,
          error: 'Insufficient balance',
          currentBalance: wallet.balance.toFixed(2),
          required: amount
        };
      }

      wallet.balance = Math.max(0, wallet.balance - amount);
      wallet.transactions.push({
        type: 'charge',
        amount: amount,
        token: 'PAYG',
        sessionId: sessionId,
        serviceType: serviceType,
        timestamp: new Date(),
        status: 'completed'
      });

      await wallet.save();
      
      const remainingBalance = wallet.balance;
      const isLowBalance = remainingBalance < 20;

      return {
        success: true,
        transactionId: wallet.transactions[wallet.transactions.length - 1]._id,
        remainingBalance: remainingBalance.toFixed(2),
        isLowBalance,
        sessionId,
        amount,
        serviceType,
        userRole
      };
    } catch (error) {
      console.error('Error processing payment:', error);
      throw new Error('Failed to process payment');
    }
  }

  getSupportedTokens() {
    return this.supportedTokens;
  }

  checkLowBalance(balance, threshold = 20) {
    return {
      isLow: balance <= threshold,
      percentage: threshold,
      remaining: balance
    };
  }

  calculateSessionCost(rate, duration, serviceType = 'streaming') {
    const baseCost = rate * duration;
    const multipliers = {
      streaming: 1.0,
      consultation: 1.2,
      saas: 0.8,
      data: 1.1
    };
    return baseCost * (multipliers[serviceType] || 1.0);
  }
}

module.exports = new WalletService();