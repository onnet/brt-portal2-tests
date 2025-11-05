import { Card, Switch, Table } from 'antd';
import dayjs from 'dayjs';
import * as _ from 'lodash';
import { Fragment, useEffect, useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';

import { zbrtCargoes } from '@/pages/brt-portal/services/zbrt';
import { PageContainer } from '@ant-design/pro-components';
import PageContainerExtra from '../components/page-container-extra';
import PageContainerSubTitle from '../components/PageContainerSubTitle';

import HeaderSearch from '@/pages/brt-portal/components/header-search';
import gh_styles from '@/pages/brt-portal/components/header-search/globhead.less';
import styles from '@/pages/brt-portal/style.less';
import { cardProps } from '@/pages/brt-portal/utils/props';
import { dateToGregorian } from '@/pages/brt-portal/utils/subroutine';
import BRTChildrenTable from '../components/brt-children-table';
import DownloadCargoListCSV from '../components/download-cargo-list-csv';
import DownloadCargoListPDF from '../components/download-cargo-list-pdf';
import CargoDrawer from './cargo-drawer';
import { columns } from './cargo_columns_at_terminal';

const BRTCargoes = (props) => {
  const [isPaginated, setIsPaginated] = useState({ position: 'bottom' });
  const [dataSource, setDataSource] = useState([]);
  const [dataCargoes, setDataCargoes] = useState([]);
  const [dataCargoesQty, setDataCargoesQty] = useState(0);
  const [isCargoDrawerVisible, setIsCargoDrawerVisible] = useState(false);
  const [selectedCargo, setSelectedCargo] = useState(false);
  const [dataSourceLoading, setDataSourceLoading] = useState(false);

  const { dispatch, kz_account, child_account, brt_child_account } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  useEffect(() => {
    if (kz_account.data) {
      if (child_account.data && brt_child_account.data) setCargoesState();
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

  function setCargoesState() {
    setDataSourceLoading(true);
    setDataCargoes([]);
    setDataCargoesQty(0);
    setDataSource([]);
    zbrtCargoes({
      account_id: child_account.data.id,
      cargo_lookup_key: 'at_terminal',
      method: 'GET',
      created_from: dateToGregorian(dayjs().year(2015).month(1).date(1).toDate()),
      created_to: dateToGregorian(dayjs().toDate()),
    })
      .then((resp) => {
        console.log('zbrtCargoes resp: ', resp);
        setDataCargoes(resp.data);
        setDataCargoesQty(resp.data.length);
        setDataSource(resp.data);
        setDataSourceLoading(false);
      })
      .catch(() => console.log('Oops errors!'));
  }

  const onSearchChange = (value) => {
    if (value.length > 1) {
      const searchRes = _.filter(dataCargoes, (o) =>
        _.includes(_.toString(Object.values(o.load)).toLowerCase(), value.toLowerCase()),
      );
      setDataSource(searchRes);
    } else {
      setDataSource(dataCargoes);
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
    console.log('onDrawerOpen record :', record);
    setSelectedCargo(record);
    setIsCargoDrawerVisible(true);
  };

  const onDrawerClose = () => {
    setIsCargoDrawerVisible(false);
    setSelectedCargo(false);
  };

  const myOnChange = (pagination, filters, sorter, currentDataSource) => {
    console.log('pagination :', pagination);
    console.log('currentDataSource :', currentDataSource);
  };

  if (!brt_child_account) return null;

  return (
    <PageContainer
      breadcrumb={false}
      title={
        brt_child_account.data
          ? brt_child_account.data.mdm_stakeholder.name
          : formatMessage({ id: 'menu.billing.accounts', defaultMessage: 'Accounts' })
      }
      subTitle={
        brt_child_account.data ? (
          <>
            <span style={{ paddingRight: '0.7em' }}>
              {formatMessage({
                id: 'brt.Cargoes_at_terminal',
                defaultMessage: 'Cargoes at terminal',
              })}{' '}
              ({dataCargoesQty})
            </span>
            <PageContainerSubTitle />
          </>
        ) : null
      }
      extra={<PageContainerExtra />}
      key="pagewrapper"
    >
      {brt_child_account.data ? (
        <Fragment>
          <Card hoverable className={styles.card} {...cardProps}>
            <Card.Meta
              title={
                <Fragment>
                  <DownloadCargoListCSV
                    style={{ cursor: 'pointer' }}
                    account_id={child_account?.data?.id}
                    cargo_lookup_key="at_terminal"
                    filename="at_terminal.csv"
                    created_from={dateToGregorian(dayjs().year(2015).month(1).date(1).toDate())}
                    created_to={dateToGregorian(dayjs().toDate())}
                  />
                  <DownloadCargoListPDF
                    style={{ cursor: 'pointer' }}
                    account_id={child_account?.data?.id}
                    cargo_lookup_key="at_terminal"
                    filename="at_terminal.pdf"
                    created_from={dateToGregorian(dayjs().year(2015).month(1).date(1).toDate())}
                    created_to={dateToGregorian(dayjs().toDate())}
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
                  scroll={{ x: true }}
                />
              }
            />
          </Card>
          <CargoDrawer
            selectedCargoId={selectedCargo.id}
            onDrawerClose={onDrawerClose}
            isCargoDrawerVisible={isCargoDrawerVisible}
          />
        </Fragment>
      ) : (
        <BRTChildrenTable />
      )}
    </PageContainer>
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
)(BRTCargoes);
