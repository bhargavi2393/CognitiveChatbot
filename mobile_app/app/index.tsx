import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function LandingPage() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const handleStartIQ = () => {
    router.push({ pathname: '/chat', params: { type: 'iq' } });
  };

  const handleStartEQ = () => {
    router.push({ pathname: '/chat', params: { type: 'eq' } });
  };

  const textStyle = { color: isDark ? '#fff' : '#333' };
  const subTextStyle = { color: isDark ? '#aaa' : '#666' };
  const cardBg = { backgroundColor: isDark ? '#1a1a2e' : '#ffffff' };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDark ? '#0f0f1a' : '#f5f5f5' }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.heroSection}>
          <Text style={[styles.heroTitle, textStyle]}>Cognitive & Emotional Intelligence Assessment</Text>
          <Text style={[styles.heroSubtitle, subTextStyle]}>
            Discover your cognitive abilities and emotional intelligence through our comprehensive assessment
          </Text>
        </View>

        <View style={styles.featuresGrid}>
          <View style={[styles.featureCard, cardBg]}>
            <Text style={styles.featureIcon}>🧠</Text>
            <Text style={[styles.featureTitle, textStyle]}>IQ Assessment</Text>
            <Text style={[styles.featureText, subTextStyle]}>Measure your cognitive abilities with scientifically validated questions covering logical reasoning, pattern recognition, and problem-solving skills.</Text>
          </View>

          <View style={[styles.featureCard, cardBg]}>
            <Text style={styles.featureIcon}>❤️</Text>
            <Text style={[styles.featureTitle, textStyle]}>EQ Assessment</Text>
            <Text style={[styles.featureText, subTextStyle]}>Evaluate your emotional intelligence using the Profile of Emotional Competence (PEC) methodology with 50 carefully designed scenarios.</Text>
          </View>
          
          <View style={[styles.featureCard, cardBg]}>
            <Text style={styles.featureIcon}>🤖</Text>
            <Text style={[styles.featureTitle, textStyle]}>AI-Powered Insights</Text>
            <Text style={[styles.featureText, subTextStyle]}>Get personalized recommendations and development suggestions powered by advanced AI analysis of your assessment results.</Text>
          </View>
        </View>

        <View style={styles.ctaSection}>
          <Text style={[styles.ctaTitle, textStyle]}>Ready to Begin Your Journey?</Text>
          <Text style={[styles.ctaText, subTextStyle]}>Choose which assessment you'd like to take or take both for a complete evaluation.</Text>
          
          <View style={styles.buttonGroup}>
            <TouchableOpacity style={[styles.assessmentBtn, styles.iqBtn]} onPress={handleStartIQ}>
              <Text style={styles.btnText}>🧠 Start IQ Assessment</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.assessmentBtn, styles.eqBtn]} onPress={handleStartEQ}>
              <Text style={styles.btnText}>❤️ Start EQ Assessment</Text>
            </TouchableOpacity>
          </View>
          <Text style={[styles.privacyNote, subTextStyle]}>
            Your responses are anonymous and used only for generating your personalized assessment results.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    alignItems: 'center',
  },
  heroSection: {
    marginVertical: 40,
    alignItems: 'center',
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
    color: '#4facfe',
  },
  heroSubtitle: {
    fontSize: 16,
    textAlign: 'center',
    paddingHorizontal: 10,
    lineHeight: 24,
  },
  featuresGrid: {
    width: '100%',
    marginBottom: 40,
  },
  featureCard: {
    padding: 20,
    borderRadius: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  featureIcon: {
    fontSize: 32,
    marginBottom: 10,
  },
  featureTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  featureText: {
    fontSize: 14,
    lineHeight: 20,
  },
  ctaSection: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 40,
  },
  ctaTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  ctaText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
  },
  buttonGroup: {
    width: '100%',
    gap: 15,
    marginBottom: 20,
  },
  assessmentBtn: {
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 30,
    alignItems: 'center',
  },
  iqBtn: {
    backgroundColor: '#4facfe',
  },
  eqBtn: {
    backgroundColor: '#ff0844',
  },
  btnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  privacyNote: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 10,
  },
});
