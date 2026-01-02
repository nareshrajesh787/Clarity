import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
  Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import JournalService from '../services/JournalService';

const { width, height } = Dimensions.get('window');

interface AnalyticsScreenProps {
  onNavigateToCamera: () => void;
  onNavigateToCalendar: () => void;
  onNavigateToSettings: () => void;
}

interface MoodData {
  day: string;
  mood: string;
  emoji: string;
  score: number;
}

interface WeeklyStats {
  totalEntries: number;
  averageMood: number;
  mostCommonMood: string;
  streak: number;
}

export default function AnalyticsScreen({ onNavigateToCamera, onNavigateToCalendar, onNavigateToSettings }: AnalyticsScreenProps) {
  const insets = useSafeAreaInsets();
  const [selectedPeriod, setSelectedPeriod] = useState('week');
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, [selectedPeriod]);


  const loadAnalytics = async () => {
    try {
      setLoading(true);
      // Try to get real entries first to calculate analytics
      const entriesResponse = await JournalService.getEntries();
      const entries = entriesResponse?.entries || [];
      
      if (entries.length > 0) {
        // Calculate real analytics from entries
        const calculatedAnalytics = calculateAnalyticsFromEntries(entries, selectedPeriod);
        setAnalyticsData(calculatedAnalytics);
      } else {
        // Fallback to API analytics or mock data
        try {
          const response = await JournalService.getAnalytics(selectedPeriod as 'week' | 'month');
          setAnalyticsData(response);
        } catch (error) {
          const response = await JournalService.getMockAnalytics();
          setAnalyticsData(response);
        }
      }
    } catch (error) {
      // Fallback to mock data if everything fails
      const response = await JournalService.getMockAnalytics();
      setAnalyticsData(response);
    } finally {
      setLoading(false);
    }
  };

  const calculateAnalyticsFromEntries = (entries: any[], period: string) => {
    // Filter entries by period
    const now = new Date();
    const periodStart = new Date();
    if (period === 'week') {
      periodStart.setDate(now.getDate() - 7);
    } else {
      periodStart.setMonth(now.getMonth() - 1);
    }

    const filteredEntries = entries.filter((entry: any) => {
      const entryDate = new Date(entry.created_at);
      return entryDate >= periodStart;
    });

    // Calculate statistics
    const totalEntries = filteredEntries.length;
    const intensities = filteredEntries
      .map((e: any) => e.intensity || 5)
      .filter((i: number) => !isNaN(i));
    const avgIntensity = intensities.length > 0
      ? intensities.reduce((a: number, b: number) => a + b, 0) / intensities.length
      : 0;

    // Count emotions
    const emotionCounts: { [key: string]: number } = {};
    filteredEntries.forEach((entry: any) => {
      const emotion = entry.primary_emotion || entry.mood || 'neutral';
      emotionCounts[emotion] = (emotionCounts[emotion] || 0) + 1;
    });
    const mostCommonEmotion = Object.keys(emotionCounts).reduce((a, b) =>
      emotionCounts[a] > emotionCounts[b] ? a : b, 'neutral'
    );

    // Calculate streak
    const sortedEntries = [...filteredEntries].sort((a: any, b: any) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
    let streak = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);
    
    for (const entry of sortedEntries) {
      const entryDate = new Date(entry.created_at);
      entryDate.setHours(0, 0, 0, 0);
      const daysDiff = Math.floor((currentDate.getTime() - entryDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysDiff === streak) {
        streak++;
        currentDate = new Date(entryDate);
        currentDate.setDate(currentDate.getDate() - 1);
      } else if (daysDiff > streak) {
        break;
      }
    }

    // Generate mood data for chart (last 7 days)
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      date.setHours(0, 0, 0, 0);
      return date;
    });

    const moodData = last7Days.map((date) => {
      const dayEntries = filteredEntries.filter((entry: any) => {
        const entryDate = new Date(entry.created_at);
        entryDate.setHours(0, 0, 0, 0);
        return entryDate.getTime() === date.getTime();
      });

      if (dayEntries.length > 0) {
        const avgIntensity = dayEntries.reduce((sum: number, e: any) => 
          sum + (e.intensity || 5), 0) / dayEntries.length;
        return {
          date: date.toISOString(),
          emotion: dayEntries[0].primary_emotion || dayEntries[0].mood || 'neutral',
          intensity: Math.round(avgIntensity),
          count: dayEntries.length
        };
      }
      return null;
    }).filter(Boolean);

    return {
      totalEntries,
      avgIntensity: Math.round(avgIntensity * 10) / 10,
      mostCommonEmotion: mostCommonEmotion.charAt(0).toUpperCase() + mostCommonEmotion.slice(1),
      streak,
      entries: moodData,
      emotionCounts,
    };
  };

  // Generate mood data from analytics
  const getMoodEmoji = (mood: string): string => {
    const emojiMap: { [key: string]: string } = {
      'happy': '😊', 'sad': '😢', 'excited': '🤩', 'calm': '😌', 'anxious': '😰',
      'confident': '😎', 'thoughtful': '🤔', 'grateful': '🙏', 'frustrated': '😤',
      'peaceful': '😇', 'energetic': '⚡', 'melancholy': '😔', 'optimistic': '😄',
      'worried': '😟', 'content': '😊', 'angry': '😠', 'hopeful': '🌟',
      'lonely': '😞', 'proud': '🦁', 'overwhelmed': '😵', 'neutral': '😐'
    };
    if (!mood) return '😊';
    return emojiMap[mood.toLowerCase()] || '😊';
  };


  const moodData: MoodData[] = (analyticsData?.entries || []).slice(0, 7).map((entry: any, index: number) => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const entryDate = entry.date ? new Date(entry.date) : new Date();
    const dayIndex = entryDate.getDay();
    const dayName = days[dayIndex] || days[index] || `Day ${index + 1}`;
    return {
      day: dayName,
      mood: entry.emotion || 'Neutral',
      emoji: getMoodEmoji(entry.emotion || 'Neutral'),
      score: entry.intensity || 5
    };
  }) || [];


  const weeklyStats: WeeklyStats = {
    totalEntries: analyticsData?.totalEntries || 0,
    averageMood: analyticsData?.avgIntensity || 0,
    mostCommonMood: analyticsData?.mostCommonEmotion || 'Neutral',
    streak: analyticsData?.streak || 0,
  };

  // Generate real insights from data
  const generateInsights = () => {
    const insights = [];
    
    if (analyticsData?.streak != null && analyticsData.streak > 0) {
      insights.push({
        icon: 'local-fire-department',
        text: `Great job! You've maintained a ${analyticsData.streak}-day logging streak. Keep it up!`
      });
    }

    if (analyticsData?.avgIntensity && analyticsData.avgIntensity >= 7) {
      insights.push({
        icon: 'trending-up',
        text: `You're feeling positive! Your average mood score is ${analyticsData.avgIntensity.toFixed(1)}/10 this ${selectedPeriod}.`
      });
    } else if (analyticsData?.avgIntensity && analyticsData.avgIntensity < 5) {
      insights.push({
        icon: 'favorite',
        text: `Your mood has been lower lately. Consider trying some of the recommended activities.`
      });
    }

    if (analyticsData?.totalEntries && analyticsData.totalEntries >= 7) {
      insights.push({
        icon: 'lightbulb',
        text: `You've logged ${analyticsData.totalEntries} entries this ${selectedPeriod}. Consistency is key to understanding your patterns!`
      });
    }

    if (analyticsData?.mostCommonEmotion) {
      insights.push({
        icon: 'psychology',
        text: `Your most common emotion is ${analyticsData.mostCommonEmotion}. This gives you insight into your emotional baseline.`
      });
    }

    // Default insights if no data
    if (insights.length === 0) {
      insights.push({
        icon: 'lightbulb',
        text: 'Start logging your Echoes to see personalized insights and track your emotional patterns over time.'
      });
    }

    return insights;
  };

  const renderMoodBar = (data: MoodData) => {
    const barHeight = (data.score / 10) * 50; // Scale to max 50px height
    return (
      <View key={data.day} style={styles.moodBarContainer}>
        <View style={styles.moodBarWrapper}>
          <View style={[styles.moodBar, { height: barHeight }]} />
        </View>
        <Text style={styles.dayLabel}>{data.day}</Text>
        <Text style={styles.scoreText}>{data.score}</Text>
      </View>
    );
  };

  const renderStatCard = (title: string, value: string, subtitle: string, icon: string) => (
    <View style={styles.statCard}>
      <View style={styles.statIconContainer}>
        <MaterialIcons name={icon as any} size={24} color="#8B5CF6" />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statTitle}>{title}</Text>
      <Text style={styles.statSubtitle}>{subtitle}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <View style={styles.headerSpacer} />
        <Text style={styles.headerTitle}>Analytics</Text>
        <TouchableOpacity style={styles.settingsButton}>
          <MaterialIcons name="settings" size={24} color="#8B5CF6" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Period Selector */}
        <View style={styles.periodSelector}>
          <TouchableOpacity 
            style={[styles.periodButton, selectedPeriod === 'week' && styles.selectedPeriod]}
            onPress={() => setSelectedPeriod('week')}
          >
            <Text style={[styles.periodText, selectedPeriod === 'week' && styles.selectedPeriodText]}>
              Week
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.periodButton, selectedPeriod === 'month' && styles.selectedPeriod]}
            onPress={() => setSelectedPeriod('month')}
          >
            <Text style={[styles.periodText, selectedPeriod === 'month' && styles.selectedPeriodText]}>
              Month
            </Text>
          </TouchableOpacity>
        </View>


        {/* Mood Chart */}
        <View style={styles.chartSection}>
          <Text style={styles.sectionTitle}>Mood Trends</Text>
          <View style={styles.chartContainer}>
            <View style={styles.chartBars}>
              {moodData.map(renderMoodBar)}
            </View>
          </View>
        </View>

        {/* Statistics Cards */}
        <View style={styles.statsSection}>
          <Text style={styles.sectionTitle}>This Week</Text>
          <View style={styles.statsGrid}>
            {renderStatCard('Total Entries', weeklyStats.totalEntries.toString(), 'mood logs', 'note-add')}
            {renderStatCard('Average Mood', weeklyStats.averageMood.toFixed(1), 'out of 10', 'trending-up')}
            {renderStatCard('Most Common', weeklyStats.mostCommonMood, 'mood type', 'favorite')}
            {renderStatCard('Current Streak', `${weeklyStats.streak} days`, 'logging streak', 'local-fire-department')}
          </View>
        </View>

        {/* Insights Section */}
        <View style={styles.insightsSection}>
          <Text style={styles.sectionTitle}>Insights</Text>
          {generateInsights().map((insight, index) => (
            <View key={index} style={styles.insightCard}>
              <MaterialIcons name={insight.icon as any} size={20} color="#8B5CF6" />
              <Text style={styles.insightText}>{insight.text}</Text>
            </View>
          ))}
        </View>

        {/* Goals Section */}
        <View style={styles.goalsSection}>
          <Text style={styles.sectionTitle}>Goals & Achievements</Text>
          <View style={styles.goalCard}>
            <View style={styles.goalHeader}>
              <Text style={styles.goalTitle}>Weekly Goal</Text>
              <Text style={styles.goalProgress}>
                {Math.min(weeklyStats.totalEntries, 7)}/7 days
              </Text>
            </View>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { 
                width: `${Math.min((weeklyStats.totalEntries / 7) * 100, 100)}%` 
              }]} />
            </View>
            <Text style={styles.goalSubtext}>
              {weeklyStats.totalEntries >= 7 
                ? '✅ Goal completed!' 
                : `${7 - weeklyStats.totalEntries} more days to go!`}
            </Text>
          </View>
          
          {weeklyStats.streak > 0 && (
            <View style={styles.achievementCard}>
              <MaterialIcons name="emoji-events" size={24} color="#8B5CF6" />
              <View style={styles.achievementText}>
                <Text style={styles.achievementTitle}>
                  {weeklyStats.streak >= 7 ? 'Consistency Champion' : 'Building Consistency'}
                </Text>
                <Text style={styles.achievementDesc}>
                  Logged mood for {weeklyStats.streak} consecutive day{weeklyStats.streak !== 1 ? 's' : ''}
                </Text>
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Bottom Taskbar */}
      <View style={styles.taskbar}>
        <TouchableOpacity style={styles.taskbarItem} onPress={onNavigateToCamera}>
          <MaterialIcons name="home" size={26} color="#8E8E93" />
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.taskbarItem} onPress={onNavigateToCalendar}>
          <MaterialIcons name="event" size={26} color="#8E8E93" />
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.taskbarItem}>
          <MaterialIcons name="assessment" size={26} color="#8B5CF6" />
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.taskbarItem} onPress={onNavigateToSettings}>
          <MaterialIcons name="settings" size={26} color="#8E8E93" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1e1e1e',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 15,
    backgroundColor: '#1e1e1e',
  },
  headerSpacer: {
    width: 40,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
  },
  settingsButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  periodSelector: {
    flexDirection: 'row',
    backgroundColor: '#2C2C2E',
    borderRadius: 12,
    padding: 4,
    marginBottom: 24,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
  },
  selectedPeriod: {
    backgroundColor: '#8B5CF6',
  },
  periodText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#8E8E93',
  },
  selectedPeriodText: {
    color: '#fff',
  },
  chartSection: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 15,
  },
  chartContainer: {
    backgroundColor: '#2C2C2E',
    borderRadius: 12,
    padding: 40,
  },
  chartBars: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 70,
  },
  moodBarContainer: {
    alignItems: 'center',
    flex: 1,
  },
  moodBarWrapper: {
    height: 50,
    justifyContent: 'flex-end',
    marginBottom: 10,
  },
  moodBar: {
    width: 16,
    backgroundColor: '#8B5CF6',
    borderRadius: 8,
    minHeight: 2,
  },
  dayLabel: {
    fontSize: 12,
    color: '#8E8E93',
    fontWeight: '500',
    marginBottom: 2,
  },
  scoreText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#8B5CF6',
  },
  statsSection: {
    marginBottom: 30,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    backgroundColor: '#2C2C2E',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
  },
  statIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(139,92,246,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
  },
  statTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 2,
  },
  statSubtitle: {
    fontSize: 12,
    color: '#8E8E93',
    textAlign: 'center',
  },
  insightsSection: {
    marginBottom: 30,
  },
  insightCard: {
    flexDirection: 'row',
    backgroundColor: '#2C2C2E',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    alignItems: 'flex-start',
  },
  insightText: {
    flex: 1,
    fontSize: 14,
    color: '#fff',
    marginLeft: 12,
    lineHeight: 20,
  },
  goalsSection: {
    marginBottom: 30,
  },
  goalCard: {
    backgroundColor: '#2C2C2E',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  goalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  goalProgress: {
    fontSize: 14,
    fontWeight: '500',
    color: '#8B5CF6',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#3A3A3C',
    borderRadius: 4,
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#8B5CF6',
    borderRadius: 4,
  },
  goalSubtext: {
    fontSize: 12,
    color: '#8B5CF6',
    fontWeight: '500',
  },
  achievementCard: {
    flexDirection: 'row',
    backgroundColor: '#2C2C2E',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  achievementText: {
    flex: 1,
    marginLeft: 12,
  },
  achievementTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 2,
  },
  achievementDesc: {
    fontSize: 14,
    color: '#8E8E93',
  },
  taskbar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
    backgroundColor: '#1e1e1e',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#3A3A3C',
    paddingHorizontal: 40,
  },
  taskbarItem: {
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 30,
  },
});
