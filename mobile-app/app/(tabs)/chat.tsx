import { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, FlatList, SafeAreaView, KeyboardAvoidingView, Platform, LayoutAnimation, UIManager, ScrollView, StatusBar, Keyboard } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Send, Sparkles, Bot } from 'lucide-react-native';
import { api } from '../../lib/api';
import { RADIUS } from '../../constants/theme';
import { AnimatedPressable } from '../../components/AnimatedPressable';
import { Skeleton } from '../../components/Skeleton';
import { useTheme } from '../../context/ThemeContext';

// Enable LayoutAnimation for Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const TypeWriterText = ({ text, isTyping, theme }: { text: string, isTyping?: boolean, theme: any }) => {
  const [displayedText, setDisplayedText] = useState(isTyping ? '' : text);

  useEffect(() => {
    if (!isTyping) {
      setDisplayedText(text);
      return;
    }

    let i = 0;
    const interval = setInterval(() => {
      setDisplayedText(text.substring(0, i + 1));
      i += Math.max(1, Math.floor(text.length / 50)); // Type faster for long text
      if (i >= text.length) {
        setDisplayedText(text);
        clearInterval(interval);
      }
    }, 20);

    return () => clearInterval(interval);
  }, [text, isTyping]);

  return <Text style={{ fontSize: 15, lineHeight: 22, color: theme.textPrimary }}>{displayedText}</Text>;
};

export default function ChatScreen() {
  const { theme, isDark } = useTheme();
  const [messages, setMessages] = useState<any[]>([{ role: 'system', content: 'Hi! I am the HealthyPick AI. Ask me about ingredients, diets, or healthy alternatives!' }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const flatListRef = useRef<FlatList>(null);

  const [keyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    const showSub = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', () => setKeyboardVisible(true));
    const hideSub = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide', () => setKeyboardVisible(false));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  useEffect(() => {
    // Scroll to bottom when messages change
    if (messages.length > 0) {
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [messages, loading]);

  const sendMessage = async () => {
    if (!input.trim()) return;
    
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    const userMessage = { role: 'user', content: input.trim() };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      if (!sessionId) {
        const sessionRes = await api.post('/ai/conversation');
        setSessionId(sessionRes.data.id);
        const replyRes = await api.post(`/ai/conversation/${sessionRes.data.id}/message`, { content: userMessage.content });
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setMessages(prev => [...prev, { role: 'assistant', content: replyRes.data.content, isTyping: true }]);
      } else {
        const replyRes = await api.post(`/ai/conversation/${sessionId}/message`, { content: userMessage.content });
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setMessages(prev => [...prev, { role: 'assistant', content: replyRes.data.content, isTyping: true }]);
      }
    } catch (error) {
      console.error(error);
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setMessages(prev => [...prev, { role: 'system', content: 'Sorry, I am having trouble connecting to the network right now.', isTyping: true }]);
    } finally {
      setLoading(false);
    }
  };

  const renderMessage = ({ item }: { item: any }) => {
    const isUser = item.role === 'user';
    return (
      <Animated.View 
        entering={FadeInUp.duration(400).springify()}
        style={[{ flexDirection: 'row', marginBottom: 16, alignItems: 'flex-end' }, isUser ? { justifyContent: 'flex-end' } : { justifyContent: 'flex-start' }]}
      >
        {!isUser && (
          <View style={{ backgroundColor: theme.aiAccent, width: 34, height: 34, borderRadius: 17, justifyContent: 'center', alignItems: 'center', marginRight: 8, shadowColor: theme.aiAccent, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.6, shadowRadius: 10, elevation: 4 }}>
            <Sparkles size={16} color="#fff" />
          </View>
        )}
        <View style={[
          { maxWidth: '75%', paddingHorizontal: 16, paddingVertical: 12, borderRadius: RADIUS.lg },
          isUser
            ? { backgroundColor: theme.primary, borderBottomRightRadius: 4, shadowColor: theme.primary, shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.4, shadowRadius: 10, elevation: 4 }
            : { backgroundColor: theme.surfaceElevated, borderBottomLeftRadius: 4, borderWidth: 1, borderColor: theme.border }
        ]}>
          {isUser ? (
            <Text style={{ fontSize: 15, lineHeight: 22, color: '#fff' }}>{item.content}</Text>
          ) : (
            <TypeWriterText text={item.content} isTyping={item.isTyping} theme={theme} />
          )}
        </View>
      </Animated.View>
    );
  };

  const SUGGESTIONS = [
    "Show high protein snacks",
    "Biscuits with no added sugar",
    "Healthy alternatives",
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.surface} />
      <View style={{ paddingHorizontal: 20, paddingVertical: 14, backgroundColor: theme.surface, borderBottomWidth: 1, borderBottomColor: theme.border, flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: theme.surfaceGlass, borderWidth: 1.5, borderColor: theme.borderAccent, justifyContent: 'center', alignItems: 'center', marginRight: 12, shadowColor: theme.aiAccent, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.5, shadowRadius: 12 }}>
          <Bot size={22} color={theme.aiAccent} />
        </View>
        <View>
          <Text style={{ fontSize: 18, fontWeight: '800', color: theme.textPrimary, letterSpacing: -0.3 }}>HealthyPick AI</Text>
          <Text style={{ fontSize: 12, color: theme.aiAccent, fontWeight: '600' }}>Always here to help</Text>
        </View>
      </View>

      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'padding'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(_, index) => index.toString()}
          renderItem={renderMessage}
          contentContainerStyle={{ padding: 16, paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={
            loading ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8, marginBottom: 16 }}>
                <View style={{ backgroundColor: theme.aiAccent, width: 34, height: 34, borderRadius: 17, justifyContent: 'center', alignItems: 'center', marginRight: 8, shadowColor: theme.aiAccent, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.5, shadowRadius: 10 }}>
                  <Sparkles size={16} color="#fff" />
                </View>
                <View style={{ backgroundColor: theme.surfaceElevated, paddingHorizontal: 16, paddingVertical: 14, borderRadius: RADIUS.lg, borderBottomLeftRadius: 4, borderWidth: 1, borderColor: theme.border }}>
                  <Skeleton width={110} height={14} borderRadius={4} />
                </View>
              </View>
            ) : null
          }
        />

        {!loading && (
          <View style={{ paddingBottom: 10 }}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}>
              {SUGGESTIONS.map((suggestion, index) => (
                <AnimatedPressable
                  key={index}
                  style={{ backgroundColor: theme.surfaceGlass, paddingHorizontal: 14, paddingVertical: 8, borderRadius: RADIUS.full, borderWidth: 1.5, borderColor: theme.borderAccent, marginRight: 8 }}
                  onPress={() => setInput(suggestion)}
                >
                  <Text style={{ fontSize: 13, color: theme.aiAccent, fontWeight: '600' }}>{suggestion}</Text>
                </AnimatedPressable>
              ))}
            </ScrollView>
          </View>
        )}

        <View style={{ flexDirection: 'row', padding: 12, paddingHorizontal: 16, backgroundColor: theme.surface, borderTopWidth: 1, borderTopColor: theme.border, alignItems: 'flex-end', paddingBottom: keyboardVisible ? 24 : (Platform.OS === 'ios' ? 24 : 100) }}>
          <TextInput
            style={{ flex: 1, backgroundColor: theme.surfaceGlass, borderRadius: RADIUS.full, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 12, fontSize: 15, color: theme.textPrimary, maxHeight: 120, minHeight: 48, borderWidth: 1, borderColor: theme.border }}
            placeholder="Ask HealthyPick AI..."
            placeholderTextColor={theme.textTertiary}
            value={input}
            onChangeText={setInput}
            onSubmitEditing={sendMessage}
            returnKeyType="send"
            blurOnSubmit={false}
            multiline={false}
          />
          <AnimatedPressable 
            style={{ backgroundColor: (!input.trim() || loading) ? theme.borderDark : theme.aiAccent, width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginLeft: 12, shadowColor: theme.aiAccent, shadowOffset: { width: 0, height: 4 }, shadowOpacity: (!input.trim() || loading) ? 0 : 0.5, shadowRadius: 12, elevation: (!input.trim() || loading) ? 0 : 5 }} 
            onPress={sendMessage}
            disabled={!input.trim() || loading}
          >
            <Send size={20} color={(!input.trim() || loading) ? theme.textTertiary : '#fff'} style={{ marginLeft: -2 }} />
          </AnimatedPressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
