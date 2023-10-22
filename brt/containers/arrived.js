import { dateToGregorian } from '@/pages/onnet-portal/core/utils/subroutine';
import { Card, DatePicker, Switch, Table } from 'antd';
import dayjs from 'dayjs';
import * as _ from 'lodash';
import { Fragment, useEffect, useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';

import { zbrtContainers } from '@/pages/brt-portal/services/zbrt';
import HeaderSearch from '@/pages/onnet-portal/core/components/HeaderSearch';
import gh_styles from '@/pages/onnet-portal/core/components/HeaderSearch/globhead.less';
import styles from '@/pages/onnet-portal/core/style.less';
import { cardProps } from '@/pages/onnet-portal/core/utils/props';
import { PageContainer } from '@ant-design/pro-components';
import BRTChildrenTable from '../components/BRTChildrenTable';
import ContainerDrawer from '../components/ContainerDrawer';
import DownloadCntListCSV from '../components/DownloadCntListCSV';
import DownloadCntListPDF from '../components/DownloadCntListPDF';
import PageContainerExtra from '../components/PageContainerExtra';
import PageContainerSubTitle from '../components/PageContainerSubTitle';
import { columns } from './columns_arrived';

const BRTContainers = (props) => {
  const { dispatch, kz_account, child_account, brt_child_account } = props;
  const { formatMessage } = useIntl();

  const [dataSource, setDataSource] = useState([]);
  const [dataCnts, setDataCnts] = useState([]);
  const [dataCntsQty, setDataCntsQty] = useState(0);
  const [createdFrom, setCreatedFrom] = useState(dayjs().startOf('day'));
  const [createdTo, setCreatedTo] = useState(dayjs().endOf('day'));
  const [isCntDrawerVisible, setIsCntDrawerVisible] = useState(false);
  const [selectedContainer, setSelectedContainer] = useState(false);
  const [dataSourceLoading, setDataSourceLoading] = useState(false);

  const paginationJObj = {
    position: 'bottom',
    defaultPageSize: 15,
    showSizeChanger: true,
    pageSizeOptions: ['15', '30', '60'],
  };
  const [isPaginated, setIsPaginated] = useState(paginationJObj);

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });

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
  }, [kz_account, brt_child_account, child_account, createdTo, createdFrom]);

  function setContainersState() {
    setDataSourceLoading(true);
    setDataCnts([]);
    setDataCntsQty(0);
    setDataSource([]);
    console.log('setContainersState createdFrom: ~p', createdFrom);
    console.log('setContainersState createdTo: ~p', createdTo);
    zbrtContainers({
      account_id: child_account.data.id,
      lookup_field: 'created',
      cnt_lookup_key: 'arrived',
      created_to: dateToGregorian(createdTo.toDate()),
      created_from: dateToGregorian(createdFrom.toDate()),
      method: 'GET',
    })
      .then((resp) => {
        console.log('zbrtContainers arrival resp: ', resp);
        setDataCnts(resp.data);
        setDataCntsQty(resp.data.length);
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
      setIsPaginated(paginationJObj);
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

  function onDateChange(value) {
    if (value) {
      const sartOfDay = value.clone().startOf('day');
      const endOfDay = value.clone().endOf('day');
      setCreatedTo(endOfDay);
      setCreatedFrom(sartOfDay);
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
                id: 'brt.Arrived_containers',
                defaultMessage: 'Arrived containers',
              })}{' '}
              ({dataCntsQty})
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
                  <DownloadCntListCSV
                    style={{ cursor: 'pointer' }}
                    account_id={child_account?.data?.id}
                    lookup_field="created"
                    cnt_lookup_key="arrived"
                    created_to={dateToGregorian(createdTo.toDate())}
                    created_from={dateToGregorian(createdFrom.toDate())}
                    filename="arrived.csv"
                  />
                  <DownloadCntListPDF
                    style={{ cursor: 'pointer' }}
                    account_id={child_account?.data?.id}
                    lookup_field="created"
                    cnt_lookup_key="arrived"
                    created_to={dateToGregorian(createdTo.toDate())}
                    created_from={dateToGregorian(createdFrom.toDate())}
                    filename="arrived.pdf"
                  />
                  {!isSmallDevice ? (
                    <>
                      <span style={{ marginLeft: '0.5em', display: 'inline-flex' }}>
                        {formatMessage({
                          id: 'core.ArrivalDate',
                          defaultMessage: 'Arrival Date',
                        })}
                      </span>{' '}
                      <DatePicker
                        format="DD.MM.YYYY"
                        style={{ marginLeft: '1em', display: 'inline-flex' }}
                        onChange={onDateChange}
                        defaultValue={createdFrom}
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
          <ContainerDrawer
            selectedContainerId={selectedContainer.id}
            onDrawerClose={onDrawerClose}
            isCntDrawerVisible={isCntDrawerVisible}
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
)(BRTContainers);
