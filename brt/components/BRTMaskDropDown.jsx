import React from 'react';
import * as _ from 'lodash';
import { DownOutlined, UserOutlined } from '@ant-design/icons';
import { Menu, Dropdown, Button, message } from 'antd';
import { useIntl, connect, history } from 'umi';

const BRTMaskDropDown = (props) => {
  const { dispatch, brt_child_account, child_account, child_brief_users } = props;
  const { formatMessage } = useIntl();

  const menu = (
    <Menu onClick={handleMenuClick}>
      {_.get(child_account, 'data') && _.get(child_brief_users, 'data', []).length > 0
        ? [
            {
              id: 'no_user_defined',
              first_name: 'Faceless',
              last_name: '',
              username: 'User',
              priv_level: 'user',
            },
          ]
            .concat(child_brief_users.data)
            .map((u) => (
              <Menu.Item
                key={u.id}
                account_id={child_account.data.id}
                account_name={child_account.data.name}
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
      type: 'kz_account/refresh',
      payload: { account_id: e.item.props.account_id },
    });
    dispatch({
      type: 'brt_account/refresh',
      payload: { account_id: e.item.props.account_id },
    });
    dispatch({
      type: 'kz_user/refresh',
      payload: { account_id: e.item.props.account_id, owner_id: e.item.props.user_id },
    });
    dispatch({
      type: 'brt_user/refresh',
      payload: { account_id: e.item.props.account_id, owner_id: e.item.props.user_id },
    });
    dispatch({
      type: 'mask_history/mask',
      payload: { account_id: e.item.props.account_id, owner_id: e.item.props.user_id },
    });
    dispatch({
      type: 'child_account/flush',
    });
    dispatch({
      type: 'child_brief_users/flush',
    });
    dispatch({
      type: 'kz_children/flush',
    });
    dispatch({
      type: 'brt_child_account/flush',
    });
    dispatch({
      type: 'brt_children/flush',
    });
    if (child_account.data.is_reseller) {
      history.push('/int/brt/general_info');
    } else {
      history.push('/int/general_info');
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

export default connect(({ brt_child_account, child_account, child_brief_users }) => ({
  brt_child_account,
  child_account,
  child_brief_users,
}))(BRTMaskDropDown);
