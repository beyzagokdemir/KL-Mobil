import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import axios from "axios";
import { API_URL } from "../../constants/api";

const DAILY_TIPS = [
  "Bugün dizinizi zorlamadan hafif ekstansiyon hareketleri yapmanız, kan dolaşımını artırarak iyileşmeyi hızlandıracaktır.",
  "Günde 3 kez 10 dakikalık yürüyüş, kas gücünüzü korumanıza yardımcı olur.",
  "Egzersiz sonrası dizinize 15 dakika buz uygulamak şişliği azaltır.",
  "Yeterli uyku, doku onarımı için kritik öneme sahiptir. Gecelik 7-8 saat hedefleyin.",
  "Sıvı tüketiminizi artırın; iyi hidrasyon eklem sağlığını destekler.",
];

interface Prediction {
  id: string;
  score: number;
  durationMin: number;
  durationMax: number;
  createdAt: string;
}

export default function DashboardScreen() {
  const router = useRouter();
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [loading, setLoading] = useState(true);
  const tip = DAILY_TIPS[new Date().getDay() % DAILY_TIPS.length];

  useEffect(() => {
    async function load() {
      try {
        const token = await SecureStore.getItemAsync("token");
        const res = await axios.get(`${API_URL}/api/history`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setPredictions(res.data);
      } catch {
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const latest = predictions[0];
  const daysSince =
    predictions.length > 0
      ? Math.floor(
          (Date.now() -
            new Date(predictions[predictions.length - 1].createdAt).getTime()) /
            86400000,
        )
      : 0;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <Text style={styles.pageTitle}>Genel Bakış</Text>
      <Text style={styles.pageSub}>
        Hoş geldiniz, iyileşme yolculuğunuzun detaylarını inceleyin.
      </Text>

      {/* Metrik kartlar */}
      {loading ? (
        <ActivityIndicator color="#1e8fa8" style={{ marginVertical: 24 }} />
      ) : (
        <>
          <View style={styles.metricsRow}>
            <View style={styles.metricCard}>
              <Text style={styles.metricLabel}>SON TAHMİN SKORU</Text>
              <Text style={styles.metricValue}>
                {latest ? latest.score : "—"}
                <Text style={styles.metricUnit}>/100</Text>
              </Text>
              {latest && (
                <Text style={styles.metricSub}>Normalden %12 daha hızlı</Text>
              )}
            </View>

            <View style={styles.metricCard}>
              <Text style={styles.metricLabel}>TOPLAM TAHMİN</Text>
              <Text style={styles.metricValue}>{predictions.length}</Text>
              <Text style={styles.metricSub}>
                Son 3 ay içerisindeki analizler
              </Text>
            </View>
          </View>

          <View style={[styles.metricCard, { marginBottom: 16 }]}>
            <Text style={styles.metricLabel}>İLK TAHMİNDEN BU YANA</Text>
            <Text style={styles.metricValue}>
              {daysSince}
              <Text style={styles.metricUnit}> Gün</Text>
            </Text>
            <Text style={styles.metricSub}>Ameliyat sonrası toplam süre</Text>
          </View>

          {/* İyileşme trendi */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View>
                <Text style={styles.cardTitle}>İyileşme trendi</Text>
                <Text style={styles.cardSub}>
                  Tahmin verilerinizin zaman içindeki değişimi
                </Text>
              </View>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>Son 30 Gün</Text>
              </View>
            </View>

            {predictions.length === 0 ? (
              <View style={styles.emptyTrend}>
                <Text style={styles.emptyIcon}>📈</Text>
                <Text style={styles.emptyTitle}>Henüz tahmin yok</Text>
                <Text style={styles.emptyText}>
                  İlk tahmininizi başlatarak iyileşme sürecinizi takip edin.
                </Text>
                <TouchableOpacity
                  style={styles.button}
                  onPress={() => router.push("/(app)/predict")}
                >
                  <Text style={styles.buttonText}>Yeni tahmin al →</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.barChart}>
                {[...predictions].reverse().map((p, i) => (
                  <View key={p.id} style={styles.barWrapper}>
                    <View
                      style={[
                        styles.bar,
                        { height: Math.max((p.score / 100) * 80, 4) },
                      ]}
                    />
                    <Text style={styles.barLabel}>{i + 1}.</Text>
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Günlük Tavsiye */}
          <View style={styles.tipCard}>
            <Text style={styles.tipIcon}>☀️</Text>
            <Text style={styles.tipTitle}>Günlük Tavsiye</Text>
            <Text style={styles.tipText}>"{tip}"</Text>
          </View>

          {predictions.length > 0 && (
            <TouchableOpacity
              style={styles.button}
              onPress={() => router.push("/(app)/predict")}
            >
              <Text style={styles.buttonText}>Yeni tahmin al →</Text>
            </TouchableOpacity>
          )}
        </>
      )}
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
  pageSub: { fontSize: 13, color: "#7a9eac", marginBottom: 20 },
  metricsRow: { flexDirection: "row", gap: 12, marginBottom: 12 },
  metricCard: {
    flex: 1,
    backgroundColor: "white",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#d8edf4",
  },
  metricLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: "#1e8fa8",
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  metricValue: { fontSize: 32, fontWeight: "800", color: "#1a3a4a" },
  metricUnit: { fontSize: 16, fontWeight: "400", color: "#7a9eac" },
  metricSub: { fontSize: 11, color: "#7a9eac", marginTop: 4 },
  card: {
    backgroundColor: "white",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#d8edf4",
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  cardTitle: { fontSize: 15, fontWeight: "700", color: "#1a3a4a" },
  cardSub: { fontSize: 11, color: "#7a9eac", marginTop: 2 },
  badge: {
    backgroundColor: "#eef8fb",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: { fontSize: 11, color: "#1e8fa8", fontWeight: "600" },
  emptyTrend: { alignItems: "center", paddingVertical: 20 },
  emptyIcon: { fontSize: 32, marginBottom: 8 },
  emptyTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#1a3a4a",
    marginBottom: 6,
  },
  emptyText: {
    fontSize: 12,
    color: "#7a9eac",
    textAlign: "center",
    marginBottom: 16,
    lineHeight: 18,
  },
  barChart: {
    flexDirection: "row",
    alignItems: "flex-end",
    height: 90,
    gap: 6,
  },
  barWrapper: { flex: 1, alignItems: "center", justifyContent: "flex-end" },
  bar: {
    width: "100%",
    backgroundColor: "#1e8fa8",
    borderRadius: 4,
    opacity: 0.8,
  },
  barLabel: { fontSize: 10, color: "#7a9eac", marginTop: 4 },
  tipCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    backgroundColor: "#1e6b82",
  },
  tipIcon: { fontSize: 22, marginBottom: 8 },
  tipTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "white",
    marginBottom: 8,
  },
  tipText: { fontSize: 13, color: "rgba(255,255,255,0.85)", lineHeight: 20 },
  button: {
    height: 46,
    borderRadius: 23,
    backgroundColor: "#1e8fa8",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  buttonText: { color: "white", fontWeight: "700", fontSize: 15 },
});
