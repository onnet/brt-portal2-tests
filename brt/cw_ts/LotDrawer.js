import {
  CloudDownloadOutlined,
  DeleteOutlined,
  IssuesCloseOutlined,
  PlusCircleOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import {
  Button,
  Card,
  Col,
  Collapse,
  DatePicker,
  Drawer,
  Flex,
  Input,
  Popconfirm,
  Popover,
  Row,
  Select,
  Space,
  Switch,
  Table,
  Timeline,
  Tooltip,
  message,
} from 'antd';
import dayjs from 'dayjs';
import * as _ from 'lodash';
import { Fragment, useEffect, useState } from 'react';
import ReactJson from 'react-json-view';
import Moment from 'react-moment';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';

import { ztsLot } from '../../services/zts';

import styles from '@/pages/brt-portal/style.less';
import { cardProps, reactJsonProps } from '@/pages/brt-portal/utils/props';
import { dateToGregorian, gregorianToDate } from '@/pages/brt-portal/utils/subroutine';

const { Panel } = Collapse;
const dateFormat = 'YYYY-MM-DD';

const LotDrawer = (props) => {
  const [isActionDrawerVisible, setIsActionDrawerVisible] = useState(false);
  const [isRatesDrawerEditLotServices, setIsRatesDrawerEditLotServices] =
    useState(false);
  const [expDataSourceLoading, setExpDataSourceLoading] = useState(false);
  const [servicesLoading, setServicesLoading] = useState(false);
  const [selectedAction, setSelectedAction] = useState(false);
  const [selectedLot, setSelectedLot] = useState(false);
  const [predictionDate, setPredictionDate] = useState(dayjs().startOf('day'));
  const [openManualServicesSwitch, setOpenManualServicesSwitch] = useState(false);
  const [disabled, setDisabled] = useState(true);
  const [adjustmentsHistory, setAdjustmentsHistory] = useState();

  const {
    settings,
    kz_account,
    child_account,
    maybe_account_id,
    brt_child_account,
    authority,
    selectedLotId,
    onDrawerClose,
    isCntDrawerVisible,
  } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  useEffect(() => {
    console.log('Inside useEffect selectedLot', selectedLot);
    console.log('Inside useEffect selectedLotId', selectedLotId);
    if (kz_account.data && selectedLotId) {
      console.log('Inside useEffect 2');
      setLotState();
    }
  }, [kz_account, brt_child_account, child_account, selectedLotId]);

  function setLotState() {
    console.log('Inside setLotState selectedLotId:', selectedLotId);
    setAdjustmentsHistory();
    ztsLot({
      account_id: child_account.data?.id ? child_account.data?.id : maybe_account_id,
      lot_id: selectedLotId,
      method: 'GET',
    })
      .then((cnt_resp) => {
        console.log('setLotState zbrtLot resp: ', cnt_resp);
        setSelectedLot(cnt_resp.data);
      })
      .catch(() => {
        console.log('Oops errors!');
        setSelectedLot(false);
      });
  }

  function btn_sync_container_with_tos() {
    console.log('btn_sync_container_with_tos selectedLotId: ', selectedLotId);
    zbrtSyncLotWithTOS({
      method: 'PUT',
      account_id: child_account.data?.id ? child_account.data?.id : maybe_account_id,
      cnt_id: selectedLotId,
      data: {
        cnt_id: selectedLotId,
      },
    })
      .then((res) => {
        console.log('zbrtSyncLotWithTOS res: ', res);
        if (!(res.status === 'success')) message.error('Something went wrong!');
        setLotState();
      })
      .catch(() => {
        console.log('Oops zbrtSyncLotWithTOS errors!');
        message.error('Something went wrong!');
      });
  }

  const onActionDrawerClose = () => {
    setIsActionDrawerVisible(false);
    setSelectedAction(false);
  };

  const item8 = authority?.currentAuthority?.includes('show_tech_details')
    ? {
        key: 'tem8',
        label: formatMessage({
          id: 'core.Details',
          defaultMessage: 'Details',
        }),
        children: (
          <Card hoverable className={styles.card} {...cardProps} key="cntservices">
            <Card.Meta description={<ReactJson src={selectedLot} {...reactJsonProps} />} />
          </Card>
        ),
      }
    : null;

  const collapse_items = [item8].filter(
    (element) => element,
  );

  return (
    <>
      <Drawer
        title={
          selectedLot ? (
            <>
              <b style={{ color: settings.primaryColor }}>
                {`${formatMessage({ id: 'zts.Lot', defaultMessage: 'Lot' })}: `}
                {`${selectedLot?.LotID}`}
              </b>
            </>
          ) : (
            <span>null</span>
          )
        }
        width={isSmallDevice ? '100%' : '50%'}
        placement="right"
        onClose={() => {
          setAdjustmentsHistory();
          onDrawerClose();
        }}
        open={isCntDrawerVisible}
      >
        <Collapse defaultActiveKey={['1']} items={collapse_items} accordion />
      </Drawer>
    </>
  );
};

export default connect(({ settings, kz_account, child_account, brt_child_account, authority }) => ({
  settings,
  kz_account,
  child_account,
  brt_child_account,
  authority,
}))(LotDrawer);
