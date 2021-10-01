import React, { useState, useEffect, Fragment } from 'react';
import { useIntl, connect, history } from 'umi';
import { Table } from 'antd';
import Moment from 'react-moment';
import * as _ from 'lodash';
import { zbrtUserTOS } from '@/pages/brt-portal/services/zbrt';

const BRTPaymentsRefunds = (props) => {
  const { kz_user, kz_account } = props;

  const { formatMessage } = useIntl();

  if (!kz_user) return null;

  const reqPayload = {
    account_id: kz_account?.data?.id,
    owner_id: kz_user?.data?.id,
  };

  zbrtUserTOS(reqPayload).then((resp) => {
    console.log(
      'zbrtUserTOS resp: ',
      `https://tosweb.brterminal.ru:8443/webbrt/sso?token=${resp.data.data.token}`,
    );
    window.open(`https://tosweb.brterminal.ru:8443/webbrt/sso?token=${resp.data.data.token}`);
  });

  history.goBack();
  return null;
};

export default connect(({ kz_user, kz_account }) => ({
  kz_user,
  kz_account,
}))(BRTPaymentsRefunds);
