import AsyncStorage from '@react-native-async-storage/async-storage';
import { CONFIG, API_ENDPOINTS, STORAGE_KEYS, ERROR_MESSAGES } from '../config/constants';
import Logger from '../utils/logger';

class JournalService {
  private async getAuthToken(): Promise<string | null> {
    try {
      const token = await AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
      return token;
    } catch (error) {
      Logger.error('Error getting auth token', error);
      return null;
    }
  }

  private async makeRequest(endpoint: string, options: RequestInit = {}): Promise<any> {
    const token = await this.getAuthToken();
    
    const response = await fetch(`${CONFIG.API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }),
        ...options.headers,
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: ERROR_MESSAGES.NETWORK_ERROR }));
      throw new Error(error.error || ERROR_MESSAGES.NETWORK_ERROR);
    }

    return response.json();
  }

  async createEntry(entryData: {
    photoUri?: string;
    videoUri?: string;
    mood?: string;
    notes?: string;
    emotions?: string[];
    primaryEmotion?: string;
    secondaryEmotion?: string;
    intensity?: number;
    insights?: string[];
    tips?: string[];
    confidence?: number;
    facialAnalysis?: string;
    moodFactors?: string;
    wellnessIndicators?: string;
    recommendations?: string[];
    quickInsight?: string;
    detailedInsights?: any;
    moodTrends?: any;
    chartData?: any;
    analysisSummary?: string;
    additionalData?: any;
  }): Promise<any> {
    try {
      Logger.debug('Creating journal entry');
      const token = await this.getAuthToken();
      
      if (!token) {
        throw new Error(ERROR_MESSAGES.AUTH_REQUIRED);
      }

      const formData = new FormData();
      
      if (entryData.photoUri) {
        formData.append('photo', {
          uri: entryData.photoUri,
          type: 'image/jpeg',
          name: 'mood-photo.jpg',
        } as any);
      }

      if (entryData.videoUri) {
        formData.append('video', {
          uri: entryData.videoUri,
          type: 'video/mp4',
          name: 'mood-video.mp4',
        } as any);
      }

      if (entryData.mood) formData.append('mood', entryData.mood);
      if (entryData.notes) formData.append('notes', entryData.notes);
      if (entryData.emotions) formData.append('emotions', JSON.stringify(entryData.emotions));
      if (entryData.primaryEmotion) formData.append('primary_emotion', entryData.primaryEmotion);
      if (entryData.secondaryEmotion) formData.append('secondary_emotion', entryData.secondaryEmotion);
      if (entryData.intensity) formData.append('intensity', entryData.intensity.toString());
      if (entryData.insights) formData.append('insights', JSON.stringify(entryData.insights));
      if (entryData.tips) formData.append('tips', JSON.stringify(entryData.tips));
      if (entryData.confidence) formData.append('confidence', entryData.confidence.toString());
      if (entryData.facialAnalysis) formData.append('facial_analysis', entryData.facialAnalysis);
      if (entryData.moodFactors) formData.append('mood_factors', entryData.moodFactors);
      if (entryData.wellnessIndicators) formData.append('wellness_indicators', entryData.wellnessIndicators);
      if (entryData.recommendations) formData.append('recommendations', JSON.stringify(entryData.recommendations));
      if (entryData.quickInsight) formData.append('quick_insight', entryData.quickInsight);
      if (entryData.detailedInsights) formData.append('detailed_insights', JSON.stringify(entryData.detailedInsights));
      if (entryData.moodTrends) formData.append('mood_trends', JSON.stringify(entryData.moodTrends));
      if (entryData.chartData) formData.append('chart_data', JSON.stringify(entryData.chartData));
      if (entryData.analysisSummary) formData.append('analysis_summary', entryData.analysisSummary);
      if (entryData.additionalData) formData.append('additional_data', JSON.stringify(entryData.additionalData));

      const response = await fetch(`${CONFIG.API_BASE_URL}${API_ENDPOINTS.JOURNAL.ENTRIES}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: ERROR_MESSAGES.NETWORK_ERROR }));
        throw new Error(error.error || ERROR_MESSAGES.NETWORK_ERROR);
      }

      return response.json();
    } catch (error) {
      Logger.error('Error creating journal entry', error);
      throw error;
    }
  }

  async getEntries(month?: string, year?: string): Promise<any> {
    try {
      let endpoint = API_ENDPOINTS.JOURNAL.ENTRIES;
      if (month && year) {
        endpoint += `?month=${month}&year=${year}`;
      }
      
      return await this.makeRequest(endpoint);
    } catch (error) {
      Logger.error('Error fetching journal entries', error);
      throw error;
    }
  }

  async getEntry(id: string): Promise<any> {
    try {
      return await this.makeRequest(API_ENDPOINTS.JOURNAL.ENTRY(id));
    } catch (error) {
      Logger.error('Error fetching journal entry', error);
      throw error;
    }
  }

  async getAnalytics(period: 'week' | 'month' = 'week'): Promise<any> {
    try {
      return await this.makeRequest(`${API_ENDPOINTS.JOURNAL.ANALYTICS}?period=${period}`);
    } catch (error) {
      Logger.error('Error fetching analytics', error);
      throw error;
    }
  }

  async deleteEntry(entryId: number): Promise<void> {
    try {
      const token = await this.getAuthToken();
      if (!token) {
        throw new Error(ERROR_MESSAGES.AUTH_REQUIRED);
      }

      const response = await fetch(`${CONFIG.API_BASE_URL}${API_ENDPOINTS.JOURNAL.ENTRY(entryId)}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: ERROR_MESSAGES.NETWORK_ERROR }));
        throw new Error(error.error || ERROR_MESSAGES.NETWORK_ERROR);
      }
    } catch (error) {
      Logger.error('Error deleting journal entry', error);
      throw error;
    }
  }

  // Mock data for development
  async getMockEntries(): Promise<any> {
    return {
      entries: [
        {
          id: '1',
          userId: 1,
          photoPath: null,
          mood: 'Happy',
          notes: 'Had a great day at work!',
          emotions: ['Joy', 'Excitement', 'Confidence'],
          primary_emotion: 'Joy',
          intensity: 8,
          insights: ['Your facial expression shows positive energy and confidence'],
          tips: ['Continue engaging in activities that bring you joy'],
          confidence: 92,
          created_at: '2024-10-27T14:30:00Z'
        },
        {
          id: '2',
          userId: 1,
          photoPath: null,
          mood: 'Calm',
          notes: 'Peaceful morning meditation',
          emotions: ['Peace', 'Contentment', 'Serenity'],
          primary_emotion: 'Peace',
          intensity: 6,
          insights: ['You appear relaxed and at ease in this moment'],
          tips: ['Practice mindfulness to maintain this calm state'],
          confidence: 88,
          created_at: '2024-10-26T09:15:00Z'
        },
        {
          id: '3',
          userId: 1,
          photoPath: null,
          mood: 'Excited',
          notes: 'Amazing concert tonight!',
          emotions: ['Excitement', 'Joy', 'Anticipation'],
          primary_emotion: 'Excitement',
          intensity: 9,
          insights: ['Your smile indicates genuine happiness and satisfaction'],
          tips: ['Share this positive energy with others around you'],
          confidence: 95,
          created_at: '2024-10-25T19:45:00Z'
        }
      ]
    };
  }

  async getMockAnalytics(): Promise<any> {
    return {
      totalEntries: 15,
      avgIntensity: 7.2,
      mostCommonEmotion: 'Happy',
      emotionCounts: {
        'Happy': 5,
        'Calm': 4,
        'Excited': 3,
        'Thoughtful': 2,
        'Grateful': 1
      },
      entries: [
        { emotion: 'Happy', intensity: 8, date: '2024-10-27', count: 1 },
        { emotion: 'Calm', intensity: 6, date: '2024-10-26', count: 1 },
        { emotion: 'Excited', intensity: 9, date: '2024-10-25', count: 1 }
      ]
    };
  }
}

export default new JournalService();
