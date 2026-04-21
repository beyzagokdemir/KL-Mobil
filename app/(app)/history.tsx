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

interface Prediction {
  id: string;
  score: number;
  durationMin: number;
  durationMax: number;
  confidence: number;
  createdAt: string;
}

function getBadge(score: number) {
  if (score >= 70) return { label: "İyi", bg: "#dcfce7", color: "#15803d" };
  if (score >= 50) return { label: "Orta", bg: "#fef9c3", color: "#a16207" };
  return { label: "Düşük", bg: "#fee2e2", color: "#dc2626" };
}

export default function HistoryScreen() {
  const router = useRouter();
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [loading, setLoading] = useState(true);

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

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.pageTitle}>Geçmiş Tahminler</Text>
      <Text style={styles.pageSub}>Tüm değerlendirmeleriniz</Text>

      {loading ? (
        <ActivityIndicator color="#1e8fa8" style={{ marginTop: 40 }} />
      ) : predictions.length === 0 ? (
        /* Boş state */
        <View style={styles.empty}>
          <View style={styles.emptyImageBox}>
            <Text style={styles.emptyKneeIcon}>🦵</Text>
            <Text style={styles.emptyImageLabel}>HEALING & MOBILITY</Text>
          </View>

          <Text style={styles.emptyTitle}>Henüz tahmin yok</Text>
          <Text style={styles.emptyText}>
            Klinik verilerinizi analiz ederek iyileşme sürecinizi takip etmeye
            başlayın. İlk analizinizi oluşturarak kişiselleştirilmiş
            tahminlerinize ulaşın.
          </Text>

          <TouchableOpacity
            style={styles.button}
            onPress={() => router.push("/(app)/predict")}
          >
            <Text style={styles.buttonText}>Yeni tahmin →</Text>
          </TouchableOpacity>

          {/* Alt bilgi kartları */}
          <View style={styles.infoCards}>
            {[
              {
                icon: "📊",
                label: "Veri Analitiği",
                desc: "Her tahmin, en son klinik araştırmalar ve yapay zeka modelleri ile desteklenir.",
              },
              {
                icon: "📈",
                label: "Süreç Takibi",
                desc: "İyileşme grafiğinizi zaman içinde gözlemleyerek motivasyonunuzu koruyun.",
              },
              {
                icon: "🛡️",
                label: "Güvenli Veri",
                desc: "Tüm verileriniz uçtan uca şifrelenir ve gizlilik standartlarına uygun saklanır.",
              },
            ].map((card) => (
              <View key={card.label} style={styles.infoCard}>
                <View style={styles.infoCardIcon}>
                  <Text style={{ fontSize: 18 }}>{card.icon}</Text>
                </View>
                <Text style={styles.infoCardLabel}>{card.label}</Text>
                <Text style={styles.infoCardDesc}>{card.desc}</Text>
              </View>
            ))}
          </View>
        </View>
      ) : (
        /* Dolu state */
        <View>
          {predictions.map((p, i) => {
            const badge = getBadge(p.score);
            return (
              <TouchableOpacity
                key={p.id}
                style={styles.row}
                onPress={() =>
                  router.push(
                    `/(app)/result?score=${p.score}&durationMin=${p.durationMin}&durationMax=${p.durationMax}&confidence=${p.confidence}&id=${p.id}`,
                  )
                }
              >
                <View style={styles.rowLeft}>
                  <Text style={styles.rowDate}>
                    {new Date(p.createdAt).toLocaleDateString("tr-TR")}
                  </Text>
                  <Text style={styles.rowDuration}>
                    {p.durationMin}–{p.durationMax} hafta
                  </Text>
                </View>
                <View style={styles.rowRight}>
                  <Text style={styles.rowScore}>{p.score}/100</Text>
                  <View style={[styles.badge, { backgroundColor: badge.bg }]}>
                    <Text style={[styles.badgeText, { color: badge.color }]}>
                      {badge.label}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}

          <TouchableOpacity
            style={[styles.button, { marginTop: 16 }]}
            onPress={() => router.push("/(app)/predict")}
          >
            <Text style={styles.buttonText}>Yeni tahmin →</Text>
          </TouchableOpacity>
        </View>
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
  empty: { alignItems: "center" },
  emptyImageBox: {
    width: 160,
    height: 160,
    borderRadius: 20,
    backgroundColor: "white",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#d8edf4",
    marginBottom: 20,
  },
  emptyKneeIcon: { fontSize: 56, marginBottom: 8 },
  emptyImageLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: "#7a9eac",
    letterSpacing: 1.5,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1a3a4a",
    marginBottom: 10,
  },
  emptyText: {
    fontSize: 13,
    color: "#7a9eac",
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 20,
  },
  infoCards: { width: "100%", gap: 10, marginTop: 24 },
  infoCard: {
    backgroundColor: "white",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#d8edf4",
  },
  infoCardIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#eef8fb",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  infoCardLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1a3a4a",
    marginBottom: 4,
  },
  infoCardDesc: { fontSize: 12, color: "#7a9eac", lineHeight: 18 },
  row: {
    backgroundColor: "white",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#d8edf4",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  rowLeft: { gap: 4 },
  rowDate: { fontSize: 13, color: "#5a8fa0" },
  rowDuration: { fontSize: 12, color: "#7a9eac" },
  rowRight: { alignItems: "flex-end", gap: 6 },
  rowScore: { fontSize: 16, fontWeight: "700", color: "#1a3a4a" },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  badgeText: { fontSize: 12, fontWeight: "600" },
  button: {
    height: 46,
    borderRadius: 23,
    backgroundColor: "#1e8fa8",
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: { color: "white", fontWeight: "700", fontSize: 15 },
});
