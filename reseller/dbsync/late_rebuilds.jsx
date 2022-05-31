import React, { useState, useEffect, Fragment } from 'react';
import { connect } from 'umi';
import { zbrtLateDailyFeeRebilds } from '@/pages/brt-portal/services/zbrt';

const DSSyncTOS = (props) => {
  const [syncInfo, setSyncInfo] = useState(false);

  const { kz_account } = props;

  useEffect(() => {
    if (kz_account.data?.is_reseller) {
      getFreshCyncInfo();
    }
  }, [kz_account]);

  function getFreshCyncInfo() {
    setSyncInfo(false);
    zbrtLateDailyFeeRebilds({
      account_id: kz_account.data.id,
      method: 'GET',
    })
      .then((resp) => {
        console.log('zbrtLateDailyFeeRebilds resp: ', resp);
        setSyncInfo(resp.data);
      })
      .catch(() => console.log('Oops errors!'));
  }

  return syncInfo ? <Fragment>Look into console</Fragment> : null;
};

export default connect(({ kz_account }) => ({
  kz_account,
}))(DSSyncTOS);
