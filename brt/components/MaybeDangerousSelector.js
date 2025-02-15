import { DownOutlined } from '@ant-design/icons';
import { Button, Flex, Input, Popover, Select, Space } from 'antd';
import { Fragment, useState } from 'react';
import { connect, useIntl } from 'umi';

import { zbrtContainerManualMaybeDangerousCnt } from '@/pages/brt-portal/services/zbrt';

const MaybeDangerousSelector = (props) => {
  console.log('MaybeDangerousSelector props: ', props);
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
  console.log('MaybeDangerousSelector maybe_account_id: ', maybe_account_id);
  const { formatMessage } = useIntl();

  const menuDangerousItems = [
    {
      label: formatMessage({ id: 'core.ordinary_goods_select_value', defaultMessage: 'ordinary' }),
      value: '0',
    },
    {
      label: formatMessage({
        id: 'core.dangerous_goods_select_value',
        defaultMessage: 'dangerous',
      }),
      value: '1',
    },
    {
      label: 'not set',
      value: 'empty',
    },
  ];

  const [open, setOpen] = useState(false);
  const [disabled, setDisabled] = useState(true);

  function onDangerousSend() {
    //    {menuGondolaItems.find(({ value }) => value === switchStatusForChange.event).label} ({switchStatusForChange.event})
    if (selectedContainer?.manual_is_danger !== switchStatusForChange.event) {
      zbrtContainerManualMaybeDangerousCnt({
        method: switchStatusForChange.event === 'empty' ? 'DELETE' : 'POST',
        account_id: child_account.data?.id ? child_account.data?.id : maybe_account_id,
        cnt_id: selectedContainer?.id,
        data: {
          manual_is_danger: switchStatusForChange.event,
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
        {formatMessage({ id: 'core.manual_is_danger', defaultMessage: 'Dangerous goods' })}
      </span>
      <br />
      {authority?.currentAuthority?.includes('customer_support_billing_corrections') ||
      authority?.currentAuthority?.includes('all_billing_corrections') ? (
        <span>
          <Popover
            title={`${formatMessage({
              id: 'core.select',
              defaultMessage: 'Select',
            })} ${formatMessage({
              id: 'core.MaybeDangerous',
              defaultMessage: 'Dangerous',
            })} ${formatMessage({
              id: 'core.andReasonForChange',
              defaultMessage: 'and reason for the change',
            })}`}
            content={
              <Space direction="vertical">
                <Select
                  options={menuDangerousItems}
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
                      onDangerousSend();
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
                setSwitchChange(selectedContainer.id, false, selectedContainer?.manual_is_danger);
                setOpen(true);
                setDisabled(true);
              }}
              href="#"
              style={
                selectedContainer?.manual_is_danger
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
              {selectedContainer?.manual_is_danger === '0'
                ? 'ordinary'
                : selectedContainer?.manual_is_danger === '1'
                ? 'dangerous goods'
                : 'not set'}{' '}
              <DownOutlined />
            </Button>
          </Popover>
        </span>
      ) : (
        <span>
          {selectedContainer?.manual_is_danger === '0'
            ? 'ordinary'
            : selectedContainer?.manual_is_danger === '1'
            ? 'dangerous goods'
            : 'not set'}
        </span>
      )}
    </Fragment>
  );
};

export default connect(({ child_account, authority, settings }) => ({
  child_account,
  authority,
  settings,
}))(MaybeDangerousSelector);
