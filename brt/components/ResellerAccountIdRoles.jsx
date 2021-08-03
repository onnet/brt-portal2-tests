import React, { Fragment, useState, useEffect } from 'react';
import * as _ from 'lodash';
import { connect, useIntl } from 'umi';
import { Card, Switch } from 'antd';
import { zbrtVariables } from '@/pages/brt-portal/services/zbrt';
import { cardProps } from '@/pages/onnet-portal/core/utils/props';
import styles from '../style.less';

const ResellerAccountIdRoles = (props) => {
  const [isLoading, setIsLoading] = useState({});
  const [roles, setRoles] = useState([]);

  const { dispatch, kz_account, brt_account, selectedAccountId } = props;

  useEffect(() => {
    if (kz_account.data) {
      RefreshState();
    }
  }, [kz_account, selectedAccountId]);

  const { formatMessage } = useIntl();

  function RefreshState() {
    if (selectedAccountId) {
      zbrtVariables({
        account_id: selectedAccountId,
        method: 'GET',
      })
        .then((resp) => {
          setRoles(_.get(resp.data, 'roles', []));
          setIsLoading({});
        })
        .catch(() => console.log('zbrtVariables errors!'));
    }
  }

  const gridStyle = {
    width: '50%',
    textAlign: 'center',
  };

  const onRoleChange = (checked, role) => {
    setIsLoading({ [{ role }]: true });
    zbrtVariables({
      method: 'GET',
      account_id: selectedAccountId,
    }).then((resp) => {
      const rolesList = _.get(resp, `data.roles`, []);
      let newRolesList = [];
      if (_.get(resp, `data.roles`, []).includes(role)) {
        newRolesList = _.pull(rolesList, role);
      } else {
        newRolesList = _.concat(rolesList, role);
      }
      const data = {};
      _.set(data, `roles`, newRolesList);
      zbrtVariables({
        method: 'PATCH',
        account_id: selectedAccountId,
        data,
      }).then(() => {
        RefreshState();
        dispatch({
          type: 'brt_children/refresh',
          payload: { account_id: kz_account?.data?.id, method: 'GET' },
        });
      });
    });
  };

  return (
    <>
      {brt_account.data?.available_roles.map((role) => (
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

export default connect(({ kz_account, brt_account }) => ({
  kz_account,
  brt_account,
}))(ResellerAccountIdRoles);
