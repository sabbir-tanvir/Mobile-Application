import React, { useEffect, useState } from "react";
import { View, Image } from "react-native";
import { User as UserIcon } from "lucide-react-native";
import { cn } from "@/lib/cn";

export interface UserAvatarProps {
  imageUrl?: string | null;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<UserAvatarProps["size"]>, { box: string; icon: number }> = {
  sm: { box: "w-9 h-9", icon: 18 },
  md: { box: "w-11 h-11", icon: 22 },
  lg: { box: "w-20 h-20", icon: 38 },
};

/**
 * Circular user profile avatar that renders the user's image when available,
 * and falls back to a clean profile icon when empty or on load failure.
 */
export const UserAvatar: React.FC<UserAvatarProps> = ({
  imageUrl,
  size = "md",
  className,
}) => {
  const [hasError, setHasError] = useState(false);
  const trimmedUrl = imageUrl?.trim();

  useEffect(() => {
    setHasError(false);
  }, [trimmedUrl]);

  const { box, icon } = SIZE_CLASSES[size];
  const showImage = Boolean(trimmedUrl) && !hasError;

  return (
    <View
      className={cn(
        "rounded-full overflow-hidden bg-emerald-500/15 border border-emerald-500/40 items-center justify-center",
        box,
        className
      )}
    >
      {showImage ? (
        <Image
          source={{ uri: trimmedUrl! }}
          style={{ width: "100%", height: "100%" }}
          resizeMode="cover"
          onError={() => setHasError(true)}
        />
      ) : (
        <UserIcon size={icon} color="#10b981" strokeWidth={2} />
      )}
    </View>
  );
};
