import React, { useState, useEffect, Fragment } from 'react';
import { useIntl, connect } from 'umi';
import { Table } from 'antd';
import Moment from 'react-moment';
import * as _ from 'lodash';

import { PageHeaderWrapper } from '@ant-design/pro-layout';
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
