import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type MainStackParamList = {
  Dashboard: { userName: string };
  CourseList: undefined;
  CourseDetail: { courseId: string };
  MyEnrollments: undefined;
  Profile: undefined;
};

export type RootStackParamList = AuthStackParamList & MainStackParamList;

export type LoginNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'Login'
>;
export type LoginRouteProp = RouteProp<RootStackParamList, 'Login'>;

export type RegisterNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'Register'
>;
export type RegisterRouteProp = RouteProp<RootStackParamList, 'Register'>;

export type DashboardNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'Dashboard'
>;
export type DashboardRouteProp = RouteProp<RootStackParamList, 'Dashboard'>;

export type CourseListNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'CourseList'
>;
export type CourseListRouteProp = RouteProp<RootStackParamList, 'CourseList'>;

export type CourseDetailNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'CourseDetail'
>;
export type CourseDetailRouteProp = RouteProp<
  RootStackParamList,
  'CourseDetail'
>;

export type MyEnrollmentsNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'MyEnrollments'
>;
export type MyEnrollmentsRouteProp = RouteProp<
  RootStackParamList,
  'MyEnrollments'
>;

export type ProfileNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'Profile'
>;
export type ProfileRouteProp = RouteProp<RootStackParamList, 'Profile'>;
