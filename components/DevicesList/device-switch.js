import { Modal, Switch } from 'antd';
import * as _ from 'lodash';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useIntl } from 'umi';

import { kzDevice } from '../../services/kazoo';

const { confirm } = Modal;

const DeviceSwitch = (props) => {
  const [fieldContent, setFieldContent] = useState(false);

  const account = useSelector((state) => state.kz_account);
  const full_devices = useSelector((state) => state.kz_full_devices);
  const dispatch = useDispatch();

  const { device_id, fieldKey, modal_title } = props;

  useEffect(() => {
    if (full_devices[device_id]) {
      setFieldContent(_.get(full_devices[device_id].data, fieldKey));
    }
  }, [full_devices[device_id]]);

  const { formatMessage } = useIntl();

  function onSwitchChange(value) {
    confirm({
      title: modal_title,
      content: (
        <span style={{ paddingLeft: '6em' }}>
          {value
            ? formatMessage({ id: 'core.switch_on', defaultMessage: 'Switch ON' })
            : formatMessage({ id: 'core.switch_off', defaultMessage: 'Switch OFF' })}
        </span>
      ),
      onOk() {
        const data = {};
        _.set(data, fieldKey, value);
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
    <Switch size="small" checked={fieldContent} onChange={(checked) => onSwitchChange(checked)} />
  );
};

export default DeviceSwitch;
