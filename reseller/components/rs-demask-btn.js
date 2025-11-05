import { Button } from 'antd';
import { useDispatch } from 'react-redux';
import { history } from 'umi';

const RsDemaskBtn = () => {
  const dispatch = useDispatch();
  return (
    <Button
      type="primary"
      onClick={() => {
        console.log('dispatchDemask onClick');
        dispatch({ type: 'mask_history/demask' });
        history.push('/int/accounts/account');
      }}
    >
      Demask
    </Button>
  );
};

export default RsDemaskBtn;
