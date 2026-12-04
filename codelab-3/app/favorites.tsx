import { useCallback, useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import CharacterCard from "@/components/CharacterCard";
import ErrorMessage from "@/components/ErrorMessage";
import Loading from "@/components/Loading";
import { getFavorites, toggleFavorite } from "@/services/favoriteService";
import { Character } from "@/types/character";

export default function FavoritesScreen() {
  const router = useRouter();
  const [favorites, setFavorites] = useState<Character[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadFavorites = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getFavorites();
      setFavorites(data);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to load favorites.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      setLoading(true);
      setError(null);
      getFavorites()
        .then((data) => {
          if (isActive) {
            setFavorites(data);
          }
        })
        .catch((err: unknown) => {
          if (isActive) {
            const message =
              err instanceof Error ? err.message : "Failed to load favorites.";
            setError(message);
          }
        })
        .finally(() => {
          if (isActive) {
            setLoading(false);
          }
        });

      return () => {
        isActive = false;
      };
    }, [])
  );

  const handleRemoveFavorite = async (character: Character) => {
    try {
      const updated = await toggleFavorite(character);
      setFavorites(updated);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to update favorites.";
      setError(message);
    }
  };

  if (loading) {
    return <Loading message="Loading favorite characters..." />;
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={loadFavorites} />;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={favorites}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🩶</Text>
            <Text style={styles.emptyTitle}>No favorite characters yet</Text>
            <Text style={styles.emptySubtitle}>
              Tap the heart icon on any character to save them to your favorites
              list.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <CharacterCard
            character={item}
            isFavorite={true}
            onPress={() =>
              router.push({
                pathname: "/character/[id]",
                params: { id: item.id },
              })
            }
            onToggleFavorite={() => handleRemoveFavorite(item)}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  listContent: {
    padding: 16,
    paddingBottom: 28,
    flexGrow: 1,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 48,
  },
  emptyIcon: {
    fontSize: 40,
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#1E293B",
  },
  emptySubtitle: {
    marginTop: 6,
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 20,
  },
});
