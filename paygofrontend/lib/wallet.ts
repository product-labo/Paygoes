import { authService } from './auth';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export interface WalletBalance {
  balance: number;
  localBalance?: number;
  source: 'blockchain' | 'local';
  error?: string;
}

export interface Transaction {
  id: string;
  type: 'deposit' | 'withdraw' | 'transfer' | 'session_start' | 'session_end' | 'charge';
  amount: number;
  token: string;
  status: 'pending' | 'confirmed' | 'failed' | 'active' | 'completed';
  timestamp: string;
  blockchainTx?: string;
  sessionId?: string;
  serviceId?: string;
  toAddress?: string;
  fromAddress?: string;
}

export interface WalletInfo {
  address: string;
  zcashAddress?: string;
  paygoUID: string;
  hasWallet: boolean;
}

export interface DepositRequest {
  amount: number;
  token: 'ETH' | 'USDC' | 'USDT';
}

export interface WithdrawRequest {
  amount: number;
  token: string;
  toAddress: string;
}

export interface TransferRequest {
  amount: number;
  token: string;
  recipientId: string;
}

class WalletService {
  private getHeaders() {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    const token = authService.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return headers;
  }

  async getBalance(): Promise<WalletBalance> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/wallet/balance`, {
        method: 'GET',
        headers: this.getHeaders(),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch balance');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching balance:', error);
      throw error;
    }
  }

  async getWalletInfo(): Promise<WalletInfo> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/wallet/address`, {
        method: 'GET',
        headers: this.getHeaders(),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch wallet info');
      }

      const data = await response.json();
      return {
        address: data.address,
        paygoUID: data.address,
        hasWallet: !!data.address,
        zcashAddress: data.zcashAddress
      };
    } catch (error) {
      console.error('Error fetching wallet info:', error);
      throw error;
    }
  }

  async getTransactions(): Promise<Transaction[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/wallet/transactions`, {
        method: 'GET',
        headers: this.getHeaders(),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch transactions');
      }

      const data = await response.json();
      return data.transactions || [];
    } catch (error) {
      console.error('Error fetching transactions:', error);
      return [];
    }
  }

  async deposit(request: DepositRequest): Promise<any> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/wallet/deposit`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.msg || 'Deposit failed');
      }

      return await response.json();
    } catch (error) {
      console.error('Error depositing funds:', error);
      throw error;
    }
  }

  async withdraw(request: WithdrawRequest): Promise<any> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/wallet/withdraw`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.msg || 'Withdrawal failed');
      }

      return await response.json();
    } catch (error) {
      console.error('Error withdrawing funds:', error);
      throw error;
    }
  }

  async transfer(request: TransferRequest): Promise<any> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/wallet/transfer`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.msg || 'Transfer failed');
      }

      return await response.json();
    } catch (error) {
      console.error('Error transferring funds:', error);
      throw error;
    }
  }

  async getSupportedTokens(): Promise<string[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/wallet/supported-tokens`, {
        method: 'GET',
        headers: this.getHeaders(),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch supported tokens');
      }

      const data = await response.json();
      return data.supportedTokens || ['ETH', 'USDC', 'USDT'];
    } catch (error) {
      console.error('Error fetching supported tokens:', error);
      return ['ETH', 'USDC', 'USDT'];
    }
  }

  async getSpendingAnalytics(): Promise<any> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/wallet/analytics`, {
        method: 'GET',
        headers: this.getHeaders(),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch analytics');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching analytics:', error);
      return {
        totalSpending: 0,
        servicesUsed: 0,
        avgUsageTime: 0,
        todaySpend: 0,
        monthSpend: 0,
        serviceBreakdown: {},
        totalBalance: 0,
        chartData: {
          monthlySpending: [],
          topServices: [],
          usageOverTime: []
        }
      };
    }
  }

  async startSession(serviceId: string): Promise<any> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/wallet/charge-session`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({ serviceId, sessionId: crypto.randomUUID() }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.msg || 'Failed to start session');
      }

      return await response.json();
    } catch (error) {
      console.error('Error starting session:', error);
      throw error;
    }
  }

  async endSession(sessionId: string, reason?: string): Promise<any> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/wallet/end-session`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({ sessionId, reason }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.msg || 'Failed to end session');
      }

      return await response.json();
    } catch (error) {
      console.error('Error ending session:', error);
      throw error;
    }
  }

  // Zcash wallet methods
  async getZcashBalance(): Promise<any> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/wallet/zcash/balance`, {
        method: 'GET',
        headers: this.getHeaders(),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch Zcash balance');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching Zcash balance:', error);
      return { balance: 0, confirmed: 0, unconfirmed: 0 };
    }
  }

  async getZcashTransactions(): Promise<any[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/wallet/zcash/transactions`, {
        method: 'GET',
        headers: this.getHeaders(),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch Zcash transactions');
      }

      const data = await response.json();
      return data.transactions || [];
    } catch (error) {
      console.error('Error fetching Zcash transactions:', error);
      return [];
    }
  }

  async getZcashWallet(): Promise<any> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/wallet/zcash/wallet`, {
        method: 'GET',
        headers: this.getHeaders(),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch Zcash wallet');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching Zcash wallet:', error);
      return { hasWallet: false };
    }
  }

  async testZcashConnection(): Promise<any> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/wallet/zcash/test-connection`, {
        method: 'GET',
      });

      if (!response.ok) {
        throw new Error('Failed to test Zcash connection');
      }

      return await response.json();
    } catch (error) {
      console.error('Error testing Zcash connection:', error);
      return { connected: false, error: error.message };
    }
  }

  async validateZcashAddress(address: string): Promise<any> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/wallet/zcash/validate-address`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({ address }),
      });

      if (!response.ok) {
        throw new Error('Failed to validate Zcash address');
      }

      return await response.json();
    } catch (error) {
      console.error('Error validating Zcash address:', error);
      return { isValid: false, error: error.message };
    }
  }
}

// Export singleton instance
export const walletService = new WalletService();

// React hook for wallet operations
export const useWallet = () => {
  const getBalance = async () => {
    return await walletService.getBalance();
  };

  const getWalletInfo = async () => {
    return await walletService.getWalletInfo();
  };

  const getTransactions = async () => {
    return await walletService.getTransactions();
  };

  const deposit = async (request: DepositRequest) => {
    return await walletService.deposit(request);
  };

  const withdraw = async (request: WithdrawRequest) => {
    return await walletService.withdraw(request);
  };

  const transfer = async (request: TransferRequest) => {
    return await walletService.transfer(request);
  };

  const getSupportedTokens = async () => {
    return await walletService.getSupportedTokens();
  };

  const getSpendingAnalytics = async () => {
    return await walletService.getSpendingAnalytics();
  };

  const startSession = async (serviceId: string) => {
    return await walletService.startSession(serviceId);
  };

  const endSession = async (sessionId: string, reason?: string) => {
    return await walletService.endSession(sessionId, reason);
  };

  return {
    getBalance,
    getWalletInfo,
    getTransactions,
    deposit,
    withdraw,
    transfer,
    getSupportedTokens,
    getSpendingAnalytics,
    startSession,
    endSession,
    // Zcash methods
    getZcashBalance: walletService.getZcashBalance.bind(walletService),
    getZcashTransactions: walletService.getZcashTransactions.bind(walletService),
    getZcashWallet: walletService.getZcashWallet.bind(walletService),
    testZcashConnection: walletService.testZcashConnection.bind(walletService),
    validateZcashAddress: walletService.validateZcashAddress.bind(walletService),
  };
};