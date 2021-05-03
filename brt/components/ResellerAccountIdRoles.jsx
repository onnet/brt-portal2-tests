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

  const { dispatch, kz_account, selectedAccountId } = props;

  useEffect(() => {
    console.log('useEffect');
    if (kz_account.data) {
      console.log('useEffect2');
      RefreshState();
    }
    setIsLoading({});
  }, [kz_account, selectedAccountId]);

  const { formatMessage } = useIntl();

  function RefreshState() {
    if (selectedAccountId) {
      console.log('useEffect selectedAccountId: ', selectedAccountId);
      zbrtVariables({
        account_id: selectedAccountId,
        method: 'GET',
      })
        .then((resp) => {
          console.log('setBRTChild resp: ', resp);
          setRoles(_.get(resp.data, 'roles', []));
        })
        .catch(() => console.log('zbrtVariables errors!'));
    }
  }

  //  if (!child_full_users[owner_id]) return null;

  const gridStyle = {
    width: '25%',
    textAlign: 'center',
  };

  const onCodecChange = (checked, role) => {
    setIsLoading({ [role]: true });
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
      }).then(() => RefreshState());
    });
  };

  return (
    //    <Card hoverable className={styles.card} {...cardProps}>
    //      <Card.Meta
    //       title={
    //         <Fragment>
    //           {formatMessage({
    //             id: 'core.Consumer_roles',
    //             defaultMessage: 'Consumer roles',
    //           })}
    //         </Fragment>
    //       }
    //       description={
    <>
      <Card.Grid style={gridStyle}>
        <Switch
          checkedChildren="services_provided"
          unCheckedChildren="services_provided"
          checked={roles.includes('consumer_services_provided')}
          onChange={(checked) => onCodecChange(checked, 'consumer_services_provided')}
          loading={isLoading.services_provided}
        />
      </Card.Grid>
      <Card.Grid style={gridStyle}>
        <Switch
          checkedChildren="containers"
          unCheckedChildren="containers"
          checked={roles.includes('consumer_containers')}
          onChange={(checked) => onCodecChange(checked, 'consumer_containers')}
          loading={isLoading.containers}
        />
      </Card.Grid>
    </>
    //        }
    //      />
    //    </Card>
  );
};

export default connect(({ kz_account }) => ({
  kz_account,
}))(ResellerAccountIdRoles);
