import { authService } from './auth';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export interface StreamingSession {
  id: string;
  sessionId: string;
  vendorId: string;
  userId: string;
  serviceId: string;
  status: 'active' | 'completed' | 'cancelled';
  startTime: string;
  endTime?: string;
  totalUsageSeconds?: number;
  totalCost?: number;
  clientInfo: {
    device: string;
    ip: string;
  };
  qualityMetrics?: Array<{
    timestamp: string;
    bitrate: number;
    latency: number;
    frameDrops: number;
  }>;
  agoraChannel?: string;
  agoraAppId?: string;
  participants?: Array<{
    userId: string;
    uid: number;
    role: 'host' | 'audience';
    joinedAt: string;
  }>;
}

export interface AgoraConfig {
  appId: string;
  channelName: string;
  token: string;
  uid: number;
  role: 'host' | 'audience';
}

export interface StartSessionRequest {
  serviceId: string;
  device?: string;
}

export interface QualityMetrics {
  bitrate: number;
  latency: number;
  frameDrops: number;
}

class StreamingService {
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

  async startSession(request: StartSessionRequest): Promise<{ session: StreamingSession; agoraConfig?: AgoraConfig }> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/streams/start`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to start session');
      }

      return await response.json();
    } catch (error) {
      console.error('Error starting session:', error);
      throw error;
    }
  }

  async stopSession(sessionId: string): Promise<any> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/streams/${sessionId}/stop`, {
        method: 'PATCH',
        headers: this.getHeaders(),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to stop session');
      }

      return await response.json();
    } catch (error) {
      console.error('Error stopping session:', error);
      throw error;
    }
  }

  async addMetrics(sessionId: string, metrics: QualityMetrics): Promise<any> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/streams/${sessionId}/metrics`, {
        method: 'PATCH',
        headers: this.getHeaders(),
        body: JSON.stringify(metrics),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to add metrics');
      }

      return await response.json();
    } catch (error) {
      console.error('Error adding metrics:', error);
      throw error;
    }
  }

  async getUserSessions(): Promise<StreamingSession[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/streams/my-sessions`, {
        method: 'GET',
        headers: this.getHeaders(),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch user sessions');
      }

      const data = await response.json();
      return data.sessions || [];
    } catch (error) {
      console.error('Error fetching user sessions:', error);
      return [];
    }
  }

  async getActiveSessions(): Promise<StreamingSession[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/streams/active`, {
        method: 'GET',
        headers: this.getHeaders(),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch active sessions');
      }

      const data = await response.json();
      return data.sessions || [];
    } catch (error) {
      console.error('Error fetching active sessions:', error);
      return [];
    }
  }

  async getAgoraToken(sessionId: string): Promise<AgoraConfig> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/streams/${sessionId}/videosdk-token`, {
        method: 'GET',
        headers: this.getHeaders(),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to get Agora token');
      }

      const data = await response.json();
      return data.agoraConfig;
    } catch (error) {
      console.error('Error getting Agora token:', error);
      throw error;
    }
  }

  async refreshAgoraToken(sessionId: string): Promise<string> {
    try {
      const config = await this.getAgoraToken(sessionId);
      return config.token;
    } catch (error) {
      console.error('Error refreshing Agora token:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const streamingService = new StreamingService();

// React hook for streaming operations
export const useStreaming = () => {
  const startSession = async (request: StartSessionRequest) => {
    return await streamingService.startSession(request);
  };

  const stopSession = async (sessionId: string) => {
    return await streamingService.stopSession(sessionId);
  };

  const addMetrics = async (sessionId: string, metrics: QualityMetrics) => {
    return await streamingService.addMetrics(sessionId, metrics);
  };

  const getUserSessions = async () => {
    return await streamingService.getUserSessions();
  };

  const getActiveSessions = async () => {
    return await streamingService.getActiveSessions();
  };

  const getAgoraToken = async (sessionId: string) => {
    return await streamingService.getAgoraToken(sessionId);
  };

  const refreshAgoraToken = async (sessionId: string) => {
    return await streamingService.refreshAgoraToken(sessionId);
  };

  return {
    startSession,
    stopSession,
    addMetrics,
    getUserSessions,
    getActiveSessions,
    getAgoraToken,
    refreshAgoraToken,
  };
};