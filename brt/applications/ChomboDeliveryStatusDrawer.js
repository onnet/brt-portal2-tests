import { cardProps } from '@/pages/brt-portal/utils/props';
import { InfoCircleOutlined } from '@ant-design/icons';
import {
  App,
  Button,
  Card,
  Divider,
  Drawer,
  Flex,
  Form,
  Input,
  List,
  Select,
  Space,
  Typography,
  message,
} from 'antd';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { useEffect, useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';
import { chomboApiApplication, zbrtLastMileDeliveryApplication } from '../../services/zbrt';
import styles from '../style.less';
import ChomboDeliveryStatusCard from './ChomboDeliveryStatusCard';

const ChomboDeliveryStatusDrawer = (props) => {
  const {
    settings,
    selectedApplicationContainer,
    child_account,
    onDrawerDeliveryContainerClose,
    isCntDrawerDeliveryContainerVisible,
  } = props;
  const { formatMessage } = useIntl();
  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const [drawerLoading, setDrawerLoading] = useState(false);

  return (
    <App>
      <Drawer
        title={
          <>
            <b style={{ color: settings.primaryColor }}>
              {`${formatMessage({
                id: 'core.Container',
                defaultMessage: 'Container',
              })} ${selectedApplicationContainer?.name} (${selectedApplicationContainer?.id})`}
            </b>
          </>
        }
        extra={
          child_account?.data === undefined ? (
            <InfoCircleOutlined
              style={{ color: settings.primaryColor, marginLeft: '1em' }}
              onClick={() => {
                sentRequestGetFromChombo();
              }}
            />
          ) : null
        }
        width={isSmallDevice ? '75%' : '50%'}
        placement="right"
        onClose={onDrawerDeliveryContainerClose}
        open={isCntDrawerDeliveryContainerVisible}
        loading={drawerLoading}
      >
        <ChomboDeliveryStatusCard
          {...props}
          drawerLoading={drawerLoading}
          setDrawerLoading={setDrawerLoading}
        />
      </Drawer>
    </App>
  );
};

export default connect(({ settings, kz_account, child_account }) => ({
  settings,
  kz_account,
  child_account,
}))(ChomboDeliveryStatusDrawer);
