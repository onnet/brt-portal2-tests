import { zbrtUser, zbrtUserAddRole, zbrtUserRemoveRole } from '@/pages/brt-portal/services/zbrt';
import { Card, Switch } from 'antd';
import * as _ from 'lodash';
import { useEffect, useState } from 'react';
import { connect } from 'umi';

const ResellerUserIdRoles = (props) => {
  const [isLoading, setIsLoading] = useState({});
  const [roles, setRoles] = useState([]);
  const [availableRoles, setAvailableRoles] = useState([]);

  const { dispatch, kz_account, brt_account, child_account, selectedUserId } = props;

  useEffect(() => {
    if (kz_account.data && child_account.data) {
      RefreshState();
    }
  }, [kz_account, child_account, selectedUserId]);

  function RefreshState() {
    if (selectedUserId) {
      zbrtUser({
        account_id: child_account.data?.id,
        owner_id: selectedUserId,
        method: 'GET',
      })
        .then((resp) => {
          setRoles(_.get(resp.data, 'roles', []));
          setAvailableRoles(_.get(resp.data, 'available_roles', []));
          setIsLoading({});
        })
        .catch(() => console.log('zbrtUser errors!'));
    }
  }

  const gridStyle = {
    width: '50%',
    textAlign: 'center',
  };

  const onRoleChange = (checked, role) => {
    setIsLoading({ [{ role }]: true });
    if (checked) {
      zbrtUserAddRole({
        method: 'PUT',
        account_id: child_account.data?.id,
        user_id: selectedUserId,
        role,
        data: {},
      }).then(() => {
        RefreshState();
      });
    } else {
      zbrtUserRemoveRole({
        method: 'DELETE',
        account_id: child_account.data?.id,
        user_id: selectedUserId,
        role,
      }).then(() => {
        RefreshState();
      });
    }
  };

  return (
    <>
      {availableRoles.map((role) => (
        <Card.Grid style={gridStyle} key={`cardgrid${role}`}>
          <Switch
            key={`switch${role}`}
            checkedChildren={role}
            unCheckedChildren={role}
            checked={roles.includes(role)}
            onChange={(checked) => onRoleChange(checked, role)}
            loading={isLoading[{ role }]}
          />
        </Card.Grid>
      ))}
    </>
  );
};

export default connect(({ kz_account, brt_account, child_account }) => ({
  kz_account,
  brt_account,
  child_account,
}))(ResellerUserIdRoles);
