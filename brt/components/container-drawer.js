import {
  CloudDownloadOutlined,
  DeleteOutlined,
  IssuesCloseOutlined,
  PlusCircleOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import {
  Button,
  Card,
  Col,
  Collapse,
  DatePicker,
  Drawer,
  Flex,
  Input,
  Popconfirm,
  Popover,
  Row,
  Select,
  Space,
  Switch,
  Table,
  Timeline,
  Tooltip,
  message,
} from 'antd';
import dayjs from 'dayjs';
import * as _ from 'lodash';
import { Fragment, useEffect, useState } from 'react';
import ReactJson from 'react-json-view';
import Moment from 'react-moment';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';

import {
  zbrtContainer,
  zbrtContainerManualService,
  zbrtContainerManualServicesOnly,
  zbrtContainerServicesRecalc,
  zbrtLedgersByCnt,
  zbrtLedgersPredictionsByCnt,
  zbrtSyncContainerWithTOS,
} from '@/pages/brt-portal/services/zbrt';
import styles from '@/pages/brt-portal/style.less';
import { cardProps, reactJsonProps } from '@/pages/brt-portal/utils/props';
import { dateToGregorian, gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import ContainerActionDrawer from './container-action-drawer';
import ContainerChangesLog from './container-changes-log';
import ContainerDislocation3 from './container-dislocation3';
import ContainerServicesCostPredictions from './container-services-cost-predictions';
import ManualDischargeEventName from './manual-discharge-event-name';
import ManualDischargeEventTs from './manual-discharge-event-ts';
import ManualLatestEventName from './manual-latest-event-name';
import ManualLatestEventTs from './manual-latest-event-ts';
import ManualNoCntArrivalServices from './manual-no-cnt-arrival-services';
import ManualNoCntDepartureServices from './manual-no-cnt-departure-services';
import ManualNoCntOnlyAutomobileServices from './manual-no-cnt-only-automobile-services';
import ManualPartiAmountSelector from './manual-parti-amount-selector';
import ManualStartPermitTs from './manual-start-permit-ts';
import ManualStartStorageTs from './manual-start-storage-ts';
import ManualStorageIsOverTs from './manual-storage-is-over-ts';
import ManualSvhIsOverTs from './manual-svh-is-over-ts';
import MaybeContTrainOutSelector from './maybe-cont-train-out-selector';
import MaybeContTrainSelector from './maybe-cont-train-selector';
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
  const [predictionDate, setPredictionDate] = useState(dayjs().startOf('day'));
  const [openManualServicesSwitch, setOpenManualServicesSwitch] = useState(false);
  const [disabled, setDisabled] = useState(true);
  const [adjustmentsHistory, setAdjustmentsHistory] = useState();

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
    setAdjustmentsHistory();
    zbrtContainer({
      account_id: child_account.data?.id ? child_account.data?.id : maybe_account_id,
      cnt_id: selectedContainerId,
      method: 'GET',
    })
      .then((cnt_resp) => {
        console.log('setContainerState zbrtContainer resp: ', cnt_resp);
        setSelectedContainer(cnt_resp.data);
        const keys = Object.keys(cnt_resp.data);
        const filtered = keys.find(
          (element) =>
            element.startsWith('manual_svh_is_over') ||
            element.startsWith('manual_start_storage') ||
            element.startsWith('manual_start_permit') ||
            element.startsWith('manual_storage_is_over') ||
            element.startsWith('manual_latest_event') ||
            element.startsWith('manual_discharge_event') ||
            element.startsWith('manual_is_cont_train') ||
            element.startsWith('manual_is_cont_train_out') ||
            element.startsWith('manual_amount_parti') ||
            element.startsWith('manual_inv_plan_car_type_code') ||
            element.startsWith('manual_is_danger') ||
            element.startsWith('manual_discharge_event_name') ||
            element.startsWith('manual_latest_event_name') ||
            element.startsWith('manual_no_cnt_arrival_services') ||
            element.startsWith('manual_no_cnt_arrival_services') ||
            element.startsWith('manual_no_cnt_departure_services') ||
            element.startsWith('manual_no_cnt_only_automobile_services'),
        );
        setAdjustmentsHistory(filtered);
      })
      .catch(() => {
        console.log('Oops errors!');
        setSelectedContainer(false);
      });
  }

  const [switchStatusForChange, setSwitchStatusForChange] = useState({
    record_id: '',
    checked: false,
    event: '',
    selected: '',
    comment: '',
  });
  const [switchCommentForChange, setSwitchCommentForChange] = useState(false);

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
    console.log(value);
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

  const setSwitchEvent = (record_id, value) => {
    console.log(value);
    if (record_id === switchStatusForChange.record_id) {
      setSwitchStatusForChange({
        record_id: record_id,
        checked: switchStatusForChange.checked,
        event: value,
        selected: switchStatusForChange.selected,
        comment: switchStatusForChange.comment,
      });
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
        if (!(res.status === 'success')) message.error('Something went wrong!');
        setContainerState();
      })
      .catch(() => {
        console.log('Oops zbrtSyncContainerWithTOS errors!');
        message.error('Something went wrong!');
      });
  }

  function checkEventName(cntDoc, eventName) {
    if (eventName === 'waggon_discharge_container' && cntDoc?.container?.is_danger === '1') {
      return 'waggon_arrival_dangerous_container';
    } else {
      return eventName;
    }
  }

  const items = _.keys(selectedContainer?.events_history)
    .sort()
    .map((key) => ({
      children: (
        <span>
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
        </span>
      ),
    }));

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

  function onManualServicesOnlyChangeConfirm(selectedContainerIdConfirm) {
    if (selectedContainerIdConfirm === switchStatusForChange.record_id) {
      onManualServicesOnlyChange(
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

  function onManualServicesOnlyChange(checked, event, selected, comment) {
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
        type: selected,
        comment: comment,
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

  function btnRecalcContainer() {
    setExpDataSourceLoading(true);
    setServicesLoading(true);
    zbrtContainerServicesRecalc({
      method: 'POST',
      account_id: child_account.data?.id ? child_account.data?.id : maybe_account_id,
      cnt_id: selectedContainerId,
      data: {
        cnt_id: selectedContainerId,
      },
    })
      .then((res) => {
        console.log('zbrtsContainerRecalc res: ', res);
        setContainerState();
        setExpDataSourceLoading(false);
        setServicesLoading(false);
      })
      .catch(() => {
        console.log('Oops onManualServicesRecalc errors!');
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

  // const columns = [
  //   {
  //     title: formatMessage({ id: 'core.Service_name', defaultMessage: 'Service' }),
  //     dataIndex: 'name',
  //     key: 'name',
  //     width: '50%',
  //     render: (text, record) => {
  //       if (
  //         record?.metadata?.rate_jobj?.date_start_ts &&
  //         record?.metadata?.rate_jobj?.date_end_ts
  //       ) {
  //         return (
  //           <span>
  //             {record?.metadata?.rate_jobj?.name} (
  //             <Moment format="DD.MM.YYYY">
  //               {gregorianToDate(record?.metadata?.rate_jobj?.date_start_ts)}
  //             </Moment>{' '}
  //             -{' '}
  //             <Moment format="DD.MM.YYYY">
  //               {gregorianToDate(record?.metadata?.rate_jobj?.date_end_ts)}
  //             </Moment>
  //             ). {record?.metadata?.rate_jobj?.plan_data?.ratedeck_webname}{' '}
  //           </span>
  //         );
  //       } else {
  //         return (
  //           <span>
  //             {record?.metadata?.rate_jobj?.name}.{' '}
  //             {record?.metadata?.rate_jobj?.plan_data?.ratedeck_webname}
  //           </span>
  //         );
  //       }
  //     },
  //   },
  //   {
  //     title: formatMessage({ id: 'core.Date', defaultMessage: 'Date' }),
  //     dataIndex: 'date',
  //     key: 'date',
  //     align: 'center',
  //     render: (text, record) =>
  //       record?.metadata?.service_ts ? (
  //         <Moment format="DD.MM.YYYY">{gregorianToDate(record.metadata?.service_ts)}</Moment>
  //       ) : (
  //         <Moment format="DD.MM.YYYY">{gregorianToDate(record.period?.start)}</Moment>
  //       ),
  //   },
  //   {
  //     title: formatMessage({ id: 'core.Rate', defaultMessage: 'Rate' }),
  //     dataIndex: 'rate',
  //     key: 'rate',
  //     align: 'center',
  //     render: (text, record) => record.metadata.rate_jobj.rate,
  //   },
  //   {
  //     title: formatMessage({ id: 'core.Quantity', defaultMessage: 'Quantity' }),
  //     dataIndex: 'quantity',
  //     key: 'quantity',
  //     align: 'center',
  //     render: (text, record) => record.usage.quantity,
  //   },
  //   {
  //     title: formatMessage({ id: 'core.Amount', defaultMessage: 'Amount' }),
  //     dataIndex: 'amount',
  //     key: 'amount',
  //     align: 'center',
  //     render: (text, record) => Math.abs(record.amount / 10000),
  //   },
  // ];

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

  const item1 = {
    key: '1',
    label: formatMessage({
      id: 'core.Container_operations',
      defaultMessage: 'Container operations',
    }),
    children: (
      <Card hoverable className={styles.card} {...cardProps} key="cntoperations">
        <Card.Meta
          description={
            <Fragment>
              <Timeline style={{ marginTop: '1em' }} items={items} />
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
    ),
    extra: (
      <span onClick={(e) => e.stopPropagation()} style={{ float: 'right', display: 'inline-flex' }}>
        <Popconfirm
          placement="topLeft"
          title={`${formatMessage({
            id: 'core.recalc_container',
            defaultMessage: 'Recalc container',
          })}?`}
          okText={formatMessage({ id: 'core.Recalc', defaultMessage: 'Recalc' })}
          cancelText={formatMessage({ id: 'core.Cancel', defaultMessage: 'Cancel' })}
          onConfirm={() => {
            btnRecalcContainer();
          }}
        >
          <Tooltip
            placement="bottom"
            title={formatMessage({
              id: 'core.recalc_container',
              defaultMessage: 'Recalc container',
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
        {authority?.currentAuthority?.includes('all_billing_corrections') ? (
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
        ) : null}
      </span>
    ),
  };

  const item2 =
    authority?.currentAuthority?.includes('customer_support_billing_corrections') ||
    authority?.currentAuthority?.includes('all_billing_corrections')
      ? {
          key: '2',
          label: (
            <Space>
              {formatMessage({
                id: 'core.Overrides',
                defaultMessage: 'Overrides',
              })}
              {adjustmentsHistory ? (
                <Tooltip
                  placement="right"
                  title={formatMessage({
                    id: 'core.manually_corrected',
                    defaultMessage: 'manually corrected',
                  })}
                  color={settings.primaryColor}
                >
                  <IssuesCloseOutlined
                    style={{ color: settings.primaryColor, paddingRight: '0.5em' }}
                  />
                </Tooltip>
              ) : (
                <></>
              )}
            </Space>
          ),
          children: (
            <Fragment>
              {authority?.currentAuthority?.includes('customer_support_billing_corrections') ||
              authority?.currentAuthority?.includes('all_billing_corrections') ? (
                <Card hoverable className={styles.card} {...cardProps} key="cntoperations">
                  <Card.Meta
                    description={
                      <Fragment>
                        <Row gutter={16}>
                          <Col span={12}>
                            <Card
                              hoverable
                              className={styles.card}
                              {...cardProps}
                              key="cntmanualoverrides"
                            >
                              <Card.Meta
                                description={
                                  <ManualStartPermitTs
                                    selectedContainer={selectedContainer}
                                    selectedContainerId={selectedContainerId}
                                    setContainerState={setContainerState}
                                    maybe_account_id={maybe_account_id}
                                    setSwitchChange={setSwitchChange}
                                    setSwitchSelect={setSwitchSelect}
                                    setSwitchComment={setSwitchComment}
                                    setSwitchCommentForChange={setSwitchCommentForChange}
                                    setSwitchStatusForChange={setSwitchStatusForChange}
                                    switchStatusForChange={switchStatusForChange}
                                    switchCommentForChange={switchCommentForChange}
                                    optionsForSwitchCheck={optionsForSwitchCheck}
                                    setSwitchEvent={setSwitchEvent}
                                    optionsForSwitchCheckCancel={optionsForSwitchCheckCancel}
                                  />
                                }
                              />
                            </Card>
                          </Col>
                          <Col span={12}>
                            <Card
                              hoverable
                              className={styles.card}
                              {...cardProps}
                              key="cntmanualoverrides2"
                            >
                              <Card.Meta
                                description={
                                  <ManualSvhIsOverTs
                                    selectedContainer={selectedContainer}
                                    selectedContainerId={selectedContainerId}
                                    setContainerState={setContainerState}
                                    maybe_account_id={maybe_account_id}
                                    setSwitchChange={setSwitchChange}
                                    setSwitchSelect={setSwitchSelect}
                                    setSwitchComment={setSwitchComment}
                                    setSwitchCommentForChange={setSwitchCommentForChange}
                                    setSwitchStatusForChange={setSwitchStatusForChange}
                                    switchStatusForChange={switchStatusForChange}
                                    switchCommentForChange={switchCommentForChange}
                                    optionsForSwitchCheck={optionsForSwitchCheck}
                                    setSwitchEvent={setSwitchEvent}
                                    optionsForSwitchCheckCancel={optionsForSwitchCheckCancel}
                                  />
                                }
                              />
                            </Card>
                          </Col>
                        </Row>
                        <Row gutter={16}>
                          <Col span={12}>
                            <Card
                              hoverable
                              className={styles.card}
                              {...cardProps}
                              key="cntmanualoverrides5"
                            >
                              <Card.Meta
                                description={
                                  <ManualStartStorageTs
                                    selectedContainer={selectedContainer}
                                    selectedContainerId={selectedContainerId}
                                    setContainerState={setContainerState}
                                    maybe_account_id={maybe_account_id}
                                    setSwitchChange={setSwitchChange}
                                    setSwitchSelect={setSwitchSelect}
                                    setSwitchComment={setSwitchComment}
                                    setSwitchCommentForChange={setSwitchCommentForChange}
                                    setSwitchStatusForChange={setSwitchStatusForChange}
                                    switchStatusForChange={switchStatusForChange}
                                    switchCommentForChange={switchCommentForChange}
                                    optionsForSwitchCheck={optionsForSwitchCheck}
                                    setSwitchEvent={setSwitchEvent}
                                    optionsForSwitchCheckCancel={optionsForSwitchCheckCancel}
                                  />
                                }
                              />
                            </Card>
                          </Col>
                          <Col span={12}>
                            <Card
                              hoverable
                              className={styles.card}
                              {...cardProps}
                              key="cntmanualoverrides6"
                            >
                              <Card.Meta
                                description={
                                  <ManualStorageIsOverTs
                                    selectedContainer={selectedContainer}
                                    selectedContainerId={selectedContainerId}
                                    setContainerState={setContainerState}
                                    maybe_account_id={maybe_account_id}
                                    setSwitchChange={setSwitchChange}
                                    setSwitchSelect={setSwitchSelect}
                                    setSwitchComment={setSwitchComment}
                                    setSwitchCommentForChange={setSwitchCommentForChange}
                                    setSwitchStatusForChange={setSwitchStatusForChange}
                                    switchStatusForChange={switchStatusForChange}
                                    switchCommentForChange={switchCommentForChange}
                                    optionsForSwitchCheck={optionsForSwitchCheck}
                                    setSwitchEvent={setSwitchEvent}
                                    optionsForSwitchCheckCancel={optionsForSwitchCheckCancel}
                                  />
                                }
                              />
                            </Card>
                          </Col>
                        </Row>

                        <Row gutter={16}>
                          <Col span={12}>
                            <Card
                              hoverable
                              className={styles.card}
                              {...cardProps}
                              key="cntmanualoverrides7"
                            >
                              <Card.Meta
                                description={
                                  <MaybeGondolaSelector
                                    selectedContainer={selectedContainer}
                                    setContainerState={setContainerState}
                                    maybe_account_id={maybe_account_id}
                                    setSwitchChange={setSwitchChange}
                                    setSwitchSelect={setSwitchSelect}
                                    setSwitchComment={setSwitchComment}
                                    setSwitchCommentForChange={setSwitchCommentForChange}
                                    setSwitchStatusForChange={setSwitchStatusForChange}
                                    switchStatusForChange={switchStatusForChange}
                                    switchCommentForChange={switchCommentForChange}
                                    optionsForSwitchCheck={optionsForSwitchCheck}
                                    setSwitchEvent={setSwitchEvent}
                                    optionsForSwitchCheckCancel={optionsForSwitchCheckCancel}
                                  />
                                }
                              />
                            </Card>
                          </Col>
                          <Col span={12}>
                            <Card
                              hoverable
                              className={styles.card}
                              {...cardProps}
                              key="cntmanualoverrides8"
                            >
                              <Card.Meta
                                description={
                                  <ManualPartiAmountSelector
                                    selectedContainer={selectedContainer}
                                    setContainerState={setContainerState}
                                    maybe_account_id={maybe_account_id}
                                    setSwitchChange={setSwitchChange}
                                    setSwitchSelect={setSwitchSelect}
                                    setSwitchComment={setSwitchComment}
                                    setSwitchCommentForChange={setSwitchCommentForChange}
                                    setSwitchStatusForChange={setSwitchStatusForChange}
                                    switchStatusForChange={switchStatusForChange}
                                    switchCommentForChange={switchCommentForChange}
                                    optionsForSwitchCheck={optionsForSwitchCheck}
                                    setSwitchEvent={setSwitchEvent}
                                    optionsForSwitchCheckCancel={optionsForSwitchCheckCancel}
                                  />
                                }
                              />
                            </Card>
                          </Col>
                        </Row>
                        <Row gutter={16}>
                          <Col span={12}>
                            <Card
                              hoverable
                              className={styles.card}
                              {...cardProps}
                              key="cntmanualoverrides9"
                            >
                              <Card.Meta
                                description={
                                  <MaybeContTrainSelector
                                    selectedContainer={selectedContainer}
                                    setContainerState={setContainerState}
                                    maybe_account_id={maybe_account_id}
                                    setSwitchChange={setSwitchChange}
                                    setSwitchSelect={setSwitchSelect}
                                    setSwitchComment={setSwitchComment}
                                    setSwitchCommentForChange={setSwitchCommentForChange}
                                    setSwitchStatusForChange={setSwitchStatusForChange}
                                    switchStatusForChange={switchStatusForChange}
                                    switchCommentForChange={switchCommentForChange}
                                    optionsForSwitchCheck={optionsForSwitchCheck}
                                    setSwitchEvent={setSwitchEvent}
                                    optionsForSwitchCheckCancel={optionsForSwitchCheckCancel}
                                  />
                                }
                              />
                            </Card>
                          </Col>
                          <Col span={12}>
                            <Card
                              hoverable
                              className={styles.card}
                              {...cardProps}
                              key="cntmanualoverrides10"
                            >
                              <Card.Meta
                                description={
                                  <MaybeContTrainOutSelector
                                    selectedContainer={selectedContainer}
                                    setContainerState={setContainerState}
                                    maybe_account_id={maybe_account_id}
                                    setSwitchChange={setSwitchChange}
                                    setSwitchSelect={setSwitchSelect}
                                    setSwitchComment={setSwitchComment}
                                    setSwitchCommentForChange={setSwitchCommentForChange}
                                    setSwitchStatusForChange={setSwitchStatusForChange}
                                    switchStatusForChange={switchStatusForChange}
                                    switchCommentForChange={switchCommentForChange}
                                    optionsForSwitchCheck={optionsForSwitchCheck}
                                    setSwitchEvent={setSwitchEvent}
                                    optionsForSwitchCheckCancel={optionsForSwitchCheckCancel}
                                  />
                                }
                              />
                            </Card>
                          </Col>
                        </Row>
                      </Fragment>
                    }
                  />
                </Card>
              ) : null}
              {authority?.currentAuthority?.includes('all_billing_corrections') ? (
                <Card
                  hoverable
                  className={styles.card}
                  {...cardProps}
                  key="all_billing_corrections_card"
                >
                  <Card.Meta
                    description={
                      <Fragment>
                        <Row gutter={16}>
                          <Col span={12}>
                            <Card
                              hoverable
                              className={styles.card}
                              {...cardProps}
                              key="cntmanualoverrides3"
                            >
                              <Card.Meta
                                description={
                                  <ManualDischargeEventTs
                                    selectedContainer={selectedContainer}
                                    selectedContainerId={selectedContainerId}
                                    setContainerState={setContainerState}
                                    maybe_account_id={maybe_account_id}
                                    setSwitchChange={setSwitchChange}
                                    setSwitchSelect={setSwitchSelect}
                                    setSwitchComment={setSwitchComment}
                                    setSwitchCommentForChange={setSwitchCommentForChange}
                                    setSwitchStatusForChange={setSwitchStatusForChange}
                                    switchStatusForChange={switchStatusForChange}
                                    switchCommentForChange={switchCommentForChange}
                                    optionsForSwitchCheck={optionsForSwitchCheck}
                                    setSwitchEvent={setSwitchEvent}
                                    optionsForSwitchCheckCancel={optionsForSwitchCheckCancel}
                                  />
                                }
                              />
                            </Card>
                          </Col>
                          <Col span={12}>
                            <Card
                              hoverable
                              className={styles.card}
                              {...cardProps}
                              key="cntmanualoverrides4"
                            >
                              <Card.Meta
                                description={
                                  <ManualLatestEventTs
                                    selectedContainer={selectedContainer}
                                    selectedContainerId={selectedContainerId}
                                    setContainerState={setContainerState}
                                    maybe_account_id={maybe_account_id}
                                    setSwitchChange={setSwitchChange}
                                    setSwitchSelect={setSwitchSelect}
                                    setSwitchComment={setSwitchComment}
                                    setSwitchCommentForChange={setSwitchCommentForChange}
                                    setSwitchStatusForChange={setSwitchStatusForChange}
                                    switchStatusForChange={switchStatusForChange}
                                    switchCommentForChange={switchCommentForChange}
                                    optionsForSwitchCheck={optionsForSwitchCheck}
                                    setSwitchEvent={setSwitchEvent}
                                    optionsForSwitchCheckCancel={optionsForSwitchCheckCancel}
                                  />
                                }
                              />
                            </Card>
                          </Col>
                        </Row>
                        <Row gutter={16}>
                          <Col span={12}>
                            <Card
                              hoverable
                              className={styles.card}
                              {...cardProps}
                              key="cntmanualoverrides12"
                            >
                              <Card.Meta
                                description={
                                  <ManualDischargeEventName
                                    selectedContainer={selectedContainer}
                                    setContainerState={setContainerState}
                                    maybe_account_id={maybe_account_id}
                                    setSwitchChange={setSwitchChange}
                                    setSwitchSelect={setSwitchSelect}
                                    setSwitchComment={setSwitchComment}
                                    setSwitchCommentForChange={setSwitchCommentForChange}
                                    setSwitchStatusForChange={setSwitchStatusForChange}
                                    switchStatusForChange={switchStatusForChange}
                                    switchCommentForChange={switchCommentForChange}
                                    optionsForSwitchCheck={optionsForSwitchCheck}
                                    setSwitchEvent={setSwitchEvent}
                                    optionsForSwitchCheckCancel={optionsForSwitchCheckCancel}
                                  />
                                }
                              />
                            </Card>
                          </Col>
                          <Col span={12}>
                            <Card
                              hoverable
                              className={styles.card}
                              {...cardProps}
                              key="cntmanualoverrides13"
                            >
                              <Card.Meta
                                description={
                                  <ManualLatestEventName
                                    selectedContainer={selectedContainer}
                                    setContainerState={setContainerState}
                                    maybe_account_id={maybe_account_id}
                                    setSwitchChange={setSwitchChange}
                                    setSwitchSelect={setSwitchSelect}
                                    setSwitchComment={setSwitchComment}
                                    setSwitchCommentForChange={setSwitchCommentForChange}
                                    setSwitchStatusForChange={setSwitchStatusForChange}
                                    switchStatusForChange={switchStatusForChange}
                                    switchCommentForChange={switchCommentForChange}
                                    optionsForSwitchCheck={optionsForSwitchCheck}
                                    setSwitchEvent={setSwitchEvent}
                                    optionsForSwitchCheckCancel={optionsForSwitchCheckCancel}
                                  />
                                }
                              />
                            </Card>
                          </Col>
                        </Row>
                        <Row gutter={16}>
                          <Col span={12}>
                            <Card
                              hoverable
                              className={styles.card}
                              {...cardProps}
                              key="cntmanualoverrides14"
                            >
                              <Card.Meta
                                description={
                                  <ManualNoCntArrivalServices
                                    selectedContainer={selectedContainer}
                                    setContainerState={setContainerState}
                                    maybe_account_id={maybe_account_id}
                                    setSwitchChange={setSwitchChange}
                                    setSwitchSelect={setSwitchSelect}
                                    setSwitchComment={setSwitchComment}
                                    setSwitchCommentForChange={setSwitchCommentForChange}
                                    setSwitchStatusForChange={setSwitchStatusForChange}
                                    switchStatusForChange={switchStatusForChange}
                                    switchCommentForChange={switchCommentForChange}
                                    optionsForSwitchCheck={optionsForSwitchCheck}
                                    setSwitchEvent={setSwitchEvent}
                                    optionsForSwitchCheckCancel={optionsForSwitchCheckCancel}
                                  />
                                }
                              />
                            </Card>
                          </Col>
                          <Col span={12}>
                            <Card
                              hoverable
                              className={styles.card}
                              {...cardProps}
                              key="cntmanualoverrides15"
                            >
                              <Card.Meta
                                description={
                                  <ManualNoCntDepartureServices
                                    selectedContainer={selectedContainer}
                                    setContainerState={setContainerState}
                                    maybe_account_id={maybe_account_id}
                                    setSwitchChange={setSwitchChange}
                                    setSwitchSelect={setSwitchSelect}
                                    setSwitchComment={setSwitchComment}
                                    setSwitchCommentForChange={setSwitchCommentForChange}
                                    setSwitchStatusForChange={setSwitchStatusForChange}
                                    switchStatusForChange={switchStatusForChange}
                                    switchCommentForChange={switchCommentForChange}
                                    optionsForSwitchCheck={optionsForSwitchCheck}
                                    setSwitchEvent={setSwitchEvent}
                                    optionsForSwitchCheckCancel={optionsForSwitchCheckCancel}
                                  />
                                }
                              />
                            </Card>
                          </Col>
                        </Row>
                        <Row gutter={16}>
                          <Col span={12}>
                            <Card
                              hoverable
                              className={styles.card}
                              {...cardProps}
                              key="cntmanualoverrides16"
                            >
                              <Card.Meta
                                description={
                                  <ManualNoCntOnlyAutomobileServices
                                    selectedContainer={selectedContainer}
                                    setContainerState={setContainerState}
                                    maybe_account_id={maybe_account_id}
                                    setSwitchChange={setSwitchChange}
                                    setSwitchSelect={setSwitchSelect}
                                    setSwitchComment={setSwitchComment}
                                    setSwitchCommentForChange={setSwitchCommentForChange}
                                    setSwitchStatusForChange={setSwitchStatusForChange}
                                    switchStatusForChange={switchStatusForChange}
                                    switchCommentForChange={switchCommentForChange}
                                    optionsForSwitchCheck={optionsForSwitchCheck}
                                    setSwitchEvent={setSwitchEvent}
                                    optionsForSwitchCheckCancel={optionsForSwitchCheckCancel}
                                  />
                                }
                              />
                            </Card>
                          </Col>
                          <Col span={12}>
                            <Card
                              hoverable
                              className={styles.card}
                              {...cardProps}
                              key="cntmanualoverrides17"
                            >
                              <Card.Meta
                                description={
                                  <MaybeDangerousSelector
                                    selectedContainer={selectedContainer}
                                    setContainerState={setContainerState}
                                    maybe_account_id={maybe_account_id}
                                    setSwitchChange={setSwitchChange}
                                    setSwitchSelect={setSwitchSelect}
                                    setSwitchComment={setSwitchComment}
                                    setSwitchCommentForChange={setSwitchCommentForChange}
                                    setSwitchStatusForChange={setSwitchStatusForChange}
                                    switchStatusForChange={switchStatusForChange}
                                    switchCommentForChange={switchCommentForChange}
                                    optionsForSwitchCheck={optionsForSwitchCheck}
                                    setSwitchEvent={setSwitchEvent}
                                    optionsForSwitchCheckCancel={optionsForSwitchCheckCancel}
                                  />
                                }
                              />
                            </Card>
                          </Col>
                        </Row>
                      </Fragment>
                    }
                  />
                </Card>
              ) : null}
            </Fragment>
          ),
        }
      : null;
  const item3 = {
    key: '3',
    label: formatMessage({
      id: 'core.Manually_added_services',
      defaultMessage: 'Manually added services',
    }),
    children: (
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
    ),
    extra: (
      <span onClick={(e) => e.stopPropagation()} style={{ float: 'right', display: 'inline-flex' }}>
        {!isSmallDevice
          ? `${formatMessage({
              id: 'core.bill_manually_added_services_only',
              defaultMessage: 'bill manually added services only',
            })}: `
          : null}
        {authority?.currentAuthority?.includes('customer_support_billing_corrections') ||
        authority?.currentAuthority?.includes('all_billing_corrections') ? (
          <span>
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
                      !selectedContainer?.manual_services_only
                        ? optionsForSwitchCheck
                        : optionsForSwitchCheckCancel
                    }
                    onChange={(e) => {
                      setSwitchSelect(selectedContainer.id, e);
                      checkDisabled('select', e);
                    }}
                    style={{ minWidth: '400px' }}
                  />
                  {switchCommentForChange ? (
                    <Input
                      onChange={(e) => {
                        setSwitchComment(selectedContainer.id, e.target.value, e);
                        checkDisabled('comment', e.target.value);
                      }}
                      style={{ minWidth: '400px', padding: '5px' }}
                    />
                  ) : null}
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
                        onManualServicesOnlyChangeConfirm(selectedContainer?.id);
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
                key={`switch${selectedContainer?.id}`}
                checked={selectedContainer?.manual_services_only}
                onChange={(checked, event) =>
                  setSwitchChange(selectedContainer?.id, checked, event)
                }
                loading={expDataSourceLoading}
                style={{ marginLeft: '0.5em', marginTop: '0.2em' }}
                size="small"
                disabled={!authority?.currentAuthority?.includes('allow_update_requests')}
              />
            </Popover>
          </span>
        ) : (
          <Switch
            key={`switch${selectedContainer?.id}`}
            checked={selectedContainer?.manual_services_only}
            loading={expDataSourceLoading}
            style={{ marginLeft: '0.5em', marginTop: '0.2em' }}
            size="small"
            disabled={true}
          />
        )}
      </span>
    ),
  };
  const item4 = selectedContainer?.id?.startsWith('cnt-')
    ? {
        key: '4',
        label: formatMessage({
          id: 'core.Container_services_cost_predictions',
          defaultMessage: 'Container services cost predictions',
        }),
        children: (
          <Card hoverable className={styles.card} {...cardProps} key="cntservicespredictions">
            <Card.Meta
              description={
                <ContainerServicesCostPredictions
                  getLedgersFun={zbrtLedgersPredictionsByCnt}
                  predictionDate={predictionDate}
                  selectedContainer={selectedContainer}
                />
              }
            />
          </Card>
        ),
        extra: (
          <span
            onClick={(e) => e.stopPropagation()}
            style={{ float: 'right', display: 'inline-flex' }}
          >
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
          </span>
        ),
      }
    : {
        key: '4',
        label: formatMessage({
          id: 'core.Container_services',
          defaultMessage: 'Container services',
        }),
        children: (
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
        ),
      };

  const item5 = {
    key: '5',
    label: formatMessage({
      id: 'core.Container_changes_log',
      defaultMessage: 'Container Changes Log',
    }),
    children: (
      <Card hoverable className={styles.card} {...cardProps} key="cntchangeslog">
        <Card.Meta
          description={
            <ContainerChangesLog
              selectedContainer={selectedContainer}
              expDataSourceLoading={expDataSourceLoading}
            />
          }
        />
      </Card>
    ),
  };

  //  const item6 =
  //    selectedContainer?.id?.startsWith('cnt-') ||
  //    selectedContainer.latest_event_name != 'waggon_load_container'
  //      ? null
  //      : {
  //          key: '6',
  //          label: formatMessage({
  //            id: 'core.Container_disposition',
  //            defaultMessage: 'Container disposition',
  //          }),
  //          children: (
  //            <Card hoverable className={styles.card} {...cardProps} key="cntdisposition">
  //              <Card.Meta
  //                description={
  //                  <ContainerDislocation
  //                    selectedContainer={selectedContainer}
  //                    expDataSourceLoading={expDataSourceLoading}
  //                  />
  //                }
  //              />
  //            </Card>
  //          ),
  //        };

  const item7 =
    selectedContainer?.id?.startsWith('cnt-') ||
    selectedContainer.latest_event_name != 'waggon_load_container'
      ? null
      : {
          key: '7',
          label: formatMessage({
            id: 'core.Container_disposition',
            defaultMessage: 'Container disposition',
          }),
          children: (
            <Card hoverable className={styles.card} {...cardProps} key="cntdisposition2">
              <Card.Meta
                description={
                  <ContainerDislocation3
                    selectedContainer={selectedContainer}
                    expDataSourceLoading={expDataSourceLoading}
                  />
                }
              />
            </Card>
          ),
        };

  const item8 = authority?.currentAuthority?.includes('show_tech_details')
    ? {
        key: 'tem8',
        label: formatMessage({
          id: 'core.Details',
          defaultMessage: 'Details',
        }),
        children: (
          <Card hoverable className={styles.card} {...cardProps} key="cntservices">
            <Card.Meta description={<ReactJson src={selectedContainer} {...reactJsonProps} />} />
          </Card>
        ),
      }
    : null;

  const collapse_items = [item1, item2, item3, item4, item5, item7, item8].filter(
    (element) => element,
  );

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
        onClose={() => {
          setAdjustmentsHistory();
          onDrawerClose();
        }}
        open={isCntDrawerVisible}
      >
        <Collapse defaultActiveKey={['1']} items={collapse_items} accordion />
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
