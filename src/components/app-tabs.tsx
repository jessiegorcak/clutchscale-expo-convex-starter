import { NativeTabs } from "expo-router/native-tabs";

import { Brand } from "@/constants/theme";

export default function AppTabs() {
  return (
    <NativeTabs backgroundColor={Brand.surface} indicatorColor={Brand.surfaceRaised} labelStyle={{ selected: { color: Brand.lime } }}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon src={require("@/assets/images/tabIcons/home.png")} renderingMode="template" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="admin">
        <NativeTabs.Trigger.Label>Admin</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon src={require("@/assets/images/tabIcons/explore.png")} renderingMode="template" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
