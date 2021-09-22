import React, { useState, useEffect, Fragment } from 'react';
import { useIntl, connect } from 'umi';
import { Card, Switch, Table } from 'antd';
import { useMediaQuery } from 'react-responsive';
import Moment from 'react-moment';
import moment from 'moment';
import * as _ from 'lodash';

import gh_styles from 'onnet-portal/core/components/HeaderSearch/globhead.less';
import { CloseOutlined, CheckOutlined } from '@ant-design/icons';
import { PageHeaderWrapper } from '@ant-design/pro-layout';
import { bp1cReconciliation } from '@/pages/brt-portal/services/zbrt';
import { cardProps } from 'onnet-portal/core/utils/props';
import styles from 'onnet-portal/core/style.less';
import HeaderSearch from 'onnet-portal/core/components/HeaderSearch';
import BRTChildFlush from '../components/BRTChildFlush';
import BRTChildSearch from '../components/BRTChildSearch';
import BRTChildrenTable from '../components/BRTChildrenTable';
import ContainerDrawer from '../components/ContainerDrawer';
import DownloadBP1CDoc from '../components/DownloadBP1CDoc';
import { dateToGregorian } from 'onnet-portal/core/utils/subroutine';

const BRTContainers = (props) => {
  const [isPaginated, setIsPaginated] = useState({ position: 'bottom' });
  const [dataSource, setDataSource] = useState([]);
  const [dataSales, setDataSales] = useState([]);
  const [isCntDrawerVisible, setIsCntDrawerVisible] = useState(false);
  const [selectedContainer, setSelectedContainer] = useState(false);
  const [dataSourceLoading, setDataSourceLoading] = useState(false);

  const { dispatch, kz_account, child_account, brt_child_account } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  useEffect(() => {
    if (kz_account.data) {
      if (child_account.data && brt_child_account.data) setReconcileState();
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

  function setReconcileState() {
    setDataSourceLoading(true);
    setDataSales([]);
    setDataSource([]);
    bp1cReconciliation({
      account_id: child_account.data.id,
      method: 'GET',
      created_from: dateToGregorian(moment().year(2015).month(1).date(1).toDate()),
      created_to: dateToGregorian(moment().toDate()),
    })
      .then((resp) => {
        console.log('bp1cReconciliation resp: ', resp);
        setDataSales(resp.data);
        setDataSource(resp.data);
        setDataSourceLoading(false);
      })
      .catch(() => console.log('Oops bp1cReconciliation errors!'));
  }

  const onSearchChange = (value) => {
    console.log('Value: ', value);
    if (value.length > 1) {
      const searchRes = _.filter(dataSales, (o) =>
        _.includes(_.toString(Object.values(o)).toLowerCase(), value.toLowerCase()),
      );
      setDataSource(searchRes);
    } else {
      setDataSource(dataSales);
    }
  };

  const handlePagination = (e) => {
    if (e) {
      setIsPaginated({ position: 'bottom' });
    } else {
      setIsPaginated(false);
    }
  };

  const columns = [
    {
      title: formatMessage({ id: 'core.Number', defaultMessage: 'Number' }),
      dataIndex: 'number',
      key: 'number',
    },
    {
      title: formatMessage({ id: 'core.Date', defaultMessage: 'Date' }),
      dataIndex: 'date',
      key: 'date',
      render: (text) => <Moment format="YYYY-MM-DD">{text}</Moment>,
      sorter: (a, b) => {
        if (a.date && b.date) {
          return moment(a.date).unix() - moment(b.date).unix();
        }
        if (a.date) {
          return 1;
        }
        if (b.date) {
          return -1;
        }
        return 0;
      },
      align: 'center',
    },
    {
      title: formatMessage({ id: 'core.Period', defaultMessage: 'Period' }),
      dataIndex: 'id',
      key: 'period',
      render: (text, record) => (
        <Fragment>
          <Moment format="YYYY-MM">{record.date_begin}</Moment>
          {' - '}
          <Moment format="YYYY-MM">{record.date_end}</Moment>
        </Fragment>
      ),
      align: 'center',
    },
    {
      title: formatMessage({ id: 'core.Agreed', defaultMessage: 'Agreed' }),
      dataIndex: 'reconciliation_agreed',
      key: 'reconciliation_agreed',
      render: (text, record) =>
        JSON.parse(record.reconciliation_agreed) ? <CheckOutlined /> : <CloseOutlined />,
      align: 'center',
    },
    {
      title: formatMessage({ id: 'core.Beginning_balance', defaultMessage: 'Beginning balance' }),
      dataIndex: 'beginning_balance',
      key: 'beginning_balance',
      align: 'center',
    },
    {
      title: formatMessage({ id: 'core.Closing_balance', defaultMessage: 'Closing balance' }),
      dataIndex: 'discrepancy',
      key: 'discrepancy',
      align: 'center',
    },
    {
      title: '',
      dataIndex: '',
      key: 'x',
      render: (record) =>
        record.attachment_exists ? (
          <DownloadBP1CDoc
            account_id={child_account.data.id}
            doc_id={record.id}
            filename="reconciliation_file.pdf"
          />
        ) : null,
    },
  ];

  const onDrawerClose = () => {
    setIsCntDrawerVisible(false);
    setSelectedContainer(false);
  };

  if (!brt_child_account) return null;

  return (
    <PageHeaderWrapper
      breadcrumb={false}
      title={
        brt_child_account.data
          ? brt_child_account.data.mdm_stakeholder.name
          : formatMessage({ id: 'core.Reconciliation', defaultMessage: 'Reconciliation' })
      }
      key="pagewrapper"
      extra={[<BRTChildFlush key="extraFlush" />, <BRTChildSearch key="extraSearch" />]}
    >
      {brt_child_account.data ? (
        <Fragment>
          <Card hoverable className={styles.card} {...cardProps}>
            <Card.Meta
              title={
                <Fragment>
                  {!isSmallDevice
                    ? formatMessage({
                        id: 'core.Reconciliation',
                        defaultMessage: 'Reconciliation',
                      })
                    : null}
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
                  columns={columns}
                  pagination={isPaginated}
                  loading={dataSourceLoading}
                  size="small"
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
