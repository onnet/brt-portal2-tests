import { DeleteOutlined, SaveOutlined } from '@ant-design/icons';
import { Button, DatePicker, Flex, Input, Popover, Select, Space, message } from 'antd';
import { Fragment, useEffect, useState } from 'react';
import { connect, useIntl } from 'umi';

import { zbrtContainerManualSvhIsOver } from '@/pages/brt-portal/services/zbrt';
import { dateToGregorian, gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import dayjs from 'dayjs';
import Moment from 'react-moment';

const ManualSvhIsOverTs = (props) => {
  console.log('ManualSvhIsOverTs props: ', props);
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
  const [svhIsOverDate, setSvhIsOverDate] = useState(false);
  const [openLastPartDelete, setOpenLastPartDelete] = useState(false);
  const [openLastPartDate, setOpenLastPartDate] = useState(false);
  console.log('ManualSvhIsOverTs maybe_account_id: ', maybe_account_id);
  const { formatMessage } = useIntl();

  const [disabled, setDisabled] = useState(true);

  function onManualSvhIsOverChange(value) {
    if (value) {
      console.log('onManualSvhIsOverChange value: ~p', value);
      setSvhIsOverDate(value.clone().set({ h: 9, m: 0 }));
      console.log(
        'onManualSvhIsOverChange value.clone().set({h: 9, m: 0}): ~p',
        value.clone().set({ h: 9, m: 0 }),
      );
    } else {
      setSvhIsOverDate(false);
    }
  }

  useEffect(() => {
    if (selectedContainerId === undefined) {
      setSvhIsOverDate(false);
    }
  }, [selectedContainerId]);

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
        type: switchStatusForChange.selected,
        comment: switchStatusForChange.comment,
      },
    })
      .then((res) => {
        console.log('zbrtContainerManualSvhIsOver res: ', res);
        console.log('zbrtContainerManualSvhIsOver res.ok: ', res.ok);
        console.log('zbrtContainerManualSvhIsOver res.status: ', res.status);
        if (!(res.status === 'success')) message.error('Something went wrong!');
        setContainerState();
        setSvhIsOverDate(false);
      })
      .catch(() => {
        console.log('Oops zbrtContainerManualSvhIsOver errors!');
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

  function deleteManualSvhIsOver() {
    console.log('deleteManualSvhIsOver selectedContainerId: ', selectedContainerId);
    zbrtContainerManualSvhIsOver({
      method: 'DELETE',
      account_id: child_account.data?.id ? child_account.data?.id : maybe_account_id,
      cnt_id: selectedContainerId,
      type: switchStatusForChange.selected,
      comment: switchStatusForChange.comment,
    })
      .then((res) => {
        console.log('zbrtContainerManualSvhIsOver res: ', res);
        if (!(res.status === 'success')) message.error('Something went wrong!');
        setContainerState();
      })
      .catch(() => {
        console.log('Oops zbrtContainerManualSvhIsOver errors!');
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
          id: 'core.manual_svh_is_over_ts',
          defaultMessage: 'ВЫПУСК ПОСЛЕДНЕЙ ПАРТИИ ТОВАРА',
        })}
        :
      </span>
      <span style={{ marginLeft: '0.7em', color: settings.primaryColor }}>
        {selectedContainer?.manual_svh_is_over_ts ? (
          <Moment format="YYYY-MM-DD">
            {gregorianToDate(selectedContainer?.manual_svh_is_over_ts)}
          </Moment>
        ) : null}
      </span>
      {authority?.currentAuthority?.includes('allow_update_requests') ? (
        <span>
          {authority?.currentAuthority?.includes('customer_support_billing_corrections') ||
          authority?.currentAuthority?.includes('all_billing_corrections') ? (
            <span>
              {selectedContainer?.manual_svh_is_over_ts ? (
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
                            setOpenLastPartDelete(false);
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
                            deleteManualSvhIsOver();
                            setOpenLastPartDelete(false);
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
                  open={openLastPartDelete}
                  onOpenChange={(e) => setOpenLastPartDelete(e)}
                >
                  <DeleteOutlined
                    style={{ marginLeft: '1em' }}
                    onClick={(e) => {
                      console.log('deleteManualSvhIsOver');
                      setSwitchChange(selectedContainer.id, false, e);
                    }}
                  />
                </Popover>
              ) : null}
            </span>
          ) : null}
          <br />
          {authority?.currentAuthority?.includes('customer_support_billing_corrections') ||
          authority?.currentAuthority?.includes('all_billing_corrections') ? (
            <span>
              <span>Изменить дату </span>
              <DatePicker
                value={svhIsOverDate !== false ? dayjs(svhIsOverDate) : null}
                onChange={onManualSvhIsOverChange}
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
                          setOpenLastPartDate(false);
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
                          setManualSvhIsOver();
                          setOpenLastPartDate(false);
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
                open={openLastPartDate}
                onOpenChange={(e) => setOpenLastPartDate(e)}
              >
                {svhIsOverDate !== false ? (
                  <SaveOutlined
                    style={{ marginLeft: '1em' }}
                    onClick={(e) => {
                      console.log('setManualSvhIsOver');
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
}))(ManualSvhIsOverTs);
