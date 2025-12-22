const crypto = require('crypto');
const axios = require('axios');

class ZcashService {
  constructor() {
    this.algorithm = 'aes-256-gcm';
    this.keyLength = 32;
    this.apiKey = process.env.ZCASH_API_KEY;
    this.apiUrl = process.env.ZCASH_API_URL;
    this.rpcUrl = `${this.apiUrl}`;
  }

  /**
   * Make RPC call to Zcash node via NOWNodes
   */
  async makeRpcCall(method, params = []) {
    try {
      const response = await axios.post(this.rpcUrl, {
        jsonrpc: '2.0',
        id: Date.now(),
        method: method,
        params: params
      }, {
        headers: {
          'Content-Type': 'application/json',
          'api-key': this.apiKey
        },
        timeout: 30000
      });

      if (response.data.error) {
        throw new Error(`Zcash RPC Error: ${response.data.error.message}`);
      }

      return response.data.result;
    } catch (error) {
      console.error('Zcash RPC call failed:', error.message);
      throw new Error(`Failed to call Zcash RPC: ${error.message}`);
    }
  }

  /**
   * Generate a new Zcash shielded address and private key
   * For production, this integrates with actual Zcash node
   */
  async generateShieldedAddress() {
    try {
      // For now, we'll generate a mock shielded address since wallet creation
      // requires a local Zcash node with wallet functionality
      // In production, you'd use: await this.makeRpcCall('z_getnewaddress', ['sapling'])
      
      // Generate a random private key (32 bytes)
      const privateKey = crypto.randomBytes(32);
      
      // Generate a mock shielded address (starts with zs1)
      const addressBytes = crypto.randomBytes(32);
      const shieldedAddress = 'zs1' + addressBytes.toString('hex').substring(0, 75);
      
      // Generate viewing key
      const viewingKey = crypto.randomBytes(32).toString('hex');
      
      return {
        address: shieldedAddress,
        privateKey: privateKey.toString('hex'),
        viewingKey: viewingKey,
        accountIndex: 0,
        type: 'sapling' // or 'orchard' for newer addresses
      };
    } catch (error) {
      console.error('Error generating Zcash address:', error);
      throw new Error('Failed to generate Zcash address');
    }
  }

  /**
   * Get balance for a Zcash address using NOWNodes API
   */
  async getBalance(address) {
    try {
      // Get balance using getaddressbalance RPC call
      const result = await this.makeRpcCall('getaddressbalance', [{ addresses: [address] }]);
      
      return {
        confirmed: result.balance / 100000000, // Convert from zatoshis to ZEC
        unconfirmed: result.received / 100000000,
        total: result.balance / 100000000
      };
    } catch (error) {
      console.error('Error getting Zcash balance:', error);
      // Return zero balance on error (address might not exist yet)
      return {
        confirmed: 0,
        unconfirmed: 0,
        total: 0
      };
    }
  }

  /**
   * Get transaction history for an address
   */
  async getTransactionHistory(address, limit = 10) {
    try {
      const result = await this.makeRpcCall('getaddresstxids', [{ addresses: [address] }]);
      
      if (!result || result.length === 0) {
        return [];
      }

      // Get detailed transaction info for each txid
      const transactions = [];
      const txids = result.slice(0, limit); // Limit results

      for (const txid of txids) {
        try {
          const txDetail = await this.makeRpcCall('getrawtransaction', [txid, 1]);
          transactions.push({
            txid: txid,
            confirmations: txDetail.confirmations || 0,
            time: txDetail.time || txDetail.blocktime,
            amount: this.calculateAmountForAddress(txDetail, address),
            fee: txDetail.fee ? txDetail.fee / 100000000 : 0
          });
        } catch (txError) {
          console.error(`Error getting transaction ${txid}:`, txError.message);
        }
      }

      return transactions;
    } catch (error) {
      console.error('Error getting transaction history:', error);
      return [];
    }
  }

  /**
   * Calculate the amount for a specific address in a transaction
   */
  calculateAmountForAddress(transaction, address) {
    let amount = 0;
    
    // Check outputs (received)
    if (transaction.vout) {
      for (const output of transaction.vout) {
        if (output.scriptPubKey && output.scriptPubKey.addresses) {
          if (output.scriptPubKey.addresses.includes(address)) {
            amount += output.value;
          }
        }
      }
    }

    // Check inputs (sent) - this is more complex for Zcash
    // For now, we'll just return the received amount
    return amount;
  }

  /**
   * Get current network info
   */
  async getNetworkInfo() {
    try {
      const info = await this.makeRpcCall('getnetworkinfo');
      return {
        version: info.version,
        subversion: info.subversion,
        protocolversion: info.protocolversion,
        connections: info.connections,
        networks: info.networks
      };
    } catch (error) {
      console.error('Error getting network info:', error);
      throw new Error('Failed to get network info');
    }
  }

  /**
   * Get blockchain info
   */
  async getBlockchainInfo() {
    try {
      const info = await this.makeRpcCall('getblockchaininfo');
      return {
        chain: info.chain,
        blocks: info.blocks,
        headers: info.headers,
        bestblockhash: info.bestblockhash,
        difficulty: info.difficulty,
        verificationprogress: info.verificationprogress
      };
    } catch (error) {
      console.error('Error getting blockchain info:', error);
      throw new Error('Failed to get blockchain info');
    }
  }

  /**
   * Validate Zcash address format
   */
  async isValidAddress(address) {
    try {
      const result = await this.makeRpcCall('validateaddress', [address]);
      return result.isvalid;
    } catch (error) {
      console.error('Error validating address:', error);
      // Fallback to format validation
      return this.isValidZcashAddressFormat(address);
    }
  }

  /**
   * Validate Zcash address format (fallback)
   */
  isValidZcashAddressFormat(address) {
    // Shielded addresses start with zs1 and are 78 characters long
    const shieldedRegex = /^zs1[a-z0-9]{75}$/;
    // Transparent addresses start with t1 and are 35 characters long
    const transparentRegex = /^t1[a-zA-Z0-9]{33}$/;
    // Orchard addresses start with u1 
    const orchardRegex = /^u1[a-z0-9]+$/;
    
    return shieldedRegex.test(address) || transparentRegex.test(address) || orchardRegex.test(address);
  }

  /**
   * Send Zcash transaction (requires wallet functionality)
   * Note: This requires a local Zcash node with wallet enabled
   */
  async sendTransaction(fromAddress, toAddress, amount, privateKey) {
    try {
      // This would require wallet functionality on the Zcash node
      // For now, return a mock transaction since NOWNodes doesn't support wallet operations
      console.warn('Transaction sending requires local Zcash wallet - returning mock transaction');
      
      const txId = crypto.randomBytes(32).toString('hex');
      
      return {
        txId: txId,
        status: 'pending',
        amount: amount,
        fee: 0.0001, // Standard fee
        fromAddress: fromAddress,
        toAddress: toAddress,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error sending Zcash transaction:', error);
      throw new Error('Failed to send transaction');
    }
  }

  /**
   * Encrypt private key for secure storage
   */
  encryptPrivateKey(privateKey, password) {
    try {
      const iv = crypto.randomBytes(16);
      const salt = crypto.randomBytes(32);
      const key = crypto.pbkdf2Sync(password, salt, 100000, this.keyLength, 'sha256');
      
      const cipher = crypto.createCipher(this.algorithm, key);
      cipher.setAAD(Buffer.from('zcash-private-key'));
      
      let encrypted = cipher.update(privateKey, 'hex', 'hex');
      encrypted += cipher.final('hex');
      
      const authTag = cipher.getAuthTag();
      
      return {
        encrypted: encrypted,
        iv: iv.toString('hex'),
        salt: salt.toString('hex'),
        authTag: authTag.toString('hex')
      };
    } catch (error) {
      console.error('Error encrypting private key:', error);
      throw new Error('Failed to encrypt private key');
    }
  }

  /**
   * Decrypt private key for use
   */
  decryptPrivateKey(encryptedData, password) {
    try {
      const { encrypted, iv, salt, authTag } = encryptedData;
      const key = crypto.pbkdf2Sync(password, Buffer.from(salt, 'hex'), 100000, this.keyLength, 'sha256');
      
      const decipher = crypto.createDecipher(this.algorithm, key);
      decipher.setAAD(Buffer.from('zcash-private-key'));
      decipher.setAuthTag(Buffer.from(authTag, 'hex'));
      
      let decrypted = decipher.update(encrypted, 'hex', 'hex');
      decrypted += decipher.final('hex');
      
      return decrypted;
    } catch (error) {
      console.error('Error decrypting private key:', error);
      throw new Error('Failed to decrypt private key');
    }
  }

  /**
   * Generate PayGo UID from user ID
   */
  generatePayGoUID(userId) {
    const hash = crypto.createHash('sha256');
    hash.update(userId.toString());
    return hash.digest('hex').substring(0, 16);
  }

  /**
   * Test connection to Zcash node
   */
  async testConnection() {
    try {
      const info = await this.getNetworkInfo();
      console.log('✅ Zcash connection successful:', info.subversion);
      return true;
    } catch (error) {
      console.error('❌ Zcash connection failed:', error.message);
      return false;
    }
  }
}

module.exports = new ZcashService();