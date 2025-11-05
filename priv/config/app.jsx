import MenuSelectLang from '@/pages/brt-portal/components/menu-select-lang';
import EditUserDrawer from '@/pages/brt-portal/components/users-list/edit-user-drawer';
import { errorConfig } from '@/pages/brt-portal/priv/config/request-error-config';
import { LinkOutlined, LogoutOutlined, UserOutlined } from '@ant-design/icons';
import { history, useIntl } from '@umijs/max';
import { App, Popconfirm } from 'antd';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useMediaQuery } from 'react-responsive';
import { FormattedMessage } from 'umi';
import defaultSettings from './default-settings';
import urlsSettings from './urls-settings';
//const isDev = process.env.NODE_ENV === 'development';
const loginPath = '/login';
//const onnetLoginPath = '/onnetlogin';

import logo_collapsed from '@/pages/brt-portal/assets/logo_collapsed.png';
import logo from '@/pages/brt-portal/assets/logo_w2.png';

import ResellerChildFlush from '@/pages/brt-portal/reseller/components/reseller-child-flush';
import ResellerChildSearch from '@/pages/brt-portal/reseller/components/reseller-child-search';
import ResellerCreateChild from '@/pages/brt-portal/reseller/components/reseller-create-child';
import RsDemaskBtn from '@/pages/brt-portal/reseller/components/rs-demask-btn';

import styles from '@/pages/brt-portal/style.less';
import Authorized from '@/pages/brt-portal/utils/authorized';

import { APP_BUILD_TS } from '@/zportal_build_ts';

export async function getInitialState() {
  console.log('Inside app.tsx getInitialState');
  console.log('App build ts:', APP_BUILD_TS);

  const localZPortalBuildTS = localStorage.getItem('zportal_build_ts');
  console.log('App stored ts:', localZPortalBuildTS);

  if (APP_BUILD_TS > localZPortalBuildTS) {
    localStorage.setItem('zportal_build_ts', APP_BUILD_TS);
    console.error(
      'Inside app.tsx getInitialState - about to reload window because of zportal_build_ts',
    );
    return window.location.reload(true);
  }

  let defaultSettings_add = {};
  if (REACT_APP_ENV === '') {
    defaultSettings_add = { REACT_APP_ENV: REACT_APP_ENV, ...defaultSettings, ...urlsSettings };
  } else {
    try {
      const envMap = {
        '133': './urls133-settings.js',
        '134': './urls134-settings.js',
        brtdev: './urlsbrtdev-settings.js',
        vlad: './urlsvlad-settings.js',
        iam: './urlsiam-settings.js',
      };
      const mapped = envMap[REACT_APP_ENV];
      const urlsRAESettings = mapped ? require(mapped) : null;
      defaultSettings_add = {
        REACT_APP_ENV: REACT_APP_ENV,
        ...defaultSettings,
        ...(urlsRAESettings ? urlsRAESettings.default : {}),
      };
    } catch (err) {
      defaultSettings_add = { REACT_APP_ENV: REACT_APP_ENV, ...defaultSettings, ...urlsSettings };
    }
  }
  return {
    settings: { ...defaultSettings, ...defaultSettings_add },
  };
}

export const layout = ({ initialState, refresh, setInitialState }) => {
  const [isEditUserDrawerVisible, setIsEditUserDrawerVisible] = useState(false);

  const { formatMessage } = useIntl();

  console.log('app.tsx layout initialState: ', initialState);
  const kz_login = useSelector((state) => state.kz_login);
  const kz_account = useSelector((state) => state.kz_account);
  const kz_user = useSelector((state) => state.kz_user);
  const authority = useSelector((state) => state.authority);
  const global = useSelector((state) => state.global);
  const dispatch = useDispatch();

  console.log('wwwwww app.tsx layout authority: ', authority);

  useEffect(() => {
    console.log('wwwwww zzzzzz Inside useEffect !!!authority!!! layout app.tsx');
    refresh();
  }, [authority]);

  useEffect(() => {
    console.log('wwwwww Inside useEffect layout app.tsx');

    if (kz_login?.data) {
      if (dispatch) {
        if (!kz_account.data) {
          dispatch({
            type: 'kz_account/refresh',
            payload: { account_id: kz_login?.data?.account_id },
          });
          dispatch({
            type: 'brt_account/refresh',
            payload: { account_id: kz_login?.data?.account_id },
          });
        }
        if (!kz_user?.data) {
          dispatch({
            type: 'kz_user/refresh',
            payload: {
              account_id: kz_login?.data?.account_id,
              owner_id: kz_login?.data?.owner_id,
            },
          });
        }
        dispatch({
          type: 'brt_user/debouncedRefresh',
        });
      }
      const interval = setInterval(() => {
        console.log('wwwwww app.tsx tick');
        dispatch({
          type: 'kz_login/check_auth',
        });
      }, 30000);
      return () => {
        console.log('wwwwww app.tsx Unticking it!');
        dispatch({
          type: 'kz_login/check_auth',
        });
        clearInterval(interval);
      };
    }
    return () => {
      console.log('wwwwww app.tsx kz_login?.data yet...');
      history.push('/ext/login');
    };
  }, [kz_account, kz_user, authority]);

  const menuDataRender = (menuList) =>
    menuList.map((item) => {
      //console.log('wwwwww IAM25 menuDataRender item: ', item);
      const localItem = { ...item, children: item.children ? menuDataRender(item.children) : [] };
      //console.log('wwwwww IAM25 menuDataRender localItem: ', localItem);
      return Authorized.check(item.authority, localItem, null);
    });

  const onEditUserDrawerClose = () => {
    setIsEditUserDrawerVisible(false);
  };

  const onLogoutConfirmed = () => {
    dispatch({
      type: 'kz_login/logout',
    });
  };

  const handleMenuCollapse = (payload) => {
    console.log('app.tsx layout useEffect handleMenuCollapse payload: ', payload);
    dispatch &&
      dispatch({
        type: 'global/changeLayoutCollapsed',
        payload,
      });
  };

  const link_help =
    !isPhone && !isPhoneH
      ? [
          <a
            key="link_to_help_drive_key"
            href="https://drive.google.com/drive/folders/1ysQYXou49fvCHubIoMSmaq9NlGAtlhF8?usp=sharing"
            target="_blank"
            rel="noreferrer"
          >
            <LinkOutlined />
            <span>{formatMessage({ id: 'core.Help', defaultMessage: 'Help' })}</span>
          </a>,
        ]
      : [];

  const link_profile =
    !isPhone && !isPhoneH
      ? [
          <span key="profile_drawer_span_link_key" onClick={() => setIsEditUserDrawerVisible(true)}>
            <UserOutlined />
            <span style={{ marginLeft: '10px' }}>
              <FormattedMessage id="menu.account_portal.profile" defaultMessage="Profile" />
            </span>
          </span>,
        ]
      : [];

  const link_select_lang = [<MenuSelectLang key="menu_select_lang_link" />];

  const link_logout = [
    <Popconfirm
      key="link_logout_key"
      title={`${formatMessage({
        id: 'menu.account.logout',
        defaultMessage: 'Logout',
      })}?`}
      okText={formatMessage({ id: 'core.Confirm', defaultMessage: 'Confirm' })}
      cancelText={formatMessage({ id: 'core.Cancel', defaultMessage: 'Cancel' })}
      onConfirm={() => {
        onLogoutConfirmed();
      }}
    >
      <LogoutOutlined />
      <span style={{ marginLeft: '13px' }}>
        <FormattedMessage id="menu.account.logout" defaultMessage="logout" />
      </span>
    </Popconfirm>,
  ];

  const all_links = [...link_help, ...link_profile, ...link_select_lang, ...link_logout];

  const transform_style = { transform: `translateY(-50%)` };

  const extraConsumerContent = (
    <div className={styles.extraContent}>
      <div className={styles.statItem}>
        <p>
          {formatMessage({
            id: 'reseller_portal.Account_status',
            defaultMessage: 'Account status',
          })}
        </p>
        <p>Active</p>
      </div>
      <div className={styles.statItem}>
        <p>
          {formatMessage({
            id: 'reseller_portal.Current_balance',
            defaultMessage: 'Current balance',
          })}
        </p>
      </div>
      <div className={styles.statItem}>
        <p>
          {kz_user.data?.first_name ? `${kz_user.data.first_name} ` : ' '}
          {kz_user.data?.last_name ? kz_user.data.last_name : ' '}
        </p>
        <p>{kz_account.data?.name ? `${kz_account.data?.name}` : ' '}</p>
      </div>
      {kz_account.data && kz_account.data.id !== kz_login?.data?.account_id ? (
        <div className={styles.statItem} style={transform_style}>
          <RsDemaskBtn />
        </div>
      ) : null}
    </div>
  );

  const extraResellerContent = kz_account?.data?.is_reseller ? (
    [
      <ResellerChildFlush key="extraFlush" />,
      <ResellerChildSearch key="extraSearch" />,
      <ResellerCreateChild key="extraCreate" />,
    ]
  ) : kz_account.data ? (
    kz_account.data.id !== kz_login?.data?.account_id ? (
      <RsDemaskBtn />
    ) : null
  ) : null;

  const isPhone = useMediaQuery({ maxWidth: 480 });
  const isPhoneH = useMediaQuery({ maxHeight: 480 });

  let logoToShow;
  let styleToApply;

  if (isPhone && global.collapsed) {
    logoToShow = logo_collapsed;
    styleToApply = { textAlign: 'center' };
  } else if (isPhone && !global.collapsed) {
    logoToShow = logo;
    styleToApply = { marginTop: '1.2em', textAlign: 'center' };
  } else if (global.collapsed) {
    logoToShow = logo_collapsed;
    styleToApply = { marginTop: '1.2em', textAlign: 'center' };
  } else {
    logoToShow = logo;
    styleToApply = { marginTop: '1.2em', textAlign: 'center' };
  }

  return {
    onCollapse: (payload) => {
      dispatch &&
        dispatch({
          type: 'global/changeLayoutCollapsed',
          payload,
        });
    },
    siderWidth: 208,
    menu: {
      params: authority,
      request: async (params, defaultMenuData) => {
        //console.log('wwwwww IAM25 Inside menu request params: ', params);
        //console.log('wwwwww IAM25 Inside menu request defaultMenuData: ', defaultMenuData);
        //    return defaultMenuData;

        const result = menuDataRender(defaultMenuData);

        //console.log('wwwwww IAM25 Inside menu request result: ', result);

        return result;
      },
    },
    actionsRender: () => [],
    //   actionsRender: () => [<Question key="doc" />, <SelectLang key="SelectLang" />],
    onPageChange: () => {
      const { location } = history;
      if (!kz_login?.data?.owner_id && location.pathname !== loginPath) {
        console.log('app.tsx layout about to push to login kz_login: ', kz_login);
        history.push(loginPath);
      }
    },

    links: all_links,

    menuHeaderRender: undefined,

    logo: logoToShow,

    childrenRender: (children) => {
      return (
        <App>
          {children}
          <EditUserDrawer
            selectedUser={kz_user.data?.id}
            onDrawerClose={onEditUserDrawerClose}
            isDrawerVisible={isEditUserDrawerVisible}
          />
        </App>
      );
    },
    ...initialState?.settings,
    //    ...settings,
  };
};

export const request = {
  ...errorConfig,
};

window.addEventListener('error', (e) => {
  console.log('outside EventListener error catch:', e.message);
  console.log('outside EventListener error test:', /Loading chunk [\d]+ failed/.test(e.message));
  if (/Loading chunk [\d]+ failed/.test(e.message)) {
    if (!sessionStorage.getItem('chunkErrorPageReloaded')) {
      sessionStorage.setItem('chunkErrorPageReloaded', true);
      console.error('Inside app.tsx outside EventListener - about to reload window');
      window.location.reload(true);
    }
  }
});

const originalError = console.error;
window.console.error = (...args) => {
  // 忽略包含 "findDOMNode" 的弃用警告
  if (args[0] && args[0].includes('findDOMNode is deprecated')) {
    return;
  }
  originalError.apply(console, args);
};
