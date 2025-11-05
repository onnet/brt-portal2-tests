import { Card, Switch, Table } from 'antd';
import dayjs from 'dayjs';
import * as _ from 'lodash';
import { Fragment, useEffect, useState } from 'react';
import Moment from 'react-moment';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';
import PageContainerExtra from '../components/page-container-extra';
import PageContainerSubTitle from '../components/PageContainerSubTitle';

import HeaderSearch from '@/pages/brt-portal/components/header-search';
import gh_styles from '@/pages/brt-portal/components/header-search/globhead.less';
import { bp1cReconciliation } from '@/pages/brt-portal/services/zbrt';
import styles from '@/pages/brt-portal/style.less';
import { cardProps } from '@/pages/brt-portal/utils/props';
import { dateToGregorian } from '@/pages/brt-portal/utils/subroutine';
import { CheckOutlined, CloseOutlined } from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-components';
import BRTChildrenTable from '../components/brt-children-table';
import ContainerDrawer from '../components/container-drawer';
import DownloadBP1CDoc from '../components/download-bp1c-doc';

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
      created_from: dateToGregorian(dayjs().year(2015).month(1).date(1).toDate()),
      created_to: dateToGregorian(dayjs().toDate()),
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
          return dayjs(a.date).unix() - dayjs(b.date).unix();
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
        JSON.parse(record?.reconciliation_agreed ? record?.reconciliation_agreed : 'false') ? (
          <CheckOutlined />
        ) : (
          <CloseOutlined />
        ),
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
    <PageContainer
      breadcrumb={false}
      title={
        brt_child_account.data
          ? brt_child_account.data.mdm_stakeholder.name
          : formatMessage({ id: 'core.Reconciliation', defaultMessage: 'Reconciliation' })
      }
      subTitle={<PageContainerSubTitle />}
      extra={<PageContainerExtra />}
      key="pagewrapper"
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
                  scroll={{ x: true }}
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
