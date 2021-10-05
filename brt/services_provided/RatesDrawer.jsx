import React from 'react';
import { useMediaQuery } from 'react-responsive';
import { useIntl, connect } from 'umi';
import { Drawer } from 'antd';
import RatesDrawerAccordion from './RatesDrawerAccordion';

const RatesDrawer = (props) => {

  const {
    settings,
    onRatesDrawerClose,
    onServiceSelect,
    isRatesDrawerVisible,
  } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  return (
    <Drawer
      title={
        <b style={{ color: settings.primaryColor }}>
          {formatMessage({
            id: 'core.SelectService',
            defaultMessage: 'Select service',
          })}
        </b>
      }
      width={isSmallDevice ? '100%' : '70%'}
      placement="right"
      onClose={onRatesDrawerClose}
      visible={isRatesDrawerVisible}
    >
      <RatesDrawerAccordion onServiceSelect={onServiceSelect} rowCN={'cursorpointer'} />
    </Drawer>
  );
};

export default connect(({ settings }) => ({
  settings,
}))(RatesDrawer);
