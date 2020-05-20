import React, { useState, useEffect, Fragment } from 'react';
import { formatMessage, connect } from 'umi';
import { Card, Switch, Table } from 'antd';
import { useMediaQuery } from 'react-responsive';
import Moment from 'react-moment';
import * as _ from 'lodash';
import { gregorianToDate } from 'onnet-portal/core/utils/subroutine';

import { EditOutlined } from '@ant-design/icons';
import { PageHeaderWrapper } from '@ant-design/pro-layout';
import { zbrtContainers } from '@/pages/brt-portal/services/zbrt';
import { cardProps } from 'onnet-portal/core/utils/props';
import styles from 'onnet-portal/core/style.less';
import HeaderSearch from 'onnet-portal/core/components/HeaderSearch';
import gh_styles from 'onnet-portal/core/components/HeaderSearch/globhead.less';
import ContainerDrawer from './ContainerDrawer';

const BRTContainers = props => {
  const [isPaginated, setIsPaginated] = useState({ position: 'bottom' });
  const [dataSource, setDataSource] = useState([]);
  const [dataCnts, setDataCnts] = useState([]);
  const [dataCntsQty, setDataCntsQty] = useState(0);
  const [isCntDrawerVisible, setIsCntDrawerVisible] = useState(false);
  const [selectedContainer, setSelectedContainer] = useState(false);
  const [dataSourceLoading, setDataSourceLoading] = useState(false);

  const { dispatch, settings, kz_account, brt_account } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });

  useEffect(() => {
      if (kz_account.data && brt_account.data) setContainersState();
  }, [kz_account, brt_account]);

  function setContainersState() {
    setDataSourceLoading(true);
    setDataCnts([]);
    setDataCntsQty(0);
    setDataSource([]);
    zbrtContainers({
      account_id: kz_account.data.id,
      cnt_lookup_key: "at_terminal",
      method: 'GET',
    })
      .then(resp => {
        console.log('zbrtContainers resp: ', resp);
        setDataCnts(resp.data);
        setDataCntsQty(resp.page_size);
        setDataSource(resp.data);
        setDataSourceLoading(false);
      })
      .catch(() => console.log('Oops errors!'));
  }

  const onSearchChange = value => {
    if (value.length > 1) {
      const searchRes = _.filter(dataCnts, o =>
        _.includes(_.toString(Object.values(o.container)).toLowerCase(), value.toLowerCase()),
      );
      setDataSource(searchRes);
    } else {
      setDataSource(dataCnts);
    }
  };

  const handlePagination = e => {
    if (e) {
      setIsPaginated({ position: 'bottom' });
    } else {
      setIsPaginated(false);
    }
  };

  const columns = [
    {
      title: formatMessage({ id: 'core.Container', defaultMessage: 'Container' }),
      dataIndex: 'cnt_name',
      key: 'cnt_name',
      render: (text, record) => (
        <div style={{ color: settings.primaryColor }} >{record.container.cnt_name}</div>),
    },
    {
      title: formatMessage({ id: 'core.ContainerSize', defaultMessage: 'Container Size' }),
      key: 'cnt_size',
      align: 'center',
      render: (text, record) => 
        `${record.container.cnt_length}"\n
         ${record.container.cnt_type} /\n
         ${record.container.iso_code}`,
      sorter: (a, b) => a.container.cnt_length - b.container.cnt_length,
    },
    {
      title: formatMessage({ id: 'core.AdmissionDate', defaultMessage: 'Admission date' }),
      dataIndex: 'created',
      key: 'created',
      align: 'center',
      render: text => <Moment format="YYYY-MM-DD HH:mm">{gregorianToDate(text)}</Moment>,
      sorter: (a, b) => a.created - b.created,
    },
    {
      title: formatMessage({ id: 'core.Weight', defaultMessage: 'Weight' }),
      align: 'center',
      children: [
        {
          title: formatMessage({ id: 'core.ContainerWeight',
                                 defaultMessage: 'Container'
                               }),
          key: 'tare_weight',
          align: 'center',
          render: (text, record) => (record.container.tare_weight),
          sorter: (a, b) => a.container.tare_weight - b.container.tare_weight,
        },
        {
          title: formatMessage({ id: 'core.NetWeight',
                                 defaultMessage: 'Net'
                               }),
          key: 'net_weight',
          align: 'center',
          render: (text, record) => (record.container.brutto_weight - record.container.tare_weight),
          sorter: (a, b) =>
            (a.container.brutto_weight - a.container.tare_weight)
            -
            (b.container.brutto_weight - b.container.tare_weight),
        },
        {
          title: formatMessage({ id: 'core.GrossWeight',
                                 defaultMessage: 'Gross'
                               }),
          key: 'gross_weight',
          align: 'center',
          render: (text, record) => (record.container.brutto_weight),
          sorter: (a, b) => a.container.brutto_weight - b.container.brutto_weight,
        },

      ],
    },
    {
      title: formatMessage({ id: 'core.WaggonNumber',
	                     defaultMessage: 'Car #'
                           }),
      key: 'car_number',
      align: 'center',
      render: (text, record) => (record.container.waggon_number),
    },
    {
      title: formatMessage({ id: 'core.TruckNumber',
	                     defaultMessage: 'Truck #'
                           }),
      key: 'truck_number',
      align: 'center',
      render: (text, record) => (record.container.car_number),
    },
    {
      title: formatMessage({ id: 'core.Driver',
	                     defaultMessage: 'Driver'
                           }),
      key: 'truck_driver',
      align: 'center',
      render: (text, record) => (record.container.car_driver),
    },
    {
      title: formatMessage({ id: 'core.Seals', defaultMessage: 'Seals' }),
      align: 'center',
      children: [
        {
          title: formatMessage({ id: 'core.CustomerSeal',
                                 defaultMessage: 'Customer'
                               }),
          key: 'customer_seal',
          align: 'center',
          render: (text, record) => record.container.seal_list ? record.container.seal_list.seal : null,
        },
        {
          title: formatMessage({ id: 'core.TerminalSeal',
                                 defaultMessage: 'Terminal'
                               }),
          key: 'terminal_seal',
          align: 'center',
          render: (text, record) => record.container.seal_list ? record.container.seal_list.terminal_seal : null,
        },
      ],
    },
    {
      title: formatMessage({ id: 'core.EmptyLoaded',
	                     defaultMessage: 'Empty/Loaded'
                           }),
      key: 'empty_loaded',
      align: 'center',
      render: (text, record) => 
	    (record.container.cnt_cargo_type == "E") ?
              formatMessage({ id: 'core.Empty', defaultMessage: 'Empty' })
            : formatMessage({ id: 'core.Loaded', defaultMessage: 'Loaded' }),
      filters: [
        {
          text: formatMessage({ id: 'core.Loaded', defaultMessage: 'Loaded' }),
          value: 'F',
        },
        {
          text: formatMessage({ id: 'core.Empty', defaultMessage: 'Empty' }),
          value: 'E',
        },
      ],
      onFilter: (value, record) => record.container.cnt_cargo_type.indexOf(value) === 0,
    },
    {
      title: formatMessage({ id: 'core.Destination',
	                     defaultMessage: 'Destination'
                           }),
      key: 'destination',
      align: 'center',
      render: (text, record) => (record.container.destination),
    },
  ];

  const onDrawerClose = () => {
    setIsCntDrawerVisible(false);
    setSelectedContainer(false);
  };

  if (!brt_account) return null;

  return (
    <PageHeaderWrapper
      title={
        brt_account.data
          ? brt_account.data.mdm_stakeholder.name
          : formatMessage({ id: 'menu.billing.accounts', defaultMessage: 'Accounts' })
      }
      subTitle={
        brt_account.data
          ? <>{formatMessage({
                        id: 'brt.Containers_at_terminal',
                        defaultMessage: "Containers at terminal",
              })}
              {' '}
              ({dataCntsQty})
            </>
          : null
      }
      key="pagewrapper"
    >
      {brt_account.data ? (
        <Fragment>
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
                  columns={columns}
                  pagination={isPaginated}
                  loading={dataSourceLoading}
		  bordered
                  size="small"
                  rowClassName={() => styles.cursorpointer}
                  rowKey={record => record.id}
                  onRow={(record, rowIndex) => {
                      return {
                              onClick: event => {
                                      setSelectedContainer(record);
                                      setIsCntDrawerVisible(true);
                              },
                      };
                  }}
                />
              }
            />
          </Card>
          <ContainerDrawer
            selectedContainer={selectedContainer}
            onDrawerClose={onDrawerClose}
            isCntDrawerVisible={isCntDrawerVisible}
          />
        </Fragment>
      ) : null
      }
    </PageHeaderWrapper>
  );
};

export default connect(
  ({ settings, kz_login, kz_account, brt_account }) => ({
    settings,
    kz_login,
    kz_account,
    brt_account,
  }),
)(BRTContainers);
