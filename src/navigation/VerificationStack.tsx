/**
 * Verification stack — the guided end-of-trip flow.
 *
 * Root is the checklist (EndTripVerification); each step pushes a detail screen.
 * Headers use the shared navy styling so the flow reads as one sequence.
 */
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import {
  AlertScreen,
  AttendanceComparisonScreen,
  CameraScanScreen,
  EndTripVerificationScreen,
  RearVerificationScreen,
} from '@/screens';
import { navHeaderOptions } from './navTheme';
import type { VerificationStackParamList } from './types';

const Stack = createNativeStackNavigator<VerificationStackParamList>();

export function VerificationStack() {
  return (
    <Stack.Navigator screenOptions={navHeaderOptions}>
      <Stack.Screen
        name="EndTripVerification"
        component={EndTripVerificationScreen}
        options={{ title: 'End Trip Verification' }}
      />
      <Stack.Screen
        name="RearVerification"
        component={RearVerificationScreen}
        options={{ title: 'Rear Verification' }}
      />
      <Stack.Screen
        name="AttendanceComparison"
        component={AttendanceComparisonScreen}
        options={{ title: 'Attendance Comparison' }}
      />
      <Stack.Screen
        name="CameraScan"
        component={CameraScanScreen}
        options={{ title: 'Front Camera Verification' }}
      />
      <Stack.Screen name="Alerts" component={AlertScreen} options={{ title: 'Alerts' }} />
    </Stack.Navigator>
  );
}
