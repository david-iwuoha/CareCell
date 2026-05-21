import React, { useState, useEffect } from 'react';
import * as Font from 'expo-font';
import { Text, View, StyleSheet, TouchableOpacity, BackHandler } from 'react-native'; 
import { StatusBar } from 'expo-status-bar';
import { MaterialCommunityIcons } from '@expo/vector-icons'; 

// --- NEW IMPORT ---
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

// --- SCREENS ---
import SplashScreen from './screens/SplashScreen';
import OnboardingScreen from './screens/OnboardingScreen';
import OnboardingScreen2 from './screens/OnboardingScreen2';
import OnboardingScreen3 from './screens/OnboardingScreen3';
import OnboardingScreen4 from './screens/OnboardingScreen4';
import SignInScreen from './screens/SignInScreen';
import ForgotPasswordScreen from './screens/ForgotPasswordScreen';
import VerificationCodeScreen from './screens/VerificationCodeScreen';
import NewPasswordScreen from './screens/NewPasswordScreen';
import SuccessScreen from './screens/SuccessScreen';
import CreateAccountScreen from './screens/CreateAccountScreen';
import PersonalInfoScreen from './screens/PersonalInfoScreen';
import GenotypeInfoScreen from './screens/GenotypeInfoScreen';
import DonorAssessmentScreen from './screens/DonorAssessmentScreen';
import DonorPoolAssessmentScreen from './screens/DonorPoolAssessmentScreen';
import DataIntegrityConfirmationScreen from './screens/DataIntegrityConfirmationScreen';
import NotificationPreferenceScreen from './screens/NotificationPreferenceScreen';
import HematologyBaselineScreen from './screens/HematologyBaselineScreen';
import AdultDonorAssessmentScreen from './screens/AdultDonorAssessmentScreen';
import AdultPathwayScreen from './screens/AdultPathwayScreen';
import HomeScreen from './screens/HomeScreen';
import CrisisHelpScreen from './screens/CrisisHelpScreen'; 
import LogPainScreen from './screens/LogPainScreen';
import HealthReportScreen from './screens/HealthReportScreen';
import TrendsScreen from './screens/TrendsScreen'; 
import InsightsScreen from './screens/InsightsScreen';
import ProfileScreen from './screens/ProfileScreen';
import EducationScreen from './screens/EducationScreen';
import RAMMMonitorScreen from './screens/RAMMMonitorScreen';

export default function App() {
  const [fontsLoaded, setFontsLoaded] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [currentScreen, setCurrentScreen] = useState('onboarding1'); 
  const [accountType, setAccountType] = useState(null); 
  
  // --- NAVIGATION HISTORY STACK ---
  const [screenHistory, setScreenHistory] = useState([]);

  // Function to navigate forward (pushes current screen to history)
  const navigateTo = (nextScreen) => {
    setScreenHistory((prev) => [...prev, currentScreen]);
    setCurrentScreen(nextScreen);
  };

  // Function to navigate backward (pops last screen from history)
  const goBack = () => {
    if (screenHistory.length > 0) {
      setScreenHistory((prev) => {
        const newHistory = [...prev];
        const previousScreen = newHistory.pop();
        setCurrentScreen(previousScreen);
        return newHistory;
      });
      return true; // Handled the back action
    }
    return false; // No history left, let default action happen (like exit app)
  };

  // --- ANDROID HARDWARE BACK BUTTON LINKED TO HISTORY ---
  useEffect(() => {
    const backAction = () => {
      // List of screens where back should completely exit or handle default instead of stacking
      if (['onboarding1', 'main', 'signin'].includes(currentScreen)) {
        return false; // Exit app or default behavior
      }
      
      const handled = goBack();
      return handled; // If true, stops app from closing
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
    return () => backHandler.remove();
  }, [currentScreen, screenHistory]);

  useEffect(() => {
    async function loadFonts() {
      try {
        await Font.loadAsync({
          'Brand-Bold': require('./assets/fonts/Nunito-SemiBold.ttf'),
          'Brand-Regular': require('./assets/fonts/Nunito-Regular.ttf'),
          'Brand-Medium': require('./assets/fonts/Nunito-Medium.ttf'),
        });
      } catch (e) {
        console.warn('Font loading failed:', e);
      } finally {
        // --- FIXED CRASH TYPO HERE ---
        setFontsLoaded(true); 
      }
    }
    loadFonts();
  }, []);

  if (!fontsLoaded) return null;
  
  if (showSplash) return <SplashScreen onFinish={() => setShowSplash(false)} />;

  // Helper function to render the Navbar threads
  const renderWithNavBar = (Component) => (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
      <StatusBar style="dark" />
      <View style={{ flex: 1 }}>
        {Component}
      </View>
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem} onPress={() => navigateTo('main')}>
          <MaterialCommunityIcons 
            name={currentScreen === 'main' ? "home-variant" : "home-variant-outline"} 
            size={24} 
            color={currentScreen === 'main' ? "#B22222" : "#9CA3AF"} 
          />
          <Text style={[styles.navText, currentScreen === 'main' && {color: '#B22222'}]}>Home</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.navItem} onPress={() => navigateTo('viewtrends')}>
          <MaterialCommunityIcons 
            name={currentScreen === 'viewtrends' ? "compass" : "compass-outline"} 
            size={24} 
            color={currentScreen === 'viewtrends' ? "#B22222" : "#9CA3AF"} 
          />
          <Text style={[styles.navText, currentScreen === 'viewtrends' && {color: '#B22222'}]}>Learn</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={() => navigateTo('insights')}>
          <MaterialCommunityIcons 
            name={currentScreen === 'insights' ? "chart-line" : "chart-line-variant"} 
            size={24} 
            color={currentScreen === 'insights' ? "#B22222" : "#9CA3AF"} 
          />
          <Text style={[styles.navText, currentScreen === 'insights' && {color: '#B22222'}]}>Insights</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={() => navigateTo('profile')}>
          <MaterialCommunityIcons 
            name={currentScreen === 'profile' ? "account" : "account-outline"} 
            size={24} 
            color={currentScreen === 'profile' ? "#B22222" : "#9CA3AF"} 
          />
          <Text style={[styles.navText, currentScreen === 'profile' && {color: '#B22222'}]}>Profile</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );

  const renderCurrentScreen = () => {
    switch (currentScreen) {
      // --- ONBOARDING & AUTH ---
      case 'onboarding1': return <OnboardingScreen onFinish={() => navigateTo('onboarding2')} />;
      case 'onboarding2': return <OnboardingScreen2 onNext={() => navigateTo('onboarding3')} />;
      case 'onboarding3': return <OnboardingScreen3 onNext={() => navigateTo('onboarding4')} />;
      case 'onboarding4': return <OnboardingScreen4 onCreateAccount={() => navigateTo('createaccount')} onSignIn={() => navigateTo('signin')} />;
      case 'signin': return <SignInScreen onBack={() => goBack()} onSignIn={() => navigateTo('main')} onForgotPassword={() => navigateTo('forgotpassword')} onRegister={() => navigateTo('createaccount')} />;
      case 'forgotpassword': return <ForgotPasswordScreen onBack={() => goBack()} onSend={() => navigateTo('verification')} />;
      case 'verification': return <VerificationCodeScreen onBack={() => goBack()} onVerify={() => navigateTo('newpassword')} onResend={() => console.log('Resend')} />;
      case 'newpassword': return <NewPasswordScreen onBack={() => goBack()} onSend={() => navigateTo('success')} />;
      case 'success': return <SuccessScreen onContinue={() => navigateTo('signin')} />;
      
      // --- REGISTRATION FLOW ---
      case 'createaccount': return <CreateAccountScreen onBack={() => goBack()} onContinue={(type) => { setAccountType(type); navigateTo('personalinfo'); }} />;
      case 'personalinfo': return <PersonalInfoScreen accountType={accountType} onBack={() => goBack()} onContinue={() => navigateTo('genotypeinfo')} />;
      case 'genotypeinfo': return <GenotypeInfoScreen onBack={() => goBack()} onContinue={() => navigateTo(accountType === 'adult' ? 'adultpathway' : 'donorassessment')} />;
      case 'adultpathway': return <AdultPathwayScreen onBack={() => goBack()} onContinue={() => navigateTo('adultdonor')} />;
      case 'adultdonor': return <AdultDonorAssessmentScreen onBack={() => goBack()} onSkip={() => navigateTo('hematologybaseline')} onSubmit={() => navigateTo('hematologybaseline')} />;
      case 'donorassessment': return <DonorAssessmentScreen onBack={() => goBack()} onContinue={() => navigateTo('donorpool')} />;
      case 'donorpool': return <DonorPoolAssessmentScreen onBack={() => goBack()} onSkip={() => navigateTo('main')} onSubmit={() => navigateTo('dataintegrity')} />;
      case 'dataintegrity': return <DataIntegrityConfirmationScreen onBack={() => goBack()} onContinue={() => navigateTo('hematologybaseline')} />;
      case 'hematologybaseline': return <HematologyBaselineScreen onBack={() => goBack()} onContinue={() => navigateTo('notificationpreference')} />;
      case 'notificationpreference': return <NotificationPreferenceScreen onBack={() => goBack()} onContinue={() => navigateTo('main')} />;

      // --- MAIN TABS (With Nav Bar) ---
      case 'main':
        return renderWithNavBar(<HomeScreen onNavigate={(screen) => navigateTo(screen)} />);
      
      case 'viewtrends':
        return renderWithNavBar(<EducationScreen onNavigate={(screen) => navigateTo(screen)} />);
      
      case 'insights':
        return renderWithNavBar(<InsightsScreen onNavigate={(screen) => navigateTo(screen)} />);

      case 'profile': 
        return renderWithNavBar(<ProfileScreen onNavigate={(screen) => navigateTo(screen)} />);

      case 'trends': 
        return <TrendsScreen onBack={() => goBack()} />;
      
      // --- SUB-SCREENS (No Nav Bar) ---
      case 'crisishelp': return <CrisisHelpScreen onBack={() => goBack()} />;
      case 'logpain': return <LogPainScreen onBack={() => goBack()} />;
      case 'healthreport': return <HealthReportScreen onBack={() => goBack()} />;
      
      // --- RAMM MONITOR ---
      case 'ramm_monitor': return <RAMMMonitorScreen onBack={() => goBack()} />;

      default: return <HomeScreen onNavigate={(screen) => navigateTo(screen)} />;
    }
  };

  return (
    <SafeAreaProvider>
      {renderCurrentScreen()}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    height: 70,
  },
  navItem: { alignItems: 'center', justifyContent: 'center' },
  navText: { fontSize: 10, marginTop: 4, color: '#9CA3AF', fontFamily: 'Brand-Medium' },
});