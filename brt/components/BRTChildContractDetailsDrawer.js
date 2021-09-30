import React, { useState, useEffect, Fragment } from 'react';
import ReactJson from 'react-json-view';
import * as _ from 'lodash';
import { useMediaQuery } from 'react-responsive';
import numeral from 'numeral';
import { useIntl, connect } from 'umi';
import { Button, Drawer, Collapse, Card, Table, Switch, Popconfirm, Tooltip, message } from 'antd';
import { SyncOutlined, RedoOutlined } from '@ant-design/icons';
import { reactJsonProps } from 'onnet-portal/core/utils/props';
import { cardProps } from 'onnet-portal/core/utils/props';
import styles from 'onnet-portal/core/style.less';
import { branchEndObjects } from '@/pages/onnet-portal/core/utils/subroutine';

const { Panel } = Collapse;

const BRTChildContractDetailsDrawer = (props) => {
  const [isLoading, setIsLoading] = useState(false);

  const {
    settings,
    kz_account,
    child_account,
    brt_child_account,
    authority,
    selectedContract,
    onBRTChildContractDetailsDrawerClose,
    isBRTChildContractDetailsDrawerVisible,
  } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  const gridStyle = {
    width: '50%',
    textAlign: 'center',
  };

  return (
    <Drawer
      title={
        <b style={{ color: settings.primaryColor }}>
          {selectedContract?.contact?.name} ({selectedContract?.contact?.email})
        </b>
      }
      width={isSmallDevice ? '100%' : '70%'}
      placement="right"
      onClose={onBRTChildContractDetailsDrawerClose}
      visible={isBRTChildContractDetailsDrawerVisible}
    >
      <Card hoverable className={styles.card} {...cardProps} key="zbrtjsonvars">
        <Card.Meta description={<ReactJson src={selectedContract} {...reactJsonProps} />} />
      </Card>
    </Drawer>
  );
};

export default connect(({ settings, kz_account, child_account, brt_child_account, authority }) => ({
  settings,
  kz_account,
  child_account,
  brt_child_account,
  authority,
}))(BRTChildContractDetailsDrawer);
