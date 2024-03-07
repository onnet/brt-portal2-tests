import { Collapse } from 'antd';
import { connect } from 'dva';
import * as _ from 'lodash';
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
      /*{' '}
      {_.get(account_numbers, 'data.numbers', []).length > 0 ||
      _.get(brief_devices, 'data', []).length > 0 ? (
        <Panel
          header={formatMessage({ id: 'core.Telephony', defaultMessage: 'Telephony' })}
          key="1"
        >
          <Collapse accordion>
            <Panel header={formatMessage({ id: 'core.CID', defaultMessage: 'CID' })} key="21">
              <UserCID owner_id={selectedUser} />
            </Panel>
            <Panel
              header={formatMessage({ id: 'core.Diversion', defaultMessage: 'Diversion' })}
              key="22"
            >
              <UserDiversion owner_id={selectedUser} />
            </Panel>
            <Panel header={formatMessage({ id: 'core.Media', defaultMessage: 'Media' })} key="23">
              <UserMedia owner_id={selectedUser} />
            </Panel>
            <Panel
              header={formatMessage({ id: 'core.Devices', defaultMessage: 'Devices' })}
              key="24"
            >
              <UserDevices owner_id={selectedUser} />
            </Panel>
            <Panel
              header={formatMessage({ id: 'core.Restrictions', defaultMessage: 'Restrictions' })}
              key="25"
            >
              <UserRestrictions owner_id={selectedUser} />
            </Panel>
          </Collapse>
        </Panel>
      ) : null}
      */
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
