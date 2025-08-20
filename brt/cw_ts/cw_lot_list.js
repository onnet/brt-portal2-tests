import { Card, Switch, Table } from 'antd';
import dayjs from 'dayjs';
import * as _ from 'lodash';
import { Fragment, useEffect, useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';

import { PageContainer } from '@ant-design/pro-components';
import { ztsLots } from '../../services/zts';
import PageContainerExtra from '../components/PageContainerExtra';
import PageContainerSubTitle from '../components/PageContainerSubTitle';

import HeaderSearch from '@/pages/brt-portal/components/HeaderSearch';
import gh_styles from '@/pages/brt-portal/components/HeaderSearch/globhead.less';
import styles from '@/pages/brt-portal/style.less';
import { cardProps } from '@/pages/brt-portal/utils/props';
import { dateToGregorian } from '@/pages/brt-portal/utils/subroutine';
import BRTChildrenTable from '../components/BRTChildrenTable';
import { columns } from './columns_at_cw';
import ContainerDrawer from './LotDrawer';

const BRTContainers = (props) => {
  const [isPaginated, setIsPaginated] = useState({ position: 'bottom' });
  const [dataSource, setDataSource] = useState([]);
  const [dataCnts, setDataCnts] = useState([]);
  const [dataLots, setDataLots] = useState([]);
  const [dataCntsQty, setDataCntsQty] = useState(0);
  const [isCntDrawerVisible, setIsCntDrawerVisible] = useState(false);
  const [isCntDrawerDeliveryVisible, setIsCntDrawerDeliveryVisible] = useState(false);
  const [selectedContainer, setSelectedContainer] = useState(false);
  const [dataSourceLoading, setDataSourceLoading] = useState(false);
  const [drawerLoading, setDrawerLoading] = useState(true);
  const [updateData, setUpdateData] = useState(false);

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

  useEffect(() => {
    if (updateData) {
      setUpdateData(false);
    }
  }, [updateData]);

  function setContainersState() {
    setDataSourceLoading(true);
    setDataCnts([]);
    setDataCntsQty(0);
    setDataSource([]);
    ztsLots({
      account_id: child_account.data.id,
      cnt_lookup_key: 'at_cw',
      method: 'GET',
      created_from: dateToGregorian(dayjs().year(2015).month(1).date(1).toDate()),
      created_to: dateToGregorian(dayjs().toDate()),
    })
      .then((resp) => {
        console.log('zbrtContainers resp: ', resp);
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

  const onDrawerDeliveryOpen = (record) => {
    setSelectedContainer(record);
    setIsCntDrawerDeliveryVisible(true);
  };

  const onDrawerDeliveryClose = () => {
    setIsCntDrawerDeliveryVisible(false);
    setSelectedContainer(false);
  };

  const myOnChange = (pagination, filters, sorter, currentDataSource) => {
    console.log('pagination :', pagination);
    console.log('currentDataSource :', currentDataSource);
  };

  if (!brt_child_account) return null;

  const expandedRowRender = (eRecord) => {
    const cols = [
      {
        title: formatMessage({ id: 'zts.Zone', defaultMessage: 'Zone' }),
        dataIndex: 'Zone',
        key: 'Zone',
        align: 'left',
      },
      {
        title: formatMessage({ id: 'zts.Cell', defaultMessage: 'Cell' }),
        dataIndex: 'Cell',
        key: 'Cell',
        align: 'center',
      },
      {
        title: formatMessage({ id: 'zts.Pallet', defaultMessage: 'Pallet' }),
        dataIndex: 'Pallet',
        key: 'Pallet',
        align: 'center',
      },
      {
        title: formatMessage({ id: 'zts.Box', defaultMessage: 'Box' }),
        dataIndex: 'Box',
        key: 'Box',
        align: 'center',
        render: (text, rec) =>
          rec.Box,

      },
      {
        title: formatMessage({ id: 'zts.Count', defaultMessage: 'Count' }),
        dataIndex: 'Count',
        key: 'Count',
        align: 'center',
      },
    ];
    return (
      <Table
        columns={cols}
        dataSource={eRecord.Goods}
        pagination={false}
        footer={() => <p />}
        bordered
        style={{ margin: '2em' }}
        scroll={{ x: true }}
      />
    );
  };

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
                id: 'zts.Goods_at_cw',
                defaultMessage: 'Goods at customs warehouse',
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
		  expandable={{ expandedRowRender }}
                  dataSource={dataSource}
                  pagination={isPaginated}
                  loading={dataSourceLoading}
                  size="small"
                  columns={columns(
                    onDrawerOpen,
                    onDrawerDeliveryOpen,
                    setDrawerLoading,
                    formatMessage,
                  )}
                  bordered
                  onChange={myOnChange}
                  rowKey={(record) => record.LotID}
                  scroll={{ x: true }}
                />
              }
            />
          </Card>
          <ContainerDrawer
            selectedLotId={selectedContainer.LotID}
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
