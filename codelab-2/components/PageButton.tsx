import { Pressable, Text } from "react-native";
import { buttonStyles } from "@/styles";

type PageButtonProps = {
  title: string;
  onPress: () => void;
};

/**
 * Reusable primary button component styled with shared buttonStyles.
 */
export default function PageButton({ title, onPress }: PageButtonProps) {
  return (
    <Pressable
      style={({ pressed }) => [
        buttonStyles.button,
        pressed && { opacity: 0.8 },
      ]}
      onPress={onPress}
    >
      <Text style={buttonStyles.buttonText}>{title}</Text>
    </Pressable>
  );
}
