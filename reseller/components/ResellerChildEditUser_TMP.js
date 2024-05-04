import { Collapse } from 'antd';
import { connect, useIntl } from 'umi';
import ResellerUploadUserMCHD from './ResellerUploadUserMCHD';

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
        header={formatMessage({ id: 'core.Change_password2', defaultMessage: 'Change password2' })}
        key="2"
      >
        <RsUpdateUserPassword owner_id={selectedUser} />
      </Panel>
      <Panel
        header={formatMessage({ id: 'core.Upload_mchd', defaultMessage: 'Upload MCHD' })}
        key="upload_mchd"
      >
        <ResellerUploadUserMCHD owner_id={selectedUser} />
      </Panel>
    </Collapse>
  );
};

export default connect(({ child_full_users, child_numbers }) => ({
  child_full_users,
  child_numbers,
}))(ResellerChildEditUser);
