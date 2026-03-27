import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Drawer } from "expo-router/drawer";
import { GestureHandlerRootView } from "react-native-gesture-handler";

const queryClient = new QueryClient();

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <Drawer>
          <Drawer.Screen name="(home)" options={{ title: "Home" }} />
          <Drawer.Screen name="validation" options={{ drawerLabel: "Validation", title: "Validation" }} />
        </Drawer>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
