import React, { useState } from 'react';
import {
  ActivityIndicator,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import HomeScreen from '../screens/HomeScreen';
import RequestListScreen from '../screens/RequestListScreen';
import CreateRequestScreen from '../screens/CreateRequestScreen';
import ConfirmCollectScreen from '../screens/ConfirmCollectScreen';
import ProfileScreen from '../screens/ProfileScreen';

export default function AppNavigator() {
  const { booting, isAuthenticated, user } = useAuth();
  const [authScreen, setAuthScreen] = useState('Login');
  const [activeTab, setActiveTab] = useState('HomeTab');
  const [confirmRequest, setConfirmRequest] = useState(null);

  if (booting) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2e7d32" />
      </View>
    );
  }

  if (!isAuthenticated) {
    const fakeNav = {
      navigate: (routeName) => setAuthScreen(routeName),
      goBack: () => setAuthScreen('Login'),
    };
    if (authScreen === 'Register') {
      return <RegisterScreen navigation={fakeNav} />;
    }
    return <LoginScreen navigation={fakeNav} />;
  }

  const isCitizen = user?.role === 'citizen';
  const tabNav = {
    navigate: (routeName, params) => {
      if (routeName === 'ConfirmCollect' && params?.requestItem) {
        setConfirmRequest(params.requestItem);
        setActiveTab('ConfirmCollect');
        return;
      }
      setConfirmRequest(null);
      if (routeName === 'CreateTab' && !isCitizen) {
        setActiveTab('RequestsTab');
        return;
      }
      setActiveTab(routeName);
    },
    goBack: () => {
      setConfirmRequest(null);
      setActiveTab('RequestsTab');
    },
  };

  const renderContent = () => {
    if (activeTab === 'ConfirmCollect' && confirmRequest) {
      return <ConfirmCollectScreen route={{ params: { requestItem: confirmRequest } }} navigation={tabNav} />;
    }
    if (activeTab === 'RequestsTab') {
      return <RequestListScreen navigation={tabNav} />;
    }
    if (activeTab === 'CreateTab' && isCitizen) {
      return <CreateRequestScreen navigation={tabNav} />;
    }
    if (activeTab === 'ProfileTab') {
      return <ProfileScreen navigation={tabNav} />;
    }
    return <HomeScreen navigation={tabNav} />;
  };

  const headerTitle =
    activeTab === 'ConfirmCollect'
      ? 'Xác nhận khối lượng rác'
      : activeTab === 'RequestsTab'
      ? isCitizen
        ? 'Yêu cầu của tôi'
        : 'Danh sách thu gom'
      : activeTab === 'CreateTab'
      ? 'Đặt lịch thu gom'
      : activeTab === 'ProfileTab'
      ? 'Tài khoản'
      : 'Waste Collect';

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{headerTitle}</Text>
      </View>

      <View style={styles.body}>{renderContent()}</View>

      <View style={styles.tabBar}>
        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => {
            setConfirmRequest(null);
            setActiveTab('HomeTab');
          }}
        >
          <Text style={[styles.tabText, activeTab === 'HomeTab' && styles.tabActive]}>
            Trang chủ
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => {
            setConfirmRequest(null);
            setActiveTab('RequestsTab');
          }}
        >
          <Text style={[styles.tabText, activeTab === 'RequestsTab' && styles.tabActive]}>
            {isCitizen ? 'Yêu cầu' : 'Thu gom'}
          </Text>
        </TouchableOpacity>

        {isCitizen && (
          <TouchableOpacity
            style={styles.tabItem}
            onPress={() => {
              setConfirmRequest(null);
              setActiveTab('CreateTab');
            }}
          >
            <Text style={[styles.tabText, activeTab === 'CreateTab' && styles.tabActive]}>
              Đặt lịch
            </Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => {
            setConfirmRequest(null);
            setActiveTab('ProfileTab');
          }}
        >
          <Text style={[styles.tabText, activeTab === 'ProfileTab' && styles.tabActive]}>
            Tài khoản
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  container: { flex: 1, backgroundColor: '#f4f7f5' },
  header: {
    backgroundColor: '#1b5e20',
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  headerTitle: { color: '#fff', fontSize: 18, fontWeight: '700' },
  body: { flex: 1 },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    paddingVertical: 10,
  },
  tabItem: { flex: 1, alignItems: 'center' },
  tabText: { fontSize: 13, color: '#607d8b', fontWeight: '600' },
  tabActive: { color: '#2e7d32', fontWeight: '800' },
});
