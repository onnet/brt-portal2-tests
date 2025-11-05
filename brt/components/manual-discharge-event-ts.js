import { DeleteOutlined, SaveOutlined } from '@ant-design/icons';
import { Button, DatePicker, Flex, Input, Popover, Select, Space, message } from 'antd';
import { Fragment, useEffect, useState } from 'react';
import { connect, useIntl } from 'umi';

import { zbrtContainerManualDischargeEvent } from '@/pages/brt-portal/services/zbrt';
import { dateToGregorian, gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import dayjs from 'dayjs';
import Moment from 'react-moment';

const ManualDischargeEventTs = (props) => {
  console.log('ManualDischargeEventTs props: ', props);
  const {
    child_account,
    selectedContainer,
    setContainerState,
    selectedContainerId,
    maybe_account_id,
    setSwitchChange,
    setSwitchComment,
    setSwitchSelect,
    setSwitchCommentForChange,
    setSwitchStatusForChange,
    switchStatusForChange,
    switchCommentForChange,
    optionsForSwitchCheck,
    optionsForSwitchCheckCancel,
    authority,
    settings,
  } = props;
  const [dischargeEventDate, setDischargeEventDate] = useState(false);
  const [openStartKTKDelete, setOpenStartKTKDelete] = useState(false);
  const [openStartKTKDate, setOpenStartKTKDate] = useState(false);
  console.log('ManualDischargeEventTs maybe_account_id: ', maybe_account_id);
  const { formatMessage } = useIntl();

  const [disabled, setDisabled] = useState(true);

  function onManualDischargeEventChange(value) {
    if (value) {
      console.log('onManualDischargeEventChange value: ~p', value);
      setDischargeEventDate(value.clone().set({ h: 9, m: 0 }));
      console.log(
        'onManualDischargeEventChange value.clone().set({h: 9, m: 0}): ~p',
        value.clone().set({ h: 9, m: 0 }),
      );
    } else {
      setDischargeEventDate(false);
    }
  }

  useEffect(() => {
    if (selectedContainerId === undefined) {
      setDischargeEventDate(false);
    }
  }, [selectedContainerId]);

  function deleteManualDischargeEvent() {
    console.log('deleteManualDischargeEvent selectedContainerId: ', selectedContainerId);
    console.log('deleteManualDischargeEvent switchStatusForChange: ', selectedContainerId);
    zbrtContainerManualDischargeEvent({
      method: 'DELETE',
      account_id: child_account.data?.id ? child_account.data?.id : maybe_account_id,
      cnt_id: selectedContainerId,
      type: switchStatusForChange.selected,
      comment: switchStatusForChange.comment,
    })
      .then((res) => {
        console.log('zbrtContainerManualDischargeEvent res: ', res);
        if (!(res.status === 'success')) message.error('Something went wrong!');
        setContainerState();
      })
      .catch(() => {
        console.log('Oops zbrtContainerManualDischargeEvent errors!');
        message.error('Something went wrong!');
      });
    setSwitchStatusForChange({
      record_id: '',
      checked: false,
      event: '',
      selected: '',
      comment: '',
    });
    setSwitchCommentForChange(false);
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
        type: switchStatusForChange.selected,
        comment: switchStatusForChange.comment,
      },
    })
      .then((res) => {
        console.log('zbrtContainerManualDischargeEvent res: ', res);
        console.log('zbrtContainerManualDischargeEvent res.ok: ', res.ok);
        console.log('zbrtContainerManualDischargeEvent res.status: ', res.status);
        if (!(res.status === 'success')) message.error('Something went wrong!');
        setContainerState();
        setDischargeEventDate(false);
      })
      .catch(() => {
        console.log('Oops zbrtContainerManualDischargeEvent errors!');
        message.error('Something went wrong!');
      });
    setSwitchStatusForChange({
      record_id: '',
      checked: false,
      event: '',
      selected: '',
      comment: '',
    });
    setSwitchCommentForChange(false);
  }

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
      selected === 'adjustmentCancel'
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

  return (
    <Fragment>
      <span>
        {formatMessage({
          id: 'core.manual_discharge_event_ts',
          defaultMessage: 'НАЧАЛО ОБРАБОТКИ КТК',
        })}
        :
      </span>
      <span style={{ marginLeft: '0.7em', color: settings.primaryColor }}>
        {selectedContainer?.manual_discharge_event_ts ? (
          <Moment format="YYYY-MM-DD">
            {gregorianToDate(selectedContainer?.manual_discharge_event_ts)}
          </Moment>
        ) : null}
      </span>
      {authority?.currentAuthority?.includes('allow_update_requests') ? (
        <span>
          {authority?.currentAuthority?.includes('all_billing_corrections') ? (
            <span>
              {selectedContainer?.manual_discharge_event_ts ? (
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
                        options={optionsForSwitchCheckCancel}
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
                            setOpenStartKTKDelete(false);
                            setDisabled(true);
                          }}
                        >
                          {formatMessage({
                            id: 'core.Cancel',
                            defaultMessage: 'Cancel',
                          })}
                        </Button>
                        <Button
                          type="primary"
                          size="small"
                          onClick={() => {
                            deleteManualDischargeEvent();
                            setOpenStartKTKDelete(false);
                            setDisabled(true);
                          }}
                          disabled={disabled}
                        >
                          {formatMessage({
                            id: 'core.Save',
                            defaultMessage: 'Save',
                          })}
                        </Button>
                      </Flex>
                    </Space>
                  }
                  trigger="click"
                  open={openStartKTKDelete}
                  onOpenChange={(e) => setOpenStartKTKDelete(e)}
                >
                  <DeleteOutlined
                    style={{ marginLeft: '1em' }}
                    onClick={(e) => {
                      console.log('deleteManualDischargeEvent');
                      setSwitchChange(selectedContainer.id, false, e);
                    }}
                  />
                </Popover>
              ) : null}
            </span>
          ) : null}

          <br />
          {authority?.currentAuthority?.includes('all_billing_corrections') ? (
            <span>
              <span>Изменить дату </span>
              <DatePicker
                value={dischargeEventDate !== false ? dayjs(dischargeEventDate) : null}
                onChange={onManualDischargeEventChange}
              />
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
                      options={optionsForSwitchCheck}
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
                          setOpenStartKTKDate(false);
                          setDisabled(true);
                        }}
                      >
                        {formatMessage({
                          id: 'core.Cancel',
                          defaultMessage: 'Cancel',
                        })}
                      </Button>
                      <Button
                        type="primary"
                        size="small"
                        onClick={() => {
                          setManualDischargeEvent();
                          setOpenStartKTKDate(false);
                          setDisabled(true);
                        }}
                        disabled={disabled}
                      >
                        {formatMessage({
                          id: 'core.Save',
                          defaultMessage: 'Save',
                        })}
                      </Button>
                    </Flex>
                  </Space>
                }
                trigger="click"
                open={openStartKTKDate}
                onOpenChange={(e) => setOpenStartKTKDate(e)}
              >
                {dischargeEventDate !== false ? (
                  <SaveOutlined
                    style={{ marginLeft: '1em' }}
                    onClick={(e) => {
                      console.log('setManualDischargeEvent');
                      setSwitchChange(selectedContainer.id, false, e);
                    }}
                  />
                ) : null}
              </Popover>
            </span>
          ) : null}
        </span>
      ) : null}
    </Fragment>
  );
};

export default connect(({ child_account, authority, settings }) => ({
  child_account,
  authority,
  settings,
}))(ManualDischargeEventTs);
