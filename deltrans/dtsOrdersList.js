import React, { useEffect, useState } from 'react';
import { connect } from 'dva';
import { formatMessage } from 'umi-plugin-react/locale';
import {
  Table,
} from 'antd';
import { PageHeaderWrapper } from '@ant-design/pro-layout';
import { listOrders } from './services/deltrans';

const dtsOrdersList = props => {

  const [dataSource, setDataSource] = useState([]);
  const [dataSourceLoading, setDataSourceLoading] = useState(true);

  const { kazoo_account, } = props;

  useEffect(() => {
    if (kazoo_account.data) {
      listOrders({ account_id: kazoo_account.data.id }).then(resp => {
        console.log('Deltrans orders list resp', resp);
        if (resp) {
          if (resp.data) {
             setDataSource(resp.data.data);
          }
        }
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

export default connect(({ kazoo_account }) => ({
  kazoo_account,
}))(dtsOrdersList);

