import {
  CloudDownloadOutlined,
  DeleteOutlined,
  PlusCircleOutlined,
  SaveOutlined,
} from '@ant-design/icons';
import {
  Button,
  Card,
  Col,
  Collapse,
  DatePicker,
  Drawer,
  message,
  Popconfirm,
  Row,
  Switch,
  Table,
  Timeline,
  Image,
} from 'antd';
import dayjs from 'dayjs';
import * as _ from 'lodash';
import { Fragment, useEffect, useState } from 'react';
import Moment from 'react-moment';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';

import {
  zbrtsIssImg,
} from '@/pages/brt-portal/services/zbrt';
import styles from '@/pages/onnet-portal/core/style.less';
import { cardProps } from '@/pages/onnet-portal/core/utils/props';
import { dateToGregorian, gregorianToDate } from '@/pages/onnet-portal/core/utils/subroutine';
import ContainerActionDrawer from './ContainerActionDrawer';
import ContainerServicesCostPredictions from './ContainerServicesCostPredictions';
import ManualPartiAmountSelector from './ManualPartiAmountSelector';
import MaybeContTrainSelector from './MaybeContTrainSelector';
import MaybeDangerousSelector from './MaybeDangerousSelector';
import MaybeGondolaSelector from './MaybeGondolaSelector';
import RatesDrawerEditContainerServices from './RatesDrawerEditContainerServices';

const { Panel } = Collapse;
const dateFormat = 'YYYY-MM-DD';

const ContainerImage = (props) => {
  const [expDataSourceLoading, setExpDataSourceLoading] = useState(false);
  const [servicesLoading, setServicesLoading] = useState(false);
  const [selectedAction, setSelectedAction] = useState(false);
  const [selectedContainer, setSelectedContainer] = useState(false);
  const [scaleStep, setScaleStep] = useState(0.5);

  const {
    settings,
    kz_account,
    child_account,
    maybe_account_id,
    brt_child_account,
    authority,
    selectedImage,
    isImageVisible,
    setIsImageVisible,
  } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  useEffect(() => {
	  if (selectedImage) {
    zbrtsIssImg({
      account_id: kz_account.data?.id,
      img_path: encodeURI(selectedImage),
      content_type: "image/jpeg",
      method: 'GET',
    })
      .then((cnt_resp) => {
        console.log('setContainerState zbrtContainer resp: ', cnt_resp);
        setSelectedContainer(cnt_resp.data);
      })
      .catch(() => {
        console.log('Oops errors!');
        setSelectedContainer(false);
      });
    }
    console.log('Inside useEffect selectedImage', selectedImage);
  }, [kz_account, brt_child_account, child_account, selectedImage]);

  return (
    <>


<Image
        width={200}
        style={{
          display: 'none',
        }}
        src="https://zos.alipayobjects.com/rmsportal/jkjgkEfvpUPVyRjUImniVslZfWPnJuuZ.png?x-oss-process=image/blur,r_50,s_50/quality,q_1/resize,m_mfit,h_200,w_200"
        preview={{
		visible: isImageVisible,
          scaleStep,
          src: 'https://zos.alipayobjects.com/rmsportal/jkjgkEfvpUPVyRjUImniVslZfWPnJuuZ.png',
          onVisibleChange: (value) => {
		   console.log("onVisibleChange value: ", value);
            setIsImageVisible(value);
          },
        }}
      />

    </>
  );
};

export default connect(({ settings, kz_account, child_account, brt_child_account, authority }) => ({
  settings,
  kz_account,
  child_account,
  brt_child_account,
  authority,
}))(ContainerImage);
