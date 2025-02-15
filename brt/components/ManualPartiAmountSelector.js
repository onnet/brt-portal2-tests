import { DownOutlined } from '@ant-design/icons';
import { Button, Flex, Input, Popover, Select, Space } from 'antd';
import { Fragment, useState } from 'react';
import { connect, useIntl } from 'umi';

import { zbrtContainerManualPartiAmount } from '@/pages/brt-portal/services/zbrt';

const ManualPartiAmountSelector = (props) => {
  console.log('ManualPartiAmountSelector props: ', props);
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
  console.log('ManualPartiAmountSelector maybe_account_id: ', maybe_account_id);
  const { formatMessage } = useIntl();

  const [open, setOpen] = useState(false);
  const [disabled, setDisabled] = useState(true);

  const menuPartiAmountItems = new Array(16).fill().map((e, i) => {
    return { value: i.toString(), label: i.toString() };
  });
  menuPartiAmountItems.push({ label: 'not set', value: 'empty' });

  function onPartiAmountSend(event) {
    console.log('on Parti Amount Select event: ', event);
    if (selectedContainer?.manual_amount_parti !== switchStatusForChange.event) {
      zbrtContainerManualPartiAmount({
        method: switchStatusForChange.event === 'empty' ? 'DELETE' : 'POST',
        account_id: child_account.data?.id ? child_account.data?.id : maybe_account_id,
        cnt_id: selectedContainer?.id,
        data: {
          manual_amount_parti: switchStatusForChange.event,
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
          id: 'core.manual_amount_parti',
          defaultMessage: 'КОЛИЧЕСТВО ВЫПУЩЕННЫХ ПАРТИЙ',
        })}
        :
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
              id: 'core.PartiAmount',
              defaultMessage: 'Parti amount',
            })} ${formatMessage({
              id: 'core.andReasonForChange',
              defaultMessage: 'and reason for the change',
            })}`}
            content={
              <Space direction="vertical">
                <Select
                  options={menuPartiAmountItems}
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
                      onPartiAmountSend();
                      setOpen(false);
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
                  selectedContainer?.manual_amount_parti,
                );
                setOpen(true);
              }}
              href="#"
              style={
                selectedContainer?.manual_amount_parti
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
              {selectedContainer?.manual_amount_parti
                ? selectedContainer?.manual_amount_parti
                : 'not set'}{' '}
              <DownOutlined />
            </Button>
          </Popover>
        </span>
      ) : (
        <span>
          {selectedContainer?.manual_is_cont_train === 'f'
            ? 'wagon group'
            : selectedContainer?.manual_is_cont_train === 't'
            ? 'container train'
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
}))(ManualPartiAmountSelector);
