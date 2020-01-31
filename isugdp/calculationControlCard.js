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
import { isugdpCalculationControlCardList } from '@/pages/portal-core/services/brt';
import { info_details_fun } from '@/pages/portal-core/components/info_details';

const DeliveryRemoveStatement = props => {

  const { dispatch,
    settings,
    kazoo_login,
    kazoo_account,
  } = props;

  const [dataSource, setDataSource] = useState([]);
  const [dataSourceLoading, setDataSourceLoading] = useState(true);

  useEffect(() => {
    if (kazoo_account.data) {
      isugdpCalculationControlCardList({ data: [] }).then(respCCCL => {
        console.log('respCCCL');
        console.log(respCCCL);
        respCCCL ?
          (respCCCL.data ?
             setDataSource(respCCCL.data.data) : null
          ) : null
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
        title: formatMessage({ id: 'isugdp.calculation-control-card.etranRequestDate', defaultMessage: 'Eetran Request Date' }),
        dataIndex: 'etranRequestDate',
        key: 'etranRequestDate',
      },
      {
	      title: formatMessage({ id: 'isugdp.calculation-control-card.state', defaultMessage: 'State' }),
        dataIndex: 'state',
        key: 'state',
      },
      {
        title: formatMessage({ id: 'isugdp.calculation-control-card.requestErrorMessage', defaultMessage: 'Error Message' }),
        dataIndex: 'requestErrorMessage',
        key: 'requestErrorMessage',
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
}))(DeliveryRemoveStatement);

