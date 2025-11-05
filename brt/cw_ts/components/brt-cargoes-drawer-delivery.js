import { Card, Switch, Table } from 'antd';
import dayjs from 'dayjs';
import * as _ from 'lodash';
import { Fragment, useEffect, useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';

import { zbrtCargoes } from '@/pages/brt-portal/services/zbrt';

import BRTChildrenTable from '@/pages/brt-portal/brt/components/brt-children-table';
import HeaderSearch from '@/pages/brt-portal/components/header-search';
import gh_styles from '@/pages/brt-portal/components/header-search/globhead.less';
import styles from '@/pages/brt-portal/style.less';
import { cardProps } from '@/pages/brt-portal/utils/props';
import { dateToGregorian } from '@/pages/brt-portal/utils/subroutine';
import { columns } from './columns_cargo_at_terminal_for_delivery';

const BRTCargoesDrawerDelivery = (props) => {
  const [isPaginated, setIsPaginated] = useState({ position: 'bottom' });
  const [dataSource, setDataSource] = useState([]);
  const [dataCrgs, setDataCrgs] = useState([]);
  const [dataCrgsQty, setDataCrgsQty] = useState(0);
  const [dataSourceLoading, setDataSourceLoading] = useState(false);

  const {
    dispatch,
    kz_account,
    child_account,
    brt_child_account,
    crgSelectedData,
    setCrgSelectedData,
    crgSelectedCount,
    setCrgSelectedCount,
    onCrgSelect,
    onCrgUnSelect,
  } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  useEffect(() => {
    if (kz_account.data) {
      if (child_account.data && brt_child_account.data) setContainersState();
    }
  }, []);

  function setContainersState() {
    setDataSourceLoading(true);
    setDataCrgs([]);
    setDataCrgsQty(0);
    setDataSource([]);
    zbrtCargoes({
      account_id: child_account.data.id,
      crg_lookup_key: 'at_terminal',
      method: 'GET',
      created_from: dateToGregorian(dayjs().year(2015).month(1).date(1).toDate()),
      created_to: dateToGregorian(dayjs().toDate()),
    })
      .then((resp) => {
        console.log('zbrtCargoes resp: ', resp);
        setDataCrgs(resp.data);
        setDataCrgsQty(resp.data.length);
        setDataSource(resp.data);
        setDataSourceLoading(false);
      })
      .catch(() => console.log('Oops errors!'));
  }

  const onSearchChange = (value) => {
    if (value.length > 1) {
      const searchRes = _.filter(dataCrgs, (o) =>
        _.includes(_.toString(Object.values(o.container)).toLowerCase(), value.toLowerCase()),
      );
      setDataSource(searchRes);
    } else {
      setDataSource(dataCrgs);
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
      {brt_child_account.data ? (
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
                    crgSelectedData,
                    setCrgSelectedData,
                    crgSelectedCount,
                    setCrgSelectedCount,
                    onCrgSelect,
                    onCrgUnSelect,
                    formatMessage,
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
        <BRTChildrenTable />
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
)(BRTCargoesDrawerDelivery);
