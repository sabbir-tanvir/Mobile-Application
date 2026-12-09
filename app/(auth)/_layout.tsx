import { Stack } from "expo-router";
import { useThemeStore } from "@/stores/theme.store";

export default function AuthLayout() {
  const isDark = useThemeStore((s) => s.isDark);
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: isDark ? "#09090b" : "#f8fafc" },
        animation: "slide_from_right",
      }}
    />
  );
}
