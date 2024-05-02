import { Collapse } from 'antd';
import { connect } from 'dva';
import ReactJson from 'react-json-view';
import { useIntl } from 'umi';
import { reactJsonProps } from '../../utils/props';
import UploadUserMCHD from './UploadUserMCHD';
import UserPassword from './UserPassword';

const { Panel } = Collapse;

const EditUser = (props) => {
  const { selectedUser, full_users, kz_account, account_numbers, brief_devices } = props;
  const { formatMessage } = useIntl();

  if (!selectedUser) return null;
  if (!full_users[selectedUser]) return null;

  return (
    <Collapse accordion defaultActiveKey="1">
      <Panel
        header={formatMessage({ id: 'core.Change_password', defaultMessage: 'Change password' })}
        key="2"
      >
        <UserPassword owner_id={selectedUser} />
      </Panel>
      {!kz_account.data?.is_reseller ? (
        <Panel
          header={formatMessage({ id: 'core.Upload_mchd', defaultMessage: 'Upload MCHD' })}
          key="upload_mchd"
        >
          <UploadUserMCHD owner_id={selectedUser} />
        </Panel>
      ) : null}
      {kz_account.data?.is_reseller ? (
        <Panel header={formatMessage({ id: 'core.Details', defaultMessage: 'Details' })} key="4">
          <ReactJson src={full_users[selectedUser].data} {...reactJsonProps} />
        </Panel>
      ) : null}
    </Collapse>
  );
};

export default connect(({ kz_full_users, kz_account }) => ({
  full_users: kz_full_users,
  kz_account,
}))(EditUser);
