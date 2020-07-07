import React, { useState, useEffect, Fragment } from 'react';
import { useIntl, connect } from 'umi';
import { Card, Switch, Table } from 'antd';
import { useMediaQuery } from 'react-responsive';
import Moment from 'react-moment';
import * as _ from 'lodash';
import numeral from 'numeral';

import { PageHeaderWrapper } from '@ant-design/pro-layout';
import BRTChildFlush from '../components/BRTChildFlush';
import BRTChildSearch from '../components/BRTChildSearch';
import BRTChildrenTable from '../components/BRTChildrenTable';
import BRTMaskDropDown from '../components/BRTMaskDropDown';
import { zbrtsDailyFee } from '@/pages/brt-portal/services/zbrt';
import { cardProps } from 'onnet-portal/core/utils/props';
import styles from 'onnet-portal/core/style.less';
import HeaderSearch from 'onnet-portal/core/components/HeaderSearch';
import gh_styles from 'onnet-portal/core/components/HeaderSearch/globhead.less';
import { gregorianToDate } from 'onnet-portal/core/utils/subroutine';
import DownloadDailyFeeDoc from '../components/DownloadDailyFeeDoc';

const ServicesProvided = props => {
  const [isPaginated, setIsPaginated] = useState({ position: 'bottom' });
  const [dataSource, setDataSource] = useState([]);
  const [dataSales, setDataSales] = useState([]);
  const [dataSourceLoading, setDataSourceLoading] = useState(false);

  const { dispatch, kz_account, child_account, brt_child_account } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  useEffect(() => {
    if (kz_account.data) {
      if (child_account.data && brt_child_account.data) setSalesState();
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

  function setSalesState() {
    setDataSourceLoading(true);
    setDataSales([]);
    setDataSource([]);
    zbrtsDailyFee({
      account_id: child_account.data.id,
      method: 'GET',
    })
      .then(resp => {
        console.log('zbrtsDailyFee resp: ', resp);
        setDataSales(resp.data);
        setDataSource(resp.data);
        setDataSourceLoading(false);
      })
      .catch(() => console.log('Oops zbrtsDailyFee errors!'));
  }

  const onSearchChange = value => {
    console.log('Value: ', value);
    if (value.length > 1) {
      const searchRes = _.filter(dataSales, o =>
        _.includes(_.toString(Object.values(o)).toLowerCase(), value.toLowerCase()),
      );
      setDataSource(searchRes);
    } else {
      setDataSource(dataSales);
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
      title: formatMessage({ id: 'core.Date', defaultMessage: 'Date' }),
      dataIndex: 'date',
      key: 'date',
      render: text => <Moment format="YYYY-MM-DD">{gregorianToDate(text)}</Moment>,
    },
    {
      title: formatMessage({ id: 'core.Amount', defaultMessage: 'Amount' }),
      dataIndex: 'summ_money',
      key: 'summ_money',
      align: 'center',
      render: text => numeral(text).format('0,0.00').replace(/,/g,' '),
    },
    {
      title: formatMessage({ id: 'core.ProformaInvoice', defaultMessage: 'Proforma invoice' }),
      dataIndex: 'proforma_invoice',
      key: 'proforma_invoice',
      align: 'center',
      render: (text, record) =>
	    record.docs_attached?.proforma_invoice ?
	          <DownloadDailyFeeDoc
                    account_id={child_account.data.id}
                    doc_id={record.docs_attached?.proforma_invoice.doc_id}
                    filename={record.docs_attached?.proforma_invoice.doc_id}
                  />
                  : null,
    },
    {
      title: formatMessage({ id: 'core.DepartureRegistry', defaultMessage: 'Departure registry' }),
      dataIndex: 'departure_registry',
      key: 'departure_registry',
      align: 'center',
      render: (text, record) =>
	    record.docs_attached?.cnts_departure_registry ?
	          <DownloadDailyFeeDoc
                    account_id={child_account.data.id}
                    doc_id={record.docs_attached?.cnts_departure_registry.doc_id}
                    filename={record.docs_attached?.cnts_departure_registry.doc_id}
                  />
                  : null,
    },
    {
      title: formatMessage({ id: 'core.ArrivalRegistry', defaultMessage: 'Arrival registry' }),
      dataIndex: 'arrival_registry',
      key: 'arrival_registry',
      align: 'center',
      render: (text, record) =>
	    record.docs_attached?.cnts_arrival_registry ?
	          <DownloadDailyFeeDoc
                    account_id={child_account.data.id}
                    doc_id={record.docs_attached?.cnts_arrival_registry.doc_id}
                    filename={record.docs_attached?.cnts_arrival_registry.doc_id}
                  />
                  : null,

    },
    {
      title: formatMessage({ id: 'core.StorageRegistry', defaultMessage: 'Storage registry' }),
      dataIndex: 'storage_registry',
      key: 'storage_registry',
      align: 'center',
      render: (text, record) =>
	    record.docs_attached?.cnts_storage_registry ?
	          <DownloadDailyFeeDoc
                    account_id={child_account.data.id}
                    doc_id={record.docs_attached?.cnts_storage_registry.doc_id}
                    filename={record.docs_attached?.cnts_storage_registry.doc_id}
                  />
                  : null,

    },
  ];

  const expandedRowRender = record => {
    console.log('expandedRowTable record: ', record.fees);
    const cols = [
      {
        title: formatMessage({ id: 'core.Reason', defaultMessage: 'Reason' }),
        dataIndex: 'name',
        key: 'name',
        align: 'left',
      },
      {
        title: formatMessage({ id: 'core.Price', defaultMessage: 'Price' }),
        dataIndex: 'rate_money',
        key: 'rate_money',
        align: 'center',
        render: text => numeral(text).format('0,0.00').replace(/,/g,' '),
      },
      {
        title: formatMessage({ id: 'core.Quantity', defaultMessage: 'Quantity' }),
        dataIndex: 'quantity',
        key: 'quantity',
        align: 'center',
      },
      {
        title: formatMessage({ id: 'core.Amount', defaultMessage: 'Amount' }),
        dataIndex: 'cost_money',
        key: 'cost_money',
        align: 'center',
        render: text => numeral(text).format('0,0.00').replace(/,/g,' '),
      },
    ];
    return (
      <Table
        columns={cols}
        dataSource={record.fees}
        pagination={false}
        footer={() => <p />}
        bordered
        style={{ margin: '2em' }}
      />
    );
  };

  if (!brt_child_account) return null;

  return (
    <PageHeaderWrapper
      title={
        brt_child_account.data
          ? brt_child_account.data.mdm_stakeholder.name
          : formatMessage({ id: 'core.Services_provided', defaultMessage: 'Services provided' })
      }
      key="pagewrapper"
      extra={[
        <BRTChildFlush key="extraFlush" />,
        <BRTChildSearch key="extraSearch" />,
      ]}
    >
      {brt_child_account.data ? (
        <Fragment>
          <Card hoverable className={styles.card} {...cardProps}>
            <Card.Meta
              title={
                <Fragment>
                  {!isSmallDevice
                    ? formatMessage({
                        id: 'core.Daily_services',
                        defaultMessage: 'Daily services',
                      })
                    : null}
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
                  expandable={{ expandedRowRender }}
                />
              }
            />
          </Card>
        </Fragment>
      ) : (
        <BRTChildrenTable />
      )}
    </PageHeaderWrapper>
  );
};

export default connect(
  ({ kz_login, kz_account, kz_children, child_account, brt_child_account }) => ({
    kz_login,
    kz_account,
    kz_children,
    child_account,
    brt_child_account,
  }),
)(ServicesProvided);
