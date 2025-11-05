export default [
  { path: '/', redirect: '/ext/main' },
  {
    path: '/ext',
    layout: false,
    component: '../pages/ext/layouts/brtru-layout',
    routes: [
      {
        path: '/ext/login_key',
        component: './ext/login-key',
      },
      {
        path: '/ext/login_key_callback',
        component: './ext/login-key/login-key-callback',
      },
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
        path: '/ext/general_plan',
        component: './ext/general_plan',
      },
      {
        path: '/ext/request/:requestType',
        component: './ext/request',
      },
      {
        path: '/ext/request',
        component: './ext/request',
      },
      {
        path: '/ext/anticorr',
        component: './ext/anticorr',
      },
      {
        path: '/ext/logistic_with_description',
        component: './ext/components/logistic-with-description',
      },
    ],
  },

  { path: '/dashboard', redirect: '/int/brt/general_info' },

  {
    path: '/int/super_portal',
    name: 'super_portal',
    icon: 'UnorderedListOutlined',
    authority: ['superduper_admin'],
    routes: [
      {
        path: '/int/super_portal/accounts',
        name: 'accounts',
        component: './brt-portal/super_admin/portal',
      },
      {
        path: '/int/super_portal/settings',
        name: 'settings',
        component: './brt-portal/super_admin/settings',
      },
    ],
  },

  {
    path: '/int/brt',
    name: 'accounts',
    icon: 'UserSwitchOutlined',
    authority: ['reseller', '!superduper_admin'],
    //     authority: ['354c50fb268bf2da40e317dee90f7de3', 'acff8fd6047d4c81dfeb0d4719342484'],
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
        name: 'cargoes',
        path: '/int/brt/cargoes',
        authority: ['brt_child_selected'],
        routes: [
          {
            name: 'at_terminal',
            path: '/int/brt/cargoes/at_terminal',
            component: './brt-portal/brt/cargoes',
          },
          {
            name: 'sent',
            path: '/int/brt/cargoes/sent',
            component: './brt-portal/brt/cargoes/cargoes_sent',
          },
        ],
      },

      {
        name: 'cw_goods',
        path: '/int/brt/cw_goods',
        authority: ['brt_child_selected'],
        routes: [
          {
            name: 'at_cw',
            path: '/int/brt/cw_goods/lot_list',
            component: './brt-portal/brt/cw_ts/cw_lot_list',
          },
        ],
      },

      {
        path: '/int/brt/applications',
        name: 'applications',
        icon: 'UserSwitchOutlined',
        authority: ['reseller', '!superduper_admin'],
        //     authority: ['354c50fb268bf2da40e317dee90f7de3', 'acff8fd6047d4c81dfeb0d4719342484'],
        routes: [
          {
            name: 'autovizit',
            path: '/int/brt/applications/autovizit',
            component: './brt-portal/brt/applications/autovizit',
          },
          {
            name: 'transport_services',
            path: '/int/brt/applications/transport_services',
            component: './brt-portal/brt/applications/transport_services',
          },
          /*
          {
            name: 'customs_warehouse',
            path: '/int/brt/applications/customs_warehouse',
            component: './brt-portal/brt/applications/customs_warehouse',
          },
	  */
          /*          {
            name: 'customs_warehouse_test',
            path: '/int/brt/applications/customs_warehouse_test',
            component: './brt-portal/brt/applications/customs_warehouse_test',
            authority: ['show_syncronisation'],
          }, */
          {
            name: 'dogovors',
            icon: 'container',
            path: '/int/brt/applications/new_applications',
            component: './brt-portal/reseller/dbsync/new_applications',
            authority: ['reseller', '!superduper_admin', '!brt_child_selected'],
          },
        ],
      },
      {
        path: '/int/brt/cw_ts',
        name: 'cw_ts',
        icon: 'UserSwitchOutlined',
        authority: ['show_syncronisation'],
        routes: [
          {
            name: 'cw_placement',
            path: '/int/brt/cw_ts/cw_placement',
            component: './brt-portal/brt/cw_ts/cw_placement',
          },
          {
            name: 'cw_removal',
            path: '/int/brt/cw_ts/cw_removal',
            component: './brt-portal/brt/cw_ts/cw_removal',
          },
          {
            name: 'cw_issue',
            path: '/int/brt/cw_ts/cw_issue',
            component: './brt-portal/brt/cw_ts/cw_issue',
          },
          {
            name: 'cw_marking',
            path: '/int/brt/cw_ts/cw_marking',
            component: './brt-portal/brt/cw_ts/cw_marking',
          },
          {
            name: 'cw_inspection_survey',
            path: '/int/brt/cw_ts/cw_inspection_survey',
            component: './brt-portal/brt/cw_ts/cw_inspection_survey',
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
      {
        path: '/int/brt/messages/:messageId',
        component: './brt-portal/brt/messages',
      },
      {
        path: '/int/brt/messages_lookup',
        component: './brt-portal/brt/messages/lookup',
      },
      {
        path: '/int/brt/messages_lookup/:messageId',
        component: './brt-portal/brt/messages/lookup',
      },
    ],
  },
  /*  {
    name: 'containers_lookup',
    icon: 'search',
    path: '/int/containers_lookup',
    component: './brt-portal/brt/containers/containers_lookup',
    authority: ['reseller', '!superduper_admin'],
  }, */
  {
    name: 'lookup',
    icon: 'search',
    path: '/int/lookup',
    component: './brt-portal/brt/applications/entities_lookup',
    authority: ['reseller', '!superduper_admin'],
  },
  {
    name: 'kpi',
    icon: 'dashboard',
    path: '/int/kpi',
    component: './brt-portal/reseller/dbsync/kpi',
    authority: ['reseller', '!superduper_admin'],
  },
  {
    path: '/int/svh',
    name: 'svh',
    icon: 'SafetyOutlined',
    authority: ['show_svh'],
    routes: [
      {
        path: '/int/svh/export_permit',
        name: 'export_permit_2',
        component: './brt-portal/reseller/dbsync/export_permit',
      },
      {
        path: '/int/svh/railway_feed',
        name: 'railway_feed',
        component: './brt-portal/reseller/dbsync/railway_feed',
      },
      {
        path: '/int/svh/customs_storage',
        name: 'customs_storage',
        component: './brt-portal/reseller/dbsync/customs_storage',
      },
    ],
  },
  {
    path: '/int/dbsync',
    name: 'dbsync',
    icon: 'sync',
    authority: ['show_syncronisation'],
    routes: [
      {
        path: '/int/dbsync/portal',
        name: 'portal_mdm',
        component: './brt-portal/reseller/dbsync/portal_mdm',
      },
      {
        path: '/int/dbsync/tos',
        name: 'tos_mdm',
        component: './brt-portal/reseller/dbsync/tos_mdm',
      },
      {
        path: '/int/dbsync/containers',
        name: 'containers',
        component: './brt-portal/reseller/dbsync/containers_sync',
      },
      {
        path: '/int/dbsync/cargoes',
        name: 'cargoes',
        component: './brt-portal/reseller/dbsync/cargoes_sync',
      },
      {
        path: '/int/dbsync/laterebuilds',
        name: 'late_rebuilds',
        component: './brt-portal/reseller/dbsync/late_rebuilds',
      },
      {
        path: '/int/dbsync/nataly_dreams',
        name: 'nataly_dreams',
        component: './brt-portal/brt/nataly_dreams',
      },
      {
        path: '/int/dbsync/corrections',
        name: 'corrections',
        component: './brt-portal/brt/corrections',
      },
      {
        path: '/int/dbsync/smtp_logs',
        name: 'smtp_logs',
        component: './brt-portal/reseller/dbsync/smtp_logs',
      },
    ],
  },

  {
    path: '/int/isugdp',
    name: 'isugdp',
    icon: 'SafetyOutlined',
    authority: ['show_syncronisation'],
    routes: [
      {
        path: '/int/isugdp/catalogs',
        name: 'catalogs',
        component: './brt-portal/isugdp/catalogs',
      },
      {
        path: '/int/isugdp/invoices',
        name: 'invoice-calculation',
        component: './brt-portal/isugdp/invoices',
      },
      {
        path: '/int/isugdp/calculationControlCard',
        name: 'calculation-control',
        component: './brt-portal/isugdp/calculationControlCard',
      },
      {
        path: '/int/isugdp/deliveryRemoveStatement',
        name: 'delivery-remove-statement',
        component: './brt-portal/isugdp/deliveryRemoveStatement',
      },
    ],
  },

  {
    path: '/int/railway_feed',
    name: 'railway_feed',
    component: './brt-portal/reseller/dbsync/railway_feed',
    authority: ['customs_account'],
  },
  {
    path: '/int/customs_storage',
    name: 'svh',
    component: './brt-portal/reseller/dbsync/customs_storage',
    authority: ['customs_account'],
  },
  {
    path: '/int/export_permit',
    name: 'export_permit',
    component: './brt-portal/reseller/dbsync/export_permit',
    authority: ['customs_account'],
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
    icon: 'AccountBookOutlined',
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
  {
    path: '*',
    layout: false,
    component: './brt-portal/404',
  },
];
