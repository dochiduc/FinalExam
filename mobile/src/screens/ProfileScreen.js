import React, { useCallback, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { API_BASE_URL } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function ProfileScreen() {
  const { user, logout, refreshProfile } = useAuth();
  const [syncing, setSyncing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        try {
          if (active) setSyncing(true);
          await refreshProfile();
        } catch (err) {
          console.warn('Sync profile:', err.message);
        } finally {
          if (active) setSyncing(false);
        }
      })();
      return () => {
        active = false;
      };
    }, [refreshProfile])
  );

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.name}>{user?.fullName}</Text>
        <Text style={styles.role}>
          Vai trò: {user?.role === 'citizen' ? 'Người dân' : 'Nhân viên thu gom'}
        </Text>
        <Text style={styles.info}>Email: {user?.email}</Text>
        <Text style={styles.info}>Điện thoại: {user?.phone || 'Chưa cập nhật'}</Text>
        <Text style={styles.info}>Địa chỉ: {user?.address || 'Chưa cập nhật'}</Text>

        {user?.role === 'citizen' && (
          <Text style={styles.points}>Điểm xanh tích lũy: {user?.greenPoints ?? 0} điểm</Text>
        )}

        <Text style={styles.apiInfo}>API Server: {API_BASE_URL}</Text>
        {syncing && <Text style={styles.sync}>Đang đồng bộ dữ liệu...</Text>}
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
        <Text style={styles.logoutText}>Đăng xuất</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f7f5', padding: 16, justifyContent: 'space-between' },
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 20, elevation: 2 },
  name: { fontSize: 20, fontWeight: '700', color: '#1b5e20' },
  role: { fontSize: 13, color: '#2e7d32', fontWeight: '700', marginTop: 4, marginBottom: 12 },
  info: { fontSize: 14, color: '#37474f', marginBottom: 6 },
  points: { fontSize: 16, fontWeight: '800', color: '#00695c', marginTop: 10 },
  apiInfo: { fontSize: 11, color: '#90a4ae', marginTop: 14 },
  sync: { fontSize: 12, color: '#607d8b', marginTop: 4 },
  logoutBtn: { backgroundColor: '#c62828', paddingVertical: 14, borderRadius: 10, alignItems: 'center' },
  logoutText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
