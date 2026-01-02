import ImageAnalysisService, { QuickAnalysisResult, DetailedAnalysisResult } from './ImageAnalysisService';
import AudioAnalysisService, { VocalToneAnalysis } from './AudioAnalysisService';
import Logger from '../utils/logger';

export interface MultimodalAnalysisResult {
  // Image analysis
  imageAnalysis: QuickAnalysisResult | DetailedAnalysisResult;
  
  // Audio/vocal analysis
  audioAnalysis?: VocalToneAnalysis;
  
  // Text/NLP analysis (if notes provided)
  textAnalysis?: {
    sentiment: string;
    emotionalIndicators: string[];
    keywords: string[];
    insights: string;
  };
  
  // Combined insights
  combinedInsights: {
    primaryEmotion: string;
    confidence: number;
    emotionalState: string;
    recommendations: string[];
    wellnessScore: number; // 1-10
  };
}

class MultimodalAnalysisService {
  /**
   * Performs multimodal emotion analysis combining:
   * - Facial recognition (from image/video)
   * - Vocal tone processing (from audio/video)
   * - NLP on reflection text (from user notes)
   */
  async analyzeMultimodal(
    imageUri: string,
    audioUri?: string,
    notes?: string
  ): Promise<MultimodalAnalysisResult> {
    try {
      Logger.debug('Starting multimodal analysis');
      
      // 1. Analyze image (facial recognition)
      const imageAnalysis = await ImageAnalysisService.analyzeImage(imageUri, 'detailed') as DetailedAnalysisResult;
      
      // 2. Analyze audio if provided
      let audioAnalysis: VocalToneAnalysis | undefined;
      if (audioUri) {
        audioAnalysis = await AudioAnalysisService.analyzeAudio(audioUri);
      }
      
      // 3. Analyze text if provided
      let textAnalysis;
      if (notes && notes.trim().length > 0) {
        textAnalysis = await AudioAnalysisService.analyzeTranscribedText(notes);
      }
      
      // 4. Combine insights
      const combinedInsights = this.combineInsights(imageAnalysis, audioAnalysis, textAnalysis);
      
      return {
        imageAnalysis,
        audioAnalysis,
        textAnalysis,
        combinedInsights,
      };
    } catch (error) {
      Logger.error('Error in multimodal analysis', error);
      throw error;
    }
  }

  /**
   * Combines insights from multiple modalities to provide comprehensive analysis
   */
  private combineInsights(
    imageAnalysis: DetailedAnalysisResult,
    audioAnalysis?: VocalToneAnalysis,
    textAnalysis?: { sentiment: string; emotionalIndicators: string[]; keywords: string[]; insights: string }
  ): MultimodalAnalysisResult['combinedInsights'] {
    // Start with image analysis as base
    let primaryEmotion = imageAnalysis.primaryEmotion;
    let confidence = imageAnalysis.confidence;
    let wellnessScore = this.calculateWellnessScore(imageAnalysis.intensity, imageAnalysis.confidence);
    
    // Adjust based on audio analysis if available
    if (audioAnalysis) {
      // If audio tone conflicts with image, lower confidence
      const toneEmotion = this.mapToneToEmotion(audioAnalysis.tone);
      if (toneEmotion !== primaryEmotion) {
        confidence = Math.max(5, confidence - 1);
      }
      
      // Adjust wellness score based on audio energy
      wellnessScore = (wellnessScore + (audioAnalysis.energy / 10) * 10) / 2;
    }
    
    // Adjust based on text analysis if available
    if (textAnalysis) {
      const textEmotion = this.mapSentimentToEmotion(textAnalysis.sentiment);
      if (textEmotion !== primaryEmotion) {
        confidence = Math.max(5, confidence - 1);
      }
      
      // Incorporate text emotional indicators
      const textIndicators = textAnalysis.emotionalIndicators;
      if (textIndicators.length > 0) {
        // Use text indicators to refine emotion
        const dominantTextEmotion = textIndicators[0].toLowerCase();
        if (this.isEmotionRelated(dominantTextEmotion, primaryEmotion)) {
          confidence = Math.min(10, confidence + 1);
        }
      }
    }
    
    // Generate combined recommendations
    const recommendations = this.generateCombinedRecommendations(
      imageAnalysis,
      audioAnalysis,
      textAnalysis
    );
    
    // Generate combined emotional state description
    const emotionalState = this.generateCombinedEmotionalState(
      imageAnalysis,
      audioAnalysis,
      textAnalysis
    );
    
    return {
      primaryEmotion,
      confidence: Math.round(confidence),
      emotionalState,
      recommendations,
      wellnessScore: Math.round(wellnessScore * 10) / 10,
    };
  }

  private calculateWellnessScore(intensity: number, confidence: number): number {
    // Higher intensity + confidence = better wellness (for positive emotions)
    // This is simplified - in production, would consider emotion type
    return (intensity * 0.6 + confidence * 0.4);
  }

  private mapToneToEmotion(tone: string): string {
    const toneMap: { [key: string]: string } = {
      'calm': 'calm',
      'energetic': 'excited',
      'stressed': 'anxious',
      'happy': 'happy',
      'sad': 'sad',
      'neutral': 'neutral',
    };
    return toneMap[tone.toLowerCase()] || 'neutral';
  }

  private mapSentimentToEmotion(sentiment: string): string {
    const sentimentMap: { [key: string]: string } = {
      'positive': 'happy',
      'negative': 'sad',
      'neutral': 'neutral',
    };
    return sentimentMap[sentiment.toLowerCase()] || 'neutral';
  }

  private isEmotionRelated(emotion1: string, emotion2: string): boolean {
    const relatedGroups = [
      ['happy', 'excited', 'joyful', 'energetic'],
      ['sad', 'melancholy', 'down', 'low'],
      ['calm', 'peaceful', 'relaxed', 'serene'],
      ['anxious', 'stressed', 'worried', 'nervous'],
    ];
    
    return relatedGroups.some(group => 
      group.includes(emotion1.toLowerCase()) && group.includes(emotion2.toLowerCase())
    );
  }

  private generateCombinedRecommendations(
    imageAnalysis: DetailedAnalysisResult,
    audioAnalysis?: VocalToneAnalysis,
    textAnalysis?: { sentiment: string; emotionalIndicators: string[]; keywords: string[]; insights: string }
  ): string[] {
    const recommendations: string[] = [];
    
    // Start with image-based recommendations
    if (imageAnalysis.recommendations?.immediate) {
      recommendations.push(...imageAnalysis.recommendations.immediate.slice(0, 2));
    }
    
    // Add audio-based recommendations if available
    if (audioAnalysis) {
      if (audioAnalysis.tone === 'stressed' || audioAnalysis.energy < 4) {
        recommendations.push('Consider taking a moment to breathe and relax');
      } else if (audioAnalysis.energy > 7) {
        recommendations.push('Channel your high energy into a positive activity');
      }
    }
    
    // Add text-based recommendations if available
    if (textAnalysis) {
      if (textAnalysis.sentiment === 'negative') {
        recommendations.push('Consider journaling about what\'s on your mind');
      } else if (textAnalysis.sentiment === 'positive') {
        recommendations.push('Great to see you\'re feeling positive! Keep it up');
      }
    }
    
    // Remove duplicates and limit
    return Array.from(new Set(recommendations)).slice(0, 3);
  }

  private generateCombinedEmotionalState(
    imageAnalysis: DetailedAnalysisResult,
    audioAnalysis?: VocalToneAnalysis,
    textAnalysis?: { sentiment: string; emotionalIndicators: string[]; keywords: string[]; insights: string }
  ): string {
    let state = imageAnalysis.detailedInsights?.emotionalState || 'Your emotional state appears balanced.';
    
    if (audioAnalysis) {
      state += ` Your vocal tone suggests ${audioAnalysis.tone} energy.`;
    }
    
    if (textAnalysis && textAnalysis.insights) {
      state += ` ${textAnalysis.insights}`;
    }
    
    return state;
  }
}

export default new MultimodalAnalysisService();

