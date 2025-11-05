import { Card, Switch, Table } from 'antd';
import dayjs from 'dayjs';
import * as _ from 'lodash';
import { Fragment, useEffect, useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';

import { zbrtContainers } from '@/pages/brt-portal/services/zbrt';

import HeaderSearch from '@/pages/brt-portal/components/header-search';
import gh_styles from '@/pages/brt-portal/components/header-search/globhead.less';
import styles from '@/pages/brt-portal/style.less';
import { cardProps } from '@/pages/brt-portal/utils/props';
import { dateToGregorian } from '@/pages/brt-portal/utils/subroutine';
import { columns } from './columns_at_terminal_for_autovizit';

const BRTContainersDrawerAutovizit = (props) => {
  const [isPaginated, setIsPaginated] = useState({ position: 'bottom' });
  const [dataSource, setDataSource] = useState([]);
  const [dataCnts, setDataCnts] = useState([]);
  const [dataCntsQty, setDataCntsQty] = useState(0);
  const [dataSourceLoading, setDataSourceLoading] = useState(false);

  const {
    dispatch,
    kz_account,
    child_account,
    brt_child_account,
    cntSelectedData,
    setCntSelectedData,
    cntSelectedCount,
    setCntSelectedCount,
    onCntSelect,
    onCntUnSelect,
    cntSelectedLength,
    selectedApplication,
    onBRTContainersDrawerAutovizitClose,
  } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  useEffect(() => {
    if (kz_account.data) {
      if (child_account.data && brt_child_account.data && selectedApplication?.id === undefined)
        setContainersState(child_account.data.id);
      else if (
        selectedApplication?.account_id !== undefined &&
        selectedApplication?.id === undefined
      )
        setContainersState(selectedApplication?.account_id);
    }
  }, [selectedApplication]);

  function setContainersState(account_id) {
    setDataSourceLoading(true);
    setDataCnts([]);
    setDataCntsQty(0);
    setDataSource([]);
    zbrtContainers({
      account_id: account_id,
      cnt_lookup_key: 'at_terminal',
      method: 'GET',
      created_from: dateToGregorian(dayjs().year(2024).month(1).date(1).toDate()),
      created_to: dateToGregorian(dayjs().toDate()),
    })
      .then((resp) => {
        console.log('zbrtContainers resp: ', resp);
        setDataCnts(resp.data.filter((cont) => cont.container.svh_isover !== undefined));
        setDataCntsQty(resp.data.filter((cont) => cont.container.svh_isover !== undefined).length);
        setDataSource(resp.data.filter((cont) => cont.container.svh_isover !== undefined));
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

  const myOnChange = (pagination, filters, sorter, currentDataSource) => {
    console.log('pagination :', pagination);
    console.log('currentDataSource :', currentDataSource);
  };

  if (!brt_child_account) return null;

  return (
    <>
      {brt_child_account.data || dataCnts.length > 0 ? (
        <Fragment>
          <Card hoverable className={styles.card} {...cardProps}>
            <Card.Meta
              title={
                <Fragment>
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
                  columns={columns(
                    cntSelectedData,
                    setCntSelectedData,
                    cntSelectedCount,
                    setCntSelectedCount,
                    cntSelectedLength,
                    onCntSelect,
                    onCntUnSelect,
                    formatMessage,
                    onBRTContainersDrawerAutovizitClose,
                  )}
                  bordered
                  onChange={myOnChange}
                  rowKey={(record) => record.id}
                  scroll={{ x: true }}
                />
              }
            />
          </Card>
        </Fragment>
      ) : (
        <>{formatMessage({ id: 'core.DontHaveContainer', defaultMessage: "Haven't containers" })}</>
      )}
    </>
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
)(BRTContainersDrawerAutovizit);
