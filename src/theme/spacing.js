import { Colors } from './colors';

export const Spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 48,
  screenH: 20,
  screenV: 24,
};

export const BorderRadius = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 24,
  pill: 50,
  circle: 999,
};

export const Layout = {
  topSectionHeight: 220,
  circleLg: 56,
  circleSm: 36,
  tabBarHeight: 64,
};

// Android uses elevation; iOS uses shadow*
export const Shadows = {
  card: {
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
  },
  subtle: {
    shadowColor: Colors.textDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
};
