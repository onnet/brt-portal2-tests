import React, {Fragment} from 'react';
import { connect, useIntl } from 'umi';
import { DownOutlined } from '@ant-design/icons';
import { Modal, Dropdown, Menu } from 'antd';

import { zbrtContainerManualPartiAmount } from '@/pages/brt-portal/services/zbrt';

const { confirm } = Modal;

const ManualPartiAmountSelector = (props) => {
  console.log('ManualPartiAmountSelector props: ', props);
  const { child_account, selectedContainer, setContainerState, maybe_account_id } = props;
  console.log('ManualPartiAmountSelector maybe_account_id: ', maybe_account_id);
  const { formatMessage } = useIntl();

  const menuPartiAmountSelector = (
    <Menu selectedKeys={[]} onClick={onPartiAmountSelect}>
      <Menu.Item key="0">0</Menu.Item>
      <Menu.Item key="1">1</Menu.Item>
      <Menu.Item key="2">2</Menu.Item>
      <Menu.Item key="3">3</Menu.Item>
      <Menu.Item key="4">4</Menu.Item>
      <Menu.Item key="5">5</Menu.Item>
      <Menu.Item key="6">6</Menu.Item>
      <Menu.Item key="7">7</Menu.Item>
      <Menu.Item key="8">8</Menu.Item>
      <Menu.Item key="9">9</Menu.Item>
      <Menu.Item key="empty">not set</Menu.Item>
    </Menu>
  );

  function onPartiAmountSelect(event) {
    console.log('on Parti Amount Select event: ', event);
    const { key } = event;
    confirm({
      title: formatMessage({
        id: 'core.PartiAmount',
        defaultMessage: 'Parti amount',
      }),
      content: <span style={{ paddingLeft: '6em' }}>{key}</span>,
      onOk() {
        zbrtContainerManualPartiAmount({
          method: key == 'empty' ? 'DELETE' : 'POST',
          account_id: child_account.data?.id ? child_account.data?.id : maybe_account_id,
          cnt_id: selectedContainer?.id,
          data: { manual_amount_parti: key },
        }).then(() => {
          setContainerState();
        });
      },
      onCancel() {},
    });
  }

  return (
                    <Fragment>
                      <span>КОЛИЧЕСТВО ВЫПУЩЕННЫХ ПАРТИЙ</span>
<br />

    <Dropdown overlay={menuPartiAmountSelector} trigger={['click']}>
      <a className="ant-dropdown-link" href="#">
        {selectedContainer?.manual_amount_parti ? selectedContainer?.manual_amount_parti : 'not set'}{' '}
        <DownOutlined />
      </a>
    </Dropdown>
                    </Fragment>
  );
};

export default connect(({ child_account }) => ({
  child_account,
}))(ManualPartiAmountSelector);
