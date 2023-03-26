import React, { Fragment } from 'react';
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

  const menuPartiAmountItems = new Array(10).fill().map((e, i) => {
    return { key: i.toString(), label: i.toString() };
  });
  menuPartiAmountItems.push({ label: 'not set', key: 'empty' });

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

      <Dropdown
        menu={{ onClick: onPartiAmountSelect, items: menuPartiAmountItems }}
        trigger={['click']}
      >
        <a className="ant-dropdown-link" href="#">
          {selectedContainer?.manual_amount_parti
            ? selectedContainer?.manual_amount_parti
            : 'not set'}{' '}
          <DownOutlined />
        </a>
      </Dropdown>
    </Fragment>
  );
};

export default connect(({ child_account }) => ({
  child_account,
}))(ManualPartiAmountSelector);
