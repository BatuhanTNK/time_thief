import React, { createContext, useContext, useEffect } from 'react';
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { darkTheme, Theme } from './darkTheme';
import { lightTheme } from './lightTheme';
import { useSettingsStore } from '../store/useSettingsStore';

const ThemeContext = createContext<Theme>(darkTheme);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const theme = useSettingsStore((s) => s.theme);
  const activeTheme = theme === 'dark' ? darkTheme : lightTheme;

  const opacity = useSharedValue(1);
  const isFirstRender = React.useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    // Quickly fade out and then fade back in
    opacity.value = 0;
    opacity.value = withTiming(1, { duration: 300 });
  }, [theme]);

  const animatedStyle = useAnimatedStyle(() => ({
    flex: 1,
    opacity: opacity.value,
  }));

  return (
    <ThemeContext.Provider value={activeTheme}>
      <Animated.View style={animatedStyle}>
        {children}
      </Animated.View>
    </ThemeContext.Provider>
  );
};

export const useTheme = (): Theme => useContext(ThemeContext);

