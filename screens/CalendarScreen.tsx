import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Dimensions,
  Modal,
  Image,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import JournalService from '../services/JournalService';

const { width, height } = Dimensions.get('window');

// Helper function to extract filename from path
const getFilename = (filePath: string) => {
  return filePath.split('/').pop() || '';
};

// Helper function to get emoji for mood
const getMoodEmoji = (mood: string) => {
  const emojiMap: { [key: string]: string } = {
    'Happy': '😊', 'Sad': '😢', 'Excited': '🤩', 'Calm': '😌', 'Anxious': '😰',
    'Confident': '😎', 'Thoughtful': '🤔', 'Grateful': '🙏', 'Frustrated': '😤',
    'Peaceful': '😇', 'Energetic': '⚡', 'Melancholy': '😔', 'Optimistic': '😄',
    'Worried': '😟', 'Content': '😊', 'Angry': '😠', 'Hopeful': '🌟',
    'Lonely': '😞', 'Proud': '🦁', 'Overwhelmed': '😵', 'Neutral': '😐'
  };
  return emojiMap[mood] || '😊';
};

interface CalendarScreenProps {
  onBack: () => void;
  onNavigateToCamera: () => void;
  onNavigateToAnalytics: () => void;
  onNavigateToSettings: () => void;
}

interface MoodEntry {
  id: string;
  date: string;
  time: string;
  mood: string;
  emoji: string;
  photo?: string;
  notes?: string;
  emotions: string[];
  stress: number;
  primary_emotion?: string;
  secondary_emotion?: string;
  insights?: string[];
  recommendations?: {
    immediate?: string[];
    longTerm?: string[];
    activities?: string[];
  };
  detailedInsights?: {
    emotionalState?: string;
    facialAnalysis?: string;
    environmentalFactors?: string;
    wellnessIndicators?: string;
    behavioralPatterns?: string;
  };
  moodTrends?: any;
  chartData?: any;
  analysisSummary?: string;
  confidence?: number;
  created_at: string;
}

export default function CalendarScreen({ onBack, onNavigateToCamera, onNavigateToAnalytics, onNavigateToSettings }: CalendarScreenProps) {
  const insets = useSafeAreaInsets();
  const [selectedMonth, setSelectedMonth] = useState('October 2024');
  const [showEmotionAnalysis, setShowEmotionAnalysis] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<MoodEntry | null>(null);
  const [moodEntries, setMoodEntries] = useState<MoodEntry[]>([]);
  const [loading, setLoading] = useState(true);

  // Load entries when component mounts or month changes
  useEffect(() => {
    loadEntries();
  }, [selectedMonth]);

  const loadEntries = async () => {
    try {
      setLoading(true);
      // Use real API call to fetch journal entries
      const response = await JournalService.getEntries();
      const formattedEntries = (response.entries || []).map((entry: any) => {
        const photoUrl = entry.photoPath ? `https://cong.adiavi.com/uploads/${getFilename(entry.photoPath)}` : null;
        console.log('Photo URL for entry', entry.id, ':', photoUrl);
        
        // Debug logging for analysis data
        console.log('Raw entry data for', entry.id, ':', {
          mood: entry.mood,
          primary_emotion: entry.primary_emotion,
          secondary_emotion: entry.secondary_emotion,
          recommendations: entry.recommendations,
          detailed_insights: entry.detailed_insights,
          chart_data: entry.chart_data,
          mood_trends: entry.mood_trends,
          analysis_summary: entry.analysis_summary
        });
        
        return {
          id: entry.id,
          date: new Date(entry.created_at).toLocaleDateString(),
          time: new Date(entry.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
          mood: entry.mood || entry.primary_emotion || 'Unknown',
          emoji: getMoodEmoji(entry.mood || entry.primary_emotion || 'Unknown'),
          photo: photoUrl,
          notes: entry.notes,
          emotions: entry.emotions ? (typeof entry.emotions === 'string' ? JSON.parse(entry.emotions) : entry.emotions) : [],
          stress: Math.max(1, 10 - (entry.intensity || 5)),
          primary_emotion: entry.primary_emotion,
          secondary_emotion: entry.secondary_emotion,
          insights: entry.insights ? (typeof entry.insights === 'string' ? JSON.parse(entry.insights) : entry.insights) : [],
          recommendations: entry.recommendations ? (typeof entry.recommendations === 'string' ? JSON.parse(entry.recommendations) : entry.recommendations) : null,
          detailedInsights: entry.detailed_insights ? (typeof entry.detailed_insights === 'string' ? JSON.parse(entry.detailed_insights) : entry.detailed_insights) : null,
          moodTrends: entry.mood_trends ? (typeof entry.mood_trends === 'string' ? JSON.parse(entry.mood_trends) : entry.mood_trends) : null,
          chartData: entry.chart_data ? (typeof entry.chart_data === 'string' ? JSON.parse(entry.chart_data) : entry.chart_data) : null,
          analysisSummary: entry.analysis_summary,
          confidence: entry.confidence,
          created_at: entry.created_at
        };
      });
      setMoodEntries(formattedEntries);
    } catch (error) {
      console.error('Error loading entries:', error);
      // Fallback to empty array
      setMoodEntries([]);
    } finally {
      setLoading(false);
    }
  };

  const months = [
    'January 2024', 'February 2024', 'March 2024', 'April 2024',
    'May 2024', 'June 2024', 'July 2024', 'August 2024',
    'September 2024', 'October 2024', 'November 2024', 'December 2024'
  ];

  const handleCardPress = (entry: MoodEntry) => {
    console.log('Opening emotion analysis for entry:', entry.id);
    console.log('Entry data being displayed:', {
      mood: entry.mood,
      primary_emotion: entry.primary_emotion,
      secondary_emotion: entry.secondary_emotion,
      recommendations: entry.recommendations,
      detailedInsights: entry.detailedInsights,
      chartData: entry.chartData,
      moodTrends: entry.moodTrends,
      analysisSummary: entry.analysisSummary
    });
    setSelectedEntry(entry);
    setShowEmotionAnalysis(true);
  };

  const handleDeleteEntry = async (entryId: string) => {
    Alert.alert(
      'Delete Entry',
      'Are you sure you want to delete this mood entry?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await JournalService.deleteEntry(parseInt(entryId));
              // Refresh the entries
              loadEntries();
              Alert.alert('Success', 'Mood entry deleted successfully');
            } catch (error) {
              console.error('Error deleting entry:', error);
              Alert.alert('Error', 'Failed to delete mood entry');
            }
          },
        },
      ]
    );
  };

  const getStressColor = (stress: number) => {
    if (stress >= 8) return '#EF4444'; // Red - High stress
    if (stress >= 6) return '#F97316'; // Orange - Medium-high stress
    if (stress >= 4) return '#F59E0B'; // Yellow - Medium stress
    return '#10B981'; // Green - Low stress
  };

  const getMoodColor = (mood: string) => {
    const colors: { [key: string]: string } = {
      'Happy': '#10B981',
      'Calm': '#3B82F6',
      'Excited': '#F59E0B',
      'Thoughtful': '#6B7280',
      'Grateful': '#059669',
      'Sad': '#EF4444',
      'Anxious': '#F97316',
      'Angry': '#DC2626'
    };
    return colors[mood] || '#8B5CF6';
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
        <View style={styles.headerTop}>
          <TouchableOpacity style={styles.headerButton} onPress={onBack}>
            <MaterialIcons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Echoes</Text>
          <TouchableOpacity style={styles.headerButton}>
            <MaterialIcons name="more-vert" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Month Filter */}
        <View style={styles.filterContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.monthScroll}>
            {months.map((month) => (
              <TouchableOpacity
                key={month}
                style={[
                  styles.monthButton,
                  selectedMonth === month && styles.monthButtonActive
                ]}
                onPress={() => setSelectedMonth(month)}
              >
                <Text style={[
                  styles.monthText,
                  selectedMonth === month && styles.monthTextActive
                ]}>
                  {month.split(' ')[0]}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>

      {/* Card Feed */}
      <ScrollView style={styles.feed} showsVerticalScrollIndicator={false}>
        {moodEntries.map((entry) => (
          <TouchableOpacity
            key={entry.id}
            style={styles.moodCard}
            onPress={() => handleCardPress(entry)}
            activeOpacity={0.8}
          >
            {/* Card Header */}
            <View style={styles.cardHeader}>
              <View style={styles.userInfo}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>U</Text>
                </View>
                <View style={styles.userDetails}>
                  <Text style={styles.username}>You</Text>
                  <Text style={styles.timestamp}>{entry.date} · {entry.time}</Text>
                </View>
              </View>
            </View>

            {/* Photo */}
            <View style={styles.photoContainer}>
              {entry.photo ? (
                <Image source={{ uri: entry.photo }} style={styles.moodPhoto} />
              ) : (
                <View style={[styles.photoPlaceholder, { backgroundColor: getMoodColor(entry.mood) }]}>
                  <MaterialIcons name="photo-camera" size={40} color="#fff" />
                  <Text style={styles.photoText}>Mood Photo</Text>
                </View>
              )}
            </View>

            {/* Card Footer */}
            <View style={styles.cardFooter}>
              <View style={styles.emotionsContainer}>
                {(entry.emotions || []).slice(0, 3).map((emotion, index) => (
                  <View key={index} style={styles.emotionTag}>
                    <Text style={styles.emotionText}>{emotion?.toUpperCase()}</Text>
                  </View>
                ))}
              </View>
              <View style={styles.stressContainer}>
                <Text style={styles.stressLabel}>Stress Level</Text>
                <View style={styles.stressBar}>
                  <View
                    style={[
                      styles.stressFill, 
                      {
                        width: `${(entry.stress / 10) * 100}%`,
                        backgroundColor: getStressColor(entry.stress)
                      }
                    ]}
                  />
                </View>
                <Text style={styles.stressValue}>{entry.stress}/10</Text>
              </View>
            </View>

            {/* Notes */}
            {entry.notes && (
              <View style={styles.notesContainer}>
                <Text style={styles.notesText}>{entry.notes}</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
        
        {/* Bottom Spacing */}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Emotion Analysis Modal */}
      <Modal
        visible={showEmotionAnalysis}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowEmotionAnalysis(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setShowEmotionAnalysis(false)}
            >
              <MaterialIcons name="close" size={24} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>EMOTION ANALYSIS</Text>
            <View style={{ width: 24 }} />
          </View>

          {selectedEntry && (
            <ScrollView style={styles.modalContent}>
              {/* Analysis Header */}
              <View style={styles.analysisHeader}>
                <Text style={styles.analysisDate}>{selectedEntry.date} at {selectedEntry.time}</Text>
                <View style={styles.primaryMood}>
                  <Text style={styles.primaryMoodText}>{selectedEntry.mood?.toUpperCase()}</Text>
                </View>
              </View>

              {/* Two Primary Emotions */}
              <View style={styles.emotionsSection}>
                <Text style={styles.sectionTitle}>PRIMARY EMOTIONS</Text>
                <View style={styles.emotionsGrid}>
                  <View style={styles.emotionCard}>
                    <Text style={styles.emotionCardText}>{selectedEntry.mood?.toUpperCase()}</Text>
                    <Text style={styles.emotionCardSubtext}>Primary</Text>
                    <View style={styles.emotionConfidence}>
                      <Text style={styles.confidenceText}>
                        {selectedEntry.stress * 10}% stress
                      </Text>
                    </View>
                  </View>
                  <View style={styles.emotionCard}>
                    <Text style={styles.emotionCardText}>
                      {(selectedEntry.secondary_emotion || 'Calm').toUpperCase()}
                    </Text>
                    <Text style={styles.emotionCardSubtext}>Secondary</Text>
                    <View style={styles.emotionConfidence}>
                      <Text style={styles.confidenceText}>
                        {Math.max(20, selectedEntry.stress * 5)}% stress
                      </Text>
                    </View>
                  </View>
                </View>
              </View>

              {/* Gemini Emotion Breakdown Chart */}
              {selectedEntry.chartData?.emotionBreakdown && (
                <View style={styles.chartSection}>
                  <Text style={styles.sectionTitle}>EMOTION BREAKDOWN</Text>
                  <View style={styles.chartContainer}>
                    {selectedEntry.chartData.emotionBreakdown.map((emotion: any, index: number) => (
                      <View key={index} style={styles.chartBar}>
                        <View style={styles.chartBarLabel}>
                          <Text style={styles.chartBarText}>{emotion.emotion?.toUpperCase()}</Text>
                        </View>
                        <View style={styles.chartBarTrack}>
                          <View style={[styles.chartBarFill, { 
                            width: `${emotion.percentage}%`, 
                            backgroundColor: index === 0 ? '#8B5CF6' : index === 1 ? '#10B981' : '#06B6D4' 
                          }]} />
                        </View>
                        <Text style={styles.chartBarPercentage}>{emotion.percentage}%</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}

              {/* Gemini Wellness Metrics */}
              {selectedEntry.chartData?.wellnessMetrics && (
                <View style={styles.wellnessSection}>
                  <Text style={styles.sectionTitle}>WELLNESS METRICS</Text>
                  <View style={styles.wellnessGrid}>
                    {selectedEntry.chartData.wellnessMetrics.energy !== undefined && (
                      <View style={styles.wellnessMetric}>
                        <Text style={styles.wellnessLabel}>Energy</Text>
                        <View style={styles.wellnessBar}>
                          <View style={[styles.wellnessFill, { 
                            width: `${selectedEntry.chartData.wellnessMetrics.energy * 10}%`, 
                            backgroundColor: '#F59E0B' 
                          }]} />
                        </View>
                        <Text style={styles.wellnessValue}>{selectedEntry.chartData.wellnessMetrics.energy}/10</Text>
                      </View>
                    )}
                    
                    {selectedEntry.chartData.wellnessMetrics.stress !== undefined && (
                      <View style={styles.wellnessMetric}>
                        <Text style={styles.wellnessLabel}>Stress Level</Text>
                        <View style={styles.wellnessBar}>
                          <View style={[styles.wellnessFill, { 
                            width: `${selectedEntry.chartData.wellnessMetrics.stress * 10}%`, 
                            backgroundColor: '#EF4444' 
                          }]} />
                        </View>
                        <Text style={styles.wellnessValue}>{selectedEntry.chartData.wellnessMetrics.stress}/10</Text>
                      </View>
                    )}
                    
                    {selectedEntry.chartData.wellnessMetrics.positivity !== undefined && (
                      <View style={styles.wellnessMetric}>
                        <Text style={styles.wellnessLabel}>Positivity</Text>
                        <View style={styles.wellnessBar}>
                          <View style={[styles.wellnessFill, { 
                            width: `${selectedEntry.chartData.wellnessMetrics.positivity * 10}%`, 
                            backgroundColor: '#10B981' 
                          }]} />
                        </View>
                        <Text style={styles.wellnessValue}>{selectedEntry.chartData.wellnessMetrics.positivity}/10</Text>
                      </View>
                    )}
                    
                    {selectedEntry.chartData.wellnessMetrics.social !== undefined && (
                      <View style={styles.wellnessMetric}>
                        <Text style={styles.wellnessLabel}>Social Energy</Text>
                        <View style={styles.wellnessBar}>
                          <View style={[styles.wellnessFill, { 
                            width: `${selectedEntry.chartData.wellnessMetrics.social * 10}%`, 
                            backgroundColor: '#8B5CF6' 
                          }]} />
                        </View>
                        <Text style={styles.wellnessValue}>{selectedEntry.chartData.wellnessMetrics.social}/10</Text>
                      </View>
                    )}
                  </View>
                </View>
              )}

     {/* Gemini Analysis Results */}
     <View style={styles.insightsSection}>
       <Text style={styles.sectionTitle}>AI ANALYSIS</Text>
       
       {/* Analysis Summary - Always show if available */}
       {selectedEntry.analysisSummary && (
         <View style={styles.insightCard}>
           <MaterialIcons name="psychology" size={24} color="#8B5CF6" />
           <View style={styles.insightContent}>
             <Text style={styles.insightTitle}>EMOTIONAL ANALYSIS</Text>
             <Text style={styles.insightText}>
               {selectedEntry.analysisSummary}
             </Text>
           </View>
         </View>
       )}
       
       {/* Detailed Insights from Gemini */}
       {selectedEntry.detailedInsights && (
         <>
           {selectedEntry.detailedInsights.emotionalState && (
             <View style={[styles.insightCard, styles.insightCardSpaced]}>
               <MaterialIcons name="mood" size={24} color="#F59E0B" />
               <View style={styles.insightContent}>
                 <Text style={styles.insightTitle}>EMOTIONAL STATE</Text>
                 <Text style={styles.insightText}>
                   {selectedEntry.detailedInsights.emotionalState}
                 </Text>
               </View>
             </View>
           )}
           
           {selectedEntry.detailedInsights.facialAnalysis && (
             <View style={[styles.insightCard, styles.insightCardSpaced]}>
               <MaterialIcons name="face" size={24} color="#10B981" />
               <View style={styles.insightContent}>
                 <Text style={styles.insightTitle}>Facial Analysis</Text>
                 <Text style={styles.insightText}>
                   {selectedEntry.detailedInsights.facialAnalysis}
                 </Text>
               </View>
             </View>
           )}
           
           {selectedEntry.detailedInsights.environmentalFactors && (
             <View style={[styles.insightCard, styles.insightCardSpaced]}>
               <MaterialIcons name="place" size={24} color="#06B6D4" />
               <View style={styles.insightContent}>
                 <Text style={styles.insightTitle}>Environment</Text>
                 <Text style={styles.insightText}>
                   {selectedEntry.detailedInsights.environmentalFactors}
                 </Text>
               </View>
             </View>
           )}
           
           {selectedEntry.detailedInsights.wellnessIndicators && (
             <View style={[styles.insightCard, styles.insightCardSpaced]}>
               <MaterialIcons name="favorite" size={24} color="#EF4444" />
               <View style={styles.insightContent}>
                 <Text style={styles.insightTitle}>Wellness</Text>
                 <Text style={styles.insightText}>
                   {selectedEntry.detailedInsights.wellnessIndicators}
                 </Text>
               </View>
             </View>
           )}
           
           {selectedEntry.detailedInsights.behavioralPatterns && (
             <View style={[styles.insightCard, styles.insightCardSpaced]}>
               <MaterialIcons name="gesture" size={24} color="#8B5CF6" />
               <View style={styles.insightContent}>
                 <Text style={styles.insightTitle}>Behavior</Text>
                 <Text style={styles.insightText}>
                   {selectedEntry.detailedInsights.behavioralPatterns}
                 </Text>
               </View>
             </View>
           )}
         </>
       )}
       
       {/* Mood Trends from Gemini */}
       {selectedEntry.moodTrends && (
         <>
           {selectedEntry.moodTrends.currentMood && (
             <View style={[styles.insightCard, styles.insightCardSpaced]}>
               <MaterialIcons name="trending-up" size={24} color="#10B981" />
               <View style={styles.insightContent}>
                 <Text style={styles.insightTitle}>Current Mood</Text>
                 <Text style={styles.insightText}>
                   {selectedEntry.moodTrends.currentMood}
                 </Text>
               </View>
             </View>
           )}
           
           {selectedEntry.moodTrends.moodStability && (
             <View style={[styles.insightCard, styles.insightCardSpaced]}>
               <MaterialIcons name="balance" size={24} color="#F59E0B" />
               <View style={styles.insightContent}>
                 <Text style={styles.insightTitle}>Mood Stability</Text>
                 <Text style={styles.insightText}>
                   {selectedEntry.moodTrends.moodStability}
                 </Text>
               </View>
             </View>
           )}
           
           {selectedEntry.moodTrends.stressIndicators && (
             <View style={[styles.insightCard, styles.insightCardSpaced]}>
               <MaterialIcons name="warning" size={24} color="#EF4444" />
               <View style={styles.insightContent}>
                 <Text style={styles.insightTitle}>Stress Level</Text>
                 <Text style={styles.insightText}>
                   {selectedEntry.moodTrends.stressIndicators}
                 </Text>
               </View>
             </View>
           )}
         </>
       )}
     </View>

              {/* Gemini Recommendations */}
              {selectedEntry.recommendations && (
                <View style={styles.recommendationsSection}>
                  <Text style={styles.sectionTitle}>AI RECOMMENDATIONS</Text>
                  
                  {/* Immediate Actions from Gemini */}
                  {selectedEntry.recommendations.immediate && selectedEntry.recommendations.immediate.length > 0 && (
                    <View style={styles.recommendationCard}>
                      <MaterialIcons name="flash-on" size={24} color="#F59E0B" />
                      <View style={styles.recommendationContent}>
                        <Text style={styles.recommendationTitle}>Immediate Actions</Text>
                        {selectedEntry.recommendations.immediate.map((rec: string, index: number) => (
                          <Text key={index} style={styles.recommendationText}>• {rec}</Text>
                        ))}
                      </View>
                    </View>
                  )}
                  
                  {/* Long-term Strategies from Gemini */}
                  {selectedEntry.recommendations.longTerm && selectedEntry.recommendations.longTerm.length > 0 && (
                    <View style={styles.recommendationCard}>
                      <MaterialIcons name="trending-up" size={24} color="#10B981" />
                      <View style={styles.recommendationContent}>
                        <Text style={styles.recommendationTitle}>Long-term Strategies</Text>
                        {selectedEntry.recommendations.longTerm.map((rec: string, index: number) => (
                          <Text key={index} style={styles.recommendationText}>• {rec}</Text>
                        ))}
                      </View>
                    </View>
                  )}
                  
                  {/* Activities from Gemini */}
                  {selectedEntry.recommendations.activities && selectedEntry.recommendations.activities.length > 0 && (
                    <View style={styles.recommendationCard}>
                      <MaterialIcons name="fitness-center" size={24} color="#8B5CF6" />
                      <View style={styles.recommendationContent}>
                        <Text style={styles.recommendationTitle}>Recommended Activities</Text>
                        {selectedEntry.recommendations.activities.map((rec: string, index: number) => (
                          <Text key={index} style={styles.recommendationText}>• {rec}</Text>
                        ))}
                      </View>
                    </View>
                  )}
                </View>
              )}
            </ScrollView>
          )}
        </View>
      </Modal>

      {/* Bottom Taskbar */}
      <View style={styles.taskbar}>
        <TouchableOpacity style={styles.taskbarItem} onPress={onNavigateToCamera}>
          <MaterialIcons name="home" size={26} color="#8E8E93" />
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.taskbarItem}>
          <MaterialIcons name="event" size={26} color="#8B5CF6" />
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.taskbarItem} onPress={onNavigateToAnalytics}>
          <MaterialIcons name="assessment" size={26} color="#8E8E93" />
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
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  headerButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
  },
  filterContainer: {
    marginBottom: 10,
  },
  monthScroll: {
    flexDirection: 'row',
  },
  monthButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 12,
    borderRadius: 20,
    backgroundColor: '#2C2C2E',
  },
  monthButtonActive: {
    backgroundColor: '#8B5CF6',
  },
  monthText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#8E8E93',
  },
  monthTextActive: {
    color: '#fff',
  },
  feed: {
    flex: 1,
    paddingHorizontal: 16,
  },
  moodCard: {
    backgroundColor: '#2C2C2E',
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    height: 500,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingRight: 16,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#8B5CF6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  userDetails: {
    flex: 1,
  },
  username: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  timestamp: {
    fontSize: 12,
    color: '#8E8E93',
    marginTop: 2,
  },
  moodBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3A3A3C',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  moodEmoji: {
    fontSize: 16,
    marginRight: 6,
  },
  moodText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#fff',
  },
  photoContainer: {
    height: 300,
    marginHorizontal: 16,
    marginBottom: 16,
  },
  photoPlaceholder: {
    flex: 1,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  moodPhoto: {
    width: '100%',
    borderRadius: 12,
    resizeMode: 'cover',
    height: 300,
  },
  photoText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#fff',
    marginTop: 8,
  },
  cardFooter: {
    padding: 16,
    paddingTop: 0,
  },
  emotionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  emotionTag: {
    backgroundColor: '#3A3A3C',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  emotionText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#fff',
  },
  stressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stressLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#8E8E93',
  },
  stressBar: {
    flex: 1,
    height: 6,
    backgroundColor: '#3A3A3C',
    borderRadius: 3,
    marginHorizontal: 12,
  },
  stressFill: {
    height: '100%',
    borderRadius: 3,
  },
  stressValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  notesContainer: {
    padding: 16,
    paddingTop: 0,
  },
  notesText: {
    fontSize: 14,
    color: '#fff',
    lineHeight: 20,
  },
  // Modal Styles
  modalContainer: {
    flex: 1,
    backgroundColor: '#1e1e1e',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#3A3A3C',
  },
  closeButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  modalContent: {
    flex: 1,
    paddingHorizontal: 20,
  },
  analysisHeader: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  analysisDate: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 12,
  },
  primaryMood: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2C2C2E',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 20,
  },
  primaryMoodEmoji: {
    fontSize: 24,
    marginRight: 12,
  },
  primaryMoodText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  emotionsSection: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 16,
  },
  emotionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  emotionCard: {
    backgroundColor: '#2C2C2E',
    padding: 16,
    borderRadius: 12,
    marginRight: 16,
    marginBottom: 16,
    minWidth: 120,
  },
  emotionCardText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 8,
  },
  emotionConfidence: {
    backgroundColor: '#3A3A3C',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  confidenceText: {
    fontSize: 12,
    color: '#8E8E93',
  },
  stressSection: {
    marginBottom: 24,
  },
  stressCard: {
    backgroundColor: '#2C2C2E',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
  },
  stressScore: {
    fontSize: 32,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 8,
  },
  stressDescription: {
    fontSize: 16,
    color: '#8E8E93',
    marginBottom: 16,
  },
  stressBarLarge: {
    width: '100%',
    height: 8,
    backgroundColor: '#3A3A3C',
    borderRadius: 4,
  },
  stressFillLarge: {
    height: '100%',
    borderRadius: 4,
  },
  insightCard: {
    backgroundColor: '#2C2C2E',
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  insightCardSpaced: {
    marginBottom: 20,
  },
  insightText: {
    fontSize: 14,
    color: '#fff',
    lineHeight: 20,
    marginLeft: 12,
    flex: 1,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    justifyContent: 'flex-end',
  },
  deleteButton: {
    padding: 10,
    borderRadius: 20,
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
    minWidth: 40,
    minHeight: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Taskbar Styles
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
  // Enhanced Modal Styles
  emotionCardSubtext: {
    fontSize: 12,
    color: '#8E8E93',
    fontWeight: '400',
    marginTop: 2,
  },
  chartSection: {
    marginBottom: 32,
  },
  chartContainer: {
    backgroundColor: '#2A2A2C',
    borderRadius: 12,
    padding: 16,
  },
  chartBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  chartBarLabel: {
    width: 80,
  },
  chartBarText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  chartBarTrack: {
    flex: 1,
    height: 8,
    backgroundColor: '#3A3A3C',
    borderRadius: 4,
    marginHorizontal: 12,
  },
  chartBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  chartBarPercentage: {
    color: '#8E8E93',
    fontSize: 12,
    fontWeight: '500',
    width: 40,
    textAlign: 'right',
  },
  wellnessSection: {
    marginBottom: 32,
  },
  wellnessGrid: {
    backgroundColor: '#2A2A2C',
    borderRadius: 12,
    padding: 16,
  },
  wellnessMetric: {
    marginBottom: 20,
  },
  wellnessLabel: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  wellnessBar: {
    height: 8,
    backgroundColor: '#3A3A3C',
    borderRadius: 4,
    marginBottom: 4,
  },
  wellnessFill: {
    height: '100%',
    borderRadius: 4,
  },
  wellnessValue: {
    color: '#8E8E93',
    fontSize: 12,
    fontWeight: '500',
  },
  insightsSection: {
    marginBottom: 32,
  },
  insightContent: {
    flex: 1,
    marginLeft: 12,
  },
  insightTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  recommendationsSection: {
    marginBottom: 32,
  },
  recommendationCard: {
    flexDirection: 'row',
    backgroundColor: '#2A2A2C',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  recommendationContent: {
    flex: 1,
    marginLeft: 12,
  },
  recommendationTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  recommendationText: {
    color: '#8E8E93',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 4,
  },
});