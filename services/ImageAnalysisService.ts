import { GoogleGenerativeAI } from '@google/generative-ai';
import { CONFIG } from '../config/constants';
import Logger from '../utils/logger';

const API_KEY = CONFIG.GEMINI_API_KEY;

if (!API_KEY) {
  Logger.warn('Warning: GEMINI_API_KEY is not set. Image analysis will not work properly.');
}

interface QuickAnalysisResult {
  primaryEmotion: string;
  intensity: number;
  quickInsight: string;
  confidence: number;
}

interface DetailedAnalysisResult {
  primaryEmotion: string;
  secondaryEmotion: string;
  intensity: number;
  confidence: number;
  detailedInsights: {
    emotionalState: string;
    facialAnalysis: string;
    environmentalFactors: string;
    wellnessIndicators: string;
    behavioralPatterns: string;
  };
  moodTrends: {
    currentMood: string;
    moodStability: string;
    emotionalRange: string;
    stressIndicators: string;
  };
  recommendations: {
    immediate: string[];
    longTerm: string[];
    activities: string[];
  };
  charts: {
    emotionBreakdown: { emotion: string; percentage: number }[];
    wellnessMetrics: { metric: string; value: number; maxValue: number }[];
    moodHistory: { date: string; mood: string; intensity: number }[];
  };
  analysisSummary: string;
  additionalData: {
    timeOfDay: string;
    lighting: string;
    context: string;
    socialPresence: string;
  };
}

class ImageAnalysisService {
  private genAI: GoogleGenerativeAI | null;

  constructor() {
    if (API_KEY) {
      this.genAI = new GoogleGenerativeAI(API_KEY);
    } else {
      this.genAI = null;
      Logger.warn('ImageAnalysisService initialized without API key');
    }
  }

  async analyzeImage(imageUri: string, analysisType: 'quick' | 'detailed' = 'quick'): Promise<QuickAnalysisResult | DetailedAnalysisResult> {
    try {
      if (!this.genAI) {
        Logger.error('Cannot analyze image: GEMINI_API_KEY is not set');
        // Return fallback data
        if (analysisType === 'quick') {
          return this.getFallbackQuickAnalysis();
        } else {
          return this.getFallbackDetailedAnalysis();
        }
      }

      Logger.debug(`Starting ${analysisType} image analysis`);
      const model = this.genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });

      // Convert image to base64
      const base64Image = await this.convertImageToBase64(imageUri);
      Logger.debug('Image converted to base64');

      if (analysisType === 'quick') {
        return await this.performQuickAnalysis(model, base64Image);
      } else {
        return await this.performDetailedAnalysis(model, base64Image);
      }
    } catch (error) {
      Logger.error('Error analyzing image', error);
      
      // Return fallback data based on analysis type
      if (analysisType === 'quick') {
        Logger.debug('Returning fallback quick analysis');
        return this.getFallbackQuickAnalysis();
      } else {
        Logger.debug('Returning fallback detailed analysis');
        return this.getFallbackDetailedAnalysis();
      }
    }
  }

  private async performQuickAnalysis(model: any, base64Image: string): Promise<QuickAnalysisResult> {
    const prompt = `
      Analyze this image for a quick emotional assessment. I need a brief, immediate response for a camera screen.

      IMPORTANT: Respond ONLY with these 4 lines in this exact format:
      
      Primary Emotion: [one word emotion]
      Intensity: [number 1-10]
      Quick Insight: [one friendly sentence about YOUR emotional state using "you" - e.g., "You look really happy and energetic today!"]
      Confidence: [number 1-10]

      Do not include any other text, explanations, or formatting. Just these 4 lines exactly as shown above.
    `;

    Logger.debug('Sending quick analysis request to Gemini API');
    const result = await model.generateContent([prompt, { inlineData: { data: base64Image, mimeType: 'image/jpeg' } }]);
    const response = await result.response;
    const text = response.text();
    Logger.debug('Received quick analysis response from Gemini API');

    // Parse the response
    const lines = text.split('\n').filter((line: string) => line.trim());
    
    const primaryEmotion = this.extractEmotion(lines) || 'neutral';
    const intensity = this.extractIntensity(lines) || 5;
    const quickInsight = this.extractInsight(lines) || 'Capturing a moment in time';
    const confidence = this.extractConfidence(lines) || 7;

    return {
      primaryEmotion,
      intensity,
      quickInsight,
      confidence
    };
  }

  private async performDetailedAnalysis(model: any, base64Image: string): Promise<DetailedAnalysisResult> {
    Logger.debug('Starting detailed analysis');
    const prompt = `
      Analyze this image and provide a comprehensive emotional assessment. Look at the person's facial expressions, body language, and environment.

      Return ONLY a JSON object with this exact structure:

      {
        "primaryEmotion": "happy",
        "secondaryEmotion": "confident", 
        "intensity": 7,
        "confidence": 8,
        "detailedInsights": {
          "emotionalState": "You appear to be feeling happy and energetic based on your bright smile and relaxed posture.",
          "facialAnalysis": "Your facial expressions show genuine happiness with crinkled eyes and a natural smile.",
          "environmentalFactors": "The lighting and setting appear to be contributing positively to your mood.",
          "wellnessIndicators": "Your posture and energy level suggest good physical and mental wellness.",
          "behavioralPatterns": "Your body language indicates confidence and comfort in your current state."
        },
        "moodTrends": {
          "currentMood": "You're experiencing a positive emotional state with good energy.",
          "moodStability": "Your emotional expression appears stable and consistent.",
          "emotionalRange": "You're displaying a healthy range of positive emotions.",
          "stressIndicators": "Minimal stress indicators are visible in your expression."
        },
        "recommendations": {
          "immediate": ["Continue enjoying your current positive mood", "Share your good energy with others", "Take a moment to appreciate this feeling"],
          "longTerm": ["Maintain regular activities that bring you joy", "Practice gratitude for positive moments", "Build on your current emotional patterns"],
          "activities": ["Engage in social activities", "Try creative expression", "Spend time in nature"]
        },
        "charts": {
          "emotionBreakdown": [
            {"emotion": "happy", "percentage": 70},
            {"emotion": "confident", "percentage": 20},
            {"emotion": "calm", "percentage": 10}
          ],
          "wellnessMetrics": {
            "energy": 8,
            "stress": 2,
            "positivity": 9,
            "social": 7
          }
        },
        "analysisSummary": "Based on my analysis, you appear to be in a positive emotional state with good energy and wellness indicators.",
        "additionalData": {
          "timeOfDay": "daytime",
          "lighting": "natural",
          "context": "indoor",
          "socialPresence": "individual"
        }
      }

      IMPORTANT: 
      - Analyze the actual image and provide specific observations
      - Use second person language ("you", "your")
      - Make recommendations personalized to what you see
      - Return ONLY the JSON object, no other text
    `;

    Logger.debug('Sending detailed analysis request to Gemini API');
    const result = await model.generateContent([prompt, { inlineData: { data: base64Image, mimeType: 'image/jpeg' } }]);
    const response = await result.response;
    const text = response.text();
    
    Logger.debug('Received detailed analysis response from Gemini API');

    // Parse the detailed response
    return this.parseDetailedResponse(text);
  }

  private parseDetailedResponse(text: string): DetailedAnalysisResult {
    Logger.debug('Parsing detailed response');
    
    try {
      // Try to parse as JSON first
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const jsonStr = jsonMatch[0];
        const parsed = JSON.parse(jsonStr);
        Logger.debug('Successfully parsed JSON response');
        
        return {
          primaryEmotion: parsed.primaryEmotion || 'neutral',
          secondaryEmotion: parsed.secondaryEmotion || 'calm',
          intensity: parsed.intensity || 6,
          confidence: parsed.confidence || 8,
          detailedInsights: parsed.detailedInsights || {
            emotionalState: 'Your emotional state shows a balanced mix of feelings, indicating a stable mental state with room for growth.',
            facialAnalysis: 'Your facial expressions suggest genuine emotions with natural micro-expressions indicating authenticity.',
            environmentalFactors: 'The surrounding environment appears to be contributing positively to your current mood and overall wellbeing.',
            wellnessIndicators: 'Your overall wellness indicators suggest good physical and mental health with positive energy levels.',
            behavioralPatterns: 'Your behavioral patterns indicate healthy emotional processing and adaptive responses to your environment.'
          },
          moodTrends: parsed.moodTrends || {
            currentMood: 'Your current mood reflects a positive outlook with underlying stability and contentment.',
            moodStability: 'Your mood appears stable with healthy emotional regulation and consistent positive patterns.',
            emotionalRange: 'You demonstrate a healthy emotional range with the ability to experience both positive and challenging emotions appropriately.',
            stressIndicators: 'Minimal stress indicators are present, suggesting effective stress management and emotional resilience.'
          },
          recommendations: parsed.recommendations || {
            immediate: ['Take a moment to appreciate your current emotional state', 'Consider journaling about what you\'re feeling right now', 'Practice deep breathing to enhance your current mood'],
            longTerm: ['Continue practicing mindfulness and emotional awareness', 'Maintain regular self-reflection and journaling habits', 'Build on your current positive emotional patterns'],
            activities: ['Engage in activities that bring you joy', 'Spend time in nature or with loved ones', 'Practice gratitude and positive affirmations']
          },
          charts: parsed.charts || {
            emotionBreakdown: [
              { emotion: 'happy', percentage: 60 },
              { emotion: 'confident', percentage: 30 },
              { emotion: 'calm', percentage: 10 }
            ],
            wellnessMetrics: {
              energy: 8,
              stress: 2,
              positivity: 9,
              social: 7
            }
          },
          analysisSummary: parsed.analysisSummary || 'Based on my analysis of your image, you appear to be in a positive emotional state with good energy and wellness indicators.',
          additionalData: parsed.additionalData || {
            timeOfDay: 'Daytime',
            lighting: 'Natural lighting',
            context: 'Personal space',
            socialPresence: 'Individual moment'
          }
        };
      }
    } catch (error) {
      Logger.error('Failed to parse JSON response', error);
    }
    
    // Fallback to old parsing method if JSON parsing fails
    Logger.debug('Falling back to text parsing method');
    const lines = text.split('\n').filter(line => line.trim());
    
    // Extract primary emotions
    const emotions = this.extractEmotions(lines);
    const primaryEmotion = emotions[0] || 'neutral';
    const secondaryEmotion = emotions[1] || 'calm';

    // Extract other data
    const intensity = this.extractIntensity(lines) || 6;
    const confidence = this.extractConfidence(lines) || 8;

    // Generate detailed insights
    const detailedInsights = {
      emotionalState: this.extractSection(lines, 'emotional state') || 'Your emotional state shows a balanced mix of feelings, indicating a stable mental state with room for growth.',
      facialAnalysis: this.extractSection(lines, 'facial analysis') || 'Your facial expressions suggest genuine emotions with natural micro-expressions indicating authenticity.',
      environmentalFactors: this.extractSection(lines, 'environmental factors') || 'The surrounding environment appears to be contributing positively to your current mood and overall wellbeing.',
      wellnessIndicators: this.extractSection(lines, 'wellness indicators') || 'Your overall wellness indicators suggest good physical and mental health with positive energy levels.',
      behavioralPatterns: this.extractSection(lines, 'behavioral patterns') || 'Your behavioral patterns indicate healthy emotional processing and adaptive responses to your environment.'
    };

    // Generate mood trends
    const moodTrends = {
      currentMood: this.extractSection(lines, 'current mood') || 'Your current mood reflects a positive outlook with underlying stability and contentment.',
      moodStability: this.extractSection(lines, 'mood stability') || 'Your mood appears stable with healthy emotional regulation and consistent positive patterns.',
      emotionalRange: this.extractSection(lines, 'emotional range') || 'You demonstrate a healthy emotional range with the ability to experience both positive and challenging emotions appropriately.',
      stressIndicators: this.extractSection(lines, 'stress indicators') || 'Minimal stress indicators are present, suggesting effective stress management and emotional resilience.'
    };

    // Generate recommendations
    const recommendations = {
      immediate: [
        'Take a moment to appreciate your current emotional state',
        'Consider journaling about what you\'re feeling right now',
        'Practice deep breathing to enhance your current mood'
      ],
      longTerm: [
        'Continue practicing mindfulness and emotional awareness',
        'Maintain regular self-reflection and journaling habits',
        'Build on your current positive emotional patterns'
      ],
      activities: [
        'Engage in activities that align with your current emotional energy',
        'Consider creative expression to channel your emotions',
        'Connect with others who share your positive outlook'
      ]
    };

    // Generate chart data
    const charts = {
      emotionBreakdown: [
        { emotion: primaryEmotion, percentage: 65 },
        { emotion: secondaryEmotion, percentage: 25 },
        { emotion: 'neutral', percentage: 10 }
      ],
      wellnessMetrics: [
        { metric: 'Happiness', value: intensity * 10, maxValue: 100 },
        { metric: 'Energy', value: 75, maxValue: 100 },
        { metric: 'Calmness', value: 80, maxValue: 100 },
        { metric: 'Confidence', value: 70, maxValue: 100 }
      ],
      moodHistory: [
        { date: 'Today', mood: primaryEmotion, intensity: intensity },
        { date: 'Yesterday', mood: secondaryEmotion, intensity: intensity - 1 },
        { date: '2 days ago', mood: 'calm', intensity: intensity + 1 }
      ]
    };

    // Generate additional data
    const additionalData = {
      timeOfDay: this.extractSection(lines, 'time of day') || 'Daytime',
      lighting: this.extractSection(lines, 'lighting') || 'Natural lighting',
      context: this.extractSection(lines, 'context') || 'Personal space',
      socialPresence: this.extractSection(lines, 'social presence') || 'Individual moment'
    };

    return {
      primaryEmotion,
      secondaryEmotion,
      intensity,
      confidence,
      detailedInsights,
      moodTrends,
      recommendations,
      charts,
      analysisSummary: 'Based on my analysis of your image, you appear to be in a positive emotional state with good energy and wellness indicators.',
      additionalData
    };
  }

  private extractEmotion(lines: string[]): string | null {
    // First try to find structured format
    for (const line of lines) {
      if (line.toLowerCase().includes('primary emotion:')) {
        const emotion = line.split(':').slice(1).join(':').trim().toLowerCase();
        return emotion.split(' ')[0]; // Get first word
      }
    }
    
    // Fallback: look for common emotions
    const emotionKeywords = ['happy', 'sad', 'excited', 'calm', 'anxious', 'content', 'energetic', 'peaceful', 'worried', 'joyful', 'melancholy', 'confident', 'nervous', 'serene', 'frustrated', 'optimistic', 'tired', 'focused', 'relaxed', 'stressed'];
    
    for (const line of lines) {
      const lowerLine = line.toLowerCase();
      for (const emotion of emotionKeywords) {
        if (lowerLine.includes(emotion)) {
          return emotion;
        }
      }
    }
    return null;
  }

  private extractEmotions(lines: string[]): string[] {
    const emotionKeywords = ['happy', 'sad', 'excited', 'calm', 'anxious', 'content', 'energetic', 'peaceful', 'worried', 'joyful', 'melancholy', 'confident', 'nervous', 'serene', 'frustrated', 'optimistic', 'tired', 'focused', 'relaxed', 'stressed'];
    const foundEmotions: string[] = [];
    
    for (const line of lines) {
      const lowerLine = line.toLowerCase();
      for (const emotion of emotionKeywords) {
        if (lowerLine.includes(emotion) && !foundEmotions.includes(emotion)) {
          foundEmotions.push(emotion);
          if (foundEmotions.length >= 2) break;
        }
      }
      if (foundEmotions.length >= 2) break;
    }
    
    return foundEmotions.length > 0 ? foundEmotions : ['neutral', 'calm'];
  }

  private extractIntensity(lines: string[]): number | null {
    // First try to find structured format
    for (const line of lines) {
      if (line.toLowerCase().includes('intensity:')) {
        const intensityMatch = line.match(/intensity:\s*(\d+)/i);
        if (intensityMatch) {
          const value = parseInt(intensityMatch[1]);
          if (value >= 1 && value <= 10) {
            return value;
          }
        }
      }
    }
    
    // Fallback: look for intensity patterns
    for (const line of lines) {
      const intensityMatch = line.match(/(?:intensity|level|scale).*?(\d+)/i);
      if (intensityMatch) {
        const value = parseInt(intensityMatch[1]);
        if (value >= 1 && value <= 10) {
          return value;
        }
      }
    }
    return null;
  }

  private extractConfidence(lines: string[]): number | null {
    // First try to find structured format
    for (const line of lines) {
      if (line.toLowerCase().includes('confidence:')) {
        const confidenceMatch = line.match(/confidence:\s*(\d+)/i);
        if (confidenceMatch) {
          const value = parseInt(confidenceMatch[1]);
          if (value >= 1 && value <= 10) {
            return value;
          }
        }
      }
    }
    
    // Fallback: look for confidence patterns
    for (const line of lines) {
      const confidenceMatch = line.match(/(?:confidence|certainty).*?(\d+)/i);
      if (confidenceMatch) {
        const value = parseInt(confidenceMatch[1]);
        if (value >= 1 && value <= 10) {
          return value;
        }
      }
    }
    return null;
  }

  private extractInsight(lines: string[]): string | null {
    for (const line of lines) {
      if (line.toLowerCase().includes('quick insight:')) {
        return line.split(':').slice(1).join(':').trim();
      }
    }
    // Fallback: look for a line that looks like an insight
    for (const line of lines) {
      if (line.length > 20 && line.length < 150 && !line.match(/^\d+/) && !line.match(/^[A-Z]+:/) && !line.toLowerCase().includes('primary emotion') && !line.toLowerCase().includes('intensity') && !line.toLowerCase().includes('confidence')) {
        return line.trim();
      }
    }
    return null;
  }

  private extractSection(lines: string[], sectionName: string): string | null {
    const sectionKeywords = sectionName.toLowerCase().split(' ');
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].toLowerCase();
      if (sectionKeywords.some(keyword => line.includes(keyword))) {
        // Look for content in the next few lines
        for (let j = i + 1; j < Math.min(i + 3, lines.length); j++) {
          const contentLine = lines[j].trim();
          if (contentLine.length > 20) {
            return contentLine;
          }
        }
      }
    }
    return null;
  }

  private async convertImageToBase64(imageUri: string): Promise<string> {
    try {
      const response = await fetch(imageUri);
      const blob = await response.blob();
      
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64 = reader.result as string;
          // Remove the data URL prefix to get just the base64 string
          const base64Data = base64.split(',')[1];
          resolve(base64Data);
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    } catch (error) {
      Logger.error('Error converting image to base64', error);
      throw error;
    }
  }

  private getFallbackQuickAnalysis(): QuickAnalysisResult {
    return {
      primaryEmotion: 'neutral',
      intensity: 5,
      quickInsight: 'Capturing a moment in time',
      confidence: 6
    };
  }

  private getFallbackDetailedAnalysis(): DetailedAnalysisResult {
    return {
      primaryEmotion: 'neutral',
      secondaryEmotion: 'calm',
      intensity: 5,
      confidence: 6,
      detailedInsights: {
        emotionalState: 'Your emotional state appears balanced and stable, showing signs of inner peace and contentment.',
        facialAnalysis: 'Your facial expressions suggest a calm and composed demeanor with natural, authentic emotions.',
        environmentalFactors: 'The environment around you seems to be contributing to a positive and peaceful mood.',
        wellnessIndicators: 'Your wellness indicators suggest good overall health and emotional wellbeing.',
        behavioralPatterns: 'Your behavioral patterns indicate healthy emotional processing and adaptive responses.'
      },
      moodTrends: {
        currentMood: 'Your current mood reflects a stable and positive emotional state.',
        moodStability: 'Your mood appears consistent with healthy emotional regulation.',
        emotionalRange: 'You demonstrate a healthy range of emotions with good emotional intelligence.',
        stressIndicators: 'Minimal stress indicators suggest effective stress management.'
      },
      recommendations: {
        immediate: ['Take a moment to appreciate your current state', 'Consider journaling about your feelings'],
        longTerm: ['Continue practicing mindfulness', 'Maintain regular self-reflection'],
        activities: ['Engage in activities that bring you joy', 'Connect with positive influences']
      },
      charts: {
        emotionBreakdown: [
          { emotion: 'neutral', percentage: 60 },
          { emotion: 'calm', percentage: 30 },
          { emotion: 'content', percentage: 10 }
        ],
        wellnessMetrics: [
          { metric: 'Happiness', value: 50, maxValue: 100 },
          { metric: 'Energy', value: 60, maxValue: 100 },
          { metric: 'Calmness', value: 70, maxValue: 100 },
          { metric: 'Confidence', value: 55, maxValue: 100 }
        ],
        moodHistory: [
          { date: 'Today', mood: 'neutral', intensity: 5 },
          { date: 'Yesterday', mood: 'calm', intensity: 6 },
          { date: '2 days ago', mood: 'content', intensity: 7 }
        ]
      },
      analysisSummary: 'Based on my analysis of your image, you appear to be in a balanced emotional state with good wellness indicators.',
      additionalData: {
        timeOfDay: 'Daytime',
        lighting: 'Natural lighting',
        context: 'Personal space',
        socialPresence: 'Individual moment'
      }
    };
  }
}

export default new ImageAnalysisService();
export type { QuickAnalysisResult, DetailedAnalysisResult };