import { Typography } from 'antd';
import * as _ from 'lodash';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { kzUser } from '../../services/kazoo';

const { Paragraph } = Typography;

const UserParagraph = (props) => {
  const [fieldContent, setFieldContent] = useState('Loading...');
  const account = useSelector((state) => state.kz_account);
  const full_users = useSelector((state) => state.kz_full_users);
  const dispatch = useDispatch();

  const { owner_id, fieldKey } = props;

  useEffect(() => {
    if (full_users[owner_id]) {
      setFieldContent(_.get(full_users[owner_id].data, fieldKey));
    }
  }, [full_users[owner_id]]);

  return (
    <Paragraph
      style={props.style}
      editable={{
        onChange: (updatedText) => {
          if (fieldContent !== updatedText) {
            const data = {};
            _.set(data, fieldKey, updatedText);
            kzUser({
              method: 'PATCH',
              account_id: account.data.id,
              owner_id,
              data,
            }).then(() =>
              dispatch({
                type: 'kz_full_users/refresh',
                payload: { account_id: account.data.id, owner_id },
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

export default UserParagraph;
