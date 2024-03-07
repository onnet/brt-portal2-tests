import { Collapse } from 'antd';
import { connect } from 'dva';
import ReactJson from 'react-json-view';
import { useIntl } from 'umi';
import { reactJsonProps } from '../../utils/props';
//import UserCID from './UserCID';
//import UserDevices from './UserDevices';
//import UserDiversion from './UserDiversion';
//import UserMedia from './UserMedia';
import UserPassword from './UserPassword';
//import UserRestrictions from './UserRestrictions';

const { Panel } = Collapse;

const EditUser = (props) => {
  const { selectedUser, full_users, account_numbers, brief_devices } = props;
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
      <Panel header={formatMessage({ id: 'core.Details', defaultMessage: 'Details' })} key="3">
        <ReactJson src={full_users[selectedUser].data} {...reactJsonProps} />
      </Panel>
    </Collapse>
  );
};

//export default connect(({ kz_full_users, kz_account_numbers, kz_brief_devices }) => ({
export default connect(({ kz_full_users }) => ({
  full_users: kz_full_users,
  //account_numbers: kz_account_numbers,
  //brief_devices: kz_brief_devices,
}))(EditUser);
