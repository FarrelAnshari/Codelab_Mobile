import { View, Text } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import PageButton from "@/components/PageButton";
import { pageStyles } from "@/styles";

const DOCS_CONTENT: Record<string, { title: string; content: string }> = {
  react: {
    title: "React Overview",
    content:
      "React adalah library untuk membangun antarmuka pengguna berbasis komponen yang deklaratif dan dapat digunakan kembali.",
  },
  "react/hooks": {
    title: "React Hooks",
    content:
      "Hooks seperti useState, useEffect, useRef, useContext, dan useMemo memungkinkan function component mengelola state serta siklus hidup komponen.",
  },
  "react/components": {
    title: "React Components",
    content:
      "Komponen memecah UI menjadi bagian-bagian independen yang dapat menerima props dan memiliki state masing-masing.",
  },
  "javascript/array": {
    title: "JavaScript Array",
    content:
      "Array di JavaScript menyediakan metode seperti map, filter, reduce, dan join untuk mengolah kumpulan data secara efisien.",
  },
};

export default function DocsDetailPage() {
  const router = useRouter();
  const { slug } = useLocalSearchParams<{ slug?: string | string[] }>();

  const path = Array.isArray(slug) ? slug.join("/") : (slug ?? "");
  const doc = DOCS_CONTENT[path] ?? {
    title: "Documentation Not Found",
    content: `Halaman dokumentasi untuk "/docs/${path}" ditangkap oleh catch-all route [...slug].tsx, tetapi kontennya belum tersedia.`,
  };

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/docs");
    }
  };

  return (
    <View style={pageStyles.container}>
      <Text style={pageStyles.title}>{doc.title}</Text>
      <Text style={pageStyles.path}>Path: /docs/{path}</Text>
      <Text style={pageStyles.content}>{doc.content}</Text>

      <PageButton title="Back" onPress={handleBack} />
      <PageButton
        title="Back to Home"
        onPress={() => router.replace("/")}
      />
    </View>
  );
}
