import { DownOutlined } from '@ant-design/icons';
import { Dropdown, Modal } from 'antd';
import * as _ from 'lodash';
import { connect, useIntl } from 'umi';

import { kzDevice } from '../../services/kazoo';

const { confirm } = Modal;

const DeviceType = (props) => {
  const { dispatch, account, kz_login, device_id, text } = props;
  const { formatMessage } = useIntl();

  const menuDevicePrivLevelsItems = [
    {
      label: 'sip_device',
      key: 'sip_device',
    },
    {
      label: 'softphone',
      key: 'softphone',
    },
    {
      label: 'cellphone',
      key: 'cellphone',
    },
    {
      label: 'fax',
      key: 'fax',
    },
    {
      label: 'sip_uri',
      key: 'sip_uri',
    },
  ];

  function onDeviceRestrictionSelect(event) {
    const { key } = event;
    console.log('event: ', event);
    console.log('key: ', key);
    confirm({
      title: formatMessage({
        id: 'core.DeviceType',
        defaultMessage: 'Device type',
      }),
      content: <span style={{ paddingLeft: '6em' }}>{key}</span>,
      onOk() {
        const data = {};
        _.set(data, `device_type`, key);
        console.log('data: ', data);
        kzDevice({
          method: 'PATCH',
          account_id: account.data.id,
          device_id,
          data,
        }).then(() =>
          dispatch({
            type: 'kz_full_devices/refresh',
            payload: { account_id: account.data.id, device_id },
          }),
        );
      },
      onCancel() {},
    });
  }

  if (!kz_login?.data?.is_reseller) return text;

  return (
    <Dropdown
      menu={{ onClick: onDeviceRestrictionSelect, items: menuDevicePrivLevelsItems }}
      trigger={['click']}
    >
      <a className="ant-dropdown-link" href="#">
        {text} <DownOutlined />
      </a>
    </Dropdown>
  );
};

export default connect(({ kz_login, kz_account }) => ({
  account: kz_account,
  kz_login,
}))(DeviceType);
