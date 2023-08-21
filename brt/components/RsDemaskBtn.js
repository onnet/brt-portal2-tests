import { Button } from 'antd';
import { connect, history } from 'umi';

const RsDemaskBtn = (props) => {
  const { dispatch, mask_history } = props;

  return (
    <Button
      type="primary"
      onClick={() => {
        console.log('dispatchDemask onClick');
        dispatch({ type: 'mask_history/demask' });
        console.log('dispatch brt_user/flush onClick');
        dispatch({ type: 'brt_user/flush', timeout: 1000 });
        if (mask_history?.levelup_superduper_admin) {
          history.push('/int/super_portal/accounts');
        } else {
          history.push('/int/brt/general_info');
        }
      }}
    >
      Demask
    </Button>
  );
};

export default connect(({ mask_history }) => ({ mask_history }))(RsDemaskBtn);
