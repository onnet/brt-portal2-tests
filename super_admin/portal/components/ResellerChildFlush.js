import { UserDeleteOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import { useDispatch, useSelector } from 'react-redux';

const ResellerChildFlush = (props) => {
  const child_account = useSelector((state) => state.child_account);
  const dispatch = useDispatch();

  const clearRsChild = () => {
    dispatch({
      type: 'child_account/flush',
    });
    dispatch({
      type: 'child_brief_users/flush',
    });
    dispatch({
      type: 'child_numbers/flush',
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

export default reseller-child-flush;
