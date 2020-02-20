import React from 'react';
import { connect } from 'dva';
import { Button, Icon } from 'antd';

const BRTChildFlush = props => {
  const { dispatch, brt_child_account } = props;

  const clearRsChild = () => {
    dispatch({
      type: 'brt_child_account/flush',
    });
    dispatch({
      type: 'rs_child_account/flush',
    });
    dispatch({
      type: 'rs_child_users/flush',
    });
  };

  if (!brt_child_account.data) {
    return null;
  }

  return (
    <Button key="ResellerChildFlushKey" type="link" onClick={clearRsChild}>
      <Icon type="user-delete" />
    </Button>
  );
};

export default connect(({ brt_child_account }) => ({ brt_child_account }))(BRTChildFlush);
