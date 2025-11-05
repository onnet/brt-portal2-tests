import { UserDeleteOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import { connect } from 'dva';

const BRTChildFlush = (props) => {
  const { dispatch, child_account } = props;

  const clearRsChild = () => {
    dispatch({
      type: 'brt_child_account/flush',
    });
    dispatch({
      type: 'child_account/flush',
    });
    dispatch({
      type: 'child_brief_users/flush',
    });
    dispatch({
      type: 'brt_unread_messages/debouncedRefresh',
      payload: {},
    });
  };

  if (!child_account.data) {
    return null;
  }

  return (
    <Button key="reseller-child-flushKey" type="link" onClick={clearRsChild}>
      <UserDeleteOutlined />
    </Button>
  );
};

export default connect(({ child_account }) => ({ child_account }))(BRTChildFlush);
