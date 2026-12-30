import appConfig from '@/config/template_ext.json';

export function getAepAPIHost() {
  return (appConfig.cloudServceInfo && appConfig.cloudServceInfo.aepInfo) || 'https://aep-app.gizwits.com';
}

export function getOpenAPIHost() {
  return `https://${(appConfig.cloudServceInfo && appConfig.cloudServceInfo.openAPIInfo) || 'api.gizwits.com'}`;
}