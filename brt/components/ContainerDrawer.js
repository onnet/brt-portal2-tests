import React from 'react';
import { connect } from 'dva';
import * as _ from 'lodash';
import Moment from 'react-moment';
import { useMediaQuery } from 'react-responsive';
import { formatMessage } from 'umi-plugin-react/locale';
import { Drawer, Timeline } from 'antd';
import { DeleteOutlined } from '@ant-design/icons';
import { gregorianToDate } from '@/pages/onnet-portal/core/utils/subroutine';
import ContainerActionDrawer from './ContainerActionDrawer';

import styles from '@/pages/onnet-portal/core/style.less';

const ContainerDrawer = props => {
  const { settings, selectedContainer, onDrawerClose, isCntDrawerVisible } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });

  const items = _.keys(selectedContainer.events_history)
    .sort()
    .map(key => (
      <Timeline.Item
        key={key}
      >
        <>
          <Moment format="YYYY-MM-DD HH:mm:ss">{gregorianToDate(key)}</Moment>
	  {' '}
          {formatMessage({
            id: `brt.${selectedContainer.events_history[key].event_name}`,
            defaultMessage: selectedContainer.events_history[key].event_name,
          })}
        </>
      </Timeline.Item>
    ));

  return (
    <>
    <Drawer
      title={
        selectedContainer ? (
          <>
            <b style={{ color: settings.primaryColor }}>
              {`${formatMessage({ id: 'core.Container', defaultMessage: 'Container' })}: `}
              {`${selectedContainer.cnt_name} (${selectedContainer.id})`}
            </b>
          </>
        ) : null
      }
      width={isSmallDevice ? '100%' : '50%'}
      placement="right"
      onClose={onDrawerClose}
      visible={isCntDrawerVisible}
    >
      <Timeline>{items}</Timeline>
    </Drawer>
    <ContainerActionDrawer
            selectedActionKey={selectedActionKey}
            onActionDrawerClose={onActionDrawerClose}
            isActionDrawerVisible={isActionDrawerVisible}
    />
    </>
  );
};

export default connect(({ settings }) => ({
  settings,
}))(ContainerDrawer);
