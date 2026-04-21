import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Image,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import * as SecureStore from "expo-secure-store";

export default function ResultScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();

  const score = Number(params.score ?? 0);
  const durationMin = Number(params.durationMin ?? 0);
  const durationMax = Number(params.durationMax ?? 0);
  const confidence = Number(params.confidence ?? 0);
  const [overlay, setOverlay] = useState<string | null>(null);

  useEffect(() => {
    SecureStore.getItemAsync("lastOverlay").then(setOverlay);
  }, []);

  const isGood = score >= 70;
  const isLow = score < 50;

  const banner = isGood
    ? {
        bg: "#f0fdf4",
        border: "#86efac",
        scoreColor: "#15803d",
        titleColor: "#166534",
        textColor: "#16a34a",
        barBg: "#bbf7d0",
        barFill: "#16a34a",
        label: "İyi iyileşme beklentisi",
        sub: "Model, süreçte iyi bir iyileşme öngörüyor.",
      }
    : isLow
      ? {
          bg: "#fef2f2",
          border: "#fca5a5",
          scoreColor: "#dc2626",
          titleColor: "#991b1b",
          textColor: "#dc2626",
          barBg: "#fecaca",
          barFill: "#dc2626",
          label: "Düşük iyileşme beklentisi",
          sub: "Model, iyileşme sürecinizin yakından takip edilmesini öneriyor.",
        }
      : {
          bg: "#fffbeb",
          border: "#fcd34d",
          scoreColor: "#d97706",
          titleColor: "#92400e",
          textColor: "#d97706",
          barBg: "#fde68a",
          barFill: "#f59e0b",
          label: "Orta düzey iyileşme beklentisi",
          sub: "Model, iyileşme sürecinin takip edilmesini öneriyor.",
        };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.pageTitle}>Tahmin Sonucu</Text>
      <Text style={styles.pageSub}>Yapay zeka modelinin değerlendirmesi</Text>

      {/* Skor banner */}
      <View
        style={[
          styles.banner,
          { backgroundColor: banner.bg, borderColor: banner.border },
        ]}
      >
        <Text style={[styles.bannerScore, { color: banner.scoreColor }]}>
          {score}
        </Text>
        <View style={styles.bannerRight}>
          <Text style={[styles.bannerTitle, { color: banner.titleColor }]}>
            {banner.label}
          </Text>
          <Text style={[styles.bannerSub, { color: banner.textColor }]}>
            {banner.sub}
          </Text>
          {/* Progress bar */}
          <View style={[styles.barBg, { backgroundColor: banner.barBg }]}>
            <View
              style={[
                styles.barFill,
                { width: `${score}%` as any, backgroundColor: banner.barFill },
              ]}
            />
          </View>
          <View style={styles.barLabels}>
            <Text style={[styles.barLabel, { color: banner.textColor }]}>
              0
            </Text>
            <Text style={[styles.barLabel, { color: banner.textColor }]}>
              {score}/100
            </Text>
            <Text style={[styles.barLabel, { color: banner.textColor }]}>
              100
            </Text>
          </View>
        </View>
      </View>

      {/* Model çıktısı */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Model çıktısı</Text>
        <View style={styles.outputRow}>
          <View style={styles.outputBox}>
            <Text style={styles.outputLabel}>TAHMİNİ İYİLEŞME SÜRESİ</Text>
            <Text style={styles.outputValue}>
              {durationMin}–{durationMax}
              <Text style={styles.outputUnit}> hafta</Text>
            </Text>
          </View>
          <View style={styles.outputBox}>
            <Text style={styles.outputLabel}>MODEL GÜVEN SKORU</Text>
            <Text style={styles.outputValue}>
              %{Math.round(confidence * 100)}
            </Text>
          </View>
        </View>
      </View>

      {/* Overlay görsel */}
      {overlay && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Röntgen Analizi</Text>
          <Image
            source={{ uri: `data:image/jpeg;base64,${overlay}` }}
            style={{ width: "100%", height: 200, borderRadius: 12 }}
            resizeMode="contain"
          />
        </View>
      )}

      {/* Butonlar */}
      <View style={styles.buttons}>
        <TouchableOpacity
          style={styles.outlineBtn}
          onPress={() => router.push("/(app)/history")}
        >
          <Text style={styles.outlineBtnText}>Geçmişe git</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.button}
          onPress={() => router.push("/(app)/predict")}
        >
          <Text style={styles.buttonText}>Yeni tahmin →</Text>
        </TouchableOpacity>
      </View>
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
  banner: {
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 20,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 16,
    marginBottom: 16,
  },
  bannerScore: { fontSize: 52, fontWeight: "800", lineHeight: 56 },
  bannerRight: { flex: 1 },
  bannerTitle: { fontSize: 15, fontWeight: "700", marginBottom: 4 },
  bannerSub: { fontSize: 13, marginBottom: 12, lineHeight: 18 },
  barBg: { height: 8, borderRadius: 4, width: "100%" },
  barFill: { height: 8, borderRadius: 4 },
  barLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 4,
  },
  barLabel: { fontSize: 10 },
  card: {
    backgroundColor: "white",
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: "#d8edf4",
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#1a3a4a",
    marginBottom: 16,
  },
  outputRow: { flexDirection: "row", gap: 12 },
  outputBox: {
    flex: 1,
    backgroundColor: "#f0f7fa",
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: "#d8edf4",
  },
  outputLabel: {
    fontSize: 9,
    fontWeight: "700",
    color: "#7a9eac",
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  outputValue: { fontSize: 22, fontWeight: "800", color: "#1a3a4a" },
  outputUnit: { fontSize: 14, fontWeight: "400", color: "#7a9eac" },
  buttons: { flexDirection: "row", gap: 12 },
  outlineBtn: {
    flex: 1,
    height: 46,
    borderRadius: 23,
    borderWidth: 1.5,
    borderColor: "#d0e8f0",
    alignItems: "center",
    justifyContent: "center",
  },
  outlineBtnText: { fontSize: 14, fontWeight: "600", color: "#5a8fa0" },
  button: {
    flex: 1,
    height: 46,
    borderRadius: 23,
    backgroundColor: "#1e8fa8",
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: { color: "white", fontWeight: "700", fontSize: 15 },
});
