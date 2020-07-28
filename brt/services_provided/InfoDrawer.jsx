import React, { useState, useEffect, Fragment } from 'react';
import ReactJson from 'react-json-view';
import * as _ from 'lodash';
import { useMediaQuery } from 'react-responsive';
import numeral from 'numeral';
import { useIntl, connect } from 'umi';
import { Drawer, Collapse, Card, Table } from 'antd';
import { SyncOutlined } from '@ant-design/icons';
import { zbrts } from '@/pages/brt-portal/services/zbrt';
import { reactJsonProps } from 'onnet-portal/core/utils/props';
import { cardProps } from 'onnet-portal/core/utils/props';
import styles from 'onnet-portal/core/style.less';
import { branchEndObjects } from '@/pages/onnet-portal/core/utils/subroutine';
import ServicesPackCollapse from './ServicesPackCollapse';
import StorageServicesCollapse from './StorageServicesCollapse';

const { Panel } = Collapse;

const InfoDrawer = (props) => {

  const {
    settings,
    kz_account,
    child_account,
    brt_child_account,
    selectedLedgerInfo,
    onInfoDrawerClose,
    isInfoDrawerVisible,
  } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  return (
    <Drawer
      title={
        <b style={{ color: settings.primaryColor }}>
          {selectedLedgerInfo?.metadata?.rate_jobj?.name}
        </b>
      }
      width={isSmallDevice ? '100%' : '70%'}
      placement="right"
      onClose={onInfoDrawerClose}
      visible={isInfoDrawerVisible}
    >
       <Card hoverable className={styles.card} {...cardProps} key="manualledgerdetails">
              <Card.Meta
                description={
		<ReactJson src={selectedLedgerInfo?.audit} {...reactJsonProps} />
                }
              />
            </Card>
    </Drawer>
  );
};

export default connect(({ settings, kz_account, child_account, brt_child_account }) => ({
  settings,
  kz_account,
  child_account,
  brt_child_account,
}))(InfoDrawer);
