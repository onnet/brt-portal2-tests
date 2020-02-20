import React, { useEffect, Fragment } from 'react';
import { connect } from 'dva';
import router from 'umi/router';
import { formatMessage } from 'umi-plugin-react/locale';
import { Button, Icon, Menu, Dropdown, Modal, message, Avatar, List } from 'antd';

import { PageHeaderWrapper } from '@ant-design/pro-layout';
import BRTChildFlush from './components/BRTChildFlush';
import BRTChildSearch from './components/BRTChildSearch';
import BRTChildrenTable from './components/BRTChildrenTable';
import BRTMaskDropDown from './components/BRTMaskDropDown';
import { kzAccount } from '@/pages/onnet-portal/core/services/kazoo';

import AccountDetails from './AccountDetails';

const { confirm } = Modal;

const BRTPortal = props => {
  const { dispatch,
	  kazoo_account,
	  rs_child_account,
	  rs_child_users,
	  brt_children,
	  brt_child_account
  } = props;

  useEffect(() => {
    if (kazoo_account.data) {
      dispatch({
        type: 'brt_children/refresh',
        payload: { account_id: kazoo_account.data.id, method: 'GET' },
      });
    }
  }, [kazoo_account]);

  const data = [<AccountDetails key="AccountDetails1" />, <AccountDetails key="AccountDetails2" />];

  return (
    <PageHeaderWrapper
      title= {brt_child_account.data ?
                brt_child_account.data.mdm_stakeholder.name 
	      : formatMessage({ id: 'menu.billing.accounts', defaultMessage: 'Accounts' })
             }
      key="pagewrapper"
      extra={[
        <BRTChildFlush key="extraFlush" />,
        <BRTChildSearch key="extraSearch" />,
        <BRTMaskDropDown key="extraMask" />,
      ]}
    >
      {brt_child_account.data ? (
        <Fragment>
          <List
            grid={{ gutter: 24, xxl: 2, xl: 1, lg: 1, md: 1, sm: 1, xs: 1 }}
            dataSource={data}
            renderItem={item => <List.Item>{item}</List.Item>}
          />
        </Fragment>
      ) : (
        <BRTChildrenTable />
      )}
    </PageHeaderWrapper>
  );
};

export default connect(
  ({ kazoo_login, kazoo_account, rs_children, rs_child_account, rs_child_users, brt_children, brt_child_account }) => ({
    kazoo_login,
    kazoo_account,
    rs_children,
    rs_child_account,
    rs_child_users,
    brt_children,
    brt_child_account,
  }),
)(BRTPortal);
