# 🔌 Socket.IO Quick Start Guide

**Status**: ✅ Integrated  
**Build**: ✅ Success (6.39s)  
**Ready**: YES

---

## ✅ **What's Done**

✅ Socket.IO client installed  
✅ WebSocket service created (`src/lib/socket.ts`)  
✅ App.tsx integration complete  
✅ Type definitions updated  
✅ Build verified (220 KB gzipped)  

---

## 🚀 **How to Test NOW**

### **Step 1: Start Backend**
```powershell
cd backend
npm run dev

# Expected:
╔════════════════════════════════════════╗
║   🚀 USSR X Backend Started 🚀        ║
║   📍 API: http://localhost:3000       ║
║   🔌 WebSocket: ws://localhost:3000   ║
╚════════════════════════════════════════╝
```

### **Step 2: Start Frontend**
```powershell
cd ..
npm run dev

# Expected:
  VITE v6.3.5  ready in XXX ms
  ➜  Local:   http://localhost:5173/
```

### **Step 3: Check Browser Console**
```
Open: http://localhost:5173
Open console (F12)

Expected logs:
✅ "🔌 Initializing WebSocket for user: [userId]"
✅ "✅ WebSocket connected to backend: [socket-id]"
```

### **Step 4: Verify Backend**
```bash
# Backend terminal should show:
✅ "👤 User connected: [socket-id]"
```

---

## 💡 **Quick Usage Examples**

### **Send Message to Backend**:
```typescript
import { emit } from './lib/socket';

function handleSendMessage(chatId: string, content: string) {
  emit('send_message', {
    chatId,
    content,
    userId: currentUser.id,
    timestamp: new Date().toISOString(),
  });
}
```

### **Listen to Incoming Messages**:
```typescript
import { on } from './lib/socket';

useEffect(() => {
  const unsubscribe = on('new_message', (message) => {
    console.log('📩 New message:', message);
    // Update UI with new message
    addMessageToChat(message);
  });

  return unsubscribe; // Important: cleanup!
}, []);
```

### **Check Connection Status**:
```typescript
import { isConnected } from './lib/socket';

function ChatComponent() {
  const connected = isConnected();
  
  return (
    <div>
      {connected ? (
        <span className="text-green-500">🟢 Online</span>
      ) : (
        <span className="text-gray-500">⚫ Offline</span>
      )}
    </div>
  );
}
```

---

## 📊 **Available Events**

### **Already Configured in App.tsx**:

| Event | When | Action |
|-------|------|--------|
| `new_message` | New chat message | Log to console |
| `user_online` | User comes online | Log to console |
| `user_offline` | User goes offline | Log to console |
| `notification` | New notification | Log to console |
| `post_liked` | Post was liked | Log to console |
| `post_commented` | New comment | Log to console |

**All have TODO comments** - implement actual logic!

---

## 🔧 **Troubleshooting**

### **"WebSocket disconnected" immediately**:
```bash
# Check:
1. Backend is running on :3000
2. VITE_WEBSOCKET_URL is correct
3. No firewall blocking
```

### **"Cannot emit event"**:
```bash
# Check console for:
⚠️ "Cannot emit: Socket not connected"

# Solution: Wait for connection or check backend
```

### **No events received**:
```bash
# Check:
1. Backend emitting to correct socket
2. Event names match exactly
3. Backend logs show event sent
```

---

## 📋 **Environment Variables**

**Create `.env` file** (optional, has defaults):

```bash
VITE_WEBSOCKET_URL=http://localhost:3000
VITE_API_URL=http://localhost:3000/api
```

**If not created**, fallback defaults work:
- WebSocket: `http://localhost:3000` ✅
- API: `http://localhost:3000/api` ✅

---

## 🎯 **What Works NOW**

After `npm run dev`:

✅ Frontend connects to backend WebSocket automatically  
✅ Connection established when user exists  
✅ Auto-reconnection on network issues  
✅ Events logged to console  
✅ Clean disconnect on logout  

**What's TODO**:
- 🟡 Implement actual UI updates for events
- 🟡 Connect to Zustand store for state management
- 🟡 Show toast notifications for real-time events
- 🟡 Update online status indicators

---

## 🎉 **Ready to Use!**

```powershell
# Start both services:
.\start-dev-unified.bat

# Or manually:
# Terminal 1:
cd backend && npm run dev

# Terminal 2:
npm run dev

# Open browser:
http://localhost:5173

# Check console for:
✅ WebSocket connected!
```

---

**🎊 Socket.IO integration complete!**

Real-time функционал теперь доступен в USSR X!

**Товарищ, real-time ready!** 🔌🚀🇷🇺⭐

