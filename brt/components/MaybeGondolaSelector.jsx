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

  const menuGondolaItems = [
    {
      label: 'gondola',
      key: '60',
    },
    {
      label: 'platform',
      key: '96',
    },
    {
      label: 'not set',
      key: 'empty',
    },
  ];

  function onUserPrivilegeSelect(event) {
    console.log('onUserPrivilegeSelect event: ', event);
    const { key: eventKey } = event;
    confirm({
      title: formatMessage({
        id: 'core.WagonType',
        defaultMessage: 'Wagon type',
      }),
      content: (
        <span style={{ paddingLeft: '6em' }}>
          {menuGondolaItems.find(({ key }) => key === eventKey).label} ({eventKey})
        </span>
      ),

      onOk() {
        zbrtContainerManualMaybeGondolaCnt({
          method: eventKey == 'empty' ? 'DELETE' : 'POST',
          account_id: child_account.data?.id ? child_account.data?.id : maybe_account_id,
          cnt_id: selectedContainer?.id,
          data: { manual_inv_plan_car_type_code: eventKey },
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

      <Dropdown
        menu={{ onClick: onUserPrivilegeSelect, items: menuGondolaItems }}
        trigger={['click']}
      >
        <a className="ant-dropdown-link" href="#">
          {selectedContainer?.manual_inv_plan_car_type_code == '60'
            ? 'gondola'
            : selectedContainer?.manual_inv_plan_car_type_code == '96'
            ? 'platform'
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
