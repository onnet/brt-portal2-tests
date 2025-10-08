import { zbrtContainersFiltered } from '@/pages/brt-portal/services/zbrt';
import { cardProps, reactJsonProps } from '@/pages/brt-portal/utils/props';
import { dateToGregorian, gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import { CloseOutlined, DeleteOutlined, EditOutlined, SaveOutlined, } from '@ant-design/icons';
import ReactJson from 'react-json-view';
import {
  Button,
  Card,
  Checkbox,
  DatePicker,
  Drawer,
  Flex,
  Form,
  Input,
  message,
  Popconfirm,
  Select,
  Space,
  Spin,
  Table,
  Tooltip,
  Typography,
} from 'antd';
import dayjs from 'dayjs';
import { Fragment, useEffect, useState } from 'react';
import Moment from 'react-moment';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';
import { ztsApplicationLog } from '../../services/zts';
import styles from '../style.less';

const CWLogDrawer = ({
  requestData,
  requestDataCount,
  isCWLogDrawerVisible,
  onisCWLogDrawerVisible,
  kz_account,
  child_account,
  settings,
}) => {
  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const [selectedApplication, setSelectedApplication] = useState(false);
  const [selectedApplicationCount, setSelectedApplicationCount] = useState(0);
  const [cwDrawerLogLoading, setCwDrawerLogLoading] = useState(false);

  const { formatMessage } = useIntl();

  useEffect(() => {
    console.log('useEffect selectedApplication: ', selectedApplication, selectedApplicationCount)
    if(selectedApplication?.declaration)
      setLotsStateApplication(selectedApplication?.declaration);
  }, [setSelectedApplication, selectedApplicationCount])

  useEffect(() => {
    console.log('useEffext selectedApplication: ', requestData);
    if (
      requestData?.account_id !== undefined &&
      requestData?.id !== undefined
    ) {
      setCwDrawerLogLoading(true);
      ztsApplicationLog({
        account_id: requestData.account_id,
        method: 'GET',
        application_id: requestData.id,
      })
        .then((resp) => {
          console.log('ztsCustomsWarehouseApplication resp: ', resp);
          if(resp.data.length > 0) {
            setSelectedApplication(resp.data[0]);
          } else {
            setSelectedApplication(resp.data);
          }
            setSelectedApplicationCount(selectedApplicationCount + 1);
            setCwDrawerLogLoading(false);
        })
        .catch((e) => console.log('Oops ztsCustomsWarehouseApplication errors!', e));
    } 
  }, [requestData, requestDataCount]);
 
  return (
    <Fragment>
      <Drawer
        title={
          <b style={{ color: settings.primaryColor }}>
            {selectedApplication?.id
              ? selectedApplication?.id
              : formatMessage({
                  id: 'core.Details',
                  defaultMessage: 'Details',
                })}
          </b>
        }
        width={isSmallDevice ? '100%' : '50%'}
        placement="right"
        onClose={onisCWLogDrawerVisible}
        open={isCWLogDrawerVisible}
        loading={cwDrawerLogLoading}
      >
        {selectedApplication?.id ?
          <ReactJson src={selectedApplication} {...reactJsonProps} />
          : <></>
        }
      </Drawer>
    </Fragment>
  );
};

export default connect(({ kz_account, child_account, settings }) => ({
  kz_account,
  child_account,
  settings,
}))(CWLogDrawer);
