import { ApiResponse } from "@/types/api";
import { Character } from "@/types/character";
import { delay } from "@/utils/delay";

const MOCK_CHARACTERS: Character[] = [
  {
    id: "1",
    name: "Monkey D. Luffy",
    anime: "One Piece",
    rating: 9.7,
    power: "Gear 5 / Gomu Gomu no Mi",
    image: "https://s4.anilist.co/file/anilistcdn/character/large/b40-MNypXsxSRb1R.png",
    description:
      "Captain of the Straw Hat Pirates who dreams of finding the One Piece and becoming the Pirate King. Awakened his Mythical Zoan Devil Fruit to fight with boundless freedom and Haki mastery.",
    attack: 96,
    defense: 88,
    speed: 94,
  },
  {
    id: "2",
    name: "Naruto Uzumaki",
    anime: "Naruto Shippuden",
    rating: 9.5,
    power: "Kurama Mode & Rasengan",
    image: "https://s4.anilist.co/file/anilistcdn/character/large/b17-phjcWCkRuIhu.png",
    description:
      "The Seventh Hokage of Konohagakure who overcame isolation to become a hero of the shinobi world. Commands immense chakra reserves through Sage Mode and his bond with Kurama.",
    attack: 95,
    defense: 90,
    speed: 93,
  },
  {
    id: "3",
    name: "Satoru Gojo",
    anime: "Jujutsu Kaisen",
    rating: 9.8,
    power: "Limitless & Six Eyes",
    image: "https://s4.anilist.co/file/anilistcdn/character/large/b127691-9zqh1xpIubn7.png",
    description:
      "Special Grade jujutsu sorcerer widely recognized as the strongest of the modern era. Uses Infinity to render himself untouchable while unleashing Hollow Purple and Unlimited Void.",
    attack: 99,
    defense: 98,
    speed: 97,
  },
  {
    id: "4",
    name: "Levi Ackerman",
    anime: "Attack on Titan",
    rating: 9.6,
    power: "Ackerman Combat Mastery",
    image: "https://s4.anilist.co/file/anilistcdn/character/large/b45627-CR68RyZmddGG.png",
    description:
      "Captain of the Survey Corps Special Operations Squad known as humanity's strongest soldier. Moves with blinding ODM gear precision and unmatched blade technique against Titans.",
    attack: 94,
    defense: 84,
    speed: 99,
  },
  {
    id: "5",
    name: "Tanjiro Kamado",
    anime: "Demon Slayer",
    rating: 9.2,
    power: "Sun & Water Breathing",
    image: "https://s4.anilist.co/file/anilistcdn/character/large/b126071-BTNEc1nRIv68.png",
    description:
      "A kind-hearted Demon Slayer determined to cure his sister Nezuko and defeat Muzan Kibutsuji. Combines acute sense of smell with Hinokami Kagura swordsmanship.",
    attack: 89,
    defense: 86,
    speed: 91,
  },
  {
    id: "6",
    name: "Son Goku",
    anime: "Dragon Ball Super",
    rating: 9.7,
    power: "Ultra Instinct",
    image: "https://s4.anilist.co/file/anilistcdn/character/large/246-wsRRr6z1kii8.png",
    description:
      "Saiyan warrior raised on Earth who constantly pushes beyond his limits against cosmic threats. Achieves Autonomous Ultra Instinct where his body reacts independently of thought.",
    attack: 100,
    defense: 95,
    speed: 98,
  },
  {
    id: "7",
    name: "Sung Jin-Woo",
    anime: "Solo Leveling",
    rating: 9.6,
    power: "Shadow Monarch",
    image: "https://s4.anilist.co/file/anilistcdn/character/large/b129928-BCEjVaP0AQSw.png",
    description:
      "Once known as the weakest E-rank hunter before gaining the System's leveling power. Commands an immortal army of shadow soldiers extracted from fallen foes.",
    attack: 98,
    defense: 92,
    speed: 97,
  },
  {
    id: "8",
    name: "Roronoa Zoro",
    anime: "One Piece",
    rating: 9.5,
    power: "Three Sword Style & Enma",
    image: "https://s4.anilist.co/file/anilistcdn/character/large/b62-S7oAeA9WInjV.png",
    description:
      "Swordsman of the Straw Hat Pirates striving to become the world's greatest swordsman. Channels Conqueror's Haki through three blades to cleave anything in his path.",
    attack: 97,
    defense: 91,
    speed: 90,
  },
];

export async function fetchCharacters(): Promise<ApiResponse<Character[]>> {
  await delay(600);

  return new Promise<ApiResponse<Character[]>>((resolve, reject) => {
    if (MOCK_CHARACTERS.length === 0) {
      reject(new Error("No anime characters available from server."));
      return;
    }

    resolve({
      success: true,
      data: MOCK_CHARACTERS,
      message: "Characters fetched successfully",
    });
  });
}

export async function fetchSearchCharacters(
  query: string
): Promise<ApiResponse<Character[]>> {
  await delay(600);

  const normalizedQuery = query.trim().toLowerCase();

  return new Promise<ApiResponse<Character[]>>((resolve) => {
    const results =
      normalizedQuery.length === 0
        ? MOCK_CHARACTERS
        : MOCK_CHARACTERS.filter((character) =>
            character.name.toLowerCase().includes(normalizedQuery)
          );

    resolve({
      success: true,
      data: results,
      message:
        results.length > 0
          ? "Search completed successfully"
          : "No characters matched your query",
    });
  });
}

export async function fetchCharacterById(
  id: string
): Promise<ApiResponse<Character>> {
  await delay(600);

  return new Promise<ApiResponse<Character>>((resolve, reject) => {
    const found = MOCK_CHARACTERS.find((character) => character.id === id);

    if (!found) {
      reject(new Error(`Character with ID "${id}" not found.`));
      return;
    }

    resolve({
      success: true,
      data: found,
      message: "Character detail fetched successfully",
    });
  });
}
