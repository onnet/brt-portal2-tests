import React, { Fragment } from 'react';
import { useIntl, connect } from 'umi';

import { PageHeaderWrapper } from '@ant-design/pro-layout';
import Payments from './Payments';
import Refunds from './Refunds';
import BRTChildrenTable from '../components/BRTChildrenTable';

const BRTPaymentsRefunds = (props) => {
  const { brt_child_account } = props;

  const { formatMessage } = useIntl();

  return (
    <PageHeaderWrapper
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
    </PageHeaderWrapper>
  );
};

export default connect(
  ({ brt_child_account }) => ({
    brt_child_account,
  }),
)(BRTPaymentsRefunds);
