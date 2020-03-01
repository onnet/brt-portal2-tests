import React from 'react';
import { connect } from 'dva';
import router from 'umi/router';
import { DownOutlined, UserOutlined } from '@ant-design/icons';
import { Menu, Dropdown, Button, message } from 'antd';
import { formatMessage } from 'umi-plugin-react/locale';

const BRTMaskDropDown = props => {
  const { dispatch, brt_child_account, rs_child_account, rs_child_users } = props;

  const menu = (
    <Menu onClick={handleMenuClick}>
      {rs_child_account.data && rs_child_users.data
        ? [
            {
              id: 'no_user_defined',
              first_name: 'Faceless',
              last_name: '',
              username: 'User',
              priv_level: 'user',
            },
          ]
            .concat(rs_child_users.data)
            .map(u => (
              <Menu.Item
                key={u.id}
                account_id={rs_child_account.data.id}
                account_name={rs_child_account.data.name}
                user_username={u.username}
                user_id={u.id}
              >
                <UserOutlined />
                {u.first_name} {u.last_name} ({u.username})
              </Menu.Item>
            ))
        : null}
    </Menu>
  );

  function handleMenuClick(e) {
    message.info(`Masking as ${e.item.props.user_username} @ ${e.item.props.account_name}.`);
    console.log('click', e.item.props);
    dispatch({
      type: 'kazoo_account/refresh',
      payload: { account_id: e.item.props.account_id },
    });
    dispatch({
      type: 'kazoo_user/refresh',
      payload: { account_id: e.item.props.account_id, owner_id: e.item.props.user_id },
    });
    dispatch({
      type: 'rs_mask_history/mask',
      payload: { account_id: e.item.props.account_id, owner_id: e.item.props.user_id },
    });
    dispatch({
      type: 'lb_account/refresh',
      payload: { account_id: e.item.props.account_id },
    });
    dispatch({
      type: 'rs_child_account/flush',
    });
    dispatch({
      type: 'rs_child_users/flush',
    });
    dispatch({
      type: 'rs_children/flush',
    });
    dispatch({
      type: 'brt_child_account/flush',
    });
    dispatch({
      type: 'brt_children/flush',
    });
    if (rs_child_account.data.is_reseller) {
      router.push('/int/reseller_portal/accounts');
    } else {
      router.push('/int/dashboard');
    }
  }

  if (!brt_child_account.data) {
    return null;
  }

  return (
    <Dropdown key="dropdownkey1" overlay={menu}>
      <Button key="buttonkey2" type="primary">
        {formatMessage({
          id: 'reseller_portal.mask_account',
          defaultMessage: 'Mask Account',
        })}
        <DownOutlined />
      </Button>
    </Dropdown>
  );
};

export default connect(({ brt_child_account, rs_child_account, rs_child_users }) => ({
  brt_child_account,
  rs_child_account,
  rs_child_users,
}))(BRTMaskDropDown);
