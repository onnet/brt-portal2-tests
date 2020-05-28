import React, { useEffect, useState, Fragment } from 'react';
import { useIntl, connect } from 'umi';
import { InfoCircleOutlined } from '@ant-design/icons';
import { Card, Switch, Select, Table } from 'antd';
import { PageHeaderWrapper } from '@ant-design/pro-layout';
import Moment from 'react-moment';
import moment from 'moment';
import { useMediaQuery } from 'react-responsive';
import { isugdpNsi, isugdpNsiMeta } from '../services/brt';
import HeaderSearch from 'onnet-portal/core/components/HeaderSearch';
import CatalogDrawer from './CatalogDrawer';
import gh_styles from 'onnet-portal/core/components/HeaderSearch/globhead.less';
import styles from 'onnet-portal/core/style.less';
import { cardProps } from 'onnet-portal/core/utils/props';

const { Option } = Select;

const ISUGDPCatalog = props => {
  const { settings, kz_account } = props;
  const { formatMessage } = useIntl();

  const [catalogs, setCatalogs] = useState([]);
  const [dataSource, setDataSource] = useState([]);
  const [dataOrig, setDataOrig] = useState([]);
  const [dataSourceLoading, setDataSourceLoading] = useState(false);
  const [isDrawerVisible, setIsDrawerVisible] = useState(false);
  const [selectedCatalog, setSelectedCatalog] = useState(false);
  const [isPaginated, setIsPaginated] = useState({ position: 'bottom' });

  useEffect(() => {
    if (kz_account.data) {
      isugdpNsiMeta({ account_id: kz_account.data.id }).then(respMeta => {
        console.log('respMeta');
        console.log(respMeta);
        if (respMeta) {
          if (respMeta.data) {
            setCatalogs(respMeta.data);
          }
        }
      });
    }
  }, [kz_account]);

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });

  const loadCatalog = catalogId => {
    setDataSourceLoading(true);
    const reqPayload = kz_account.data
      ? {
          account_id: kz_account.data.id,
          data: {
            account_id: kz_account.data.id,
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
        setDataOrig(respCurCalls.data.data);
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
          style={moment().isBefore(text) ?
		  { color: settings.primaryColor } :
		  { color: 'yellow' }}
        >
          {text}
        </Moment>
      ),
    },
  ];

  const onSearchChange = value => {
    if (value.length > 1) {
      const searchRes = _.filter(dataOrig, o =>
        _.includes(_.toString(Object.values(o)).toLowerCase(), value.toLowerCase()),
      );
      setDataSource(searchRes);
    } else {
      setDataSource(dataOrig);
    }
  };

  const handlePagination = e => {
    if (e) {
      setIsPaginated({ position: 'bottom' });
    } else {
      setIsPaginated(false);
    }
  };

  const onDrawerClose = () => {
    setIsDrawerVisible(false);
    setSelectedCatalog(false);
  };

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
          <Card hoverable className={styles.card} {...cardProps}>
            <Card.Meta
              title={
                <Fragment>
                  <HeaderSearch
                    className={`${gh_styles.action} ${gh_styles.search}`}
                    style={{ marginLeft: '0.5em', display: 'inline-flex' }}
                    onSearch={value => {
                      console.log('input', value);
                    }}
                    onChange={onSearchChange}
                  />
                  <p style={{ float: 'right', display: 'inline-flex' }}>
                    {!isSmallDevice
                      ? `${formatMessage({
                          id: 'core.pagination',
                          defaultMessage: 'pagination',
                        })}: `
                      : null}
                    <Switch
                      style={{ marginLeft: '1em', marginTop: '0.4em' }}
                      checked={!!isPaginated}
                      onChange={handlePagination}
                      size="small"
                    />
                  </p>
                </Fragment>
              }
              description={

      <Table
        dataSource={dataSource}
        rowKey="id"
        columns={columns}
        pagination={isPaginated}
        bordered
        loading={dataSourceLoading}
        onRow={(record, rowIndex) => {
            return {
                    onClick: event => {
                      const result = dataSource.find(({ id }) => id === record.id);
                      setSelectedCatalog(result);
                      setIsDrawerVisible(true);
                    },
            };
        }}
        rowClassName={() => styles.cursorpointer}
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
              }
            />
          </Card>

        <CatalogDrawer
          selectedCatalog={selectedCatalog}
          onDrawerClose={onDrawerClose}
          isDrawerVisible={isDrawerVisible}
        />
    </PageHeaderWrapper>
  );
};

export default connect(({ settings, kz_account }) => ({
  settings,
  kz_account,
}))(ISUGDPCatalog);
