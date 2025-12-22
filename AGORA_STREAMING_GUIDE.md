# PayGo Agora Streaming Integration Guide

## 🎥 Complete Agora Video Streaming Implementation

This guide covers the complete Agora video streaming integration for the PayGo application, including real-time video calls, session management, and blockchain-based billing.

## 📋 Features Implemented

### ✅ Core Streaming Components

1. **AgoraVideoCall** (`paygofrontend/components/streaming/agora-video-call.tsx`)
   - Real-time video and audio streaming
   - Multi-participant support
   - Camera and microphone controls
   - Network quality monitoring
   - Connection state management
   - Automatic token refresh

2. **StreamingSessionManager** (`paygofrontend/components/streaming/streaming-session.tsx`)
   - Session lifecycle management
   - Real-time billing integration
   - Wallet balance checking
   - Cost estimation and tracking
   - Session analytics

3. **ServiceSelector** (`paygofrontend/components/streaming/service-selector.tsx`)
   - Service catalog with categories
   - Pricing and rating display
   - Feature highlighting
   - Service availability status

4. **Streaming Page** (`paygofrontend/app/streaming/page.tsx`)
   - Complete streaming interface
   - Authentication handling
   - Connection status monitoring
   - Service selection flow

### ✅ Backend Integration

1. **Agora Service** (`paygoback/src/services/agoraService.js`)
   - Real Agora RTC token generation
   - Channel management
   - Session statistics
   - Token refresh functionality

2. **Streaming Controller** (`paygoback/src/controllers/StreamingController.js`)
   - Session start/stop endpoints
   - Token generation endpoints
   - Metrics collection
   - Billing integration

## 🚀 How It Works

### 1. Service Selection Flow
```
User visits /streaming → 
Selects service → 
Checks wallet balance → 
Starts session
```

### 2. Streaming Session Flow
```
Start Session → 
Generate Agora Token → 
Join Video Channel → 
Real-time Billing → 
End Session → 
Process Payment
```

### 3. Technical Architecture
```
Frontend (React/Next.js)
├── Agora RTC SDK
├── Streaming Service API
└── Wallet Integration

Backend (Node.js/Express)
├── Agora Token Service
├── Session Management
├── Blockchain Integration
└── PostgreSQL Database
```

## 🔧 Configuration

### Environment Variables

**Backend (.env)**
```bash
# Agora Configuration
AGORA_APP_ID=your_agora_app_id
AGORA_APP_CERTIFICATE=your_agora_certificate

# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/paygo

# Blockchain
BLOCKCHAIN_PRIVATE_KEY=your_private_key
BASE_SEPOLIA_RPC_URL=https://sepolia.base.org
```

**Frontend (.env.local)**
```bash
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_AGORA_APP_ID=your_agora_app_id
```

## 📱 Usage Examples

### Starting a Streaming Session

```typescript
import { StreamingSessionManager } from '@/components/streaming/streaming-session'

function MyStreamingPage() {
  return (
    <StreamingSessionManager
      serviceId="legal-consultation"
      serviceName="Legal Consultation"
      ratePerMinute={2.50}
      onSessionComplete={(session) => {
        console.log('Session completed:', session)
      }}
    />
  )
}
```

### Using the Agora Video Component

```typescript
import { AgoraVideoCall } from '@/components/streaming/agora-video-call'

function VideoCallPage() {
  return (
    <AgoraVideoCall
      sessionId="session-123"
      serviceId="legal-consultation"
      onSessionEnd={() => console.log('Call ended')}
      onError={(error) => console.error('Call error:', error)}
    />
  )
}
```

## 🎯 Key Features

### Real-time Video Streaming
- **HD Video Quality**: 1280x720 at 30fps
- **High-Quality Audio**: 48kHz stereo at 128kbps
- **Multi-participant Support**: Up to 6 participants per session
- **Adaptive Bitrate**: Automatic quality adjustment based on network

### Session Management
- **Real-time Billing**: Pay-per-minute charging
- **Wallet Integration**: Automatic balance checking
- **Session Analytics**: Duration, cost, and quality metrics
- **Graceful Handling**: Proper session cleanup and error handling

### User Experience
- **Intuitive Controls**: Easy-to-use video/audio toggles
- **Connection Status**: Real-time network quality indicators
- **Loading States**: Smooth transitions and feedback
- **Error Handling**: User-friendly error messages

### Security & Privacy
- **Token-based Authentication**: Secure Agora token generation
- **Encrypted Communication**: End-to-end encrypted video/audio
- **Blockchain Payments**: Secure, transparent billing
- **Privacy Controls**: Camera/microphone permission management

## 🔄 API Endpoints

### Streaming Endpoints
```
POST /api/v1/streams/start
PATCH /api/v1/streams/:sessionId/stop
GET /api/v1/streams/:sessionId/videosdk-token
PATCH /api/v1/streams/:sessionId/metrics
GET /api/v1/streams/my-sessions
GET /api/v1/streams/active
```

### Wallet Integration
```
POST /api/v1/wallet/charge-session
POST /api/v1/wallet/end-session
GET /api/v1/wallet/balance
GET /api/v1/wallet/analytics
```

## 🧪 Testing

### Test Streaming Integration
```bash
# Backend
cd paygoback
npm install
npm start

# Frontend
cd paygofrontend
npm install
npm run dev
```

### Test Flow
1. Visit `http://localhost:3000/streaming`
2. Select a service (e.g., Legal Consultation)
3. Check wallet balance
4. Start a session
5. Join video call
6. Test video/audio controls
7. End session and verify billing

## 🎨 UI Components

### Service Cards
- Service name and description
- Pricing per minute
- Rating and session count
- Feature highlights
- Availability status

### Video Interface
- Local and remote video feeds
- Control buttons (mute, camera, end call)
- Participant list
- Network quality indicator
- Session timer and cost tracker

### Session Dashboard
- Real-time duration tracking
- Cost estimation
- Wallet balance display
- Session statistics
- Error notifications

## 🔧 Customization

### Adding New Services
```typescript
const newService = {
  id: 'custom-service',
  name: 'Custom Service',
  description: 'Your service description',
  category: 'consultation',
  ratePerMinute: 1.50,
  rating: 4.5,
  totalSessions: 100,
  isActive: true,
  features: ['HD Video', 'Screen Share'],
  icon: '🎯'
}
```

### Custom Pricing Models
```typescript
// Flat rate per session
const flatRate = {
  type: 'flat',
  amount: 10.00
}

// Tiered pricing
const tieredRate = {
  type: 'tiered',
  tiers: [
    { minutes: 15, rate: 2.00 },
    { minutes: 30, rate: 1.50 },
    { minutes: Infinity, rate: 1.00 }
  ]
}
```

## 🚀 Production Deployment

### Agora Setup
1. Create Agora account at https://agora.io
2. Get App ID and Certificate
3. Configure token server
4. Set up webhook endpoints

### Scaling Considerations
- **CDN Integration**: Use Agora's global CDN
- **Load Balancing**: Distribute token generation
- **Database Optimization**: Index session queries
- **Monitoring**: Set up Agora analytics

## 📊 Analytics & Monitoring

### Session Metrics
- Duration and participants
- Video/audio quality
- Network conditions
- User engagement

### Business Metrics
- Revenue per service
- Popular time slots
- User retention
- Service ratings

### Technical Metrics
- Token generation latency
- Connection success rate
- Error rates
- Resource usage

## 🎉 Success! 

Your PayGo application now has a complete, production-ready Agora streaming integration with:

✅ **Real Video Streaming** - HD quality with multi-participant support
✅ **Blockchain Billing** - Pay-per-use with real-time charging
✅ **Professional UI** - Modern, responsive interface
✅ **Session Management** - Complete lifecycle handling
✅ **Error Handling** - Robust error recovery
✅ **Analytics** - Comprehensive usage tracking

The system is ready for production deployment and can handle real users with real payments!