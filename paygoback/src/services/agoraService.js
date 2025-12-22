const { RtcTokenBuilder, RtcRole } = require('agora-access-token');
const crypto = require('crypto');

class AgoraService {
  constructor() {
    this.appId = process.env.AGORA_APP_ID || '16508d8f8518406287ee4e7f839fb0c3';
    this.appCertificate = process.env.AGORA_APP_CERTIFICATE || 'your-agora-certificate';
    this.tokenExpirationInSeconds = 3600; // 1 hour
  }

  /**
   * Generate RTC token for Agora streaming
   */
  generateRtcToken(channelName, uid, role = RtcRole.PUBLISHER) {
    try {
      const currentTimestamp = Math.floor(Date.now() / 1000);
      const privilegeExpiredTs = currentTimestamp + this.tokenExpirationInSeconds;

      const token = RtcTokenBuilder.buildTokenWithUid(
        this.appId,
        this.appCertificate,
        channelName,
        uid,
        role,
        privilegeExpiredTs
      );

      return {
        token,
        appId: this.appId,
        channelName,
        uid,
        expiresAt: privilegeExpiredTs
      };
    } catch (error) {
      console.error('Error generating RTC token:', error);
      throw new Error('Failed to generate RTC token');
    }
  }

  /**
   * Generate unique channel name for session
   */
  generateChannelName(sessionId) {
    return `paygo-session-${sessionId}`;
  }

  /**
   * Generate unique UID for participant
   */
  generateUid() {
    return Math.floor(Math.random() * 100000) + 1;
  }

  /**
   * Create streaming session with Agora credentials
   */
  async createStreamingSession(sessionId, userId, vendorId) {
    try {
      const channelName = this.generateChannelName(sessionId);
      const userUid = this.generateUid();
      const vendorUid = this.generateUid();

      // Generate tokens for both user and vendor
      const userToken = this.generateRtcToken(channelName, userUid, RtcRole.PUBLISHER);
      const vendorToken = this.generateRtcToken(channelName, vendorUid, RtcRole.PUBLISHER);

      return {
        channelName,
        appId: this.appId,
        user: {
          uid: userUid,
          token: userToken.token,
          role: 'host'
        },
        vendor: {
          uid: vendorUid,
          token: vendorToken.token,
          role: 'host'
        },
        expiresAt: userToken.expiresAt
      };
    } catch (error) {
      console.error('Error creating streaming session:', error);
      throw new Error('Failed to create streaming session');
    }
  }

  /**
   * Refresh token for existing session
   */
  async refreshToken(channelName, uid, role = RtcRole.PUBLISHER) {
    try {
      return this.generateRtcToken(channelName, uid, role);
    } catch (error) {
      console.error('Error refreshing token:', error);
      throw new Error('Failed to refresh token');
    }
  }

  /**
   * Join session as participant
   */
  async joinSession(channelName, participantType = 'audience') {
    try {
      const uid = this.generateUid();
      const role = participantType === 'host' ? RtcRole.PUBLISHER : RtcRole.SUBSCRIBER;
      
      const tokenData = this.generateRtcToken(channelName, uid, role);

      return {
        ...tokenData,
        participantType,
        role: role === RtcRole.PUBLISHER ? 'publisher' : 'subscriber'
      };
    } catch (error) {
      console.error('Error joining session:', error);
      throw new Error('Failed to join session');
    }
  }

  /**
   * Validate channel name format
   */
  isValidChannelName(channelName) {
    // Channel name should be alphanumeric and can contain underscores and hyphens
    const channelRegex = /^[a-zA-Z0-9_-]+$/;
    return channelRegex.test(channelName) && channelName.length <= 64;
  }

  /**
   * Get session statistics (mock implementation)
   */
  async getSessionStats(channelName) {
    try {
      // In production, this would query Agora's REST API for real statistics
      return {
        channelName,
        participantCount: Math.floor(Math.random() * 10) + 1,
        duration: Math.floor(Math.random() * 3600), // seconds
        quality: {
          video: {
            resolution: '1280x720',
            frameRate: 30,
            bitrate: 1000
          },
          audio: {
            sampleRate: 48000,
            bitrate: 128
          }
        },
        networkQuality: 'excellent'
      };
    } catch (error) {
      console.error('Error getting session stats:', error);
      throw new Error('Failed to get session statistics');
    }
  }
}

module.exports = new AgoraService();