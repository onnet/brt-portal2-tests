import React from 'react';
import ReactJson from 'react-json-view';
import { useMediaQuery } from 'react-responsive';
import { connect } from 'umi';
import { Drawer, Card } from 'antd';
import { reactJsonProps } from 'onnet-portal/core/utils/props';
import { cardProps } from 'onnet-portal/core/utils/props';
import styles from 'onnet-portal/core/style.less';

const InfoDrawer = (props) => {
  const {
    settings,
    selectedLedgerInfo,
    onInfoDrawerClose,
    isInfoDrawerVisible,
  } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });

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
          description={<ReactJson src={selectedLedgerInfo?.audit} {...reactJsonProps} />}
        />
      </Card>
    </Drawer>
  );
};

export default connect(({ settings }) => ({
  settings,
}))(InfoDrawer);
