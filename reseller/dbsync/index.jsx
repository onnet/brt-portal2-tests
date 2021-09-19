import React, { useState, useEffect, Fragment } from 'react';
import ReactJson from 'react-json-view';
import * as _ from 'lodash';
import { useMediaQuery } from 'react-responsive';
import numeral from 'numeral';
import { useIntl, connect } from 'umi';
import { Card, Button, Tabs } from 'antd';
import { SyncOutlined, UndoOutlined, SaveOutlined } from '@ant-design/icons';
import Masonry from 'react-masonry-css';
import { masonryBreakpointCols } from '@/pages/onnet-portal/core/utils/props';
import { zbrt_system_monitor } from '@/pages/brt-portal/services/zbrt';
import { reactJsonProps } from 'onnet-portal/core/utils/props';
import { cardProps } from 'onnet-portal/core/utils/props';
import styles from 'onnet-portal/core/style.less';
import { branchEndObjects } from '@/pages/onnet-portal/core/utils/subroutine';
import PortalStakeholders from './PortalStakeholders';
import TOS_Stakeholders from './TOS_Stakeholders';

const DSSync = (props) => {
  const [syncInfo, setSyncInfo] = useState(false);
  const [updatedSyncInfo, setUpdatedSyncInfo] = useState(false);

  const { settings, kz_account, child_account, brt_child_account } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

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
    <Masonry
      breakpointCols={masonryBreakpointCols}
      className="my-masonry-grid"
      columnClassName="my-masonry-grid_column"
    >
      <PortalStakeholders syncInfo={syncInfo} />
      <TOS_Stakeholders syncInfo={syncInfo} />
      <ReactJson src={syncInfo} />
    </Masonry>
  ) : null;
};

export default connect(({ settings, kz_account, child_account, brt_child_account }) => ({
  settings,
  kz_account,
  child_account,
  brt_child_account,
}))(DSSync);
