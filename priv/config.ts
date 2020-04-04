import { IConfig, IPlugin } from 'umi-types';
import defaultSettings from './defaultSettings'; // https://umijs.org/config/

import slash from 'slash2';
import themePluginConfig from './themePluginConfig';
import proxy from './proxy';
import webpackPlugin from './plugin.config';

const { pwa } = defaultSettings;

// preview.pro.ant.design only do not use in your production ;
// preview.pro.ant.design 专用环境变量，请不要在你的项目中使用它。
const { ANT_DESIGN_PRO_ONLY_DO_NOT_USE_IN_YOUR_PRODUCTION, REACT_APP_ENV } = process.env;
const isAntDesignProPreview = ANT_DESIGN_PRO_ONLY_DO_NOT_USE_IN_YOUR_PRODUCTION === 'site';
const plugins: IPlugin[] = [
  ['umi-plugin-antd-icon-config', {}],
  [
    'umi-plugin-react',
    {
      antd: true,
      dva: {
        hmr: true,
      },
      locale: {
        // default false
        enable: true,
        // default zh-CN
        default: 'zh-CN',
        // default true, when it is true, will use `navigator.language` overwrite default
        baseNavigator: true,
      },
      dynamicImport: {
        loadingComponent: './components/PageLoading/index',
        webpackChunkName: true,
        level: 3,
      },
      pwa: pwa
        ? {
            workboxPluginMode: 'InjectManifest',
            workboxOptions: {
              importWorkboxFrom: 'local',
            },
          }
        : false,
      // default close dll, because issue https://github.com/ant-design/ant-design-pro/issues/4665
      // dll features https://webpack.js.org/plugins/dll-plugin/
      // dll: {
      //   include: ['dva', 'dva/router', 'dva/saga', 'dva/fetch'],
      //   exclude: ['@babel/runtime', 'netlify-lambda'],
      // },
    },
  ],
  [
    'umi-plugin-pro-block',
    {
      moveMock: false,
      moveService: false,
      modifyRequest: true,
      autoAddMenu: true,
    },
  ],
];

if (isAntDesignProPreview) {
  // 针对 preview.pro.ant.design 的 GA 统计代码
  plugins.push([
    'umi-plugin-ga',
    {
      code: 'UA-72788897-6',
    },
  ]);
  plugins.push(['umi-plugin-antd-theme', themePluginConfig]);
}

export default {
  plugins,
  hash: true,
  targets: {
    ie: 11,
  },
  // umi routes: https://umijs.org/zh/guide/router.html
  exportStatic: true,
  routes: [
    { path: '/', redirect: '/login' },

    //    { path: '/ext',
    //      component: '../pages/rast/RastLayout',
    //      document: './src/pages/rast/document-rast.ejs',
    //      routes: [
    //        { path: '/ext/main', component: './rast/Home/Page1', document: './src/pages/rast/document-rast.ejs' },
    //        { path: '/ext/roadmap', component: './rast/Home/Page2', document: './src/pages/rast/document-rast.ejs' },
    //        { path: '/ext/services', component: './rast/Home/Page3', document: './src/pages/rast/document-rast.ejs' },
    //        { path: '/ext/info', component: './rast/Home/Page4', document: './src/pages/rast/document-rast.ejs' },
    //        { path: '/ext/news', component: './rast/Home/Page5', document: './src/pages/rast/document-rast.ejs' },
    //        { path: '/ext/contacts', component: './rast/Home/Page6', document: './src/pages/rast/document-rast.ejs' },
    //        { path: '/ext/rlogin', component: './rast/Home/rlogin', document: './src/pages/rast/document-rast.ejs' },
    //      ]
    //    },

    {
      path: '/login',
      component: '../pages/onnet-portal/core/layouts/LoginLayout',
      routes: [{ path: '/login', name: 'login', component: './onnet-portal/core/pages/login' }],
    },
    { path: '/dashboard', redirect: '/int/dashboard' },
    {
      path: '/int',
      component: './onnet-portal/core/layouts/BasicLayout',
      Routes: ['src/pages/onnet-portal/core/layouts/Authorized'],
      authority: ['admin', 'user', 'reseller'],
      routes: [
        {
          name: 'dashboard',
          path: '/int/dashboard',
          component: './onnet-portal/core/pages/dashboard',
          icon: 'dashboard',
        },
        { path: '/int/zone', component: './onnet-portal/core/pages/dashboard/zone_info' },
        {
          name: 'reseller_portal',
          path: '/int/reseller_portal',
          icon: 'account-book',
          authority: ['superduper_admin', 'reseller', '!354c50fb268bf2da40e317dee90f7de3'],
          routes: [
            {
              name: 'accounts',
              path: '/int/reseller_portal/accounts',
              component: './onnet-portal/reseller/portal',
            },
            {
              name: 'settings',
              path: '/int/reseller_portal/settings',
              component: './onnet-portal/reseller/settings',
            },
            {
              name: 'monitor',
              path: '/int/reseller_portal/monitor', // icon: 'user',
              routes: [
                {
                  name: 'current_calls',
                  path: '/int/reseller_portal/monitor/calls',
                  component: './onnet-portal/reseller/monitor/current_calls',
                },
                {
                  name: 'amqp_messages',
                  path: '/int/reseller_portal/monitor/amqp',
                  component: './onnet-portal/reseller/monitor/amqp_messages',
                },
                {
                  name: 'current_sip_registrations',
                  path: '/int/reseller_portal/monitor/sip_registrations',
                  component: './onnet-portal/reseller/monitor/current_registrations',
                },
              ],
            },
          ],
        },
        {
          path: '/int/accounting',
          name: 'accounting',
          icon: 'money-collect',
          authority: ['lanbilling'],
          routes: [
            {
              name: 'payments',
              path: '/int/accounting/finance_details',
              component: './onnet-portal/lb/finance_details',
              authority: ['lanbilling'],
            },
            {
              name: 'documents',
              path: '/int/accounting/documents',
              component: './onnet-portal/lb/documents',
              authority: ['lanbilling'],
            },
            {
              name: 'statistics',
              path: '/int/accounting/statistics',
              component: './onnet-portal/lb/statistics',
            },
          ],
        },
        {
          path: '/int/telephony',
          name: 'telephony',
          icon: 'phone',
          authority: ['telephony'],
          routes: [
            {
              name: 'general_settings',
              path: '/int/telephony/admin-settings',
              component: './onnet-portal/telephony/pages/admin-settings',
              authority: ['superduper_admin', 'telephony'],
            },
            {
              name: 'users',
              path: '/int/telephony/users',
              component: './onnet-portal/telephony/pages/users',
              authority: ['superduper_admin', 'telephony'],
            },
            {
              name: 'devices',
              path: '/int/telephony/devices',
              component: './onnet-portal/telephony/pages/devices',
              authority: ['superduper_admin', 'telephony'],
            },
            {
              name: 'callflow-builder',
              path: '/int/telephony/callflow-builder',
              component: './onnet-portal/telephony/pages/callflow-builder',
              authority: ['superduper_admin', 'telephony'],
            },
          ],
        },

        {
          path: '/int/brt',
          name: 'accounts',
          icon: 'unordered-list',
          authority: ['354c50fb268bf2da40e317dee90f7de3'],
          routes: [
            {
              name: 'general_info',
              path: '/int/brt/general_info',
              component: './brt-portal/brt/accounts',
            },
            {
              name: 'payments',
              path: '/int/brt/payments',
              component: './brt-portal/brt/payments',
              authority: ['brt_child_selected'],
            },
            {
              name: 'services_provided',
              path: '/int/brt/services_provided',
              component: './brt-portal/brt/services_provided',
              authority: ['brt_child_selected'],
            },
            {
              name: 'reconciliation',
              path: '/int/brt/reconcile',
              component: './brt-portal/brt/reconciliation',
              authority: ['brt_child_selected'],
            },
            {
              name: 'containers',
              path: '/int/brt/cnts',
              component: './brt-portal/brt/containers',
              authority: ['brt_child_selected'],
            },
          ],
        },
        {
          path: '/int/isugdp',
          name: 'isugdp',
          icon: 'unordered-list',
          //authority: ['superduper_admin', 'reseller'],
          //authority: ['superduper_admin'],
          authority: ['354c50fb268bf2da40e317dee90f7de3'],
          routes: [
            {
              name: 'catalogs',
              path: '/int/isugdp/catalogs',
              component: './brt-portal/isugdp/catalogs',
            },
            {
              name: 'delivery-remove-statement',
              path: '/int/isugdp/del-rem-stmt',
              component: './brt-portal/isugdp/deliveryRemoveStatement',
            },
            {
              name: 'calculation-control',
              path: '/int/isugdp/calc-control',
              component: './brt-portal/isugdp/calculationControlCard',
            },
            {
              name: 'invoice-calculation',
              path: '/int/isugdp/invoice-calc',
              component: './brt-portal/isugdp/catalogs',
            },
            {
              name: 'cumulative-list',
              path: '/int/isugdp/cumulative-list',
              component: './brt-portal/isugdp/catalogs',
            },
          ],
        },
        {
          path: '/int/deltrans',
          name: 'deltrans',
          icon: 'unordered-list',
          //authority: ['superduper_admin', 'reseller'],
          //authority: ['superduper_admin'],
          authority: ['354c50fb268bf2da40e317dee90f7de3'],
          routes: [
            {
              name: 'orderlist',
              path: '/int/deltrans/orderlist',
              component: './brt-portal/deltrans/dtsOrdersList',
            },
          ],
        },
      ],
    },
    {
      component: './onnet-portal/404',
    },
  ],
  // Theme for antd: https://ant.design/docs/react/customize-theme-cn
  theme: {
    // ...darkTheme,
    'primary-color': defaultSettings.primaryColor,
  },
  define: {
    REACT_APP_ENV: REACT_APP_ENV || false,
    ANT_DESIGN_PRO_ONLY_DO_NOT_USE_IN_YOUR_PRODUCTION:
      ANT_DESIGN_PRO_ONLY_DO_NOT_USE_IN_YOUR_PRODUCTION || '', // preview.pro.ant.design only do not use in your production ; preview.pro.ant.design 专用环境变量，请不要在你的项目中使用它。
  },
  ignoreMomentLocale: true,
  lessLoaderOptions: {
    javascriptEnabled: true,
  },
  disableRedirectHoist: true,
  cssLoaderOptions: {
    modules: true,
    getLocalIdent: (
      context: {
        resourcePath: string;
      },
      _: string,
      localName: string,
    ) => {
      if (
        context.resourcePath.includes('node_modules') ||
        context.resourcePath.includes('ant.design.pro.less') ||
        context.resourcePath.includes('global.less')
      ) {
        return localName;
      }
      const match = context.resourcePath.match(/src(.*)/);
      if (match && match[1]) {
        const antdProPath = match[1].replace('.less', '');
        const arr = slash(antdProPath)
          .split('/')
          .map((a: string) => a.replace(/([A-Z])/g, '-$1'))
          .map((a: string) => a.toLowerCase());
        return `antd-pro${arr.join('-')}-${localName}`.replace(/--/g, '-');
      }
      return localName;
    },
  },
  manifest: {
    basePath: '/',
  },
  proxy: proxy[REACT_APP_ENV || 'dev'],
  chainWebpack: webpackPlugin,
} as IConfig;
