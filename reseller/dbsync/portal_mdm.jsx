import React, { useState, useEffect, Fragment } from 'react';
import { connect } from 'umi';
import { zbrt_system_monitor } from '@/pages/brt-portal/services/zbrt';
import PortalStakeholders from './PortalStakeholders';

const DSSyncPortal = (props) => {
  const [syncInfo, setSyncInfo] = useState(false);

  const { kz_account } = props;

  useEffect(() => {
    if (kz_account.data?.is_reseller) {
      getFreshCyncInfo();
    }
  }, [kz_account]);

  function getFreshCyncInfo() {
    setSyncInfo(false);
    zbrt_system_monitor({
      account_id: kz_account.data.id,
      doc_id: 'brt_dbs_sync_info',
      method: 'GET',
    })
      .then((resp) => {
        console.log('zbrt_system_monitor resp: ', resp);
        setSyncInfo(resp.data);
      })
      .catch(() => console.log('Oops errors!'));
  }

  return syncInfo ? (
    <Fragment>
      <PortalStakeholders syncInfo={syncInfo} />
    </Fragment>
  ) : null;
};

export default connect(({ kz_account }) => ({
  kz_account,
}))(DSSyncPortal);
