// https://umijs.org/config/
import { defineConfig } from '@umijs/max';
import defaultSettings from './default-settings';
import urlsSettings from './urls-settings';
//import proxy from './proxy';
import routes from './routes';

const { REACT_APP_ENV = '' } = process.env;

let defaultSettings_add = {};

if (REACT_APP_ENV === '') {
  defaultSettings_add = { REACT_APP_ENV: REACT_APP_ENV, ...defaultSettings, ...urlsSettings };
} else {
  const envMap = {
    '133': './urls133-settings.js',
    '134': './urls134-settings.js',
    brtdev: './urlsbrtdev-settings.js',
    vlad: './urlsvlad-settings.js',
    iam: './urlsiam-settings.js',
  };

  const mapped = envMap[REACT_APP_ENV];
  if (mapped) {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const urlsRAESettings = require(mapped);
    defaultSettings_add = {
      REACT_APP_ENV: REACT_APP_ENV,
      ...defaultSettings,
      ...urlsRAESettings.default,
    };
  } else {
    defaultSettings_add = { REACT_APP_ENV: REACT_APP_ENV, ...defaultSettings, ...urlsSettings };
  }
}

export default defineConfig({
  /**
   * @doc https://umijs.org/docs/api/config#hash
   */
  hash: true,

  dva: {
    // hmr: true,
  },
  define: {
    REACT_APP_ENV: REACT_APP_ENV || false,
  },
  /**
   * @doc https://umijs.org/docs/guides/routes
   */
  // umi routes: https://umijs.org/docs/routing
  routes,
  /**
   * @doc https://umijs.org/docs/max/antd#antd
   */

  /// https://umijs.org/docs/max/antd#configprovider
  // https://procomponents.ant.design/components/layout
  // https://ant.design/docs/react/customize-theme-cn
  // node_modules/@ant-design/pro-provider/es/typing/layoutToken.d.ts
  antd: {
    theme: {
      token: {
        colorPrimary: defaultSettings.primaryColor,
        borderRadius: 0,
        sider: {
          colorBgMenuItemHover: '#bf6b0b',
          colorTextMenuSelected: '#cf17bc',
          colorPrimary: '#0b7abf',
        },
        components: {
          Header: {
            colorPrimary: '#bf6b0b',
          },
          Footer: {
            colorPrimary: '#cf17bc',
          },
          Drawer: {
            colorPrimary: '#0b7abf',
          },
        },
      },
    },
  },
  /**
   * @doc antd的主题设置 https://ant.design/docs/react/customize-theme-cn
   * @doc umi 的theme 配置 https://umijs.org/docs/api/config#theme
   */
  theme: {
    // 如果不想要 configProvide 动态设置主题需要把这个设置为 default
    // 只有设置为 variable， 才能使用 configProvide 动态设置主色调
    'root-entry-name': 'variable',

    'primary-color': defaultSettings.primaryColor,
    'secondary-color': defaultSettings.secondaryColor,
    'layout-header-background': defaultSettings.layoutHeaderBackground,
    'menu-dark-inline-submenu-bg': defaultSettings.menuDarkInlineSubmenuBg,
  },
  /**
   * @doc https://umijs.org/docs/api/config#ignoremomentlocale
   */
  ignoreMomentLocale: true,
  /**
   * @doc 代理介绍 https://umijs.org/docs/guides/proxy
   * @doc 代理配置 https://umijs.org/docs/api/config#proxy
   */
  //  proxy: proxy[REACT_APP_ENV as keyof typeof proxy],
  /**
   * @name 快速热更新配置
   * @description 一个不错的热更新组件，更新时可以保留 state
   */
  fastRefresh: true,
  /**
   * @@doc https://umijs.org/docs/max/data-flow
   */
  model: {},
  /**
   * @doc https://umijs.org/docs/max/data-flow#%E5%85%A8%E5%B1%80%E5%88%9D%E5%A7%8B%E7%8A%B6%E6%80%81
   */
  initialState: {},
  /**
   * @name layout 插件
   * @doc https://umijs.org/docs/max/layout-menu
   */
  title: 'BR Terminal',
  layout: {
    locale: true,
    ...defaultSettings_add,
  },
  /**
   * @doc https://umijs.org/docs/max/moment2dayjs
   */
  //  moment2dayjs: {
  //    preset: 'antd',
  //    plugins: ['duration'],
  //  },
  /**
   * @doc https://umijs.org/docs/max/i18n
   */
  locale: {
    // default zh-CN
    default: 'ru-RU',
    antd: true,
    // default true, when it is true, will use `navigator.language` overwrite default
    baseNavigator: true,
  },

  /**
   * @doc https://umijs.org/docs/max/request
   */
  request: {},
  /**
   * @doc https://umijs.org/docs/max/access
   */
  access: {},
  headScripts: [
    // 解决首次加载时白屏的问题
    { src: '/scripts/loading.js', async: true },
  ],
  //================ pro 插件配置 =================
  presets: ['umi-presets-pro'],
  mfsu: {
    strategy: 'normal',
  },
  requestRecord: {},
  exportStatic: {},
  extraBabelPlugins: [
    [
      'module-resolver',
      {
        root: ['.'],
        alias: {
          //   "@/*": "./src/*",
          //'onnet-portal': './src/pages/onnet-portal',
          'brt-portal': './src/pages/brt-portal',
        },
      },
    ],
    // ['transform-remove-console', { exclude: ['error'] }],
    //  ['transform-remove-console', { exclude: ['error', 'info', ], }],
    //  ['transform-remove-console', false],
  ],
});
