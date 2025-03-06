import { DownOutlined } from '@ant-design/icons';
import { Button, Flex, Input, Popover, Select, Space } from 'antd';
import { Fragment, useState } from 'react';
import { connect, useIntl } from 'umi';

import { zbrtContainerManualNoCntOnlyAutomobileServices } from '@/pages/brt-portal/services/zbrt';

const ManualNoCntOnlyAutomobileServices = (props) => {
  console.log('ManualNoCntOnlyAutomobileServices props: ', props);
  const {
    child_account,
    selectedContainer,
    setContainerState,
    maybe_account_id,
    setSwitchChange,
    setSwitchComment,
    setSwitchSelect,
    setSwitchCommentForChange,
    setSwitchStatusForChange,
    switchStatusForChange,
    switchCommentForChange,
    optionsForSwitchCheck,
    setSwitchEvent,
    optionsForSwitchCheckCancel,
    authority,
    settings,
  } = props;
  console.log('ManualNoCntOnlyAutomobileServices maybe_account_id: ', maybe_account_id);
  const { formatMessage } = useIntl();

  const menuNoCntOnlyAutoServicesItems = [
    {
      label: formatMessage({
        id: 'core.do_not_apply_cnt_onlyauto_services_yes_value',
        defaultMessage: 'do not apply',
      }),
      value: 'true',
    },
    {
      label: 'not set',
      value: 'empty',
    },
  ];

  const [open, setOpen] = useState(false);
  const [disabled, setDisabled] = useState(true);

  function onNoCntOnlyAutoServicesSend() {
    //    {menuGondolaItems.find(({ value }) => value === switchStatusForChange.event).label} ({switchStatusForChange.event})
    if (selectedContainer?.manual_no_cnt_only_automobile_services !== switchStatusForChange.event) {
      zbrtContainerManualNoCntOnlyAutomobileServices({
        method: switchStatusForChange.event === 'empty' ? 'DELETE' : 'POST',
        account_id: child_account.data?.id ? child_account.data?.id : maybe_account_id,
        cnt_id: selectedContainer?.id,
        data: {
          manual_no_cnt_only_automobile_services: switchStatusForChange.event,
          type: switchStatusForChange.selected,
          comment: switchStatusForChange.comment,
        },
      }).then(() => {
        setContainerState();
      });
      setSwitchStatusForChange({
        record_id: '',
        checked: false,
        event: '',
        selected: '',
        comment: '',
      });
    } else {
      console.log('Значение не поменялось!');
    }
    setSwitchCommentForChange(false);
    setSwitchStatusForChange({
      record_id: '',
      checked: false,
      event: '',
      selected: '',
      comment: '',
    });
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
          id: 'brt.manual_no_cnt_only_automobile_services',
          defaultMessage: 'НЕ СЧИТАТЬ УБЫТИЕ',
        })}
      </span>
      <br />
      {authority?.currentAuthority?.includes('customer_support_billing_corrections') ||
      authority?.currentAuthority?.includes('all_billing_corrections') ? (
        <span>
          <Popover
            title={`${formatMessage({
              id: 'core.select_value_and_reason_for_change',
              defaultMessage: 'Select value and reason for change',
            })}`}
            content={
              <Space direction="vertical">
                <Select
                  options={menuNoCntOnlyAutoServicesItems}
                  value={
                    switchStatusForChange.event === undefined
                      ? 'empty'
                      : switchStatusForChange.event
                  }
                  onChange={(e) => {
                    setSwitchEvent(selectedContainer.id, e);
                  }}
                  style={{ minWidth: '400px' }}
                />
                <Select
                  value={switchStatusForChange.selected}
                  options={
                    switchStatusForChange.event === 'empty'
                      ? optionsForSwitchCheckCancel
                      : optionsForSwitchCheck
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
                      setOpen(false);
                    }}
                  >
                    {formatMessage({ id: 'core.Cancel', defaultMessage: 'Cancel' })}
                  </Button>
                  <Button
                    type="primary"
                    size="small"
                    onClick={() => {
                      onNoCntOnlyAutoServicesSend();
                      setOpen(false);
                    }}
                    disabled={disabled}
                  >
                    {formatMessage({ id: 'core.Save', defaultMessage: 'Save' })}
                  </Button>
                </Flex>
              </Space>
            }
            trigger="click"
            open={open}
            onOpenChange={(e) => setOpen(e)}
          >
            <Button
              type="text"
              className="ant-dropdown-link"
              onClick={(e) => {
                setSwitchChange(
                  selectedContainer.id,
                  false,
                  selectedContainer?.manual_no_cnt_only_automobile_services,
                );
                setOpen(true);
                setDisabled(true);
              }}
              href="#"
              style={
                selectedContainer?.manual_no_cnt_only_automobile_services
                  ? {
                      paddingLeft: '0',
                      color: settings.primaryColor,
                      height: '26px',
                      cursor: 'pointer',
                    }
                  : {
                      paddingLeft: '0',
                      color: settings.secondaryColor,
                      height: '26px',
                      cursor: 'pointer',
                    }
              }
            >
              {selectedContainer?.manual_no_cnt_only_automobile_services ? 'Yes' : 'not set'}{' '}
              <DownOutlined />
            </Button>
          </Popover>
        </span>
      ) : (
        <span>{selectedContainer?.manual_no_cnt_only_automobile_services ? 'Yes' : 'not set'}</span>
      )}
    </Fragment>
  );
};

export default connect(({ child_account, authority, settings }) => ({
  child_account,
  authority,
  settings,
}))(ManualNoCntOnlyAutomobileServices);
