import { zbrtDailyFeeManualDiscount } from '@/pages/brt-portal/services/zbrt';
import { CheckOutlined,
    ClearOutlined,
    DeleteOutlined,
    EditOutlined,
    EyeInvisibleOutlined,
    EyeOutlined,
    ReloadOutlined,
    SendOutlined,
    WarningOutlined, } from '@ant-design/icons';
import { Button,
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
    message, } from 'antd';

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
import { dateToGregorian, gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import ServiceDiscountField from './ServiceDiscountField';

const ExpandedRowRender = (props) => {
  const {
    record,
    authority,
    settings,
    child_account,
    expDataSourceLoading,
    SetSalesState,
    setExpDataSourceLoading,
    setDailyFeeDocId,
    setDailyFeeDocDate,
    setOtsdCreatedFrom,
    setOtsdCreatedTo,
    setOtsdToday,
    setIsOneTimeSvcDrawerVisible,
  } = props;

  const [openManualServicesSwitch, setOpenManualServicesSwitch] = useState(false);
  const [noOtherServicesCalcSwitch, setNoOtherServicesCalcSwitch] = useState(false);
  const [noStorageServicesCalcSwitch, setNoStorageServicesCalcSwitch] = useState(false);
  const [noSetOfServicesCalcSwitch, setNoSetOfServicesCalcSwitch] = useState(false);
  const [isContactChangesLogVisible, setIsContactChangesLogVisible] = useState(false);

  const [disabled, setDisabled] = useState(true);
  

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

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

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

 // const expandedRowRender = (record) => 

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

  {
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

};

export default connect(
    ({
      settings,
      authority,
      child_account,
    }) => ({
      settings,
      authority,
      child_account,
    }),
)(ExpandedRowRender);
