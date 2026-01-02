# Clarity — AI-Powered Mental Health Reflection App  
*A fast, natural way for teens to reflect, track emotions, and improve mental well-being.*

---

## 🧠 Overview
**Clarity** is a mobile mental-wellness app that replaces long, traditional journaling with fast daily check-ins called **Echoes**.  
Users take a quick photo or record a short reflection video (up to 60 seconds), and Clarity's advanced multimodal AI analyzes their mood, stress, and emotional patterns through:
- **Facial recognition** from photos/videos
- **Vocal tone processing** from audio
- **NLP analysis** on reflection text

The result: instant insights and long-term trends that help high school students understand and improve their mental well-being.

The goal is simple: make self-reflection natural, fast, and actually usable for high school students.

---

## ✨ Key Features

### 📸 Echoes — Daily Check-Ins
- **Photo & Video Entries**: Capture your mood with quick photos or short video reflections (up to 60 seconds)
- **Multimodal AI Analysis**: Advanced emotion detection combining:
  - Facial recognition from images/videos
  - Vocal tone processing from audio
  - NLP analysis on reflection text
- **Instant Insights**: Immediate feedback on mood, energy, stress, and emotional patterns
- **Real-time Analysis**: Get quick insights while recording, with detailed analysis available after

### 🔔 Smart Recommendations
- **Personalized Wellness Tips**: AI-generated recommendations based on your complete emotional profile
- **Context-Aware Suggestions**: Recommendations adapt based on:
  - Current emotional state (from facial analysis)
  - Vocal tone indicators (from audio analysis)
  - Text sentiment (from notes/reflections)
- **Actionable Guidance**: Immediate actions, long-term strategies, and activity suggestions
- **Pattern-Based Insights**: Learn from your emotional trends over time

### 📘 Flashbacks — Emotional Journal
- **TikTok-Style Feed**: Vertical scrolling feed with full-screen cards for immersive browsing
- **Rich Media Entries**: View photos, videos, and detailed analysis for each Echo
- **Comprehensive Insights**: Access detailed breakdowns including:
  - Primary and secondary emotions
  - Wellness metrics (energy, stress, positivity, social)
  - Emotion breakdown charts
  - Multimodal analysis results
- **Secure Storage**: All Echoes stored securely with cloud backup

### 📊 Analytics Dashboard
- **Visual Trend Analysis**: Bar charts and trendlines showing mood patterns over time
- **Weekly/Monthly Summaries**: Comprehensive statistics and insights
- **Emotion Tracking**: Track stress, happiness, calmness, and other emotional indicators
- **Pattern Detection**: Identify trends and triggers in your emotional patterns
- **Wellness Scoring**: Overall wellness metrics based on multimodal analysis  

---

## 🏗️ Tech Stack

### **Mobile Frontend**
- React Native (Expo)
- Expo Camera API (photo & video recording)
- Expo AV (video playback and audio processing)
- React Navigation  
- AsyncStorage  
- TypeScript

### **Backend**
- Node.js + Express  
- Routes for uploading and analyzing Echoes  
- Media handling pipeline  

### **AI & Analysis**
- **Google Gemini AI**: Multimodal AI for facial emotion recognition and video analysis
- **Multimodal Analysis Service**: Combines image, audio, and text analysis for comprehensive insights
- **Vocal Tone Processing**: Analyzes audio from video recordings for tone, pitch, pace, and energy
- **NLP Text Analysis**: Sentiment analysis and emotional indicator extraction from user notes
- **Audio Analysis Service**: Dedicated service for processing vocal tone and speech patterns
- **Context Processing**: Environmental and contextual factors considered in analysis
- **Trend Modeling**: Machine learning-based pattern detection from historical Echoes  

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (for Mac) or Android Emulator

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd clarity-congressional
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp config/env.example .env
   ```
   
   Edit `.env` and add your configuration:
   ```env
   EXPO_PUBLIC_API_BASE_URL=https://cong.adiavi.com/api
   EXPO_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here
   ```

4. **Start the development server**
   ```bash
   npm start
   ```

5. **Run on your preferred platform**
   - Press `i` for iOS simulator
   - Press `a` for Android emulator
   - Scan QR code with Expo Go app on your phone

**📖 New to Expo?** Check out the detailed [Testing Guide](./TESTING_GUIDE.md) for step-by-step instructions!

---

## 📁 Project Structure

```
clarity-congressional/
├── assets/              # Images and icons
├── config/              # Configuration files
│   ├── constants.ts     # App constants and configuration
│   └── env.example      # Environment variables template
├── screens/             # App screens
│   ├── LoginScreen.tsx
│   ├── SignupScreen.tsx
│   ├── CameraScreen.tsx
│   ├── CalendarScreen.tsx
│   ├── AnalyticsScreen.tsx
│   └── SettingsScreen.tsx
├── services/            # Business logic services
│   ├── AuthService.ts   # Authentication
│   ├── JournalService.ts # Journal entries (supports photos & videos)
│   ├── ImageAnalysisService.ts # AI image analysis
│   ├── AudioAnalysisService.ts # Vocal tone & audio processing
│   └── MultimodalAnalysisService.ts # Combined multimodal analysis
├── utils/               # Utility functions
│   └── logger.ts        # Centralized logging
├── App.tsx              # Main app component
├── index.ts             # Entry point
└── package.json         # Dependencies
```

---

## 🔒 Security Features

- **Environment Variables**: All sensitive keys stored in `.env` (never committed)
- **Secure Token Storage**: Authentication tokens stored securely in AsyncStorage
- **Input Validation**: Comprehensive form validation on all user inputs
- **Error Handling**: Proper error boundaries and user-friendly error messages
- **Type Safety**: Full TypeScript implementation for type safety

---

## 🛠️ Development

### Code Quality
- **TypeScript**: Full type safety throughout the codebase
- **Linting**: ESLint configured (if applicable)
- **Logging**: Centralized logging utility with development/production modes
- **Error Handling**: Consistent error handling patterns

### Best Practices
- All API keys and sensitive data in environment variables
- Centralized constants and configuration
- Proper TypeScript types and interfaces
- Input validation on all forms
- User-friendly error messages
- Clean, maintainable code structure

---

## 📝 Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# API Configuration
EXPO_PUBLIC_API_BASE_URL=https://cong.adiavi.com/api

# Gemini AI API Key
EXPO_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here
```

**Important**: Never commit your `.env` file to version control. It's already in `.gitignore`.

---

## 🐛 Troubleshooting

### Common Issues

1. **"GEMINI_API_KEY is not set" warning**
   - Make sure you've created a `.env` file with your API key
   - Restart the Expo development server after adding environment variables

2. **Network errors**
   - Check that your API_BASE_URL is correct
   - Ensure your device/emulator can reach the API endpoint

3. **TypeScript errors**
   - Run `npm install` to ensure all dependencies are installed
   - Check that all imports are correct

4. **Video recording not working**
   - Ensure microphone permissions are granted (required for video with audio)
   - Check that your device supports video recording
   - Verify expo-av is properly installed

5. **Multimodal analysis not working**
   - Ensure GEMINI_API_KEY is set in `.env`
   - Check that the API key has access to Gemini's multimodal features
   - Verify network connectivity for API calls

---

## 📄 License

This project is private and proprietary.

---

## 👥 Contributors

Built for a competition by the Clarity team.

---

## 🔄 Recent Improvements

This codebase has been refactored for production readiness and enhanced with advanced features:

### Security & Code Quality
- ✅ Removed hardcoded API keys and secrets
- ✅ Implemented proper environment variable management
- ✅ Converted all JavaScript to TypeScript
- ✅ Added comprehensive input validation
- ✅ Improved error handling and user feedback
- ✅ Cleaned up debug logging
- ✅ Added centralized logging utility
- ✅ Improved code organization and structure
- ✅ Enhanced type safety throughout

### New Features
- ✅ **Video Recording**: Full video recording capability with audio (up to 60 seconds)
- ✅ **Multimodal Analysis**: Combined facial recognition, vocal tone processing, and NLP
- ✅ **Audio Analysis Service**: Dedicated service for vocal tone and speech analysis
- ✅ **TikTok-Style Interface**: Enhanced feed with vertical scrolling and full-screen cards
- ✅ **Personalized Recommendations**: AI-generated recommendations based on multimodal analysis
- ✅ **Enhanced Analytics**: Improved trend visualization and pattern detection
- ✅ **Video Upload Support**: Backend integration for video storage and analysis

---

## 🎯 How It Works

### Creating an Echo
1. **Choose Mode**: Toggle between Photo or Video mode
2. **Capture**: Take a photo or record a video (up to 60 seconds)
3. **Analysis**: AI analyzes your Echo using:
   - **Image Analysis**: Facial expressions, body language, environment
   - **Audio Analysis**: Vocal tone, pace, energy (for videos)
   - **Text Analysis**: Sentiment and emotional indicators (if notes added)
4. **Insights**: Get immediate feedback and detailed analysis
5. **Save**: Store your Echo with all analysis data

### Multimodal Analysis
The app combines insights from multiple sources:
- **Facial Recognition**: Detects emotions from facial expressions
- **Vocal Tone**: Analyzes speech patterns, tone, and energy
- **Text Sentiment**: Processes written reflections for emotional indicators
- **Combined Scoring**: Generates confidence scores and wellness metrics
- **Personalized Recommendations**: Creates actionable advice based on all data

### Viewing Your Echoes
- **TikTok-Style Feed**: Scroll through your Echoes in a vertical, full-screen format
- **Detailed Analysis**: Tap any Echo to see comprehensive breakdowns
- **Trends**: View patterns and insights in the Analytics dashboard

## 📞 Support

For issues or questions, please contact the development team.

---

## 🏆 Key Differentiators

- **Multimodal Analysis**: Unlike simple mood trackers, Clarity combines facial, vocal, and text analysis
- **Video Support**: Record and analyze video reflections, not just photos
- **Teen-Focused UX**: TikTok-style interface designed for high school students
- **Actionable Insights**: Personalized recommendations, not just data tracking
- **Production-Ready**: Secure, scalable, and well-documented codebase
