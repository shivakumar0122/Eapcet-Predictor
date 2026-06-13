const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Add xlsx extension support for bundled XLSX files
config.resolver.assetExts = [
  ...config.resolver.assetExts,
  'xlsx',
  'xls',
];

module.exports = config;
