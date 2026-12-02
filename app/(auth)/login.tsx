import React, { useState } from "react";
import { View, Text, Pressable, Image } from "react-native";
import { useRouter } from "expo-router";
import { Eye, EyeOff } from "lucide-react-native";
import { ScreenWrapper, Input, Button, Card } from "@/components/ui";
import { authApi } from "@/api/auth.api";
import { useAuthStore } from "@/stores/auth.store";

export default function LoginScreen() {
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleLogin = async () => {
    const cleanEmail = email.trim();
    const cleanPassword = password;

    if (!cleanEmail || !cleanPassword) {
      setErrorMessage("Please enter both email and password");
      return;
    }

    try {
      setLoading(true);
      setErrorMessage("");

      const response = await authApi.login({
        email: cleanEmail,
        password: cleanPassword,
      });

      if (response && response.token && response.user) {
        await setAuth(response.token, response.user);
        router.replace("/(tabs)");
      } else {
        setErrorMessage("Authentication failed. Please verify your credentials.");
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to sign in. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenWrapper scrollable className="justify-center items-center py-10">
      <View className="w-full max-w-md self-center">
        {/* Brand Header */}
        <View className="items-center my-6">
          <Image
            source={require("../../assets/logo.jpeg")}
            style={{ width: 64, height: 64, borderRadius: 16 }}
            className="mb-3"
            resizeMode="cover"
          />
          <Text className="text-slate-500 dark:text-zinc-400 text-xs mt-1 font-medium">
            Sports Venue Management & Slot Booking
          </Text>
        </View>

        {/* Login Card */}
        <Card className="p-6 bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 rounded-3xl shadow-xl shadow-slate-200/50 dark:shadow-black/50">
          <Text className="text-slate-900 dark:text-white font-bold text-xl mb-1">
            Welcome Back
          </Text>
          <Text className="text-slate-500 dark:text-zinc-400 text-xs mb-5">
            Sign in with your account credentials to access your dashboard
          </Text>

          {errorMessage ? (
            <View className="bg-red-50 dark:bg-red-500/15 border border-red-200 dark:border-red-500/30 rounded-xl p-3 mb-4">
              <Text className="text-red-600 dark:text-red-400 text-xs font-medium">
                {errorMessage}
              </Text>
            </View>
          ) : null}

          <Input
            label="Email Address"
            placeholder="e.g. name@turfslot.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Input
            label="Password"
            placeholder="••••••••"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            iconRight={
              <Pressable
                onPress={() => setShowPassword((prev) => !prev)}
                hitSlop={8}
                accessibilityLabel={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff size={18} color="#94a3b8" />
                ) : (
                  <Eye size={18} color="#94a3b8" />
                )}
              </Pressable>
            }
          />

          <Button
            title="Sign In"
            onPress={handleLogin}
            loading={loading}
            variant="primary"
            size="lg"
            className="mt-3"
          />
        </Card>

        {/* Footer Register Link (hidden for production)
        <View className="flex-row justify-center items-center mt-6">
          <Text className="text-slate-500 dark:text-zinc-400 text-sm">Don't have an account? </Text>
          <Pressable onPress={() => router.push("/(auth)/register")}>
            <Text className="text-emerald-600 dark:text-emerald-400 font-semibold text-sm">
              Sign Up
            </Text>
          </Pressable>
        </View>
        */}
      </View>
    </ScreenWrapper>
  );
}
