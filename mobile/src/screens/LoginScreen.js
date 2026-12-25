import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../context/AuthContext';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('citizen@wastecollect.vn');
  const [password, setPassword] = useState('Citizen@123');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập đầy đủ email và mật khẩu.');
      return;
    }
    try {
      setLoading(true);
      await login(email.trim(), password);
    } catch (err) {
      Alert.alert('Đăng nhập thất bại', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <View style={styles.card}>
        <Text style={styles.logo}>Waste Collect</Text>
        <Text style={styles.subtitle}>Thu gom tái chế – Người dân & Nhân viên</Text>

        <TextInput
          style={styles.input}
          placeholder="Email tài khoản"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />

        <TextInput
          style={styles.input}
          placeholder="Mật khẩu"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity style={styles.btnPrimary} onPress={handleLogin} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Đăng nhập</Text>}
        </TouchableOpacity>

        <TouchableOpacity style={styles.linkBtn} onPress={() => navigation.navigate('Register')}>
          <Text style={styles.linkText}>Đăng ký tài khoản người dân mới</Text>
        </TouchableOpacity>

        <View style={styles.demoBox}>
          <Text style={styles.demoTitle}>Tài khoản mẫu:</Text>
          <Text style={styles.demoItem}>• Người dân: citizen@wastecollect.vn / Citizen@123</Text>
          <Text style={styles.demoItem}>• Nhân viên: collector@wastecollect.vn / Collector@123</Text>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#e8f5e9' },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 22, elevation: 3 },
  logo: { fontSize: 28, fontWeight: '800', color: '#1b5e20', textAlign: 'center' },
  subtitle: { fontSize: 13, color: '#546e7a', textAlign: 'center', marginBottom: 20, marginTop: 4 },
  input: {
    borderWidth: 1,
    borderColor: '#cfd8dc',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    marginBottom: 12,
    fontSize: 15,
    backgroundColor: '#fafafa',
  },
  btnPrimary: { backgroundColor: '#2e7d32', paddingVertical: 13, borderRadius: 10, alignItems: 'center', marginTop: 4 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  linkBtn: { marginTop: 14, alignItems: 'center' },
  linkText: { color: '#1b5e20', fontWeight: '600', fontSize: 14 },
  demoBox: { marginTop: 16, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#eceff1' },
  demoTitle: { fontSize: 12, fontWeight: '700', color: '#455a64', marginBottom: 4 },
  demoItem: { fontSize: 12, color: '#607d8b', marginBottom: 2 },
});
