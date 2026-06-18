/**
 * App entry point.
 *
 * This file intentionally stays thin: it only mounts the root navigator and the
 * safe-area provider. All screens, state, and business logic live under `src/`.
 *
 * The navigation tree is wired up in `src/navigation/RootNavigator.tsx`.
 */
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { RootNavigator } from './src/navigation/RootNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      {/* Light status bar content reads well on the dark navy headers */}
      <StatusBar style="light" />
      <RootNavigator />
    </SafeAreaProvider>
  );
}
