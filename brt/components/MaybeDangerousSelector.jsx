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

  const menuDangerousSelector = (
    <Menu selectedKeys={[]} onClick={onUserPrivilegeSelect}>
      <Menu.Item key="0">ordinary</Menu.Item>
      <Menu.Item key="1">dangerous</Menu.Item>
      <Menu.Item key="empty">not set</Menu.Item>
    </Menu>
  );

  function onUserPrivilegeSelect(event) {
    console.log('onUserPrivilegeSelect event: ', event);
    const { key } = event;
    confirm({
      title: formatMessage({
        id: 'core.MaybeDangerous',
        defaultMessage: 'MaybeDangerous',
      }),
      content: <span style={{ paddingLeft: '6em' }}>{key}</span>,
      onOk() {
        zbrtContainerManualMaybeDangerousCnt({
          method: key == 'empty' ? 'DELETE' : 'POST',
          account_id: child_account.data?.id ? child_account.data?.id : maybe_account_id,
          cnt_id: selectedContainer?.id,
          data: { manual_is_danger: key },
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

      <Dropdown overlay={menuDangerousSelector} trigger={['click']}>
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
