import { InfoCircleOutlined } from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-components';
import { Table } from 'antd';
import moment from 'moment';
import info_details_fun from '@/pages/onnet-portal/core/components/info_details';
import { useEffect, useState } from 'react';
import Moment from 'react-moment';
import { connect, useIntl } from 'umi';
import { isugdpDeliveryRemoveStatementList } from '../services/brt';

const DeliveryRemoveStatement = (props) => {
  const { settings, kz_account } = props;
  const { formatMessage } = useIntl();

  const [dataSource, setDataSource] = useState([]);
  const [dataSourceLoading, setDataSourceLoading] = useState(true);

  useEffect(() => {
    if (kz_account.data) {
      isugdpDeliveryRemoveStatementList({ account_id: kz_account.data.id, data: [] }).then(
        (respDRSL) => {
          console.log('respDRSL');
          console.log(respDRSL);
          if (respDRSL) {
            if (respDRSL.data) {
              setDataSource(respDRSL.data.data);
            }
          }
          setDataSourceLoading(false);
        },
      );
    }
  }, [kz_account]);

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
      render: (text) => (
        <Moment
          format="LL"
          style={moment().isBefore(text) ? { color: settings.primaryColor } : { color: 'yellow' }}
        >
          {text}
        </Moment>
      ),
    },
    {
      //      title: 'Details',
      dataIndex: 'id',
      key: 'id',
      align: 'center',
      render: (text, record) => (
        <InfoCircleOutlined
          style={{ color: settings.primaryColor }}
          onClick={() => {
            const result = dataSource.find(({ id }) => id === record.id);
            info_details_fun(result);
          }}
        />
      ),
    },
  ];

  return (
    <PageContainer>
      <Table
        dataSource={dataSource}
        rowKey="id"
        columns={columns}
        pagination={{ position: 'both' }}
        bordered
        loading={dataSourceLoading}
        style={{ backgroundColor: 'white' }}
      />
    </PageContainer>
  );
};

export default connect(({ settings, kz_account }) => ({
  settings,
  kz_account,
}))(DeliveryRemoveStatement);
