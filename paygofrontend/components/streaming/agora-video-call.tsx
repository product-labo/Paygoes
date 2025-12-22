"use client"

import { useState, useEffect, useRef } from 'react'
import AgoraRTC, { 
  IAgoraRTCClient, 
  ICameraVideoTrack, 
  IMicrophoneAudioTrack,
  IRemoteVideoTrack,
  IRemoteAudioTrack,
  UID
} from 'agora-rtc-sdk-ng'
import { Button } from '@/components/ui/button'
import { 
  Mic, 
  MicOff, 
  Video, 
  VideoOff, 
  Phone, 
  PhoneOff,
  Users,
  Settings,
  Volume2,
  VolumeX
} from 'lucide-react'
import { useStreaming } from '@/lib/streaming'
import { useAuth } from '@/lib/auth'

interface AgoraVideoCallProps {
  sessionId: string
  serviceId: string
  onSessionEnd?: () => void
  onError?: (error: string) => void
}

interface RemoteUser {
  uid: UID
  videoTrack?: IRemoteVideoTrack
  audioTrack?: IRemoteAudioTrack
}

export function AgoraVideoCall({ 
  sessionId, 
  serviceId, 
  onSessionEnd, 
  onError 
}: AgoraVideoCallProps) {
  // State management
  const [isJoined, setIsJoined] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [localVideoTrack, setLocalVideoTrack] = useState<ICameraVideoTrack | null>(null)
  const [localAudioTrack, setLocalAudioTrack] = useState<IMicrophoneAudioTrack | null>(null)
  const [remoteUsers, setRemoteUsers] = useState<RemoteUser[]>([])
  const [isVideoEnabled, setIsVideoEnabled] = useState(true)
  const [isAudioEnabled, setIsAudioEnabled] = useState(true)
  const [connectionState, setConnectionState] = useState<string>('DISCONNECTED')
  const [networkQuality, setNetworkQuality] = useState<{ uplink: number, downlink: number }>({ uplink: 0, downlink: 0 })

  // Refs
  const clientRef = useRef<IAgoraRTCClient | null>(null)
  const localVideoRef = useRef<HTMLDivElement>(null)

  // Hooks
  const { getAgoraToken, addMetrics } = useStreaming()
  const { user } = useAuth()

  // Initialize Agora client
  useEffect(() => {
    const client = AgoraRTC.createClient({ 
      mode: 'rtc', 
      codec: 'vp8' 
    })
    clientRef.current = client

    // Set up event listeners
    client.on('user-published', handleUserPublished)
    client.on('user-unpublished', handleUserUnpublished)
    client.on('user-joined', handleUserJoined)
    client.on('user-left', handleUserLeft)
    client.on('connection-state-change', handleConnectionStateChange)
    client.on('network-quality', handleNetworkQuality)

    return () => {
      cleanup()
    }
  }, [])

  // Event handlers
  const handleUserPublished = async (user: any, mediaType: 'video' | 'audio') => {
    await clientRef.current?.subscribe(user, mediaType)
    
    setRemoteUsers(prev => {
      const existingUser = prev.find(u => u.uid === user.uid)
      if (existingUser) {
        return prev.map(u => 
          u.uid === user.uid 
            ? { 
                ...u, 
                [mediaType === 'video' ? 'videoTrack' : 'audioTrack']: user[mediaType === 'video' ? 'videoTrack' : 'audioTrack']
              }
            : u
        )
      } else {
        return [...prev, {
          uid: user.uid,
          [mediaType === 'video' ? 'videoTrack' : 'audioTrack']: user[mediaType === 'video' ? 'videoTrack' : 'audioTrack']
        }]
      }
    })

    // Play the track
    if (mediaType === 'video') {
      user.videoTrack?.play(`remote-video-${user.uid}`)
    } else {
      user.audioTrack?.play()
    }
  }

  const handleUserUnpublished = (user: any, mediaType: 'video' | 'audio') => {
    setRemoteUsers(prev => 
      prev.map(u => 
        u.uid === user.uid 
          ? { 
              ...u, 
              [mediaType === 'video' ? 'videoTrack' : 'audioTrack']: undefined
            }
          : u
      )
    )
  }

  const handleUserJoined = (user: any) => {
    console.log('User joined:', user.uid)
  }

  const handleUserLeft = (user: any) => {
    setRemoteUsers(prev => prev.filter(u => u.uid !== user.uid))
  }

  const handleConnectionStateChange = (curState: string, revState: string) => {
    setConnectionState(curState)
    console.log('Connection state changed:', curState)
  }

  const handleNetworkQuality = (stats: any) => {
    setNetworkQuality({
      uplink: stats.uplinkNetworkQuality,
      downlink: stats.downlinkNetworkQuality
    })

    // Send metrics to backend
    addMetrics(sessionId, {
      bitrate: stats.uplinkNetworkQuality,
      latency: stats.rtt || 0,
      frameDrops: stats.packetLossRate || 0
    }).catch(console.error)
  }

  // Join channel
  const joinChannel = async () => {
    if (!clientRef.current || isJoined) return

    setIsLoading(true)
    try {
      // Get Agora configuration from backend
      const agoraConfig = await getAgoraToken(sessionId)
      
      // Create local tracks
      const [videoTrack, audioTrack] = await Promise.all([
        AgoraRTC.createCameraVideoTrack({
          encoderConfig: {
            width: 1280,
            height: 720,
            frameRate: 30,
            bitrateMax: 1000,
            bitrateMin: 300
          }
        }),
        AgoraRTC.createMicrophoneAudioTrack({
          encoderConfig: {
            sampleRate: 48000,
            stereo: true,
            bitrate: 128
          }
        })
      ])

      setLocalVideoTrack(videoTrack)
      setLocalAudioTrack(audioTrack)

      // Play local video
      if (localVideoRef.current) {
        videoTrack.play(localVideoRef.current)
      }

      // Join the channel
      await clientRef.current.join(
        agoraConfig.appId,
        agoraConfig.channelName,
        agoraConfig.token,
        agoraConfig.uid
      )

      // Publish local tracks
      await clientRef.current.publish([videoTrack, audioTrack])

      setIsJoined(true)
      console.log('Successfully joined channel:', agoraConfig.channelName)
    } catch (error) {
      console.error('Failed to join channel:', error)
      onError?.(`Failed to join call: ${error}`)
    } finally {
      setIsLoading(false)
    }
  }

  // Leave channel
  const leaveChannel = async () => {
    if (!clientRef.current || !isJoined) return

    setIsLoading(true)
    try {
      // Stop and close local tracks
      localVideoTrack?.stop()
      localVideoTrack?.close()
      localAudioTrack?.stop()
      localAudioTrack?.close()

      // Leave the channel
      await clientRef.current.leave()

      // Reset state
      setIsJoined(false)
      setLocalVideoTrack(null)
      setLocalAudioTrack(null)
      setRemoteUsers([])

      onSessionEnd?.()
    } catch (error) {
      console.error('Failed to leave channel:', error)
      onError?.(`Failed to leave call: ${error}`)
    } finally {
      setIsLoading(false)
    }
  }

  // Toggle video
  const toggleVideo = async () => {
    if (!localVideoTrack) return

    if (isVideoEnabled) {
      await localVideoTrack.setEnabled(false)
      setIsVideoEnabled(false)
    } else {
      await localVideoTrack.setEnabled(true)
      setIsVideoEnabled(true)
    }
  }

  // Toggle audio
  const toggleAudio = async () => {
    if (!localAudioTrack) return

    if (isAudioEnabled) {
      await localAudioTrack.setEnabled(false)
      setIsAudioEnabled(false)
    } else {
      await localAudioTrack.setEnabled(true)
      setIsAudioEnabled(true)
    }
  }

  // Cleanup
  const cleanup = async () => {
    if (isJoined) {
      await leaveChannel()
    }
    
    localVideoTrack?.stop()
    localVideoTrack?.close()
    localAudioTrack?.stop()
    localAudioTrack?.close()
    
    clientRef.current?.removeAllListeners()
  }

  // Network quality indicator
  const getNetworkQualityColor = (quality: number) => {
    if (quality <= 2) return 'text-green-400'
    if (quality <= 4) return 'text-yellow-400'
    return 'text-red-400'
  }

  const getNetworkQualityText = (quality: number) => {
    if (quality === 0) return 'Unknown'
    if (quality <= 2) return 'Excellent'
    if (quality <= 4) return 'Good'
    return 'Poor'
  }

  return (
    <div className="flex flex-col h-full bg-gray-900 rounded-lg overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-gray-800 border-b border-gray-700">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-blue-400" />
            <span className="text-white font-medium">
              {remoteUsers.length + (isJoined ? 1 : 0)} participants
            </span>
          </div>
          <div className={`flex items-center gap-1 text-sm ${getNetworkQualityColor(networkQuality.uplink)}`}>
            <div className="w-2 h-2 rounded-full bg-current animate-pulse" />
            {getNetworkQualityText(networkQuality.uplink)}
          </div>
        </div>
        
        <div className="text-sm text-gray-400">
          Session: {sessionId.slice(0, 8)}...
        </div>
      </div>

      {/* Video Grid */}
      <div className="flex-1 p-4">
        <div className={`grid gap-4 h-full ${
          remoteUsers.length === 0 ? 'grid-cols-1' :
          remoteUsers.length === 1 ? 'grid-cols-2' :
          remoteUsers.length <= 4 ? 'grid-cols-2 grid-rows-2' :
          'grid-cols-3 grid-rows-2'
        }`}>
          {/* Local Video */}
          <div className="relative bg-gray-800 rounded-lg overflow-hidden">
            <div 
              ref={localVideoRef}
              className="w-full h-full"
            />
            {!isVideoEnabled && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-800">
                <div className="text-center text-gray-400">
                  <VideoOff className="h-12 w-12 mx-auto mb-2" />
                  <p>Camera Off</p>
                </div>
              </div>
            )}
            <div className="absolute bottom-2 left-2 bg-black/50 px-2 py-1 rounded text-white text-sm">
              You {!isAudioEnabled && <MicOff className="inline h-3 w-3 ml-1" />}
            </div>
          </div>

          {/* Remote Videos */}
          {remoteUsers.map((user) => (
            <div key={user.uid} className="relative bg-gray-800 rounded-lg overflow-hidden">
              <div 
                id={`remote-video-${user.uid}`}
                className="w-full h-full"
              />
              {!user.videoTrack && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-800">
                  <div className="text-center text-gray-400">
                    <div className="w-16 h-16 rounded-full bg-gray-700 mx-auto mb-2 flex items-center justify-center">
                      <span className="text-2xl">👤</span>
                    </div>
                    <p>Camera Off</p>
                  </div>
                </div>
              )}
              <div className="absolute bottom-2 left-2 bg-black/50 px-2 py-1 rounded text-white text-sm">
                User {user.uid} {!user.audioTrack && <MicOff className="inline h-3 w-3 ml-1" />}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-4 p-4 bg-gray-800 border-t border-gray-700">
        {!isJoined ? (
          <Button
            onClick={joinChannel}
            disabled={isLoading}
            className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-full"
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Joining...
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Phone className="h-5 w-5" />
                Join Call
              </div>
            )}
          </Button>
        ) : (
          <>
            <Button
              onClick={toggleAudio}
              variant={isAudioEnabled ? "secondary" : "destructive"}
              size="lg"
              className="rounded-full w-12 h-12 p-0"
            >
              {isAudioEnabled ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
            </Button>

            <Button
              onClick={toggleVideo}
              variant={isVideoEnabled ? "secondary" : "destructive"}
              size="lg"
              className="rounded-full w-12 h-12 p-0"
            >
              {isVideoEnabled ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
            </Button>

            <Button
              onClick={leaveChannel}
              disabled={isLoading}
              variant="destructive"
              size="lg"
              className="rounded-full px-8"
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Leaving...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <PhoneOff className="h-5 w-5" />
                  End Call
                </div>
              )}
            </Button>
          </>
        )}
      </div>

      {/* Connection Status */}
      {connectionState !== 'CONNECTED' && isJoined && (
        <div className="absolute top-4 right-4 bg-yellow-500/90 text-black px-3 py-1 rounded-full text-sm font-medium">
          {connectionState === 'CONNECTING' && 'Connecting...'}
          {connectionState === 'RECONNECTING' && 'Reconnecting...'}
          {connectionState === 'DISCONNECTED' && 'Disconnected'}
        </div>
      )}
    </div>
  )
}