import { CheckOutlined } from '@ant-design/icons';
import { Card, DatePicker, Switch, Table } from 'antd';
import dayjs from 'dayjs';
import quarterOfYear from 'dayjs/plugin/quarterOfYear';
import * as _ from 'lodash';
import numeral from 'numeral';
import { Fragment, useEffect, useState } from 'react';
import Moment from 'react-moment';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';

import HeaderSearch from '@/pages/brt-portal/components/header-search';
import gh_styles from '@/pages/brt-portal/components/header-search/globhead.less';
import { zbrtsDailyFee } from '@/pages/brt-portal/services/zbrt';
import styles from '@/pages/brt-portal/style.less';
import { cardProps } from '@/pages/brt-portal/utils/props';
import { dateToGregorian, gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import { PageContainer } from '@ant-design/pro-components';
import BRTChildrenTable from '../../components/brt-children-table';
import DownloadDailyFeeCSV from '../../components/download-daily-fee-csv';
import DownloadDailyFeeDoc from '../../components/download-daily-fee-doc';
import PageContainerExtra from '../../components/page-container-extra';

const { RangePicker } = DatePicker;
dayjs.extend(quarterOfYear);

const ServicesProvided = (props) => {
  const [isPaginated, setIsPaginated] = useState({
    position: 'bottom',
    defaultPageSize: 31,
    showSizeChanger: true,
    pageSizeOptions: ['31', '62', '100'],
  });
  const [dataSource, setDataSource] = useState([]);
  const [dataSales, setDataSales] = useState([]);
  const [dataSourceLoading, setDataSourceLoading] = useState(false);
  const [createdFrom, setCreatedFrom] = useState(dayjs().subtract(7, 'days').startOf('quarter'));
  const [createdTo, setCreatedTo] = useState(dayjs().subtract(7, 'days').endOf('quarter'));
  // const [createdFrom, setCreatedFrom] = useState(dayjs().subtract(1, 'months').startOf('quarter'));
  // const [createdTo, setCreatedTo] = useState(dayjs().subtract(1, 'months').endOf('quarter'));
  //  const [createdFrom, setCreatedFrom] = useState(dayjs().subtract(1, 'weeks').startOf('day'));
  //  const [createdTo, setCreatedTo] = useState(dayjs().endOf('day'));

  const { settings, kz_account, brt_account } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  useEffect(() => {
    if (kz_account.data) {
      if (kz_account.data && brt_account.data) SetSalesState();
    }
  }, [kz_account, brt_account, createdTo, createdFrom]);

  function SetSalesState() {
    setDataSourceLoading(true);
    setDataSales([]);
    setDataSource([]);
    zbrtsDailyFee({
      account_id: kz_account?.data?.id,
      created_from: dateToGregorian(createdFrom.add(3, 'hours').toDate()),
      created_to: dateToGregorian(createdTo.add(3, 'hours').toDate()),
      method: 'GET',
    })
      .then((resp) => {
        console.log('zbrtsDailyFee resp: ', resp);
        setDataSales(resp.data);
        setDataSource(resp.data);
        setDataSourceLoading(false);
      })
      .catch(() => console.log('Oops zbrtsDailyFee errors!'));
  }

  const onSearchChange = (value) => {
    console.log('Value: ', value);
    if (value.length > 1) {
      const searchRes = _.filter(dataSales, (o) =>
        _.includes(_.toString(Object.values(o)).toLowerCase(), value.toLowerCase()),
      );
      setDataSource(searchRes);
    } else {
      setDataSource(dataSales);
    }
  };

  const handlePagination = (e) => {
    if (e) {
      setIsPaginated({ position: 'bottom' });
    } else {
      setIsPaginated(false);
    }
  };

  function onMonthChange(value) {
    if (value) {
      console.log('onMonthChange value: ~p', value);
      console.log('onMonthChange startOf: ~p', value.startOf('month'));
      console.log('onMonthChange endOf: ~p', value.endOf('month'));
      console.log('onMonthChange startOf: ~p', value.startOf('month'));
      console.log('onMonthChange endOf: ~p', value.endOf('month'));
      setCreatedFrom(value.clone().startOf('month'));
      setCreatedTo(value.clone().endOf('month'));
    }
  }

  function onQuarterChange(value) {
    if (value) {
      console.log('onQuarterChange value: ~p', value);
      console.log('onQuarterChange startOf: ~p', value.startOf('quarter'));
      console.log('onQuarterChange endOf: ~p', value.endOf('quarter'));
      setCreatedFrom(value.clone().startOf('quarter'));
      setCreatedTo(value.clone().endOf('quarter'));
    }
  }

  const columns = [
    {
      title: formatMessage({ id: 'core.Date', defaultMessage: 'Date' }),
      dataIndex: 'doc_date',
      key: 'doc_date',
      align: 'center',
      sorter: (a, b) => {
        if (a.doc_date && b.doc_date) {
          return a.doc_date - b.doc_date;
        }
        if (a.doc_date) {
          return 1;
        }
        if (b.doc_date) {
          return -1;
        }
        return 0;
      },
      sortDirections: ['descend', 'ascend', 'descend'],
      defaultSortOrder: 'descend',
      render: (text, record) =>
        record?.doc_date_iso ? (
          <Moment format="YYYY-MM-DD">{record?.doc_date_iso}</Moment>
        ) : (
          <Moment format="YYYY-MM-DD">{gregorianToDate(record?.date)}</Moment>
        ),
    },
    {
      title: formatMessage({ id: 'core.Amount', defaultMessage: 'Amount' }),
      dataIndex: 'summ_money',
      key: 'summ_money',
      align: 'center',
      render: (text, record) =>
        !record.hide_from_customers ? numeral(text).format('0,0.00').replace(/,/g, ' ') : 'xxx',
    },
    /*  {
      title: formatMessage({ id: 'core.ProformaInvoice', defaultMessage: 'Proforma invoice' }),
      dataIndex: 'proforma_invoice',
      key: 'proforma_invoice',
      align: 'center',
      render: (text, record) =>
        record.docs_attached?.proforma_invoice ? (
          <DownloadDailyFeeDoc
            account_id={kz_account?.data?.id}
            doc_id={record.docs_attached?.proforma_invoice?.doc_id}
            filename={record.docs_attached?.proforma_invoice?.doc_id}
          />
        ) : null,
    }, */
    {
      title: formatMessage({ id: 'core.ServicesReport', defaultMessage: 'Services report' }),
      dataIndex: 'account_services_report',
      key: 'account_services_report',
      align: 'center',
      render: (text, record) =>
        record.docs_attached?.account_services_report && !record.hide_from_customers ? (
          <DownloadDailyFeeDoc
            account_id={kz_account?.data?.id}
            doc_id={record?.id}
            filename={record.docs_attached?.account_services_report?.doc_id}
          />
        ) : null,
    },
    {
      title: formatMessage({ id: 'core.DepartureRegistry', defaultMessage: 'Departure registry' }),
      dataIndex: 'departure_registry',
      key: 'departure_registry',
      align: 'center',
      render: (text, record) =>
        record.docs_attached?.cnts_departure_registry && !record.hide_from_customers ? (
          <span>
            {record?.docs_attached?.cnts_departure_registry?.csv_ledgers ? (
              <DownloadDailyFeeCSV
                account_id={kz_account?.data?.id}
                doc_id={record?.id}
                registry_type="cnts_departure_registry"
                filename="cnts_departure_registry.csv"
              />
            ) : null}
            {formatMessage({ id: 'core.number_sign', defaultMessage: '#' })}{' '}
            {record?.docs_attached?.cnts_departure_registry?.doc_number}
            <DownloadDailyFeeDoc
              account_id={kz_account?.data?.id}
              doc_id={record?.id}
              filename={record.docs_attached?.cnts_departure_registry?.doc_id}
            />
          </span>
        ) : null,
    },
    {
      title: formatMessage({ id: 'core.ArrivalRegistry', defaultMessage: 'Arrival registry' }),
      dataIndex: 'arrival_registry',
      key: 'arrival_registry',
      align: 'center',
      render: (text, record) =>
        record.docs_attached?.cnts_arrival_registry && !record.hide_from_customers ? (
          <span>
            {record?.docs_attached?.cnts_arrival_registry?.csv_ledgers ? (
              <DownloadDailyFeeCSV
                account_id={kz_account?.data?.id}
                doc_id={record?.id}
                registry_type="cnts_arrival_registry"
                filename="cnts_arrival_registry.csv"
              />
            ) : null}
            {formatMessage({ id: 'core.number_sign', defaultMessage: '#' })}{' '}
            {record?.docs_attached?.cnts_arrival_registry?.doc_number}
            <DownloadDailyFeeDoc
              account_id={kz_account?.data?.id}
              doc_id={record?.id}
              filename={record.docs_attached?.cnts_arrival_registry?.doc_id}
            />
          </span>
        ) : null,
    },
    {
      title: formatMessage({ id: 'core.StorageRegistry', defaultMessage: 'Storage registry' }),
      dataIndex: 'storage_registry',
      key: 'storage_registry',
      align: 'center',
      render: (text, record) =>
        record.docs_attached?.cnts_storage_registry && !record.hide_from_customers ? (
          <span>
            {record?.docs_attached?.cnts_storage_registry?.csv_ledgers ? (
              <DownloadDailyFeeCSV
                account_id={kz_account?.data?.id}
                doc_id={record?.id}
                registry_type="cnts_storage_registry"
                filename="cnts_storage_registry.csv"
              />
            ) : null}
            {formatMessage({ id: 'core.number_sign', defaultMessage: '#' })}{' '}
            {record?.docs_attached?.cnts_storage_registry?.doc_number}
            <DownloadDailyFeeDoc
              account_id={kz_account?.data?.id}
              doc_id={record?.id}
              filename={record.docs_attached?.cnts_storage_registry?.doc_id}
            />
          </span>
        ) : null,
    },
    {
      title: formatMessage({
        id: 'core.OtherServicesRegistry',
        defaultMessage: 'Other services registry',
      }),
      dataIndex: 'other_services_registry',
      key: 'other_services_registry',
      align: 'center',
      render: (text, record) =>
        record?.docs_attached?.other_services_registry && !record.hide_from_customers ? (
          <span>
            {record?.docs_attached?.other_services_registry?.csv_ledgers ? (
              <DownloadDailyFeeCSV
                account_id={kz_account?.data?.id}
                doc_id={record?.id}
                registry_type="other_services_registry"
                filename="other_services_registry.csv"
              />
            ) : null}
            {formatMessage({ id: 'core.number_sign', defaultMessage: '#' })}{' '}
            {record?.docs_attached?.other_services_registry?.doc_number}
            <DownloadDailyFeeDoc
              account_id={kz_account?.data?.id}
              doc_id={record?.id}
              filename={record?.docs_attached?.other_services_registry?.doc_id}
            />
          </span>
        ) : null,
    },
    {
      title: formatMessage({ id: 'core.1c_approved', defaultMessage: '1C approved' }),
      dataIndex: 'btn_1c_approved',
      key: 'btn_1c_approved',
      align: 'center',
      render: (text, record) =>
        record?.held?.toString() === 'true' ? (
          <CheckOutlined style={{ color: settings.primaryColor }} />
        ) : null,
    },
  ];

  const expandedRowRender = (record) => {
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
        render: (text) => numeral(text).format('0,0.00').replace(/,/g, ' '),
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
        render: (text) => numeral(text).format('0,0.00').replace(/,/g, ' '),
      },
    ];
    return (
      <Table
        columns={cols}
        dataSource={record.fees}
        pagination={false}
        rowKey="nomenclature_key"
        footer={() => <p />}
        bordered
        style={{ margin: '2em' }}
      />
    );
  };

  if (!brt_account) return null;

  return (
    <PageContainer
      breadcrumb={false}
      title={
        brt_account.data
          ? brt_account?.data?.mdm_stakeholder?.name
          : formatMessage({ id: 'core.Services_provided', defaultMessage: 'Services provided' })
      }
      extra={<PageContainerExtra />}
      key="pagewrapper"
    >
      {brt_account.data ? (
        <Card hoverable className={styles.card} {...cardProps}>
          <Card.Meta
            title={
              <Fragment>
                {!isSmallDevice ? (
                  <>
                    {formatMessage({
                      id: 'core.Daily_services',
                      defaultMessage: 'Daily services',
                    })}{' '}
                    <DatePicker
                      style={{ marginLeft: '1em' }}
                      onChange={onQuarterChange}
                      picker="quarter"
                    />
                    <DatePicker
                      style={{ marginLeft: '1em' }}
                      onChange={onMonthChange}
                      picker="month"
                    />
                  </>
                ) : null}
                <HeaderSearch
                  className={`${gh_styles.action} ${gh_styles.search}`}
                  style={{ marginLeft: '1em', display: 'inline-flex' }}
                  onSearch={(value) => {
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
                rowKey={(record) => record.id}
                expandable={{ expandedRowRender }}
                rowExpandable={(record) => !record.hide_from_customers}
              />
            }
          />
        </Card>
      ) : (
        <BRTChildrenTable />
      )}
    </PageContainer>
  );
};

export default connect(({ settings, kz_login, kz_account, brt_account }) => ({
  settings,
  kz_login,
  kz_account,
  brt_account,
}))(ServicesProvided);
