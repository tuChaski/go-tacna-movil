module.exports = ({ config }) => {
  // El plugin incorpora la clave restringida de Android al manifiesto del APK.
  const mapsKey = process.env.EXPO_PUBLIC_MAPS_API_KEY || process.env.MAPS_API_KEY;
  return {
    ...config,
    plugins: [
      ...(config.plugins || []),
      "expo-status-bar",
      // Room y WorkManager crean estas clases por reflexión durante el arranque.
      ["expo-build-properties", { android: { extraProguardRules: "-keep class * extends androidx.room.RoomDatabase { <init>(); }\n-keep class * extends androidx.work.InputMerger { <init>(); }" } }],
      ["react-native-maps", { androidGoogleMapsApiKey: mapsKey }],
    ],
  };
};
