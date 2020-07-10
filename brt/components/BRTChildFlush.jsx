import React from 'react';
import { connect } from 'dva';
import { UserDeleteOutlined } from '@ant-design/icons';
import { Button } from 'antd';

const BRTChildFlush = (props) => {
  const { dispatch, brt_child_account } = props;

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
  };

  if (!brt_child_account.data) {
    return null;
  }

  return (
    <Button key="ResellerChildFlushKey" type="link" onClick={clearRsChild}>
      <UserDeleteOutlined />
    </Button>
  );
};

export default connect(({ brt_child_account }) => ({ brt_child_account }))(BRTChildFlush);
