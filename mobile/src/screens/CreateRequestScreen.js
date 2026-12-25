import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { requestService } from '../api/client';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = [
  { key: 'plastic', label: 'Nhựa' },
  { key: 'paper', label: 'Giấy' },
  { key: 'metal', label: 'Kim loại' },
  { key: 'ewaste', label: 'Điện tử' },
];

export default function CreateRequestScreen({ navigation }) {
  const { user } = useAuth();
  const [pickupAddress, setPickupAddress] = useState(user?.address || '');
  const [selectedCats, setSelectedCats] = useState(['plastic']);
  const [estimatedWeightKg, setEstimatedWeightKg] = useState('3');
  const [note, setNote] = useState('');
  const [imageUri, setImageUri] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const toggleCat = (key) => {
    setSelectedCats((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const pickFromCamera = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Thiếu quyền Camera', 'Vui lòng cấp quyền Camera để chụp ảnh rác tái chế.');
      return;
    }
    const res = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 0.45,
      base64: true,
    });
    if (!res.canceled && res.assets?.[0]?.base64) {
      setImageUri(`data:image/jpeg;base64,${res.assets[0].base64}`);
    }
  };

  const pickFromGallery = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      quality: 0.45,
      base64: true,
    });
    if (!res.canceled && res.assets?.[0]?.base64) {
      setImageUri(`data:image/jpeg;base64,${res.assets[0].base64}`);
    }
  };

  const handleSubmit = async () => {
    if (!pickupAddress.trim() || selectedCats.length === 0) {
      Alert.alert('Thiếu dữ liệu', 'Vui lòng nhập địa chỉ thu gom và chọn ít nhất một loại rác.');
      return;
    }
    try {
      setSubmitting(true);
      await requestService.create({
        pickupAddress: pickupAddress.trim(),
        estimatedCategories: selectedCats,
        estimatedWeightKg: Number(estimatedWeightKg) || 1,
        citizenImageUrl: imageUri,
        note: note.trim(),
      });
      Alert.alert('Thành công', 'Đã gửi yêu cầu thu gom tái chế!', [
        { text: 'OK', onPress: () => navigation.navigate('RequestsTab') },
      ]);
    } catch (err) {
      Alert.alert('Lỗi gửi yêu cầu', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>Đặt lịch thu gom tái chế</Text>

      <Text style={styles.label}>Địa chỉ lấy rác *</Text>
      <TextInput
        style={styles.input}
        placeholder="Nhập địa chỉ nhà..."
        value={pickupAddress}
        onChangeText={setPickupAddress}
      />

      <Text style={styles.label}>Loại rác *</Text>
      <View style={styles.chips}>
        {CATEGORIES.map((c) => {
          const active = selectedCats.includes(c.key);
          return (
            <TouchableOpacity
              key={c.key}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => toggleCat(c.key)}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{c.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={styles.label}>Khối lượng dự kiến (kg)</Text>
      <TextInput
        style={styles.input}
        keyboardType="numeric"
        value={estimatedWeightKg}
        onChangeText={setEstimatedWeightKg}
      />

      <Text style={styles.label}>Ghi chú</Text>
      <TextInput
        style={styles.input}
        placeholder="Ví dụ: Để trước cổng vào buổi sáng..."
        value={note}
        onChangeText={setNote}
      />

      <View style={styles.row}>
        <TouchableOpacity style={styles.photoBtn} onPress={pickFromCamera}>
          <Text style={styles.photoText}>Chụp ảnh (Camera)</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.photoBtn} onPress={pickFromGallery}>
          <Text style={styles.photoText}>Thư viện ảnh</Text>
        </TouchableOpacity>
      </View>

      {imageUri ? <Image source={{ uri: imageUri }} style={styles.preview} /> : null}

      <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} disabled={submitting}>
        {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>Gửi yêu cầu</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, backgroundColor: '#fff', flexGrow: 1 },
  heading: { fontSize: 20, fontWeight: '700', color: '#1b5e20', marginBottom: 14 },
  label: { fontWeight: '600', marginBottom: 6, color: '#263238' },
  input: {
    borderWidth: 1,
    borderColor: '#cfd8dc',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 14,
    fontSize: 15,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  chip: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 20, backgroundColor: '#e8f5e9' },
  chipActive: { backgroundColor: '#2e7d32' },
  chipText: { color: '#1b5e20', fontWeight: '600' },
  chipTextActive: { color: '#fff' },
  row: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  photoBtn: { flex: 1, borderWidth: 1, borderColor: '#2e7d32', borderRadius: 10, padding: 11, alignItems: 'center' },
  photoText: { color: '#2e7d32', fontWeight: '700', fontSize: 13 },
  preview: { width: '100%', height: 190, borderRadius: 10, marginBottom: 14 },
  submitBtn: { backgroundColor: '#1b5e20', paddingVertical: 14, borderRadius: 10, alignItems: 'center' },
  submitText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
