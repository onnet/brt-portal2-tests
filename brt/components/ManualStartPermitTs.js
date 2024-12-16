import { DeleteOutlined, SaveOutlined } from '@ant-design/icons';
import { Button, DatePicker, Flex, Input, Popover, Select, Space, message } from 'antd';
import { Fragment, useEffect, useState } from 'react';
import { connect, useIntl } from 'umi';

import { zbrtContainerManualStartPermit } from '@/pages/brt-portal/services/zbrt';
import { dateToGregorian, gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import dayjs from 'dayjs';
import Moment from 'react-moment';

const ManualStartPermitTs = (props) => {
  console.log('ManualStartPermitTs props: ', props);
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
  const [startPermitDate, setStartPermitDate] = useState(false);
  const [openAcceptVHDelete, setOpenAcceptVHDelete] = useState(false);
  const [openAcceptVHDate, setOpenAcceptVHDate] = useState(false);
  console.log('ManualStartPermitTs maybe_account_id: ', maybe_account_id);
  const { formatMessage } = useIntl();

  const [disabled, setDisabled] = useState(true);

  function onManualStartPermitChange(value) {
    if (value) {
      console.log('onManualStartPermitChange value: ~p', value);
      setStartPermitDate(value.clone().set({ h: 9, m: 0 }));
      console.log(
        'onManualStartPermitChange value.clone().set({h: 9, m: 0}): ~p',
        value.clone().set({ h: 9, m: 0 }),
      );
    } else {
      setStartPermitDate(false);
    }
  }

  useEffect(() => {
    if (selectedContainerId === undefined) {
      setStartPermitDate(false);
    }
  }, [selectedContainerId]);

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
        type: switchStatusForChange.selected,
        comment: switchStatusForChange.comment,
      },
    })
      .then((res) => {
        console.log('zbrtContainerManualStartPermit res: ', res);
        if (!(res.status === 'success')) message.error('Something went wrong!');
        setContainerState();
        setStartPermitDate(false);
      })
      .catch(() => {
        console.log('Oops zbrtContainerManualStartPermit errors!');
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

  function deleteManualStartPermit() {
    console.log('setManualStartPermit selectedContainerId: ', selectedContainerId);
    zbrtContainerManualStartPermit({
      method: 'DELETE',
      account_id: child_account.data?.id ? child_account.data?.id : maybe_account_id,
      cnt_id: selectedContainerId,
      type: switchStatusForChange.selected,
      comment: switchStatusForChange.comment,
    })
      .then((res) => {
        console.log('zbrtContainerManualStartPermit res: ', res);
        if (!(res.status === 'success')) message.error('Something went wrong!');
        setContainerState();
      })
      .catch(() => {
        console.log('Oops zbrtContainerManualStartPermit errors!');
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
          id: 'core.manual_start_permit_ts',
          defaultMessage: 'РАЗРЕШЕНИЕ ПОМЕЩЕНИЯ НА ВХ',
        })}
        :
      </span>
      <span style={{ marginLeft: '0.7em', color: settings.primaryColor }}>
        {selectedContainer?.manual_start_permit_ts ? (
          <Moment format="YYYY-MM-DD">
            {gregorianToDate(selectedContainer?.manual_start_permit_ts)}
          </Moment>
        ) : null}
      </span>
      {authority?.currentAuthority?.includes('allow_update_requests') ? (
        <span>
          {authority?.currentAuthority?.includes('customer_support_billing_corrections') ||
          authority?.currentAuthority?.includes('all_billing_corrections') ? (
            <span>
              {selectedContainer?.manual_start_permit_ts ? (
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
                            setOpenAcceptVHDelete(false);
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
                            deleteManualStartPermit();
                            setOpenAcceptVHDelete(false);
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
                  open={openAcceptVHDelete}
                  onOpenChange={(e) => setOpenAcceptVHDelete(e)}
                >
                  <DeleteOutlined
                    style={{ marginLeft: '1em' }}
                    onClick={(e) => {
                      console.log('deleteManualStartPermit');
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
                value={startPermitDate !== false ? dayjs(startPermitDate) : null}
                onChange={onManualStartPermitChange}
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
                          setOpenAcceptVHDate(false);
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
                          setManualStartPermit();
                          setOpenAcceptVHDate(false);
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
                open={openAcceptVHDate}
                onOpenChange={(e) => setOpenAcceptVHDate(e)}
              >
                {startPermitDate !== false ? (
                  <SaveOutlined
                    style={{ marginLeft: '1em' }}
                    onClick={(e) => {
                      console.log('setManualStartPermit');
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
}))(ManualStartPermitTs);
