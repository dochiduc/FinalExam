import React, { useState, useEffect, useCallback } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { pointService, requestService } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function HomeScreen({ navigation, onNavigateTab }) {
  const { user, refreshProfile } = useAuth();
  const [points, setPoints] = useState([]);
  const [stats, setStats] = useState({ pending: 0, completed: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const [ptRes, reqRes] = await Promise.all([
        pointService.getAll(),
        requestService.getAll(),
      ]);
      setPoints(ptRes.data?.data || []);
      const list = reqRes.data?.data || [];
      setStats({
        pending: list.filter((r) => r.status === 'pending' || r.status === 'assigned').length,
        completed: list.filter((r) => r.status === 'completed').length,
      });
      await refreshProfile();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [refreshProfile]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const isCitizen = user?.role === 'citizen';
  const targetTab = isCitizen ? 'CreateTab' : 'RequestsTab';

  const handleCtaPress = () => {
    if (typeof onNavigateTab === 'function') {
      onNavigateTab(targetTab);
      return;
    }
    navigation?.navigate?.(targetTab);
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={loadData} />}
    >
      <View style={styles.heroCard}>
        <Text style={styles.welcome}>Xin chào, {user?.fullName}</Text>
        <Text style={styles.roleTag}>
          {isCitizen ? 'Tài khoản Người dân' : 'Nhân viên Thu gom Tái chế'}
        </Text>

        <View style={styles.statBox}>
          {isCitizen ? (
            <>
              <Text style={styles.statLabel}>Điểm Xanh tích lũy</Text>
              <Text style={styles.statValue}>{user?.greenPoints ?? 0} điểm</Text>
            </>
          ) : (
            <>
              <Text style={styles.statLabel}>Tiến độ thu gom</Text>
              <Text style={styles.statValue}>
                {stats.pending} chờ xử lý • {stats.completed} hoàn thành
              </Text>
            </>
          )}
        </View>

        <TouchableOpacity style={styles.ctaBtn} onPress={handleCtaPress}>
          <Text style={styles.ctaText}>
            {isCitizen ? '+ Đặt lịch thu gom ngay' : 'Xem danh sách cần thu gom'}
          </Text>
        </TouchableOpacity>
      </View>

      {error ? (
        <View style={styles.errBox}>
          <Text style={styles.errText}>{error}</Text>
        </View>
      ) : null}

      <Text style={styles.sectionTitle}>Điểm tập kết tái chế ({points.length})</Text>
      {loading && points.length === 0 ? (
        <ActivityIndicator color="#2e7d32" style={{ marginTop: 16 }} />
      ) : points.length === 0 ? (
        <Text style={styles.emptyText}>Chưa có điểm thu gom nào.</Text>
      ) : (
        points.map((p) => (
          <View key={p._id} style={styles.pointCard}>
            <Text style={styles.ptName}>{p.name}</Text>
            <Text style={styles.ptAddr}>
              {p.address} ({p.district})
            </Text>
            <Text style={styles.ptMeta}>
              Loại rác: {(p.acceptedTypes || []).join(', ')} • Sức chứa: {p.capacityKg} kg
            </Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, backgroundColor: '#f4f7f5', flexGrow: 1 },
  heroCard: { backgroundColor: '#1b5e20', borderRadius: 16, padding: 18, marginBottom: 16 },
  welcome: { color: '#fff', fontSize: 19, fontWeight: '700' },
  roleTag: { color: '#c8e6c9', fontSize: 13, marginTop: 2 },
  statBox: { backgroundColor: 'rgba(255,255,255,0.14)', borderRadius: 12, padding: 12, marginTop: 14 },
  statLabel: { color: '#e8f5e9', fontSize: 12 },
  statValue: { color: '#fff', fontSize: 20, fontWeight: '800', marginTop: 2 },
  ctaBtn: { backgroundColor: '#fff', borderRadius: 10, paddingVertical: 12, alignItems: 'center', marginTop: 14 },
  ctaText: { color: '#1b5e20', fontWeight: '700', fontSize: 15 },
  errBox: { backgroundColor: '#ffebee', padding: 12, borderRadius: 8, marginBottom: 12 },
  errText: { color: '#c62828' },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#263238', marginBottom: 10 },
  emptyText: { color: '#607d8b', textAlign: 'center', marginTop: 16 },
  pointCard: { backgroundColor: '#fff', padding: 14, borderRadius: 12, marginBottom: 10, elevation: 1 },
  ptName: { fontSize: 15, fontWeight: '700', color: '#2e7d32' },
  ptAddr: { fontSize: 13, color: '#455a64', marginTop: 2 },
  ptMeta: { fontSize: 12, color: '#78909c', marginTop: 4 },
});
