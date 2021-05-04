import React, { useState, useEffect, Fragment } from 'react';
import ReactJson from 'react-json-view';
import * as _ from 'lodash';
import { useMediaQuery } from 'react-responsive';
import numeral from 'numeral';
import { useIntl, connect } from 'umi';
import { Drawer, Collapse, Card, Table, Switch } from 'antd';
import { SyncOutlined } from '@ant-design/icons';
import { zbrtUserVariables } from '@/pages/brt-portal/services/zbrt';
import { reactJsonProps } from 'onnet-portal/core/utils/props';
import { cardProps } from 'onnet-portal/core/utils/props';
import styles from 'onnet-portal/core/style.less';
import { branchEndObjects } from '@/pages/onnet-portal/core/utils/subroutine';
import ResellerAccountIdRoles from './ResellerAccountIdRoles';

const { Panel } = Collapse;

const BRTChildUserDetailsDrawer = (props) => {
  const [roles, setRoles] = useState([]);
  const [zbrtUserVars, setZbrtUserVars] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    settings,
    kz_account,
    child_account,
    brt_child_account,
    authority,
    selectedUser,
    onBRTChildUserDetailsDrawerClose,
    isBRTChildUserDetailsDrawerVisible,
  } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  useEffect(() => {
    if (kz_account.data) {
      RefreshState();
    }
    setIsLoading({});
  }, [kz_account, selectedUser?.id]);

  function RefreshState() {
    if (selectedUser?.id) {
      console.log('useEffect selectedUser: ', selectedUser);
      zbrtUserVariables({
        account_id: child_account?.data?.id,
        zuser_id: selectedUser?.id,
        method: 'GET',
      })
        .then((resp) => {
          console.log('zbrtUserVariables resp: ', resp);
          setRoles(_.get(resp.data, 'roles', []));
          setZbrtUserVars(resp.data);
        })
        .catch(() => console.log('zbrtUserVariables errors!'));
    }
  }

  const gridStyle = {
    width: '50%',
    textAlign: 'center',
  };

  const onRoleChange = (checked, role) => {
    setIsLoading({ [role]: true });
    zbrtUserVariables({
      method: 'GET',
      account_id: child_account?.data?.id,
      zuser_id: selectedUser?.id,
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
      zbrtUserVariables({
        method: 'PATCH',
        account_id: child_account?.data?.id,
        zuser_id: selectedUser?.id,
        data,
      }).then(() => RefreshState());
    });
  };

  return (
    <Drawer
      title={
        <b style={{ color: settings.primaryColor }}>
          {selectedUser?.contact?.name} ({selectedUser?.contact?.email})
        </b>
      }
      width={isSmallDevice ? '100%' : '70%'}
      placement="right"
      onClose={onBRTChildUserDetailsDrawerClose}
      visible={isBRTChildUserDetailsDrawerVisible}
    >
      <Collapse accordion>
        <Panel
          header={`${formatMessage({
            id: 'core.Roles',
            defaultMessage: 'Roles',
          })}`}
          key="2"
        >
          <Card hoverable className={styles.card} {...cardProps} key="cntoperations">
            <Card.Meta
              description={
                <>
                  <Card.Grid style={gridStyle}>
                    <Switch
                      checkedChildren="services_provided"
                      unCheckedChildren="services_provided"
                      checked={roles.includes('consumer_services_provided')}
                      onChange={(checked) => onRoleChange(checked, 'consumer_services_provided')}
                      loading={isLoading.services_provided}
                    />
                  </Card.Grid>
                  <Card.Grid style={gridStyle}>
                    <Switch
                      checkedChildren="containers"
                      unCheckedChildren="containers"
                      checked={roles.includes('consumer_containers')}
                      onChange={(checked) => onRoleChange(checked, 'consumer_containers')}
                      loading={isLoading.containers}
                    />
                  </Card.Grid>
                </>
              }
            />
          </Card>
        </Panel>
        {authority?.currentAuthority?.includes('show_tech_details') ? (
          <Panel
            header={`${formatMessage({
              id: 'core.Details',
              defaultMessage: 'Details',
            })}`}
            key="3"
          >
            <Card hoverable className={styles.card} {...cardProps} key="zbrtjsonvars">
              <Card.Meta description={<ReactJson src={zbrtUserVars} {...reactJsonProps} />} />
            </Card>
          </Panel>
        ) : null}
      </Collapse>
    </Drawer>
  );
};

export default connect(({ settings, kz_account, child_account, brt_child_account, authority }) => ({
  settings,
  kz_account,
  child_account,
  brt_child_account,
  authority,
}))(BRTChildUserDetailsDrawer);
