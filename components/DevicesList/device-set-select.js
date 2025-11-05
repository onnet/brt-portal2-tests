import * as _ from 'lodash';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { DownOutlined } from '@ant-design/icons';
import { Dropdown, Modal } from 'antd';

import { kzDevice } from '../../services/kazoo';

const { confirm } = Modal;

const DeviceSetSelect = (props) => {
  const [fieldContent, setFieldContent] = useState('Loading...');

  const account = useSelector((state) => state.kz_account);
  const full_devices = useSelector((state) => state.kz_full_devices);
  const kz_login = useSelector((state) => state.kz_login);
  const dispatch = useDispatch();

  const { device_id, title, menu_items, fieldKey, fieldType } = props;

  useEffect(() => {
    if (full_devices[device_id]) {
      const fCont = _.get(full_devices[device_id].data, fieldKey);
      if (_.isArray(fCont)) {
        setFieldContent(_.join(fCont, ', '));
      } else {
        setFieldContent(fCont);
      }
    }
  }, [full_devices[device_id]]);

  const menuDeviceRestrictionItems = menu_items.map((item) => ({
    key: item.key,
    label: item.text,
  }));

  function onDeviceRestrictionSelect(event) {
    const { key, item } = event;
    console.log('event: ', event);
    console.log('key: ', key);
    console.log('item: ', item);
    confirm({
      title,
      content: <span style={{ paddingLeft: '6em' }}>{item.props.children}</span>,
      onOk() {
        const data = {};
        if (key === 'empty_array') {
          _.set(data, fieldKey, []);
        } else if (fieldType === 'array') {
          _.set(data, fieldKey, _.split(key, ','));
        } else {
          _.set(data, fieldKey, key);
        }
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

  if (!kz_login?.data?.is_reseller && fieldKey === 'device_type') return fieldContent;

  return (
    <Dropdown
      menu={{ onClick: onDeviceRestrictionSelect, items: menuDeviceRestrictionItems }}
      trigger={['click']}
    >
      <a className="ant-dropdown-link" href="#">
        {fieldContent} <DownOutlined />
      </a>
    </Dropdown>
  );
};

export default DeviceSetSelect;
