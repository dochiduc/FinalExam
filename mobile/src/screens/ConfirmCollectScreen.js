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
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { recordService } from '../api/client';

export default function ConfirmCollectScreen({ route, navigation }) {
  const { requestItem } = route.params;
  const [plasticKg, setPlasticKg] = useState('2.5');
  const [paperKg, setPaperKg] = useState('1.5');
  const [metalKg, setMetalKg] = useState('0');
  const [ewasteKg, setEwasteKg] = useState('0');
  const [proofImage, setProofImage] = useState('');
  const [saving, setSaving] = useState(false);

  const takePhoto = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Thiếu quyền Camera', 'Vui lòng cấp quyền Camera để chụp ảnh xác nhận.');
      return;
    }
    const res = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 0.45,
      base64: true,
    });
    if (!res.canceled && res.assets?.[0]?.base64) {
      setProofImage(`data:image/jpeg;base64,${res.assets[0].base64}`);
    }
  };

  const handleConfirm = async () => {
    const items = [
      { category: 'plastic', weightKg: Number(plasticKg) || 0 },
      { category: 'paper', weightKg: Number(paperKg) || 0 },
      { category: 'metal', weightKg: Number(metalKg) || 0 },
      { category: 'ewaste', weightKg: Number(ewasteKg) || 0 },
    ].filter((x) => x.weightKg > 0);

    if (items.length === 0) {
      Alert.alert('Chưa nhập khối lượng', 'Vui lòng nhập khối lượng > 0 cho ít nhất một loại rác.');
      return;
    }

    try {
      setSaving(true);
      const res = await recordService.confirmCollect({
        requestId: requestItem._id,
        items,
        proofImageUrl: proofImage,
      });
      Alert.alert(
        'Hoàn tất thu gom',
        `Đã lưu biên bản! Người dân nhận được +${res.data?.earnedPoints || 0} điểm xanh.`,
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (err) {
      Alert.alert('Lỗi xác nhận', err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Xác nhận loại & lượng rác thực tế</Text>
      <Text style={styles.sub}>Địa chỉ: {requestItem.pickupAddress}</Text>

      <Text style={styles.label}>Nhựa (kg)</Text>
      <TextInput style={styles.input} keyboardType="numeric" value={plasticKg} onChangeText={setPlasticKg} />

      <Text style={styles.label}>Giấy (kg)</Text>
      <TextInput style={styles.input} keyboardType="numeric" value={paperKg} onChangeText={setPaperKg} />

      <Text style={styles.label}>Kim loại (kg)</Text>
      <TextInput style={styles.input} keyboardType="numeric" value={metalKg} onChangeText={setMetalKg} />

      <Text style={styles.label}>Điện tử (kg)</Text>
      <TextInput style={styles.input} keyboardType="numeric" value={ewasteKg} onChangeText={setEwasteKg} />

      <TouchableOpacity style={styles.photoBtn} onPress={takePhoto}>
        <Text style={styles.photoText}>
          {proofImage ? 'Chụp lại ảnh xác nhận' : 'Chụp ảnh xác nhận hiện trường (Camera)'}
        </Text>
      </TouchableOpacity>
      {proofImage ? <Image source={{ uri: proofImage }} style={styles.preview} /> : null}

      <TouchableOpacity style={styles.saveBtn} onPress={handleConfirm} disabled={saving}>
        {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveText}>Xác nhận & Lưu</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, backgroundColor: '#fff', flexGrow: 1 },
  title: { fontSize: 19, fontWeight: '700', color: '#1b5e20' },
  sub: { color: '#546e7a', marginTop: 4, marginBottom: 14 },
  label: { fontWeight: '600', marginBottom: 4, color: '#263238' },
  input: {
    borderWidth: 1,
    borderColor: '#cfd8dc',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    fontSize: 15,
  },
  photoBtn: { borderWidth: 1, borderColor: '#2e7d32', borderRadius: 10, padding: 12, alignItems: 'center', marginBottom: 12 },
  photoText: { color: '#2e7d32', fontWeight: '700' },
  preview: { width: '100%', height: 180, borderRadius: 10, marginBottom: 12 },
  saveBtn: { backgroundColor: '#1b5e20', paddingVertical: 14, borderRadius: 10, alignItems: 'center' },
  saveText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
