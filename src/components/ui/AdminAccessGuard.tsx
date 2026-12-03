import React from "react";
import { Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useAuthStore } from "@/stores/auth.store";
import { ScreenWrapper } from "./ScreenWrapper";
import { Card } from "./Card";
import { Button } from "./Button";

export interface AdminAccessGuardProps {
  icon?: string;
  title?: string;
  description: string;
}

/**
 * Shared lock screen for Administrator-only routes.
 * Only shows the Financial Reports shortcut to Partner accounts.
 */
export const AdminAccessGuard: React.FC<AdminAccessGuardProps> = ({
  icon = "🔒",
  title = "Admin Access Required",
  description,
}) => {
  const router = useRouter();
  const role = useAuthStore((s) => s.user?.role);
  const canViewReports = role === "partner";

  return (
    <ScreenWrapper className="p-4 items-center justify-center">
      <Card className="p-8 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 items-center max-w-sm rounded-3xl shadow-sm">
        <Text className="text-4xl mb-3">{icon}</Text>
        <Text className="text-slate-900 dark:text-white text-lg font-bold mb-1">
          {title}
        </Text>
        <Text className="text-slate-500 dark:text-zinc-400 text-xs text-center mb-5 leading-relaxed">
          {description}
        </Text>
        <View className="w-full gap-2.5">
          {canViewReports && (
            <Button
              title="View Financial Reports"
              variant="primary"
              onPress={() => router.replace("/reports" as any)}
            />
          )}
          <Button
            title="Back"
            variant={canViewReports ? "secondary" : "primary"}
            onPress={() => router.back()}
          />
        </View>
      </Card>
    </ScreenWrapper>
  );
};
