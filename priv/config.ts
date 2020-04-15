// https://umijs.org/config/
import { defineConfig } from 'umi';
import defaultSettings from './defaultSettings';
import proxy from './proxy';

const { REACT_APP_ENV } = process.env;

export default defineConfig({
  hash: true,
  antd: {},
  dva: {
    hmr: true,
  },
  locale: {
    // default zh-CN
    default: 'en-EN',
    // default true, when it is true, will use `navigator.language` overwrite default
    antd: true,
    baseNavigator: true,
  },
  dynamicImport: {
    loading: '@/components/PageLoading/index',
  },
  targets: {
    ie: 11,
  },
  // umi routes: https://umijs.org/docs/routing
  exportStatic: {},
  routes: [

    { path: '/', redirect: '/ext/brtlogin' },
    {
      path: '/ext',
      component: '../pages/ext/BRTRULayout',
      document: './src/pages/ext/document-brtru.ejs',
      routes: [
        {
          path: '/ext/brtlogin',
          component: './ext/brtlogin',
          document: './src/pages/ext/document-brtru.ejs',
        },
      ],
    },
    { path: '/dashboard', redirect: '/int/brt/general_info' },
    {
      path: '/int',
      component: '@/pages/brt-portal/layouts/BasicLayout',
      Routes: ['@/pages/brt-portal/layouts/Authorized'],
      authority: ['admin', 'user', 'reseller'],
      routes: [
        {
          path: '/int/brt',
          name: 'accounts',
          icon: 'unordered-list',
          authority: ['354c50fb268bf2da40e317dee90f7de3', 'acff8fd6047d4c81dfeb0d4719342484'],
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
          authority: ['354c50fb268bf2da40e317dee90f7de3', 'acff8fd6047d4c81dfeb0d4719342484'],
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
          authority: ['354c50fb268bf2da40e317dee90f7de3', 'acff8fd6047d4c81dfeb0d4719342484'],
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
      component: './brt-portal/404',
    },

  ],
  // Theme for antd: https://ant.design/docs/react/customize-theme-cn
  theme: {
    // ...darkTheme,
    'primary-color': defaultSettings.primaryColor,
  },
  ignoreMomentLocale: true,
  proxy: proxy[REACT_APP_ENV || 'dev'],
  manifest: {
    basePath: '/',
  },
});
