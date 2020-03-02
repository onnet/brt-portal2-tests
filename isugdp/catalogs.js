import React, { useEffect, useState } from 'react';
import { connect } from 'dva';
import { InfoCircleOutlined } from '@ant-design/icons';
import { Select, Table } from 'antd';
import { PageHeaderWrapper } from '@ant-design/pro-layout';
import Moment from 'react-moment';
import moment from 'moment';
import { isugdpNsi, isugdpNsiMeta } from './services/brt';
import info_details_fun from '@/pages/onnet-portal/core/components/info_details';

const { Option } = Select;

const ISUGDPCatalog = props => {
  const { settings, kazoo_account } = props;

  const [catalogs, setCatalogs] = useState([]);
  const [dataSource, setDataSource] = useState([]);
  const [dataSourceLoading, setDataSourceLoading] = useState(false);

  useEffect(() => {
    if (kazoo_account.data) {
      isugdpNsiMeta({ account_id: kazoo_account.data.id }).then(respMeta => {
        console.log('respMeta');
        console.log(respMeta);
        if (respMeta) {
          if (respMeta.data) {
            setCatalogs(respMeta.data);
          }
        }
      });
    }
  }, [kazoo_account]);

  const loadCatalog = catalogId => {
    setDataSourceLoading(true);
    const reqPayload = kazoo_account.data
      ? {
          account_id: kazoo_account.data.id,
          data: {
            account_id: kazoo_account.data.id,
            id: catalogId,
            skip: 0,
            count: 100000,
            filter: [],
          },
        }
      : {};
    isugdpNsi(reqPayload).then(respCurCalls => {
      if (respCurCalls.data) {
        console.log('respCurCalls.data.data');
        console.log(respCurCalls.data.data);
        setDataSource(respCurCalls.data.data);
        setDataSourceLoading(false);
      }
    });
  };

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      width: '75%',
      render: (text, record) =>
        record.name
          ? record.name
          : record.shortName
          ? record.shortName
          : record.feeType
          ? record.feeType
          : record.code
          ? record.code
          : record.id,
    },
    {
      title: 'Expiration date',
      dataIndex: 'expirationDate',
      key: 'expirationDate',
      align: 'center',
      render: text => (
        <Moment
          format="LL"
          style={moment().isBefore(text) ? { color: settings.primaryColor } : { color: 'yellow' }}
        >
          {text}
        </Moment>
      ),
    },
    {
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
    <PageHeaderWrapper
      title="Справочники ИС УЖДП"
      extra={[
        <Select
          key="isugdpselect"
          showSearch
          style={{ width: '35em' }}
          placeholder="Select catalog"
          optionFilterProp="children"
          onChange={event => {
            console.log(`onCahnge ${event}`);
            loadCatalog(event);
          }}
        >
          {catalogs.map(catalog => (
            <Option key={catalog.id} value={catalog.id}>
              {catalog.id}. {catalog.description}
            </Option>
          ))}
        </Select>,
      ]}
    >
      <Table
        dataSource={dataSource}
        rowKey="id"
        columns={columns}
        pagination={{ position: 'both' }}
        bordered
        loading={dataSourceLoading}
        //   onChange={}
        //      onChange={(pagination, filter, sorter, { currentDataSource }) => {
        //        this.setState({
        //          currentTableLength: currentDataSource.length,
        //          currentFilter: filter,
        //        });
        //      }
        //      }
        style={{ backgroundColor: 'white' }}
      />
    </PageHeaderWrapper>
  );
};

export default connect(({ settings, kazoo_account }) => ({
  settings,
  kazoo_account,
}))(ISUGDPCatalog);
