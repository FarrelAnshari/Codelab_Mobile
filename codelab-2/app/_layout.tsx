import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: "Home" }} />
      <Stack.Screen
        name="usecontext_example"
        options={{ title: "Codelab 1 - useContext" }}
      />
      <Stack.Screen name="docs/index" options={{ title: "Documentation" }} />
      <Stack.Screen
        name="docs/[...slug]"
        options={{ title: "Documentation Detail" }}
      />
    </Stack>
  );
}
