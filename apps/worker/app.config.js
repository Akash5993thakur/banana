module.exports = {
  expo: {
    name: 'banana Worker',
    slug: 'banana-worker',
    owner: 'banana-app',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/icon.png',
    userInterfaceStyle: 'light',
    ios: {
      supportsTablet: true,
    },
    android: {
      package: 'com.banana.worker',
      // Locally, the file downloaded from Firebase console works directly.
      // In EAS Build's cloud environment, GOOGLE_SERVICES_JSON is populated
      // from the file-type secret set via `eas env:set` (the file itself is
      // gitignored, so EAS Build's git-tracked-files-only upload can't see it).
      googleServicesFile: process.env.GOOGLE_SERVICES_JSON ?? './google-services.json',
      adaptiveIcon: {
        backgroundColor: '#E6F4FE',
        foregroundImage: './assets/android-icon-foreground.png',
        backgroundImage: './assets/android-icon-background.png',
        monochromeImage: './assets/android-icon-monochrome.png',
      },
      predictiveBackGestureEnabled: false,
    },
    web: {
      favicon: './assets/favicon.png',
    },
    plugins: ['expo-font', '@react-native-firebase/app', '@react-native-firebase/auth', 'expo-build-properties'],
    extra: {
      eas: {
        projectId: '520dd9ab-02e2-4b41-b221-6c9284f74740',
      },
    },
  },
};
