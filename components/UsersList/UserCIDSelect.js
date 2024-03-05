import { EditOutlined } from '@ant-design/icons';
import { Button, Modal, Select } from 'antd';
import * as _ from 'lodash';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useIntl } from 'umi';

import { kzUser } from '../../services/kazoo';

const UserCIDSelect = (props) => {
  const account = useSelector((state) => state.kz_account);
  const full_users = useSelector((state) => state.kz_full_users);
  const numbers = useSelector((state) => state.kz_numbers);
  const dispatch = useDispatch();
  const { formatMessage } = useIntl();
  const [tzButtonVisible, setTzButtonVisible] = useState(false);
  const [mainNumber, setMainNumber] = useState(
    formatMessage({
      id: 'telephony.no_number_selected',
      defaultMessage: 'no number selected',
    }),
  );
  const [modalTitle, setModalTitle] = useState(
    formatMessage({
      id: 'core.Select_number',
      defaultMessage: 'Select number',
    }),
  );

  const { fieldKey, owner_id, modal_title } = props;

  function NumberToShow() {
    try {
      return _.get(full_users[owner_id].data, fieldKey);
    } catch (e) {
      return formatMessage({
        id: 'telephony.no_number_selected',
        defaultMessage: 'no number selected',
      });
    }
  }

  useEffect(() => {
    if (full_users[owner_id]) {
      const extNUm = NumberToShow();
      setMainNumber(extNUm);
      setModalTitle(`${modal_title}: ${extNUm}`);
    }
  }, [full_users[owner_id]]);

  const onMainNumberSelect = (event) => {
    setMainNumber(event);
  };

  const onMainNumberConfirm = () => {
    const data = {};
    _.set(data, fieldKey, mainNumber);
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

    setTzButtonVisible(false);
  };

  const onMainNumberCancel = () => {
    setMainNumber(NumberToShow());
    setTzButtonVisible(false);
  };

  return (
    <>
      {NumberToShow()}{' '}
      <Button type="link" onClick={() => setTzButtonVisible(true)}>
        <EditOutlined />
      </Button>
      <Modal
        title={modalTitle}
        open={tzButtonVisible}
        onOk={onMainNumberConfirm}
        onCancel={onMainNumberCancel}
      >
        <div style={{ textAlign: 'center' }}>
          <Select
            style={{ width: '50%' }}
            onChange={onMainNumberSelect}
            showSearch
            defaultValue={mainNumber}
          >
            {_.keys(_.get(numbers, 'data.numbers', {})).map((number) => (
              <Select.Option value={number} key={number}>
                {number}
              </Select.Option>
            ))}
          </Select>
        </div>
      </Modal>
    </>
  );
};

export default UserCIDSelect;
