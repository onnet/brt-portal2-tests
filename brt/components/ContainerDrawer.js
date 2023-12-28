import {
  CloudDownloadOutlined,
  DeleteOutlined,
  PlusCircleOutlined,
  SaveOutlined,
} from '@ant-design/icons';
import {
  Button,
  Card,
  Col,
  Collapse,
  DatePicker,
  Drawer,
  message,
  Popconfirm,
  Row,
  Switch,
  Table,
  Timeline,
  Tooltip,
} from 'antd';
import dayjs from 'dayjs';
import * as _ from 'lodash';
import { Fragment, useEffect, useState } from 'react';
import Moment from 'react-moment';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';

import {
  zbrtContainer,
  zbrtContainerManualDischargeEvent,
  zbrtContainerManualLatestEvent,
  zbrtContainerManualService,
  zbrtContainerManualServicesOnly,
  zbrtContainerManualStartPermit,
  zbrtContainerManualStartStorage,
  zbrtContainerManualStorageIsOver,
  zbrtContainerManualSvhIsOver,
  zbrtLedgersByCnt,
  zbrtLedgersPredictionsByCnt,
  zbrtSyncContainerWithTOS,
} from '@/pages/brt-portal/services/zbrt';
import styles from '@/pages/onnet-portal/core/style.less';
import { cardProps } from '@/pages/onnet-portal/core/utils/props';
import { dateToGregorian, gregorianToDate } from '@/pages/onnet-portal/core/utils/subroutine';
import ContainerActionDrawer from './ContainerActionDrawer';
import ContainerServicesCostPredictions from './ContainerServicesCostPredictions';
import ManualPartiAmountSelector from './ManualPartiAmountSelector';
import MaybeContTrainSelector from './MaybeContTrainSelector';
import MaybeDangerousSelector from './MaybeDangerousSelector';
import MaybeGondolaSelector from './MaybeGondolaSelector';
import RatesDrawerEditContainerServices from './RatesDrawerEditContainerServices';

const { Panel } = Collapse;
const dateFormat = 'YYYY-MM-DD';

const ContainerDrawer = (props) => {
  const [isActionDrawerVisible, setIsActionDrawerVisible] = useState(false);
  const [isRatesDrawerEditContainerServices, setIsRatesDrawerEditContainerServices] =
    useState(false);
  const [expDataSourceLoading, setExpDataSourceLoading] = useState(false);
  const [servicesLoading, setServicesLoading] = useState(false);
  const [selectedAction, setSelectedAction] = useState(false);
  const [selectedContainer, setSelectedContainer] = useState(false);

  const [startPermitDate, setStartPermitDate] = useState(false);
  const [svhIsOverDate, setSvhIsOverDate] = useState(false);
  const [latestEventDate, setLatestEventDate] = useState(false);
  const [dischargeEventDate, setDischargeEventDate] = useState(false);
  const [startStorageDate, setStartStorageDate] = useState(false);
  const [storageIsOverDate, setStorageIsOverDate] = useState(false);
  const [predictionDate, setPredictionDate] = useState(dayjs().startOf('day'));

  const {
    settings,
    kz_account,
    child_account,
    maybe_account_id,
    brt_child_account,
    authority,
    selectedContainerId,
    onDrawerClose,
    isCntDrawerVisible,
  } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  useEffect(() => {
    console.log('Inside useEffect selectedContainer', selectedContainer);
    console.log('Inside useEffect selectedContainerId', selectedContainerId);
    if (kz_account.data && selectedContainerId) {
      console.log('Inside useEffect 2');
      setContainerState();
    }
  }, [kz_account, brt_child_account, child_account, selectedContainerId]);

  function setContainerState() {
    console.log('Inside setContainerState selectedContainerId:', selectedContainerId);
    zbrtContainer({
      account_id: child_account.data?.id ? child_account.data?.id : maybe_account_id,
      cnt_id: selectedContainerId,
      method: 'GET',
    })
      .then((cnt_resp) => {
        console.log('setContainerState zbrtContainer resp: ', cnt_resp);
        setSelectedContainer(cnt_resp.data);
      })
      .catch(() => {
        console.log('Oops errors!');
        setSelectedContainer(false);
      });
  }

  function onManualStartPermitChange(value) {
    if (value) {
      console.log('onManualStartPermitChange value: ~p', value);
      setStartPermitDate(value.clone().set({ h: 9, m: 0 }));
      console.log(
        'onManualStartPermitChange value.clone().set({h: 9, m: 0}): ~p',
        value.clone().set({ h: 9, m: 0 }),
      );
    }
  }

  function onManualSvhIsOverChange(value) {
    if (value) {
      console.log('onManualSvhIsOverChange value: ~p', value);
      setSvhIsOverDate(value.clone().set({ h: 9, m: 0 }));
      console.log(
        'onManualSvhIsOverChange value.clone().set({h: 9, m: 0}): ~p',
        value.clone().set({ h: 9, m: 0 }),
      );
    }
  }

  function onManualLatestEventChange(value) {
    if (value) {
      console.log('onManualLatestEventChange value: ~p', value);
      setLatestEventDate(value.clone().set({ h: 9, m: 0 }));
      console.log(
        'onManualLatestEventChange value.clone().set({h: 9, m: 0}): ~p',
        value.clone().set({ h: 9, m: 0 }),
      );
    }
  }

  function onManualDischargeEventChange(value) {
    if (value) {
      console.log('onManualDischargeEventChange value: ~p', value);
      setDischargeEventDate(value.clone().set({ h: 9, m: 0 }));
      console.log(
        'onManualDischargeEventChange value.clone().set({h: 9, m: 0}): ~p',
        value.clone().set({ h: 9, m: 0 }),
      );
    }
  }

  function onManualStartStorageChange(value) {
    if (value) {
      console.log('onManualStartStorageChange value: ~p', value);
      setStartStorageDate(value.clone().set({ h: 9, m: 0 }));
      console.log(
        'onManualStartStorageChange value.clone().set({h: 9, m: 0}): ~p',
        value.clone().set({ h: 9, m: 0 }),
      );
    }
  }

  function onManualStorageIsOverChange(value) {
    if (value) {
      console.log('onManualStorageIsOverChange value: ~p', value);
      setStorageIsOverDate(value.clone().set({ h: 9, m: 0 }));
      console.log(
        'onManualStorageIsOverChange value.clone().set({h: 9, m: 0}): ~p',
        value.clone().set({ h: 9, m: 0 }),
      );
    }
  }

  function setManualStartPermit() {
    if (!startPermitDate) return;
    console.log('setManualStartPermit startPermitDate: ', startPermitDate);
    console.log('setManualStartPermit selectedContainerId: ', selectedContainerId);
    zbrtContainerManualStartPermit({
      method: 'POST',
      account_id: child_account.data?.id ? child_account.data?.id : maybe_account_id,
      cnt_id: selectedContainerId,
      data: {
        manual_start_permit_ts: dateToGregorian(startPermitDate.toDate()),
      },
    })
      .then((res) => {
        console.log('zbrtContainerManualStartPermit res: ', res);
        if (!(res.status == 'success')) message.error('Something went wrong!');
        setContainerState();
      })
      .catch(() => {
        console.log('Oops zbrtContainerManualStartPermit errors!');
        message.error('Something went wrong!');
      });
  }

  function setManualSvhIsOver() {
    if (!svhIsOverDate) return;
    console.log('setManualSvhIsOver svhIsOverDate: ', svhIsOverDate);
    console.log('setManualSvhIsOver selectedContainerId: ', selectedContainerId);
    zbrtContainerManualSvhIsOver({
      method: 'POST',
      account_id: child_account.data?.id ? child_account.data?.id : maybe_account_id,
      cnt_id: selectedContainerId,
      data: {
        manual_svh_is_over_ts: dateToGregorian(svhIsOverDate.toDate()),
      },
    })
      .then((res) => {
        console.log('zbrtContainerManualSvhIsOver res: ', res);
        console.log('zbrtContainerManualSvhIsOver res.ok: ', res.ok);
        console.log('zbrtContainerManualSvhIsOver res.status: ', res.status);
        if (!(res.status == 'success')) message.error('Something went wrong!');
        setContainerState();
      })
      .catch(() => {
        console.log('Oops zbrtContainerManualSvhIsOver errors!');
        message.error('Something went wrong!');
      });
  }

  function setManualLatestEvent() {
    if (!latestEventDate) return;
    console.log('setManualLatestEvent latestEventDate: ', latestEventDate);
    console.log('setManualLatestEvent selectedContainerId: ', selectedContainerId);
    zbrtContainerManualLatestEvent({
      method: 'POST',
      account_id: child_account.data?.id ? child_account.data?.id : maybe_account_id,
      cnt_id: selectedContainerId,
      data: {
        manual_latest_event_ts: dateToGregorian(latestEventDate.toDate()),
      },
    })
      .then((res) => {
        console.log('zbrtContainerManualLatestEvent res: ', res);
        console.log('zbrtContainerManualLatestEvent res.ok: ', res.ok);
        console.log('zbrtContainerManualLatestEvent res.status: ', res.status);
        if (!(res.status == 'success')) message.error('Something went wrong!');
        setContainerState();
      })
      .catch(() => {
        console.log('Oops zbrtContainerManualLatestEvent errors!');
        message.error('Something went wrong!');
      });
  }

  function setManualDischargeEvent() {
    if (!dischargeEventDate) return;
    console.log('setManualDischargeEvent dischargeEventDate: ', dischargeEventDate);
    console.log('setManualDischargeEvent selectedContainerId: ', selectedContainerId);
    zbrtContainerManualDischargeEvent({
      method: 'POST',
      account_id: child_account.data?.id ? child_account.data?.id : maybe_account_id,
      cnt_id: selectedContainerId,
      data: {
        manual_discharge_event_ts: dateToGregorian(dischargeEventDate.toDate()),
      },
    })
      .then((res) => {
        console.log('zbrtContainerManualDischargeEvent res: ', res);
        console.log('zbrtContainerManualDischargeEvent res.ok: ', res.ok);
        console.log('zbrtContainerManualDischargeEvent res.status: ', res.status);
        if (!(res.status == 'success')) message.error('Something went wrong!');
        setContainerState();
      })
      .catch(() => {
        console.log('Oops zbrtContainerManualDischargeEvent errors!');
        message.error('Something went wrong!');
      });
  }

  function setManualStartStorage() {
    if (!startStorageDate) return;
    console.log('setManualStartStorage startStorageDate: ', startStorageDate);
    console.log('setManualStartStorage selectedContainerId: ', selectedContainerId);
    zbrtContainerManualStartStorage({
      method: 'POST',
      account_id: child_account.data?.id ? child_account.data?.id : maybe_account_id,
      cnt_id: selectedContainerId,
      data: {
        manual_start_storage_ts: dateToGregorian(startStorageDate.toDate()),
      },
    })
      .then((res) => {
        console.log('zbrtContainerManualStartStorage res: ', res);
        if (!(res.status == 'success')) message.error('Something went wrong!');
        setContainerState();
      })
      .catch(() => {
        console.log('Oops zbrtContainerManualStartStorage errors!');
        message.error('Something went wrong!');
      });
  }

  function setManualStorageIsOver() {
    if (!storageIsOverDate) return;
    console.log('setManualStorageIsOver storageIsOverDate: ', storageIsOverDate);
    console.log('setManualStorageIsOver selectedContainerId: ', selectedContainerId);
    zbrtContainerManualStorageIsOver({
      method: 'POST',
      account_id: child_account.data?.id ? child_account.data?.id : maybe_account_id,
      cnt_id: selectedContainerId,
      data: {
        manual_storage_is_over_ts: dateToGregorian(storageIsOverDate.toDate()),
      },
    })
      .then((res) => {
        console.log('zbrtContainerManualStorageIsOver res: ', res);
        if (!(res.status == 'success')) message.error('Something went wrong!');
        setContainerState();
      })
      .catch(() => {
        console.log('Oops zbrtContainerManualStorageIsOver errors!');
        message.error('Something went wrong!');
      });
  }

  function deleteManualStartPermit() {
    console.log('setManualStartPermit selectedContainerId: ', selectedContainerId);
    zbrtContainerManualStartPermit({
      method: 'DELETE',
      account_id: child_account.data?.id ? child_account.data?.id : maybe_account_id,
      cnt_id: selectedContainerId,
    })
      .then((res) => {
        console.log('zbrtContainerManualStartPermit res: ', res);
        if (!(res.status == 'success')) message.error('Something went wrong!');
        setContainerState();
      })
      .catch(() => {
        console.log('Oops zbrtContainerManualStartPermit errors!');
        message.error('Something went wrong!');
      });
  }

  function deleteManualSvhIsOver() {
    console.log('deleteManualSvhIsOver selectedContainerId: ', selectedContainerId);
    zbrtContainerManualSvhIsOver({
      method: 'DELETE',
      account_id: child_account.data?.id ? child_account.data?.id : maybe_account_id,
      cnt_id: selectedContainerId,
    })
      .then((res) => {
        console.log('zbrtContainerManualSvhIsOver res: ', res);
        if (!(res.status == 'success')) message.error('Something went wrong!');
        setContainerState();
      })
      .catch(() => {
        console.log('Oops zbrtContainerManualSvhIsOver errors!');
        message.error('Something went wrong!');
      });
  }

  function deleteManualLatestEvent() {
    console.log('deleteManualLatestEvent selectedContainerId: ', selectedContainerId);
    zbrtContainerManualLatestEvent({
      method: 'DELETE',
      account_id: child_account.data?.id ? child_account.data?.id : maybe_account_id,
      cnt_id: selectedContainerId,
    })
      .then((res) => {
        console.log('zbrtContainerManualLatestEvent res: ', res);
        if (!(res.status == 'success')) message.error('Something went wrong!');
        setContainerState();
      })
      .catch(() => {
        console.log('Oops zbrtContainerManualLatestEvent errors!');
        message.error('Something went wrong!');
      });
  }

  function deleteManualDischargeEvent() {
    console.log('deleteManualDischargeEvent selectedContainerId: ', selectedContainerId);
    zbrtContainerManualDischargeEvent({
      method: 'DELETE',
      account_id: child_account.data?.id ? child_account.data?.id : maybe_account_id,
      cnt_id: selectedContainerId,
    })
      .then((res) => {
        console.log('zbrtContainerManualDischargeEvent res: ', res);
        if (!(res.status == 'success')) message.error('Something went wrong!');
        setContainerState();
      })
      .catch(() => {
        console.log('Oops zbrtContainerManualDischargeEvent errors!');
        message.error('Something went wrong!');
      });
  }

  function deleteManualStartStorage() {
    console.log('deleteManualStartStorage selectedContainerId: ', selectedContainerId);
    zbrtContainerManualStartStorage({
      method: 'DELETE',
      account_id: child_account.data?.id ? child_account.data?.id : maybe_account_id,
      cnt_id: selectedContainerId,
    })
      .then((res) => {
        console.log('zbrtContainerManualStartStorage res: ', res);
        if (!(res.status == 'success')) message.error('Something went wrong!');
        setContainerState();
      })
      .catch(() => {
        console.log('Oops zbrtContainerManualStartStorage errors!');
        message.error('Something went wrong!');
      });
  }

  function deleteManualStorageIsOver() {
    console.log('deleteManualStorageIsOver selectedContainerId: ', selectedContainerId);
    zbrtContainerManualStorageIsOver({
      method: 'DELETE',
      account_id: child_account.data?.id ? child_account.data?.id : maybe_account_id,
      cnt_id: selectedContainerId,
    })
      .then((res) => {
        console.log('zbrtContainerManualStorageIsOver res: ', res);
        if (!(res.status == 'success')) message.error('Something went wrong!');
        setContainerState();
      })
      .catch(() => {
        console.log('Oops zbrtContainerManualStorageIsOver errors!');
        message.error('Something went wrong!');
      });
  }

  function btn_sync_container_with_tos() {
    console.log('btn_sync_container_with_tos selectedContainerId: ', selectedContainerId);
    zbrtSyncContainerWithTOS({
      method: 'PUT',
      account_id: child_account.data?.id ? child_account.data?.id : maybe_account_id,
      cnt_id: selectedContainerId,
      data: {
        cnt_id: selectedContainerId,
      },
    })
      .then((res) => {
        console.log('zbrtSyncContainerWithTOS res: ', res);
        if (!(res.status == 'success')) message.error('Something went wrong!');
        setContainerState();
      })
      .catch(() => {
        console.log('Oops zbrtSyncContainerWithTOS errors!');
        message.error('Something went wrong!');
      });
  }

  function checkEventName(cntDoc, eventName) {
    if (eventName == 'waggon_discharge_container' && cntDoc?.container?.is_danger == '1') {
      return 'waggon_arrival_dangerous_container';
    } else {
      return eventName;
    }
  }

  const items = _.keys(selectedContainer?.events_history)
    .sort()
    .map((key) => (
      <Timeline.Item key={key}>
        <Moment format="YYYY-MM-DD HH:mm:ss">{gregorianToDate(key)}</Moment>{' '}
        <span
          style={{ cursor: 'pointer', color: settings.primaryColor }}
          onClick={() => {
            console.log('onClick key: ', key);
            setSelectedAction(selectedContainer.events_history[key]);
            setIsActionDrawerVisible(true);
          }}
        >
          {formatMessage({
            id: `brt.${checkEventName(
              selectedContainer,
              selectedContainer.events_history[key].event_name,
            )}`,
            defaultMessage: checkEventName(
              selectedContainer,
              selectedContainer.events_history[key].event_name,
            ),
          })}
        </span>
      </Timeline.Item>
    ));

  const manservs = selectedContainer?.manual_services
    ? Object.values(selectedContainer?.manual_services)
    : [];

  const onActionDrawerClose = () => {
    setIsActionDrawerVisible(false);
    setSelectedAction(false);
  };

  const onRatesDrawerClose = () => {
    setIsRatesDrawerEditContainerServices(false);
  };

  function onManualServicesOnlyChange(checked, event) {
    console.log('onManualServicesOnlyChange checked: ', checked);
    console.log('onManualServicesOnlyChange selectedContainer: ', selectedContainer);
    event.stopPropagation();
    setExpDataSourceLoading(true);
    setServicesLoading(true);
    zbrtContainerManualServicesOnly({
      method: 'POST',
      account_id: child_account.data?.id ? child_account.data?.id : maybe_account_id,
      cnt_id: selectedContainerId,
      data: {
        manual_services_only: checked,
      },
    })
      .then((res) => {
        console.log('zbrtsDailyFeeDoc res: ', res);
        setContainerState();
        setExpDataSourceLoading(false);
        setServicesLoading(false);
      })
      .catch(() => {
        console.log('Oops onManualServicesOnlyChange errors!');
        message.error('Something went wrong!');
        setExpDataSourceLoading(false);
        setServicesLoading(false);
      });
  }

  const columns_manual_services = [
    {
      title: (
        <Fragment>
          <>{formatMessage({ id: 'core.Service_name', defaultMessage: 'Service' })}</>
          {authority?.currentAuthority?.includes('allow_update_requests') ? (
            <Tooltip
              placement="bottom"
              title={formatMessage({
                id: 'core.add_service_btn',
                defaultMessage: 'add service',
              })}
              arrow={{ pointAtCenter: true }}
              color={settings.primaryColor}
            >
              <Button
                danger
                type="link"
                size="small"
                icon={<PlusCircleOutlined style={{ color: settings.primaryColor }} />}
                onClick={() => {
                  setIsRatesDrawerEditContainerServices(true);
                  console.log('Add service clicked: ', selectedContainer);
                }}
              />
            </Tooltip>
          ) : null}
        </Fragment>
      ),
      dataIndex: 'name',
      key: 'name',
      width: '50%',
      render: (text, record) => record.rate_jobj?.name,
    },
    {
      title: formatMessage({ id: 'core.Date', defaultMessage: 'Date' }),
      dataIndex: 'service_ts',
      key: 'service_ts',
      align: 'center',
      render: (text, record) =>
        record?.service_ts ? (
          <Moment format="DD.MM.YYYY">{gregorianToDate(record?.service_ts)}</Moment>
        ) : null,
    },
    {
      title: formatMessage({ id: 'core.Rate', defaultMessage: 'Rate' }),
      dataIndex: 'rate',
      key: 'rate',
      align: 'center',
      render: (text, record) => record?.rate_jobj?.rate,
    },
    {
      title: formatMessage({ id: 'core.Quantity', defaultMessage: 'Quantity' }),
      dataIndex: 'quantity',
      key: 'quantity',
      align: 'center',
      render: (text, record) => record.quantity,
    },
    {
      title: formatMessage({ id: 'core.Amount', defaultMessage: 'Amount' }),
      dataIndex: 'amount',
      key: 'amount',
      align: 'center',
      render: (text, record) => Math.abs(record.rate_jobj?.rate * record.quantity),
    },
    {
      title: formatMessage({ id: 'core.Delete', defaultMessage: 'Delete' }),
      dataIndex: 'delete_col',
      key: 'delete_col',
      align: 'center',
      render: (text, record) => (
        <Popconfirm
          title={`${formatMessage({
            id: 'core.DeleteServiceLine',
            defaultMessage: 'Do you want to delete this service',
          })}?`}
          okText={formatMessage({ id: 'core.Delete', defaultMessage: 'Delete' })}
          cancelText={formatMessage({ id: 'core.Cancel', defaultMessage: 'Cancel' })}
          onConfirm={() => {
            console.log('Confirmed delete record: ', record);
            console.log(
              'Confirmed delete record.rate_jobj.nomenclature_key',
              record.rate_jobj?.nomenclature_key,
            );
            btn_delete_manual_service_line_clicked(record);
          }}
        >
          <Button
            danger
            type="link"
            size="small"
            icon={<DeleteOutlined style={{ color: settings.primaryColor }} />}
          />
        </Popconfirm>
      ),
    },
  ];

  const btn_delete_manual_service_line_clicked = (value) => {
    console.log('btn_delete_manual_service_line_clicked value: ', value);
    console.log(
      'btn_delete_manual_service_line_clicked value.nomenclature_key: ',
      value.rate_jobj?.nomenclature_key,
    );
    console.log(
      'btn_delete_manual_service_line_clicked selectedContainerId: ',
      selectedContainerId,
    );
    setExpDataSourceLoading(true);
    setServicesLoading(true);
    zbrtContainerManualService({
      method: 'DELETE',
      account_id: child_account.data?.id ? child_account.data?.id : maybe_account_id,
      cnt_id: selectedContainerId,
      service_id: [value.rate_jobj?.nomenclature_key, '-', value.ledger_type].join(''),
    })
      .then((res) => {
        console.log('zbrtsDailyFeeDoc res: ', res);
        setContainerState();
        setExpDataSourceLoading(false);
        setServicesLoading(false);
      })
      .catch(() => {
        console.log('Oops btn_delete_manual_service_line_clicked errors!');
        message.error('Something went wrong!');
        setExpDataSourceLoading(false);
        setServicesLoading(false);
      });
  };

  const columns = [
    {
      title: formatMessage({ id: 'core.Service_name', defaultMessage: 'Service' }),
      dataIndex: 'name',
      key: 'name',
      width: '50%',
      render: (text, record) => {
        if (
          record?.metadata?.rate_jobj?.date_start_ts &&
          record?.metadata?.rate_jobj?.date_end_ts
        ) {
          return (
            <span>
              {record?.metadata?.rate_jobj?.name} (
              <Moment format="DD.MM.YYYY">
                {gregorianToDate(record?.metadata?.rate_jobj?.date_start_ts)}
              </Moment>{' '}
              -{' '}
              <Moment format="DD.MM.YYYY">
                {gregorianToDate(record?.metadata?.rate_jobj?.date_end_ts)}
              </Moment>
              ). {record?.metadata?.rate_jobj?.plan_data?.ratedeck_webname}{' '}
            </span>
          );
        } else {
          return (
            <span>
              {record?.metadata?.rate_jobj?.name}.{' '}
              {record?.metadata?.rate_jobj?.plan_data?.ratedeck_webname}
            </span>
          );
        }
      },
    },
    {
      title: formatMessage({ id: 'core.Date', defaultMessage: 'Date' }),
      dataIndex: 'date',
      key: 'date',
      align: 'center',
      render: (text, record) =>
        record?.metadata?.service_ts ? (
          <Moment format="DD.MM.YYYY">{gregorianToDate(record.metadata?.service_ts)}</Moment>
        ) : (
          <Moment format="DD.MM.YYYY">{gregorianToDate(record.period?.start)}</Moment>
        ),
    },
    {
      title: formatMessage({ id: 'core.Rate', defaultMessage: 'Rate' }),
      dataIndex: 'rate',
      key: 'rate',
      align: 'center',
      render: (text, record) => record.metadata.rate_jobj.rate,
    },
    {
      title: formatMessage({ id: 'core.Quantity', defaultMessage: 'Quantity' }),
      dataIndex: 'quantity',
      key: 'quantity',
      align: 'center',
      render: (text, record) => record.usage.quantity,
    },
    {
      title: formatMessage({ id: 'core.Amount', defaultMessage: 'Amount' }),
      dataIndex: 'amount',
      key: 'amount',
      align: 'center',
      render: (text, record) => Math.abs(record.amount / 10000),
    },
  ];

  function onPredictionDateChange(value) {
    if (value) {
      console.log('onPredictionDateChange value: ', value);
      setPredictionDate(value.clone().set({ h: 9, m: 0 }));
      console.log(
        'onPredictionDateChange dateToGregorian(value.clone().set({ h: 9, m: 0 })): ',
        dateToGregorian(value.clone().set({ h: 9, m: 0 }).toDate()),
      );
    }
  }

  return (
    <>
      <Drawer
        title={
          selectedContainer ? (
            <>
              <b style={{ color: settings.primaryColor }}>
                {`${formatMessage({ id: 'core.Container', defaultMessage: 'Container' })}: `}
                {`${selectedContainer?.container?.cnt_name} (${selectedContainer?.container?.iso_code})`}
              </b>
            </>
          ) : (
            <span>null</span>
          )
        }
        width={isSmallDevice ? '100%' : '50%'}
        placement="right"
        onClose={onDrawerClose}
        open={isCntDrawerVisible}
      >
        <Collapse defaultActiveKey={['1']} accordion>
          <Panel
            header={formatMessage({
              id: 'core.Container_operations',
              defaultMessage: 'Container operations',
            })}
            extra={
              <span
                onClick={(e) => e.stopPropagation()}
                style={{ float: 'right', display: 'inline-flex' }}
              >
                <Popconfirm
                  placement="topLeft"
                  title={`${formatMessage({
                    id: 'core.sync_container_with_tos',
                    defaultMessage: 'sync container with tos',
                  })}?`}
                  okText={formatMessage({ id: 'core.Syncronise', defaultMessage: 'Syncronise' })}
                  cancelText={formatMessage({ id: 'core.Cancel', defaultMessage: 'Cancel' })}
                  onConfirm={() => {
                    console.log('Syncronise container clicked: ', selectedContainer?.id);
                    console.log('Syncronise container clicked2: ', selectedContainerId);
                    btn_sync_container_with_tos();
                  }}
                >
                  <Tooltip
                    placement="bottom"
                    title={formatMessage({
                      id: 'core.sync_container_with_tos',
                      defaultMessage: 'sync container with tos',
                    })}
                    arrow={{ pointAtCenter: true }}
                    color={settings.primaryColor}
                  >
                    <Button
                      danger
                      type="link"
                      size="small"
                      icon={<CloudDownloadOutlined style={{ color: settings.primaryColor }} />}
                    />
                  </Tooltip>
                </Popconfirm>
              </span>
            }
            key="1"
          >
            <Fragment>
              <Card hoverable className={styles.card} {...cardProps} key="cntoperations">
                <Card.Meta
                  description={
                    <Fragment>
                      <Timeline style={{ marginTop: '1em' }}>{items}</Timeline>
                      <ContainerActionDrawer
                        eventName={checkEventName(selectedContainer, selectedAction.event_name)}
                        selectedAction={selectedAction}
                        onActionDrawerClose={onActionDrawerClose}
                        isActionDrawerVisible={isActionDrawerVisible}
                      />
                    </Fragment>
                  }
                />
              </Card>
            </Fragment>
          </Panel>
          <Panel
            header={formatMessage({
              id: 'core.Overrides',
              defaultMessage: 'Overrides',
            })}
            key="10"
          >
            <Fragment>
              <Row gutter={16}>
                <Col span={12}>
                  <Card hoverable className={styles.card} {...cardProps} key="cntmanualoverrides3">
                    <Card.Meta
                      description={
                        <Fragment>
                          <span>НАЧАЛО ОБРАБОТКИ КТК:</span>
                          <span style={{ marginLeft: '0.7em', color: settings.primaryColor }}>
                            {selectedContainer?.manual_discharge_event_ts ? (
                              <Moment format="YYYY-MM-DD">
                                {gregorianToDate(selectedContainer?.manual_discharge_event_ts)}
                              </Moment>
                            ) : null}
                          </span>
                          {authority?.currentAuthority?.includes('allow_update_requests') ? (
                            <span>
                              {selectedContainer?.manual_discharge_event_ts ? (
                                <DeleteOutlined
                                  style={{ marginLeft: '1em' }}
                                  onClick={() => {
                                    deleteManualDischargeEvent();
                                  }}
                                />
                              ) : null}
                              <br />
                              <span>Изменить дату </span>
                              <DatePicker onChange={onManualDischargeEventChange} />
                              <SaveOutlined
                                style={{ marginLeft: '1em' }}
                                onClick={() => {
                                  setManualDischargeEvent();
                                }}
                              />
                            </span>
                          ) : null}
                        </Fragment>
                      }
                    />
                  </Card>
                </Col>
                <Col span={12}>
                  <Card hoverable className={styles.card} {...cardProps} key="cntmanualoverrides4">
                    <Card.Meta
                      description={
                        <Fragment>
                          <span>ЗАВЕРШЕНИЕ ОБРАБОТКИ КТК:</span>
                          <span style={{ marginLeft: '0.7em', color: settings.primaryColor }}>
                            {selectedContainer?.manual_latest_event_ts ? (
                              <Moment format="YYYY-MM-DD">
                                {gregorianToDate(selectedContainer?.manual_latest_event_ts)}
                              </Moment>
                            ) : null}
                          </span>
                          {authority?.currentAuthority?.includes('allow_update_requests') ? (
                            <span>
                              {selectedContainer?.manual_latest_event_ts ? (
                                <DeleteOutlined
                                  style={{ marginLeft: '1em' }}
                                  onClick={() => {
                                    deleteManualLatestEvent();
                                  }}
                                />
                              ) : null}
                              <br />
                              <span>Изменить дату </span>
                              <DatePicker onChange={onManualLatestEventChange} />
                              <SaveOutlined
                                style={{ marginLeft: '1em' }}
                                onClick={() => {
                                  setManualLatestEvent();
                                }}
                              />
                            </span>
                          ) : null}
                        </Fragment>
                      }
                    />
                  </Card>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={12}>
                  <Card hoverable className={styles.card} {...cardProps} key="cntmanualoverrides">
                    <Card.Meta
                      description={
                        <Fragment>
                          <span>РАЗРЕШЕНИЕ ПОМЕЩЕНИЯ НА ВХ:</span>
                          <span style={{ marginLeft: '0.7em', color: settings.primaryColor }}>
                            {selectedContainer?.manual_start_permit_ts ? (
                              <Moment format="YYYY-MM-DD">
                                {gregorianToDate(selectedContainer?.manual_start_permit_ts)}
                              </Moment>
                            ) : null}
                          </span>
                          {authority?.currentAuthority?.includes('allow_update_requests') ? (
                            <span>
                              {selectedContainer?.manual_start_permit_ts ? (
                                <DeleteOutlined
                                  style={{ marginLeft: '1em' }}
                                  onClick={() => {
                                    deleteManualStartPermit();
                                  }}
                                />
                              ) : null}
                              <br />
                              <span>Изменить дату </span>
                              <DatePicker onChange={onManualStartPermitChange} />
                              <SaveOutlined
                                style={{ marginLeft: '1em' }}
                                onClick={() => {
                                  setManualStartPermit();
                                }}
                              />
                            </span>
                          ) : null}
                        </Fragment>
                      }
                    />
                  </Card>
                </Col>
                <Col span={12}>
                  <Card hoverable className={styles.card} {...cardProps} key="cntmanualoverrides2">
                    <Card.Meta
                      description={
                        <Fragment>
                          <span>ВЫПУСК ПОСЛЕДНЕЙ ПАРТИИ ТОВАРА:</span>
                          <span style={{ marginLeft: '0.7em', color: settings.primaryColor }}>
                            {selectedContainer?.manual_svh_is_over_ts ? (
                              <Moment format="YYYY-MM-DD">
                                {gregorianToDate(selectedContainer?.manual_svh_is_over_ts)}
                              </Moment>
                            ) : null}
                          </span>
                          {authority?.currentAuthority?.includes('allow_update_requests') ? (
                            <span>
                              {selectedContainer?.manual_svh_is_over_ts ? (
                                <DeleteOutlined
                                  style={{ marginLeft: '1em' }}
                                  onClick={() => {
                                    deleteManualSvhIsOver();
                                  }}
                                />
                              ) : null}
                              <br />
                              <span>Изменить дату </span>
                              <DatePicker onChange={onManualSvhIsOverChange} />
                              <SaveOutlined
                                style={{ marginLeft: '1em' }}
                                onClick={() => {
                                  setManualSvhIsOver();
                                }}
                              />
                            </span>
                          ) : null}
                        </Fragment>
                      }
                    />
                  </Card>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={12}>
                  <Card hoverable className={styles.card} {...cardProps} key="cntmanualoverrides5">
                    <Card.Meta
                      description={
                        <Fragment>
                          <span>НАЧАЛО ХРАНЕНИЯ КТК:</span>
                          <span style={{ marginLeft: '0.7em', color: settings.primaryColor }}>
                            {selectedContainer?.manual_start_storage_ts ? (
                              <Moment format="YYYY-MM-DD">
                                {gregorianToDate(selectedContainer?.manual_start_storage_ts)}
                              </Moment>
                            ) : null}
                          </span>
                          {authority?.currentAuthority?.includes('allow_update_requests') ? (
                            <span>
                              {selectedContainer?.manual_start_storage_ts ? (
                                <DeleteOutlined
                                  style={{ marginLeft: '1em' }}
                                  onClick={() => {
                                    deleteManualStartStorage();
                                  }}
                                />
                              ) : null}
                              <br />
                              <span>Изменить дату </span>
                              <DatePicker onChange={onManualStartStorageChange} />
                              <SaveOutlined
                                style={{ marginLeft: '1em' }}
                                onClick={() => {
                                  setManualStartStorage();
                                }}
                              />
                            </span>
                          ) : null}
                        </Fragment>
                      }
                    />
                  </Card>
                </Col>
                <Col span={12}>
                  <Card hoverable className={styles.card} {...cardProps} key="cntmanualoverrides6">
                    <Card.Meta
                      description={
                        <Fragment>
                          <span>ЗАВЕРШЕНИЕ ХРАНЕНИЯ КТК:</span>
                          <span style={{ marginLeft: '0.7em', color: settings.primaryColor }}>
                            {selectedContainer?.manual_storage_is_over_ts ? (
                              <Moment format="YYYY-MM-DD">
                                {gregorianToDate(selectedContainer?.manual_storage_is_over_ts)}
                              </Moment>
                            ) : null}
                          </span>
                          {authority?.currentAuthority?.includes('allow_update_requests') ? (
                            <span>
                              {selectedContainer?.manual_storage_is_over_ts ? (
                                <DeleteOutlined
                                  style={{ marginLeft: '1em' }}
                                  onClick={() => {
                                    deleteManualStorageIsOver();
                                  }}
                                />
                              ) : null}
                              <br />
                              <span>Изменить дату </span>
                              <DatePicker onChange={onManualStorageIsOverChange} />
                              <SaveOutlined
                                style={{ marginLeft: '1em' }}
                                onClick={() => {
                                  setManualStorageIsOver();
                                }}
                              />
                            </span>
                          ) : null}
                        </Fragment>
                      }
                    />
                  </Card>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col span={12}>
                  <Card hoverable className={styles.card} {...cardProps} key="cntmanualoverrides7">
                    <Card.Meta
                      description={
                        <MaybeGondolaSelector
                          selectedContainer={selectedContainer}
                          setContainerState={setContainerState}
                          maybe_account_id={maybe_account_id}
                        />
                      }
                    />
                  </Card>
                </Col>
                <Col span={12}>
                  <Card hoverable className={styles.card} {...cardProps} key="cntmanualoverrides8">
                    <Card.Meta
                      description={
                        <ManualPartiAmountSelector
                          selectedContainer={selectedContainer}
                          setContainerState={setContainerState}
                          maybe_account_id={maybe_account_id}
                        />
                      }
                    />
                  </Card>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={12}>
                  <Card hoverable className={styles.card} {...cardProps} key="cntmanualoverrides9">
                    <Card.Meta
                      description={
                        <MaybeContTrainSelector
                          selectedContainer={selectedContainer}
                          setContainerState={setContainerState}
                          maybe_account_id={maybe_account_id}
                        />
                      }
                    />
                  </Card>
                </Col>
                <Col span={12}>
                  <Card hoverable className={styles.card} {...cardProps} key="cntmanualoverrides10">
                    <Card.Meta
                      description={
                        <MaybeDangerousSelector
                          selectedContainer={selectedContainer}
                          setContainerState={setContainerState}
                          maybe_account_id={maybe_account_id}
                        />
                      }
                    />
                  </Card>
                </Col>
              </Row>
            </Fragment>
          </Panel>
          <Panel
            header={formatMessage({
              id: 'core.Manually_added_services',
              defaultMessage: 'Manually added services',
            })}
            extra={
              <span
                onClick={(e) => e.stopPropagation()}
                style={{ float: 'right', display: 'inline-flex' }}
              >
                {!isSmallDevice
                  ? `${formatMessage({
                      id: 'core.bill_manually_added_services_only',
                      defaultMessage: 'bill manually added services only',
                    })}: `
                  : null}
                <Switch
                  key={`switch${selectedContainer?.id}`}
                  checked={selectedContainer?.manual_services_only}
                  onChange={(checked, event) => onManualServicesOnlyChange(checked, event)}
                  loading={expDataSourceLoading}
                  style={{ marginLeft: '0.5em', marginTop: '0.2em' }}
                  size="small"
                  disabled={!authority?.currentAuthority?.includes('allow_update_requests')}
                />
              </span>
            }
            key="2"
          >
            <Card hoverable className={styles.card} {...cardProps} key="cntmanualservices">
              <Card.Meta
                description={
                  <Fragment>
                    <Table
                      rowKey={(record) => record.id + record.nomenclature_key}
                      dataSource={manservs}
                      loading={servicesLoading}
                      columns={columns_manual_services}
                      pagination={false}
                      showHeader
                      size="small"
                    />

                    <RatesDrawerEditContainerServices
                      onRatesDrawerClose={onRatesDrawerClose}
                      isRatesDrawerVisible={isRatesDrawerEditContainerServices}
                      setExpDataSourceLoading={setExpDataSourceLoading}
                      setServicesLoading={setServicesLoading}
                      setIsRatesDrawerEditContainerServices={setIsRatesDrawerEditContainerServices}
                      selectedContainer={selectedContainer}
                      setSelectedContainer={setSelectedContainer}
                      setContainerState={setContainerState}
                    />
                  </Fragment>
                }
              />
            </Card>
          </Panel>
          {selectedContainer?.id?.startsWith('cnt-') ? (
            <Panel
              header={formatMessage({
                id: 'core.Container_services_cost_predictions',
                defaultMessage: 'Container services cost predictions',
              })}
              extra={
                <span
                  onClick={(e) => e.stopPropagation()}
                  style={{ float: 'right', display: 'inline-flex' }}
                >
                  <>
                    <span style={{ marginLeft: '0.5em', display: 'inline-flex' }}>
                      {formatMessage({
                        id: 'core.Estimated_removal_date',
                        defaultMessage: 'Estimated removal date',
                      })}
                    </span>{' '}
                    <DatePicker
                      format="DD.MM.YYYY"
                      style={{ marginLeft: '1em', display: 'inline-flex' }}
                      onChange={onPredictionDateChange}
                      defaultValue={predictionDate}
                    />
                  </>
                </span>
              }
              key="3"
            >
              <Card hoverable className={styles.card} {...cardProps} key="cntservicespredictions">
                <Card.Meta
                  description={
                    <ContainerServicesCostPredictions
                      selectedContainerId={selectedContainerId}
                      getLedgersFun={zbrtLedgersPredictionsByCnt}
                      predictionDate={predictionDate}
                    />
                  }
                />
              </Card>
            </Panel>
          ) : (
            <Panel
              header={formatMessage({
                id: 'core.Container_services',
                defaultMessage: 'Container services',
              })}
              key="4"
            >
              <Card hoverable className={styles.card} {...cardProps} key="cntservices">
                <Card.Meta
                  description={
                    <ContainerServicesCostPredictions
                      selectedContainer={selectedContainer}
                      getLedgersFun={zbrtLedgersByCnt}
                      expDataSourceLoading={expDataSourceLoading}
                    />
                  }
                />
              </Card>
            </Panel>
          )}
        </Collapse>
      </Drawer>
    </>
  );
};

export default connect(({ settings, kz_account, child_account, brt_child_account, authority }) => ({
  settings,
  kz_account,
  child_account,
  brt_child_account,
  authority,
}))(ContainerDrawer);
