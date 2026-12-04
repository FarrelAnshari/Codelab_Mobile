import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { Character } from "@/types/character";

interface CharacterCardProps {
  character: Character;
  isFavorite: boolean;
  onPress: () => void;
  onToggleFavorite: () => void;
}

export default function CharacterCard({
  character,
  isFavorite,
  onPress,
  onToggleFavorite,
}: CharacterCardProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <Image source={{ uri: character.image }} style={styles.avatar} />
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {character.name}
        </Text>
        <Text style={styles.anime} numberOfLines={1}>
          {character.anime}
        </Text>
        <View style={styles.metaRow}>
          <Text style={styles.rating}>★ {character.rating.toFixed(1)}</Text>
          <Text style={styles.power} numberOfLines={1}>
            {character.power}
          </Text>
        </View>
      </View>
      <Pressable
        onPress={(event) => {
          event.stopPropagation?.();
          onToggleFavorite();
        }}
        hitSlop={8}
        accessibilityLabel={
          isFavorite ? "Remove from favorites" : "Add to favorites"
        }
        style={({ pressed }) => [
          styles.favoriteButton,
          pressed && styles.favoriteButtonPressed,
        ]}
      >
        <Text style={styles.favoriteIcon}>{isFavorite ? "❤️" : "🩶"}</Text>
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 12,
    marginBottom: 12,
  },
  cardPressed: {
    opacity: 0.9,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 12,
    backgroundColor: "#E2E8F0",
  },
  info: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  name: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1E293B",
  },
  anime: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 2,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    gap: 8,
  },
  rating: {
    fontSize: 12,
    fontWeight: "700",
    color: "#D97706",
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    overflow: "hidden",
  },
  power: {
    flex: 1,
    fontSize: 12,
    color: "#4F46E5",
    fontWeight: "500",
  },
  favoriteButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F8FAFC",
    alignItems: "center",
    justifyContent: "center",
  },
  favoriteButtonPressed: {
    transform: [{ scale: 0.92 }],
  },
  favoriteIcon: {
    fontSize: 20,
  },
});
