import { Fragment } from 'react';
import { connect, useIntl } from 'umi';

import { PageContainer } from '@ant-design/pro-components';
import Invoices from './Invoices';
import Payments from './Payments';
import Refunds from './Refunds';

const BRTPaymentsRefunds = (props) => {
  const { brt_account } = props;

  const { formatMessage } = useIntl();

  if (!brt_account) return null;

  return (
    <PageHeaderWrapper
      breadcrumb={false}
      title={
        brt_account.data
          ? brt_account.data.mdm_stakeholder.name
          : formatMessage({ id: 'menu.billing.accounts', defaultMessage: 'Accounts' })
      }
      key="pagewrapper"
    >
      {brt_account.data ? (
        <Fragment>
          <Invoices />
          <Payments />
          <Refunds />
        </Fragment>
      ) : null}
    </PageHeaderWrapper>
  );
};

export default connect(({ brt_account }) => ({
  brt_account,
}))(BRTPaymentsRefunds);
