import type { CapacitorConfig } from '@capacitor/cli';

const isDev = process.env.NODE_ENV === 'development';

const config: CapacitorConfig = {
  appId: 'com.syntagmagames.mathbattle',
  appName: 'Math Battle: Multiplication',
  webDir: 'dist',
  ...(isDev
    ? {
        server: {
          url: 'https://fe5d5faf-76d2-410c-b5aa-8821a7d84c5a.lovableproject.com?forceHideBadge=true',
          cleartext: true,
        },
      }
    : {}),
};

export default config;
