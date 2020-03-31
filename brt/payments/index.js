import React, { useState, useEffect, Fragment } from 'react';
import { connect } from 'dva';
import { formatMessage } from 'umi-plugin-react/locale';
import { Card, Switch, Table } from 'antd';
import { useMediaQuery } from 'react-responsive';
import Moment from 'react-moment';
import * as _ from 'lodash';
import { gregorianToDate } from '@/pages/onnet-portal/core/utils/subroutine';

import { EditOutlined } from '@ant-design/icons';
import { PageHeaderWrapper } from '@ant-design/pro-layout';
import BRTChildFlush from '../components/BRTChildFlush';
import BRTChildSearch from '../components/BRTChildSearch';
import BRTChildrenTable from '../components/BRTChildrenTable';
import BRTMaskDropDown from '../components/BRTMaskDropDown';
import { bp1cPayments } from '@/pages/brt-portal/services/zbrt';
import { cardProps } from '@/pages/onnet-portal/core/utils/props';
import styles from '@/pages/onnet-portal/core/style.less';
import HeaderSearch from '@/pages/onnet-portal/core/components/HeaderSearch';
import gh_styles from '@/pages/onnet-portal/core/components/HeaderSearch/globhead.less';
import ContainerDrawer from '../components/ContainerDrawer';

const BRTContainers = props => {
  const [isPaginated, setIsPaginated] = useState({ position: 'bottom' });
  const [dataSource, setDataSource] = useState([]);
  const [dataPayments, setDataPayments] = useState([]);
  const [isCntDrawerVisible, setIsCntDrawerVisible] = useState(false);
  const [selectedContainer, setSelectedContainer] = useState(false);
  const [dataSourceLoading, setDataSourceLoading] = useState(false);

  const { dispatch, settings, kz_account, child_account, brt_child_account } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });

  useEffect(() => {
    if (kz_account.data) {
      if (child_account.data && brt_child_account.data) setPaymentsState();
      dispatch({
        type: 'kz_children/refresh',
        payload: { account_id: kz_account.data.id, method: 'GET' },
      });
      dispatch({
        type: 'brt_children/refresh',
        payload: { account_id: kz_account.data.id, method: 'GET' },
      });
    }
  }, [kz_account, brt_child_account, child_account]);

  function setPaymentsState() {
    setDataSourceLoading(true);
    setDataPayments([]);
    setDataSource([]);
    bp1cPayments({
      account_id: child_account.data.id,
      method: 'GET',
    })
      .then(resp => {
        console.log('bp1cPayments resp: ', resp);
        setDataPayments(resp.data);
        setDataSource(resp.data);
        setDataSourceLoading(false);
      })
      .catch(() => console.log('Oops bp1cPayments errors!'));
  }

  const onSearchChange = value => {
    console.log('Value: ', value);
    if (value.length > 1) {
      const searchRes = _.filter(dataPayments, o =>
        _.includes(_.toString(Object.values(o)).toLowerCase(), value.toLowerCase()),
      );
      setDataSource(searchRes);
    } else {
      setDataSource(dataPayments);
    }
  };

  const handlePagination = e => {
    if (e) {
      setIsPaginated({ position: 'bottom' });
    } else {
      setIsPaginated(false);
    }
  };

  const columns = [
    {
      title: formatMessage({ id: 'core.Date', defaultMessage: 'Date' }),
      dataIndex: 'date',
      key: 'date',
      render: (text, record) => <Moment format="YYYY-MM-DD">{text}</Moment>,
    },
    {
      title: formatMessage({ id: 'core.DocId', defaultMessage: 'Doc Id' }),
      dataIndex: 'id',
      key: 'id',
    },
  ];

  const onDrawerClose = () => {
    setIsCntDrawerVisible(false);
    setSelectedContainer(false);
  };

  return (
    <PageHeaderWrapper
      title={
        brt_child_account.data
          ? brt_child_account.data.mdm_stakeholder.name
          : formatMessage({ id: 'menu.billing.accounts', defaultMessage: 'Accounts' })
      }
      key="pagewrapper"
      extra={[
        <BRTChildFlush key="extraFlush" />,
        <BRTChildSearch key="extraSearch" />,
        <BRTMaskDropDown key="extraMask" />,
      ]}
    >
      {brt_child_account.data ? (
        <Fragment>
          <Card hoverable className={styles.card} {...cardProps}>
            <Card.Meta
              title={
                <Fragment>
                  {!isSmallDevice
                    ? formatMessage({
                        id: 'reseller_portal.accounts_devices',
                        defaultMessage: "Account's Devices",
                      })
                    : null}
                  <HeaderSearch
                    className={`${gh_styles.action} ${gh_styles.search}`}
                    style={{ marginLeft: '1em', display: 'inline-flex' }}
                    onSearch={value => {
                      console.log('input', value);
                    }}
                    onChange={onSearchChange}
                  />
                  <p style={{ float: 'right', display: 'inline-flex' }}>
                    {!isSmallDevice
                      ? `${formatMessage({
                          id: 'core.pagination',
                          defaultMessage: 'pagination',
                        })}: `
                      : null}
                    <Switch
                      style={{ marginLeft: '1em', marginTop: '0.4em' }}
                      checked={!!isPaginated}
                      onChange={handlePagination}
                      size="small"
                    />
                  </p>
                </Fragment>
              }
              description={
                <Table
                  dataSource={dataSource}
                  columns={columns}
                  pagination={isPaginated}
                  loading={dataSourceLoading}
                  size="small"
                  rowKey={record => record.id}
                />
              }
            />
          </Card>
          <ContainerDrawer
            selectedContainer={selectedContainer}
            onDrawerClose={onDrawerClose}
            isCntDrawerVisible={isCntDrawerVisible}
          />
        </Fragment>
      ) : (
        <BRTChildrenTable />
      )}
    </PageHeaderWrapper>
  );
};

export default connect(
  ({ settings, kz_login, kz_account, kz_children, child_account, brt_child_account }) => ({
    settings,
    kz_login,
    kz_account,
    kz_children,
    child_account,
    brt_child_account,
  }),
)(BRTContainers);
