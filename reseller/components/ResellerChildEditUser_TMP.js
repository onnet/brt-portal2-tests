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

  const collapseItem1 = {
    key: '1',
    label: formatMessage({
      id: 'core.Change_password2',
      defaultMessage: 'Change password2',
    }),
    children: (
      <RsUpdateUserPassword owner_id={selectedUser} />
    ),
  };

  const collapseItem2 = {
    key: 'upload_mchd',
    label: formatMessage({
      id: 'core.Upload_mchd',
      defaultMessage: 'Upload MCHD',
    }),
    children: (
      <ResellerUploadUserMCHD owner_id={selectedUser} />
    ),
  };

  const collapseItems = [collapseItem1, collapseItem2];

  return (
    <Collapse accordion defaultActiveKey="1" items={collapseItems} />
  );
};

export default connect(({ child_full_users, child_numbers }) => ({
  child_full_users,
  child_numbers,
}))(ResellerChildEditUser);
