import React, { useState, useEffect } from 'react';
import ReactJson from 'react-json-view';
import * as _ from 'lodash';
import { useMediaQuery } from 'react-responsive';
import { useIntl, connect } from 'umi';
import { Drawer } from 'antd';
import { zbrts } from '@/pages/brt-portal/services/zbrt';
import { reactJsonProps } from 'onnet-portal/core/utils/props';

const ContainerActionDrawer = (props) => {
  const [actionData, setActionData] = useState({});

  const {
    settings,
    kz_account,
    child_account,
    brt_child_account,
    selectedAction,
    onActionDrawerClose,
    isActionDrawerVisible,
  } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  useEffect(() => {
    if (kz_account.data) {
      if (child_account.data && selectedAction.event_doc_id) setActionState();
    }
  }, [kz_account, brt_child_account, child_account, selectedAction]);

  function setActionState() {
    setActionData({});
    zbrts({
      account_id: child_account.data.id,
      doc_id: selectedAction.event_doc_id,
      method: 'GET',
    })
      .then((resp) => {
        console.log('zbrts resp: ', resp);
        setActionData(resp.data);
      })
      .catch(() => console.log('Oops errors!'));
  }

  return (
    <Drawer
      title={
        selectedAction ? (
          <>
            <b style={{ color: settings.primaryColor }}>
              {`${_.get(actionData, 'container.cnt_name')}: `}
              {formatMessage({
                id: `brt.${selectedAction.event_name}`,
                defaultMessage: selectedAction.event_name,
              })}
            </b>
          </>
        ) : null
      }
      width={isSmallDevice ? '100%' : '50%'}
      placement="right"
      onClose={onActionDrawerClose}
      visible={isActionDrawerVisible}
    >
      <ReactJson src={actionData} {...reactJsonProps} />
    </Drawer>
  );
};

export default connect(({ settings, kz_account, child_account, brt_child_account }) => ({
  settings,
  kz_account,
  child_account,
  brt_child_account,
}))(ContainerActionDrawer);
