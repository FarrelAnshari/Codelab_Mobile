import {
  fetchCharacterById,
  fetchCharacters,
  fetchSearchCharacters,
} from "@/services/api";
import { Character } from "@/types/character";

function toError(error: unknown, fallbackMessage: string): Error {
  if (error instanceof Error) {
    return error;
  }
  return new Error(fallbackMessage);
}

export async function getCharacters(): Promise<Character[]> {
  try {
    const response = await fetchCharacters();
    if (!response.success) {
      throw new Error(response.message || "Failed to fetch characters.");
    }
    return response.data;
  } catch (error: unknown) {
    throw toError(error, "Failed to fetch characters.");
  }
}

export function searchCharacters(query: string): Promise<Character[]> {
  return fetchSearchCharacters(query)
    .then((response) => {
      if (!response.success) {
        throw new Error(response.message || "Failed to search characters.");
      }
      return response.data;
    })
    .catch((error: unknown) => {
      throw toError(error, "Failed to search characters.");
    });
}

export async function getCharacterById(id: string): Promise<Character> {
  try {
    const data = await fetchCharacterById(id).then((response) => {
      if (!response.success) {
        throw new Error(response.message || "Failed to fetch character detail.");
      }
      return response.data;
    });
    return data;
  } catch (error: unknown) {
    throw toError(error, "Failed to fetch character detail.");
  }
}
