import React, { Fragment } from 'react';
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

  const menuContTrainItems = [
    {
      label: 'wagon group',
      key: 'f',
    },
    {
      label: 'container train',
      key: 't',
    },
    {
      label: 'not set',
      key: 'empty',
    },
  ];

  function onContTrainSelect({ key: eventKey }) {
    console.log('onContTrainSelect eventKay: ', eventKey);
    console.log(
      'onContTrainSelect obj by key: ',
      menuContTrainItems.find(({ key }) => key === eventKey),
    );
    confirm({
      title: formatMessage({
        id: 'core.TrainType',
        defaultMessage: 'Train type',
      }),
      content: (
        <span style={{ paddingLeft: '6em' }}>
          {menuContTrainItems.find(({ key }) => key === eventKey).label} ({eventKey})
        </span>
      ),
      onOk() {
        zbrtContainerManualMaybeContTrainCnt({
          method: eventKey == 'empty' ? 'DELETE' : 'POST',
          account_id: child_account.data?.id ? child_account.data?.id : maybe_account_id,
          cnt_id: selectedContainer?.id,
          data: { manual_is_cont_train: eventKey },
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
      <Dropdown
        menu={{ onClick: onContTrainSelect, items: menuContTrainItems }}
        trigger={['click']}
      >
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
