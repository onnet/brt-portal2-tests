import React, { useState, useEffect, Fragment } from 'react';
import { formatMessage, connect } from 'umi';
import { Card, Switch, Table, DatePicker } from 'antd';
import { useMediaQuery } from 'react-responsive';
import Moment from 'react-moment';
import moment from 'moment';
import * as _ from 'lodash';
import { gregorianToDate, dateToGregorian } from 'onnet-portal/core/utils/subroutine';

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
import { columns_imp } from './colunms_sent';

const { RangePicker } = DatePicker;

const BRTContainers = props => {
  const [isPaginated, setIsPaginated] = useState({ position: 'bottom' });
  const [dataSource, setDataSource] = useState([]);
  const [dataCnts, setDataCnts] = useState([]);
  const [dataCntsQty, setDataCntsQty] = useState(0);
  const [createdFrom, setCreatedFrom] = useState(moment().subtract(1, 'months').startOf('day'));
  const [createdTo, setCreatedTo] = useState(moment().endOf('day'));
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
  }, [kz_account, brt_child_account, child_account, createdTo, createdFrom]);

  function setContainersState() {
    setDataSourceLoading(true);
    setDataCnts([]);
    setDataCntsQty(0);
    setDataSource([]);
    zbrtContainers({
      account_id: child_account.data.id,
      cnt_lookup_key: "modb",
      created_to: dateToGregorian(createdTo.toDate()),
      created_from: dateToGregorian(createdFrom.toDate()),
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
        _.includes(_.toString(Object.values(o.container)).toLowerCase(),
		   value.toLowerCase()
	          ),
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
        <div style={{ color: settings.primaryColor }} >{record.container.cnt_name}</div>
      ),
    },
    {
      title: formatMessage({ id: 'core.ContainerSize', defaultMessage: 'Container size' }),
      dataIndex: 'cnt_size',
      key: 'cnt_size',
      align: 'center',
      render: (text, record) => `${record.container.cnt_length}"\n
	                         ${record.container.cnt_type} /\n
	                         ${record.container.iso_code}`,
    },
    {
      title: formatMessage({ id: 'core.ArrivalDate', defaultMessage: 'Arrival date' }),
      dataIndex: 'created',
      key: 'created',
      render: text => <Moment format="YYYY-MM-DD HH:mm">{gregorianToDate(text)}</Moment>,
    },
    {
      title: formatMessage({ id: 'core.DepartureDate', defaultMessage: 'Departure date' }),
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

  function onRangeChange(value, dateString) {
    value ? setCreatedFrom(value[0]) : null;
    value ? setCreatedTo(value[1]) : null;
  }

  if (!brt_child_account) return null;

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
      extra={[<BRTChildFlush key="extraFlush" />,]}
    >
      {brt_child_account.data ? (
        <Fragment>
          <Card hoverable className={styles.card} {...cardProps}>
            <Card.Meta
              title={
                <Fragment>
                  {!isSmallDevice
                    ? <>
			{formatMessage({ id: 'core.DepartureDate', defaultMessage: 'Departure Date' })}
                        {' '}
                        <RangePicker
			  format='DD.MM.YYYY'
                          style={{ marginLeft: '1em', display: 'inline-flex' }}
                          onChange={onRangeChange}
                          defaultValue={[createdFrom, createdTo]}
                        />
                      </>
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
                  columns={columns_imp}
                  pagination={isPaginated}
                  loading={dataSourceLoading}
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
