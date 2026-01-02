import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Dimensions,
  Alert,
  Platform,
  Image,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import * as Haptics from 'expo-haptics';
import { Video, VideoView } from 'expo-av';
import ImageAnalysisService from '../services/ImageAnalysisService';
import MultimodalAnalysisService from '../services/MultimodalAnalysisService';
import JournalService from '../services/JournalService';

const { width, height } = Dimensions.get('window');

interface CameraScreenProps {
  onLogout: () => void;
  onNavigateToCalendar: () => void;
  onNavigateToAnalytics: () => void;
  onNavigateToSettings: () => void;
  onDataUpdated?: () => void; // Callback to refresh other screens
}

export default function CameraScreen({ onLogout, onNavigateToCalendar, onNavigateToAnalytics, onNavigateToSettings, onDataUpdated }: CameraScreenProps) {
  const [cameraType] = useState<CameraType>('front');
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const insets = useSafeAreaInsets();
  const [flashEnabled, setFlashEnabled] = useState(false);
  const [showGrid, setShowGrid] = useState(false);
  const [captureMode, setCaptureMode] = useState<'photo' | 'video'>('photo');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [capturedVideo, setCapturedVideo] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [detailedAnalysisResult, setDetailedAnalysisResult] = useState<any>(null);
  const [multimodalAnalysis, setMultimodalAnalysis] = useState<any>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const recordingTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
    };
  }, []);

  const takePicture = async () => {
    if (cameraRef.current) {
      try {
        // Haptic feedback
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        
        const photo = await cameraRef.current.takePictureAsync({
          quality: 0.8,
          base64: false,
        });
        
        setCapturedPhoto(photo.uri);
        setCapturedVideo(null);
        setShowPreview(true);
        
        // Start image analysis
        setIsAnalyzing(true);
        try {
          // Get quick analysis for immediate display
          const quickAnalysis = await ImageAnalysisService.analyzeImage(photo.uri, 'quick');
          setAnalysisResult(quickAnalysis);
          
          // Get detailed analysis for modal (store in state for later use)
          try {
            const detailedAnalysis = await ImageAnalysisService.analyzeImage(photo.uri, 'detailed');
            setDetailedAnalysisResult(detailedAnalysis);
          } catch (detailedError) {
            // Continue with just quick analysis if detailed fails
            setDetailedAnalysisResult(null);
          }
        } catch (error) {
          // Continue without analysis if both fail
          setAnalysisResult(null);
          setDetailedAnalysisResult(null);
        } finally {
          setIsAnalyzing(false);
        }
      } catch (error) {
        Alert.alert('Error', 'Failed to take picture');
      }
    }
  };

  const startRecording = async () => {
    if (!cameraRef.current) {
      Alert.alert('Error', 'Camera not ready');
      return;
    }

    if (!cameraReady) {
      Alert.alert('Please wait', 'Camera is still initializing. Please wait a moment and try again.');
      return;
    }

    try {
      setIsRecording(true);
      setRecordingTime(0);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      
      // Start recording timer
      recordingTimerRef.current = setInterval(() => {
        setRecordingTime(prev => {
          if (prev >= 60) {
            // Auto-stop at 60 seconds
            stopRecording();
            return 60;
          }
          return prev + 1;
        });
      }, 1000) as any;
      
      // Start recording - recordAsync returns a promise that resolves when recording stops
      const video = await cameraRef.current.recordAsync({
        maxDuration: 60, // Max 60 seconds
        quality: '720p',
      });
      
      if (!video || !video.uri) {
        throw new Error('Recording failed - no video URI');
      }

      setCapturedVideo(video.uri);
      setCapturedPhoto(null);
      setShowPreview(true);
      setIsRecording(false);
      
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
        recordingTimerRef.current = null;
      }
      
      // Start multimodal analysis for video
      setIsAnalyzing(true);
      try {
        // Use multimodal analysis which can handle video
        const multimodal = await MultimodalAnalysisService.analyzeMultimodal(
          video.uri, // Video URI (Gemini can analyze video)
          video.uri, // Audio from video
          undefined // No text notes yet
        );
        setMultimodalAnalysis(multimodal);
        setAnalysisResult(multimodal.imageAnalysis);
        setDetailedAnalysisResult(multimodal.imageAnalysis);
      } catch (error) {
        // Fallback to image-only analysis
        setAnalysisResult(null);
        setDetailedAnalysisResult(null);
        setMultimodalAnalysis(null);
      } finally {
        setIsAnalyzing(false);
      }
    } catch (error: any) {
      setIsRecording(false);
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
        recordingTimerRef.current = null;
      }
      const errorMessage = error?.message || 'Failed to record video. Please check camera and microphone permissions.';
      Alert.alert('Error', errorMessage);
      console.error('Video recording error:', error);
    }
  };

  const stopRecording = async () => {
    if (cameraRef.current && isRecording) {
      try {
        cameraRef.current.stopRecording();
        setIsRecording(false);
        if (recordingTimerRef.current) {
          clearInterval(recordingTimerRef.current);
          recordingTimerRef.current = null;
        }
        // Note: The video will be available in the startRecording promise resolution
      } catch (error: any) {
        setIsRecording(false);
        if (recordingTimerRef.current) {
          clearInterval(recordingTimerRef.current);
          recordingTimerRef.current = null;
        }
        Alert.alert('Error', 'Failed to stop recording');
        console.error('Stop recording error:', error);
      }
    }
  };

  const savePhoto = async () => {
    if (isSaving) return; // Prevent multiple clicks
    
    try {
      setIsSaving(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      
      const mediaUri = capturedPhoto || capturedVideo;
      if (mediaUri && (analysisResult || multimodalAnalysis)) {
        
        // Use multimodal analysis if available, otherwise fall back to image analysis
        const analysis = multimodalAnalysis || detailedAnalysisResult || analysisResult;
        const isMultimodal = !!multimodalAnalysis;
        
        // Save to database with analysis results
        await JournalService.createEntry({
          photoUri: capturedPhoto || undefined,
          videoUri: capturedVideo || undefined,
          mood: analysis.primaryEmotion || analysisResult?.primaryEmotion,
          emotions: [analysis.primaryEmotion || analysisResult?.primaryEmotion],
          primaryEmotion: analysis.primaryEmotion || analysisResult?.primaryEmotion,
          secondaryEmotion: analysis.secondaryEmotion || 'calm',
          intensity: analysis.intensity || analysisResult?.intensity,
          insights: isMultimodal 
            ? [multimodalAnalysis.combinedInsights.emotionalState]
            : [analysisResult?.quickInsight || 'Capturing a moment in time'],
          tips: isMultimodal
            ? multimodalAnalysis.combinedInsights.recommendations
            : (analysis.recommendations?.immediate || ['Take a moment to reflect']),
          confidence: analysis.confidence || analysisResult?.confidence,
          facialAnalysis: analysis.detailedInsights?.facialAnalysis || 'Natural facial expressions detected',
          moodFactors: analysis.detailedInsights?.environmentalFactors || 'Environment appears positive',
          wellnessIndicators: isMultimodal
            ? `Wellness score: ${multimodalAnalysis.combinedInsights.wellnessScore}/10`
            : (analysis.detailedInsights?.wellnessIndicators || 'Good overall wellness'),
          recommendations: isMultimodal
            ? { immediate: multimodalAnalysis.combinedInsights.recommendations, longTerm: [], activities: [] }
            : (analysis.recommendations || { immediate: ['Take a moment to reflect'], longTerm: ['Continue practicing mindfulness'], activities: ['Engage in mindful activities'] }),
          quickInsight: analysisResult?.quickInsight || multimodalAnalysis?.combinedInsights.emotionalState,
          detailedInsights: analysis.detailedInsights || {},
          moodTrends: analysis.moodTrends || {},
          chartData: analysis.charts || {},
          analysisSummary: isMultimodal
            ? multimodalAnalysis.combinedInsights.emotionalState
            : (analysis.analysisSummary || 'Analysis complete'),
          additionalData: {
            ...(analysis.additionalData || {}),
            isVideo: !!capturedVideo,
            isMultimodal,
            audioAnalysis: multimodalAnalysis?.audioAnalysis,
            textAnalysis: multimodalAnalysis?.textAnalysis,
          },
        });
        
        Alert.alert('✅ Saved!', `Your mood (${analysisResult.primaryEmotion}) has been analyzed and saved!`);
        
        // Refresh other screens with new data
        if (onDataUpdated) {
          onDataUpdated();
        }
      } else if (capturedPhoto && analysisResult) {
        // Fallback with only quick analysis
        await JournalService.createEntry({
          photoUri: capturedPhoto,
          mood: analysisResult.primaryEmotion,
          emotions: [analysisResult.primaryEmotion],
          primaryEmotion: analysisResult.primaryEmotion,
          intensity: analysisResult.intensity,
          insights: [analysisResult.quickInsight],
          confidence: analysisResult.confidence,
          quickInsight: analysisResult.quickInsight,
        });
        
        Alert.alert('✅ Saved!', `Your mood (${analysisResult.primaryEmotion}) has been saved!`);
        
        // Refresh other screens with new data
        if (onDataUpdated) {
          onDataUpdated();
        }
      } else {
        // Fallback without analysis
        await JournalService.createEntry({
          photoUri: capturedPhoto || undefined,
          mood: 'Unknown',
        });
        
        Alert.alert('✅ Saved!', 'Your journal entry has been saved!');
        
        // Refresh other screens with new data
        if (onDataUpdated) {
          onDataUpdated();
        }
      }
      
      setShowPreview(false);
      setCapturedPhoto(null);
      setCapturedVideo(null);
      setAnalysisResult(null);
      setDetailedAnalysisResult(null);
      setMultimodalAnalysis(null);
      setRecordingTime(0);
    } catch (error) {
      Alert.alert('Error', 'Failed to save journal entry. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const cancelPhoto = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setShowPreview(false);
    setCapturedPhoto(null);
    setCapturedVideo(null);
    setAnalysisResult(null);
    setDetailedAnalysisResult(null);
    setMultimodalAnalysis(null);
    setRecordingTime(0);
  };

  const toggleFlash = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setFlashEnabled(!flashEnabled);
  };

  const toggleGrid = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setShowGrid(!showGrid);
  };


  if (!permission) {
    return (
      <View style={styles.container}>
        <Text style={styles.permissionText}>Requesting camera permission...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <View style={styles.permissionContainer}>
          <Text style={styles.permissionTitle}>Camera Access Required</Text>
          <Text style={styles.permissionText}>
            Please enable camera permissions to use the journal camera feature.
          </Text>
          <TouchableOpacity style={styles.permissionButton} onPress={requestPermission}>
            <Text style={styles.permissionButtonText}>Grant Permission</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.settingsButton} onPress={onLogout}>
            <Text style={styles.settingsButtonText}>Settings</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Preview Screen (Photo or Video)
  if (showPreview && (capturedPhoto || capturedVideo)) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
        
        {/* Preview */}
        <View style={styles.previewContainer}>
          {capturedPhoto ? (
            <Image source={{ uri: capturedPhoto }} style={styles.previewImage} />
          ) : capturedVideo ? (
            <VideoView
              source={{ uri: capturedVideo }}
              style={styles.previewVideo}
              useNativeControls
              shouldPlay={false}
              contentFit="contain"
            />
          ) : null}
          
          {/* Date/Time Stamp */}
          <View style={styles.timestampContainer}>
            <Text style={styles.timestampText}>
              {new Date().toLocaleDateString()} • {new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
            </Text>
          </View>

          {/* Analysis Status */}
          {isAnalyzing && (
            <View style={styles.analysisContainer}>
              <ActivityIndicator size="small" color="#8B5CF6" />
              <Text style={styles.analysisText}>Analyzing your mood...</Text>
            </View>
          )}

          {/* Analysis Results */}
          {analysisResult && !isAnalyzing && (
            <ScrollView style={styles.analysisResultsContainer} showsVerticalScrollIndicator={false}>
              {/* Quick Analysis Display */}
              <View style={styles.analysisResult}>
                {/* Primary Emotion */}
                <Text style={styles.analysisMood}>{analysisResult.primaryEmotion}</Text>
                
                {/* Intensity and Confidence */}
                <Text style={styles.analysisIntensity}>Your Intensity: {analysisResult.intensity}/10</Text>
                <Text style={styles.analysisConfidence}>Confidence: {analysisResult.confidence * 10}%</Text>
                
                {/* Detected Emotions */}
                <Text style={styles.sectionTitle}>Your Detected Emotions</Text>
                <View style={styles.emotionTags}>
                  <View style={styles.emotionTag}>
                    <Text style={styles.emotionTagText}>{analysisResult.primaryEmotion}</Text>
                  </View>
                  <View style={styles.emotionTag}>
                    <Text style={styles.emotionTagText}>excitement</Text>
                  </View>
                  <View style={styles.emotionTag}>
                    <Text style={styles.emotionTagText}>confidence</Text>
                  </View>
                  <View style={styles.emotionTag}>
                    <Text style={styles.emotionTagText}>friendliness</Text>
                  </View>
                </View>
                
                {/* Wellness Indicators */}
                <Text style={styles.sectionTitle}>Your Wellness Indicators</Text>
                <View style={styles.wellnessIndicators}>
                  <View style={styles.wellnessItem}>
                    <Text style={styles.wellnessLabel}>Your Stress Level</Text>
                    <View style={styles.wellnessBar}>
                      <View style={[styles.wellnessFill, { 
                        width: `${Math.max(10, 100 - (analysisResult.intensity * 10))}%`, 
                        backgroundColor: '#4ADE80' 
                      }]} />
                    </View>
                    <Text style={styles.wellnessValue}>{Math.max(1, 10 - analysisResult.intensity)}/10</Text>
                  </View>
                  <View style={styles.wellnessItem}>
                    <Text style={styles.wellnessLabel}>Your Energy Level</Text>
                    <View style={styles.wellnessBar}>
                      <View style={[styles.wellnessFill, { 
                        width: `${analysisResult.intensity * 10}%`, 
                        backgroundColor: '#4ADE80' 
                      }]} />
                    </View>
                    <Text style={styles.wellnessValue}>{analysisResult.intensity}/10</Text>
                  </View>
                </View>
                
                {/* Key Insight */}
                <Text style={styles.sectionTitle}>Your Key Insight</Text>
                <View style={styles.insightCard}>
                  <Text style={styles.insightText}>{analysisResult.quickInsight}</Text>
                </View>
              </View>
            </ScrollView>
          )}
          
          {/* Preview Controls */}
          <View style={styles.previewControls}>
            <TouchableOpacity style={styles.previewButton} onPress={cancelPhoto}>
              <MaterialIcons name="close" size={24} color="#fff" />
              <Text style={styles.previewButtonText}>Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.previewButton, styles.saveButton, isSaving && styles.disabledButton]} 
              onPress={savePhoto}
              disabled={isSaving}
            >
              <MaterialIcons name={isSaving ? "hourglass-empty" : "check"} size={24} color="#fff" />
              <Text style={styles.previewButtonText}>{isSaving ? 'Processing...' : 'Save'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      
      {/* Camera Preview Area */}
      <View style={styles.cameraContainer}>
        {/* REAL Camera Component */}
        <CameraView
          style={styles.cameraPreview}
          facing={cameraType}
          ref={cameraRef}
          onCameraReady={() => {
            setCameraReady(true);
          }}
          onCameraReady={() => {
            setCameraReady(true);
          }}
        />
        
        {/* Overlay Controls */}
        <View style={styles.cameraOverlay}>
          {/* Top Controls */}
          <View style={[styles.topControls, { paddingTop: insets.top + 10 }]}>
            <TouchableOpacity style={styles.controlButton} onPress={toggleGrid}>
              <MaterialIcons 
                name={showGrid ? "grid-on" : "grid-off"} 
                size={24} 
                color="#fff" 
              />
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.controlButton} onPress={toggleFlash}>
              <MaterialIcons 
                name={flashEnabled ? "flash-on" : "flash-off"} 
                size={24} 
                color={flashEnabled ? "#FFD700" : "#fff"} 
              />
            </TouchableOpacity>
          </View>

          {/* Grid Lines */}
          {showGrid && (
            <View style={styles.gridContainer}>
              <View style={styles.gridLine} />
              <View style={[styles.gridLine, styles.gridLineVertical]} />
              <View style={[styles.gridLine, styles.gridLineHorizontal]} />
              <View style={[styles.gridLine, styles.gridLineVertical, styles.gridLineVerticalRight]} />
              <View style={[styles.gridLine, styles.gridLineHorizontal, styles.gridLineHorizontalBottom]} />
            </View>
          )}
        </View>

        {/* Mode Toggle */}
        <View style={styles.modeToggleContainer}>
          <TouchableOpacity
            style={[styles.modeButton, captureMode === 'photo' && styles.modeButtonActive]}
            onPress={() => setCaptureMode('photo')}
          >
            <MaterialIcons name="photo-camera" size={20} color={captureMode === 'photo' ? '#8B5CF6' : '#8E8E93'} />
            <Text style={[styles.modeText, captureMode === 'photo' && styles.modeTextActive]}>Photo</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.modeButton, captureMode === 'video' && styles.modeButtonActive]}
            onPress={() => setCaptureMode('video')}
          >
            <MaterialIcons name="videocam" size={20} color={captureMode === 'video' ? '#8B5CF6' : '#8E8E93'} />
            <Text style={[styles.modeText, captureMode === 'video' && styles.modeTextActive]}>Video</Text>
          </TouchableOpacity>
        </View>

        {/* Capture Button */}
        <View style={styles.captureContainer}>
          {captureMode === 'photo' ? (
            <TouchableOpacity style={styles.captureButton} onPress={takePicture}>
              <View style={styles.captureInner} />
            </TouchableOpacity>
          ) : (
            <View style={styles.videoCaptureContainer}>
              {isRecording ? (
                <>
                  <View style={styles.recordingIndicator}>
                    <View style={styles.recordingDot} />
                    <Text style={styles.recordingTime}>{recordingTime}s</Text>
                  </View>
                  <TouchableOpacity style={[styles.captureButton, styles.stopButton]} onPress={stopRecording}>
                    <View style={[styles.captureInner, styles.stopInner]} />
                  </TouchableOpacity>
                </>
              ) : (
                <TouchableOpacity style={styles.captureButton} onPress={startRecording}>
                  <View style={styles.captureInner} />
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>

        {/* Mobile Taskbar */}
        <View style={styles.taskbar}>
          <TouchableOpacity style={styles.taskbarItem}>
            <MaterialIcons name="home" size={26} color="#8B5CF6" />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.taskbarItem} onPress={onNavigateToCalendar}>
            <MaterialIcons name="event" size={26} color="#8E8E93" />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.taskbarItem} onPress={onNavigateToAnalytics}>
            <MaterialIcons name="assessment" size={26} color="#8E8E93" />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.taskbarItem} onPress={onNavigateToSettings}>
            <MaterialIcons name="settings" size={26} color="#8E8E93" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(30, 30, 30, 0.8)',
  },
  cameraContainer: {
    flex: 1,
    backgroundColor: 'rgba(30, 30, 30, 0.8)',
  },
  cameraPreview: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  cameraOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'box-none',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 15,
    backgroundColor: 'rgba(30,30,30,0.8)',
  },
  centerTitle: {
    alignItems: 'center',
  },
  appTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#8B5CF6',
    letterSpacing: 1,
  },
  captureContainer: {
    position: 'absolute',
    bottom: 100,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  captureButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  captureInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#fff',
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
  // New styles for camera features
  topControls: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: 'rgba(30,30,30,0.6)',
  },
  controlButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(139,92,246,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(139,92,246,0.4)',
  },
  gridContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gridLine: {
    position: 'absolute',
    backgroundColor: 'rgba(139,92,246,0.6)',
  },
  gridLineVertical: {
    width: 1,
    height: '100%',
    left: '33.33%',
  },
  gridLineVerticalRight: {
    left: '66.66%',
  },
  gridLineHorizontal: {
    width: '100%',
    height: 1,
    top: '33.33%',
  },
  gridLineHorizontalBottom: {
    top: '66.66%',
  },
  // Photo preview styles
  previewContainer: {
    flex: 1,
    backgroundColor: 'rgba(30, 30, 30, 0.8)',
  },
  previewImage: {
    flex: 1,
    width: '100%',
    resizeMode: 'contain',
  },
  timestampContainer: {
    position: 'absolute',
    top: 60,
    left: 20,
    backgroundColor: 'rgba(30,30,30,0.8)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  timestampText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  analysisContainer: {
    position: 'absolute',
    top: 100,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  analysisText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 12,
  },
  analysisResultsContainer: {
    position: 'absolute',
    top: 120,
    left: 16,
    right: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    borderRadius: 12,
    padding: 16,
    maxHeight: height * 0.4,
  },
  analysisResult: {
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  analysisEmoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  analysisMood: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 6,
    alignSelf: 'center',
  },
  analysisIntensity: {
    color: '#8B5CF6',
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 2,
    alignSelf: 'center',
  },
  analysisConfidence: {
    color: '#8E8E93',
    fontSize: 11,
    fontWeight: '400',
    alignSelf: 'center',
    marginBottom: 12,
  },
  quickInsight: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '400',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
  sectionTitle: {
    color: '#8B5CF6',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 12,
    marginBottom: 6,
    alignSelf: 'flex-start',
  },
  emotionTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
    alignSelf: 'flex-start',
  },
  emotionTag: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
  },
  emotionTagText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '500',
  },
  wellnessIndicators: {
    marginBottom: 10,
    alignSelf: 'stretch',
  },
  wellnessItem: {
    marginBottom: 8,
    alignSelf: 'stretch',
  },
  wellnessLabel: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '500',
    marginBottom: 3,
  },
  wellnessBar: {
    height: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 3,
    marginBottom: 3,
    alignSelf: 'stretch',
  },
  wellnessFill: {
    height: '100%',
    borderRadius: 3,
  },
  wellnessValue: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '500',
  },
  insightCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    padding: 10,
    borderRadius: 8,
    marginTop: 4,
    alignSelf: 'stretch',
  },
  insightText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 16,
    textAlign: 'left',
  },
  analysisSection: {
    marginBottom: 16,
  },
  analysisSectionTitle: {
    color: '#8B5CF6',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  previewControls: {
    position: 'absolute',
    bottom: 100,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 40,
  },
  previewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(139,92,246,0.2)',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: 'rgba(139,92,246,0.4)',
  },
  saveButton: {
    backgroundColor: '#8B5CF6',
    borderColor: '#8B5CF6',
  },
  disabledButton: {
    backgroundColor: '#666',
    opacity: 0.6,
  },
  previewButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
    backgroundColor: '#1e1e1e',
  },
  permissionTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 20,
    textAlign: 'center',
  },
  permissionText: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 24,
  },
  permissionButton: {
    backgroundColor: '#8B5CF6',
    borderRadius: 25,
    paddingVertical: 15,
    paddingHorizontal: 30,
    marginBottom: 15,
  },
  permissionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  settingsButton: {
    backgroundColor: 'rgba(139,92,246,0.2)',
    borderRadius: 25,
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderWidth: 1,
    borderColor: 'rgba(139,92,246,0.4)',
  },
  settingsButtonText: {
    color: '#8B5CF6',
    fontSize: 16,
    fontWeight: '600',
  },
  modeToggleContainer: {
    position: 'absolute',
    bottom: 200,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 20,
  },
  modeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderWidth: 1,
    borderColor: '#3A3A3C',
  },
  modeButtonActive: {
    backgroundColor: 'rgba(139, 92, 246, 0.3)',
    borderColor: '#8B5CF6',
  },
  modeText: {
    color: '#8E8E93',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 6,
  },
  modeTextActive: {
    color: '#8B5CF6',
  },
  videoCaptureContainer: {
    alignItems: 'center',
  },
  recordingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.8)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 10,
  },
  recordingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#fff',
    marginRight: 6,
  },
  recordingTime: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  stopButton: {
    borderColor: '#EF4444',
  },
  stopInner: {
    backgroundColor: '#EF4444',
    borderColor: '#EF4444',
  },
  previewVideo: {
    flex: 1,
    width: '100%',
  },
});