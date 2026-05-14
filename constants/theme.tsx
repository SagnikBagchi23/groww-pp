import React, { createContext, useContext } from 'react';
import { useColorScheme } from 'react-native';
import { dark, light } from './tokens';

type Colors = { [K in keyof typeof dark]: string };
type Scheme = 'light' | 'dark';

const ThemeContext = createContext<{ colors: Colors; scheme: Scheme }>({
  colors: dark,
  scheme: 'dark',
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const sys = useColorScheme();
  const scheme: Scheme = sys === 'light' ? 'light' : 'dark';
  const colors = scheme === 'dark' ? dark : light;

  return (
    <ThemeContext.Provider value={{ colors, scheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
