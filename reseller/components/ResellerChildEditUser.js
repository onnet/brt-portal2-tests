import { Collapse } from 'antd';
import * as _ from 'lodash';
import { connect, useIntl } from 'umi';

import RsUpdateUserPassword from '@/pages/brt-portal/reseller/components/RsUpdateUserPassword';

const { Panel } = Collapse;

const ResellerChildEditUser = (props) => {
  const { selectedUser, child_full_users, child_numbers } = props;
  const { formatMessage } = useIntl();

  if (!selectedUser) return null;
  if (!child_full_users[selectedUser]) return null;

  return (
    <Collapse accordion defaultActiveKey="2">
      <Panel
        header={formatMessage({ id: 'core.Change_password', defaultMessage: 'Change password' })}
        key="2"
      >
        <RsUpdateUserPassword owner_id={selectedUser} />
      </Panel>
    </Collapse>
  );
};

export default connect(({ child_full_users, child_numbers }) => ({
  child_full_users,
  child_numbers,
}))(ResellerChildEditUser);
