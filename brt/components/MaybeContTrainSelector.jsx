import React, {Fragment} from 'react';
import { connect, useIntl } from 'umi';
import { DownOutlined } from '@ant-design/icons';
import { Modal, Dropdown, Menu } from 'antd';

import { zbrtContainerManualMaybeContTrainCnt } from '@/pages/brt-portal/services/zbrt';

const { confirm } = Modal;

const MaybeContTrainSelector = (props) => {
  console.log('MaybeContTrainSelector props: ', props);
  const { child_account, selectedContainer, setContainerState, maybe_account_id } = props;
  console.log('MaybeContTrainSelector maybe_account_id: ', maybe_account_id);
  const { formatMessage } = useIntl();

  const menuContTrainSelector = (
    <Menu selectedKeys={[]} onClick={onContTrainSelect}>
      <Menu.Item key="f">wagon group</Menu.Item>
      <Menu.Item key="t">container train</Menu.Item>
      <Menu.Item key="empty">not set</Menu.Item>
    </Menu>
  );

  const menuGondolaItems = [
    {
      label: '3rd menu item',
      key: '3',
    },
  ];

  function onContTrainSelect(event) {
    console.log('onContTrainSelect event: ', event);
    const { key } = event;
    confirm({
      title: formatMessage({
        id: 'core.MaybeContTrain',
        defaultMessage: 'MaybeContTrain',
      }),
      content: <span style={{ paddingLeft: '6em' }}>{key}</span>,
      onOk() {
        zbrtContainerManualMaybeContTrainCnt({
          method: key == 'empty' ? 'DELETE' : 'POST',
          account_id: child_account.data?.id ? child_account.data?.id : maybe_account_id,
          cnt_id: selectedContainer?.id,
          data: { manual_is_cont_train: key },
        }).then(() => {
          setContainerState();
        });
      },
      onCancel() {},
    });
  }

  return (
                    <Fragment>
                      <span>КОНТЕЙНЕРНЫЙ ПОЕЗД / ВАГОНЫ ГРУППАМИ</span>
<br />
    <Dropdown overlay={menuContTrainSelector} trigger={['click']}>
      <a className="ant-dropdown-link" href="#">
        {selectedContainer?.manual_is_cont_train == 'f'
          ? 'wagon group'
          : selectedContainer?.manual_is_cont_train == 't'
          ? 'container train'
          : 'not set'}{' '}
        <DownOutlined />
      </a>
    </Dropdown>
                    </Fragment>
  );
};

export default connect(({ child_account }) => ({
  child_account,
}))(MaybeContTrainSelector);
