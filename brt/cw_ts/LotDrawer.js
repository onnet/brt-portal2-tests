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

import { ztsLot } from '../../services/zts';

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
    ztsLot({
      account_id: child_account.data?.id ? child_account.data?.id : maybe_account_id,
      lot_id: selectedContainerId,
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

  const collapse_items = [item8].filter(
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
