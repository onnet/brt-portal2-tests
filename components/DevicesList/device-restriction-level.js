import { DownOutlined } from '@ant-design/icons';
import { Dropdown, Modal } from 'antd';
import * as _ from 'lodash';
import { useDispatch, useSelector } from 'react-redux';
import { useIntl } from 'umi';

import { kzDevice } from '../../services/kazoo';

const { confirm } = Modal;

const DeviceRestrictionLevel = (props) => {
  const account = useSelector((state) => state.kz_account);
  const dispatch = useDispatch();

  const { device_id, classifier, text } = props;
  const { formatMessage } = useIntl();

  const menuDevicePrivItems = [
    { key: 'inherit', label: 'inherit' },
    { key: 'deny', label: 'deny' },
  ];

  function onDeviceRestrictionSelect(event) {
    const { key } = event;
    console.log('event: ', event);
    console.log('key: ', key);
    confirm({
      title: formatMessage({
        id: 'core.Privilege',
        defaultMessage: 'Privilege',
      }),
      content: <span style={{ paddingLeft: '6em' }}>{key}</span>,
      onOk() {
        const data = {};
        _.set(data, `call_restriction.${classifier}.action`, key);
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

  return (
    <Dropdown
      menu={{ onClick: onDeviceRestrictionSelect, items: menuDevicePrivItems }}
      trigger={['click']}
    >
      <a className="ant-dropdown-link" href="#">
        {text} <DownOutlined />
      </a>
    </Dropdown>
  );
};

export default DeviceRestrictionLevel;
