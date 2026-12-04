import { View, Text } from "react-native";
import { useRouter } from "expo-router";
import PageButton from "@/components/PageButton";
import { pageStyles } from "@/styles";

export default function DocsHomePage() {
  const router = useRouter();

  const handleBackToHome = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/");
    }
  };

  return (
    <View style={pageStyles.container}>
      <Text style={pageStyles.title}>Documentation</Text>
      <Text style={pageStyles.description}>
        Pilih topik dokumentasi untuk melihat Catch-All Route
      </Text>

      <PageButton
        title="React Overview"
        onPress={() => router.push("/docs/react")}
      />
      <PageButton
        title="React Hooks"
        onPress={() => router.push("/docs/react/hooks")}
      />
      <PageButton
        title="React Components"
        onPress={() => router.push("/docs/react/components")}
      />
      <PageButton
        title="JavaScript Array"
        onPress={() => router.push("/docs/javascript/array")}
      />
      <PageButton title="Back to Home" onPress={handleBackToHome} />
    </View>
  );
}
