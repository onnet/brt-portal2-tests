import React, { useState, useEffect, Fragment } from 'react';
import { formatMessage, connect } from 'umi';
import { Card, Switch, Table, DatePicker } from 'antd';
import { useMediaQuery } from 'react-responsive';
import Moment from 'react-moment';
import * as _ from 'lodash';
import { gregorianToDate } from 'onnet-portal/core/utils/subroutine';

import { EditOutlined } from '@ant-design/icons';
import { PageHeaderWrapper } from '@ant-design/pro-layout';
import BRTChildFlush from '../components/BRTChildFlush';
import BRTChildSearch from '../components/BRTChildSearch';
import BRTChildrenTable from '../components/BRTChildrenTable';
import BRTMaskDropDown from '../components/BRTMaskDropDown';
import { zbrtContainers } from '@/pages/brt-portal/services/zbrt';
import { cardProps } from 'onnet-portal/core/utils/props';
import styles from 'onnet-portal/core/style.less';
import HeaderSearch from 'onnet-portal/core/components/HeaderSearch';
import gh_styles from 'onnet-portal/core/components/HeaderSearch/globhead.less';
import ContainerDrawer from '../components/ContainerDrawer';

const { RangePicker } = DatePicker;

const BRTContainers = props => {
  const [isPaginated, setIsPaginated] = useState({ position: 'bottom' });
  const [dataSource, setDataSource] = useState([]);
  const [dataCnts, setDataCnts] = useState([]);
  const [dataCntsQty, setDataCntsQty] = useState(0);
  const [isCntDrawerVisible, setIsCntDrawerVisible] = useState(false);
  const [selectedContainer, setSelectedContainer] = useState(false);
  const [dataSourceLoading, setDataSourceLoading] = useState(false);

  const { dispatch, settings, kz_account, child_account, brt_child_account } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });

  useEffect(() => {
    if (kz_account.data) {
      if (child_account.data && brt_child_account.data) setContainersState();
      dispatch({
        type: 'kz_children/refresh',
        payload: { account_id: kz_account.data.id, method: 'GET' },
      });
      dispatch({
        type: 'brt_children/refresh',
        payload: { account_id: kz_account.data.id, method: 'GET' },
      });
    }
  }, [kz_account, brt_child_account, child_account]);

  function setContainersState() {
    setDataSourceLoading(true);
    setDataCnts([]);
    setDataCntsQty(0);
    setDataSource([]);
    zbrtContainers({
      account_id: child_account.data.id,
      cnt_lookup_key: "modb",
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
        <div
          style={{ color: settings.primaryColor }}
          onClick={() => {
            console.log('onClick record: ', record);
            setSelectedContainer(record);
            setIsCntDrawerVisible(true);
          }}
        >{record.container.cnt_name}</div>
      ),
    },
    {
      title: formatMessage({ id: 'core.ArrivalDate', defaultMessage: 'Arrival date' }),
      dataIndex: 'created',
      key: 'created',
      render: text => <Moment format="YYYY-MM-DD HH:mm">{gregorianToDate(text)}</Moment>,
    },
    {
      title: formatMessage({ id: 'core.LastOperation', defaultMessage: 'Last operation' }),
      dataIndex: 'modified',
      key: 'modified',
      render: text => <Moment format="YYYY-MM-DD HH:mm">{gregorianToDate(text)}</Moment>,
    },
    {
      title: formatMessage({ id: 'core.ContainerType', defaultMessage: 'Container type' }),
      dataIndex: 'cnt_type',
      key: 'cnt_type',
      align: 'center',
      render: (text, record) => (record.container.cnt_type),
    },
    {
      title: formatMessage({ id: 'core.ISOcode',
	                     defaultMessage: 'ISO code'
                           }),
      dataIndex: 'cnt_iso_code',
      key: 'cnt_iso_code',
      align: 'center',
      render: (text, record) => (record.container.iso_code),
    },
    {
      title: formatMessage({ id: 'core.netto_weight',
	                     defaultMessage: 'Net weight'
                           }),
      dataIndex: 'cnt_netto_weight',
      key: 'cnt_netto_weight',
      align: 'center',
      render: (text, record) => (record.container.netto_weight),
    },
  ];

  const onDrawerClose = () => {
    setIsCntDrawerVisible(false);
    setSelectedContainer(false);
  };

function onChange(value, dateString) {
  console.log('Selected Time: ', value);
  console.log('Formatted Selected Time: ', dateString);
}

function onOk(value) {
  console.log('onOk: ', value);
}

  return (
    <PageHeaderWrapper
      title={
        brt_child_account.data
          ? brt_child_account.data.mdm_stakeholder.name
          : formatMessage({ id: 'menu.billing.accounts', defaultMessage: 'Accounts' })
      }
      subTitle={
        brt_child_account.data
          ? <>{formatMessage({
                        id: 'brt.Sent_containers',
                        defaultMessage: "Sent containers",
              })}
	      {' '}
	      ({dataCntsQty})
	    </>
          : null
      }
      key="pagewrapper"
      extra=
        {!isSmallDevice ?
             [ <BRTChildFlush key="extraFlush" />,
               <BRTChildSearch key="extraSearch" />,
             ] :
             [ <BRTChildFlush key="extraFlush" />, ]

        }
    >
      {brt_child_account.data ? (
        <Fragment>
          <Card hoverable className={styles.card} {...cardProps}>
            <Card.Meta
              title={
                <Fragment>
                  {!isSmallDevice
                    ? <RangePicker onChange={onChange} />
                    : null
		  }
                  <HeaderSearch
                    className={`${gh_styles.action} ${gh_styles.search}`}
                    style={{ marginLeft: '1em', display: 'inline-flex' }}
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
                  size="small"
                  rowKey={record => record.id}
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
      ) : (
        <BRTChildrenTable />
      )}
    </PageHeaderWrapper>
  );
};

export default connect(
  ({ settings, kz_login, kz_account, kz_children, child_account, brt_child_account }) => ({
    settings,
    kz_login,
    kz_account,
    kz_children,
    child_account,
    brt_child_account,
  }),
)(BRTContainers);
