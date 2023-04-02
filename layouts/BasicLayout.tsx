import ProLayout, { MenuDataItem } from '@ant-design/pro-layout';
import React, { useEffect, useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { history, Link, connect, useIntl, FormattedMessage, Outlet } from 'umi';
import MenuSelectLang from '@/pages/onnet-portal/core/components/MenuSelectLang';
import { Popconfirm } from 'antd';
import Authorized from '../utils/Authorized';
import BRTChildFlush from '../brt/components/BRTChildFlush';
import BRTChildSearch from '../brt/components/BRTChildSearch';
import BRTMaskDropDown from '../brt/components/BRTMaskDropDown';
import { LinkOutlined, LogoutOutlined, UserOutlined } from '@ant-design/icons';
import EditUserDrawer from '@/pages/onnet-portal/core/components/UsersList/EditUserDrawer';
import RsDemaskBtn from '../brt/components/RsDemaskBtn.jsx';
import styles from '@/pages/onnet-portal/core/style.less';

import logo from '../assets/logo_w2.png';
import logo_collapsed from '../assets/logo_collapsed.png';
// import logo_collapsed_b from '../assets/logo_collapsed_b.png';

/**
 * use Authorized check all menu item
 */

const footerRender = () => <span />;

const BasicLayout: React.FC = (props) => {
  const { dispatch, collapsed, settings, kz_login, kz_account, kz_user, authority } =
    props;
  const { formatMessage } = useIntl();
  const [isEditUserDrawerVisible, setIsEditUserDrawerVisible] = useState(false);

  console.log('Layout props: ', props);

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

  const isPhone = useMediaQuery({ maxWidth: 480 });
  const isPhoneH = useMediaQuery({ maxHeight: 480 });

  let logoToShow;
  let styleToApply;

  if (isPhone && collapsed) {
    //    logoToShow = logo_collapsed_b;
    logoToShow = logo_collapsed;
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

//  const menuDataRender = (menuList) =>
//    menuList.map((item) => {
//      const localItem = { ...item, children: item.children ? menuDataRender(item.children) : [] };
//      return Authorized.check(item.authority, localItem, null) as MenuDataItem;
//    });

  const menuDataRender = (menuList) => {
      console.log("IAMIAM2 menuList: ", menuList);
      return menuList.map((item) => {
          const localItem = { ...item, children: item.children ? menuDataRender(item.children) : [] };
          return Authorized.check(item.authority, localItem, null) as MenuDataItem;
      });
  };

  const onEditUserDrawerClose = () => {
    setIsEditUserDrawerVisible(false);
  };

  const onLogoutConfirmed = () => {
    dispatch({
      type: 'kz_login/logout',
    });
  };

  const link_help =
    !isPhone && !isPhoneH
      ? [
          <Link
            key="link_to_help_drive"
            to={{
              pathname:
                'https://drive.google.com/drive/folders/1ysQYXou49fvCHubIoMSmaq9NlGAtlhF8?usp=sharing',
            }}
            target="_blank"
          >
            <LinkOutlined />
            <span>{formatMessage({ id: 'core.Help', defaultMessage: 'Help' })}</span>
          </Link>,
        ]
      : [];
  const link_profile =
    !isPhone && !isPhoneH
      ? [
          <span key="profile_drawer_span_link" onClick={() => setIsEditUserDrawerVisible(true)}>
            <UserOutlined />
            {!global.collapsed ? (
              <span style={{ marginLeft: '10px' }}>
                <FormattedMessage id="menu.account_portal.profile" defaultMessage="Profile" />
              </span>
            ) : null}
          </span>,
        ]
      : [];
  const link_select_lang = [<MenuSelectLang key="menu_select_lang_link" />];

  const link_logout = [
    <Popconfirm
      key="link_logout"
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
          {kz_user.data?.first_name ? `${kz_user.data.first_name} ` : ' '}
          {kz_user.data?.last_name ? kz_user.data.last_name : ' '}
        </p>
        <p>{kz_account.data?.name ? `${kz_account.data?.name}` : ' '}</p>
      </div>
      {kz_account.data && kz_account.data.id !== kz_login.data?.account_id ? (
        <div className={styles.statItem} style={transform_style}>
          <RsDemaskBtn />
        </div>
      ) : null}
    </div>
  );

  const extraResellerContent = kz_account?.data?.is_reseller ? (
    <div className={styles.extraContent}>
      {props.location?.pathname.includes('int/brt') ? (
        <>
          <div className={styles.statItem_reseller} style={transform_style}>
            <BRTChildFlush key="extraFlush" />
          </div>
          <div
            className={styles.statItem_reseller}
            style={{ transform: `translateY(-50%)`, marginRight: '1.5em' }}
          >
            <BRTMaskDropDown key="extraMask" />
          </div>
          <div className={styles.statItem_reseller} style={{ transform: `translateY(-45%)` }}>
            <BRTChildSearch key="extraSearch" />
          </div>
        </>
      ) : null}
      <div className={styles.statItem}>
        <p>
          {kz_user.data?.first_name ? `${kz_user.data.first_name} ` : ' '}
          {kz_user.data?.last_name ? kz_user.data.last_name : ' '}
        </p>
        <p>{kz_account.data?.name ? `${kz_account.data?.name}` : ' '}</p>
      </div>
    </div>
  ) : kz_account.data ? (
    kz_account.data.id !== kz_login.data?.account_id ? (
      <RsDemaskBtn />
    ) : null
  ) : null;

  return (
    <>
      <ProLayout
        logo={logoToShow}
        title={false}
        disableMobile={true}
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
        footerRender={footerRender}
        extra={kz_account?.data?.is_reseller ? extraResellerContent : extraConsumerContent}
        links={all_links}
        menuDataRender={menuDataRender}
        formatMessage={formatMessage}
        {...props}
        {...settings}
      >
        <Outlet />
      </ProLayout>
      <EditUserDrawer
        selectedUser={kz_user.data?.id}
        onDrawerClose={onEditUserDrawerClose}
        isDrawerVisible={isEditUserDrawerVisible}
      />
    </>
  );
};

export default connect(({ global, settings, kz_login, kz_account, kz_user, authority }) => ({
  collapsed: global.collapsed,
  settings,
  kz_login,
  kz_account,
  kz_user,
  authority,
}))(BasicLayout);
