import { Fragment } from 'react';
import { connect, useIntl } from 'umi';

import { PageContainer } from '@ant-design/pro-components';
import BRTChildrenTable from '../components/brt-children-table';
import PageContainerExtra from '../components/page-container-extra';
import PageContainerSubTitle from '../components/PageContainerSubTitle';
import Payments from './Payments';
import Refunds from './Refunds';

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
      subTitle={<PageContainerSubTitle />}
      extra={<PageContainerExtra />}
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
