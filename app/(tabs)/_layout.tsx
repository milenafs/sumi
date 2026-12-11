import { Tabs } from "expo-router";
import React from "react";

import { BottomTabBar } from "@/components/ui/BottomTabBar";
import { IconSymbol } from "@/components/ui/IconSymbol";
import { useTheme } from "@/hooks/useTheme";

export default function TabLayout() {
  const theme = useTheme();
  // The floating bar always passes a string, but the router types the colour as
  // any ColorValue, which can be null.
  const iconColor = (color: unknown) => (typeof color === "string" ? color : theme.brand);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: 'fade',
      }}
      tabBar={(props) => <BottomTabBar {...props} />}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color }) => (
            <IconSymbol size={20} name="house.fill" color={iconColor(color)} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Perfil",
          tabBarIcon: ({ color }) => (
            <IconSymbol size={20} name="person.fill" color={iconColor(color)} />
          ),
        }}
      />
    </Tabs>
  );
}
