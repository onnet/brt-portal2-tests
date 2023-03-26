import React, { Fragment } from 'react';
import { connect, useIntl } from 'umi';
import { DownOutlined } from '@ant-design/icons';
import { Modal, Dropdown, Menu } from 'antd';

import { zbrtContainerManualMaybeDangerousCnt } from '@/pages/brt-portal/services/zbrt';

const { confirm } = Modal;

const MaybeDangerousSelector = (props) => {
  console.log('MaybeDangerousSelector props: ', props);
  const { child_account, selectedContainer, setContainerState, maybe_account_id } = props;
  console.log('MaybeDangerousSelector maybe_account_id: ', maybe_account_id);
  const { formatMessage } = useIntl();

  const menuDangerousItems = [
    {
      label: 'ordinary',
      key: '0',
    },
    {
      label: 'dangerous',
      key: '1',
    },
    {
      label: 'not set',
      key: 'empty',
    },
  ];

  function onDangerousSelect(event) {
    console.log('onDangerousSelect event: ', event);
    const { key: eventKey } = event;

    confirm({
      title: formatMessage({
        id: 'core.MaybeDangerous',
        defaultMessage: 'MaybeDangerous',
      }),
      content: (
        <span style={{ paddingLeft: '6em' }}>
          {menuDangerousItems.find(({ key }) => key === eventKey).label} ({eventKey})
        </span>
      ),

      onOk() {
        zbrtContainerManualMaybeDangerousCnt({
          method: eventKey == 'empty' ? 'DELETE' : 'POST',
          account_id: child_account.data?.id ? child_account.data?.id : maybe_account_id,
          cnt_id: selectedContainer?.id,
          data: { manual_is_danger: eventKey },
        }).then(() => {
          setContainerState();
        });
      },
      onCancel() {},
    });
  }

  return (
    <Fragment>
      <span>{formatMessage({ id: 'core.IsDangerous', defaultMessage: 'Dangerous goods' })}</span>
      <br />

      <Dropdown
        menu={{ onClick: onDangerousSelect, items: menuDangerousItems }}
        trigger={['click']}
      >
        <a className="ant-dropdown-link" href="#">
          {selectedContainer?.manual_is_danger == '0'
            ? 'ordinary'
            : selectedContainer?.manual_is_danger == '1'
            ? 'dangerous goods'
            : 'not set'}{' '}
          <DownOutlined />
        </a>
      </Dropdown>
    </Fragment>
  );
};

export default connect(({ child_account }) => ({
  child_account,
}))(MaybeDangerousSelector);
