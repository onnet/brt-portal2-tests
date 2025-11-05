import { DownOutlined } from '@ant-design/icons';
import { Button, Flex, Input, Popover, Select, Space } from 'antd';
import { Fragment, useState } from 'react';
import { connect, useIntl } from 'umi';

import { zbrtContainerManualMaybeContTrainOutCnt } from '@/pages/brt-portal/services/zbrt';

const MaybeContTrainOutSelector = (props) => {
  console.log('MaybeContTrainOutSelector props: ', props);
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
  console.log('MaybeContTrainOutSelector maybe_account_id: ', maybe_account_id);
  const { formatMessage } = useIntl();

  const menuContTrainOutItems = [
    {
      label: formatMessage({ id: 'core.wagon_group_select_value', defaultMessage: 'wagon group' }),
      value: 'f',
    },
    {
      label: formatMessage({
        id: 'core.container_train_select_value',
        defaultMessage: 'container train',
      }),
      value: 't',
    },
    {
      label: 'not set',
      value: 'empty',
    },
  ];

  const [open, setOpen] = useState(false);
  const [disabled, setDisabled] = useState(true);

  function onContTrainOutSend() {
    console.log('onContTrainOutSelect eventKay: ', switchStatusForChange.event);
    if (selectedContainer?.manual_is_cont_train_out !== switchStatusForChange.event) {
      zbrtContainerManualMaybeContTrainOutCnt({
        method: switchStatusForChange.event === 'empty' ? 'DELETE' : 'POST',
        account_id: child_account.data?.id ? child_account.data?.id : maybe_account_id,
        cnt_id: selectedContainer?.id,
        data: {
          manual_is_cont_train_out: switchStatusForChange.event,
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
          id: 'core.manual_is_cont_train_out',
          defaultMessage: 'КОНТЕЙНЕРНЫЙ ПОЕЗД / ВАГОНЫ ГРУППАМИ (по отправлению)',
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
              id: 'core.TrainType',
              defaultMessage: 'Train type',
            })} ${formatMessage({
              id: 'core.andReasonForChange',
              defaultMessage: 'and reason for the change',
            })}`}
            content={
              <Space direction="vertical">
                <Select
                  options={menuContTrainOutItems}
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
                      onContTrainOutSend();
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
                  selectedContainer?.manual_is_cont_train_out,
                );
                setOpen(true);
              }}
              href="#"
              style={
                selectedContainer?.manual_is_cont_train_out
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
              {selectedContainer?.manual_is_cont_train_out === 'f'
                ? 'wagon group'
                : selectedContainer?.manual_is_cont_train_out === 't'
                ? 'container train'
                : 'not set'}{' '}
              <DownOutlined />
            </Button>
          </Popover>
        </span>
      ) : (
        <span>
          {selectedContainer?.manual_is_cont_train_out === 'f'
            ? 'wagon group'
            : selectedContainer?.manual_is_cont_train_out === 't'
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
}))(MaybeContTrainOutSelector);
