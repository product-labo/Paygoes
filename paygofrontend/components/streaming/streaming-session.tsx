"use client"

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  Play, 
  Square, 
  Clock, 
  DollarSign, 
  Wifi, 
  WifiOff,
  AlertCircle,
  CheckCircle
} from 'lucide-react'
import { AgoraVideoCall } from './agora-video-call'
import { useStreaming, StreamingSession } from '@/lib/streaming'
import { useWallet } from '@/lib/wallet'
import { useAuth } from '@/lib/auth'

interface StreamingSessionProps {
  serviceId: string
  serviceName?: string
  ratePerMinute?: number
  onSessionComplete?: (session: StreamingSession) => void
}

export function StreamingSessionManager({ 
  serviceId, 
  serviceName = 'Streaming Service',
  ratePerMinute = 0.05,
  onSessionComplete 
}: StreamingSessionProps) {
  // State
  const [currentSession, setCurrentSession] = useState<StreamingSession | null>(null)
  const [isStarting, setIsStarting] = useState(false)
  const [isEnding, setIsEnding] = useState(false)
  const [sessionDuration, setSessionDuration] = useState(0)
  const [estimatedCost, setEstimatedCost] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [walletBalance, setWalletBalance] = useState(0)

  // Hooks
  const { startSession, stopSession } = useStreaming()
  const { getBalance, startSession: startWalletSession } = useWallet()
  const { user } = useAuth()

  // Timer for session duration
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null

    if (currentSession?.status === 'active') {
      interval = setInterval(() => {
        const startTime = new Date(currentSession.startTime).getTime()
        const now = Date.now()
        const duration = Math.floor((now - startTime) / 1000) // seconds
        setSessionDuration(duration)
        
        // Calculate estimated cost
        const minutes = duration / 60
        setEstimatedCost(minutes * ratePerMinute)
      }, 1000)
    }

    return () => {
      if (interval) clearInterval(interval)
    }
  }, [currentSession, ratePerMinute])

  // Load wallet balance
  useEffect(() => {
    loadBalance()
  }, [])

  const loadBalance = async () => {
    try {
      const balance = await getBalance()
      setWalletBalance(balance.balance)
    } catch (error) {
      console.error('Failed to load balance:', error)
    }
  }

  // Start streaming session
  const handleStartSession = async () => {
    if (!user) {
      setError('Please log in to start a session')
      return
    }

    setIsStarting(true)
    setError(null)

    try {
      // Check wallet balance
      await loadBalance()
      if (walletBalance < ratePerMinute) {
        throw new Error('Insufficient balance. Please top up your wallet.')
      }

      // Start wallet session for billing
      await startWalletSession(serviceId)

      // Start streaming session
      const result = await startSession({
        serviceId,
        device: navigator.userAgent
      })

      setCurrentSession(result.session)
      console.log('Session started:', result.session.id)
    } catch (error) {
      console.error('Failed to start session:', error)
      setError(error instanceof Error ? error.message : 'Failed to start session')
    } finally {
      setIsStarting(false)
    }
  }

  // End streaming session
  const handleEndSession = async () => {
    if (!currentSession) return

    setIsEnding(true)
    setError(null)

    try {
      const result = await stopSession(currentSession.id)
      
      // Update session with final details
      const completedSession = {
        ...currentSession,
        status: 'completed' as const,
        endTime: new Date().toISOString(),
        totalUsageSeconds: sessionDuration,
        totalCost: estimatedCost
      }

      setCurrentSession(completedSession)
      onSessionComplete?.(completedSession)

      // Reset state after a delay
      setTimeout(() => {
        setCurrentSession(null)
        setSessionDuration(0)
        setEstimatedCost(0)
        loadBalance() // Refresh balance
      }, 3000)

    } catch (error) {
      console.error('Failed to end session:', error)
      setError(error instanceof Error ? error.message : 'Failed to end session')
    } finally {
      setIsEnding(false)
    }
  }

  // Format duration
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  // Format currency
  const formatCurrency = (amount: number) => {
    return `$${amount.toFixed(4)}`
  }

  // Get session status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500'
      case 'completed': return 'bg-blue-500'
      case 'cancelled': return 'bg-red-500'
      default: return 'bg-gray-500'
    }
  }

  return (
    <div className="space-y-6">
      {/* Session Info Card */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-white flex items-center gap-2">
              <Wifi className="h-5 w-5 text-blue-400" />
              {serviceName}
            </CardTitle>
            {currentSession && (
              <Badge className={getStatusColor(currentSession.status)}>
                {currentSession.status.toUpperCase()}
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Session Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-gray-700 p-3 rounded-lg">
              <div className="flex items-center gap-2 text-gray-400 text-sm">
                <Clock className="h-4 w-4" />
                Duration
              </div>
              <div className="text-white font-mono text-lg">
                {formatDuration(sessionDuration)}
              </div>
            </div>

            <div className="bg-gray-700 p-3 rounded-lg">
              <div className="flex items-center gap-2 text-gray-400 text-sm">
                <DollarSign className="h-4 w-4" />
                Estimated Cost
              </div>
              <div className="text-white font-mono text-lg">
                {formatCurrency(estimatedCost)}
              </div>
            </div>

            <div className="bg-gray-700 p-3 rounded-lg">
              <div className="flex items-center gap-2 text-gray-400 text-sm">
                <DollarSign className="h-4 w-4" />
                Rate/Min
              </div>
              <div className="text-white font-mono text-lg">
                {formatCurrency(ratePerMinute)}
              </div>
            </div>

            <div className="bg-gray-700 p-3 rounded-lg">
              <div className="flex items-center gap-2 text-gray-400 text-sm">
                <Wifi className="h-4 w-4" />
                Balance
              </div>
              <div className={`font-mono text-lg ${walletBalance < ratePerMinute ? 'text-red-400' : 'text-green-400'}`}>
                {formatCurrency(walletBalance)}
              </div>
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400">
              <AlertCircle className="h-5 w-5" />
              {error}
            </div>
          )}

          {/* Session Controls */}
          <div className="flex items-center justify-center gap-4">
            {!currentSession ? (
              <Button
                onClick={handleStartSession}
                disabled={isStarting || walletBalance < ratePerMinute}
                className="bg-green-600 hover:bg-green-700 text-white px-8 py-3"
              >
                {isStarting ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Starting Session...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Play className="h-5 w-5" />
                    Start Session
                  </div>
                )}
              </Button>
            ) : currentSession.status === 'active' ? (
              <Button
                onClick={handleEndSession}
                disabled={isEnding}
                variant="destructive"
                className="px-8 py-3"
              >
                {isEnding ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Ending Session...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Square className="h-5 w-5" />
                    End Session
                  </div>
                )}
              </Button>
            ) : (
              <div className="flex items-center gap-2 text-green-400">
                <CheckCircle className="h-5 w-5" />
                Session Completed
              </div>
            )}
          </div>

          {/* Low Balance Warning */}
          {walletBalance < ratePerMinute && (
            <div className="flex items-center gap-2 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg text-yellow-400">
              <AlertCircle className="h-5 w-5" />
              Low balance! Please top up your wallet to start a session.
            </div>
          )}
        </CardContent>
      </Card>

      {/* Video Call Component */}
      {currentSession && currentSession.status === 'active' && (
        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-0">
            <div className="h-[600px]">
              <AgoraVideoCall
                sessionId={currentSession.id}
                serviceId={serviceId}
                onSessionEnd={handleEndSession}
                onError={setError}
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Session Summary */}
      {currentSession && currentSession.status === 'completed' && (
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-400" />
              Session Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-400">Session ID:</span>
                <div className="text-white font-mono">{currentSession.id}</div>
              </div>
              <div>
                <span className="text-gray-400">Duration:</span>
                <div className="text-white">{formatDuration(sessionDuration)}</div>
              </div>
              <div>
                <span className="text-gray-400">Total Cost:</span>
                <div className="text-white">{formatCurrency(estimatedCost)}</div>
              </div>
              <div>
                <span className="text-gray-400">Status:</span>
                <div className="text-green-400">Completed</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}