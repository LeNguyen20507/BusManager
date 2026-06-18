/**
 * RootNavigator — bottom tabs for the whole app.
 *
 * Tabs: Driver | Route | Attendance | Verification | Dashboard | Logs.
 * The Verification tab nests a stack (the guided end-trip flow), so its own tab
 * header is hidden. The selected tab uses the cyan accent — one of its few
 * allowed uses in the restrained palette.
 */
import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';

import { colors } from '@/constants/colors';
import {
  AttendanceScreen,
  AuditLogScreen,
  DashboardScreen,
  DriverHomeScreen,
  RouteSimulationScreen,
} from '@/screens';
import { navContainerTheme } from './navTheme';
import { VerificationStack } from './VerificationStack';
import type { RootTabParamList } from './types';

const Tab = createBottomTabNavigator<RootTabParamList>();

type IconName = keyof typeof Ionicons.glyphMap;

const TAB_ICONS: Record<keyof RootTabParamList, { active: IconName; inactive: IconName }> = {
  Driver: { active: 'person-circle', inactive: 'person-circle-outline' },
  Route: { active: 'map', inactive: 'map-outline' },
  Attendance: { active: 'people', inactive: 'people-outline' },
  Verification: { active: 'shield-checkmark', inactive: 'shield-checkmark-outline' },
  Dashboard: { active: 'grid', inactive: 'grid-outline' },
  Logs: { active: 'document-text', inactive: 'document-text-outline' },
};

export function RootNavigator() {
  return (
    <NavigationContainer theme={navContainerTheme}>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerStyle: { backgroundColor: colors.headerBackground },
          headerTintColor: colors.headerText,
          headerTitleStyle: { fontWeight: '700' },
          headerShadowVisible: false,
          tabBarActiveTintColor: colors.accent,
          tabBarInactiveTintColor: colors.textMuted,
          tabBarStyle: {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
            paddingTop: 4,
          },
          tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
          tabBarIcon: ({ focused, color, size }) => {
            const icons = TAB_ICONS[route.name];
            return (
              <Ionicons
                name={focused ? icons.active : icons.inactive}
                size={size}
                color={color}
              />
            );
          },
        })}
      >
        <Tab.Screen
          name="Driver"
          component={DriverHomeScreen}
          options={{ title: 'Driver Home', tabBarLabel: 'Driver' }}
        />
        <Tab.Screen
          name="Route"
          component={RouteSimulationScreen}
          options={{ title: 'Route Simulation', tabBarLabel: 'Route' }}
        />
        <Tab.Screen
          name="Attendance"
          component={AttendanceScreen}
          options={{ title: 'Attendance' }}
        />
        <Tab.Screen
          name="Verification"
          component={VerificationStack}
          options={{ headerShown: false, tabBarLabel: 'Verify' }}
        />
        <Tab.Screen
          name="Dashboard"
          component={DashboardScreen}
          options={{ title: 'Dashboard' }}
        />
        <Tab.Screen
          name="Logs"
          component={AuditLogScreen}
          options={{ title: 'Audit Log', tabBarLabel: 'Logs' }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
