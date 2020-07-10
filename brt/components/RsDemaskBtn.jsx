import React from 'react';
import { history, connect } from 'umi';
import { Button } from 'antd';

const RsDemaskBtn = (props) => {
  const { dispatch } = props;

  return (
    <Button
      type="primary"
      onClick={() => {
        console.log('dispatchDemask onClick');
        dispatch({ type: 'mask_history/demask' });
        console.log('dispatch brt_user/flush onClick');
        dispatch({ type: 'brt_user/flush', timeout: 1000 });
        history.push('/int/brt/general_info');
      }}
    >
      Demask
    </Button>
  );
};

export default connect()(RsDemaskBtn);
