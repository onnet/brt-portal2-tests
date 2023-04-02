import { defineConfig } from '@umijs/max';
import { join } from 'path';
import defaultSettings from './defaultSettings';
import routes from './routes';

const { REACT_APP_ENV } = process.env;

export default defineConfig({
  hash: true,
  dva: {
    hmr: true,
  },

  routes,
  theme: {
    'root-entry-name': 'default',
  },
  ignoreMomentLocale: true,
  fastRefresh: true,
  model: {},

  initialState: {},
  layout: {
    locale: true,
    ...defaultSettings,
  },
//  moment2dayjs: {
//    preset: 'antd',
//    plugins: ['duration'],
//  },
  locale: {
    // default zh-CN
    default: 'zh-CN',
    antd: true,
    // default true, when it is true, will use `navigator.language` overwrite default
    baseNavigator: true,
  },
  antd: {},
  request: {},
  access: {},
//  headScripts: [
//    { src: '/scripts/loading.js', async: true },
//  ],
  presets: ['umi-presets-pro'],
 extraBabelPlugins: [
    [
      'module-resolver',
      {
        root: ['.'],
        alias: {
          //   "@/*": "./src/*",
          'onnet-portal': './src/pages/onnet-portal',
        },
      },
    ],
   // 'transform-remove-console',
  ],

  mfsu: {
    strategy: 'normal',
  },
  requestRecord: {},
});
