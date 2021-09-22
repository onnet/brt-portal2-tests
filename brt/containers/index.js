import React, { useState, useEffect, Fragment } from 'react';
import { useIntl, connect } from 'umi';
import { Card, Switch, Table } from 'antd';
import { useMediaQuery } from 'react-responsive';
import * as _ from 'lodash';
import moment from 'moment';

import { PageHeaderWrapper } from '@ant-design/pro-layout';
import { zbrtContainers } from '@/pages/brt-portal/services/zbrt';
import { cardProps } from 'onnet-portal/core/utils/props';
import styles from 'onnet-portal/core/style.less';
import HeaderSearch from 'onnet-portal/core/components/HeaderSearch';
import gh_styles from 'onnet-portal/core/components/HeaderSearch/globhead.less';
import ContainerDrawer from '../components/ContainerDrawer';
import { columns } from './columns_at_terminal';
import BRTChildFlush from '../components/BRTChildFlush';
import BRTChildrenTable from '../components/BRTChildrenTable';
import DownloadCntListPDF from '../components/DownloadCntListPDF';
import DownloadCntListCSV from '../components/DownloadCntListCSV';
import { dateToGregorian } from 'onnet-portal/core/utils/subroutine';

const BRTContainers = (props) => {
  const [isPaginated, setIsPaginated] = useState({ position: 'bottom' });
  const [dataSource, setDataSource] = useState([]);
  const [dataCnts, setDataCnts] = useState([]);
  const [dataCntsQty, setDataCntsQty] = useState(0);
  const [isCntDrawerVisible, setIsCntDrawerVisible] = useState(false);
  const [selectedContainer, setSelectedContainer] = useState(false);
  const [dataSourceLoading, setDataSourceLoading] = useState(false);

  const { dispatch, kz_account, child_account, brt_child_account } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  useEffect(() => {
    if (kz_account.data) {
      if (child_account.data && brt_child_account.data) setContainersState();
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

  function setContainersState() {
    setDataSourceLoading(true);
    setDataCnts([]);
    setDataCntsQty(0);
    setDataSource([]);
    zbrtContainers({
      account_id: child_account.data.id,
      cnt_lookup_key: 'at_terminal',
      method: 'GET',
      created_from: dateToGregorian(moment().year(2015).month(1).date(1).toDate()),
      created_to: dateToGregorian(moment().toDate()),
    })
      .then((resp) => {
        console.log('zbrtContainers resp: ', resp);
        setDataCnts(resp.data);
        setDataCntsQty(resp.page_size);
        setDataSource(resp.data);
        setDataSourceLoading(false);
      })
      .catch(() => console.log('Oops errors!'));
  }

  const onSearchChange = (value) => {
    if (value.length > 1) {
      const searchRes = _.filter(dataCnts, (o) =>
        _.includes(_.toString(Object.values(o.container)).toLowerCase(), value.toLowerCase()),
      );
      setDataSource(searchRes);
    } else {
      setDataSource(dataCnts);
    }
  };

  const handlePagination = (e) => {
    if (e) {
      setIsPaginated({ position: 'bottom' });
    } else {
      setIsPaginated(false);
    }
  };

  const onDrawerOpen = (record) => {
    setSelectedContainer(record);
    setIsCntDrawerVisible(true);
  };

  const onDrawerClose = () => {
    setIsCntDrawerVisible(false);
    setSelectedContainer(false);
  };

  const myOnChange = (pagination, filters, sorter, currentDataSource) => {
    console.log('pagination :', pagination);
    console.log('currentDataSource :', currentDataSource);
  };

  if (!brt_child_account) return null;

  return (
    <PageHeaderWrapper
      breadcrumb={false}
      title={
        brt_child_account.data
          ? brt_child_account.data.mdm_stakeholder.name
          : formatMessage({ id: 'menu.billing.accounts', defaultMessage: 'Accounts' })
      }
      subTitle={
        brt_child_account.data ? (
          <>
            {formatMessage({
              id: 'brt.Containers_at_terminal',
              defaultMessage: 'Containers at terminal',
            })}{' '}
            ({dataCntsQty})
          </>
        ) : null
      }
      key="pagewrapper"
      extra={[<BRTChildFlush key="extraFlush" />]}
    >
      {brt_child_account.data ? (
        <Fragment>
          <Card hoverable className={styles.card} {...cardProps}>
            <Card.Meta
              title={
                <Fragment>
                  <DownloadCntListCSV
                    style={{ cursor: 'pointer' }}
                    account_id={child_account?.data?.id}
                    cnt_lookup_key="at_terminal"
                    filename="at_terminal.csv"
                    created_from={dateToGregorian(moment().year(2015).month(1).date(1).toDate())}
                    created_to={dateToGregorian(moment().toDate())}
                  />
                  <DownloadCntListPDF
                    style={{ cursor: 'pointer' }}
                    account_id={child_account?.data?.id}
                    cnt_lookup_key="at_terminal"
                    filename="at_terminal.pdf"
                    created_from={dateToGregorian(moment().year(2015).month(1).date(1).toDate())}
                    created_to={dateToGregorian(moment().toDate())}
                  />
                  <HeaderSearch
                    className={`${gh_styles.action} ${gh_styles.search}`}
                    style={{ marginLeft: '0.5em', display: 'inline-flex' }}
                    onSearch={(value) => {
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
                  pagination={isPaginated}
                  loading={dataSourceLoading}
                  size="small"
                  columns={columns(onDrawerOpen, formatMessage)}
                  bordered
                  onChange={myOnChange}
                  rowKey={(record) => record.id}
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
  ({ kz_login, kz_account, kz_children, child_account, brt_child_account }) => ({
    kz_login,
    kz_account,
    kz_children,
    child_account,
    brt_child_account,
  }),
)(BRTContainers);
