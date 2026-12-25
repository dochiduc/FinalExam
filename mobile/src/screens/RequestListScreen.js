import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { requestService } from '../api/client';
import { useAuth } from '../context/AuthContext';
import RequestCard from '../components/RequestCard';

export default function RequestListScreen({ navigation }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const loadRequests = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);
        setErrorMsg('');
        const res = await requestService.getAll(search.trim() ? { search: search.trim() } : {});
        setItems(res.data?.data || []);
      } catch (err) {
        setErrorMsg(err.message);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [search]
  );

  useEffect(() => {
    loadRequests(false);
  }, [loadRequests]);

  const handleEditWeight = async (item) => {
    const nextWeight = Number((Number(item.estimatedWeightKg || 1) + 1).toFixed(1));
    try {
      await requestService.update(item._id, { estimatedWeightKg: nextWeight });
      loadRequests(true);
    } catch (err) {
      Alert.alert('Không thể cập nhật', err.message);
    }
  };

  const handleDelete = (id) => {
    Alert.alert('Xác nhận xóa', 'Xóa yêu cầu thu gom này?', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: async () => {
          try {
            await requestService.remove(id);
            loadRequests(true);
          } catch (err) {
            Alert.alert('Lỗi xóa', err.message);
          }
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchRow}>
        <TextInput
          style={styles.searchInput}
          placeholder="Tìm theo địa chỉ lấy rác..."
          value={search}
          onChangeText={setSearch}
          onSubmitEditing={() => loadRequests(false)}
        />
        <TouchableOpacity style={styles.searchBtn} onPress={() => loadRequests(false)}>
          <Text style={styles.searchText}>Tìm</Text>
        </TouchableOpacity>
      </View>

      {errorMsg ? (
        <View style={styles.errBox}>
          <Text style={styles.errText}>{errorMsg}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={() => loadRequests(false)}>
            <Text style={styles.retryText}>Thử lại</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#2e7d32" />
          <Text style={styles.muted}>Đang tải danh sách...</Text>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item._id}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => loadRequests(true)} />}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={styles.muted}>Chưa có yêu cầu thu gom nào.</Text>
            </View>
          }
          renderItem={({ item }) => (
            <RequestCard
              item={item}
              role={user?.role}
              onEditWeight={handleEditWeight}
              onDelete={handleDelete}
              onConfirmCollect={(reqItem) =>
                navigation.navigate('ConfirmCollect', { requestItem: reqItem })
              }
            />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f7f5', padding: 12 },
  searchRow: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  searchInput: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: '#cfd8dc',
  },
  searchBtn: { backgroundColor: '#2e7d32', borderRadius: 10, paddingHorizontal: 16, justifyContent: 'center' },
  searchText: { color: '#fff', fontWeight: '700' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  muted: { color: '#607d8b', marginTop: 8 },
  errBox: { backgroundColor: '#ffebee', padding: 12, borderRadius: 10, marginBottom: 10 },
  errText: { color: '#c62828', marginBottom: 6 },
  retryBtn: { alignSelf: 'flex-start', backgroundColor: '#c62828', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6 },
  retryText: { color: '#fff', fontWeight: '700', fontSize: 12 },
});
