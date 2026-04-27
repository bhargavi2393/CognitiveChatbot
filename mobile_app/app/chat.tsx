import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  KeyboardAvoidingView, 
  Platform,
  ActivityIndicator,
  SafeAreaView,
  Image
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import axios from 'axios';
import { Config } from '../constants/Config';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface Message {
  sender: 'bot' | 'user';
  text: string;
  imageUrl?: string;
  timestamp: Date;
}

export default function ChatAssessment() {
  const { type } = useLocalSearchParams<{ type: string }>();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<any>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [questionNumber, setQuestionNumber] = useState(0);
  const [phase, setPhase] = useState<'chat' | 'results'>('chat');
  const [results, setResults] = useState<any>(null);
  
  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    startAssessment();
  }, [type]);

  const addMessage = (sender: 'bot' | 'user', text: string, imageUrl?: string) => {
    setMessages(prev => [...prev, { sender, text, imageUrl, timestamp: new Date() }]);
  };

  const startAssessment = async () => {
    setMessages([]);
    setQuestionNumber(0);
    setIsTyping(true);

    try {
      let token = sessionToken;
      if (!token) {
        const authResponse = await axios.post(`${Config.API_BASE}/auth/anonymous`);
        token = authResponse.data.token;
        setSessionToken(token);
      }

      const response = await axios.get(`${Config.API_BASE}/assessment/start?type=${type}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setCurrentQuestion(response.data.question);
      setQuestionNumber(1);

      if (type === 'iq') {
        addMessage('bot', 'Welcome to the IQ Assessment! 🧠');
        addMessage('bot', 'This section consists of cognitive and pattern recognition tasks. Your answers will assess your logical reasoning, analytical thinking, and problem-solving abilities.');
        addMessage('bot', `Let's begin! Here's your first question:`);
        addMessage('bot', `Question 1: ${response.data.question.question}`, response.data.question.imageUrl);
        if (response.data.question.options) {
          response.data.question.options.forEach((option: string, index: number) => {
            addMessage('bot', `${String.fromCharCode(65 + index)}. ${option}`);
          });
          addMessage('bot', 'Please respond with A, B, C, or D.');
        }
      } else {
        addMessage('bot', 'Welcome to the EQ Assessment! 💭');
        addMessage('bot', 'This section assesses your Emotional Intelligence - your ability to understand and manage emotions in yourself and others.');
        addMessage('bot', `Let's begin! Here's your first question:`);
        addMessage('bot', `Question 1: ${response.data.question.question}`);
        addMessage('bot', 'Please rate on a scale of 1-5 where:\n1 = Strongly Disagree / Never\n2 = Disagree / Rarely\n3 = Neutral / Sometimes\n4 = Agree / Often\n5 = Strongly Agree / Always');
        addMessage('bot', 'Please respond with 1, 2, 3, 4, or 5.');
      }
    } catch (error) {
      console.error('Start assessment error:', error);
      addMessage('bot', 'Error starting assessment. Please ensure the backend is running and reachable.');
    } finally {
      setIsTyping(false);
    }
  };

  const submitAnswer = async (answer: string) => {
    if (!currentQuestion || !sessionToken) return;

    setIsTyping(true);
    try {
      const response = await axios.post(`${Config.API_BASE}/assessment/answer`, {
        questionId: currentQuestion.id,
        answer,
        timeTaken: 1000
      }, {
        headers: { Authorization: `Bearer ${sessionToken}` }
      });

      const maxQuestions = type === 'iq' ? 16 : 50;

      if (type === 'iq' && questionNumber >= maxQuestions) {
        await completeAssessment();
      } else if (response.data.nextQuestion) {
        setCurrentQuestion(response.data.nextQuestion);
        setQuestionNumber(prev => prev + 1);
        
        addMessage('bot', `Question ${questionNumber + 1}: ${response.data.nextQuestion.question}`, response.data.nextQuestion.imageUrl);
        
        if (type === 'eq') {
          addMessage('bot', 'Please rate on a scale of 1-5 (1=Never, 5=Always).');
        } else if (response.data.nextQuestion.options) {
          response.data.nextQuestion.options.forEach((option: string, index: number) => {
            addMessage('bot', `${String.fromCharCode(65 + index)}. ${option}`);
          });
          addMessage('bot', 'Please respond with A, B, C, or D.');
        }
      } else {
        await completeAssessment();
      }
    } catch (error: any) {
      console.error('Submit answer error:', error);
      const message = error.response?.data?.error || 'Error submitting answer.';
      addMessage('bot', message);
    }
    setIsTyping(false);
  };

  const completeAssessment = async () => {
    if (!sessionToken) return;
    setIsTyping(true);
    try {
      const endpoint = type === 'iq' ? '/assessment/complete-iq' : '/assessment/complete-eq';
      const response = await axios.post(`${Config.API_BASE}${endpoint}`, {}, {
        headers: { Authorization: `Bearer ${sessionToken}` }
      });
      
      setResults(response.data);
      setPhase('results');
      
      addMessage('bot', `🎉 Assessment Complete!`);
    } catch (error: any) {
      console.error('Complete assessment error:', error);
      const message = error.response?.data?.error || 'Error completing assessment.';
      addMessage('bot', message);
    }
    setIsTyping(false);
  };

  const handleSend = () => {
    if (!input.trim() || isTyping) return;
    addMessage('user', input);
    const userInput = input.toLowerCase().trim();
    setInput('');
    
    if (type === 'iq' && ['a', 'b', 'c', 'd'].includes(userInput)) {
      submitAnswer(userInput.toUpperCase());
    } else if (type === 'eq' && ['1', '2', '3', '4', '5'].includes(userInput)) {
      submitAnswer(userInput);
    } else {
      const prompt = type === 'iq' ? 'Please answer with A, B, C, or D.' : 'Please answer with 1, 2, 3, 4, or 5.';
      addMessage('bot', `I did not understand that. ${prompt}`);
    }
  };

  // Simple Markdown Bold parser for React Native Text
  const renderFormattedText = (text: string) => {
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <Text key={index} style={{ fontWeight: 'bold' }}>{part.slice(2, -2)}</Text>;
      }
      return <Text key={index}>{part}</Text>;
    });
  };

  const renderResults = () => {
    if (!results) return null;

    return (
      <ScrollView style={styles.resultsContainer}>
        <View style={[styles.resultCard, { backgroundColor: isDark ? '#1e1e2d' : '#fff' }]}>
          <Text style={[styles.resultHeading, { color: isDark ? '#fff' : '#333' }]}>
            {type === 'iq' ? 'IQ Assessment Results' : 'EQ Assessment Results'}
          </Text>
          <View style={styles.resultRow}>
            <Text style={[styles.resultLabel, { color: isDark ? '#aaa' : '#666' }]}>Score:</Text>
            <Text style={[styles.resultValue, { color: type === 'iq' ? '#4facfe' : '#ff0844' }]}>
              {type === 'iq' ? results.iqScore : results.eqScore}
            </Text>
          </View>
          {type === 'eq' && results.eqDetail && results.eqDetail.factors && (
            <>
              <View style={styles.resultRow}>
                <Text style={[styles.resultLabel, { color: isDark ? '#aaa' : '#666' }]}>Intrapersonal Factor:</Text>
                <Text style={[styles.resultValue, { color: isDark ? '#fff' : '#333' }]}>{(results.eqDetail.factors.intrapersonal || 0).toFixed(1)}/5</Text>
              </View>
              <View style={styles.resultRow}>
                <Text style={[styles.resultLabel, { color: isDark ? '#aaa' : '#666' }]}>Interpersonal Factor:</Text>
                <Text style={[styles.resultValue, { color: isDark ? '#fff' : '#333' }]}>{(results.eqDetail.factors.interpersonal || 0).toFixed(1)}/5</Text>
              </View>
            </>
          )}
        </View>

        <View style={[styles.resultCard, { backgroundColor: isDark ? '#1e1e2d' : '#fff' }]}>
          <Text style={[styles.resultHeading, { color: isDark ? '#fff' : '#333' }]}>Development Suggestions</Text>
          <View style={styles.suggestionTextContainer}>
            {results.suggestions.split('\n').map((line: string, index: number) => {
              if (!line.trim()) return null;
              return (
                <Text key={index} style={[styles.suggestionText, { color: isDark ? '#ccc' : '#444' }]}>
                  {renderFormattedText(line)}
                </Text>
              );
            })}
          </View>
        </View>

        <TouchableOpacity style={styles.homeBtn} onPress={() => router.push('/')}>
          <Text style={styles.homeBtnText}>Back to Home</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDark ? '#0f0f1a' : '#f5f5f5' }]}>
      <KeyboardAvoidingView 
        style={styles.keyboardView} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        {phase === 'chat' && (
          <View style={styles.progressContainer}>
            <Text style={[styles.progressText, { color: isDark ? '#aaa' : '#666' }]}>
              Question {questionNumber} of {type === 'iq' ? '16' : '50'}
            </Text>
            <View style={styles.progressBarBg}>
              <View 
                style={[
                  styles.progressBarFill, 
                  { 
                    width: `${(questionNumber / (type === 'iq' ? 16 : 50)) * 100}%`,
                    backgroundColor: type === 'iq' ? '#4facfe' : '#ff0844'
                  }
                ]} 
              />
            </View>
          </View>
        )}

        {phase === 'results' ? (
          renderResults()
        ) : (
          <ScrollView 
            style={styles.messagesContainer}
            ref={scrollViewRef}
            onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
          >
            {messages.map((msg, index) => (
              <View 
                key={index} 
                style={[
                  styles.messageWrapper, 
                  msg.sender === 'user' ? styles.messageUser : styles.messageBot
                ]}
              >
                <View style={[
                  styles.bubble, 
                  msg.sender === 'user' ? styles.bubbleUser : [styles.bubbleBot, { backgroundColor: isDark ? '#2a2a3e' : '#fff' }]
                ]}>
                  {msg.imageUrl && (
                    <Image 
                      source={{ uri: `${Config.API_BASE.replace('/api', '')}${msg.imageUrl}` }} 
                      style={styles.messageImage} 
                      resizeMode="contain"
                    />
                  )}
                  <Text style={[
                    styles.messageText, 
                    msg.sender === 'user' ? styles.messageTextUser : [styles.messageTextBot, { color: isDark ? '#fff' : '#333' }]
                  ]}>
                    {renderFormattedText(msg.text)}
                  </Text>
                </View>
              </View>
            ))}
            {isTyping && (
              <View style={[styles.messageWrapper, styles.messageBot]}>
                <View style={[styles.bubble, styles.bubbleBot, { backgroundColor: isDark ? '#2a2a3e' : '#fff' }]}>
                  <ActivityIndicator size="small" color={type === 'iq' ? '#4facfe' : '#ff0844'} />
                </View>
              </View>
            )}
          </ScrollView>
        )}

        {phase === 'chat' && (
          <View style={[styles.inputContainer, { backgroundColor: isDark ? '#1a1a2e' : '#fff' }]}>
            <TextInput
              style={[styles.input, { color: isDark ? '#fff' : '#333', backgroundColor: isDark ? '#2a2a3e' : '#f0f0f0' }]}
              value={input}
              onChangeText={setInput}
              placeholder={type === 'iq' ? "Answer with A, B, C, or D..." : "Answer with 1, 2, 3, 4, or 5..."}
              placeholderTextColor={isDark ? '#888' : '#aaa'}
              editable={!isTyping}
              onSubmitEditing={handleSend}
            />
            <TouchableOpacity 
              style={[styles.sendButton, { backgroundColor: type === 'iq' ? '#4facfe' : '#ff0844', opacity: isTyping ? 0.5 : 1 }]} 
              onPress={handleSend}
              disabled={isTyping}
            >
              <Text style={styles.sendButtonText}>Send</Text>
            </TouchableOpacity>
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  progressContainer: {
    padding: 15,
    paddingTop: 10,
  },
  progressText: {
    fontSize: 14,
    marginBottom: 8,
    textAlign: 'center',
    fontWeight: '600',
  },
  progressBarBg: {
    height: 6,
    backgroundColor: 'rgba(150, 150, 150, 0.2)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  messagesContainer: {
    flex: 1,
    paddingHorizontal: 15,
  },
  messageWrapper: {
    marginBottom: 15,
    flexDirection: 'row',
  },
  messageUser: {
    justifyContent: 'flex-end',
  },
  messageBot: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '85%',
    padding: 12,
    borderRadius: 18,
  },
  bubbleUser: {
    backgroundColor: '#4facfe',
    borderBottomRightRadius: 4,
  },
  bubbleBot: {
    borderBottomLeftRadius: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22,
  },
  messageTextUser: {
    color: '#fff',
  },
  messageTextBot: {
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 10,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(150, 150, 150, 0.1)',
  },
  input: {
    flex: 1,
    height: 45,
    borderRadius: 22.5,
    paddingHorizontal: 15,
    fontSize: 16,
    marginRight: 10,
  },
  sendButton: {
    height: 45,
    width: 70,
    borderRadius: 22.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  resultsContainer: {
    flex: 1,
    padding: 20,
  },
  resultCard: {
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  resultHeading: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(150, 150, 150, 0.2)',
    paddingBottom: 10,
  },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
    alignItems: 'center',
  },
  resultLabel: {
    fontSize: 16,
  },
  resultValue: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  suggestionTextContainer: {
    gap: 10,
  },
  suggestionText: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 8,
  },
  homeBtn: {
    backgroundColor: '#333',
    padding: 15,
    borderRadius: 30,
    alignItems: 'center',
    marginBottom: 40,
  },
  homeBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  messageImage: {
    width: '100%',
    height: 200,
    borderRadius: 10,
    marginBottom: 10,
  },
});
