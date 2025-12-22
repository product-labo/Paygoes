"use client"

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Wifi, WifiOff } from 'lucide-react'
import { ServiceSelector } from '@/components/streaming/service-selector'
import { StreamingSessionManager } from '@/components/streaming/streaming-session'
import { useAuth } from '@/lib/auth'
import { useWallet } from '@/lib/wallet'

interface Service {
  id: string
  name: string
  description: string
  category: 'consultation' | 'entertainment' | 'education' | 'support'
  ratePerMinute: number
  rating: number
  totalSessions: number
  isActive: boolean
  features: string[]
  icon: string
}

export default function StreamingPage() {
  const [selectedService, setSelectedService] = useState<Service | null>(null)
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'disconnected' | 'testing'>('disconnected')
  
  const { user, isAuthenticated } = useAuth()
  const { testZcashConnection } = useWallet()

  // Test connections on component mount
  useState(() => {
    testConnections()
  })

  const testConnections = async () => {
    setConnectionStatus('testing')
    try {
      // Test Zcash connection
      const zcashResult = await testZcashConnection()
      
      // In a real app, you'd also test Agora connection here
      // For now, we'll assume it's working if Zcash is working
      
      setConnectionStatus(zcashResult.connected ? 'connected' : 'disconnected')
    } catch (error) {
      console.error('Connection test failed:', error)
      setConnectionStatus('disconnected')
    }
  }

  const handleServiceSelect = (service: Service) => {
    setSelectedService(service)
  }

  const handleBackToServices = () => {
    setSelectedService(null)
  }

  const handleSessionComplete = (session: any) => {
    console.log('Session completed:', session)
    // You could show a completion modal or redirect here
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <Card className="bg-gray-800 border-gray-700 max-w-md w-full mx-4">
          <CardHeader>
            <CardTitle className="text-white text-center">Authentication Required</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-gray-400 mb-4">
              Please log in to access streaming services.
            </p>
            <Button 
              onClick={() => window.location.href = '/auth/login'}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Go to Login
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <div className="bg-gray-800 border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              {selectedService && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleBackToServices}
                  className="text-gray-400 hover:text-white"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Services
                </Button>
              )}
              <h1 className="text-xl font-semibold text-white">
                {selectedService ? selectedService.name : 'Streaming Services'}
              </h1>
            </div>

            <div className="flex items-center gap-4">
              {/* Connection Status */}
              <div className="flex items-center gap-2">
                {connectionStatus === 'testing' ? (
                  <div className="flex items-center gap-2 text-yellow-400">
                    <div className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse" />
                    <span className="text-sm">Testing...</span>
                  </div>
                ) : connectionStatus === 'connected' ? (
                  <div className="flex items-center gap-2 text-green-400">
                    <Wifi className="h-4 w-4" />
                    <span className="text-sm">Connected</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-red-400">
                    <WifiOff className="h-4 w-4" />
                    <span className="text-sm">Disconnected</span>
                  </div>
                )}
              </div>

              {/* User Info */}
              <div className="text-sm text-gray-400">
                Welcome, {user?.name}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {connectionStatus === 'disconnected' && (
          <Card className="bg-red-500/10 border-red-500/20 mb-6">
            <CardContent className="p-4">
              <div className="flex items-center gap-3 text-red-400">
                <WifiOff className="h-5 w-5" />
                <div>
                  <p className="font-medium">Connection Issues</p>
                  <p className="text-sm text-red-300">
                    Unable to connect to streaming services. Please check your connection.
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={testConnections}
                  className="ml-auto border-red-500/30 text-red-400 hover:bg-red-500/10"
                >
                  Retry
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {!selectedService ? (
          /* Service Selection */
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-white mb-2">
                Choose a Streaming Service
              </h2>
              <p className="text-gray-400 max-w-2xl mx-auto">
                Select from our range of professional services. Pay only for the time you use 
                with our secure blockchain-based payment system.
              </p>
            </div>

            <ServiceSelector
              onServiceSelect={handleServiceSelect}
              selectedServiceId={selectedService?.id}
            />
          </div>
        ) : (
          /* Streaming Session */
          <StreamingSessionManager
            serviceId={selectedService.id}
            serviceName={selectedService.name}
            ratePerMinute={selectedService.ratePerMinute}
            onSessionComplete={handleSessionComplete}
          />
        )}
      </div>

      {/* Footer */}
      <div className="bg-gray-800 border-t border-gray-700 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between text-sm text-gray-400">
            <div>
              © 2024 PayGo Streaming. Powered by blockchain technology.
            </div>
            <div className="flex items-center gap-4">
              <span>Secure</span>
              <span>•</span>
              <span>Decentralized</span>
              <span>•</span>
              <span>Pay-per-use</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}