import React, { useState, useEffect } from 'react';
import { useMediaQuery } from 'react-responsive';
import numeral from 'numeral';
import { useIntl, connect } from 'umi';
import { Drawer, Collapse, Card, Table } from 'antd';
import { zbrts } from '@/pages/brt-portal/services/zbrt';
import { cardProps } from 'onnet-portal/core/utils/props';
import styles from 'onnet-portal/core/style.less';
import { branchEndObjects } from '@/pages/onnet-portal/core/utils/subroutine';
import RatesDrawerAccordion from '../../services_provided/RatesDrawerAccordion';

const { Panel } = Collapse;

const AccountRatesDrawer = (props) => {
  const { settings, kz_account, onAccountRatesDrawerClose, isAccountRatesDrawerVisible, rowCN } =
    props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  return (
    <Drawer
      title={
        <b style={{ color: settings.primaryColor }}>
          {formatMessage({
            id: 'core.Rates',
            defaultMessage: 'Rates',
          })}
        </b>
      }
      width={isSmallDevice ? '100%' : '70%'}
      placement="right"
      onClose={onAccountRatesDrawerClose}
      visible={isAccountRatesDrawerVisible}
    >
      <RatesDrawerAccordion
        onServiceSelect={() => console.log('RatesDrawerAccordion onServiceSelect')}
        show_all_rates
      />
    </Drawer>
  );
};

export default connect(({ settings, kz_account }) => ({
  settings,
  kz_account,
}))(AccountRatesDrawer);
