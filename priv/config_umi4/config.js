// https://umijs.org/config/
import { defineConfig } from '@umijs/max';
import { join } from 'path';
import defaultSettings from './defaultSettings';
//import proxy from './proxy';
import routes from './routes';

const { REACT_APP_ENV } = process.env;

export default defineConfig({
  hash: true,
  dva: {
  },

  // targets: {
  //   ie: 11,
  // },
  routes,
  theme: {
    'root-entry-name': 'variable',
  },
  ignoreMomentLocale: true,
//  proxy: proxy[REACT_APP_ENV || 'dev'],
  fastRefresh: true,
  model: {},
  initialState: {},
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
     'transform-remove-console',
  ],

});
