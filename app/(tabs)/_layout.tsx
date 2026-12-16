import React from "react";
import { NativeTabs } from "expo-router/unstable-native-tabs";

import { useTheme } from "@/hooks/useTheme";

export const unstable_settings = {
  anchor: "current",
};

export default function TabLayout() {
  const { theme } = useTheme();

  return (
    <NativeTabs tintColor={theme.tabIconSelected}>
      <NativeTabs.Trigger name="current">
        <NativeTabs.Trigger.Icon
          sf={{ default: "play.circle", selected: "play.circle.fill" }}
          md="play_circle"
        />
        <NativeTabs.Trigger.Label>Current Run</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="history">
        <NativeTabs.Trigger.Icon sf="clock" md="history" />
        <NativeTabs.Trigger.Label>History</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="reference">
        <NativeTabs.Trigger.Icon
          sf={{ default: "book", selected: "book.fill" }}
          md="menu_book"
        />
        <NativeTabs.Trigger.Label>Reference</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
