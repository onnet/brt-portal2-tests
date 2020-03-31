import React, { useState, useEffect } from 'react';
import { connect } from 'dva';
import ReactJson from 'react-json-view';
import * as _ from 'lodash';
import Moment from 'react-moment';
import { useMediaQuery } from 'react-responsive';
import { formatMessage } from 'umi-plugin-react/locale';
import { Drawer, Timeline } from 'antd';
import { DeleteOutlined } from '@ant-design/icons';
import { gregorianToDate } from '@/pages/onnet-portal/core/utils/subroutine';
import { zbrts } from '@/pages/brt-portal/services/zbrt';
import styles from '@/pages/onnet-portal/core/style.less';
import { reactJsonProps } from '@/pages/onnet-portal/core/utils/props';

const ContainerActionDrawer = props => {
  const [actionData, setActionData] = useState({});
  const [dataSourceLoading, setDataSourceLoading] = useState(false);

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

  useEffect(() => {
    if (kz_account.data) {
      if (child_account.data && selectedAction.event_doc_id) setActionState();
    }
  }, [kz_account, brt_child_account, child_account, selectedAction]);

  function setActionState() {
    setDataSourceLoading(true);
    setActionData({});
    zbrts({
      account_id: child_account.data.id,
      doc_id: selectedAction.event_doc_id,
      method: 'GET',
    })
      .then(resp => {
        console.log('zbrts resp: ', resp);
        setActionData(resp.data);
        setDataSourceLoading(false);
      })
      .catch(() => console.log('Oops errors!'));
  }

  return (
    <Drawer
      title={
        selectedAction ? (
          <>
            <b style={{ color: settings.primaryColor }}>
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
