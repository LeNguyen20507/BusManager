/**
 * Navigation param lists and shared screen-prop types.
 *
 * Structure:
 *   Bottom tabs: Driver | Route | Attendance | Verification | Dashboard | Logs
 *   The Verification tab nests a stack (checklist -> rear / attendance / camera /
 *   alerts) so the end-trip flow reads as a guided sequence.
 */
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type {
  CompositeScreenProps,
  NavigatorScreenParams,
} from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type VerificationStackParamList = {
  EndTripVerification: undefined;
  RearVerification: undefined;
  AttendanceComparison: undefined;
  CameraScan: undefined;
  Alerts: undefined;
};

export type RootTabParamList = {
  Driver: undefined;
  Route: undefined;
  Attendance: undefined;
  Verification: NavigatorScreenParams<VerificationStackParamList> | undefined;
  Dashboard: undefined;
  Logs: undefined;
};

/** Props for a top-level tab screen. */
export type TabScreenProps<T extends keyof RootTabParamList> = BottomTabScreenProps<
  RootTabParamList,
  T
>;

/**
 * Props for a screen inside the Verification stack. Composite so these screens
 * can also switch tabs (e.g. jump to Dashboard after completing a trip).
 */
export type VerificationScreenProps<T extends keyof VerificationStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<VerificationStackParamList, T>,
    BottomTabScreenProps<RootTabParamList>
  >;
