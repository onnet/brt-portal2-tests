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
    onActionDrawerClose,
    isActionDrawerVisible,
  } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  useEffect(() => {
    if (kz_account.data) {
      if (child_account.data) setActionState();
    }
  }, [kz_account, brt_child_account, child_account]);

  function setActionState() {
    setActionData({});
    zbrts({
      account_id: child_account.data.id,
      doc_id: "zbrt_rates",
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
            <b style={{ color: settings.primaryColor }}>
              {formatMessage({
                id: 'core.Rates',
                defaultMessage: 'Rates',
              })}
            </b>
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
