// Default Expo Metro config.
// Expo's Metro config reads the `paths` in tsconfig.json (the `@/*` alias),
// so imports like `@/components` resolve at runtime as well as in TypeScript.
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

module.exports = config;
