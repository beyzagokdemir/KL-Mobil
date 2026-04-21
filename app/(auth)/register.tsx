import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { useState } from "react";
import { useRouter } from "expo-router";
import axios from "axios";
import { API_URL } from "../../constants/api";

export default function RegisterScreen() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    passwordConfirm: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleRegister() {
    if (!form.name || !form.email || !form.password || !form.passwordConfirm) {
      setError("Lütfen tüm alanları doldurun.");
      return;
    }
    if (form.password !== form.passwordConfirm) {
      setError("Şifreler eşleşmiyor.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await axios.post(`${API_URL}/api/register`, {
        name: form.name,
        email: form.email,
        password: form.password,
      });
      router.replace("/(auth)/login");
    } catch (e: any) {
      const msg = e?.response?.data?.error ?? e?.message ?? "Bir hata oluştu.";
      console.log("REGISTER ERROR:", msg, e?.response?.status);
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.brand}>KneeRecovery</Text>
        <Text style={styles.subtitle}>
          İyileşme yolculuğunuza bugün başlayın
        </Text>

        <View style={styles.card}>
          <Text style={styles.title}>Yeni Hesap Oluştur</Text>

          <Text style={styles.label}>Ad Soyad</Text>
          <TextInput
            style={styles.input}
            placeholder="Ayşe Yılmaz"
            placeholderTextColor="#a8c8d8"
            value={form.name}
            onChangeText={(v) => setForm({ ...form, name: v })}
          />

          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            placeholder="ayse@email.com"
            placeholderTextColor="#a8c8d8"
            value={form.email}
            onChangeText={(v) => setForm({ ...form, email: v })}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Text style={styles.label}>Şifre</Text>
          <TextInput
            style={styles.input}
            placeholder="••••••••"
            placeholderTextColor="#a8c8d8"
            value={form.password}
            onChangeText={(v) => setForm({ ...form, password: v })}
            secureTextEntry
          />

          <Text style={styles.label}>Şifre Tekrar</Text>
          <TextInput
            style={styles.input}
            placeholder="••••••••"
            placeholderTextColor="#a8c8d8"
            value={form.passwordConfirm}
            onChangeText={(v) => setForm({ ...form, passwordConfirm: v })}
            secureTextEntry
          />

          {/* Bilgi kutusu */}
          <View style={styles.infoBox}>
            <Text style={styles.infoText}>
              Şifreniz en az 8 karakter, bir büyük harf ve bir rakam
              içermelidir.
            </Text>
          </View>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <TouchableOpacity
            style={styles.button}
            onPress={handleRegister}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.buttonText}>KAYIT OL</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Alt kartlar */}
        <View style={styles.infoCards}>
          <View style={styles.infoCard}>
            <Text style={styles.infoCardIcon}>🛡️</Text>
            <Text style={styles.infoCardLabel}>KVKK Uyumlu</Text>
          </View>
          <View style={styles.infoCard}>
            <Text style={styles.infoCardIcon}>🏥</Text>
            <Text style={styles.infoCardLabel}>Klinik Destekli</Text>
          </View>
        </View>

        <TouchableOpacity onPress={() => router.push("/(auth)/login")}>
          <Text style={styles.link}>
            Zaten hesabın var mı? <Text style={styles.linkBold}>Giriş yap</Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#e8f4f8",
  },
  brand: {
    fontSize: 22,
    fontWeight: "800",
    color: "#1e6b82",
    marginBottom: 4,
  },
  subtitle: { fontSize: 13, color: "#5a8fa0", marginBottom: 24 },
  card: {
    width: "100%",
    backgroundColor: "white",
    borderRadius: 20,
    padding: 24,
    marginBottom: 16,
    shadowColor: "#1e6b82",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  title: {
    fontSize: 20,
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
  infoBox: {
    backgroundColor: "#eef8fb",
    borderWidth: 1,
    borderColor: "#c8e8f2",
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
  },
  infoText: { fontSize: 12, color: "#4a8a9e", lineHeight: 18 },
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
    marginTop: 4,
  },
  buttonText: {
    color: "white",
    fontWeight: "800",
    fontSize: 14,
    letterSpacing: 1,
  },
  infoCards: {
    flexDirection: "row",
    gap: 12,
    width: "100%",
    marginBottom: 16,
  },
  infoCard: {
    flex: 1,
    backgroundColor: "white",
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#d0e8f0",
  },
  infoCardIcon: { fontSize: 22, marginBottom: 6 },
  infoCardLabel: { fontSize: 12, fontWeight: "600", color: "#1a3a4a" },
  link: { fontSize: 13, color: "#7a9eac" },
  linkBold: {
    color: "#1e6b82",
    fontWeight: "600",
    textDecorationLine: "underline",
  },
});
