"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Video, 
  Users, 
  Clock, 
  DollarSign, 
  Star,
  Play,
  Zap,
  Shield,
  Headphones
} from 'lucide-react'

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

interface ServiceSelectorProps {
  onServiceSelect: (service: Service) => void
  selectedServiceId?: string
}

// Mock services data - in production, this would come from an API
const mockServices: Service[] = [
  {
    id: 'legal-consultation',
    name: 'Legal Consultation',
    description: 'Professional legal advice and consultation services',
    category: 'consultation',
    ratePerMinute: 2.50,
    rating: 4.8,
    totalSessions: 1250,
    isActive: true,
    features: ['HD Video', 'Screen Share', 'Document Review', 'Secure'],
    icon: '⚖️'
  },
  {
    id: 'medical-consultation',
    name: 'Medical Consultation',
    description: 'Telemedicine and health consultation services',
    category: 'consultation',
    ratePerMinute: 3.00,
    rating: 4.9,
    totalSessions: 2100,
    isActive: true,
    features: ['HD Video', 'Medical Records', 'Prescription', 'HIPAA Compliant'],
    icon: '🏥'
  },
  {
    id: 'tech-support',
    name: 'Tech Support',
    description: 'Technical support and troubleshooting assistance',
    category: 'support',
    ratePerMinute: 1.25,
    rating: 4.6,
    totalSessions: 3400,
    isActive: true,
    features: ['Screen Share', 'Remote Access', 'File Transfer', '24/7 Available'],
    icon: '💻'
  },
  {
    id: 'language-tutoring',
    name: 'Language Tutoring',
    description: 'One-on-one language learning sessions',
    category: 'education',
    ratePerMinute: 1.80,
    rating: 4.7,
    totalSessions: 890,
    isActive: true,
    features: ['Interactive Whiteboard', 'Resource Sharing', 'Progress Tracking'],
    icon: '🗣️'
  },
  {
    id: 'fitness-coaching',
    name: 'Fitness Coaching',
    description: 'Personal fitness training and wellness coaching',
    category: 'consultation',
    ratePerMinute: 2.00,
    rating: 4.5,
    totalSessions: 670,
    isActive: true,
    features: ['HD Video', 'Workout Plans', 'Progress Tracking', 'Nutrition Advice'],
    icon: '💪'
  },
  {
    id: 'music-lessons',
    name: 'Music Lessons',
    description: 'Private music instruction and lessons',
    category: 'education',
    ratePerMinute: 1.50,
    rating: 4.8,
    totalSessions: 1100,
    isActive: true,
    features: ['High-Quality Audio', 'Sheet Music Share', 'Recording'],
    icon: '🎵'
  }
]

export function ServiceSelector({ onServiceSelect, selectedServiceId }: ServiceSelectorProps) {
  const [services, setServices] = useState<Service[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setServices(mockServices)
      setIsLoading(false)
    }, 1000)
  }, [])

  const categories = [
    { id: 'all', name: 'All Services', icon: '🌟' },
    { id: 'consultation', name: 'Consultation', icon: '💼' },
    { id: 'education', name: 'Education', icon: '📚' },
    { id: 'support', name: 'Support', icon: '🛠️' },
    { id: 'entertainment', name: 'Entertainment', icon: '🎭' }
  ]

  const filteredServices = selectedCategory === 'all' 
    ? services 
    : services.filter(service => service.category === selectedCategory)

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'consultation': return 'bg-blue-500/20 text-blue-400 border-blue-500/30'
      case 'education': return 'bg-green-500/20 text-green-400 border-green-500/30'
      case 'support': return 'bg-purple-500/20 text-purple-400 border-purple-500/30'
      case 'entertainment': return 'bg-pink-500/20 text-pink-400 border-pink-500/30'
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30'
    }
  }

  const getFeatureIcon = (feature: string) => {
    switch (feature.toLowerCase()) {
      case 'hd video': return <Video className="h-3 w-3" />
      case 'screen share': return <Users className="h-3 w-3" />
      case 'secure': return <Shield className="h-3 w-3" />
      case 'high-quality audio': return <Headphones className="h-3 w-3" />
      case '24/7 available': return <Clock className="h-3 w-3" />
      default: return <Zap className="h-3 w-3" />
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex gap-2 overflow-x-auto pb-2">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-10 w-32 bg-gray-700 rounded-lg animate-pulse flex-shrink-0" />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="bg-gray-800 border-gray-700 animate-pulse">
              <CardHeader>
                <div className="h-6 bg-gray-700 rounded w-3/4" />
                <div className="h-4 bg-gray-700 rounded w-full" />
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="h-4 bg-gray-700 rounded w-1/2" />
                  <div className="h-4 bg-gray-700 rounded w-2/3" />
                  <div className="h-10 bg-gray-700 rounded" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Category Filter */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {categories.map((category) => (
          <Button
            key={category.id}
            onClick={() => setSelectedCategory(category.id)}
            variant={selectedCategory === category.id ? "default" : "outline"}
            className={`flex-shrink-0 ${
              selectedCategory === category.id 
                ? 'bg-blue-600 hover:bg-blue-700' 
                : 'bg-gray-800 border-gray-600 hover:bg-gray-700'
            }`}
          >
            <span className="mr-2">{category.icon}</span>
            {category.name}
          </Button>
        ))}
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredServices.map((service) => (
          <Card 
            key={service.id} 
            className={`bg-gray-800 border-gray-700 hover:border-gray-600 transition-all cursor-pointer ${
              selectedServiceId === service.id ? 'ring-2 ring-blue-500 border-blue-500' : ''
            }`}
            onClick={() => onServiceSelect(service)}
          >
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="text-2xl">{service.icon}</div>
                  <div>
                    <CardTitle className="text-white text-lg">{service.name}</CardTitle>
                    <Badge className={`mt-1 ${getCategoryColor(service.category)}`}>
                      {service.category}
                    </Badge>
                  </div>
                </div>
                {!service.isActive && (
                  <Badge variant="secondary" className="bg-gray-600 text-gray-300">
                    Offline
                  </Badge>
                )}
              </div>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <p className="text-gray-400 text-sm">{service.description}</p>
              
              {/* Stats */}
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-1 text-yellow-400">
                  <Star className="h-4 w-4 fill-current" />
                  {service.rating}
                </div>
                <div className="text-gray-400">
                  {service.totalSessions.toLocaleString()} sessions
                </div>
              </div>

              {/* Features */}
              <div className="flex flex-wrap gap-1">
                {service.features.slice(0, 3).map((feature, index) => (
                  <div 
                    key={index}
                    className="flex items-center gap-1 bg-gray-700 px-2 py-1 rounded text-xs text-gray-300"
                  >
                    {getFeatureIcon(feature)}
                    {feature}
                  </div>
                ))}
                {service.features.length > 3 && (
                  <div className="bg-gray-700 px-2 py-1 rounded text-xs text-gray-300">
                    +{service.features.length - 3} more
                  </div>
                )}
              </div>

              {/* Pricing and Action */}
              <div className="flex items-center justify-between pt-2 border-t border-gray-700">
                <div className="text-white">
                  <span className="text-lg font-bold">${service.ratePerMinute.toFixed(2)}</span>
                  <span className="text-gray-400 text-sm">/min</span>
                </div>
                <Button
                  size="sm"
                  disabled={!service.isActive}
                  className={`${
                    selectedServiceId === service.id
                      ? 'bg-green-600 hover:bg-green-700'
                      : 'bg-blue-600 hover:bg-blue-700'
                  }`}
                >
                  {selectedServiceId === service.id ? (
                    <>
                      <Play className="h-4 w-4 mr-1" />
                      Selected
                    </>
                  ) : (
                    'Select'
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredServices.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-400 text-lg mb-2">No services found</div>
          <p className="text-gray-500">Try selecting a different category</p>
        </div>
      )}
    </div>
  )
}