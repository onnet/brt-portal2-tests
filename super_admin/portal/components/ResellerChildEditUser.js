import { zbrtUser, zbrtUserAllowUpdateRequests } from '@/pages/brt-portal/services/zbrt';
import { kzUser } from '@/pages/onnet-portal/core/services/kazoo';
import styles from '@/pages/onnet-portal/core/style.less';
import { cardProps, reactJsonProps } from '@/pages/onnet-portal/core/utils/props';
import { Card, Collapse, Switch } from 'antd';
import * as _ from 'lodash';
import { useEffect, useState } from 'react';
import ReactJson from 'react-json-view';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';

import ResellerUserIPACL from '@/pages/brt-portal/super_admin/portal/components/ResellerUserIPACL';
import ResellerUserIdRoles from '@/pages/brt-portal/super_admin/portal/components/ResellerUserIdRoles';
import ResellerUserCID from '@/pages/onnet-portal/reseller/portal/components/ResellerUserCID';
import ResellerUserDiversion from '@/pages/onnet-portal/reseller/portal/components/ResellerUserDiversion';
import ResellerUserMedia from '@/pages/onnet-portal/reseller/portal/components/ResellerUserMedia';
import ResellerUserRestrictions from '@/pages/onnet-portal/reseller/portal/components/ResellerUserRestrictions';
import RsUpdateUserPassword from '@/pages/onnet-portal/reseller/portal/components/RsUpdateUserPassword';

const { Panel } = Collapse;

const ResellerChildEditUser = (props) => {
  const { selectedUserId, child_account, child_full_users, child_numbers } = props;
  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  if (!selectedUserId) return null;
  if (!child_full_users[selectedUserId]) return null;

  const [zbrtUserData, setZbrtUserData] = useState(false);
  const [kzUserData, setKzUserData] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (child_account.data) {
      RefreshKzUser();
      RefreshState();
    }
  }, [child_account, selectedUserId]);

  function RefreshKzUser() {
    if (selectedUserId) {
      kzUser({
        account_id: child_account.data?.id,
        owner_id: selectedUserId,
        method: 'GET',
      })
        .then((resp) => {
          setKzUserData(resp.data);
        })
        .catch(() => console.log('kzUser errors!'));
    }
  }

  function RefreshState() {
    if (selectedUserId) {
      setIsLoading(true);
      zbrtUser({
        account_id: child_account.data?.id,
        owner_id: selectedUserId,
        method: 'GET',
      })
        .then((resp) => {
          setZbrtUserData(resp.data);
          setIsLoading(false);
        })
        .catch(() => console.log('zbrtUser errors!'));
    }
  }

  const onAllowUpdateRequestsChange = (checked) => {
    setIsLoading(true);
    zbrtUserAllowUpdateRequests({
      method: 'PUT',
      account_id: child_account.data?.id,
      user_id: selectedUserId,
      data: {
        allow_update_requests: checked,
      },
    }).then(() => {
      RefreshState();
    });
  };

  return (
    <Collapse accordion defaultActiveKey="2">
      {_.get(child_numbers, 'data.numbers', []).length > 0 ? (
        <Panel
          header={formatMessage({ id: 'core.Telephony', defaultMessage: 'Telephony' })}
          key="1"
        >
          <Collapse accordion>
            <Panel header={formatMessage({ id: 'core.CID', defaultMessage: 'CID' })} key="11">
              <ResellerUserCID owner_id={selectedUserId} />
            </Panel>
            <Panel
              header={formatMessage({ id: 'core.Diversion', defaultMessage: 'Diversion' })}
              key="12"
            >
              <ResellerUserDiversion owner_id={selectedUserId} />
            </Panel>
            <Panel header={formatMessage({ id: 'core.Media', defaultMessage: 'Media' })} key="13">
              <ResellerUserMedia owner_id={selectedUserId} />
            </Panel>
            <Panel
              header={formatMessage({ id: 'core.Restrictions', defaultMessage: 'Restrictions' })}
              key="14"
            >
              <ResellerUserRestrictions owner_id={selectedUserId} />
            </Panel>
          </Collapse>
        </Panel>
      ) : null}
      <Panel
        header={formatMessage({ id: 'core.Change_password', defaultMessage: 'Change password' })}
        key="2"
      >
        <RsUpdateUserPassword owner_id={selectedUserId} />
      </Panel>
      <Panel header={formatMessage({ id: 'core.UserRoles', defaultMessage: 'User roles' })} key="3">
        <Card hoverable className={styles.card} {...cardProps} key="reselleruserroles">
          <Card.Meta description={<ResellerUserIdRoles selectedUserId={selectedUserId} />} />
        </Card>
      </Panel>
      <Panel
        header={formatMessage({ id: 'core.IP_ACL', defaultMessage: 'IP ACL' })}
        extra={
          <span
            onClick={(e) => e.stopPropagation()}
            style={{ float: 'right', display: 'inline-flex' }}
          >
            {!isSmallDevice
              ? `${formatMessage({
                  id: 'core.allow_update_requests',
                  defaultMessage: 'allow update requests',
                })}: `
              : null}
            <Switch
              key={`switch${selectedUserId}`}
              checked={!!zbrtUserData?.roles?.includes('allow_update_requests')}
              onChange={(checked) => onAllowUpdateRequestsChange(checked)}
              loading={isLoading}
              style={{ marginLeft: '0.5em', marginTop: '0.2em' }}
              size="small"
            />
          </span>
        }
        key="4"
      >
        <Card hoverable className={styles.card} {...cardProps} key="ipaclcard">
          <Card.Meta description={<ResellerUserIPACL selectedUserId={selectedUserId} />} />
        </Card>
      </Panel>
      <Panel
        header={`${formatMessage({
          id: 'core.Details',
          defaultMessage: 'Details',
        })}`}
        key="5"
      >
        <Card hoverable className={styles.card} {...cardProps} key="userdetails">
          <Card.Meta
            description={
              <>
                <ReactJson src={kzUserData} {...reactJsonProps} />
                <br />
                <ReactJson src={_.omit(zbrtUserData, 'tosweb')} {...reactJsonProps} />
              </>
            }
          />
        </Card>
      </Panel>
    </Collapse>
  );
};

export default connect(({ child_full_users, child_numbers, child_account }) => ({
  child_full_users,
  child_numbers,
  child_account,
}))(ResellerChildEditUser);
