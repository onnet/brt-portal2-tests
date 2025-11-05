import { Typography } from 'antd';
import * as _ from 'lodash';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { kzDevice } from '../../services/kazoo';

const { Paragraph } = Typography;

const DeviceParagraph = (props) => {
  const [fieldContent, setFieldContent] = useState('Loading...');

  const account = useSelector((state) => state.kz_account);
  const full_devices = useSelector((state) => state.kz_full_devices);
  const dispatch = useDispatch();

  const { device_id, fieldKey } = props;

  useEffect(() => {
    if (full_devices[device_id]) {
      setFieldContent(_.get(full_devices[device_id].data, fieldKey));
    }
  }, [full_devices[device_id]]);

  return (
    <Paragraph
      style={props.style}
      editable={{
        onChange: (updatedText) => {
          if (fieldContent !== updatedText) {
            const data = {};
            _.set(data, fieldKey, updatedText);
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
          }
        },
      }}
    >
      {fieldContent}
    </Paragraph>
  );
};

export default DeviceParagraph;
