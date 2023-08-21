import { DownOutlined, UserOutlined } from '@ant-design/icons';
import { Button, Dropdown, message } from 'antd';
import * as _ from 'lodash';
import { connect, history, useIntl } from 'umi';

const BRTMaskDropDown = (props) => {
  const { dispatch, brt_child_account, child_account, child_brief_users, kz_account } = props;
  const { formatMessage } = useIntl();

  if (!brt_child_account.data) {
    return null;
  }

  function handleMenuClick({ key: eventKey }) {
    const selectedItem = menuItems.find(({ key }) => key === eventKey);
    console.log('About !!!!!!!! to mask selectedItem: ', selectedItem);
    message.info(`Masking as ${selectedItem.user_username} @ ${selectedItem.account_name}.`);
    dispatch({
      type: 'kz_account/refresh',
      payload: { account_id: selectedItem.account_id },
    });
    dispatch({
      type: 'brt_account/refresh',
      payload: { account_id: selectedItem.account_id },
    });
    dispatch({
      type: 'kz_user/refresh',
      payload: { account_id: selectedItem.account_id, owner_id: selectedItem.user_id },
    });
    dispatch({
      type: 'mask_history/mask',
      payload: {
        account_id: selectedItem.account_id,
        owner_id: selectedItem.user_id,
        levelup_is_reseller: kz_account.data.is_reseller,
        levelup_superduper_admin: kz_account.data.superduper_admin,
      },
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
    dispatch({
      type: 'brt_user/flush',
    });
    dispatch({
      type: 'brt_user/debouncedRefresh',
    });
    if (child_account.data.is_reseller) {
      history.push('/int/brt/general_info');
    } else {
      history.push('/int/general_info');
    }
  }

  const menuItems =
    _.get(child_account, 'data') && _.get(child_brief_users, 'data', []).length > 0
      ? [
          {
            key: 'no_user_defined',
            label: (
              <>
                <UserOutlined /> Faceless2 (User)
              </>
            ),
            id: 'no_user_defined',
            first_name: 'Faceless',
            last_name: '',
            username: 'User',
            priv_level: 'user',
          },
        ]
          .concat(child_brief_users.data)
          .map((u) => ({
            key: u.id,
            label: (
              <>
                <UserOutlined /> {u.first_name} {u.last_name} ({u.username})
              </>
            ),
            account_id: child_account.data.id,
            account_name: child_account.data.name,
            user_username: u.username,
            user_id: u.id,
          }))
      : null;

  return (
    <Dropdown key="dropdownkey1" menu={{ onClick: handleMenuClick, items: menuItems }}>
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

export default connect(({ brt_child_account, child_account, child_brief_users, kz_account }) => ({
  brt_child_account,
  child_account,
  child_brief_users,
  kz_account,
}))(BRTMaskDropDown);
