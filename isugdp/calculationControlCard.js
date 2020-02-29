import React, { useEffect, useState } from 'react';
import { connect } from 'dva';
import { formatMessage } from 'umi-plugin-react/locale';
import { Table } from 'antd';
import { PageHeaderWrapper } from '@ant-design/pro-layout';
import { isugdpCalculationControlCardList } from './services/brt';

const DeliveryRemoveStatement = props => {
  const { kazoo_account } = props;

  const [dataSource, setDataSource] = useState([]);
  const [dataSourceLoading, setDataSourceLoading] = useState(true);

  useEffect(() => {
    if (kazoo_account.data) {
      isugdpCalculationControlCardList({ account_id: kazoo_account.data.id, data: [] }).then(
        respCCCL => {
          console.log('respCCCL');
          console.log(respCCCL);
          if (respCCCL) {
            if (respCCCL.data) {
              setDataSource(respCCCL.data.data);
            }
          }
          setDataSourceLoading(false);
        },
      );
    }
  }, [kazoo_account]);

  const columns = [
    {
      dataIndex: 'id',
      key: 'id',
    },
    {
      title: formatMessage({
        id: 'isugdp.calculation-control-card.etranRequestDate',
        defaultMessage: 'Eetran Request Date',
      }),
      dataIndex: 'etranRequestDate',
      key: 'etranRequestDate',
    },
    {
      title: formatMessage({
        id: 'isugdp.calculation-control-card.state',
        defaultMessage: 'State',
      }),
      dataIndex: 'state',
      key: 'state',
    },
    {
      title: formatMessage({
        id: 'isugdp.calculation-control-card.requestErrorMessage',
        defaultMessage: 'Error Message',
      }),
      dataIndex: 'requestErrorMessage',
      key: 'requestErrorMessage',
    },
  ];

  return (
    <PageHeaderWrapper>
      <Table
        dataSource={dataSource}
        rowKey="id"
        columns={columns}
        pagination={{ position: 'both' }}
        bordered
        loading={dataSourceLoading}
        style={{ backgroundColor: 'white' }}
      />
    </PageHeaderWrapper>
  );
};

export default connect(({ kazoo_account }) => ({
  kazoo_account,
}))(DeliveryRemoveStatement);
