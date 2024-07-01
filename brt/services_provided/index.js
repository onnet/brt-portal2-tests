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
import ServicesProvidedChangesLogDrawer from '../components/ServicesProvidedChangesLogDrawer';
import ServiceDiscountField from './ServiceDiscountField';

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

  const [openManualServicesSwitch, setOpenManualServicesSwitch] = useState(false);
  const [noOtherServicesCalcSwitch, setNoOtherServicesCalcSwitch] = useState(false);
  const [noStorageServicesCalcSwitch, setNoStorageServicesCalcSwitch] = useState(false);
  const [noSetOfServicesCalcSwitch, setNoSetOfServicesCalcSwitch] = useState(false);
  const [disabled, setDisabled] = useState(true);
  const [isContactChangesLogVisible, setIsContactChangesLogVisible] = useState(false);

  const [switchStatusForChange, setSwitchStatusForChange] = useState({
    record_id: '',
    checked: false,
    event: '',
    selected: '',
    comment: '',
  });
  const [switchCommentForChange, setSwitchCommentForChange] = useState(false);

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

  //  if (!child_account?.data?.id) history.push('/int/brt/general_info');
  const checkDisabled = (type, e) => {
    let selected = switchStatusForChange.selected;
    let comment = switchStatusForChange.comment;
    if (type === 'select') {
      selected = e;
    }
    if (type === 'comment') {
      comment = e;
    }
    if (
      selected === 'other' ||
      selected === 'adjustmentBatches' ||
      selected === 'adjustmentCancel' ||
      selected === 'conclusionDS'
    ) {
      if (comment !== '') {
        setDisabled(false);
      } else {
        setDisabled(true);
      }
    } else if (selected !== '') {
      setDisabled(false);
    } else {
      setDisabled(true);
    }
  };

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

  const setSwitchChange = (record_id, checked, event) => {
    setSwitchStatusForChange({
      record_id: record_id,
      checked: checked,
      event: event,
      selected: '',
      comment: '',
    });
  };

  const setSwitchSelect = (record_id, value) => {
    console.log(event);
    if (record_id === switchStatusForChange.record_id) {
      setSwitchStatusForChange({
        record_id: record_id,
        checked: switchStatusForChange.checked,
        event: switchStatusForChange.event,
        selected: value,
        comment: '',
      });
    }
    if (
      value === 'other' ||
      value === 'adjustmentBatches' ||
      value === 'adjustmentCancel' ||
      value === 'conclusionDS'
    ) {
      setSwitchCommentForChange(true);
    } else {
      setSwitchCommentForChange(false);
    }
  };

  const setSwitchComment = (record_id, value, event) => {
    console.log(event);
    if (record_id === switchStatusForChange.record_id) {
      setSwitchStatusForChange({
        record_id: record_id,
        checked: switchStatusForChange.checked,
        event: switchStatusForChange.event,
        selected: switchStatusForChange.selected,
        comment: value,
      });
    }
  };

  const optionsForSwitchCheck = [
    {
      value: 'reductionTerminalFault',
      label: formatMessage({
        id: 'core.optionsForSwitchCheck.ReductionTerminalFault',
        defaultMessage: "Reduction of storage days due to the terminal's fault",
      }),
    },
    {
      value: 'reductionSVHFault',
      label: formatMessage({
        id: 'core.optionsForSwitchCheck.ReductionSVHFault',
        defaultMessage: 'Reduction of storage days due to the fault of the SVH (customs)',
      }),
    },
    {
      value: 'reductionStorage',
      label: formatMessage({
        id: 'core.optionsForSwitchCheck.ReductionStorage',
        defaultMessage: 'Reduction of storage days by agreement of the parties',
      }),
    },
    {
      value: 'increasedShelf',
      label: formatMessage({
        id: 'core.optionsForSwitchCheck.IncreasedShelf',
        defaultMessage: "Increased shelf life due to the customer's fault",
      }),
    },
    {
      value: 'adjustmentBatches',
      label: formatMessage({
        id: 'core.optionsForSwitchCheck.AdjustmentBatches',
        defaultMessage: 'Adjustment of product batches. Specify the reason and whose fault it is',
      }),
    },
    {
      value: 'conclusionDS',
      label: formatMessage({
        id: 'core.optionsForSwitchCheck.ConclusionDS',
        defaultMessage: 'Conclusion of the DS',
      }),
    },
    {
      value: 'exportKPVAT',
      label: formatMessage({
        id: 'core.optionsForSwitchCheck.ExportKPVAT',
        defaultMessage: 'Export KP VAT 0',
      }),
    },
    {
      value: 'other',
      label: formatMessage({
        id: 'core.optionsForSwitchCheck.Other',
        defaultMessage: 'Other. Specify the reason',
      }),
    },
  ];

  const optionsForSwitchCheckCancel = [
    {
      value: 'adjustmentCancel',
      label: formatMessage({
        id: 'core.optionsForSwitchCheck.AdjustmentCancel',
        defaultMessage: 'Adjustment cancel',
      }),
    },
  ];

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

  const btn_rebuild_doc_clicked = (value) => {
    console.log('Daily fee doc id rebuild: ', value);
    setExpDataSourceLoading(true);
    zbrtsDailyFeeDoc({
      account_id: child_account?.data?.id,
      doc_id: value,
      method: 'PUT',
      data: {},
    })
      .then(() => {
        SetSalesState();
      })
      .catch(() => console.log('Oops zbrtDailyFeeToDv errors!'));
  };

  const btn_remove_all_services_clicked = (value) => {
    console.log('Daily fee doc id remove_all_services: ', value);
    setExpDataSourceLoading(true);
    zbrtsDailyFeeDoc({
      account_id: child_account?.data?.id,
      doc_id: value,
      method: 'DELETE',
    })
      .then(() => {
        SetSalesState();
      })
      .catch(() => console.log('Oops zbrtDailyFeeToDv errors!'));
  };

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

  const expandedRowRender = (record) => {
    console.log(`expandedRowTable ${record?.id} record: `, record?.fees);
    console.log('expandedRowTable record.id: ', record?.id);
    console.log('expandedRowTable record: ', record);
    console.log('expandedRowTable record.manual_discounts: ', record?.manual_discounts);
    console.log('expandedRowTable record.calculation_in_process: ', record?.calculation_in_process);
    const cols_base = [
      {
        title: (
          <Fragment>
            <span
              onClick={() => {
                console.log('Change');
                setIsContactChangesLogVisible(true);
              }}
              style={{ cursor: 'pointer' }}
            >
              {formatMessage({ id: 'core.Reason', defaultMessage: 'Reason' })}
            </span>
            <ServicesProvidedChangesLogDrawer
              isContactChangesLogVisible={isContactChangesLogVisible}
              setIsContactChangesLogVisible={setIsContactChangesLogVisible}
              dataSourceContact={record}
            />
            {record?.calculation_in_process ? (
              <span style={{ color: settings.primaryColor, paddingLeft: '2em' }}>
                Recalculation in progress. Please reload page in several minutes!!!
              </span>
            ) : (
              <>
                {record.held?.toString() === 'true' ? (
                  <Button
                    danger
                    type="link"
                    size="small"
                    icon={<CheckOutlined style={{ color: settings.primaryColor }} />}
                  />
                ) : authority?.currentAuthority?.includes('allow_update_requests') ? (
                  <Fragment>
                    {authority?.currentAuthority?.includes('all_billing_corrections') ? (
                      <Tooltip
                        placement="bottom"
                        title={formatMessage({
                          id: 'core.edit_services_btn',
                          defaultMessage: 'edit services',
                        })}
                        arrow={{ pointAtCenter: true }}
                        color={settings.primaryColor}
                      >
                        <Button
                          danger
                          type="link"
                          size="small"
                          icon={<EditOutlined style={{ color: settings.primaryColor }} />}
                          onClick={() => {
                            setDailyFeeDocId(record?.id);
                            setDailyFeeDocDate(record?.doc_date);
                            const crfrom = dayjs(gregorianToDate(record?.doc_date))
                              .clone()
                              .startOf('day');
                            const crto = dayjs(gregorianToDate(record?.doc_date))
                              .clone()
                              .endOf('day');
                            const crtoday = dayjs(gregorianToDate(record?.doc_date)).clone();
                            setOtsdCreatedFrom(crfrom);
                            setOtsdCreatedTo(crto);
                            setOtsdToday(crtoday);
                            //     setOneTimeSvcDrawerLedgersState(
                            //       dateToGregorian(crfrom.toDate()),
                            //       dateToGregorian(crto.toDate()),
                            //     );
                            setIsOneTimeSvcDrawerVisible(true);
                            console.log('Edit dailyfee services clicked: ', record?.id);
                          }}
                        />
                      </Tooltip>
                    ) : null}
                    {authority?.currentAuthority?.includes(
                      'customer_support_billing_corrections',
                    ) || authority?.currentAuthority?.includes('all_billing_corrections') ? (
                      <Popconfirm
                        title={`${formatMessage({
                          id: 'core.Rebuild_document',
                          defaultMessage: 'Rebuild document',
                        })}?`}
                        okText={formatMessage({
                          id: 'core.Rebuild_btn',
                          defaultMessage: 'Rebuild',
                        })}
                        cancelText={formatMessage({ id: 'core.Cancel', defaultMessage: 'Cancel' })}
                        onConfirm={() => {
                          console.log('Rebuild document clicked: ', record?.id);
                          btn_rebuild_doc_clicked(record?.id);
                        }}
                      >
                        <Tooltip
                          placement="bottom"
                          title={formatMessage({
                            id: 'core.rebuild_doc_btn',
                            defaultMessage: 'rebuild document',
                          })}
                          arrow={{ pointAtCenter: true }}
                          color={settings.primaryColor}
                        >
                          <Button
                            danger
                            type="link"
                            size="small"
                            icon={<ReloadOutlined style={{ color: settings.primaryColor }} />}
                          />
                        </Tooltip>
                      </Popconfirm>
                    ) : null}
                    {authority?.currentAuthority?.includes('all_billing_corrections') ? (
                      <Popconfirm
                        title={`${formatMessage({
                          id: 'core.Remove_all_services',
                          defaultMessage: 'Remove all services',
                        })}?`}
                        okText={formatMessage({ id: 'core.Remove_btn', defaultMessage: 'Remove' })}
                        cancelText={formatMessage({ id: 'core.Cancel', defaultMessage: 'Cancel' })}
                        onConfirm={() => {
                          console.log('Remove all services clicked: ', record?.id);
                          btn_remove_all_services_clicked(record?.id);
                        }}
                      >
                        <Tooltip
                          placement="bottom"
                          title={formatMessage({
                            id: 'core.remove_all_btn',
                            defaultMessage: 'remove all services',
                          })}
                          arrow={{ pointAtCenter: true }}
                          color={settings.primaryColor}
                        >
                          <Button
                            danger
                            type="link"
                            size="small"
                            icon={<ClearOutlined style={{ color: settings.primaryColor }} />}
                            //       onClick={() => { }}
                          />
                        </Tooltip>
                      </Popconfirm>
                    ) : null}
                    {authority?.currentAuthority?.includes(
                      'customer_support_billing_corrections',
                    ) || authority?.currentAuthority?.includes('all_billing_corrections') ? (
                      <Popconfirm
                        title={formatMessage({
                          id: `${
                            record.hide_from_customers
                              ? 'core.Show_to_customer'
                              : 'core.Hide_from_customer'
                          }`,
                          defaultMessage: `${
                            record.hide_from_customers ? 'Show to customer' : 'Hide from customer'
                          }`,
                        })}
                        okText={
                          record.hide_from_customers
                            ? formatMessage({ id: 'core.Show_btn', defaultMessage: 'Show' })
                            : formatMessage({ id: 'core.Hide_btn', defaultMessage: 'Hide' })
                        }
                        cancelText={formatMessage({ id: 'core.Cancel', defaultMessage: 'Cancel' })}
                        onConfirm={() => {
                          console.log('Hide from customers clicked: ', record?.id);
                          btn_hide_from_customers_clicked(!record?.hide_from_customers, record?.id);
                        }}
                      >
                        <Tooltip
                          placement="bottom"
                          title={formatMessage({
                            id: `${
                              record.hide_from_customers
                                ? 'core.show_to_customer'
                                : 'core.hide_from_customer'
                            }`,
                            defaultMessage: `${
                              record.hide_from_customers ? 'show to customer' : 'hide from customer'
                            }`,
                          })}
                          arrow={{ pointAtCenter: true }}
                          color={settings.primaryColor}
                        >
                          <Button
                            danger
                            type="link"
                            size="small"
                            icon={
                              record.hide_from_customers ? (
                                <EyeOutlined style={{ color: settings.primaryColor }} />
                              ) : (
                                <EyeInvisibleOutlined style={{ color: settings.primaryColor }} />
                              )
                            }
                            //       onClick={() => { }}
                          />
                        </Tooltip>
                      </Popconfirm>
                    ) : null}
                  </Fragment>
                ) : null}{' '}
                {record.held?.toString() === 'true' ? null : (
                  <>
                    {authority?.currentAuthority?.includes(
                      'customer_support_billing_corrections',
                    ) || authority?.currentAuthority?.includes('all_billing_corrections') ? (
                      <span style={{ float: 'right', display: 'inline-flex' }}>
                        {!isSmallDevice
                          ? `${formatMessage({
                              id: 'core.bill_manually_added_services_only',
                              defaultMessage: 'bill manually added services only',
                            })}: `
                          : null}
                        <Popover
                          title={`${formatMessage({
                            id: 'core.selectReasonForChange',
                            defaultMessage: 'Select reason for the change',
                          })}`}
                          content={
                            <Space direction="vertical">
                              <Select
                                defaultValue={switchStatusForChange.selected}
                                value={switchStatusForChange.selected}
                                options={
                                  !record?.manual_services_only
                                    ? optionsForSwitchCheck
                                    : optionsForSwitchCheckCancel
                                }
                                onChange={(e) => {
                                  setSwitchSelect(record.id, e);
                                  checkDisabled('select', e);
                                }}
                                style={{ minWidth: '400px' }}
                              />
                              {switchCommentForChange ? (
                                <Input
                                  onChange={(e) => {
                                    setSwitchComment(record.id, e.target.value, e);
                                    checkDisabled('comment', e.target.value);
                                  }}
                                  style={{ minWidth: '400px', padding: '5px' }}
                                />
                              ) : (
                                <></>
                              )}
                              <Flex gap="small" size="small" justify="flex-end">
                                <Button
                                  size="small"
                                  onClick={() => {
                                    setSwitchStatusForChange({
                                      record_id: '',
                                      checked: false,
                                      event: '',
                                      selected: '',
                                      comment: '',
                                    });
                                    setSwitchCommentForChange(false);
                                    setOpenManualServicesSwitch(false);
                                    setDisabled(true);
                                  }}
                                >
                                  {formatMessage({ id: 'core.Cancel', defaultMessage: 'Cancel' })}
                                </Button>
                                <Button
                                  type="primary"
                                  size="small"
                                  onClick={() => {
                                    onManualServicesOnlyChangeConfirm(record?.id);
                                    setOpenManualServicesSwitch(false);
                                    setDisabled(true);
                                  }}
                                  disabled={disabled}
                                >
                                  {formatMessage({ id: 'core.Save', defaultMessage: 'Save' })}
                                </Button>
                              </Flex>
                            </Space>
                          }
                          trigger="click"
                          open={openManualServicesSwitch}
                          onOpenChange={(e) => setOpenManualServicesSwitch(e)}
                        >
                          <Switch
                            key={`switch${record?.id}`}
                            checked={record?.manual_services_only}
                            onChange={(checked, event) =>
                              // onManualServicesOnlyChange(record?.id, checked, event)
                              setSwitchChange(record?.id, checked, event)
                            }
                            loading={expDataSourceLoading}
                            style={{ marginLeft: '0.5em', marginTop: '0.2em' }}
                            size="small"
                            disabled={
                              !authority?.currentAuthority?.includes('allow_update_requests')
                            }
                          />
                        </Popover>
                      </span>
                    ) : null}
                    {authority?.currentAuthority?.includes(
                      'customer_support_billing_corrections',
                    ) || authority?.currentAuthority?.includes('all_billing_corrections') ? (
                      <span style={{ float: 'right', display: 'inline-flex', paddingRight: '1em' }}>
                        {!isSmallDevice
                          ? `${formatMessage({
                              id: 'core.no_other_services_calc',
                              defaultMessage: 'no_other_services_calc',
                            })}: `
                          : null}
                        <Popover
                          title={`${formatMessage({
                            id: 'core.selectReasonForChange',
                            defaultMessage: 'Select reason for the change',
                          })}?`}
                          content={
                            <Space direction="vertical">
                              <Select
                                defaultValue={switchStatusForChange.selected}
                                value={switchStatusForChange.selected}
                                options={
                                  !record?.no_other_services_calc
                                    ? optionsForSwitchCheck
                                    : optionsForSwitchCheckCancel
                                }
                                onChange={(e) => {
                                  setSwitchSelect(record.id, e);
                                  checkDisabled('select', e);
                                }}
                                style={{ minWidth: '400px' }}
                              />
                              {switchCommentForChange ? (
                                <Input
                                  onChange={(e) => {
                                    setSwitchComment(record.id, e.target.value, e);
                                    checkDisabled('comment', e.target.value);
                                  }}
                                  style={{ minWidth: '400px', padding: '5px' }}
                                />
                              ) : (
                                <></>
                              )}
                              <Flex gap="small" size="small" justify="flex-end">
                                <Button
                                  size="small"
                                  onClick={() => {
                                    setSwitchStatusForChange({
                                      record_id: '',
                                      checked: false,
                                      event: '',
                                      selected: '',
                                      comment: '',
                                    });
                                    setSwitchCommentForChange(false);
                                    setNoOtherServicesCalcSwitch(false);
                                    setDisabled(true);
                                  }}
                                >
                                  {formatMessage({ id: 'core.Cancel', defaultMessage: 'Cancel' })}
                                </Button>
                                <Button
                                  type="primary"
                                  size="small"
                                  onClick={() => {
                                    onNoOtherServicesCalcChangeConfirm(record?.id);
                                    setNoOtherServicesCalcSwitch(false);
                                    setDisabled(true);
                                  }}
                                  disabled={disabled}
                                >
                                  {formatMessage({ id: 'core.Save', defaultMessage: 'Save' })}
                                </Button>
                              </Flex>
                            </Space>
                          }
                          trigger="click"
                          open={noOtherServicesCalcSwitch}
                          onOpenChange={(e) => setNoOtherServicesCalcSwitch(e)}
                        >
                          <Switch
                            key={`switch${record?.id}`}
                            checked={record?.no_other_services_calc}
                            onChange={(checked, event) =>
                              // onNoOtherServicesCalcChange(record?.id, checked, event)
                              setSwitchChange(record?.id, checked, event)
                            }
                            loading={expDataSourceLoading}
                            style={{ marginLeft: '0.5em', marginTop: '0.2em' }}
                            size="small"
                            disabled={
                              !authority?.currentAuthority?.includes('allow_update_requests')
                            }
                          />
                        </Popover>
                      </span>
                    ) : null}
                    {authority?.currentAuthority?.includes(
                      'customer_support_billing_corrections',
                    ) || authority?.currentAuthority?.includes('all_billing_corrections') ? (
                      <span style={{ float: 'right', display: 'inline-flex', paddingRight: '1em' }}>
                        {!isSmallDevice
                          ? `${formatMessage({
                              id: 'core.no_storage_services_calc',
                              defaultMessage: 'no_storage_services_calc',
                            })}: `
                          : null}
                        <Popover
                          title={`${formatMessage({
                            id: 'core.selectReasonForChange',
                            defaultMessage: 'Select reason for the change',
                          })}?`}
                          content={
                            <Space direction="vertical">
                              <Select
                                defaultValue={switchStatusForChange.selected}
                                value={switchStatusForChange.selected}
                                options={
                                  !record?.no_storage_services_calc
                                    ? optionsForSwitchCheck
                                    : optionsForSwitchCheckCancel
                                }
                                onChange={(e) => {
                                  setSwitchSelect(record.id, e);
                                  checkDisabled('select', e);
                                }}
                                style={{ minWidth: '400px' }}
                              />
                              {switchCommentForChange ? (
                                <Input
                                  onChange={(e) => {
                                    setSwitchComment(record.id, e.target.value, e);
                                    checkDisabled('comment', e.target.value);
                                  }}
                                  style={{ minWidth: '400px', padding: '5px' }}
                                />
                              ) : (
                                <></>
                              )}
                              <Flex gap="small" size="small" justify="flex-end">
                                <Button
                                  size="small"
                                  onClick={() => {
                                    setSwitchStatusForChange({
                                      record_id: '',
                                      checked: false,
                                      event: '',
                                      selected: '',
                                      comment: '',
                                    });
                                    setSwitchCommentForChange(false);
                                    setNoStorageServicesCalcSwitch(false);
                                    setDisabled(true);
                                  }}
                                >
                                  {formatMessage({ id: 'core.Cancel', defaultMessage: 'Cancel' })}
                                </Button>
                                <Button
                                  type="primary"
                                  size="small"
                                  onClick={() => {
                                    onNoStorageServicesCalcChangeConfirm(record?.id);
                                    setNoStorageServicesCalcSwitch(false);
                                    setDisabled(true);
                                  }}
                                  disabled={disabled}
                                >
                                  {formatMessage({ id: 'core.Save', defaultMessage: 'Save' })}
                                </Button>
                              </Flex>
                            </Space>
                          }
                          trigger="click"
                          open={noStorageServicesCalcSwitch}
                          onOpenChange={(e) => setNoStorageServicesCalcSwitch(e)}
                        >
                          <Switch
                            key={`switch${record?.id}`}
                            checked={record?.no_storage_services_calc}
                            onChange={(checked, event) =>
                              // onNoStorageServicesCalcChange(record?.id, checked, event)
                              setSwitchChange(record?.id, checked, event)
                            }
                            loading={expDataSourceLoading}
                            style={{ marginLeft: '0.5em', marginTop: '0.2em' }}
                            size="small"
                            disabled={
                              !authority?.currentAuthority?.includes('allow_update_requests')
                            }
                          />
                        </Popover>
                      </span>
                    ) : null}
                    {authority?.currentAuthority?.includes(
                      'customer_support_billing_corrections',
                    ) || authority?.currentAuthority?.includes('all_billing_corrections') ? (
                      <span style={{ float: 'right', display: 'inline-flex', paddingRight: '1em' }}>
                        {!isSmallDevice
                          ? `${formatMessage({
                              id: 'core.no_set_of_services_calc',
                              defaultMessage: 'no_set_of_services_calc',
                            })}: `
                          : null}
                        <Popover
                          title={`${formatMessage({
                            id: 'core.selectReasonForChange',
                            defaultMessage: 'Select reason for the change',
                          })}?`}
                          content={
                            <Space direction="vertical">
                              <Select
                                defaultValue={switchStatusForChange.selected}
                                value={switchStatusForChange.selected}
                                options={
                                  !record?.no_set_of_services_calc
                                    ? optionsForSwitchCheck
                                    : optionsForSwitchCheckCancel
                                }
                                onChange={(e) => {
                                  setSwitchSelect(record.id, e);
                                  checkDisabled('select', e);
                                }}
                                style={{ minWidth: '400px' }}
                              />
                              {switchCommentForChange ? (
                                <Input
                                  onChange={(e) => {
                                    setSwitchComment(record.id, e.target.value, e);
                                    checkDisabled('comment', e.target.value);
                                  }}
                                  style={{ minWidth: '400px', padding: '5px' }}
                                />
                              ) : (
                                <></>
                              )}
                              <Flex gap="small" size="small" justify="flex-end">
                                <Button
                                  size="small"
                                  onClick={() => {
                                    setSwitchStatusForChange({
                                      record_id: '',
                                      checked: false,
                                      event: '',
                                      selected: '',
                                      comment: '',
                                    });
                                    setSwitchCommentForChange(false);
                                    setNoSetOfServicesCalcSwitch(false);
                                    setDisabled(true);
                                  }}
                                >
                                  {formatMessage({ id: 'core.Cancel', defaultMessage: 'Cancel' })}
                                </Button>
                                <Button
                                  type="primary"
                                  size="small"
                                  onClick={() => {
                                    onNoSetOfServicesCalcChangeConfirm(record?.id);
                                    setNoSetOfServicesCalcSwitch(false);
                                    setDisabled(true);
                                  }}
                                  disabled={disabled}
                                >
                                  {formatMessage({ id: 'core.Save', defaultMessage: 'Save' })}
                                </Button>
                              </Flex>
                            </Space>
                          }
                          trigger="click"
                          open={noSetOfServicesCalcSwitch}
                          onOpenChange={(e) => setNoSetOfServicesCalcSwitch(e)}
                        >
                          <Switch
                            key={`switch${record?.id}`}
                            checked={record?.no_set_of_services_calc}
                            onChange={(checked, event) =>
                              // onNoSetOfServicesCalcChange(record?.id, checked, event)
                              setSwitchChange(record?.id, checked, event)
                            }
                            loading={expDataSourceLoading}
                            style={{ marginLeft: '0.5em', marginTop: '0.2em' }}
                            size="small"
                            disabled={
                              !authority?.currentAuthority?.includes('allow_update_requests')
                            }
                          />
                        </Popover>
                      </span>
                    ) : null}
                  </>
                )}
              </>
            )}
          </Fragment>
        ),
        dataIndex: 'name',
        key: 'name',
        align: 'left',
        width: '70%',
        render: (text, expanded_record) => {
          let maybe_discount = expanded_record.discount_amount_money
            ? `С учетом согласованной скидки ${numeral(expanded_record.discount_amount_money)
                .format('0,0.00')
                .replace(/,/g, ' ')} руб.`
            : null;
          return expanded_record?.ratedeck_webname ? (
            <span>
              {expanded_record?.name}. {expanded_record?.ratedeck_webname} {maybe_discount}
            </span>
          ) : (
            <span>
              {expanded_record?.name}. {maybe_discount}
            </span>
          );
        },
      },
      {
        title: formatMessage({ id: 'core.Price', defaultMessage: 'Price' }),
        dataIndex: 'rate_money',
        key: 'rate_money',
        align: 'center',
        render: (text, expanded_record) =>
          expanded_record.discounted_rate_money
            ? numeral(expanded_record.discounted_rate_money).format('0,0.00').replace(/,/g, ' ')
            : numeral(text).format('0,0.00').replace(/,/g, ' '),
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
        render: (text, expanded_record) =>
          expanded_record.discounted_cost_money
            ? numeral(expanded_record.discounted_cost_money).format('0,0.00').replace(/,/g, ' ')
            : numeral(text).format('0,0.00').replace(/,/g, ' '),
      },
      {
        title: formatMessage({ id: 'core.Discount', defaultMessage: 'Discount' }),
        dataIndex: 'nomenclature_key',
        key: 'nomenclature_key',
        align: 'center',
        render: (text, expanded_record) => (
          <ServiceDiscountField
            settings={settings}
            amount={record.manual_discounts?.[expanded_record?.nomenclature_key]?.amount}
            nomenclature_key={expanded_record?.nomenclature_key}
            noDiscountCostMoney={expanded_record?.cost_money}
            daily_fee_doc_id={record?.id}
            set_sales_state={SetSalesState}
          />
        ),
        hidden: !authority?.currentAuthority?.includes('all_billing_corrections'),
      },
    ];
    const cols_plus = [
      {
        dataIndex: 'delete_col',
        key: 'delete_col',
        align: 'center',
        render: (text, recordx) => {
          if (record.held?.toString() === 'true') {
            console.log(' 1 ');
            return <CheckOutlined style={{ color: settings.primaryColor }} />;
          }
          //      if (recordx.bin_path === recordx.nomenclature_key) {
          console.log(' 2 ');
          return (
            <Popconfirm
              title={`${formatMessage({
                id: 'core.DeleteServiceLine',
                defaultMessage: 'Do you want to delete this service',
              })}?`}
              okText={formatMessage({ id: 'core.Delete', defaultMessage: 'Delete' })}
              cancelText={formatMessage({ id: 'core.Cancel', defaultMessage: 'Cancel' })}
              onConfirm={() => {
                btn_delete_service_line_clicked(recordx, record?.id);
              }}
            >
              <Button
                danger
                type="link"
                size="small"
                icon={<DeleteOutlined style={{ color: settings.primaryColor }} />}
              />
            </Popconfirm>
          );
          //     }
          //     console.log(' 3 ');
          //     return <CheckOutlined style={{ color: settings.primaryColor }} />;
        },
      },
    ];
    //    const cols = authority?.currentAuthority?.includes('manage_services') ? cols_base.concat(cols_plus) : cols_base;
    const cols = cols_base;
    //  const cols = cols_base.concat(cols_plus);
    return (
      <Table
        columns={cols}
        //   dataSource={record?.fees.map(v => ({...v, daily_fee_doc_id: record?.id}))}
        dataSource={record?.fees}
        pagination={false}
        loading={expDataSourceLoading}
        rowKey="nomenclature_key"
        footer={() => <p />}
        bordered
        style={{ margin: '2em' }}
      />
    );
  };

  function onManualServicesOnlyChangeConfirm(daily_fee_doc_id) {
    if (daily_fee_doc_id === switchStatusForChange.record_id) {
      onManualServicesOnlyChange(
        daily_fee_doc_id,
        switchStatusForChange.checked,
        switchStatusForChange.event,
        switchStatusForChange.selected,
        switchStatusForChange.comment,
      );
      setSwitchStatusForChange({
        record_id: '',
        checked: false,
        event: '',
        selected: '',
        comment: '',
      });
      setSwitchCommentForChange(false);
    }
  }

  function onManualServicesOnlyChange(daily_fee_doc_id, checked, event, selected, comment) {
    console.log('onManualServicesOnlyChange checked: ', checked);
    console.log('onManualServicesOnlyChange event: ', event);
    console.log('onManualServicesOnlyChange daily_fee_doc_id: ', daily_fee_doc_id);
    console.log('onManualServicesOnlyChange selected: ', selected);
    console.log('onManualServicesOnlyChange comment: ', comment);
    event.stopPropagation();
    setExpDataSourceLoading(true);
    zbrtDailyFeeManualServicesOnly({
      method: 'POST',
      account_id: child_account.data?.id,
      daily_fee_doc_id,
      data: {
        manual_services_only: checked,
        type: selected,
        comment: comment,
      },
    })
      .then((res) => {
        console.log('zbrtDailyFeeManualServicesOnly res: ', res);
        setExpDataSourceLoading(false);
        setTimeout(SetSalesState(), 3000);
      })
      .catch(() => {
        console.log('Oops zbrtDailyFeeManualServicesOnly errors!');
        message.error('Something went wrong!');
        setExpDataSourceLoading(false);
        SetSalesState();
      });
  }

  function onNoOtherServicesCalcChangeConfirm(daily_fee_doc_id) {
    if (daily_fee_doc_id === switchStatusForChange.record_id) {
      onNoOtherServicesCalcChange(
        daily_fee_doc_id,
        switchStatusForChange.checked,
        switchStatusForChange.event,
        switchStatusForChange.selected,
        switchStatusForChange.comment,
      );
      setSwitchStatusForChange({
        record_id: '',
        checked: false,
        event: '',
        selected: '',
        comment: '',
      });
      setSwitchCommentForChange(false);
    }
  }

  function onNoOtherServicesCalcChange(daily_fee_doc_id, checked, event, selected, comment) {
    console.log('onNoOtherServicesCalcChange checked: ', checked);
    console.log('onNoOtherServicesCalcChange event: ', event);
    console.log('onNoOtherServicesCalcChange daily_fee_doc_id: ', daily_fee_doc_id);
    event.stopPropagation();
    setExpDataSourceLoading(true);
    zbrtDailyFeeNoOtherServicesCalc({
      method: 'POST',
      account_id: child_account.data?.id,
      daily_fee_doc_id,
      data: {
        no_other_services_calc: checked,
        type: selected,
        comment: comment,
      },
    })
      .then((res) => {
        console.log('zbrtDailyFeeNoOtherServicesCalc res: ', res);
        setExpDataSourceLoading(false);
        setTimeout(SetSalesState(), 3000);
      })
      .catch(() => {
        console.log('Oops zbrtDailyFeeNoOtherServicesCalc errors!');
        message.error('Something went wrong!');
        setExpDataSourceLoading(false);
        SetSalesState();
      });
  }

  function onNoStorageServicesCalcChangeConfirm(daily_fee_doc_id) {
    if (daily_fee_doc_id === switchStatusForChange.record_id) {
      onNoStorageServicesCalcChange(
        daily_fee_doc_id,
        switchStatusForChange.checked,
        switchStatusForChange.event,
        switchStatusForChange.selected,
        switchStatusForChange.comment,
      );
      setSwitchStatusForChange({
        record_id: '',
        checked: false,
        event: '',
        selected: '',
        comment: '',
      });
      setSwitchCommentForChange(false);
    }
  }

  function onNoStorageServicesCalcChange(daily_fee_doc_id, checked, event, selected, comment) {
    console.log('onNoStorageServicesCalcChange checked: ', checked);
    console.log('onNoStorageServicesCalcChange event: ', event);
    console.log('onNoStorageServicesCalcChange daily_fee_doc_id: ', daily_fee_doc_id);
    event.stopPropagation();
    setExpDataSourceLoading(true);
    zbrtDailyFeeNoStorageServicesCalc({
      method: 'POST',
      account_id: child_account.data?.id,
      daily_fee_doc_id,
      data: {
        no_storage_services_calc: checked,
        type: selected,
        comment: comment,
      },
    })
      .then((res) => {
        console.log('zbrtDailyFeeNoStorageServicesCalc res: ', res);
        setExpDataSourceLoading(false);
        setTimeout(SetSalesState(), 3000);
      })
      .catch(() => {
        console.log('Oops zbrtDailyFeeNoStorageServicesCalc errors!');
        message.error('Something went wrong!');
        setExpDataSourceLoading(false);
        SetSalesState();
      });
  }

  function onNoSetOfServicesCalcChangeConfirm(daily_fee_doc_id) {
    if (daily_fee_doc_id === switchStatusForChange.record_id) {
      onNoSetOfServicesCalcChange(
        daily_fee_doc_id,
        switchStatusForChange.checked,
        switchStatusForChange.event,
        switchStatusForChange.selected,
        switchStatusForChange.comment,
      );
      setSwitchStatusForChange({
        record_id: '',
        checked: false,
        event: '',
        selected: '',
        comment: '',
      });
      setSwitchCommentForChange(false);
    }
  }

  function onNoSetOfServicesCalcChange(daily_fee_doc_id, checked, event, selected, comment) {
    console.log('onNoSetOfServicesCalcChange checked: ', checked);
    console.log('onNoSetOfServicesCalcChange event: ', event);
    console.log('onNoSetOfServicesCalcChange daily_fee_doc_id: ', daily_fee_doc_id);
    event.stopPropagation();
    setExpDataSourceLoading(true);
    zbrtDailyFeeNoSetOfServicesCalc({
      method: 'POST',
      account_id: child_account.data?.id,
      daily_fee_doc_id,
      data: {
        no_set_of_services_calc: checked,
        type: selected,
        comment: comment,
      },
    })
      .then((res) => {
        console.log('zbrtDailyFeeNoSetOfServicesCalc res: ', res);
        setExpDataSourceLoading(false);
        setTimeout(SetSalesState(), 3000);
      })
      .catch(() => {
        console.log('Oops zbrtDailyFeeNoSetOfServicesCalc errors!');
        message.error('Something went wrong!');
        setExpDataSourceLoading(false);
        SetSalesState();
      });
  }

  const btn_hide_from_customers_clicked = (value, daily_fee_doc_id) => {
    console.log('btn_hide_from_customers_clicked value: ', value);
    console.log('btn_hide_from_customers_clicked daily_fee_doc_id: ', daily_fee_doc_id);
    setExpDataSourceLoading(true);
    zbrtDailyFeeHideFromCustomers({
      method: 'POST',
      account_id: child_account.data?.id,
      daily_fee_doc_id,
      data: {
        hide_from_customers: value,
      },
    })
      .then((res) => {
        console.log('zbrtsDailyFeeDoc res: ', res);
        console.log('zbrtsDailyFeeDoc res.ok: ', res.ok);
        console.log('zbrtsDailyFeeDoc res.status: ', res.status);
        if (res.status === 'success') {
          //     setTimeout(SetSalesState(), 3000);
          SetSalesState();
        } else {
          message.error('Something went wrong!');
          SetSalesState();
        }
      })
      .catch(() => {
        console.log('Oops btn_hide_from_customers_clicked errors!');
        message.error('Something went wrong!');
        setExpDataSourceLoading(false);
      });
  };

  const btn_delete_service_line_clicked = (value, daily_fee_doc_id) => {
    console.log('btn_delete_service_line_clicked value: ', value);
    console.log('btn_delete_service_line_clicked daily_fee_doc_id: ', daily_fee_doc_id);
    setExpDataSourceLoading(true);
    zbrtsDailyFeeDoc({
      method: 'POST',
      account_id: child_account.data?.id,
      doc_id: daily_fee_doc_id,
      data: {
        nomenclature_key: value.nomenclature_key,
        quantity: 0,
      },
    })
      .then((res) => {
        console.log('zbrtsDailyFeeDoc res: ', res);
        console.log('zbrtsDailyFeeDoc res.ok: ', res.ok);
        console.log('zbrtsDailyFeeDoc res.status: ', res.status);
        if (res.status === 'success') {
          setTimeout(SetSalesState(), 3000);
        } else {
          message.error('Something went wrong!');
          SetSalesState();
        }
      })
      .catch(() => {
        console.log('Oops btn_delete_service_line_clicked errors!');
        message.error('Something went wrong!');
        setExpDataSourceLoading(false);
      });
  };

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
                  expandable={{ expandedRowRender }}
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
