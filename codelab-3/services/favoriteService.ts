import AsyncStorage from "@react-native-async-storage/async-storage";
import { Character } from "@/types/character";

const FAVORITES_KEY = "@anime_hunter_favorites";

export async function getFavorites(): Promise<Character[]> {
  try {
    const raw = await AsyncStorage.getItem(FAVORITES_KEY);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Character[]) : [];
  } catch {
    return [];
  }
}

export async function toggleFavorite(
  character: Character
): Promise<Character[]> {
  try {
    const currentFavorites = await getFavorites();
    const exists = currentFavorites.some((item) => item.id === character.id);

    const updatedFavorites = exists
      ? currentFavorites.filter((item) => item.id !== character.id)
      : [...currentFavorites, character];

    await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updatedFavorites));
    return updatedFavorites;
  } catch (error: unknown) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Failed to update favorites.");
  }
}

export async function isFavorite(id: string): Promise<boolean> {
  const favorites = await getFavorites();
  return favorites.some((item) => item.id === id);
}
