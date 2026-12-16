import { Platform } from "react-native";
import { useHeaderHeight } from "expo-router/react-navigation";

import { Spacing } from "@/constants/theme";

/**
 * Content padding for a scroll view in a tab screen with a transparent header.
 * Use with contentInsetAdjustmentBehavior="automatic".
 *
 * iOS: UIKit adds the header and native tab bar insets itself.
 * Android/web: NativeTabs keeps content above the tab bar, so only the
 * transparent header needs padding.
 */
export function useScrollInsets() {
  const headerHeight = useHeaderHeight();

  return {
    paddingTop: (Platform.OS === "ios" ? 0 : headerHeight) + Spacing.xl,
    paddingBottom: Spacing.xl,
  };
}
