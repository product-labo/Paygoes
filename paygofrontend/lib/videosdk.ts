import { streamingService } from './streaming';

// VideoSDK configuration and utilities
export const VIDEOSDK_TOKEN = process.env.NEXT_PUBLIC_VIDEOSDK_TOKEN || "your-videosdk-token-here";

// API call to create stream/room
export const createStream = async (token: string) => {
  const res = await fetch(`https://api.videosdk.live/v2/rooms`, {
    method: "POST",
    headers: {
      authorization: `${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({}),
  });

  if (!res.ok) {
    throw new Error(`Failed to create stream: ${res.status}`);
  }

  const { roomId: streamId } = await res.json();
  return streamId;
};

// Generate VideoSDK auth token from backend using streaming service
export const generateVideoSDKToken = async (sessionId: string) => {
  try {
    const agoraConfig = await streamingService.getAgoraToken(sessionId);
    return agoraConfig.token;
  } catch (error) {
    console.error('Failed to get VideoSDK token:', error);
    throw error;
  }
};

// Get Agora configuration for a session
export const getAgoraConfig = async (sessionId: string) => {
  try {
    return await streamingService.getAgoraToken(sessionId);
  } catch (error) {
    console.error('Failed to get Agora config:', error);
    throw error;
  }
};

// Refresh token when it expires
export const refreshVideoSDKToken = async (sessionId: string) => {
  try {
    return await streamingService.refreshAgoraToken(sessionId);
  } catch (error) {
    console.error('Failed to refresh VideoSDK token:', error);
    throw error;
  }
};