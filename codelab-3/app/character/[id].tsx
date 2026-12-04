import { useCallback, useEffect, useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useFocusEffect, useLocalSearchParams } from "expo-router";
import ErrorMessage from "@/components/ErrorMessage";
import Loading from "@/components/Loading";
import StatCard from "@/components/StatCard";
import { getCharacterById } from "@/services/characterService";
import { isFavorite, toggleFavorite } from "@/services/favoriteService";
import { Character } from "@/types/character";

export default function CharacterDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();
  const characterId = Array.isArray(id) ? id[0] : (id ?? "");

  const [character, setCharacter] = useState<Character | null>(null);
  const [favorite, setFavorite] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadCharacter = useCallback(async () => {
    if (!characterId) {
      setError("Invalid character ID.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await getCharacterById(characterId);
      setCharacter(data);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to load character detail.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [characterId]);

  useEffect(() => {
    void loadCharacter();
  }, [loadCharacter]);

  useFocusEffect(
    useCallback(() => {
      if (!characterId) {
        return;
      }
      let isActive = true;
      isFavorite(characterId).then((status) => {
        if (isActive) {
          setFavorite(status);
        }
      });
      return () => {
        isActive = false;
      };
    }, [characterId])
  );

  const handleToggleFavorite = async () => {
    if (!character) {
      return;
    }
    try {
      const updated = await toggleFavorite(character);
      setFavorite(updated.some((item) => item.id === character.id));
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to update favorites.";
      setError(message);
    }
  };

  if (loading) {
    return <Loading message="Loading character detail..." />;
  }

  if (error || !character) {
    return (
      <ErrorMessage
        message={error ?? "Character not found."}
        onRetry={loadCharacter}
      />
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >
      <Image
        source={{ uri: character.image }}
        style={styles.heroImage}
        resizeMode="cover"
      />

      <View style={styles.headerRow}>
        <View style={styles.titleBlock}>
          <Text style={styles.name}>{character.name}</Text>
          <Text style={styles.anime}>{character.anime}</Text>
        </View>
        <View style={styles.ratingBadge}>
          <Text style={styles.ratingText}>★ {character.rating.toFixed(1)}</Text>
        </View>
      </View>

      <View style={styles.powerChip}>
        <Text style={styles.powerLabel}>Signature Power</Text>
        <Text style={styles.powerValue}>{character.power}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Biography</Text>
        <Text style={styles.description}>{character.description}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Combat Stats</Text>
        <View style={styles.statsRow}>
          <StatCard
            label="Attack"
            value={character.attack}
            accentColor="#EF4444"
          />
          <StatCard
            label="Defense"
            value={character.defense}
            accentColor="#2563EB"
          />
          <StatCard
            label="Speed"
            value={character.speed}
            accentColor="#10B981"
          />
        </View>
      </View>

      <Pressable
        onPress={handleToggleFavorite}
        style={({ pressed }) => [
          styles.favoriteButton,
          favorite ? styles.favoriteActive : styles.favoriteInactive,
          pressed && styles.buttonPressed,
        ]}
      >
        <Text
          style={[
            styles.favoriteButtonText,
            favorite ? styles.favoriteActiveText : styles.favoriteInactiveText,
          ]}
        >
          {favorite ? "❤️ Remove from Favorites" : "🩶 Add to Favorites"}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 32,
  },
  heroImage: {
    width: "100%",
    height: 300,
    borderRadius: 16,
    backgroundColor: "#E2E8F0",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginTop: 16,
    gap: 12,
  },
  titleBlock: {
    flex: 1,
  },
  name: {
    fontSize: 24,
    fontWeight: "700",
    color: "#1E293B",
  },
  anime: {
    fontSize: 15,
    color: "#64748B",
    marginTop: 4,
    fontWeight: "500",
  },
  ratingBadge: {
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#D97706",
  },
  powerChip: {
    marginTop: 16,
    backgroundColor: "#EEF2FF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#C7D2FE",
    padding: 12,
  },
  powerLabel: {
    fontSize: 12,
    color: "#4338CA",
    fontWeight: "600",
  },
  powerValue: {
    marginTop: 2,
    fontSize: 15,
    color: "#1E1B4B",
    fontWeight: "700",
  },
  section: {
    marginTop: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1E293B",
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: "#475569",
    lineHeight: 22,
    backgroundColor: "#FFFFFF",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
  },
  favoriteButton: {
    marginTop: 24,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  favoriteActive: {
    backgroundColor: "#FFE4E6",
    borderColor: "#FDA4AF",
  },
  favoriteInactive: {
    backgroundColor: "#4F46E5",
    borderColor: "#4F46E5",
  },
  buttonPressed: {
    opacity: 0.85,
  },
  favoriteButtonText: {
    fontSize: 15,
    fontWeight: "700",
  },
  favoriteActiveText: {
    color: "#BE123C",
  },
  favoriteInactiveText: {
    color: "#FFFFFF",
  },
});
