import { dateToGregorian } from '@/pages/brt-portal/utils/subroutine';
import { Card, DatePicker, Switch, Table } from 'antd';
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
import BRTChildrenTable from '../components/brt-children-table';
import DownloadCargoListCSV from '../components/download-cargo-list-csv';
import DownloadCargoListPDF from '../components/download-cargo-list-pdf';
import CargoDrawer from './cargo-drawer';
import { columns } from './cargo_columns_sent';

const { RangePicker } = DatePicker;

const BRTCargoes = (props) => {
  const { dispatch, kz_account, child_account, brt_child_account } = props;
  const { formatMessage } = useIntl();

  const [dataSource, setDataSource] = useState([]);
  const [dataCargoes, setDataCargoes] = useState([]);
  const [dataCargoesQty, setDataCargoesQty] = useState(0);
  const [createdFrom, setCreatedFrom] = useState(dayjs().subtract(1, 'weeks').startOf('day'));
  const [createdTo, setCreatedTo] = useState(dayjs().endOf('day'));
  const [isCargoDrawerVisible, setIsCargoDrawerVisible] = useState(false);
  const [selectedCargo, setSelectedCargo] = useState(false);
  const [dataSourceLoading, setDataSourceLoading] = useState(false);

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });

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
  }, [kz_account, brt_child_account, child_account, createdTo, createdFrom]);

  function setCargoesState() {
    setDataSourceLoading(true);
    setDataCargoes([]);
    setDataCargoesQty(0);
    setDataSource([]);
    zbrtCargoes({
      account_id: child_account.data.id,
      cargo_lookup_key: 'modb',
      lookup_field: 'latest_event',
      created_to: dateToGregorian(createdTo.toDate()),
      created_from: dateToGregorian(createdFrom.toDate()),
      method: 'GET',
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
    console.log('value: ', value);
    console.log('dataCargoes: ', dataCargoes);
    if (value.length > 1) {
      const searchRes = _.filter(dataCargoes, (o) =>
        _.includes(_.toString(Object.values(o.load)).toLowerCase(), value.toLowerCase()),
      );
      setDataSource(searchRes);
    } else {
      setDataSource(dataCargoes);
    }
  };

  const paginationJObj = {
    position: 'bottom',
    defaultPageSize: 15,
    showSizeChanger: true,
    pageSizeOptions: ['15', '30', '60'],
  };
  const [isPaginated, setIsPaginated] = useState(paginationJObj);
  const handlePagination = (e) => {
    if (e) {
      setIsPaginated(paginationJObj);
    } else {
      setIsPaginated(false);
    }
  };

  const onDrawerOpen = (record) => {
    setSelectedCargo(record);
    setIsCargoDrawerVisible(true);
  };

  const onDrawerClose = () => {
    setIsCargoDrawerVisible(false);
    setSelectedCargo(false);
  };

  function onRangeChange(value, dateString) {
    if (value) {
      console.log('onRangeChange value: ~p', value);
      console.log('onRangeChange dateString: ~p', dateString);
      setCreatedFrom(value[0]);
      setCreatedTo(value[1].endOf('day'));
    }
  }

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
                id: 'brt.Sent_cargoes',
                defaultMessage: 'Sent cargoes',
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
                    lookup_field="latest_event"
                    cargo_lookup_key="sent"
                    created_to={dateToGregorian(createdTo.toDate())}
                    created_from={dateToGregorian(createdFrom.toDate())}
                    filename="sent.csv"
                  />
                  <DownloadCargoListPDF
                    style={{ cursor: 'pointer' }}
                    account_id={child_account?.data?.id}
                    lookup_field="latest_event"
                    cargo_lookup_key="sent"
                    created_to={dateToGregorian(createdTo.toDate())}
                    created_from={dateToGregorian(createdFrom.toDate())}
                    filename="sent.pdf"
                  />
                  {!isSmallDevice ? (
                    <>
                      <span style={{ marginLeft: '0.5em', display: 'inline-flex' }}>
                        {formatMessage({
                          id: 'core.DepartureDate',
                          defaultMessage: 'Departure Date',
                        })}
                      </span>{' '}
                      <RangePicker
                        format="DD.MM.YYYY"
                        style={{ marginLeft: '1em', display: 'inline-flex' }}
                        onChange={onRangeChange}
                        defaultValue={[createdFrom, createdTo]}
                      />
                    </>
                  ) : null}
                  <HeaderSearch
                    className={`${gh_styles.action} ${gh_styles.search}`}
                    style={{ marginLeft: '1em', display: 'inline-flex' }}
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
                  columns={columns(onDrawerOpen, formatMessage)}
                  pagination={isPaginated}
                  loading={dataSourceLoading}
                  size="small"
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
