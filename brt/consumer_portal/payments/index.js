import { Fragment } from 'react';
import { connect, useIntl } from 'umi';

import { PageContainer } from '@ant-design/pro-components';
import PageContainerExtra from '../../components/page-container-extra';

import Invoices from './invoices';
import Payments from './payments';
import Refunds from './refunds';

const BRTPaymentsRefunds = (props) => {
  const { brt_account } = props;

  const { formatMessage } = useIntl();

  if (!brt_account) return null;

  return (
    <PageContainer
      breadcrumb={false}
      title={
        brt_account.data
          ? brt_account.data.mdm_stakeholder.name
          : formatMessage({ id: 'menu.billing.accounts', defaultMessage: 'Accounts' })
      }
      extra={<PageContainerExtra />}
      key="pagewrapper"
    >
      {brt_account.data ? (
        <Fragment>
          <Invoices />
          <Payments />
          <Refunds />
        </Fragment>
      ) : null}
    </PageContainer>
  );
};

export default connect(({ brt_account }) => ({
  brt_account,
}))(BRTPaymentsRefunds);
