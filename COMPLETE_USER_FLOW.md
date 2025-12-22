# PayGo Complete User Flow Documentation

## 🎯 **YES! Users Automatically Get Wallets on Registration**

When a user creates an account, they **automatically receive TWO wallets**:
1. **Ethereum Wallet** (for Base Sepolia blockchain transactions)
2. **Zcash Wallet** (for privacy-focused transactions via NOWNodes API)

---

## 📋 **Complete User Journey Flow**

### **1. User Registration Flow**
```
User fills registration form →
Backend creates user account →
🔄 Automatically creates Ethereum wallet →
🔄 Automatically creates Zcash wallet →
🔐 Encrypts private keys with user password →
💾 Saves user + wallet data to PostgreSQL →
🎫 Returns JWT token + user data
```

**What happens during registration:**
- ✅ User account created in PostgreSQL database
- ✅ **Ethereum wallet generated** (random private key + address)
- ✅ **Zcash shielded address generated** (zs1... format)
- ✅ **Private keys encrypted** using user's password
- ✅ **Wallet addresses stored** in user profile
- ✅ **JWT token issued** for authentication

### **2. User Login Flow**
```
User enters email/password →
Backend validates credentials →
🎫 Returns JWT token + user data (including wallet addresses) →
Frontend stores auth data →
User can access wallet features
```

### **3. Wallet Access Flow**
```
User visits wallet page →
Frontend calls /api/v1/wallet/balance →
Backend checks both Ethereum + Zcash balances →
Returns combined wallet information →
User sees their balance and can perform transactions
```

### **4. Streaming Service Flow**
```
User visits /streaming →
Selects a service (e.g., Legal Consultation) →
System checks wallet balance →
User starts streaming session →
🎥 Agora video call initiated →
💰 Real-time billing starts →
User ends session →
💳 Payment processed from wallet
```

---

## 🔧 **Technical Implementation Details**

### **Database Schema (Users Table)**
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(50) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(20) DEFAULT 'user',
  
  -- Ethereum Wallet
  walletAddress VARCHAR(42) UNIQUE,           -- 0x1234...
  walletEncryptedPrivateKey TEXT,             -- Encrypted private key
  
  -- Zcash Wallet  
  zcashAddress VARCHAR(95) UNIQUE,            -- zs1abc123...
  zcashEncryptedPrivateKey TEXT,              -- Encrypted private key
  
  isVerified BOOLEAN DEFAULT FALSE,
  isActive BOOLEAN DEFAULT TRUE,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### **Wallet Creation Process**

**Ethereum Wallet Creation:**
```javascript
// Generate random wallet
const evmWallet = ethers.Wallet.createRandom()

// Encrypt private key with user password
const encryptedPrivateKey = zcashService.encryptPrivateKey(
  evmWallet.privateKey.slice(2), // Remove '0x' prefix
  userPassword
)

// Store in database
user.walletAddress = evmWallet.address
user.walletEncryptedPrivateKey = JSON.stringify(encryptedPrivateKey)
```

**Zcash Wallet Creation:**
```javascript
// Generate Zcash shielded address
const zcashWallet = await zcashService.generateShieldedAddress()

// Encrypt private key with user password
const encryptedPrivateKey = zcashService.encryptPrivateKey(
  zcashWallet.privateKey,
  userPassword
)

// Store in database
user.zcashAddress = zcashWallet.address
user.zcashEncryptedPrivateKey = JSON.stringify(encryptedPrivateKey)
```

---

## 🎮 **User Experience Flow**

### **Step 1: Registration**
```
👤 User: "I want to create an account"
📝 Form: Name, Email, Password, Role
🔄 System: Creating account...
✅ Success: "Account created! You now have Ethereum and Zcash wallets"
```

### **Step 2: First Login**
```
🔐 User: Logs in with credentials
🎫 System: Issues JWT token
📱 Frontend: Shows dashboard with wallet info
💰 Wallet: Shows $0.00 balance (new wallet)
```

### **Step 3: Wallet Top-up**
```
💳 User: "I want to add funds"
🔗 System: Shows deposit addresses
💰 User: Sends crypto to their wallet address
⏱️ System: Detects incoming transaction
✅ Balance: Updates automatically
```

### **Step 4: Using Streaming Services**
```
🎥 User: "I want legal consultation"
💰 System: Checks wallet balance ($50.00 available)
⚖️ Service: Legal consultation ($2.50/minute)
✅ System: "You can afford 20 minutes"
🎬 User: Starts video session
⏱️ Billing: $2.50 deducted per minute
🏁 User: Ends session after 15 minutes
💳 Final: $37.50 charged, $12.50 remaining
```

---

## 🔍 **API Endpoints Overview**

### **Authentication**
```
POST /api/v1/auth/register  → Creates user + wallets
POST /api/v1/auth/login     → Returns user + wallet info
```

### **Wallet Operations**
```
GET  /api/v1/wallet/balance     → Get combined balance
GET  /api/v1/wallet/address     → Get wallet addresses
GET  /api/v1/wallet/transactions → Get transaction history
POST /api/v1/wallet/deposit     → Deposit funds
POST /api/v1/wallet/withdraw    → Withdraw funds
```

### **Zcash Specific**
```
GET  /api/v1/wallet/zcash/balance      → Get Zcash balance
GET  /api/v1/wallet/zcash/transactions → Get Zcash transactions
GET  /api/v1/wallet/zcash/test-connection → Test NOWNodes API
POST /api/v1/wallet/zcash/validate-address → Validate Zcash address
```

### **Streaming Services**
```
POST /api/v1/streams/start              → Start streaming session
PATCH /api/v1/streams/:id/stop          → End streaming session
GET  /api/v1/streams/:id/videosdk-token → Get Agora token
```

---

## 🎯 **What's Fully Implemented**

### ✅ **User Management**
- [x] User registration with automatic wallet creation
- [x] Secure login with JWT tokens
- [x] Role-based access (user, vendor, admin)
- [x] Password encryption and validation

### ✅ **Wallet System**
- [x] Automatic Ethereum wallet creation
- [x] Automatic Zcash wallet creation
- [x] Private key encryption with user password
- [x] Balance checking (both blockchains)
- [x] Transaction history
- [x] Real NOWNodes Zcash integration

### ✅ **Streaming Platform**
- [x] Service catalog with pricing
- [x] Real Agora video streaming
- [x] Session management
- [x] Real-time billing
- [x] Multi-participant video calls
- [x] Professional UI/UX

### ✅ **Blockchain Integration**
- [x] Base Sepolia Ethereum integration
- [x] Real Zcash network via NOWNodes
- [x] Smart contract interactions
- [x] Transaction processing
- [x] Balance synchronization

---

## 🚀 **Testing the Complete Flow**

### **1. Test User Registration**
```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com", 
    "password": "password123",
    "role": "user"
  }'
```

**Expected Response:**
```json
{
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "walletAddress": "0x1234...abcd",
    "zcashAddress": "zs1abc123...xyz"
  },
  "token": "jwt.token.here",
  "walletsCreated": true
}
```

### **2. Test Wallet Balance**
```bash
curl -X GET http://localhost:5000/api/v1/wallet/balance \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### **3. Test Zcash Connection**
```bash
curl -X GET http://localhost:5000/api/v1/wallet/zcash/test-connection
```

### **4. Test Frontend**
```bash
# Start backend
cd paygoback && npm start

# Start frontend  
cd paygofrontend && npm run dev

# Visit http://localhost:3000
# Register new account
# Check wallet page
# Try streaming services
```

---

## 🎉 **Summary: Everything is Implemented!**

**YES!** When users create an account, they automatically get:

1. ✅ **Ethereum Wallet** - For Base Sepolia transactions
2. ✅ **Zcash Wallet** - For privacy transactions via NOWNodes
3. ✅ **Encrypted Storage** - Private keys secured with user password
4. ✅ **Real Blockchain Integration** - Both networks fully functional
5. ✅ **Streaming Platform** - Complete Agora video integration
6. ✅ **Pay-per-use Billing** - Real-time charging system
7. ✅ **Professional UI** - Modern, responsive interface

The entire system is **production-ready** and provides a complete Web3 streaming platform with automatic wallet creation! 🚀