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
import { isugdpDeliveryRemoveStatementList } from '@/pages/portal-core/services/brt';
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
      isugdpDeliveryRemoveStatementList({ data: [] }).then(respDRSL => {
        console.log('respDRSL');
        console.log(respDRSL);
        respDRSL ?
          (respDRSL.data ?
             setDataSource(respDRSL.data.data) : null
	  ) : null
        setDataSourceLoading(false);
      });
    }
  }, [kazoo_account,]);

    const columns = [
      {
        title: formatMessage({ id: 'isugdp.statement.date', defaultMessage: 'State' }),
        dataIndex: 'date',
        key: 'date',
      },
      {
	      title: formatMessage({ id: 'isugdp.statement.state', defaultMessage: 'State' }),
        dataIndex: 'state',
        key: 'state',
      },
      {
        title: formatMessage({ id: 'isugdp.statement.number', defaultMessage: 'Number' }),
        dataIndex: 'number',
        key: 'number',
      },
      {
        title: formatMessage({ id: 'isugdp.statement.payerName', defaultMessage: 'Payer Name' }),
        dataIndex: 'payerName',
        key: 'payerName',
      },
      {
        title: formatMessage({ id: 'isugdp.statement.station', defaultMessage: 'Station' }),
        dataIndex: 'station',
        key: 'station',
      },
      {
        title: formatMessage({ id: 'isugdp.statement.railway', defaultMessage: 'Railway' }),
        dataIndex: 'railway',
        key: 'railway',
      },
      {
        title: formatMessage({ id: 'isugdp.statement.finishDate', defaultMessage: 'Finish date' }),
        dataIndex: 'finishDate',
        key: 'finishDate',
        align: 'center',
        render: (text, record) => {
          return <Moment
            format="LL"
            style={moment().isBefore(text) ? { color: settings.primaryColor } : { color: 'yellow' }}
          >
            {text}
          </Moment>;
        },
      },
      {
  //      title: 'Details',
        dataIndex: 'id',
        key: 'id',
        align: 'center',
        render: (text, record) => {
          return <Icon
            type="info-circle"
            style={{ color: settings.primaryColor }}
            onClick={(event) => {
              const result = dataSource.find(
                ({ id }) => {
                  return (id == record.id);
                }
              );
              info_details_fun(result);
            }
            }
          />;
        }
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

