import React, { useState, useRef, useEffect } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  ScrollView, 
  Image, 
  TouchableOpacity, 
  SafeAreaView,
  StatusBar,
  Dimensions,
  Alert,
  ActivityIndicator,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Animated,
  Easing
} from 'react-native';
import { Feather, MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');
const STATUS_BAR_HEIGHT = Platform.OS === 'android' ? StatusBar.currentHeight || 24 : 44;

// Typing animation component used in mood overlay
const TypingText = ({ text, onDone, style }) => {
  const [displayed, setDisplayed] = useState('');
  useEffect(() => {
    let i = 0;
    setDisplayed('');
    const iv = setInterval(() => {
      setDisplayed(text.slice(0, i + 1));
      i++;
      if (i === text.length) { clearInterval(iv); onDone && onDone(); }
    }, 22);
    return () => clearInterval(iv);
  }, [text]);
  return <Text style={style}>{displayed}</Text>;
};

const HomeScreen = ({ onNavigate = () => {} }) => {
  const [waterCups, setWaterCups] = useState(4);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [chatVisible, setChatVisible] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [isTypingEffect, setIsTypingEffect] = useState(false);
  const [notifVisible, setNotifVisible] = useState(false);

  // MOOD OVERLAY STATE
  const [moodOverlay, setMoodOverlay] = useState(null);
  const [moodTypingDone, setMoodTypingDone] = useState(false);
  const [moodReplyText, setMoodReplyText] = useState('');
  const moodCardAnim = useRef(new Animated.Value(0)).current;
  const moodFabAnim = useRef(new Animated.Value(0)).current;
  const moodReplyAnim = useRef(new Animated.Value(0)).current;
  const moodEmojiScale = useRef(new Animated.Value(0)).current;

  // Chat animation values
  const chatSlideAnim = useRef(new Animated.Value(width)).current;
  const chatOpacityAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const [chatHistory, setChatHistory] = useState([
    { role: 'ai', content: "Hi Opeyemi! I'm your health companion. How are you feeling today?" }
  ]);

  const scrollViewRef = useRef();
  const totalGoal = 8;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.12, duration: 1000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, []);

  const openChat = () => {
    setChatVisible(true);
    Animated.parallel([
      Animated.timing(chatSlideAnim, { toValue: 0, duration: 380, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(chatOpacityAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
    ]).start();
  };

  const closeChat = () => {
    Animated.parallel([
      Animated.timing(chatSlideAnim, { toValue: width, duration: 320, easing: Easing.in(Easing.cubic), useNativeDriver: true }),
      Animated.timing(chatOpacityAnim, { toValue: 0, duration: 280, useNativeDriver: true }),
    ]).start(() => setChatVisible(false));
  };

  useEffect(() => {
    if (chatVisible) {
      setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [chatHistory, isAiLoading]);

  const MOOD_AI_LINES = {
    Great:  "You're glowing today! Since you're feeling great, let's keep that energy up. You're at {cups}/{goal} cups. Just {left} more to hit your goal!",
    Good:   "Good is a great place to be. You've had {cups}/{goal} cups so far. Drink {left} more and you'll be fully fuelled for the day!",
    Okay:   "That's okay, some days are just okay. Be gentle with yourself. You've had {cups}/{goal} cups. Sipping water helps your body stay steady even on flat days.",
    Low:    "I hear you. Low days are real. Your body still needs care. You're at {cups}/{goal} cups. Try to get {left} more in. You're not alone. 💙",
  };

  const triggerMoodOverlay = (emoji, label) => {
    const left = Math.max(0, totalGoal - waterCups);
    const rawLine = MOOD_AI_LINES[label] || "How are you feeling? Let's chat!";
    const aiText = rawLine
      .replace('{cups}', waterCups)
      .replace('{goal}', totalGoal)
      .replace('{left}', left);

    moodCardAnim.setValue(0);
    moodFabAnim.setValue(0);
    moodReplyAnim.setValue(0);
    moodEmojiScale.setValue(0);
    setMoodTypingDone(false);
    setMoodReplyText('');
    setMoodOverlay({ emoji, label, aiText });

    Animated.parallel([
      Animated.spring(moodCardAnim, { toValue: 1, useNativeDriver: true, tension: 60, friction: 8 }),
      Animated.spring(moodEmojiScale, { toValue: 1, useNativeDriver: true, tension: 80, friction: 6, delay: 120 }),
    ]).start();
  };

  const onMoodTypingDone = () => {
    setMoodTypingDone(true);
    Animated.spring(moodFabAnim, { toValue: 1, useNativeDriver: true, tension: 55, friction: 7, delay: 200 }).start();
    Animated.timing(moodReplyAnim, { toValue: 1, duration: 350, delay: 500, useNativeDriver: true }).start();
  };

  const closeMoodOverlay = () => {
    Animated.timing(moodCardAnim, { toValue: 0, duration: 260, useNativeDriver: true }).start(() => setMoodOverlay(null));
  };

  const openChatFromMood = () => {
    const seedMsg = moodReplyText.trim()
      ? moodReplyText
      : `I'm feeling ${moodOverlay.label.toLowerCase()} today.`;
    setChatHistory(prev => [...prev, { role: 'user', content: seedMsg }]);
    closeMoodOverlay();
    setTimeout(() => {
      openChat();
      sendMessageToAi(seedMsg, false);
    }, 300);
  };

  const typeMessage = (fullText) => {
    setIsTypingEffect(true);
    let currentText = '';
    let index = 0;
    setChatHistory(prev => [...prev, { role: 'ai', content: '' }]);
    const interval = setInterval(() => {
      currentText += fullText[index];
      setChatHistory(prev => {
        const updated = [...prev];
        updated[updated.length - 1].content = currentText;
        return updated;
      });
      index++;
      if (index === fullText.length) {
        clearInterval(interval);
        setIsTypingEffect(false);
      }
    }, 15);
  };

  const sendMessageToAi = async (userText, isAutomated = false) => {
    if (!userText && chatHistory.length > 1) return;
    const currentInput = userText || `The user has drank ${waterCups} cups of water today. Give a quick supportive tip.`;

    if (userText && !isAutomated) {
      setChatHistory(prev => [...prev, { role: 'user', content: userText }]);
      setChatMessage('');
    }

    setIsAiLoading(true);
    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.EXPO_PUBLIC_GROQ_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'llama-3.1-8b-instant',
          messages: [
            {
              role: 'system',
              content: "You are a supportive Sickle Cell health companion. Carecell was brought to life by a team of 6 hardworking student researchers and biologists. The team lead, Iwuoha David, is a student at the university of lagos. CRITICAL: Never give medical prescriptions. If asked for medical help, tell the user to consult their doctor. Always be encouraging."
            },
            { role: 'user', content: currentInput }
          ],
          temperature: 0.7
        })
      });

      const data = await response.json();
      if (response.ok && data.choices && data.choices.length > 0) {
        const aiReply = data.choices[0].message.content;
        setIsAiLoading(false);
        typeMessage(aiReply);
      } else {
        setChatHistory(prev => [...prev, { role: 'ai', content: "I'm having a little trouble thinking right now." }]);
      }
    } catch (error) {
      setChatHistory(prev => [...prev, { role: 'ai', content: "I couldn't reach the AI. Stay hydrated!" }]);
    } finally {
      setIsAiLoading(false);
    }
  };

  const addWater = () => {
    if (waterCups < totalGoal) {
      setWaterCups(prev => prev + 1);
    } else {
      Alert.alert('Goal Reached!', "You've hit your 8-cup goal. Stay consistent!");
    }
  };

  const handleForgotYesterday = () => {
    Alert.alert('Recovery Log', 'How many cups did you drink yesterday?', [
      { text: '2 Cups', onPress: () => console.log('Logged 2 for yesterday') },
      { text: '4 Cups', onPress: () => console.log('Logged 4 for yesterday') },
      { text: '6+ Cups', onPress: () => console.log('Logged 6 for yesterday') },
      { text: 'Cancel', style: 'cancel' }
    ]);
  };

  const notifications = [
    { id: 1, type: 'alert', text: 'Hydration is low today. Drink 2 cups now.' },
    { id: 2, type: 'info', text: 'Your sleep was below average yesterday.' },
    { id: 3, type: 'insight', text: 'Your pain logs are stable this week.' }
  ];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FDF5E6" />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hello, Opeyemi</Text>
            <View style={styles.locationContainer}>
              <Feather name="map-pin" size={12} color="#6B5E5E" />
              <Text style={styles.locationText}>Lagos, Nigeria</Text>
            </View>
          </View>
          <View style={styles.headerRight}>
            <View style={styles.notificationToggle}>
              <TouchableOpacity onPress={() => setNotifVisible(true)} style={styles.toggleTrack}>
                <Feather name="bell" size={18} color="#6B5E5E" />
                <View style={styles.bellDot} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => onNavigate('profile')}>
                <Image source={require('../assets/icon/pic.png')} style={styles.avatar} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={styles.healthStatusCard}>
          <View style={styles.healthStatusHeader}>
            <Text style={styles.healthStatusTitle}>Today's Health Status</Text>
            <Feather name="alert-triangle" size={18} color="#FFF" />
          </View>
          <View style={styles.riskBadge}>
            <View style={styles.greenDot} />
            <Text style={styles.riskText}>Crisis Risk: Low</Text>
          </View>
          <View style={styles.hydrationAlert}>
            <Ionicons name="water-outline" size={20} color="#3B82F6" />
            <Text style={styles.hydrationAlertText}>
              Hydration was low yesterday. Drink 2 cups this morning to stay ahead.
            </Text>
          </View>
        </View>

        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.crisisButton} onPress={() => onNavigate('crisishelp')}>
            <View style={styles.crisisIconCircle}>
              <MaterialCommunityIcons name="alert-octagon-outline" size={22} color="#dfd2d2" />
            </View>
            <Text style={styles.crisisButtonText}>CRISIS HELP</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.logPainButton} onPress={() => onNavigate('logpain')} activeOpacity={0.7}>
            <View style={styles.plusCircle}>
              <Feather name="plus" size={22} color="#FFF" />
            </View>
            <Text style={styles.logPainText}>Log New Pain Episode</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.moodSection}>
          <Text style={styles.sectionLabel}>How are you feeling?</Text>
          <View style={styles.moodContainer}>
            {[
              { e: '😎', l: 'Great' },
              { e: '😟', l: 'Good', active: true },
              { e: '😐', l: 'Okay' },
              { e: '😔', l: 'Low' }
            ].map((item, i) => (
              <TouchableOpacity
                key={i}
                style={[styles.moodItem, item.active && styles.moodItemActive]}
                onPress={() => triggerMoodOverlay(item.e, item.l)}
                activeOpacity={0.75}
              >
                <Text style={styles.moodEmoji}>{item.e}</Text>
                <Text style={styles.moodLabel}>{item.l}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.statsRow}>
          <TouchableOpacity style={styles.statCard} onPress={addWater} activeOpacity={0.7}>
            <View style={[styles.statIconCircle, { backgroundColor: '#DBEAFE' }]}>
              <Ionicons name="water" size={20} color="#3B82F6" />
            </View>
            <Text style={styles.statTitle}>Water Intake</Text>
            <Text style={styles.statValue}>{waterCups} <Text style={styles.statSubValue}>/{totalGoal} cups</Text></Text>
            <View style={styles.waterProgress}>
              {[...Array(totalGoal)].map((_, i) => (
                <View key={i} style={[styles.progressSegment, i < waterCups && styles.segmentActive]} />
              ))}
            </View>
            <TouchableOpacity onPress={handleForgotYesterday} style={styles.forgotButton}>
              <Text style={styles.forgotText}>Forgot to log yesterday?</Text>
            </TouchableOpacity>
          </TouchableOpacity>
          <View style={styles.statCard}>
            <View style={[styles.statIconCircle, { backgroundColor: '#F3E8FF' }]}>
              <Ionicons name="moon" size={20} color="#A855F7" />
            </View>
            <Text style={styles.statTitle}>Sleep</Text>
            <Text style={styles.statValue}>7 <Text style={styles.statSubValue}>hours</Text></Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>AI Insights</Text>
        <TouchableOpacity style={styles.insightCard} onPress={() => { openChat(); sendMessageToAi(); }}>
          <View style={[styles.insightIconBox, { backgroundColor: '#EAB308' }]}>
            <Ionicons name="sparkles" size={24} color="#FFF" />
          </View>
          <View style={styles.insightTextContent}>
            <Text style={styles.insightCardTitle}>Personalized Chat</Text>
            <Text style={styles.insightCardSub}>Tap to chat with your health companion.</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.insightCard, { marginBottom: 24 }]}>
          <View style={[styles.insightIconBox, { backgroundColor: '#F97316' }]}>
            <MaterialCommunityIcons name="dna" size={24} color="#FFF" />
          </View>
          <View style={styles.insightTextContent}>
            <Text style={styles.insightCardTitle}>Learn about your genes</Text>
            <Text style={styles.insightCardSub}>Understanding your genotype better.</Text>
          </View>
        </TouchableOpacity>

        <View style={styles.statsRow}>
          <TouchableOpacity style={styles.reportTrendCard} onPress={() => onNavigate('healthreport')}>
            <View style={styles.trendIconCircle}>
              <Feather name="book-open" size={20} color="#FFF" />
            </View>
            <Text style={styles.reportTrendText}>Health Report</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.reportTrendCard} onPress={() => onNavigate('trends')}>
            <View style={styles.trendIconCircle}>
              <MaterialCommunityIcons name="trending-up" size={22} color="#FFF" />
            </View>
            <Text style={styles.reportTrendText}>View Trends</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.sectionTitle, { marginTop: 10 }]}>Smart Tools</Text>
        <View style={styles.rammCard}>
          <View style={styles.rammInfoRow}>
            <View style={styles.rammIconCircle}>
              <MaterialCommunityIcons name="pulse" size={24} color="#B22222" />
            </View>
            <View>
              <Text style={styles.rammMainTitle}>Infant Rest Monitor</Text>
              <Text style={styles.rammStatusText}>Status: Off</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.rammStartBtn} onPress={() => onNavigate('ramm_monitor')}>
            <Text style={styles.rammBtnText}>Start Monitoring</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>

      {/* MOOD OVERLAY */}
      {moodOverlay && (
        <Animated.View style={[
          styles.moodOverlayBackdrop,
          { opacity: moodCardAnim }
        ]}>
          <TouchableOpacity style={StyleSheet.absoluteFill} onPress={closeMoodOverlay} activeOpacity={1} />
          <Animated.View style={[
            styles.moodOverlayCard,
            {
              transform: [
                { translateY: moodCardAnim.interpolate({ inputRange: [0, 1], outputRange: [60, 0] }) },
                { scale: moodCardAnim.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) }
              ],
              opacity: moodCardAnim,
            }
          ]}>
            <TouchableOpacity onPress={closeMoodOverlay} style={styles.moodOverlayClose}>
              <Feather name="x" size={18} color="#9CA3AF" />
            </TouchableOpacity>
            <Animated.Text style={[styles.moodOverlayEmoji, { transform: [{ scale: moodEmojiScale }] }]}>
              {moodOverlay.emoji}
            </Animated.Text>
            <View style={styles.moodAiBubble}>
              <View style={styles.moodAiBubbleHeader}>
                <View style={styles.moodAiDot} />
                <Text style={styles.moodAiLabel}>CareCell AI</Text>
              </View>
              <TypingText text={moodOverlay.aiText} style={styles.moodAiText} onDone={onMoodTypingDone} />
            </View>
            <Animated.View style={[
              styles.moodFabWrap,
              {
                opacity: moodFabAnim,
                transform: [{ translateY: moodFabAnim.interpolate({ inputRange: [0, 1], outputRange: [30, 0] }) }]
              }
            ]}>
              <TouchableOpacity style={styles.moodFab} onPress={openChatFromMood} activeOpacity={0.85}>
                <Ionicons name="sparkles" size={16} color="#FFF" />
                <Text style={styles.moodFabText}>Continue in CareCell AI</Text>
              </TouchableOpacity>
            </Animated.View>
            <Animated.View style={[styles.moodReplyWrap, { opacity: moodReplyAnim }]}>
              <TouchableOpacity style={styles.moodReplyBox} onPress={openChatFromMood} activeOpacity={0.9}>
                <TextInput
                  style={styles.moodReplyInput}
                  placeholder="Type a reply... (opens full chat)"
                  placeholderTextColor="#B0A0A0"
                  value={moodReplyText}
                  onChangeText={setMoodReplyText}
                  onFocus={openChatFromMood}
                  editable={true}
                />
                <View style={styles.moodReplySendIcon}>
                  <Ionicons name="arrow-forward" size={16} color="#FFF" />
                </View>
              </TouchableOpacity>
            </Animated.View>
          </Animated.View>
        </Animated.View>
      )}

      {/* FULL SCREEN CHAT */}
      <Modal
        visible={chatVisible}
        transparent={false}
        animationType="none"
        onRequestClose={closeChat}
        statusBarTranslucent={true}
      >
        <Animated.View style={[
          styles.chatScreen,
          { transform: [{ translateX: chatSlideAnim }], opacity: chatOpacityAnim }
        ]}>
          <View style={styles.chatInner}>

            {/* Chat Top Bar */}
            <View style={styles.chatTopBar}>
              <TouchableOpacity onPress={closeChat} style={styles.chatBackBtn}>
                <Feather name="arrow-left" size={20} color="#B22222" />
              </TouchableOpacity>
              <View style={styles.chatTopBarCenter}>
                <View style={styles.chatAvatarBadge}>
                  <Ionicons name="sparkles" size={14} color="#FFF" />
                </View>
                <View>
                  <Text style={styles.chatTopName}>CareCell AI</Text>
                  <Text style={styles.chatTopStatus}>
                    {isAiLoading ? 'Thinking...' : 'Online'}
                  </Text>
                </View>
              </View>
              <View style={{ width: 40 }} />
            </View>

            {/* Disclaimer strip */}
            <View style={styles.chatDisclaimerStrip}>
              <Feather name="shield" size={11} color="#856404" />
              <Text style={styles.chatDisclaimerText}>General support only. Not a medical substitute.</Text>
            </View>

            {/* Messages */}
            <ScrollView
              ref={scrollViewRef}
              style={styles.chatMessages}
              contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 24 }}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {chatHistory.map((msg, index) => (
                <View
                  key={index}
                  style={[
                    styles.chatBubbleRow,
                    msg.role === 'user' ? styles.bubbleRowUser : styles.bubbleRowAi
                  ]}
                >
                  {msg.role === 'ai' && (
                    <View style={styles.aiBubbleAvatar}>
                      <Ionicons name="sparkles" size={10} color="#B22222" />
                    </View>
                  )}
                  <View style={[
                    styles.chatBubble,
                    msg.role === 'user' ? styles.chatBubbleUser : styles.chatBubbleAi
                  ]}>
                    <Text style={[styles.chatBubbleText, msg.role === 'user' && { color: '#FFF' }]}>
                      {msg.content}
                    </Text>
                  </View>
                </View>
              ))}
              {isAiLoading && (
                <View style={styles.bubbleRowAi}>
                  <View style={styles.aiBubbleAvatar}>
                    <Ionicons name="sparkles" size={10} color="#B22222" />
                  </View>
                  <View style={[styles.chatBubble, styles.chatBubbleAi, styles.typingBubble]}>
                    <ActivityIndicator size="small" color="#B22222" />
                    <Text style={styles.typingDots}>typing</Text>
                  </View>
                </View>
              )}
            </ScrollView>

            {/* Keyboard-aware input */}
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
              keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
            >
              <View style={styles.chatInputRow}>
                <TextInput
                  style={styles.chatInputField}
                  placeholder="Ask me anything..."
                  placeholderTextColor="#B0A0A0"
                  value={chatMessage}
                  onChangeText={setChatMessage}
                  multiline
                  returnKeyType="send"
                  onSubmitEditing={() => {
                    if (chatMessage.trim()) sendMessageToAi(chatMessage);
                  }}
                />
                <TouchableOpacity
                  style={[styles.chatSendBtn, (!chatMessage.trim() || isAiLoading) && styles.chatSendBtnDisabled]}
                  onPress={() => sendMessageToAi(chatMessage)}
                  disabled={isAiLoading || !chatMessage.trim()}
                  activeOpacity={0.8}
                >
                  <Ionicons name="send" size={18} color="#FFF" />
                </TouchableOpacity>
              </View>
            </KeyboardAvoidingView>

          </View>
        </Animated.View>
      </Modal>

      {/* NOTIFICATION MODAL */}
      <Modal animationType="slide" transparent={true} visible={notifVisible} onRequestClose={() => setNotifVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.notifContainer}>
            <View style={styles.notifHeader}>
              <Text style={styles.notifTitle}>Notifications</Text>
              <TouchableOpacity onPress={() => setNotifVisible(false)}>
                <Feather name="x" size={22} color="#6B5E5E" />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              {notifications.map((item) => (
                <View key={item.id} style={styles.notifCard}>
                  <Text style={styles.notifText}>{item.text}</Text>
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Floating AI Button */}
      <Animated.View style={[styles.floatingAiButtonWrap, { transform: [{ scale: pulseAnim }] }]}>
        <TouchableOpacity
          style={styles.floatingAiButton}
          onPress={() => { openChat(); sendMessageToAi(); }}
          activeOpacity={0.85}
        >
          <Ionicons name="sparkles" size={25} color="#FFF" />
        </TouchableOpacity>
      </Animated.View>

    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF9F1' },
  scrollContent: { padding: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20, marginTop: 20 },
  greeting: { fontSize: 20, fontFamily: 'Brand-Bold', color: '#4B3F3F' },
  locationContainer: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  locationText: { fontSize: 12, color: '#6B5E5E', marginLeft: 4 },
  headerRight: { flexDirection: 'row', alignItems: 'center' },
  notificationToggle: { flexDirection: 'row', backgroundColor: '#FFF', padding: 4, borderRadius: 30, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  toggleTrack: { paddingHorizontal: 12, position: 'relative' },
  bellDot: { width: 6, height: 6, backgroundColor: '#EAB308', borderRadius: 3, position: 'absolute', top: 0, right: 10 },
  avatar: { width: 40, height: 40, borderRadius: 20 },
  healthStatusCard: { backgroundColor: '#B22222', borderRadius: 20, padding: 16, marginBottom: 20 },
  healthStatusHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  healthStatusTitle: { color: '#FFF', fontSize: 16, fontFamily: 'Brand-Bold' },
  riskBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.1)', alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, marginVertical: 10 },
  greenDot: { width: 8, height: 8, backgroundColor: '#22C55E', borderRadius: 4, marginRight: 6 },
  riskText: { color: '#FFF', fontSize: 10, fontFamily: 'Brand-Medium' },
  hydrationAlert: { backgroundColor: '#FFF', borderRadius: 12, padding: 12, flexDirection: 'row', alignItems: 'center' },
  hydrationAlertText: { flex: 1, fontSize: 11, color: '#4B3F3F', marginLeft: 10, lineHeight: 16 },
  actionRow: { flexDirection: 'row', marginBottom: 20 },
  crisisButton: { flex: 1, backgroundColor: '#B22222', borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  crisisIconCircle: { backgroundColor: '#FFF', width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginRight: 8 },
  crisisButtonText: { color: '#FFF', fontSize: 11, fontFamily: 'Brand-Bold' },
  logPainButton: { marginLeft: 12, flex: 1, backgroundColor: '#FFF', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#FEE2E2', flexDirection: 'row', alignItems: 'center' },
  plusCircle: { backgroundColor: '#B22222', width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginRight: 8 },
  logPainText: { color: '#B22222', fontSize: 11, fontFamily: 'Brand-Bold' },
  moodSection: { backgroundColor: '#FFF', borderRadius: 20, padding: 16, marginBottom: 20 },
  sectionLabel: { fontSize: 12, color: '#6B5E5E', marginBottom: 12 },
  moodContainer: { flexDirection: 'row', justifyContent: 'space-between' },
  moodItem: { alignItems: 'center', padding: 10, borderRadius: 12, backgroundColor: '#F9FAFB', width: '22%' },
  moodItemActive: { borderWidth: 1, borderColor: '#B22222', backgroundColor: '#FFF' },
  moodEmoji: { fontSize: 24, marginBottom: 4 },
  moodLabel: { fontSize: 11, color: '#6B5E5E' },
  statsRow: { flexDirection: 'row', gap: 16, marginBottom: 20 },
  statCard: { flex: 1, backgroundColor: '#FFF', borderRadius: 20, padding: 16 },
  statIconCircle: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  statTitle: { fontSize: 12, color: '#6B5E5E', marginBottom: 4 },
  statValue: { fontSize: 22, fontFamily: 'Brand-Bold', color: '#1F2937' },
  statSubValue: { fontSize: 12, color: '#9CA3AF' },
  waterProgress: { flexDirection: 'row', gap: 4, marginTop: 10 },
  progressSegment: { height: 6, flex: 1, backgroundColor: '#E5E7EB', borderRadius: 3 },
  segmentActive: { backgroundColor: '#3B82F6' },
  forgotButton: { marginTop: 12 },
  forgotText: { fontSize: 10, color: '#3B82F6', fontFamily: 'Brand-Medium', textDecorationLine: 'underline' },
  rammCard: { backgroundColor: '#FEF3C7', borderRadius: 24, padding: 20, marginBottom: 25 },
  rammInfoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  rammIconCircle: { backgroundColor: '#FFF', width: 50, height: 50, borderRadius: 25, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  rammMainTitle: { fontSize: 16, fontFamily: 'Brand-Bold', color: '#1F2937' },
  rammStatusText: { fontSize: 12, color: '#6B7280' },
  rammStartBtn: { backgroundColor: '#B22222', borderRadius: 20, paddingVertical: 15, alignItems: 'center' },
  rammBtnText: { color: '#FFF', fontFamily: 'Brand-Bold', fontSize: 15 },
  sectionTitle: { fontSize: 16, fontFamily: 'Brand-Bold', color: '#1F2937', marginBottom: 12 },
  insightCard: { backgroundColor: '#FFF', borderRadius: 20, padding: 16, flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  insightIconBox: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  insightTextContent: { flex: 1 },
  insightCardTitle: { fontSize: 14, fontFamily: 'Brand-Bold', color: '#1F2937' },
  insightCardSub: { fontSize: 11, color: '#6B5E5E', marginTop: 2 },
  reportTrendCard: { flex: 1, backgroundColor: '#FFF', borderRadius: 20, padding: 20, alignItems: 'center' },
  trendIconCircle: { backgroundColor: '#B22222', width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  reportTrendText: { fontSize: 13, fontFamily: 'Brand-Bold', color: '#4B3F3F' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  notifContainer: { backgroundColor: '#FFF', borderTopLeftRadius: 25, borderTopRightRadius: 25, padding: 20, height: height * 0.5 },
  notifHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  notifTitle: { fontSize: 18, fontFamily: 'Brand-Bold', color: '#1F2937' },
  notifCard: { backgroundColor: '#F9FAFB', padding: 15, borderRadius: 15, marginBottom: 10 },
  notifText: { fontSize: 13, color: '#4B3F3F' },

  // FLOATING BUTTON
  floatingAiButtonWrap: { position: 'absolute', right: 20, bottom: 20 },
  floatingAiButton: { backgroundColor: '#B22222', width: 56, height: 56, borderRadius: 28, justifyContent: 'center', alignItems: 'center', elevation: 5, shadowColor: '#B22222', shadowOpacity: 0.45, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },

  // MOOD OVERLAY
  moodOverlayBackdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(75,63,63,0.55)', justifyContent: 'flex-end', zIndex: 100 },
  moodOverlayCard: { backgroundColor: '#FFF9F1', borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 24, paddingBottom: 36, shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 20, elevation: 10 },
  moodOverlayClose: { position: 'absolute', top: 16, right: 20, padding: 6 },
  moodOverlayEmoji: { fontSize: 52, textAlign: 'center', marginBottom: 16, marginTop: 4 },
  moodAiBubble: { backgroundColor: '#FFF', borderRadius: 18, padding: 14, borderWidth: 1, borderColor: '#FEE2E2', marginBottom: 18 },
  moodAiBubbleHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  moodAiDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#B22222', marginRight: 6 },
  moodAiLabel: { fontSize: 11, color: '#B22222', fontFamily: 'Brand-Bold' },
  moodAiText: { fontSize: 13, color: '#4B3F3F', lineHeight: 20 },
  moodFabWrap: { alignItems: 'center', marginBottom: 14 },
  moodFab: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#B22222', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 30, gap: 8, shadowColor: '#B22222', shadowOpacity: 0.35, shadowRadius: 10, elevation: 4 },
  moodFabText: { color: '#FFF', fontFamily: 'Brand-Bold', fontSize: 13 },
  moodReplyWrap: { marginTop: 4 },
  moodReplyBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 25, borderWidth: 1, borderColor: '#FEE2E2', paddingLeft: 16, paddingRight: 6, paddingVertical: 6 },
  moodReplyInput: { flex: 1, fontSize: 13, color: '#4B3F3F', paddingVertical: 6 },
  moodReplySendIcon: { backgroundColor: '#B22222', width: 34, height: 34, borderRadius: 17, justifyContent: 'center', alignItems: 'center' },

  // FULL SCREEN CHAT
  chatScreen: { flex: 1, backgroundColor: '#FFF9F1' },
  chatInner: { flex: 1, paddingTop: STATUS_BAR_HEIGHT, backgroundColor: '#FFF9F1' },
  chatTopBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14, backgroundColor: '#FFF9F1', borderBottomWidth: 1, borderBottomColor: '#F0E8E8' },
  chatBackBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#FEE2E2', justifyContent: 'center', alignItems: 'center' },
  chatTopBarCenter: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  chatAvatarBadge: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#B22222', justifyContent: 'center', alignItems: 'center' },
  chatTopName: { color: '#4B3F3F', fontSize: 15, fontFamily: 'Brand-Bold' },
  chatTopStatus: { color: '#22C55E', fontSize: 11, marginTop: 1 },
  chatDisclaimerStrip: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#FFF8E7', paddingHorizontal: 16, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#FFE9A0' },
  chatDisclaimerText: { color: '#856404', fontSize: 11, flex: 1 },
  chatMessages: { flex: 1, backgroundColor: '#FFF9F1' },
  chatBubbleRow: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: 12 },
  bubbleRowAi: { flexDirection: 'row', alignItems: 'flex-end' },
  bubbleRowUser: { flexDirection: 'row-reverse', alignItems: 'flex-end' },
  aiBubbleAvatar: { width: 26, height: 26, borderRadius: 13, backgroundColor: '#FEE2E2', borderWidth: 1, borderColor: '#FCD0D0', justifyContent: 'center', alignItems: 'center', marginRight: 8, marginBottom: 2 },
  chatBubble: { maxWidth: '75%', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 18 },
  chatBubbleAi: { backgroundColor: '#F5F0E8', borderWidth: 1, borderColor: '#EDE0D8', borderBottomLeftRadius: 4 },
  chatBubbleUser: { backgroundColor: '#B22222', borderBottomRightRadius: 4 },
  chatBubbleText: { color: '#4B3F3F', fontSize: 14, lineHeight: 20 },
  typingBubble: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 12 },
  typingDots: { color: '#9CA3AF', fontSize: 12 },
  chatInputRow: { flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 16, paddingVertical: 12, paddingBottom: Platform.OS === 'ios' ? 24 : 16, backgroundColor: '#FFF', borderTopWidth: 1, borderTopColor: '#F0E8E8', gap: 10 },
  chatInputField: { flex: 1, backgroundColor: '#F5F0E8', borderRadius: 22, paddingHorizontal: 18, paddingTop: 12, paddingBottom: 12, color: '#4B3F3F', fontSize: 14, maxHeight: 100, borderWidth: 1, borderColor: '#E8D8D8' },
  chatSendBtn: { width: 46, height: 46, borderRadius: 23, backgroundColor: '#B22222', justifyContent: 'center', alignItems: 'center', shadowColor: '#B22222', shadowOpacity: 0.4, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 4 },
  chatSendBtnDisabled: { backgroundColor: '#F0D0D0', shadowOpacity: 0 },
});

export default HomeScreen;