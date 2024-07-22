import { dateToGregorian } from '@/pages/brt-portal/utils/subroutine';
import { Button, Card, DatePicker, Form, Input, Table, Space } from 'antd';
import dayjs from 'dayjs';
import * as _ from 'lodash';
import { Fragment, useEffect, useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';

import { zbrtContainerLookupByName, zbrtContainers } from '@/pages/brt-portal/services/zbrt';
import styles from '@/pages/brt-portal/style.less';
import { cardProps } from '@/pages/brt-portal/utils/props';
import { PageContainer } from '@ant-design/pro-components';
//import ContainerDrawer from './components/ContainerDrawer';
import BRTContainers from './containers/containers_lookup';
import BRTCargoes from './cargoes/cargoes_lookup';
import PageContainerExtra from './components/PageContainerExtra';
//import { columns } from './containers/columns_lookup';

const { RangePicker } = DatePicker;

const EntitiesLookup = (props) => {
  const { formatMessage } = useIntl();
    return (
      <PageContainer
        breadcrumb={false}
        title={formatMessage({
          id: 'menu.lookup',
          defaultMessage: 'Lookup',
        })}
        extra={<PageContainerExtra />}
        key="pagewrapper"
      >
        <Space direction="vertical">
          <BRTContainers props={props} />
          <BRTCargoes props={props} />
        </Space>
      </PageContainer>
    )
};

export default connect(
  ({ kz_login, kz_account, kz_children, child_account, brt_child_account }) => ({
    kz_login,
    kz_account,
    kz_children,
    child_account,
    brt_child_account,
  }),
)(EntitiesLookup);
