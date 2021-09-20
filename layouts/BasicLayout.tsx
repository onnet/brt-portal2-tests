import ProLayout, { MenuDataItem } from '@ant-design/pro-layout';
import React, { useEffect, useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { history, Link, connect, useIntl, FormattedMessage } from 'umi';
import MenuSelectLang from '@/pages/onnet-portal/core/components/MenuSelectLang';
import { Popconfirm } from 'antd';
import Authorized from '../utils/Authorized';
import RightContent from '../components/GlobalHeader/RightContent';
import {
  GlobalOutlined,
  LinkOutlined,
  BookOutlined,
  LogoutOutlined,
  UserOutlined,
} from '@ant-design/icons';
import EditUserDrawer from '@/pages/onnet-portal/core/components/UsersList/EditUserDrawer';
import RsDemaskBtn from '@/pages/onnet-portal/reseller/portal/components/RsDemaskBtn';
import styles from '@/pages/onnet-portal/core/style.less';

import logo from '../assets/logo_w2.png';
import logo_collapsed from '../assets/logo_collapsed.png';
import logo_collapsed_b from '../assets/logo_collapsed_b.png';

export type BasicLayoutContext = { [K in 'location'] } & {
  breadcrumbNameMap: {
    [path: string]: MenuDataItem;
  };
};
/**
 * use Authorized check all menu item
 */

const footerRender = () => <span />;

const BreadcrumbRender = (routers = []) => {
  const { formatMessage } = useIntl();
  const pathList = [
    {
      path: '//dashboard',
      breadcrumbName: formatMessage({
        id: 'menu.home',
        defaultMessage: 'Home',
      }),
    },
    ...routers,
  ];
  return pathList;
};

const BasicLayout: React.FC = (props) => {
  const {
    dispatch,
    children,
    collapsed,
    settings,
    kz_login,
    kz_account,
    kz_user,
    authority,
    brt_user,
  } = props;
  const { formatMessage } = useIntl();
  const [isEditUserDrawerVisible, setIsEditUserDrawerVisible] = useState(false);

  useEffect(() => {
    if (kz_login.data) {
      if (dispatch) {
        if (!kz_account.data) {
          dispatch({
            type: 'kz_account/refresh',
            payload: { account_id: kz_login.data?.account_id },
          });
          dispatch({
            type: 'brt_account/refresh',
            payload: { account_id: kz_login.data?.account_id },
          });
        }
        if (!kz_user.data) {
          dispatch({
            type: 'kz_user/refresh',
            payload: {
              account_id: kz_login.data?.account_id,
              owner_id: kz_login.data?.owner_id,
            },
          });
        }
        dispatch({
          type: 'brt_user/debouncedRefresh',
        });
      }
      const interval = setInterval(() => {
        console.log('tick');
        dispatch({
          type: 'kz_login/check_auth',
        });
      }, 60000);
      return () => {
        console.log('Unticking it!');
        dispatch({
          type: 'kz_login/check_auth',
        });
        clearInterval(interval);
      };
    }
    return () => {
      console.log('kz_login.data yet...');
      history.push('/ext/login');
    };
  }, [kz_account, kz_user, authority]);

  const handleMenuCollapse = (payload: boolean): void =>
    dispatch &&
    dispatch({
      type: 'global/changeLayoutCollapsed',
      payload,
    });

  const isPhone = useMediaQuery({ maxWidth: 640 });

  let logoToShow;
  let styleToApply;

  if (isPhone && collapsed) {
    logoToShow = logo_collapsed_b;
    styleToApply = { textAlign: 'center' };
  } else if (isPhone && !collapsed) {
    logoToShow = logo;
    styleToApply = { marginTop: '1.2em', textAlign: 'center' };
  } else if (collapsed) {
    logoToShow = logo_collapsed;
    styleToApply = { marginTop: '1.2em', textAlign: 'center' };
  } else {
    logoToShow = logo;
    styleToApply = { marginTop: '1.2em', textAlign: 'center' };
  }

  const menuDataRender = (menuList) =>
    menuList.map((item) => {
      //      if (item.path.includes('tosweb.brterminal.ru')) {
      //        if (brt_user?.tosweb?.data?.token !== undefined) {
      //          item.path += brt_user?.tosweb?.data?.token;
      //        } else {
      //          item.name = null;
      //        }
      //      }
      const localItem = { ...item, children: item.children ? menuDataRender(item.children) : [] };
      return Authorized.check(item.authority, localItem, null) as MenuDataItem;
    });

  const onEditUserDrawerClose = () => {
    setIsEditUserDrawerVisible(false);
  };

  const onLogoutConfirmed = () => {
    dispatch({
      type: 'kz_login/logout',
    });
  };

  return (
    <>
      <ProLayout
        logo={logoToShow}
        title={false}
        menuHeaderRender={(logoTS) => (
          <div
            style={styleToApply}
            id="customize_menu_header"
            onClick={() => {
              history.push('/');
            }}
          >
            {logoTS}
          </div>
        )}
        onCollapse={handleMenuCollapse}
        menuItemRender={(menuItemProps, defaultDom) => {
          if (menuItemProps.isUrl) {
            return defaultDom;
          }

          return <Link to={menuItemProps.path}>{defaultDom}</Link>;
        }}
        breadcrumbRender={BreadcrumbRender}
        itemRender={(route, params, routes, paths) => {
          const first = routes.indexOf(route) === 0;
          return first ? (
            <Link to={paths.join('/')}>{route.breadcrumbName}</Link>
          ) : (
            <span>{route.breadcrumbName}</span>
          );
        }}
        footerRender={footerRender}
        links={[
          <Link
            to={{
              pathname:
                'https://drive.google.com/drive/folders/1ysQYXou49fvCHubIoMSmaq9NlGAtlhF8?usp=sharing',
            }}
            target="_blank"
          >
            <LinkOutlined />
            <span>{formatMessage({ id: 'core.Help', defaultMessage: 'Help' })}</span>
          </Link>,
          <span onClick={() => setIsEditUserDrawerVisible(true)}>
            <UserOutlined />
            {!global.collapsed ? (
              <span style={{ marginLeft: '10px' }}>
                <FormattedMessage id="menu.account_portal.profile" defaultMessage="Profile" />
              </span>
            ) : null}
          </span>,
          <MenuSelectLang />,

          <Popconfirm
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
            {!global.collapsed ? (
              <span style={{ marginLeft: '13px' }}>
                <FormattedMessage id="menu.account.logout" defaultMessage="logout" />
              </span>
            ) : null}
          </Popconfirm>,
        ]}
        menuDataRender={menuDataRender}
        formatMessage={formatMessage}
        rightContentRender={(rightProps) => <RightContent {...rightProps} />}
        {...props}
        {...settings}
      >
        {children}
      </ProLayout>
      <EditUserDrawer
        selectedUser={kz_user.data?.id}
        onDrawerClose={onEditUserDrawerClose}
        isDrawerVisible={isEditUserDrawerVisible}
      />
    </>
  );
};

export default connect(
  ({ global, settings, kz_login, kz_account, kz_user, authority, brt_user }) => ({
    collapsed: global.collapsed,
    settings,
    kz_login,
    kz_account,
    kz_user,
    authority,
    brt_user,
  }),
)(BasicLayout);
