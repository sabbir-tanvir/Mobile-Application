import React from "react";
import { View, Text, Pressable, Image } from "react-native";
import { useRouter } from "expo-router";
import { ScreenWrapper, Badge, UserAvatar } from "@/components/ui";
import {
  AdminDashboardView,
  PartnerDashboardView,
  StaffDashboardView,
  CustomerDashboardView,
} from "@/components/dashboard";
import { useTurfs } from "@/hooks/queries/useTurfs";
import { useBookings } from "@/hooks/queries/useBookings";
import { useTournaments } from "@/hooks/queries/useTournaments";
import { useDashboardReport } from "@/hooks/queries/useReports";
import { useAuthStore, selectUser } from "@/stores/auth.store";

export default function HomeScreen() {
  const router = useRouter();
  const user = useAuthStore(selectUser);
  const rawRole = user?.role || "customer";
  const role = rawRole === "owner" ? "admin" : rawRole;

  const isFinancialRole = role === "admin" || role === "partner";

  const {
    data: report,
    isLoading: reportLoading,
    refetch: refetchReport,
    isRefetching: reportRefetching,
  } = useDashboardReport(undefined, isFinancialRole);

  const {
    data: turfs = [],
    isLoading: turfsLoading,
    refetch: refetchTurfs,
    isRefetching: turfsRefetching,
  } = useTurfs();

  const {
    data: bookings = [],
    isLoading: bookingsLoading,
    refetch: refetchBookings,
    isRefetching: bookingsRefetching,
  } = useBookings({ limit: 10 });

  const {
    data: tournaments = [],
    isLoading: tournamentsLoading,
    refetch: refetchTournaments,
  } = useTournaments({ limit: 3 });

  const isRefreshing =
    turfsRefetching || bookingsRefetching || reportRefetching;

  const onRefresh = () => {
    refetchTurfs();
    refetchBookings();
    refetchTournaments();
    if (isFinancialRole) {
      refetchReport();
    }
  };

  const getRoleBadge = () => {
    switch (role) {
      case "admin":
        return { label: "👑 Admin", variant: "paid" as const };
      case "partner":
        return { label: "💼 Partner", variant: "partial" as const };
      case "staff":
        return { label: "🛠️ Staff", variant: "warning" as const };
      case "customer":
      case "user":
      default:
        return { label: "⚽ Player", variant: "default" as const };
    }
  };

  const roleBadge = getRoleBadge();

  return (
    <ScreenWrapper
      scrollable
      refreshing={isRefreshing}
      onRefresh={onRefresh}
      className="pb-8"
    >
      {/* Top Header */}
      <View className="flex-row items-center justify-between my-3">
        <View className="flex-1 mr-2">
          <View className="flex-row items-center gap-2 mb-1">
            <Image
              source={require("../../assets/logo.jpeg")}
              style={{ width: 28, height: 28, borderRadius: 6 }}
              resizeMode="cover"
            />
            <Badge label={roleBadge.label} variant={roleBadge.variant} size="sm" />
          </View>
          <Text className="text-slate-900 dark:text-white text-2xl font-black" numberOfLines={1}>
            {user?.fullName || user?.name || "Player"} 👋
          </Text>
        </View>

        <Pressable
          onPress={() => router.push("/(tabs)/profile")}
          className="active:scale-95"
        >
          <UserAvatar
            imageUrl={user?.imageUrl || user?.avatar}
            size="md"
            className="bg-white dark:bg-zinc-900 border-slate-200 dark:border-emerald-500/40 shadow-sm"
          />
        </Pressable>
      </View>

      {/* Role-Specific Dashboard Renderer */}
      {role === "admin" ? (
        <AdminDashboardView
          report={report}
          isLoadingReport={reportLoading}
          bookings={bookings}
          turfs={turfs}
        />
      ) : role === "partner" ? (
        <PartnerDashboardView
          report={report}
          isLoadingReport={reportLoading}
          bookings={bookings}
        />
      ) : role === "staff" ? (
        <StaffDashboardView bookings={bookings} />
      ) : (
        <CustomerDashboardView
          turfs={turfs}
          turfsLoading={turfsLoading}
          bookings={bookings}
          tournaments={tournaments}
        />
      )}
    </ScreenWrapper>
  );
}
