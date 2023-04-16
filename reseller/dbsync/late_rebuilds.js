import { zbrtLateDailyFeeRebilds } from '@/pages/brt-portal/services/zbrt';
import DetailsDrawer from '@/pages/onnet-portal/core/components/DetailsDrawer';
import HeaderSearch from '@/pages/onnet-portal/core/components/HeaderSearch';
import gh_styles from '@/pages/onnet-portal/core/components/HeaderSearch/globhead.less';
import styles from '@/pages/onnet-portal/core/style.less';
import { cardProps } from '@/pages/onnet-portal/core/utils/props';
import { dateToGregorian, gregorianToDate } from '@/pages/onnet-portal/core/utils/subroutine';
import { CheckOutlined, InfoCircleOutlined } from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-components';
import { Button, Card, Switch, Table } from 'antd';
import * as _ from 'lodash';
import { Fragment, useEffect, useState } from 'react';
import Moment from 'react-moment';
import { useMediaQuery } from 'react-responsive';
import { connect, getDvaApp, history, useIntl } from 'umi';
import table_styles from '../../brt/components/BRTChildrenTable.less';
import PageContainerExtra from '../../brt/components/PageContainerExtra';

const DFRebuilds = (props) => {
  const { settings, kz_account, brt_children, brt_account, authority } = props;
  const { formatMessage } = useIntl();

  const paginationJObj = {
    position: 'bottom',
    defaultPageSize: 15,
    showSizeChanger: true,
    pageSizeOptions: ['15', '30', '60'],
  };

  const [isPaginated, setIsPaginated] = useState(paginationJObj);
  const [dataSource, setDataSource] = useState([]);
  const [dataSales, setDataSales] = useState([]);
  const [dataSourceLoading, setDataSourceLoading] = useState(true);
  const [isDetailsDrawerVisible, setIsDetailsDrawerVisible] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(false);

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });

  const [rebuilds, setRebuilds] = useState(false);

  useEffect(() => {
    if (kz_account.data?.is_reseller) {
      getFreshRebuilds();
    }
  }, [kz_account, authority]);

  function getFreshRebuilds() {
    setRebuilds(false);
    setDataSourceLoading(true);
    zbrtLateDailyFeeRebilds({
      account_id: kz_account.data.id,
      method: 'GET',
    })
      .then((resp) => {
        console.log('zbrtLateDailyFeeRebilds resp: ', resp);
        setRebuilds(resp.data);
        setDataSales(resp.data);
        setDataSource(resp.data);
        setDataSourceLoading(false);
      })
      .catch(() => console.log('Oops errors!'));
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
      setIsPaginated(paginationJObj);
    } else {
      setIsPaginated(false);
    }
  };

  const tags_filters = brt_account.data?.available_tags.map((tag) => ({ text: tag, value: tag }));

  //  const cols_base = [
  const columns = [
    {
      title: formatMessage({ id: 'core.rebuild_date', defaultMessage: 'Rebuild date' }),
      dataIndex: 'modified',
      key: 'modified',
      align: 'center',
      sorter: (a, b) => {
        if (a.modified && b.modified) {
          return a.modified - b.modified;
        }
        if (a.modified) {
          return 1;
        }
        if (b.modified) {
          return -1;
        }
        return 0;
      },
      render: (text, record) => {
        if (record.modified) {
          return <Moment format="DD-MM-YYYY">{gregorianToDate(record.modified)}</Moment>;
        }
        return null;
      },
      responsive: ['lg'],
    },
    {
      title: formatMessage({ id: 'core.doc_date', defaultMessage: 'Doc date' }),
      dataIndex: 'doc_date_ts',
      key: 'doc_date_ts',
      align: 'center',
      sorter: (a, b) => {
        if (a.doc_date_ts && b.doc_date_ts) {
          return a.doc_date_ts - b.doc_date_ts;
        }
        if (a.doc_date_ts) {
          return 1;
        }
        if (b.doc_date_ts) {
          return -1;
        }
        return 0;
      },
      render: (text, record) => {
        if (record.doc_date_ts) {
          return <Moment format="DD-MM-YYYY">{gregorianToDate(record.doc_date_ts)}</Moment>;
        }
        return null;
      },
      filters: [
        {
          text: '2020',
          value: '2020',
        },
        {
          text: '2021',
          value: '2021',
        },
      ],
      onFilter: (value, record) => {
        const yearBegin = dateToGregorian(new Date(`${value}-01-01`));
        const yearEnd = dateToGregorian(new Date(`${value}-12-31`));
        const result = record.doc_date_ts > yearBegin && record.doc_date_ts < yearEnd;
        return result;
      },
      responsive: ['lg'],
    },
    {
      title: formatMessage({ id: 'reseller_portal.account_name', defaultMessage: 'Account name' }),
      dataIndex: 'stakeholder_name',
      key: 'stakeholder_name',
      width: '45%',
      ellipsis: true,
      render: (text, record) => (
        <Button
          size="small"
          type="link"
          onClick={() => {
            getDvaApp()._store.dispatch({
              type: 'child_account/refresh',
              payload: { account_id: record.account_id },
            });
            getDvaApp()._store.dispatch({
              type: 'brt_child_account/refresh',
              payload: { account_id: record.account_id },
            });
            history.push('/int/brt/general_info');
            window.scrollTo({
              top: 0,
              left: 0,
              behavior: 'smooth',
            });
          }}
        >
          {text}
        </Button>
      ),
      filters: tags_filters,
      onFilter: (value, record) => {
        const result = record.tags?.includes(value);
        return result;
      },
    },
    {
      title: formatMessage({ id: 'reseller_portal.contract', defaultMessage: 'Contract' }),
      dataIndex: 'contract_name',
      key: 'contract_name',
      align: 'left',
      render: (text, record) => <>{record.contract_name}</>,
      responsive: ['lg'],
    },
    {
      title: formatMessage({ id: 'reseller_portal.processed', defaultMessage: 'Processed' }),
      dataIndex: 'is_dirty',
      key: 'is_dirty',
      align: 'center',
      render: (text, record) => (
        <>{!record.is_dirty ? <CheckOutlined style={{ color: settings.primaryColor }} /> : null}</>
      ),
      responsive: ['lg'],
    },
    {
      dataIndex: 'id',
      width: '3%',
      key: 'id',
      align: 'center',
      render: (text, record) => (
        <InfoCircleOutlined
          style={{ color: settings.primaryColor }}
          onClick={(event) => {
            console.log('event', event);
            console.log('record.id: ', record.id);
            setSelectedRecord(record);
            setIsDetailsDrawerVisible(true);
          }}
        />
      ),
    },
  ];

  const onDetailsDrawerClose = () => {
    setIsDetailsDrawerVisible(false);
  };

  return (
    <PageContainer
      breadcrumb={false}
      title={formatMessage({ id: 'menu.dbsync.late_rebuilds', defaultMessage: 'Late rebuilds' })}
      extra={<PageContainerExtra />}
      key="pagewrapperaappp"
    >
      <Fragment>
        <Card hoverable className={styles.card} {...cardProps}>
          <Card.Meta
            title={
              <Fragment>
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
                rowKey="id"
                columns={columns}
                bordered
                pagination={isPaginated}
                loading={dataSourceLoading}
                size="small"
                style={{ backgroundColor: 'white' }}
                rowClassName={(record) =>
                  record.roles && !record.roles?.includes('consumer_services_provided')
                    ? table_styles.no_csprole
                    : null
                }
              />
            }
          />
        </Card>
        <DetailsDrawer
          isDetailsDrawerVisible={isDetailsDrawerVisible}
          onDetailsDrawerClose={onDetailsDrawerClose}
          details={selectedRecord}
        />
      </Fragment>
    </PageContainer>
  );
};

export default connect(({ settings, kz_account, brt_children, brt_account, authority }) => ({
  settings,
  kz_account,
  brt_children,
  brt_account,
  authority,
}))(DFRebuilds);
