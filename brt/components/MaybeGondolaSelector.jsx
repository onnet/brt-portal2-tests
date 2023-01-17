import React, { Fragment } from 'react';
import { connect, useIntl } from 'umi';
import { DownOutlined } from '@ant-design/icons';
import { Modal, Dropdown, Menu } from 'antd';

import { zbrtContainerManualMaybeGondolaCnt } from '@/pages/brt-portal/services/zbrt';

const { confirm } = Modal;

const MaybeGondolaSelector = (props) => {
  console.log('MaybeGondolaSelector props: ', props);
  const { child_account, selectedContainer, setContainerState, maybe_account_id } = props;
  console.log('MaybeGondolaSelector maybe_account_id: ', maybe_account_id);
  const { formatMessage } = useIntl();

  const menuGondolaSelector = (
    <Menu selectedKeys={[]} onClick={onUserPrivilegeSelect}>
      <Menu.Item key="60">gondola</Menu.Item>
      <Menu.Item key="96">container</Menu.Item>
      <Menu.Item key="empty">not set</Menu.Item>
    </Menu>
  );

  const menuGondolaItems = [
    {
      label: '3rd menu item',
      key: '3',
    },
  ];

  function onUserPrivilegeSelect(event) {
    console.log('onUserPrivilegeSelect event: ', event);
    const { key } = event;
    confirm({
      title: formatMessage({
        id: 'core.MaybeGondola',
        defaultMessage: 'MaybeGondola',
      }),
      content: <span style={{ paddingLeft: '6em' }}>{key}</span>,
      onOk() {
        zbrtContainerManualMaybeGondolaCnt({
          method: key == 'empty' ? 'DELETE' : 'POST',
          account_id: child_account.data?.id ? child_account.data?.id : maybe_account_id,
          cnt_id: selectedContainer?.id,
          data: { manual_inv_plan_car_type_code: key },
        }).then(() => {
          setContainerState();
        });
      },
      onCancel() {},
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

      <Dropdown overlay={menuGondolaSelector} trigger={['click']}>
        <a className="ant-dropdown-link" href="#">
          {selectedContainer?.manual_inv_plan_car_type_code == '60'
            ? 'gondola'
            : selectedContainer?.manual_inv_plan_car_type_code == '96'
            ? 'container'
            : 'not set'}{' '}
          <DownOutlined />
        </a>
      </Dropdown>
    </Fragment>
  );
};

export default connect(({ child_account }) => ({
  child_account,
}))(MaybeGondolaSelector);
