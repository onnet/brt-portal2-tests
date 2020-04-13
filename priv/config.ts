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

    { path: '/', redirect: '/login' },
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
      document: './src/pages/onnet-portal/document.ejs',
      authority: ['admin', 'user', 'reseller'],
      routes: [
        {
          name: 'dashboard',
          path: '/int/dashboard',
          component: './onnet-portal/core/pages/dashboard',
          document: './src/pages/onnet-portal/document.ejs',
          icon: 'dashboard',
        },
        { path: '/int/zone', component: './onnet-portal/core/pages/dashboard/zone_info' },
        {
          name: 'reseller_portal',
          path: '/int/reseller_portal',
          icon: 'account-book',
          authority: ['superduper_admin', 'reseller', '!354c50fb268bf2da40e317dee90f7de3', '!acff8fd6047d4c81dfeb0d4719342484'],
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
          authority: ['telephony','!acff8fd6047d4c81dfeb0d4719342484','!354c50fb268bf2da40e317dee90f7de3'],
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
      component: './onnet-portal/404',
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
