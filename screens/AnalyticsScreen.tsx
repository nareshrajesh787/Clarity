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
      // Use real API call to fetch analytics data
      const response = await JournalService.getAnalytics(selectedPeriod as 'week' | 'month');
      setAnalyticsData(response);
    } catch (error) {
      console.error('Error loading analytics:', error);
      // Fallback to mock data if API fails
      const response = await JournalService.getMockAnalytics();
      setAnalyticsData(response);
    } finally {
      setLoading(false);
    }
  };

  // Generate mood data from analytics
  const moodData: MoodData[] = analyticsData?.entries?.slice(0, 7).map((entry: any, index: number) => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return {
      day: days[index] || `Day ${index + 1}`,
      mood: entry.emotion || 'Neutral',
      emoji: '😊', // Default emoji since we removed emojis
      score: entry.intensity || 5
    };
  }) || [];

  const weeklyStats: WeeklyStats = {
    totalEntries: analyticsData?.totalEntries || 0,
    averageMood: analyticsData?.avgIntensity || 0,
    mostCommonMood: analyticsData?.mostCommonEmotion || 'Neutral',
    streak: 12, // This would need to be calculated from the backend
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
          <View style={styles.insightCard}>
            <MaterialIcons name="lightbulb" size={20} color="#8B5CF6" />
            <Text style={styles.insightText}>
              You're most positive on weekends! Your average mood score is 8.5 on weekends vs 7.2 on weekdays.
            </Text>
          </View>
          <View style={styles.insightCard}>
            <MaterialIcons name="trending-up" size={20} color="#8B5CF6" />
            <Text style={styles.insightText}>
              Great job! You've maintained a 12-day logging streak. Keep it up!
            </Text>
          </View>
          <View style={styles.insightCard}>
            <MaterialIcons name="schedule" size={20} color="#8B5CF6" />
            <Text style={styles.insightText}>
              You tend to log your mood most frequently in the evening (7-9 PM).
            </Text>
          </View>
        </View>

        {/* Goals Section */}
        <View style={styles.goalsSection}>
          <Text style={styles.sectionTitle}>Goals & Achievements</Text>
          <View style={styles.goalCard}>
            <View style={styles.goalHeader}>
              <Text style={styles.goalTitle}>Weekly Goal</Text>
              <Text style={styles.goalProgress}>7/7 days</Text>
            </View>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: '100%' }]} />
            </View>
            <Text style={styles.goalSubtext}>✅ Goal completed!</Text>
          </View>
          
          <View style={styles.achievementCard}>
            <MaterialIcons name="emoji-events" size={24} color="#8B5CF6" />
            <View style={styles.achievementText}>
              <Text style={styles.achievementTitle}>Consistency Champion</Text>
              <Text style={styles.achievementDesc}>Logged mood for 7 consecutive days</Text>
            </View>
          </View>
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
