import React, { Fragment } from 'react';
import { useIntl, connect } from 'umi';

import { PageContainer } from '@ant-design/pro-components';
import Payments from './Payments';
import Refunds from './Refunds';
import BRTChildrenTable from '../components/BRTChildrenTable';

const BRTPaymentsRefunds = (props) => {
  const { brt_child_account } = props;

  const { formatMessage } = useIntl();

  return (
    <PageContainer
      breadcrumb={false}
      title={
        brt_child_account.data
          ? brt_child_account.data?.mdm_stakeholder?.name
          : formatMessage({ id: 'menu.billing.accounts', defaultMessage: 'Accounts' })
      }
      key="pagewrapper"
    >
      {brt_child_account?.data ? (
        <Fragment>
          <Payments />
          <Refunds />
        </Fragment>
      ) : (
        <BRTChildrenTable />
      )}
    </PageContainer>
  );
};

export default connect(({ brt_child_account }) => ({
  brt_child_account,
}))(BRTPaymentsRefunds);
