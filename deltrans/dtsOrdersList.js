import React, { useEffect, useState } from 'react';
import { connect } from 'dva';
import { formatMessage } from 'umi-plugin-react/locale';
import {
  Icon,
  Table,
} from 'antd';
import { PageHeaderWrapper } from '@ant-design/pro-layout';
import ReactJson from 'react-json-view'
import Moment from 'react-moment';
import moment from 'moment';
import { listOrders } from '@/pages/portal-core/services/deltrans';
import { info_details_fun } from '@/pages/portal-core/components/info_details';

const dtsOrdersList = props => {

  const { dispatch,
    settings,
    kazoo_login,
    kazoo_account,
  } = props;

  const [dataSource, setDataSource] = useState([]);
  const [dataSourceLoading, setDataSourceLoading] = useState(true);

  useEffect(() => {
    if (kazoo_account.data) {
      listOrders({ account_id: kazoo_account.data.id }).then(resp => {
        console.log('Deltrans orders list resp');
        console.log(resp);
//        console.log(resp.data);
//        console.log(resp.data.data);
//        setDataSource(resp.data);
        setDataSourceLoading(false);
      });
    }
  }, [kazoo_account,]);

    const columns = [
      {
        dataIndex: 'id',
        key: 'id',
      },
      {
        title: formatMessage({ id: 'deltrans.terminal_name', defaultMessage: 'Terminal' }),
        dataIndex: 'terminal_name',
        key: 'terminal_name',
      },
      {
	title: formatMessage({ id: 'deltrans.containerCode', defaultMessage: 'Container code' }),
        dataIndex: 'containerCode',
        key: 'containerCode',
      },
      {
	title: formatMessage({ id: 'deltrans.containerWeight', defaultMessage: 'Container weight' }),
        dataIndex: 'containerWeight',
        key: 'containerWeight',
      },
      {
	title: formatMessage({ id: 'deltrans.containerType', defaultMessage: 'Container type' }),
        dataIndex: 'containerType',
        key: 'containerType',
      },
      {
	title: formatMessage({ id: 'deltrans.shippingDate', defaultMessage: 'Shipping date' }),
        dataIndex: 'shippingDate',
        key: 'shippingDate',
      },
    ];


    return (
      <PageHeaderWrapper
      >
        <Table
          dataSource={dataSource}
          rowKey='id'
          columns={columns}
          pagination={{ position: 'both' }}
          bordered
          loading={dataSourceLoading}
          style={{ backgroundColor: 'white' }}
        />
      </PageHeaderWrapper>
    );
}

export default connect(({ settings, kazoo_login, kazoo_account }) => ({
  settings,
  kazoo_login,
  kazoo_account,
}))(dtsOrdersList);

