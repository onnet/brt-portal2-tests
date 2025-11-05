import { DownOutlined } from '@ant-design/icons';
import { Dropdown, Modal } from 'antd';
import { connect, useIntl } from 'umi';

import { kzUser } from '../../services/kazoo';

const { confirm } = Modal;

const UserPrivLevel = (props) => {
  const { dispatch, account, full_users, owner_id } = props;
  const { formatMessage } = useIntl();

  const menuUserPrivLevelsItems = [
    {
      label: 'admin',
      key: 'admin',
    },
    {
      label: 'user',
      key: 'user',
    },
  ];

  function onUserPrivilegeSelect(event) {
    const { key } = event;
    confirm({
      title: formatMessage({
        id: 'core.Privilege',
        defaultMessage: 'Privilege',
      }),
      content: <span style={{ paddingLeft: '6em' }}>{key}</span>,
      onOk() {
        kzUser({
          method: 'PATCH',
          account_id: account.data.id,
          owner_id,
          data: { priv_level: key },
        }).then(() =>
          dispatch({
            type: 'kz_full_users/refresh',
            payload: { account_id: account.data.id, owner_id },
          }),
        );
      },
      onCancel() {},
    });
  }

  return (
    <Dropdown
      menu={{ onClick: onUserPrivilegeSelect, items: menuUserPrivLevelsItems }}
      trigger={['click']}
    >
      <a className="ant-dropdown-link" href="#">
        {full_users[owner_id] ? full_users[owner_id].data.priv_level : null} <DownOutlined />
      </a>
    </Dropdown>
  );
};

export default connect(({ kz_account, kz_full_users }) => ({
  account: kz_account,
  full_users: kz_full_users,
}))(UserPrivLevel);
