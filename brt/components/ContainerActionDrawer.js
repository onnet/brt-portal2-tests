import { zbrts } from '@/pages/brt-portal/services/zbrt';
import { reactJsonProps } from '@/pages/onnet-portal/core/utils/props';
import { Drawer } from 'antd';
import * as _ from 'lodash';
import { useEffect, useState } from 'react';
import ReactJson from 'react-json-view';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';

const ContainerActionDrawer = (props) => {
  const [actionData, setActionData] = useState({});

  const {
    settings,
    kz_account,
    child_account,
    brt_child_account,
    eventName,
    selectedAction,
    onActionDrawerClose,
    isActionDrawerVisible,
  } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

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

  useEffect(() => {
    if (kz_account.data) {
      if (child_account.data && selectedAction.event_doc_id) setActionState();
    }
  }, [kz_account, brt_child_account, child_account, selectedAction]);

  return (
    <Drawer
      title={
        selectedAction ? (
          <>
            <b style={{ color: settings.primaryColor }}>
              {`${_.get(actionData, 'container.cnt_name')}: `}
              {formatMessage({
                id: `brt.${eventName}`,
                defaultMessage: eventName,
              })}
            </b>
          </>
        ) : null
      }
      width={isSmallDevice ? '100%' : '50%'}
      placement="right"
      onClose={onActionDrawerClose}
      open={isActionDrawerVisible}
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
