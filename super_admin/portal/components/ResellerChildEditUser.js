import { kzUser } from '@/pages/brt-portal/services/kazoo';
import { zbrtUser, zbrtUserAllowUpdateRequests } from '@/pages/brt-portal/services/zbrt';
import styles from '@/pages/brt-portal/style.less';
import { cardProps, reactJsonProps } from '@/pages/brt-portal/utils/props';
import { Card, Collapse, Switch } from 'antd';
import * as _ from 'lodash';
import { useEffect, useState } from 'react';
import ReactJson from 'react-json-view';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';

import RsUpdateUserPassword from '@/pages/brt-portal/reseller/components/RsUpdateUserPassword';
import ResellerUserIdRoles from '@/pages/brt-portal/super_admin/portal/components/ResellerUserIdRoles';
import ResellerUserIPACL from '@/pages/brt-portal/super_admin/portal/components/ResellerUserIPACL';

const { Panel } = Collapse;

const ResellerChildEditUser = (props) => {
  const [zbrtUserData, setZbrtUserData] = useState(false);
  const [kzUserData, setKzUserData] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { selectedUserId, child_account, child_numbers } = props;
  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  if (!selectedUserId) return null;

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

  const item1 = {
    key: '1',
    label: formatMessage({
      id: 'core.Change_password',
      defaultMessage: 'Change password',
    }),
    children: (
        <RsUpdateUserPassword owner_id={selectedUserId} />
    ),
  };

  const item2 = {
    key: '2',
    label: formatMessage({
      id: 'core.UserRoles',
      defaultMessage: 'User roles',
    }),
    children: (
      <Card hoverable className={styles.card} {...cardProps} key="reselleruserroles">
        <Card.Meta description={<ResellerUserIdRoles selectedUserId={selectedUserId} />} />
      </Card>
    ),
  };

  const item3 = {
    key: '3',
    label: formatMessage({
      id: 'core.IP_ACL',
      defaultMessage: 'IP ACL',
    }),
    extra: (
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
    ),
    children: (
      <Card hoverable className={styles.card} {...cardProps} key="ipaclcard">
        <Card.Meta description={<ResellerUserIPACL selectedUserId={selectedUserId} />} />
      </Card>
    ),
  };

  const item4 = {
    key: '4',
    label: formatMessage({
      id: 'core.Details',
      defaultMessage: 'Details',
    }),
    children: (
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
    ),
  };

  const items = [item1, item2, item3, item4];

  return (
    <Collapse accordion defaultActiveKey="1" items={items} />
  );
};

export default connect(({ child_numbers, child_account }) => ({
  child_numbers,
  child_account,
}))(ResellerChildEditUser);
