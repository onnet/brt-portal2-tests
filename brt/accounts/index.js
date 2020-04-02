import React, { useEffect, Fragment } from 'react';
import { connect } from 'dva';
import { formatMessage } from 'umi-plugin-react/locale';
import { List } from 'antd';

import { PageHeaderWrapper } from '@ant-design/pro-layout';
import BRTChildFlush from '../components/BRTChildFlush';
import BRTChildSearch from '../components/BRTChildSearch';
import BRTChildrenTable from '../components/BRTChildrenTable';
import BRTMaskDropDown from '../components/BRTMaskDropDown';
import { zbrtContainers } from '@/pages/brt-portal/services/zbrt';
import AccountDetails from './AccountDetails';
import AccountContracts from './AccountContracts';

const BRTPortal = props => {
  const { dispatch, kz_account, child_account, brt_child_account } = props;

  useEffect(() => {
    if (kz_account.data) {
      zbrtContainers({ account_id: kz_account.data.id, method: 'GET' })
        .then(resp => console.log('zbrtContainers: ', resp))
        .catch(() => console.log('Oops errors!'));

      dispatch({
        type: 'kz_children/refresh',
        payload: { account_id: kz_account.data.id, method: 'GET' },
      });
      dispatch({
        type: 'brt_children/refresh',
        payload: { account_id: kz_account.data.id, method: 'GET' },
      });
    }
  }, [kz_account]);

  const data = [<AccountDetails key="AccountDetails" />, <AccountContracts key="AccountContracts" />, ];

  return (
    <PageHeaderWrapper
      title={
        brt_child_account.data
          ? brt_child_account.data.mdm_stakeholder.name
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
  ({ kz_login, kz_account, kz_children, child_account, brt_child_account }) => ({
    kz_login,
    kz_account,
    kz_children,
    child_account,
    brt_child_account,
  }),
)(BRTPortal);
