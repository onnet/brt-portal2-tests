import { DownOutlined } from '@ant-design/icons';
import { Dropdown, Modal, Popover, Select, Input, Button, Space, Flex } from 'antd';
import { Fragment, useState } from 'react';
import { connect, useIntl } from 'umi';

import { zbrtContainerManualMaybeGondolaCnt } from '@/pages/brt-portal/services/zbrt';

const { confirm } = Modal;

const MaybeGondolaSelector = (props) => {
  console.log('MaybeGondolaSelector props: ', props);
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
    setSwitchEvent
  } = props;
  console.log('MaybeGondolaSelector maybe_account_id: ', maybe_account_id);

  const { formatMessage } = useIntl();

  const menuGondolaItems = [
    {
      label: 'gondola',
      value: '60',
    },
    {
      label: 'platform',
      value: '96',
    },
    {
      label: 'not set',
      value: 'empty',
    },
  ];

  const [open, setOpen] = useState(false);

  function onUserPrivilegeSend() {
      //    {menuGondolaItems.find(({ value }) => value === switchStatusForChange.event).label} ({switchStatusForChange.event})
    if(selectedContainer?.manual_inv_plan_car_type_code !== switchStatusForChange.event) {
      zbrtContainerManualMaybeGondolaCnt({
        method: switchStatusForChange.event === 'empty' ? 'DELETE' : 'POST',
        account_id: child_account.data?.id ? child_account.data?.id : maybe_account_id,
        cnt_id: selectedContainer?.id,
        data: {
          manual_inv_plan_car_type_code: switchStatusForChange.event,
          type: switchStatusForChange.selected,
          comment: switchStatusForChange.comment,
        },
      }).then(() => {
        setContainerState();
      });
      setSwitchStatusForChange({
        record_id: "",
        checked: false,
        event: "",
        selected: "",
        comment: ""
      });
    } else {
      console.log("Значение не поменялось!");
    }
    setSwitchCommentForChange(false);
    setSwitchStatusForChange({
      record_id: "",
      checked: false,
      event: "",
      selected: "",
      comment: ""
    });
  }

  return (
    <Fragment>
      <span>
        {formatMessage({
          id: 'core.FittingPlatformOrGondolaCar',
          defaultMessage: 'Fitting platform / Gondola rail car',
        })}
      </span>
      <br />
      <Popover
        title={`${formatMessage({
          id: 'core.selectReasonForChange',
          defaultMessage: 'Select reason for the change',
        })}?`}
        content={
          <Fragment>
            <Space direction="vertical">
            <Select
              options={menuGondolaItems}
              value={switchStatusForChange.event}
              onChange={(e) => {
                setSwitchEvent(selectedContainer.id, e)
              }}
              style={{minWidth: '400px'}}
            />

            <Select
              value={switchStatusForChange.selected}
              options={optionsForSwitchCheck}
              onChange={(e) => {
                setSwitchSelect(selectedContainer.id, e);
              }}
              style={{minWidth: '400px'}}
            />
            {switchCommentForChange ?
              <Input
                onChange={(e) => setSwitchComment(selectedContainer.id, e.target.value, e)}
                style={{minWidth: '400px', padding: '5px'}}
              />
              :
              <></>
            }
            <Flex gap="small" size="small" justify="flex-end">
              <Button
                size="small"
                onClick={() => {
                  setSwitchStatusForChange({
                    record_id: "",
                    checked: false,
                    event: "",
                    selected: "",
                    comment: ""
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
                  onUserPrivilegeSend();
                  setOpen(false);
                }}
              >
                {formatMessage({ id: 'core.Save', defaultMessage: 'Save' })}
              </Button>
            </Flex>

            </Space>
          </Fragment>
        }
        trigger="click"
        open={open}
        onOpenChange={(e) => setOpen(e)}
      >
        <Button
          type="text"
          className='ant-dropdown-link'
          onClick={(e) => {
            setSwitchChange(selectedContainer.id, false, selectedContainer?.manual_inv_plan_car_type_code);
            setOpen(true);
          }}
          href="#"
          style={{ paddingLeft: "0", color: "#1677ff", height: "26px" }}
        >
          {selectedContainer?.manual_inv_plan_car_type_code === '60'
            ? 'gondola'
            : selectedContainer?.manual_inv_plan_car_type_code === '96'
            ? 'platform'
            : 'not set'}{' '}
          <DownOutlined /> 
        </Button>
      </Popover>
    </Fragment>
  );
};

export default connect(({ child_account }) => ({
  child_account,
}))(MaybeGondolaSelector);
