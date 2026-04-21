import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Image,
  Alert,
} from "react-native";
import { useState } from "react";
import { useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { API_URL } from "../../constants/api";
import * as ImagePicker from "expo-image-picker";
import axios from "axios";

export default function PredictScreen() {
  const router = useRouter();
  const [image, setImage] = useState<{
    uri: string;
    name: string;
    type: string;
  } | null>(null);
  // form state'e ekle
  const [form, setForm] = useState({
    age: "",
    height: "",
    weight: "",
    sex: "0",
    diabetes: "0",
    smoker: "0",
    surgeryDate: "", // ← ekle
  });

  const bmi =
    form.height && form.weight && Number(form.height) > 0
      ? (Number(form.weight) / Math.pow(Number(form.height) / 100, 2)).toFixed(
          1,
        )
      : null;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function pickFromGallery() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "İzin gerekli",
        "Galeri erişimi için izin vermeniz gerekiyor.",
      );
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      setImage({ uri: asset.uri, name: "xray.jpg", type: "image/jpeg" });
    }
  }

  async function pickFromCamera() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "İzin gerekli",
        "Kamera erişimi için izin vermeniz gerekiyor.",
      );
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      setImage({ uri: asset.uri, name: "xray.jpg", type: "image/jpeg" });
    }
  }

  function showImageOptions() {
    Alert.alert(
      "Görüntü Seç",
      "Röntgen görüntüsünü nereden yüklemek istersiniz?",
      [
        { text: "Galeriden Seç", onPress: pickFromGallery },
        { text: "Kamera ile Çek", onPress: pickFromCamera },
        { text: "İptal", style: "cancel" },
      ],
    );
  }

  async function handleSubmit() {
    if (!image) {
      setError("Lütfen bir röntgen görüntüsü seçin.");
      return;
    }
    if (!form.age || !form.height || !form.weight) {
      setError("Lütfen tüm alanları doldurun.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const token = await SecureStore.getItemAsync("token");
      const formData = new FormData();
      formData.append("image", {
        uri: image.uri,
        name: image.name,
        type: image.type,
      } as any);
      formData.append("age", form.age);
      formData.append("bmi", bmi ?? "0");
      formData.append("sex", form.sex);
      formData.append("diabetes", form.diabetes);
      formData.append("smoker", form.smoker);
      if (form.surgeryDate && form.surgeryDate.length === 10) {
        const [day, month, year] = form.surgeryDate.split("-");
        formData.append("surgery_date", `${year}-${month}-${day}`);
      }
      const res = await axios.post(`${API_URL}/api/predict`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = res.data;

      // overlay'i sakla
      if (data.overlayBase64) {
        await SecureStore.setItemAsync("lastOverlay", data.overlayBase64);
      }

      router.push(
        `/(app)/result?score=${data.score}&durationMin=${data.durationMin}&durationMax=${data.durationMax}&confidence=${data.confidence}&id=${data.id}`,
      );
    } catch (e: any) {
      setError(e?.response?.data?.error ?? "Bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.pageTitle}>Tahmin Al</Text>
      <Text style={styles.pageSub}>
        Röntgen görüntünüzü ve bilgilerinizi girin.
      </Text>

      {/* Görüntü yükleme */}
      <TouchableOpacity style={styles.imagePicker} onPress={showImageOptions}>
        {image ? (
          <Image source={{ uri: image.uri }} style={styles.imagePreview} />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Text style={styles.imageIcon}>🦴</Text>
            <Text style={styles.imagePickerText}>Röntgen görüntüsü yükle</Text>
            <Text style={styles.imagePickerSub}>Galeri veya kamera</Text>
          </View>
        )}
      </TouchableOpacity>

      {image && (
        <TouchableOpacity
          onPress={showImageOptions}
          style={styles.changeImageBtn}
        >
          <Text style={styles.changeImageText}>Görüntüyü değiştir</Text>
        </TouchableOpacity>
      )}

      {/* Form */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Hasta Bilgileri</Text>

        <Text style={styles.label}>Yaş</Text>
        <TextInput
          style={styles.input}
          placeholder="45"
          placeholderTextColor="#a8c8d8"
          value={form.age}
          onChangeText={(v) => setForm({ ...form, age: v })}
          keyboardType="numeric"
        />

        <Text style={styles.label}>Ameliyat Tarihi</Text>
        <TextInput
          style={styles.input}
          placeholder="GG-AA-YYYY"
          placeholderTextColor="#a8c8d8"
          value={form.surgeryDate}
          onChangeText={(v) => {
            // Otomatik tire ekle
            const cleaned = v.replace(/\D/g, "");
            let formatted = cleaned;
            if (cleaned.length >= 3 && cleaned.length < 5) {
              formatted = cleaned.slice(0, 2) + "-" + cleaned.slice(2);
            } else if (cleaned.length >= 5) {
              formatted =
                cleaned.slice(0, 2) +
                "-" +
                cleaned.slice(2, 4) +
                "-" +
                cleaned.slice(4, 8);
            }
            setForm({ ...form, surgeryDate: formatted });
          }}
          keyboardType="numeric"
          maxLength={10}
        />

        <View style={{ flexDirection: "row", gap: 12, marginBottom: 0 }}>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Boy (cm)</Text>
            <TextInput
              style={styles.input}
              placeholder="175"
              placeholderTextColor="#a8c8d8"
              value={form.height}
              onChangeText={(v) => setForm({ ...form, height: v })}
              keyboardType="numeric"
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Kilo (kg)</Text>
            <TextInput
              style={styles.input}
              placeholder="80"
              placeholderTextColor="#a8c8d8"
              value={form.weight}
              onChangeText={(v) => setForm({ ...form, weight: v })}
              keyboardType="numeric"
            />
          </View>
        </View>

        {/* Otomatik BMI */}
        <View style={styles.bmiBox}>
          <Text style={styles.label}>BMI</Text>
          <View style={[styles.bmiValue, bmi ? styles.bmiValueActive : null]}>
            <Text
              style={{
                fontSize: 17,
                fontWeight: "600",
                color: bmi ? "#1e6b82" : "#a8c8d8",
              }}
            >
              {bmi ?? "—"}
            </Text>
            {bmi && (
              <View style={styles.bmiTag}>
                <Text
                  style={{
                    fontSize: 11,
                    color:
                      Number(bmi) < 18.5
                        ? "#f59e0b"
                        : Number(bmi) < 25
                          ? "#1e8fa8"
                          : Number(bmi) < 30
                            ? "#f97316"
                            : "#ef4444",
                  }}
                >
                  {Number(bmi) < 18.5
                    ? "Zayıf"
                    : Number(bmi) < 25
                      ? "Normal"
                      : Number(bmi) < 30
                        ? "Fazla kilolu"
                        : "Obez"}
                </Text>
              </View>
            )}
          </View>
        </View>
        <Text style={styles.label}>Cinsiyet</Text>
        <View style={styles.toggleRow}>
          {[
            { label: "Kadın", value: "0" },
            { label: "Erkek", value: "1" },
          ].map((opt) => (
            <TouchableOpacity
              key={opt.value}
              style={[
                styles.toggleBtn,
                form.sex === opt.value && styles.toggleActive,
              ]}
              onPress={() => setForm({ ...form, sex: opt.value })}
            >
              <Text
                style={[
                  styles.toggleText,
                  form.sex === opt.value && styles.toggleTextActive,
                ]}
              >
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Diyabet</Text>
        <View style={styles.toggleRow}>
          {[
            { label: "Yok", value: "0" },
            { label: "Var", value: "1" },
          ].map((opt) => (
            <TouchableOpacity
              key={opt.value}
              style={[
                styles.toggleBtn,
                form.diabetes === opt.value && styles.toggleActive,
              ]}
              onPress={() => setForm({ ...form, diabetes: opt.value })}
            >
              <Text
                style={[
                  styles.toggleText,
                  form.diabetes === opt.value && styles.toggleTextActive,
                ]}
              >
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Sigara</Text>
        <View style={styles.toggleRow}>
          {[
            { label: "Hayır", value: "0" },
            { label: "Evet", value: "1" },
          ].map((opt) => (
            <TouchableOpacity
              key={opt.value}
              style={[
                styles.toggleBtn,
                form.smoker === opt.value && styles.toggleActive,
              ]}
              onPress={() => setForm({ ...form, smoker: opt.value })}
            >
              <Text
                style={[
                  styles.toggleText,
                  form.smoker === opt.value && styles.toggleTextActive,
                ]}
              >
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <TouchableOpacity
        style={[styles.button, loading && { opacity: 0.6 }]}
        onPress={handleSubmit}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.buttonText}>Tahmin Al →</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f0f7fa" },
  content: { padding: 20, paddingBottom: 40 },
  pageTitle: {
    fontSize: 26,
    fontWeight: "800",
    color: "#1a3a4a",
    marginBottom: 4,
  },
  bmiBox: { marginBottom: 14 },
  bmiValue: {
    height: 46,
    borderWidth: 1.5,
    borderColor: "#d0e8f0",
    borderRadius: 12,
    paddingHorizontal: 14,
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 10,
    backgroundColor: "#f7fbfd",
  },
  bmiValueActive: {
    borderColor: "#1e8fa8",
    backgroundColor: "#eef8fb",
  },
  bmiTag: {
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 20,
    backgroundColor: "#f0f7fa",
  },
  pageSub: { fontSize: 13, color: "#7a9eac", marginBottom: 20 },
  imagePicker: {
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 8,
    borderWidth: 1.5,
    borderColor: "#d0e8f0",
    borderStyle: "dashed",
  },
  imagePlaceholder: {
    height: 160,
    backgroundColor: "white",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  imageIcon: { fontSize: 36 },
  imagePickerText: { fontSize: 14, fontWeight: "600", color: "#1e8fa8" },
  imagePickerSub: { fontSize: 12, color: "#7a9eac" },
  imagePreview: { width: "100%", height: 200 },
  changeImageBtn: { alignItems: "center", marginBottom: 16 },
  changeImageText: {
    fontSize: 13,
    color: "#1e8fa8",
    textDecorationLine: "underline",
  },
  card: {
    backgroundColor: "white",
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: "#d8edf4",
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1a3a4a",
    marginBottom: 16,
  },
  label: { fontSize: 13, fontWeight: "600", color: "#1a3a4a", marginBottom: 6 },
  input: {
    height: 46,
    borderWidth: 1.5,
    borderColor: "#d0e8f0",
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 14,
    color: "#1a3a4a",
    backgroundColor: "#f7fbfd",
    marginBottom: 14,
  },
  toggleRow: { flexDirection: "row", gap: 10, marginBottom: 14 },
  toggleBtn: {
    flex: 1,
    height: 42,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#d0e8f0",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f7fbfd",
  },
  toggleActive: { backgroundColor: "#eef8fb", borderColor: "#1e8fa8" },
  toggleText: { fontSize: 14, color: "#5a8fa0", fontWeight: "500" },
  toggleTextActive: { color: "#1e8fa8", fontWeight: "700" },
  error: {
    fontSize: 12,
    color: "#dc2626",
    backgroundColor: "#fef2f2",
    padding: 10,
    borderRadius: 8,
    marginBottom: 12,
  },
  button: {
    height: 46,
    borderRadius: 23,
    backgroundColor: "#1e8fa8",
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: { color: "white", fontWeight: "700", fontSize: 15 },
});
