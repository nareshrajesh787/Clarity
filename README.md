# Journal App - Snapchat Style

A React Native + Expo journaling app with Snapchat-inspired UI.

## Features

- 📱 Snapchat-style login/signup screens
- 📸 Custom camera interface (exactly like Snapchat)
- 🎥 Photo and video capture
- 🔄 Front/back camera switching
- ⚡ Flash control
- 📱 Mobile-first design

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm start
   ```

3. **Run on your device:**
   - Install Expo Go app on your phone
   - Scan the QR code from the terminal
   - Or run `npm run web` for web version

## App Structure

- `LoginScreen.tsx` - Snapchat-style login page
- `SignupScreen.tsx` - Snapchat-style signup page  
- `CameraScreen.tsx` - Custom camera interface
- `App.tsx` - Main navigation and state management

## Camera Features

- **Tap to take photo** (long press the capture button)
- **Hold to record video** (press and hold the capture button)
- **Switch cameras** (tap the flip button)
- **Toggle flash** (tap the flash button)
- **Mode selector** (Photo/Video modes)

## Next Steps

The app is ready for you to add:
- Authentication logic
- Photo/video storage
- Journal entry management
- Additional features

## Tech Stack

- React Native + Expo
- TypeScript
- Expo Camera
- Expo Linear Gradient
- React Navigation
