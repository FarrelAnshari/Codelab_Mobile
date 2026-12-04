import { useCallback, useEffect, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import CharacterCard from "@/components/CharacterCard";
import ErrorMessage from "@/components/ErrorMessage";
import Loading from "@/components/Loading";
import StatCard from "@/components/StatCard";
import { getCharacters } from "@/services/characterService";
import { getFavorites, toggleFavorite } from "@/services/favoriteService";
import { Character } from "@/types/character";

export default function HomeScreen() {
  const router = useRouter();
  const [characters, setCharacters] = useState<Character[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadCharacters = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getCharacters();
      setCharacters(data);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to load characters.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCharacters();
  }, [loadCharacters]);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      getFavorites().then((favorites) => {
        if (isActive) {
          setFavoriteIds(new Set(favorites.map((item) => item.id)));
        }
      });
      return () => {
        isActive = false;
      };
    }, [])
  );

  const handleToggleFavorite = async (character: Character) => {
    try {
      const updated = await toggleFavorite(character);
      setFavoriteIds(new Set(updated.map((item) => item.id)));
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to update favorites.";
      setError(message);
    }
  };

  if (loading) {
    return <Loading message="Loading anime characters..." />;
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={loadCharacters} />;
  }

  const averageRating =
    characters.length > 0
      ? (
          characters.reduce((sum, item) => sum + item.rating, 0) /
          characters.length
        ).toFixed(1)
      : "0.0";

  return (
    <View style={styles.container}>
      <FlatList
        data={characters}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.statsRow}>
              <StatCard label="Characters" value={characters.length} />
              <StatCard
                label="Favorites"
                value={favoriteIds.size}
                accentColor="#E11D48"
              />
              <StatCard
                label="Avg Rating"
                value={averageRating}
                accentColor="#D97706"
              />
            </View>

            <View style={styles.actionsRow}>
              <Pressable
                onPress={() => router.push("/search")}
                style={({ pressed }) => [
                  styles.navButton,
                  styles.primaryButton,
                  pressed && styles.buttonPressed,
                ]}
              >
                <Text style={styles.primaryButtonText}>Search Character</Text>
              </Pressable>

              <Pressable
                onPress={() => router.push("/favorites")}
                style={({ pressed }) => [
                  styles.navButton,
                  styles.secondaryButton,
                  pressed && styles.buttonPressed,
                ]}
              >
                <Text style={styles.secondaryButtonText}>
                  Favorites ({favoriteIds.size})
                </Text>
              </Pressable>
            </View>

            <Text style={styles.sectionTitle}>Character Roster</Text>
          </View>
        }
        renderItem={({ item }) => (
          <CharacterCard
            character={item}
            isFavorite={favoriteIds.has(item.id)}
            onPress={() =>
              router.push({
                pathname: "/character/[id]",
                params: { id: item.id },
              })
            }
            onToggleFavorite={() => handleToggleFavorite(item)}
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
  },
  header: {
    marginBottom: 8,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
  },
  actionsRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 14,
  },
  navButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButton: {
    backgroundColor: "#4F46E5",
  },
  secondaryButton: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CBD5E1",
  },
  buttonPressed: {
    opacity: 0.85,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  secondaryButtonText: {
    color: "#1E293B",
    fontSize: 14,
    fontWeight: "600",
  },
  sectionTitle: {
    marginTop: 18,
    marginBottom: 8,
    fontSize: 17,
    fontWeight: "700",
    color: "#1E293B",
  },
});
