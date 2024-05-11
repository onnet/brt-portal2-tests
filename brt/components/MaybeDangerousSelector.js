import { DownOutlined } from '@ant-design/icons';
import { Dropdown, Modal } from 'antd';
import { Fragment } from 'react';
import { connect, useIntl } from 'umi';

import { zbrtContainerManualMaybeDangerousCnt } from '@/pages/brt-portal/services/zbrt';

const { confirm } = Modal;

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
    setSwitchEvent
  } = props;
  console.log('MaybeDangerousSelector maybe_account_id: ', maybe_account_id);
  const { formatMessage } = useIntl();

  const menuDangerousItems = [
    {
      label: 'ordinary',
      value: '0',
    },
    {
      label: 'dangerous',
      value: '1',
    },
    {
      label: 'not set',
      value: 'empty',
    },
  ];

  const [open, setOpen] = useState(false);

  function onDangerousSend() {
    //    {menuGondolaItems.find(({ value }) => value === switchStatusForChange.event).label} ({switchStatusForChange.event})
  if(selectedContainer?.manual_is_danger !== switchStatusForChange.event) {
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
      <span>{formatMessage({ id: 'core.IsDangerous', defaultMessage: 'Dangerous goods' })}</span>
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
                  onDangerousSend();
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
            setSwitchChange(selectedContainer.id, false, selectedContainer?.manual_is_danger);
            setOpen(true);
          }}
          href="#"
          style={{ paddingLeft: "0", color: "#1677ff", height: "26px" }}
        >
          {selectedContainer?.manual_is_danger === '0'
            ? 'ordinary'
            : selectedContainer?.manual_is_danger === '1'
            ? 'dangerous goods'
            : 'not set'}{' '}
          <DownOutlined />
        </Button>
      </Popover>
    </Fragment>
  );
};

export default connect(({ child_account }) => ({
  child_account,
}))(MaybeDangerousSelector);
