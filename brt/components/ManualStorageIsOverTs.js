import { DeleteOutlined, SaveOutlined } from '@ant-design/icons';
import { Button, DatePicker, Flex, Input, Popover, Select, Space, message } from 'antd';
import { Fragment, useEffect, useState } from 'react';
import { connect, useIntl } from 'umi';

import { zbrtContainerManualStorageIsOver } from '@/pages/brt-portal/services/zbrt';
import { dateToGregorian, gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import dayjs from 'dayjs';
import Moment from 'react-moment';

const ManualStorageIsOverTs = (props) => {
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
  const [storageIsOverDate, setStorageIsOverDate] = useState(false);
  const [openEndSaveKTKDelete, setOpenEndSaveKTKDelete] = useState(false);
  const [openEndSaveKTKDate, setOpenEndSaveKTKDate] = useState(false);
  console.log('ManualStorageIsOverTs maybe_account_id: ', maybe_account_id);
  const { formatMessage } = useIntl();

  const [disabled, setDisabled] = useState(true);

  function onManualStorageIsOverChange(value) {
    if (value) {
      console.log('onManualStorageIsOverChange value: ~p', value);
      setStorageIsOverDate(value.clone().set({ h: 9, m: 0 }));
      console.log(
        'onManualStorageIsOverChange value.clone().set({h: 9, m: 0}): ~p',
        value.clone().set({ h: 9, m: 0 }),
      );
    } else {
      setStorageIsOverDate(false);
    }
  }

  useEffect(() => {
    if (selectedContainerId === undefined) {
      setStorageIsOverDate(false);
    }
  }, [selectedContainerId]);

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
        type: switchStatusForChange.selected,
        comment: switchStatusForChange.comment,
      },
    })
      .then((res) => {
        console.log('zbrtContainerManualStorageIsOver res: ', res);
        if (!(res.status === 'success')) message.error('Something went wrong!');
        setContainerState();
        setStorageIsOverDate(false);
      })
      .catch(() => {
        console.log('Oops zbrtContainerManualStorageIsOver errors!');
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

  function deleteManualStorageIsOver() {
    console.log('deleteManualStorageIsOver selectedContainerId: ', selectedContainerId);
    zbrtContainerManualStorageIsOver({
      method: 'DELETE',
      account_id: child_account.data?.id ? child_account.data?.id : maybe_account_id,
      cnt_id: selectedContainerId,
      type: switchStatusForChange.selected,
      comment: switchStatusForChange.comment,
    })
      .then((res) => {
        console.log('zbrtContainerManualStorageIsOver res: ', res);
        if (!(res.status === 'success')) message.error('Something went wrong!');
        setContainerState();
      })
      .catch(() => {
        console.log('Oops zbrtContainerManualStorageIsOver errors!');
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
          id: 'core.manual_storage_is_over_ts',
          defaultMessage: 'ЗАВЕРШЕНИЕ ХРАНЕНИЯ КТК',
        })}
        :
      </span>
      <span style={{ marginLeft: '0.7em', color: settings.primaryColor }}>
        {selectedContainer?.manual_storage_is_over_ts ? (
          <Moment format="YYYY-MM-DD">
            {gregorianToDate(selectedContainer?.manual_storage_is_over_ts)}
          </Moment>
        ) : null}
      </span>
      {authority?.currentAuthority?.includes('allow_update_requests') ? (
        <span>
          {authority?.currentAuthority?.includes('customer_support_billing_corrections') ||
          authority?.currentAuthority?.includes('all_billing_corrections') ? (
            <span>
              {selectedContainer?.manual_storage_is_over_ts ? (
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
                            setOpenEndSaveKTKDelete(false);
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
                            deleteManualStorageIsOver();
                            setOpenEndSaveKTKDelete(false);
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
                  open={openEndSaveKTKDelete}
                  onOpenChange={(e) => setOpenEndSaveKTKDelete(e)}
                >
                  <DeleteOutlined
                    style={{ marginLeft: '1em' }}
                    onClick={(e) => {
                      console.log('deleteManualStorageIsOver');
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
                value={storageIsOverDate !== false ? dayjs(storageIsOverDate) : null}
                onChange={onManualStorageIsOverChange}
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
                          setOpenEndSaveKTKDate(false);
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
                          setManualStorageIsOver();
                          setOpenEndSaveKTKDate(false);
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
                open={openEndSaveKTKDate}
                onOpenChange={(e) => setOpenEndSaveKTKDate(e)}
              >
                {storageIsOverDate !== false ? (
                  <SaveOutlined
                    style={{ marginLeft: '1em' }}
                    onClick={(e) => {
                      console.log('setManualStorageIsOver');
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
}))(ManualStorageIsOverTs);
