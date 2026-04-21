import { useEffect, useState } from "react";
import { Stack, useRouter, usePathname } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { View, Text, TouchableOpacity, StyleSheet, Alert } from "react-native";
function BottomNav() {
  const router = useRouter();
  const pathname = usePathname();

  async function handleLogout() {
    Alert.alert("Çıkış Yap", "Hesabından çıkmak istediğine emin misin?", [
      { text: "İptal", style: "cancel" },
      {
        text: "Çıkış Yap",
        style: "destructive",
        onPress: async () => {
          await SecureStore.deleteItemAsync("token");
          router.replace("/(auth)/login");
        },
      },
    ]);
  }

  const tabs = [
    { href: "/dashboard", label: "Genel Bakış", icon: "⊞" },
    { href: "/predict", label: "Tahmin Al", icon: "◷" },
    { href: "/history", label: "Geçmiş", icon: "↺" },
  ];

  return (
    <View style={styles.bottomNav}>
      {tabs.map((tab) => {
        const active = pathname === tab.href;
        return (
          <TouchableOpacity
            key={tab.href}
            style={styles.navItem}
            onPress={() => router.push(tab.href as any)}
          >
            <Text style={[styles.navIcon, active && styles.navIconActive]}>
              {tab.icon}
            </Text>
            <Text style={[styles.navLabel, active && styles.navLabelActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
      <TouchableOpacity style={styles.navItem} onPress={handleLogout}>
        <Text style={styles.navIcon}>⏻</Text>
        <Text style={styles.navLabel}>Çıkış</Text>
      </TouchableOpacity>
    </View>
  );
}

export default function AppLayout() {
  const router = useRouter();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    SecureStore.getItemAsync("token").then((token) => {
      if (!token) router.replace("/(auth)/login");
      else setChecked(true);
    });
  }, []);

  if (!checked) return null;

  return (
    <View style={{ flex: 1 }}>
      <Stack screenOptions={{ headerShown: false }} />
      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  bottomNav: {
    flexDirection: "row",
    backgroundColor: "white",
    borderTopWidth: 1,
    borderTopColor: "#d8edf4",
    paddingBottom: 20,
    paddingTop: 10,
  },
  navItem: { flex: 1, alignItems: "center", gap: 3 },
  navIcon: { fontSize: 20, color: "#5a8fa0" },
  navIconActive: { color: "#1e8fa8" },
  navLabel: { fontSize: 10, color: "#5a8fa0" },
  navLabelActive: { fontSize: 10, color: "#1e8fa8", fontWeight: "700" },
});
