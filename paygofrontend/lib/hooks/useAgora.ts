"use client"

import { useState, useEffect, useCallback, useRef } from 'react'
import AgoraRTC, { 
  IAgoraRTCClient, 
  ICameraVideoTrack, 
  IMicrophoneAudioTrack,
  IAgoraRTCRemoteUser,
  ClientRole,
  UID
} from 'agora-rtc-sdk-ng'
import { streamingService } from '../streaming'

// Enable dual stream mode for better performance
AgoraRTC.enableLogUpload()

export interface AgoraConfig {
  appId: string
  channelName: string
  token: string
  uid: number
  role: 'host' | 'audience'
}

export interface UseAgoraOptions {
  onUserJoined?: (user: IAgoraRTCRemoteUser) => void
  onUserLeft?: (user: IAgoraRTCRemoteUser) => void
  onConnectionStateChanged?: (state: string) => void
  onError?: (error: any) => void
}

export interface AgoraState {
  isConnected: boolean
  isPublishing: boolean
  localVideoTrack: ICameraVideoTrack | null
  localAudioTrack: IMicrophoneAudioTrack | null
  remoteUsers: IAgoraRTCRemoteUser[]
  connectionState: string
  role: ClientRole
}

export function useAgora(options: UseAgoraOptions = {}) {
  const [state, setState] = useState<AgoraState>({
    isConnected: false,
    isPublishing: false,
    localVideoTrack: null,
    localAudioTrack: null,
    remoteUsers: [],
    connectionState: 'DISCONNECTED',
    role: 'audience'
  })

  const clientRef = useRef<IAgoraRTCClient | null>(null)
  const configRef = useRef<AgoraConfig | null>(null)

  // Initialize Agora client
  const initializeClient = useCallback(() => {
    if (clientRef.current) return clientRef.current

    const client = AgoraRTC.createClient({ 
      mode: 'live', 
      codec: 'vp8' 
    })

    // Set up event listeners
    client.on('user-published', async (user, mediaType) => {
      try {
        await client.subscribe(user, mediaType)
        
        setState(prev => ({
          ...prev,
          remoteUsers: prev.remoteUsers.some(u => u.uid === user.uid) 
            ? prev.remoteUsers.map(u => u.uid === user.uid ? user : u)
            : [...prev.remoteUsers, user]
        }))

        options.onUserJoined?.(user)
      } catch (error) {
        console.error('Failed to subscribe to user:', error)
        options.onError?.(error)
      }
    })

    client.on('user-unpublished', (user, mediaType) => {
      setState(prev => ({
        ...prev,
        remoteUsers: prev.remoteUsers.filter(u => u.uid !== user.uid)
      }))
      
      options.onUserLeft?.(user)
    })

    client.on('user-left', (user) => {
      setState(prev => ({
        ...prev,
        remoteUsers: prev.remoteUsers.filter(u => u.uid !== user.uid)
      }))
      
      options.onUserLeft?.(user)
    })

    client.on('connection-state-change', (curState, revState) => {
      setState(prev => ({
        ...prev,
        connectionState: curState,
        isConnected: curState === 'CONNECTED'
          return [...prev, {
            uid: user.uid,
            videoTrack: mediaType === 'video' ? user.videoTrack : undefined,
            audioTrack: mediaType === 'audio' ? user.audioTrack : undefined
          }];
        }
      });
    };

    const handleUserUnpublished = (user: any, mediaType: 'video' | 'audio') => {
      setRemoteUsers(prev =>
        prev.map(u =>
          u.uid === user.uid
            ? {
                ...u,
                videoTrack: mediaType === 'video' ? undefined : u.videoTrack,
                audioTrack: mediaType === 'audio' ? undefined : u.audioTrack
              }
            : u
        )
      );
    };

    const handleUserJoined = (user: any) => {
      setRemoteUsers(prev => [...prev, { uid: user.uid }]);
    };

    const handleUserLeft = (user: any) => {
      setRemoteUsers(prev => prev.filter(u => u.uid !== user.uid));
    };

    client.on('user-published', handleUserPublished);
    client.on('user-unpublished', handleUserUnpublished);
    client.on('user-joined', handleUserJoined);
    client.on('user-left', handleUserLeft);

    return () => {
      client.off('user-published', handleUserPublished);
      client.off('user-unpublished', handleUserUnpublished);
      client.off('user-joined', handleUserJoined);
      client.off('user-left', handleUserLeft);
    };
  }, [client]);

  // Join channel
  const joinChannel = async () => {
    if (!client || !config) return;

    try {
      // Create local tracks
      const [microphoneTrack, cameraTrack] = await AgoraRTC.createMicrophoneAndCameraTracks(
        { microphoneId: selectedMicrophone },
        { cameraId: selectedCamera }
      );

      setLocalAudioTrack(microphoneTrack);
      setLocalVideoTrack(cameraTrack);

      // Join channel
      await client.join(config.appId, config.channel, config.token, config.uid);

      // Publish tracks
      await client.publish([microphoneTrack, cameraTrack]);

      setIsConnected(true);
    } catch (error) {
      console.error('Error joining channel:', error);
      throw error;
    }
  };

  // Leave channel
  const leaveChannel = async () => {
    if (!client) return;

    try {
      // Stop and close local tracks
      if (localAudioTrack) {
        localAudioTrack.stop();
        localAudioTrack.close();
        setLocalAudioTrack(null);
      }
      if (localVideoTrack) {
        localVideoTrack.stop();
        localVideoTrack.close();
        setLocalVideoTrack(null);
      }

      // Leave channel
      await client.leave();
      setIsConnected(false);
      setRemoteUsers([]);
    } catch (error) {
      console.error('Error leaving channel:', error);
    }
  };

  // Toggle video
  const toggleVideo = async () => {
    if (!localVideoTrack) return;

    try {
      if (isVideoEnabled) {
        await client.unpublish(localVideoTrack);
        localVideoTrack.stop();
      } else {
        await client.publish(localVideoTrack);
      }
      setIsVideoEnabled(!isVideoEnabled);
    } catch (error) {
      console.error('Error toggling video:', error);
    }
  };

  // Toggle audio
  const toggleAudio = async () => {
    if (!localAudioTrack) return;

    try {
      if (isAudioEnabled) {
        await client.unpublish(localAudioTrack);
        localAudioTrack.stop();
      } else {
        await client.publish(localAudioTrack);
      }
      setIsAudioEnabled(!isAudioEnabled);
    } catch (error) {
      console.error('Error toggling audio:', error);
    }
  };

  // Set volume
  const setAudioVolume = (newVolume: number) => {
    setVolume(newVolume);
    if (localAudioTrack) {
      localAudioTrack.setVolume(newVolume);
    }
    // Set volume for remote users
    remoteUsers.forEach(user => {
      if (user.audioTrack) {
        user.audioTrack.setVolume(newVolume);
      }
    });
  };

  // Switch camera
  const switchCamera = async (deviceId: string) => {
    if (!localVideoTrack) return;

    try {
      await localVideoTrack.setDevice(deviceId);
      setSelectedCamera(deviceId);
    } catch (error) {
      console.error('Error switching camera:', error);
    }
  };

  // Switch microphone
  const switchMicrophone = async (deviceId: string) => {
    if (!localAudioTrack) return;

    try {
      await localAudioTrack.setDevice(deviceId);
      setSelectedMicrophone(deviceId);
    } catch (error) {
      console.error('Error switching microphone:', error);
    }
  };

  return {
    // State
    client,
    localVideoTrack,
    localAudioTrack,
    remoteUsers,
    isConnected,
    isVideoEnabled,
    isAudioEnabled,
    volume,
    cameras,
    microphones,
    speakers,
    selectedCamera,
    selectedMicrophone,

    // Actions
    joinChannel,
    leaveChannel,
    toggleVideo,
    toggleAudio,
    setAudioVolume,
    switchCamera,
    switchMicrophone
  };
};
