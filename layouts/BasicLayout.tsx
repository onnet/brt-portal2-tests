import ProLayout, {
  MenuDataItem,
  Settings,
  SettingDrawer,
} from '@ant-design/pro-layout';
import React, { useEffect } from 'react';
import { useMediaQuery } from 'react-responsive';
import { history, Link, connect, useIntl } from 'umi';
import Authorized from '../utils/Authorized';
import RightContent from '../components/GlobalHeader/RightContent';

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

let tosMenu = {
  path: "https://www.solvo.ru",
  target: "_blank",
  name: "ТОС2",
  exact: true,
  locale: "menu.TOS2",
  key: "https://www.solvo2.ru",
  routes: null,
  pro_layout_parentKeys: [],
};

const footerRender = () => <span />;

const breadcrumbRender = (routers = []) => {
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

const BasicLayout: React.FC = props => {
  const {
    dispatch,
    children,
    collapsed,
    settings,
    kz_login,
    kz_account,
    kz_user,
    kz_registrations_count,
    authority,
    brt_user,
  } = props;
  const { formatMessage } = useIntl();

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
        if (!brt_user.data && !brt_user.error) {
          dispatch({
            type: 'brt_user/refresh',
            payload: {
              account_id: kz_login.data?.account_id,
              owner_id: kz_login.data?.owner_id,
            },
          });
        }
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
    };
  }, [kz_account, kz_user, brt_user, authority]);

  const handleMenuCollapse = (payload: boolean): void =>
    dispatch &&
    dispatch({
      type: 'global/changeLayoutCollapsed',
      payload,
    });

  const isPhone = useMediaQuery({ maxWidth: 640 });

  let logoToShow, styleToApply;

    if ( isPhone && collapsed ) {
       logoToShow = logo_collapsed_b;
       styleToApply = {textAlign: 'center'}
    } else if( isPhone && !collapsed ) {
       logoToShow = logo;
       styleToApply = {marginTop: '1.2em', textAlign: 'center'}
    } else if( collapsed ) {
       logoToShow = logo_collapsed;
       styleToApply = {marginTop: '1.2em', textAlign: 'center'}
    } else {
       logoToShow = logo;
       styleToApply = {marginTop: '1.2em', textAlign: 'center'}
    }

  const menuDataRender = (menuList) =>
    menuList.map(item => {
      if (item.path.includes('tosweb.brterminal.ru')) {
        if (brt_user?.data?.token != undefined) {
          item.path += brt_user?.data?.token;
        } else {
          item.name = null;
        }
      }
      const localItem =
        { ...item,
          children: item.children ? menuDataRender(item.children) : []
        };
      return Authorized.check(item.authority, localItem, null) as MenuDataItem;
    });

  return (
      <ProLayout
        logo={logoToShow}
        title={false}
        menuHeaderRender={(logo, title) => (
          <div
          style={styleToApply}
          id="customize_menu_header"
          onClick={() => {
            history.push('/');
          }}
      >
        {logo}
      </div>
    )}
        onCollapse={handleMenuCollapse}
        menuItemRender={(menuItemProps, defaultDom) => {
          if (menuItemProps.isUrl) {
            return defaultDom;
          }

          return <Link to={menuItemProps.path}>{defaultDom}</Link>;
        }}
        breadcrumbRender={breadcrumbRender}
        itemRender={(route, params, routes, paths) => {
          const first = routes.indexOf(route) === 0;
          return first ? (
            <Link to={paths.join('/')}>{route.breadcrumbName}</Link>
          ) : (
            <span>{route.breadcrumbName}</span>
          );
        }}
        footerRender={footerRender}
        menuDataRender={menuDataRender}
        formatMessage={formatMessage}
        rightContentRender={rightProps => <RightContent {...rightProps} />}
        {...props}
        {...settings}
      >
        {children}
      </ProLayout>
  );
};

export default connect(
  ({ global, settings, kz_login, kz_account, kz_user, kz_registrations_count, authority, brt_user }) => ({
    collapsed: global.collapsed,
    settings,
    kz_login,
    kz_account,
    kz_user,
    kz_registrations_count,
    authority,
    brt_user,
  }),
)(BasicLayout);
