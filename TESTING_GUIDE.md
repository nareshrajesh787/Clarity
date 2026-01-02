# Testing Guide - Clarity App

This guide will walk you through setting up and testing the Clarity app, even if you're new to Expo and React Native.

**📖 New to this project?** If you didn't set up the backend or don't have Expo account access, check out [LOCAL_TESTING_GUIDE.md](./LOCAL_TESTING_GUIDE.md) for a simpler guide that doesn't require backend access!

## 📋 Prerequisites

Before you start, make sure you have these installed:

### 1. Node.js
- **Check if installed**: Open Terminal (Mac) or Command Prompt (Windows) and type:
  ```bash
  node --version
  ```
- **If not installed**: 
  - Download from [nodejs.org](https://nodejs.org/)
  - Install the LTS (Long Term Support) version
  - Restart your terminal after installation

### 2. npm (comes with Node.js)
- **Check if installed**:
  ```bash
  npm --version
  ```
- Should show a version number (e.g., 9.0.0)

### 3. Expo CLI
- **Install globally**:
  ```bash
  npm install -g expo-cli
  ```
- This might take a few minutes. You may need to enter your password.

### 4. Expo Go App (for testing on your phone)
- **iOS**: Download "Expo Go" from the App Store
- **Android**: Download "Expo Go" from Google Play Store

### 5. (Optional) iOS Simulator (Mac only)
- Requires Xcode from the Mac App Store
- Or use your iPhone with Expo Go

### 6. (Optional) Android Emulator
- Requires Android Studio
- Or use your Android phone with Expo Go

---

## 🚀 Step-by-Step Setup

### Step 1: Navigate to Project Directory

Open Terminal/Command Prompt and navigate to your project:

```bash
cd "/Users/nareshrajesh/Coding Projects/clarity-congressional"
```

**Tip**: You can also drag the folder into Terminal to get the path automatically.

### Step 2: Install Dependencies

Install all required packages:

```bash
npm install
```

**What this does**: Downloads all the libraries and packages the app needs (React Native, Expo, etc.)

**Time**: This takes 2-5 minutes. You'll see lots of text scrolling.

**If you see errors**: 
- Make sure you're in the correct directory
- Try deleting `node_modules` folder and `package-lock.json`, then run `npm install` again

### Step 3: Set Up Environment Variables

1. **Create the `.env` file**:
   ```bash
   cp config/env.example .env
   ```

2. **Open the `.env` file** in a text editor:
   - You can use any text editor (VS Code, TextEdit, Notepad, etc.)
   - The file should be in the root of your project

3. **Add your API keys**:
   ```env
   EXPO_PUBLIC_API_BASE_URL=https://cong.adiavi.com/api
   EXPO_PUBLIC_GEMINI_API_KEY=your_actual_gemini_api_key_here
   ```

   **Important**: Replace `your_actual_gemini_api_key_here` with your actual Gemini API key.

   **To get a Gemini API key**:
   - Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
   - Sign in with your Google account
   - Click "Create API Key"
   - Copy the key and paste it in your `.env` file

4. **Save the file**

### Step 4: Start the Development Server

Run this command:

```bash
npm start
```

**What happens**:
- A QR code will appear in your terminal
- A web page will open in your browser (Expo DevTools)
- The server is now running

**Keep this terminal window open** - don't close it while testing!

---

## 📱 Testing on Your Phone (Easiest Method)

### For iPhone:

1. **Open the Expo Go app** on your iPhone
2. **Scan the QR code** from the terminal:
   - In Expo Go, tap "Scan QR Code"
   - Point your camera at the QR code in the terminal
3. **Wait for the app to load** (first time takes 1-2 minutes)
4. The app should open on your phone!

### For Android:

1. **Open the Expo Go app** on your Android phone
2. **Scan the QR code** from the terminal:
   - In Expo Go, tap "Scan QR Code"
   - Point your camera at the QR code
3. **Wait for the app to load**
4. The app should open on your phone!

**Note**: Your phone and computer must be on the same Wi-Fi network.

---

## 💻 Testing on Simulator/Emulator

### iOS Simulator (Mac only):

1. In the terminal where `npm start` is running, press `i`
2. Wait for the simulator to open (first time takes a few minutes)
3. The app will load in the simulator

### Android Emulator:

1. Make sure Android Studio and an emulator are running
2. In the terminal, press `a`
3. Wait for the app to load in the emulator

---

## ✅ Testing Checklist

Once the app is running, test these features:

### 1. Authentication
- [ ] **Sign Up**: Create a new account
  - Fill in first name, last name, email, password
  - Check that validation works (try invalid email, short password)
  - Verify password confirmation matching works
- [ ] **Login**: Sign in with your account
  - Test with wrong password (should show error)
  - Test with correct credentials (should log in)

### 2. Photo Echo
- [ ] **Take a Photo**:
  - Tap the camera button
  - Grant camera permissions if prompted
  - Take a photo of yourself
  - Verify photo preview appears
- [ ] **View Analysis**:
  - Wait for "Analyzing your mood..." to complete
  - Check that emotion, intensity, and insights appear
  - Verify wellness indicators show (stress level, energy level)
- [ ] **Save Echo**:
  - Tap "Save" button
  - Verify success message appears
  - Check that entry is saved

### 3. Video Echo (NEW FEATURE)
- [ ] **Switch to Video Mode**:
  - Tap "Video" button (should be near the capture button)
  - Verify mode switches from Photo to Video
- [ ] **Record Video**:
  - Tap the capture button to start recording
  - Verify recording indicator appears (red dot with timer)
  - Speak something during recording (for audio analysis)
  - Record for at least 5-10 seconds
  - Tap stop button (or wait for 60-second limit)
- [ ] **View Video Analysis**:
  - Verify video preview appears
  - Wait for multimodal analysis to complete
  - Check that analysis includes:
    - Image analysis (facial recognition)
    - Audio analysis (vocal tone) - if implemented
    - Combined insights
- [ ] **Save Video Echo**:
  - Tap "Save"
  - Verify success message
  - Check that video entry is saved

### 4. TikTok-Style Feed (NEW FEATURE)
- [ ] **Navigate to Calendar**:
  - Tap the calendar/event icon in bottom navigation
  - Verify you see your saved Echoes
- [ ] **Test Vertical Scrolling**:
  - Swipe up/down to scroll through entries
  - Verify full-screen card layout
  - Check that cards snap into place (TikTok-style)
- [ ] **View Entry Details**:
  - Tap on any Echo card
  - Verify detailed analysis modal opens
  - Check that it shows:
    - Primary and secondary emotions
    - Emotion breakdown chart
    - Wellness metrics
    - AI analysis results
    - Recommendations

### 5. Analytics Dashboard
- [ ] **Navigate to Analytics**:
  - Tap the analytics/assessment icon
  - Verify analytics screen loads
- [ ] **Check Trends**:
  - Verify mood trend chart appears
  - Check weekly/monthly toggle works
  - Verify statistics cards show data
- [ ] **View Insights**:
  - Scroll to see insights section
  - Verify personalized insights appear

### 6. Settings
- [ ] **Navigate to Settings**:
  - Tap settings icon
  - Verify profile information displays
  - Check that logout works

---

## 🐛 Troubleshooting

### Problem: "npm: command not found"
**Solution**: Node.js isn't installed or not in PATH. Reinstall Node.js.

### Problem: "expo: command not found"
**Solution**: Install Expo CLI:
```bash
npm install -g expo-cli
```

### Problem: QR code doesn't work
**Solution**: 
- Make sure phone and computer are on same Wi-Fi
- Try typing `w` in the terminal to open in web browser first
- Check firewall settings

### Problem: App won't load on phone
**Solution**:
- Check that development server is still running
- Try restarting: Press `Ctrl+C` in terminal, then `npm start` again
- Clear Expo Go app cache (delete and reinstall Expo Go)

### Problem: "GEMINI_API_KEY is not set" warning
**Solution**:
- Make sure `.env` file exists in project root
- Verify API key is in the file (no quotes around it)
- Restart the development server after adding `.env`

### Problem: Camera doesn't work
**Solution**:
- Grant camera permissions when prompted
- On iOS: Check Settings > Privacy > Camera > Expo Go
- On Android: Check App Settings > Permissions > Camera

### Problem: Video recording doesn't work
**Solution**:
- Grant microphone permissions (required for video with audio)
- Check that you're in Video mode (not Photo mode)
- Verify expo-av is installed: `npm list expo-av`

### Problem: Analysis takes too long or fails
**Solution**:
- Check your internet connection
- Verify Gemini API key is correct
- Check API quota/limits in Google AI Studio
- Look at terminal for error messages

### Problem: Can't see saved Echoes
**Solution**:
- Make sure you're logged in
- Check that entries were actually saved (look for success message)
- Try refreshing: Pull down on the calendar screen
- Check backend API is accessible

---

## 🔍 What to Look For

### ✅ Things That Should Work:
- Smooth navigation between screens
- Camera opens and takes photos
- Video recording with timer
- Analysis results appear within 10-30 seconds
- Saved Echoes appear in calendar feed
- Vertical scrolling feels smooth
- Analytics show your data

### ⚠️ Things That Might Need Backend:
- Actual saving to database (if backend isn't running)
- Loading previous Echoes (if backend isn't running)
- Analytics data (if backend isn't running)

**Note**: The app can work partially without the backend - you can test camera, video, and analysis features even if saving doesn't work.

---

## 📝 Testing Notes

Keep track of:
- Which features work
- Which features have issues
- Any error messages you see
- What device/OS you're testing on

This will help identify what needs fixing!

---

## 🎯 Quick Test (5 minutes)

If you're short on time, test these critical features:

1. **Login/Signup** - Can you create an account and log in?
2. **Take Photo** - Does the camera work and show analysis?
3. **Record Video** - Can you switch to video mode and record?
4. **View Feed** - Do your Echoes appear in the calendar?
5. **See Analytics** - Does the analytics screen load?

---

## 🆘 Need Help?

If you get stuck:
1. Check the terminal for error messages
2. Look at the browser DevTools (if opened)
3. Check the troubleshooting section above
4. Verify all prerequisites are installed
5. Make sure you're in the correct directory

---

## 🎉 Success!

If everything works:
- ✅ You can take photos and videos
- ✅ Analysis appears after capture
- ✅ Echoes save and appear in feed
- ✅ Analytics show your trends
- ✅ TikTok-style scrolling works

**Congratulations!** Your app is working! 🚀

