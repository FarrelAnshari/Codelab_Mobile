import { useCallback, useEffect, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import CharacterCard from "@/components/CharacterCard";
import ErrorMessage from "@/components/ErrorMessage";
import Loading from "@/components/Loading";
import { searchCharacters } from "@/services/characterService";
import { getFavorites, toggleFavorite } from "@/services/favoriteService";
import { Character } from "@/types/character";

export default function SearchScreen() {
  const router = useRouter();
  const [query, setQuery] = useState<string>("");
  const [results, setResults] = useState<Character[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const runSearch = useCallback(async (searchText: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await searchCharacters(searchText);
      setResults(data);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to search characters.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void runSearch("");
  }, [runSearch]);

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

  return (
    <View style={styles.container}>
      <View style={styles.searchBarRow}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={() => runSearch(query)}
          placeholder="Search character by name..."
          placeholderTextColor="#94A3B8"
          returnKeyType="search"
          autoCapitalize="none"
          autoCorrect={false}
          style={styles.input}
        />
        <Pressable
          onPress={() => runSearch(query)}
          style={({ pressed }) => [
            styles.searchButton,
            pressed && styles.searchButtonPressed,
          ]}
        >
          <Text style={styles.searchButtonText}>Search</Text>
        </Pressable>
      </View>

      {loading ? (
        <Loading message="Searching characters..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={() => runSearch(query)} />
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>No character found</Text>
              <Text style={styles.emptySubtitle}>
                Try searching with another name, such as Luffy, Gojo, or Naruto.
              </Text>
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
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  searchBarRow: {
    flexDirection: "row",
    padding: 16,
    paddingBottom: 8,
    gap: 10,
  },
  input: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    color: "#1E293B",
  },
  searchButton: {
    backgroundColor: "#4F46E5",
    borderRadius: 12,
    paddingHorizontal: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  searchButtonPressed: {
    opacity: 0.85,
  },
  searchButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  listContent: {
    padding: 16,
    paddingTop: 8,
    paddingBottom: 28,
    flexGrow: 1,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontSize: 16,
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
