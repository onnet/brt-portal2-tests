export default [
  { path: '/', redirect: '/ext/main' },
  {
    path: '/ext',
    layout: false,
    component: '../pages/ext/layouts/brtru-layout',
    routes: [
      {
        path: '/ext/login-key',
        component: './ext/login-key',
      },
      {
        path: '/ext/login-key-callback',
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
        path: '/ext/general-plan',
        component: './ext/general-plan',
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
        path: '/ext/logistic-with-description',
        component: './ext/components/logistic-with-description',
      },
    ],
  },

  { path: '/dashboard', redirect: '/int/brt/general-info' },

  {
    path: '/int/super-portal',
    name: 'super_portal',
    icon: 'UnorderedListOutlined',
    authority: ['superduper_admin'],
    routes: [
      {
        path: '/int/super-portal/accounts',
        name: 'accounts',
        component: './brt-portal/super_admin/portal',
      },
      {
        path: '/int/super-portal/settings',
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
        path: '/int/brt/general-info',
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
        path: '/int/brt/services-provided',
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
            path: '/int/brt/cnts/at-terminal',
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
            path: '/int/brt/cargoes/at-terminal',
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
        path: '/int/brt/cw-goods',
        authority: ['brt_child_selected'],
        routes: [
          {
            name: 'at_cw',
            path: '/int/brt/cw-goods/lot-list',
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
            path: '/int/brt/applications/transport-services',
            component: './brt-portal/brt/applications/transport-services',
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
            path: '/int/brt/applications/customs-warehouse-test',
            component: './brt-portal/brt/applications/customs-warehouse-test',
            authority: ['show_syncronisation'],
          }, */
          {
            name: 'dogovors',
            icon: 'container',
            path: '/int/brt/applications/new-applications',
            component: './brt-portal/reseller/dbsync/new-applications',
            authority: ['reseller', '!superduper_admin', '!brt_child_selected'],
          },
        ],
      },
      {
        path: '/int/brt/cw-ts',
        name: 'cw_ts',
        icon: 'UserSwitchOutlined',
        authority: ['show_syncronisation'],
        routes: [
          {
            name: 'cw_placement',
            path: '/int/brt/cw-ts/cw-placement',
            component: './brt-portal/brt/cw_ts/cw_placement',
          },
          {
            name: 'cw_removal',
            path: '/int/brt/cw-ts/cw-removal',
            component: './brt-portal/brt/cw_ts/cw_removal',
          },
          {
            name: 'cw_issue',
            path: '/int/brt/cw-ts/cw-issue',
            component: './brt-portal/brt/cw_ts/cw_issue',
          },
          {
            name: 'cw_marking',
            path: '/int/brt/cw-ts/cw-marking',
            component: './brt-portal/brt/cw_ts/cw_marking',
          },
          {
            name: 'cw_inspection_survey',
            path: '/int/brt/cw-ts/cw-inspection-survey',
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
        path: '/int/brt/messages-lookup',
        component: './brt-portal/brt/messages/lookup',
      },
      {
        path: '/int/brt/messages-lookup/:messageId',
        component: './brt-portal/brt/messages/lookup',
      },
    ],
  },
  /*  {
    name: 'containers_lookup',
    icon: 'search',
    path: '/int/containers-lookup',
    component: './brt-portal/brt/containers/containers_lookup',
    authority: ['reseller', '!superduper_admin'],
  }, */
  {
    name: 'lookup',
    icon: 'search',
    path: '/int/lookup',
    component: './brt-portal/brt/applications/entities-lookup',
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
        path: '/int/svh/export-permit',
        name: 'export_permit_2',
        component: './brt-portal/reseller/dbsync/export-permit',
      },
      {
        path: '/int/svh/railway-feed',
        name: 'railway_feed',
        component: './brt-portal/reseller/dbsync/railway-feed',
      },
      {
        path: '/int/svh/customs-storage',
        name: 'customs_storage',
        component: './brt-portal/reseller/dbsync/customs-storage',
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
        component: './brt-portal/reseller/dbsync/portal-mdm',
      },
      {
        path: '/int/dbsync/tos',
        name: 'tos_mdm',
        component: './brt-portal/reseller/dbsync/tos-mdm',
      },
      {
        path: '/int/dbsync/containers',
        name: 'containers',
        component: './brt-portal/reseller/dbsync/containers-sync',
      },
      {
        path: '/int/dbsync/cargoes',
        name: 'cargoes',
        component: './brt-portal/reseller/dbsync/cargoes-sync',
      },
      {
        path: '/int/dbsync/late-rebuilds',
        name: 'late_rebuilds',
        component: './brt-portal/reseller/dbsync/late-rebuilds',
      },
      {
        path: '/int/dbsync/nataly-dreams',
        name: 'nataly_dreams',
        component: './brt-portal/brt/nataly_dreams',
      },
      {
        path: '/int/dbsync/corrections',
        name: 'corrections',
        component: './brt-portal/brt/corrections',
      },
      {
        path: '/int/dbsync/smtp-logs',
        name: 'smtp_logs',
        component: './brt-portal/reseller/dbsync/smtp-logs',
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
        path: '/int/isugdp/calculation-control-card',
        name: 'calculation-control',
        component: './brt-portal/isugdp/calculationControlCard',
      },
      {
        path: '/int/isugdp/delivery-remove-statement',
        name: 'delivery-remove-statement',
        component: './brt-portal/isugdp/deliveryRemoveStatement',
      },
    ],
  },
  {
    path: '/int/railway-feed',
    name: 'railway_feed',
    component: './brt-portal/reseller/dbsync/railway-feed',
    authority: ['customs_account'],
  },
  {
    path: '/int/customs-storage',
    name: 'svh',
    component: './brt-portal/reseller/dbsync/customs-storage',
    authority: ['customs_account'],
  },
  {
    path: '/int/export-permit',
    name: 'export_permit',
    component: './brt-portal/reseller/dbsync/export-permit',
    authority: ['customs_account'],
  },
  {
    name: 'general_info',
    icon: 'user',
    path: '/int/general-info',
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
        path: '/int/fins/services-provided',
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
        path: '/int/cnts/at-terminal',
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
    path: '/int/tos-www',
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
