# Local Testing Guide - No Expo Account Needed!

**Good news**: You don't need an Expo account or any special setup to test this app locally! This guide will help you understand what you actually need.

---

## 🤔 What You DON'T Need

- ❌ Expo account
- ❌ Project linked to your account
- ❌ Expo hosting/deployment
- ❌ Your friend's Expo credentials

**You can test everything locally on your computer and phone!**

---

## ✅ What You DO Need

1. **Node.js** (to run the development server)
2. **Expo Go app** on your phone (free, no account needed)
3. **Gemini API key** (for AI analysis - free tier available)
4. **Your friend's backend URL** (already in the code: `https://cong.adiavi.com/api`)

---

## 📝 Understanding the Environment Variables

### EXPO_PUBLIC_API_BASE_URL

This is just the URL of your friend's backend server. It's already set in the code!

**What it is**: The address where your app sends data (like saving Echoes, getting analytics)

**Current value**: `https://cong.adiavi.com/api`

**Do you need to change it?** 
- **No!** Leave it as is - it's your friend's backend
- Only change it if your friend gave you a different URL

### EXPO_PUBLIC_GEMINI_API_KEY

This is YOUR Google Gemini API key for AI analysis.

**What it is**: A key that lets the app use Google's AI to analyze photos/videos

**Do you need it?**
- **Yes, for AI analysis to work**
- **No, if you just want to test the UI** (camera, video recording, navigation will still work)

**How to get it (free)**:
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the key
5. Paste it in your `.env` file

**Free tier**: Google gives you free credits to start with!

---

## 🚀 Quick Setup (5 Minutes)

### Step 1: Install Node.js (if you don't have it)

1. Go to [nodejs.org](https://nodejs.org/)
2. Download the LTS version
3. Install it (just click through the installer)
4. Restart your terminal/command prompt

**Check if it worked**:
```bash
node --version
```
Should show something like `v18.17.0` or higher.

### Step 2: Install Expo CLI

Open Terminal (Mac) or Command Prompt (Windows) and run:

```bash
npm install -g expo-cli
```

This installs the Expo development tools globally on your computer.

### Step 3: Navigate to Your Project

```bash
cd "/Users/nareshrajesh/Coding Projects/clarity-congressional"
```

### Step 4: Install Project Dependencies

```bash
npm install
```

This downloads all the code libraries the app needs. Takes 2-5 minutes.

### Step 5: Create Environment File

```bash
cp config/env.example .env
```

This creates a `.env` file from the template.

### Step 6: Edit the .env File

Open the `.env` file in any text editor. It should look like this:

```env
EXPO_PUBLIC_API_BASE_URL=https://cong.adiavi.com/api
EXPO_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here
```

**What to do**:
- **Leave the API_BASE_URL alone** - it's already correct (your friend's backend)
- **Replace `your_gemini_api_key_here`** with your actual Gemini API key (see above)

**Example** (don't copy this, use your own key):
```env
EXPO_PUBLIC_API_BASE_URL=https://cong.adiavi.com/api
EXPO_PUBLIC_GEMINI_API_KEY=AIzaSyBuo8WwgnjlV3lFX9gT17H_T8hrtrq5xAE
```

### Step 7: Start the App!

```bash
npm start
```

You should see:
- A QR code in your terminal
- A browser window opening with Expo DevTools
- Text saying "Metro waiting on..."

**Keep this terminal open!**

### Step 8: Test on Your Phone

1. **Download Expo Go** (free app, no account needed):
   - iPhone: App Store → "Expo Go"
   - Android: Play Store → "Expo Go"

2. **Open Expo Go** on your phone

3. **Scan the QR code** from your terminal:
   - In Expo Go, tap "Scan QR Code"
   - Point camera at the QR code
   - Make sure phone and computer are on same Wi-Fi

4. **Wait for app to load** (first time takes 1-2 minutes)

5. **The app should open!** 🎉

---

## 🧪 Testing Without Backend

**What works without backend**:
- ✅ Camera (taking photos)
- ✅ Video recording
- ✅ AI analysis (if you have Gemini API key)
- ✅ UI navigation
- ✅ All screens and features

**What won't work without backend**:
- ❌ Saving Echoes to database
- ❌ Loading previous Echoes
- ❌ Analytics data
- ❌ User authentication (signup/login)

**But that's okay!** You can still test:
- Taking photos/videos
- Seeing AI analysis results
- Navigating the app
- UI/UX features

---

## 🎯 What Each Feature Needs

| Feature | Needs Backend? | Needs Gemini API? |
|---------|---------------|-------------------|
| Camera | ❌ No | ❌ No |
| Video Recording | ❌ No | ❌ No |
| Photo Analysis | ❌ No | ✅ Yes |
| Video Analysis | ❌ No | ✅ Yes |
| Save Echo | ✅ Yes | ❌ No |
| View Saved Echoes | ✅ Yes | ❌ No |
| Login/Signup | ✅ Yes | ❌ No |
| Analytics | ✅ Yes | ❌ No |

**Bottom line**: You can test most features without the backend, but you need Gemini API key for AI analysis.

---

## 🔑 Getting Your Gemini API Key

1. **Go to**: [Google AI Studio](https://makersuite.google.com/app/apikey)
2. **Sign in** with your Google account
3. **Click** "Create API Key" or "Get API Key"
4. **Copy** the key (looks like: `AIzaSy...`)
5. **Paste** it in your `.env` file

**Free tier**: 
- 60 requests per minute
- 1,500 requests per day
- Perfect for testing!

---

## 🐛 Common Issues

### "I don't have a Gemini API key"
**Solution**: 
- Get one from [Google AI Studio](https://makersuite.google.com/app/apikey) (free, takes 2 minutes)
- Or test without it - camera/video will work, just no AI analysis

### "The backend URL doesn't work"
**Solution**:
- Ask your friend if the backend is running
- Or test without backend - most features still work
- The URL `https://cong.adiavi.com/api` is already in the code, so it should work if backend is up

### "I don't know what backend URL to use"
**Solution**:
- **You don't need to change it!** The code already has: `https://cong.adiavi.com/api`
- This is your friend's backend - leave it as is
- Only change if your friend tells you a different URL

### "Can I test without the backend?"
**Yes!** Most features work:
- Camera ✅
- Video ✅  
- AI Analysis ✅ (if you have Gemini key)
- UI/Navigation ✅

Only saving/loading data needs the backend.

---

## 📱 Testing Checklist

Once the app is running, test:

### Works Without Backend:
- [ ] Camera opens and takes photos
- [ ] Video mode works and records
- [ ] AI analysis appears (if Gemini key is set)
- [ ] Navigation between screens works
- [ ] UI looks good

### Needs Backend:
- [ ] Sign up / Login
- [ ] Save Echo to database
- [ ] View saved Echoes in calendar
- [ ] Analytics data

---

## 🎓 Understanding the Setup

**Your friend's setup**:
- Backend server at `https://cong.adiavi.com/api`
- Handles: saving data, authentication, analytics

**Your local setup**:
- Development server on your computer
- Runs the app code
- Connects to friend's backend (if it's running)
- Uses your Gemini API key for AI

**No Expo account needed**:
- Expo Go app is free, no account required
- Local development doesn't need Expo hosting
- You're just running the code on your computer

---

## ✅ Quick Start Summary

1. Install Node.js
2. Run `npm install -g expo-cli`
3. Run `npm install` in project folder
4. Create `.env` file with Gemini API key
5. Run `npm start`
6. Scan QR code with Expo Go app
7. Test the app!

**That's it!** No Expo account, no linking, no deployment needed. Just local testing.

---

## 🆘 Still Confused?

**Q: Do I need an Expo account?**
A: No! Just download Expo Go app (free, no account).

**Q: What's the API_BASE_URL?**
A: Your friend's backend server. Already set in code, don't change it.

**Q: Do I need the backend running?**
A: Not for most testing. Camera, video, AI analysis work without it.

**Q: What if I don't have Gemini API key?**
A: Get one free from Google AI Studio, or test without AI analysis.

**Q: Can I test everything locally?**
A: Yes! Everything except saving/loading data works locally.

---

**You've got this!** The setup is simpler than it seems. Just follow the steps above and you'll be testing in 10 minutes! 🚀

