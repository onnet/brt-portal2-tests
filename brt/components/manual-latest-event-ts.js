import { DeleteOutlined, SaveOutlined } from '@ant-design/icons';
import { Button, DatePicker, Flex, Input, Popover, Select, Space, message } from 'antd';
import { Fragment, useEffect, useState } from 'react';
import { connect, useIntl } from 'umi';

import { zbrtContainerManualLatestEvent } from '@/pages/brt-portal/services/zbrt';
import { dateToGregorian, gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import dayjs from 'dayjs';
import Moment from 'react-moment';

const ManualLatestEventTs = (props) => {
  console.log('ManualLatestEventTs props: ', props);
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
  const [latestEventDate, setLatestEventDate] = useState(false);
  const [openEndKTKDelete, setOpenEndKTKDelete] = useState(false);
  const [openEndKTKDate, setOpenEndKTKDate] = useState(false);
  console.log('ManualLatestEventTs maybe_account_id: ', maybe_account_id);
  const { formatMessage } = useIntl();

  const [disabled, setDisabled] = useState(true);

  function onManualLatestEventChange(value) {
    if (value) {
      console.log('onManualLatestEventChange value: ~p', value);
      setLatestEventDate(value.clone().set({ h: 9, m: 0 }));
      console.log(
        'onManualLatestEventChange value.clone().set({h: 9, m: 0}): ~p',
        value.clone().set({ h: 9, m: 0 }),
      );
    } else {
      setLatestEventDate(false);
    }
  }

  useEffect(() => {
    if (selectedContainerId === undefined) {
      setLatestEventDate(false);
    }
  }, [selectedContainerId]);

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
        type: switchStatusForChange.selected,
        comment: switchStatusForChange.comment,
      },
    })
      .then((res) => {
        console.log('zbrtContainerManualLatestEvent res: ', res);
        console.log('zbrtContainerManualLatestEvent res.ok: ', res.ok);
        console.log('zbrtContainerManualLatestEvent res.status: ', res.status);
        if (!(res.status === 'success')) message.error('Something went wrong!');
        setContainerState();
        setLatestEventDate(false);
      })
      .catch(() => {
        console.log('Oops zbrtContainerManualLatestEvent errors!');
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

  function deleteManualLatestEvent() {
    console.log('deleteManualLatestEvent selectedContainerId: ', selectedContainerId);
    zbrtContainerManualLatestEvent({
      method: 'DELETE',
      account_id: child_account.data?.id ? child_account.data?.id : maybe_account_id,
      cnt_id: selectedContainerId,
      type: switchStatusForChange.selected,
      comment: switchStatusForChange.comment,
    })
      .then((res) => {
        console.log('zbrtContainerManualLatestEvent res: ', res);
        if (!(res.status === 'success')) message.error('Something went wrong!');
        setContainerState();
      })
      .catch(() => {
        console.log('Oops zbrtContainerManualLatestEvent errors!');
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
          id: 'core.manual_latest_event_ts',
          defaultMessage: 'ЗАВЕРШЕНИЕ ОБРАБОТКИ КТК',
        })}
        :
      </span>
      <span style={{ marginLeft: '0.7em', color: settings.primaryColor }}>
        {selectedContainer?.manual_latest_event_ts ? (
          <Moment format="YYYY-MM-DD">
            {gregorianToDate(selectedContainer?.manual_latest_event_ts)}
          </Moment>
        ) : null}
      </span>
      {authority?.currentAuthority?.includes('allow_update_requests') ? (
        <span>
          {authority?.currentAuthority?.includes('all_billing_corrections') ? (
            <span>
              {selectedContainer?.manual_latest_event_ts ? (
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
                            setSwitchCommentForChange(false);
                            setOpenEndKTKDelete(false);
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
                            deleteManualLatestEvent();
                            setOpenEndKTKDelete(false);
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
                  open={openEndKTKDelete}
                  onOpenChange={(e) => setOpenEndKTKDelete(e)}
                >
                  <DeleteOutlined
                    style={{ marginLeft: '1em' }}
                    onClick={(e) => {
                      console.log('deleteManualLatestEvent');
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
                value={latestEventDate !== false ? dayjs(latestEventDate) : null}
                onChange={onManualLatestEventChange}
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
                          setOpenEndKTKDate(false);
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
                          setManualLatestEvent();
                          setOpenEndKTKDate(false);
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
                open={openEndKTKDate}
                onOpenChange={(e) => setOpenEndKTKDate(e)}
              >
                {latestEventDate !== false ? (
                  <SaveOutlined
                    style={{ marginLeft: '1em' }}
                    onClick={(e) => {
                      console.log('setManualLatestEvent');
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
}))(ManualLatestEventTs);
