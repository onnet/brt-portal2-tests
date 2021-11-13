import React, { useState, useEffect, Fragment } from 'react';
import { connect } from 'umi';
import { Card } from 'antd';
//import ContainerDrawer from '@/pages/brt-portal/brt/components/ContainerDrawer';
import ContainerDrawer from './LostContainerDrawer';
import { zbrt_system_monitor } from '@/pages/brt-portal/services/zbrt';

const DSSyncPortal = (props) => {
  const [syncInfo, setSyncInfo] = useState(false);
  const [selectedContainerId, setSelectedContainerId] = useState(false);
  const [isCntDrawerVisible, setIsCntDrawerVisible] = useState(false);

  const { kz_account } = props;

  const gridStyle = {
    width: '25%',
    textAlign: 'center',
  };

  useEffect(() => {
    if (kz_account.data?.is_reseller) {
      getFreshCyncInfo();
    }
  }, [kz_account]);

  function getFreshCyncInfo() {
    setSyncInfo(false);
    zbrt_system_monitor({
      account_id: kz_account.data.id,
      doc_id: 'brt_cnts_sync_info',
      method: 'GET',
    })
      .then((resp) => {
        console.log('zbrt_system_monitor resp: ', resp);
        setSyncInfo(resp.data);
      })
      .catch(() => console.log('Oops errors!'));
  }

  const onDrawerClose = () => {
    setIsCntDrawerVisible(false);
    setSelectedContainerId(false);
  };

  return syncInfo ? (
    <Fragment>
      <Card title={`Uniq in TOS (${syncInfo?.uniq_in_tos_amount}):`}>
        {syncInfo?.uniq_in_tos.map((cnt) => (
          <Card.Grid style={gridStyle} key={cnt}>
            {cnt}
          </Card.Grid>
        ))}
      </Card>
      <Card title={`Uniq in Portal (${syncInfo?.uniq_in_portal_amount}):`}>
        {syncInfo?.uniq_in_portal.map((cnt) => (
          <Card.Grid
            style={gridStyle}
            onClick={() => {
              console.log('onClick cnt: ', cnt);
              setSelectedContainerId(cnt);
              setIsCntDrawerVisible(true);
            }}
            key={cnt}
          >
            {cnt}
          </Card.Grid>
        ))}
      </Card>
      <ContainerDrawer
        selectedContainerId={selectedContainerId}
        onDrawerClose={onDrawerClose}
        isCntDrawerVisible={isCntDrawerVisible}
      />
    </Fragment>
  ) : null;
};

export default connect(({ kz_account }) => ({
  kz_account,
}))(DSSyncPortal);
