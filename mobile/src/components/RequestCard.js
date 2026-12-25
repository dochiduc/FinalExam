import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const STATUS_MAP = {
  pending: { label: 'Chờ điều phối', bg: '#fff8e1', color: '#f57f17' },
  assigned: { label: 'Đã phân tuyến', bg: '#e3f2fd', color: '#1565c0' },
  completed: { label: 'Đã thu gom', bg: '#e8f5e9', color: '#2e7d32' },
  cancelled: { label: 'Đã hủy', bg: '#eceff1', color: '#546e7a' },
};

const CAT_MAP = {
  plastic: 'Nhựa',
  paper: 'Giấy',
  metal: 'Kim loại',
  ewaste: 'Điện tử',
};

export default function RequestCard({ item, role, onEditWeight, onDelete, onConfirmCollect }) {
  const st = STATUS_MAP[item.status] || { label: item.status, bg: '#eee', color: '#333' };
  const categoriesLabel = (item.estimatedCategories || [])
    .map((c) => CAT_MAP[c] || c)
    .join(', ');

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.address} numberOfLines={2}>
          {item.pickupAddress}
        </Text>
        <View style={[styles.badge, { backgroundColor: st.bg }]}>
          <Text style={[styles.badgeText, { color: st.color }]}>{st.label}</Text>
        </View>
      </View>

      <Text style={styles.meta}>
        Phân loại: <Text style={styles.bold}>{categoriesLabel || 'Chưa xác định'}</Text> • Dự kiến:{' '}
        <Text style={styles.bold}>{item.estimatedWeightKg} kg</Text>
      </Text>

      {item.routeId?.routeName ? (
        <Text style={styles.routeText}>
          Lịch tuyến: {item.routeId.routeCode} - {item.routeId.routeName}
        </Text>
      ) : null}

      {item.note ? <Text style={styles.note}>Ghi chú: {item.note}</Text> : null}

      {item.citizenImageUrl ? (
        <Image source={{ uri: item.citizenImageUrl }} style={styles.image} />
      ) : null}

      <View style={styles.actions}>
        {role === 'citizen' && item.status === 'pending' && (
          <>
            <TouchableOpacity style={styles.editBtn} onPress={() => onEditWeight(item)}>
              <Text style={styles.editBtnText}>+1 kg dự kiến</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.deleteBtn} onPress={() => onDelete(item._id)}>
              <Text style={styles.deleteBtnText}>Hủy / Xóa</Text>
            </TouchableOpacity>
          </>
        )}

        {role === 'collector' && item.status !== 'completed' && item.status !== 'cancelled' && (
          <TouchableOpacity style={styles.confirmBtn} onPress={() => onConfirmCollect(item)}>
            <Text style={styles.confirmBtnText}>Xác nhận loại & lượng rác</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    elevation: 2,
  },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  address: { flex: 1, fontSize: 15, fontWeight: '700', color: '#1b5e20' },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  badgeText: { fontSize: 12, fontWeight: '700' },
  meta: { fontSize: 13, color: '#37474f', marginTop: 6 },
  bold: { fontWeight: '700' },
  routeText: { fontSize: 12, color: '#1565c0', fontWeight: '600', marginTop: 4 },
  note: { fontSize: 12, color: '#607d8b', marginTop: 4 },
  image: { width: '100%', height: 150, borderRadius: 8, marginTop: 10 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  editBtn: { backgroundColor: '#e0f2f1', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  editBtnText: { color: '#00695c', fontWeight: '700', fontSize: 13 },
  deleteBtn: { backgroundColor: '#ffebee', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  deleteBtnText: { color: '#c62828', fontWeight: '700', fontSize: 13 },
  confirmBtn: { backgroundColor: '#2e7d32', paddingHorizontal: 14, paddingVertical: 9, borderRadius: 8 },
  confirmBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
});
