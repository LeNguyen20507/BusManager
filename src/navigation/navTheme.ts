/**
 * Shared navigation theming so headers and the navigation surface match the
 * Rainscales-inspired direction (navy headers, white content, indigo accents).
 */
import { DefaultTheme, type Theme } from '@react-navigation/native';
import type { NativeStackNavigationOptions } from '@react-navigation/native-stack';

import { colors } from '@/constants/colors';

/** Navy header styling reused by every navigator. */
export const navHeaderOptions: NativeStackNavigationOptions = {
  headerStyle: { backgroundColor: colors.headerBackground },
  headerTintColor: colors.headerText,
  headerTitleStyle: { fontWeight: '700' },
  headerShadowVisible: false,
};

/** NavigationContainer theme — keeps backgrounds consistent with the app. */
export const navContainerTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary,
    background: colors.background,
    card: colors.headerBackground,
    text: colors.headerText,
    border: colors.border,
  },
};
