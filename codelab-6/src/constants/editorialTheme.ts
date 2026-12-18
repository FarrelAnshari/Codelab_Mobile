import { Platform } from 'react-native';

export const EditorialPalette = {
  forest: '#244C3B',
  forestTint: '#E6EDE9',
  ivory: '#F5F1E8',
  surface: '#FAF7F0',
  surfaceMuted: '#EDE7DA',
  terracotta: '#D98245',
  terracottaTint: '#F7EBE2',
  charcoal: '#252B27',
  softGray: '#89867D',
  border: '#DFD9CA',
  white: '#FCFBF8',
} as const;

export const EditorialFonts = {
  serif: Platform.select({
    ios: 'Georgia',
    android: 'serif',
    default: 'Georgia, serif',
  }),
  mono: Platform.select({
    ios: 'Menlo',
    android: 'monospace',
    default: 'monospace',
  }),
} as const;
