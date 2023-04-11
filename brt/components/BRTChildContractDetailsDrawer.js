import styles from '@/pages/onnet-portal/core/style.less';
import { cardProps, reactJsonProps } from '@/pages/onnet-portal/core/utils/props';
import { Card, Drawer } from 'antd';
import ReactJson from 'react-json-view';
import { useMediaQuery } from 'react-responsive';
import { connect } from 'umi';

const BRTChildContractDetailsDrawer = (props) => {
  const {
    settings,
    selectedContract,
    onBRTChildContractDetailsDrawerClose,
    isBRTChildContractDetailsDrawerVisible,
  } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });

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
      open={isBRTChildContractDetailsDrawerVisible}
    >
      <Card hoverable className={styles.card} {...cardProps} key="zbrtjsonvars">
        <Card.Meta description={<ReactJson src={selectedContract} {...reactJsonProps} />} />
      </Card>
    </Drawer>
  );
};

export default connect(({ settings }) => ({
  settings,
}))(BRTChildContractDetailsDrawer);
