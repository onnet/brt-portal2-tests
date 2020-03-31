import React, { useState, useEffect } from 'react';
import { connect } from 'dva';
import * as _ from 'lodash';
import Moment from 'react-moment';
import { useMediaQuery } from 'react-responsive';
import { formatMessage } from 'umi-plugin-react/locale';
import { Drawer, Timeline } from 'antd';
import { DeleteOutlined } from '@ant-design/icons';
import { gregorianToDate } from '@/pages/onnet-portal/core/utils/subroutine';

import styles from '@/pages/onnet-portal/core/style.less';

const ContainerActionDrawer = props => {
  const { settings, selectedAction, onActionDrawerClose, isActionDrawerVisible } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });

  return (
    <Drawer
      title={
        selectedAction ? (
          <>
            <b style={{ color: settings.primaryColor }}>
              {formatMessage({
                id: `brt.${selectedAction.event_name}`,
                defaultMessage: selectedAction.event_name,
              })}
            </b>
          </>
        ) : null
      }
      width={isSmallDevice ? '100%' : '50%'}
      placement="right"
      onClose={onActionDrawerClose}
      visible={isActionDrawerVisible}
    >
      Hello
    </Drawer>
  );
};

export default connect(({ settings }) => ({
  settings,
}))(ContainerActionDrawer);
