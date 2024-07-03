import {
  CheckOutlined,
  ClearOutlined,
  DeleteOutlined,
  EditOutlined,
  EyeInvisibleOutlined,
  EyeOutlined,
  ReloadOutlined,
  SendOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import {
  Button,
  Card,
  DatePicker,
  Flex,
  Input,
  Popconfirm,
  Popover,
  Select,
  Space,
  Switch,
  Table,
  Tooltip,
  message,
} from 'antd';
import dayjs from 'dayjs';
import quarterOfYear from 'dayjs/plugin/quarterOfYear';
import * as _ from 'lodash';
import numeral from 'numeral';
import { Fragment, useEffect, useRef, useState } from 'react';
import Moment from 'react-moment';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';
import PageContainerExtra from '../components/PageContainerExtra';
import PageContainerSubTitle from '../components/PageContainerSubTitle';
import ExpandedRowRender from './expandedRowRender';

import HeaderSearch from '@/pages/brt-portal/components/HeaderSearch';
import gh_styles from '@/pages/brt-portal/components/HeaderSearch/globhead.less';
import {
  zbrtDailyFeeHideFromCustomers,
  zbrtDailyFeeManualServicesOnly,
  zbrtDailyFeeNoOtherServicesCalc,
  zbrtDailyFeeNoSetOfServicesCalc,
  zbrtDailyFeeNoStorageServicesCalc,
  zbrtDailyFeeTo1C,
  zbrtDailyFeeToDv,
  zbrtsDailyFee,
  zbrtsDailyFeeDoc,
} from '@/pages/brt-portal/services/zbrt';
import styles from '@/pages/brt-portal/style.less';
import { cardProps } from '@/pages/brt-portal/utils/props';
import { dateToGregorian, gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import { PageContainer } from '@ant-design/pro-components';
import BRTChildrenTable from '../components/BRTChildrenTable';
import DownloadDailyFeeCSV from '../components/DownloadDailyFeeCSV';
import DownloadDailyFeeDoc from '../components/DownloadDailyFeeDoc';
import OneTimeSvcDrawer from './OneTimeSvcDrawer';

const { RangePicker } = DatePicker;
dayjs.extend(quarterOfYear);

const ServicesProvided = (props) => {
  const paginationJObj = {
    position: 'bottom',
    defaultPageSize: 31,
    showSizeChanger: true,
    pageSizeOptions: ['31', '62', '100'],
  };
  const [isPaginated, setIsPaginated] = useState(paginationJObj);
  const [dataSource, setDataSource] = useState([]);
  const [dataSales, setDataSales] = useState([]);
  const [dataSourceLoading, setDataSourceLoading] = useState(false);
  const [expDataSourceLoading, setExpDataSourceLoading] = useState(false);
  const [createdFrom, setCreatedFrom] = useState(dayjs().subtract(7, 'days').startOf('quarter'));
  const [createdTo, setCreatedTo] = useState(dayjs().subtract(7, 'days').endOf('quarter'));
  //  const [createdFrom, setCreatedFrom] = useState(dayjs().subtract(1, 'months').startOf('day'));
  //  const [createdTo, setCreatedTo] = useState(dayjs().endOf('day'));
  const [isOneTimeSvcDrawerVisible, setIsOneTimeSvcDrawerVisible] = useState(false);
  const [dailyFeeDocId, setDailyFeeDocId] = useState(false);
  const [dailyFeeDocDate, setDailyFeeDocDate] = useState(false);

  const [otsdCreatedFrom, setOtsdCreatedFrom] = useState(
    dayjs().subtract(2, 'days').startOf('day'),
  );
  const [otsdCreatedTo, setOtsdCreatedTo] = useState(dayjs().add(27, 'days').endOf('day'));
  const [otsdToday, setOtsdToday] = useState(dayjs().endOf('day'));

  const { dispatch, settings, kz_account, child_account, brt_child_account, authority } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  const childFnRef = useRef();

  useEffect(() => {
    if (kz_account.data) {
      if (child_account.data && brt_child_account.data) SetSalesState();
      dispatch({
        type: 'kz_children/refresh',
        payload: { account_id: kz_account?.data?.id, method: 'GET' },
      });
      dispatch({
        type: 'brt_children/refresh',
        payload: { account_id: kz_account?.data?.id, method: 'GET' },
      });
    }
  }, [kz_account, brt_child_account, child_account, createdTo, createdFrom, authority]);

  function SetSalesState() {
    setDataSourceLoading(true);
    //    setDataSales([]);
    //    setDataSource([]);
    console.log('SetSalesState createdFrom: ', createdFrom);
    console.log("SetSalesState createdFrom.add(3, 'hours'): ", createdFrom.add(3, 'hours'));
    console.log('SetSalesState createdTo: ', createdTo);
    console.log("SetSalesState createdTo.add(3, 'hours'): ", createdTo.add(3, 'hours'));
    zbrtsDailyFee({
      account_id: child_account?.data?.id,
      created_from: dateToGregorian(createdFrom.add(3, 'hours').toDate()),
      created_to: dateToGregorian(createdTo.add(3, 'hours').toDate()),
      method: 'GET',
    })
      .then((resp) => {
        console.log('zbrtsDailyFee resp: ', resp);
        setDataSales(resp.data);
        setDataSource(resp.data);
        setDataSourceLoading(false);
        setExpDataSourceLoading(false);
        setOneTimeSvcDrawerLedgersState();
      })
      .catch(() => console.log('Oops zbrtsDailyFee errors!'));
  }

  const btn_dv_clicked = (value) => {
    console.log('Daily fee doc id: ', value);
    zbrtDailyFeeToDv({
      account_id: child_account?.data?.id,
      daily_fee_doc_id: value,
      method: 'GET',
    })
      .then(() => {
        SetSalesState();
      })
      .catch(() => console.log('Oops zbrtDailyFeeToDv errors!'));
  };

  const btn_1c_clicked = (value) => {
    console.log('Daily fee doc id: ', value);
    zbrtDailyFeeTo1C({
      account_id: child_account?.data?.id,
      daily_fee_doc_id: value,
      method: 'GET',
    })
      .then(() => {
        SetSalesState();
      })
      .catch(() => console.log('Oops zbrtDailyFeeTo1C errors!'));
  };

  const setOneTimeSvcDrawerLedgersState = (crfrom, crto) => {
    if (childFnRef?.current) {
      childFnRef.current(crfrom, crto);
    }
  };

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
      setIsPaginated(paginationJObj);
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
      title: formatMessage({ id: 'core.Contract', defaultMessage: 'Contract' }),
      dataIndex: 'doc_contract',
      key: 'doc_contract',
      render: (text, record) =>
        record?.doc_contract ? <span>{record?.doc_contract.name}</span> : null,
    },
    {
      title: formatMessage({ id: 'core.Amount', defaultMessage: 'Amount' }),
      dataIndex: 'summ_money',
      key: 'summ_money',
      align: 'center',
      render: (text) => numeral(text).format('0,0.00').replace(/,/g, ' '),
    },
    /*   {
      title: formatMessage({ id: 'core.ProformaInvoice', defaultMessage: 'Proforma invoice' }),
      dataIndex: 'proforma_invoice',
      key: 'proforma_invoice',
      align: 'center',
      render: (text, record) =>
        record?.docs_attached?.proforma_invoice ? (
          <DownloadDailyFeeDoc
            account_id={child_account?.data?.id}
            doc_id={record?.id}
            filename={record?.docs_attached?.proforma_invoice.doc_id}
          />
        ) : null,
    }, */
    {
      title: formatMessage({ id: 'core.ServicesReport', defaultMessage: 'Services report' }),
      dataIndex: 'account_services_report',
      key: 'account_services_report',
      align: 'center',
      render: (text, record) =>
        record?.docs_attached?.account_services_report ? (
          <span>
            {formatMessage({ id: 'core.number_sign', defaultMessage: '#' })}{' '}
            {record?.docs_attached?.account_services_report?.doc_number}
            <DownloadDailyFeeDoc
              account_id={child_account?.data?.id}
              doc_id={record?.id}
              filename={record?.docs_attached?.account_services_report.doc_id}
            />
          </span>
        ) : null,
    },
    {
      title: formatMessage({ id: 'core.DepartureRegistry', defaultMessage: 'Departure registry' }),
      dataIndex: 'departure_registry',
      key: 'departure_registry',
      align: 'center',
      render: (text, record) =>
        record?.docs_attached?.cnts_departure_registry ? (
          <span>
            {record?.docs_attached?.cnts_departure_registry?.csv_ledgers ? (
              <DownloadDailyFeeCSV
                account_id={child_account?.data?.id}
                doc_id={record?.id}
                registry_type="cnts_departure_registry"
                filename="cnts_departure_registry.csv"
              />
            ) : null}
            {formatMessage({ id: 'core.number_sign', defaultMessage: '#' })}{' '}
            {record?.docs_attached?.cnts_departure_registry?.doc_number}
            <DownloadDailyFeeDoc
              account_id={child_account?.data?.id}
              doc_id={record?.id}
              filename={record?.docs_attached?.cnts_departure_registry.doc_id}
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
        record?.docs_attached?.cnts_arrival_registry ? (
          <span>
            {record?.docs_attached?.cnts_arrival_registry?.csv_ledgers ? (
              <DownloadDailyFeeCSV
                account_id={child_account?.data?.id}
                doc_id={record?.id}
                registry_type="cnts_arrival_registry"
                filename="cnts_arrival_registry.csv"
              />
            ) : null}
            {formatMessage({ id: 'core.number_sign', defaultMessage: '#' })}{' '}
            {record?.docs_attached?.cnts_arrival_registry?.doc_number}
            <DownloadDailyFeeDoc
              account_id={child_account?.data?.id}
              doc_id={record?.id}
              filename={record?.docs_attached?.cnts_arrival_registry.doc_id}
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
        record?.docs_attached?.cnts_storage_registry ? (
          <span>
            {record?.docs_attached?.cnts_storage_registry?.csv_ledgers ? (
              <DownloadDailyFeeCSV
                account_id={child_account?.data?.id}
                doc_id={record?.id}
                registry_type="cnts_storage_registry"
                filename="cnts_storage_registry.csv"
              />
            ) : null}
            {formatMessage({ id: 'core.number_sign', defaultMessage: '#' })}{' '}
            {record?.docs_attached?.cnts_storage_registry?.doc_number}
            <DownloadDailyFeeDoc
              account_id={child_account?.data?.id}
              doc_id={record?.id}
              filename={record?.docs_attached?.cnts_storage_registry?.doc_id}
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
        record?.docs_attached?.other_services_registry ? (
          <span>
            {record?.docs_attached?.other_services_registry?.csv_ledgers ? (
              <DownloadDailyFeeCSV
                account_id={child_account?.data?.id}
                doc_id={record?.id}
                registry_type="other_services_registry"
                filename="other_services_registry.csv"
              />
            ) : null}
            {formatMessage({ id: 'core.number_sign', defaultMessage: '#' })}{' '}
            {record?.docs_attached?.other_services_registry?.doc_number}
            <DownloadDailyFeeDoc
              account_id={child_account?.data?.id}
              doc_id={record?.id}
              filename={record?.docs_attached?.other_services_registry?.doc_id}
            />
          </span>
        ) : null,
    },
    {
      title: formatMessage({ id: 'core.Docsvision', defaultMessage: 'Docsvision' }),
      dataIndex: 'btn_dv',
      key: 'btn_dv',
      align: 'center',
      render: (text, record) =>
        record?.docs_attached?.account_services_report ? (
          record?.docs_attached?.account_services_report?.pvt_modified <
            record?.dv_account_services_report_sent_ts ||
          record?.docs_attached?.account_services_report?.pvt_modified <
            record?.dv_docs_pack_sent_ts ? (
            <Tooltip
              placement="bottom"
              title={
                <Moment format="YYYY-MM-DD HH:mm">
                  {gregorianToDate(
                    record?.dv_account_services_report_sent_ts
                      ? record?.dv_account_services_report_sent_ts
                      : record?.dv_docs_pack_sent_ts,
                  )}
                </Moment>
              }
              arrow={{ pointAtCenter: true }}
              color={settings.primaryColor}
            >
              <CheckOutlined style={{ color: settings.primaryColor }} />
            </Tooltip>
          ) : authority?.currentAuthority?.includes('send_registry_outside') ? (
            <Popconfirm
              title={`${formatMessage({
                id: 'core.SendToDv',
                defaultMessage: 'Send reports to Docsvision',
              })}?`}
              okText={formatMessage({ id: 'core.Send_btn', defaultMessage: 'Send' })}
              cancelText={formatMessage({ id: 'core.Cancel', defaultMessage: 'Cancel' })}
              onConfirm={() => {
                btn_dv_clicked(record?.id);
              }}
            >
              <Tooltip
                placement="left"
                title={formatMessage({ id: 'core.send_btn', defaultMessage: 'send' })}
                arrow={{ pointAtCenter: true }}
                color={
                  record?.dv_account_services_report_sent_ts
                    ? settings.secondaryColor
                    : settings.primaryColor
                }
              >
                <Button
                  danger
                  type="link"
                  size="small"
                  icon={
                    <SendOutlined
                      style={{
                        color:
                          record?.dv_account_services_report_sent_ts || record?.dv_docs_pack_sent_ts
                            ? settings.secondaryColor
                            : settings.primaryColor,
                      }}
                    />
                  }
                />
              </Tooltip>
            </Popconfirm>
          ) : null
        ) : null,
    },
    {
      title: '1C',
      dataIndex: 'btn_1c',
      key: 'btn_1c',
      align: 'center',
      render: (text, record) => (
        <Fragment>
          {record?.docs_attached?.account_services_report ? (
            record?.docs_attached?.account_services_report?.pvt_modified <
            record?.send_fees_to_bp1c_attempt ? (
              <Fragment>
                <Tooltip
                  placement="bottom"
                  title={
                    <Moment format="YYYY-MM-DD HH:mm">
                      {gregorianToDate(record?.send_fees_to_bp1c_attempt)}
                    </Moment>
                  }
                  arrow={{ pointAtCenter: true }}
                  color={settings.primaryColor}
                >
                  <CheckOutlined style={{ color: settings.primaryColor }} />
                </Tooltip>
                {record?.paymentwriteoff_total &&
                record?.paymentwriteoff_delete_flag === 'false' ? (
                  record.paymentwriteoff_total !== record.summ_money ? (
                    <span>
                      ({numeral(record.paymentwriteoff_total).format('0,0.00').replace(/,/g, ' ')}{' '}
                      {formatMessage({ id: 'reseller_portal.rub_short', defaultMessage: 'rub' })})
                    </span>
                  ) : null
                ) : null}
              </Fragment>
            ) : authority?.currentAuthority?.includes('send_registry_outside') ? (
              <Fragment>
                <Popconfirm
                  title={`${formatMessage({
                    id: 'core.SendTo1C',
                    defaultMessage: 'Send daily services to 1C',
                  })}?`}
                  okText={formatMessage({ id: 'core.Send_btn', defaultMessage: 'Send' })}
                  cancelText={formatMessage({ id: 'core.Cancel', defaultMessage: 'Cancel' })}
                  onConfirm={() => {
                    btn_1c_clicked(record?.id);
                  }}
                >
                  <Tooltip
                    placement="bottom"
                    title={formatMessage({ id: 'core.send_btn', defaultMessage: 'send' })}
                    arrow={{ pointAtCenter: true }}
                    color={
                      record?.send_fees_to_bp1c_attempt
                        ? settings.secondaryColor
                        : settings.primaryColor
                    }
                  >
                    <Button
                      danger
                      type="link"
                      size="small"
                      icon={
                        <SendOutlined
                          style={{
                            color: record?.send_fees_to_bp1c_attempt
                              ? settings.secondaryColor
                              : settings.primaryColor,
                          }}
                        />
                      }
                    />
                  </Tooltip>
                </Popconfirm>
                {record?.paymentwriteoff_total &&
                record?.paymentwriteoff_delete_flag === 'false' ? (
                  record.paymentwriteoff_total !== record.summ_money ? (
                    <span>
                      ({numeral(record.paymentwriteoff_total).format('0,0.00').replace(/,/g, ' ')}{' '}
                      {formatMessage({ id: 'reseller_portal.rub_short', defaultMessage: 'rub' })})
                    </span>
                  ) : null
                ) : null}
              </Fragment>
            ) : null
          ) : null}
          {record?.paymentwriteoff_status_msg?.paymentwriteoff_status ? (
            <Tooltip
              placement="bottom"
              title={record?.paymentwriteoff_status_msg?.paymentwriteoff_status?.error}
              arrow={{ pointAtCenter: true }}
              color={settings.primaryColor}
            >
              <WarningOutlined style={{ color: settings.primaryColor, marginLeft: '5px' }} />
            </Tooltip>
          ) : null}
        </Fragment>
      ),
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

      //      filters: [
      //        {
      //          text: 'Проведен',
      //          value: true,
      //        },
      //        {
      //          text: 'Не проведен',
      //          value: false,
      //        },
      //      ],
      //      onFilter: (value, record) => {
      //        if (value) {
      //          return (
      //            record?.held === 'true' ||
      //            record?.paymentwriteoff_doc_status === 'Подписан'
      //          );
      //        } else {
      //          return !(
      //            record?.held === 'true' ||
      //            record?.paymentwriteoff_doc_status === 'Подписан'
      //          );
      //        }
      //      },
    },
  ];


  const onDrawerClose = () => {
    setIsOneTimeSvcDrawerVisible(false);
  };

  if (!brt_child_account) return null;

  return (
    <PageContainer
      breadcrumb={false}
      title={
        brt_child_account.data
          ? brt_child_account?.data?.mdm_stakeholder.name
          : formatMessage({ id: 'core.Services_provided', defaultMessage: 'Services provided' })
      }
      subTitle={<PageContainerSubTitle />}
      extra={<PageContainerExtra />}
      key="pagewrapper"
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
                  <Tooltip
                    placement="bottom"
                    title={formatMessage({
                      id: 'core.edit_services_btn',
                      defaultMessage: 'edit services',
                    })}
                    arrow={{ pointAtCenter: true }}
                    color={settings.primaryColor}
                  >
                    <EditOutlined
                      style={{
                        marginLeft: '1em',
                        display: 'inline-flex',
                        cursor: 'pointer',
                        color: settings.primaryColor,
                      }}
                      onClick={() => {
                        setDailyFeeDocId(false);
                        setDailyFeeDocDate(false);
                        const crfrom = dayjs().clone().subtract(2, 'days').startOf('day');
                        const crto = dayjs().clone().add(27, 'days').endOf('day');
                        setOtsdCreatedFrom(crfrom);
                        setOtsdCreatedTo(crto);
                        //    setOtsdCreatedFrom(createdFrom);
                        //    setOtsdCreatedTo(createdTo);
                        setOtsdToday(dayjs().endOf('day'));
                        //   setOneTimeSvcDrawerLedgersState(
                        //     dateToGregorian(createdFrom.toDate()),
                        //     dateToGregorian(createdTo.toDate()),
                        //   );
                        setIsOneTimeSvcDrawerVisible(true);
                      }}
                    />
                  </Tooltip>
                  {!isSmallDevice ? (
                    <>
                      <DatePicker
                        style={{ marginLeft: '1em' }}
                        onChange={onQuarterChange}
                        picker="quarter"
                        //          defaultValue={createdFrom}
                      />
                      <DatePicker
                        style={{ marginLeft: '1em' }}
                        onChange={onMonthChange}
                        picker="month"
                        //            defaultValue={createdTo}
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
                  rowKey={(record) => record?.id}
                  rowClassName={(record, index) =>
                    record.hide_from_customers ? 'table-row-dark' : null
                  }
                  expandable={{
                    expandedRowRender: (record) =>
                      <ExpandedRowRender
                        record={record}
                        expDataSourceLoading={expDataSourceLoading}
                        SetSalesState={SetSalesState}
                        setExpDataSourceLoading={setExpDataSourceLoading}
                        setDailyFeeDocId={setDailyFeeDocId}
                        setDailyFeeDocDate={setDailyFeeDocDate}
                        setOtsdCreatedFrom={setOtsdCreatedFrom}
                        setOtsdCreatedTo={setOtsdCreatedTo}
                        setOtsdToday={setOtsdToday}
                        setIsOneTimeSvcDrawerVisible={setIsOneTimeSvcDrawerVisible}
                      />,
                  //  rowExpandable: true
                  }}
                  scroll={{ x: true }}
                />
              }
            />
          </Card>
          <OneTimeSvcDrawer
            isOneTimeSvcDrawerVisible={isOneTimeSvcDrawerVisible}
            onDrawerClose={onDrawerClose}
            SetSalesState={SetSalesState}
            ref={childFnRef}
            createdFrom={otsdCreatedFrom}
            createdTo={otsdCreatedTo}
            today={otsdToday}
            dailyFeeDocId={dailyFeeDocId}
            dailyFeeDocDate={dailyFeeDocDate}
          />
        </Fragment>
      ) : (
        <BRTChildrenTable />
      )}
    </PageContainer>
  );
};

export default connect(
  ({
    settings,
    kz_login,
    kz_account,
    kz_children,
    child_account,
    brt_child_account,
    authority,
  }) => ({
    settings,
    kz_login,
    kz_account,
    kz_children,
    child_account,
    brt_child_account,
    authority,
  }),
)(ServicesProvided);
