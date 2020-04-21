import React, { useEffect, useState } from 'react';
import { formatMessage, connect } from 'umi';
import { InfoCircleOutlined } from '@ant-design/icons';
import { Table } from 'antd';
import { PageHeaderWrapper } from '@ant-design/pro-layout';
import Moment from 'react-moment';
import moment from 'moment';
import { isugdpDeliveryRemoveStatementList } from './services/brt';
import { isugdpCalculationControlCardList } from './services/brt';

import info_details_fun from 'onnet-portal/core/components/info_details';

const calculationControlCardList = props => {
  const { settings, kz_account } = props;

  const [dataSource, setDataSource] = useState([]);
  const [dataSourceLoading, setDataSourceLoading] = useState(true);

  useEffect(() => {
    if (kz_account.data) {
      setDataSourceLoading(true);
      isugdpCalculationControlCardList({ account_id: kz_account.data.id, data: [] }).then(
        respCCCL => {
          setDataSource(_.get(respCCCL, 'data', []));
          setDataSourceLoading(false);
        },
      );
    }
  }, [kz_account]);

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

export default connect(({ settings, kz_account }) => ({
  settings,
  kz_account,
}))(calculationControlCardList);
