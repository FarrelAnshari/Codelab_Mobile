const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === 'react-native-web/dist/exports/AssetRegistry') {
    return context.resolveRequest(context, 'react-native-web/dist/modules/AssetRegistry', platform);
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
