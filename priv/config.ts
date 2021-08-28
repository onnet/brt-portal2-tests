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
    default: 'en-US',
    antd: true,
    baseNavigator: true,
  },
  dynamicImport: {
    loading: '@/components/PageLoading/index',
  },
  targets: {
    ie: 11,
  },
  extraBabelPlugins: ['transform-remove-console'],
  exportStatic: {},
  routes: [
    { path: '/', redirect: '/ext/main' },
    {
      path: '/ext',
      component: '../pages/ext/layouts/BRTRULayout',
      routes: [
        {
          path: '/ext/login',
          component: './ext/login',
        },
        {
          path: '/ext/main',
          component: './ext/main',
        },
        {
          path: '/ext/services',
          component: './ext/services',
        },
        {
          path: '/ext/info',
          component: './ext/info',
        },
        {
          path: '/ext/contacts',
          component: './ext/contacts',
        },
        {
          path: '/ext/request',
          component: './ext/request',
        },
      ],
    },
    { path: '/dashboard', redirect: '/int/brt/general_info' },
    {
      path: '/int',
      component: '@/pages/brt-portal/layouts/BasicLayout',
      Routes: ['@/pages/brt-portal/layouts/Authorized'],
      authority: ['admin', 'user', 'reseller', 'faceless_sub_sub'],
      routes: [
        {
          path: '/int/reseller_portal',
          name: 'reseller_portal',
          icon: 'unordered-list',
          authority: ['show_reseller_portal'],
          routes: [
            {
              path: '/int/reseller_portal/accounts',
              name: 'accounts',
              component: './onnet-portal/reseller/portal',
            },
            {
              path: '/int/reseller_portal/settings',
              name: 'settings',
              component: './onnet-portal/reseller/settings',
            },
            {
              path: '/int/reseller_portal/rates',
              name: 'rates',
              component: './brt-portal/reseller/rates',
            },
          ],
        },

        {
          path: '/int/brt',
          name: 'accounts',
          icon: 'usergroup-add',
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
              authority: ['brt_child_selected'],
              routes: [
                {
                  name: 'at_terminal',
                  path: '/int/brt/cnts/at_terminal',
                  component: './brt-portal/brt/containers',
                },
                {
                  name: 'arrived',
                  path: '/int/brt/cnts/arrived',
                  component: './brt-portal/brt/containers/arrived',
                },
                {
                  name: 'sent',
                  path: '/int/brt/cnts/sent',
                  component: './brt-portal/brt/containers/sent',
                },
              ],
            },
            {
              authority: ['reseller_messages'],
              name: 'messages',
              path: '/int/brt/messages',
              component: './brt-portal/brt/messages',
              //         icon: 'message',
            },
          ],
        },

        {
          name: 'general_info',
          icon: 'user',
          path: '/int/general_info',
          component: './brt-portal/brt/consumer_portal/account',
          authority: ['consumer'],
        },
        {
          name: 'accounting',
          icon: 'account-book',
          path: '/int/fins',
          authority: ['consumer'],
          routes: [
            {
              name: 'payments',
              path: '/int/fins/payments',
              component: './brt-portal/brt/consumer_portal/payments',
              authority: ['consumer'],
            },
            {
              name: 'services_provided',
              path: '/int/fins/services_provided',
              component: './brt-portal/brt/consumer_portal/services_provided',
              authority: ['consumer_services_provided'],
            },
            {
              name: 'reconciliation',
              path: '/int/fins/reconcile',
              component: './brt-portal/brt/consumer_portal/reconciliation',
              authority: ['consumer'],
            },
          ],
        },
        {
          name: 'containers',
          icon: 'appstore',
          path: '/int/cnts',
          authority: ['consumer_containers'],
          routes: [
            {
              name: 'at_terminal',
              path: '/int/cnts/at_terminal',
              component: './brt-portal/brt/consumer_portal/containers',
            },
            {
              name: 'sent',
              path: '/int/cnts/sent',
              component: './brt-portal/brt/consumer_portal/containers/sent',
            },
          ],
        },
        {
          authority: ['tos_www'],
          path: '/int/tos_www',
          component: './brt-portal/brt/consumer_portal/tos_www',
          name: 'TOS',
          icon: 'dashboard',
        },
        {
          authority: ['consumer_messages'],
          name: 'messages',
          path: '/int/messages',
          component: './brt-portal/brt/messages',
          icon: 'message',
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
  title: false,
  ignoreMomentLocale: true,
  proxy: proxy[REACT_APP_ENV || 'dev'],
  manifest: {
    basePath: '/',
  },
});
