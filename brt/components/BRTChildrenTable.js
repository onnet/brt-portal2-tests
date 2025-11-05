import HeaderSearch from '@/pages/brt-portal/components/HeaderSearch';
import gh_styles from '@/pages/brt-portal/components/HeaderSearch/globhead.less';
import styles from '@/pages/brt-portal/style.less';
import { cardProps } from '@/pages/brt-portal/utils/props';
import { gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import { EditOutlined, InfoCircleOutlined, IssuesCloseOutlined } from '@ant-design/icons';
import { Button, Card, Switch, Table, Tag, Tooltip } from 'antd';
import * as _ from 'lodash';
import numeral from 'numeral';
import { Fragment, useEffect, useState } from 'react';
import Moment from 'react-moment';
import { useMediaQuery } from 'react-responsive';
import { connect, getDvaApp, history, useIntl } from 'umi';
import brtChildDocCommentModal from '../components/brtChildDocCommentModal';
import AccountDetailsDrawer from './AccountDetailsDrawer';
import table_styles from './BRTChildrenTable.less';

const ResellerChildrenTable = (props) => {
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
  const [isAccountDetailsDrawerVisible, setIsAccountDetailsDrawerVisible] = useState(false);
  const [selectedAccountId, setSelectedAccountId] = useState(false);

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });

  useEffect(() => {
    if (brt_children?.data) {
      setDataSourceLoading(true);
      setDataSales(brt_children.data);
      setDataSource(brt_children.data);
      setDataSourceLoading(false);
    }
  }, [brt_children, authority]);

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
      dataIndex: 'tags',
      key: 'tags',
      width: '7%',
      align: 'center',
      sorter: (a, b) => {
        if (a.tags && b.tags) {
          return a.tags.length - b.tags.length;
        }
        if (a.tags) {
          return 1;
        }
        if (b.tags) {
          return -1;
        }
        return 0;
      },
      render: (text, record) =>
        record.tags ? (
          <Fragment>
            {' '}
            {record.tags.map((tag) => (
              <Tag key={`tagkey${tag}`} color="red">
                {tag}
              </Tag>
            ))}
          </Fragment>
        ) : null,
      responsive: ['md'],
    },
    {
      title: formatMessage({ id: 'reseller_portal.account_name', defaultMessage: 'Account name' }),
      dataIndex: 'name',
      key: 'name',
      width: '45%',
      ellipsis: true,
      render: (text, record) => (
        <Button
          size="small"
          type="link"
          onClick={() => {
            getDvaApp()._store.dispatch({
              type: 'child_account/refresh',
              payload: { account_id: record.id },
            });
            getDvaApp()._store.dispatch({
              type: 'brt_child_account/refresh',
              payload: { account_id: record.id },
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
    //    {
    //      title: formatMessage({ id: 'reseller_portal.contract', defaultMessage: 'Contract' }),
    //      dataIndex: 'contract',
    //      key: 'contract',
    //      align: 'left',
    //      render: (text, record) => <>{record.contract_name}</>,
    //      responsive: ['lg'],
    //    },
    //    {
    //      title: formatMessage({ id: 'core.date', defaultMessage: 'Date' }),
    //      dataIndex: 'date',
    //      key: 'date',
    //      align: 'center',
    //      sorter: (a, b) => {
    //        if (a.contract_ts && b.contract_ts) {
    //          return a.contract_ts - b.contract_ts;
    //        }
    //        if (a.contract_ts) {
    //          return 1;
    //        }
    //        if (b.contract_ts) {
    //          return -1;
    //        }
    //        return 0;
    //      },
    //      render: (text, record) => {
    //        if (record.contract_ts) {
    //          return <Moment format="DD-MM-YYYY">{gregorianToDate(record.contract_ts)}</Moment>;
    //        }
    //        return null;
    //      },
    //      filters: [
    //        {
    //          text: '2020',
    //          value: '2020',
    //        },
    //        {
    //          text: '2021',
    //          value: '2021',
    //        },
    //      ],
    //      onFilter: (value, record) => {
    //        const yearBegin = dateToGregorian(new Date(`${value}-01-01`));
    //        const yearEnd = dateToGregorian(new Date(`${value}-12-31`));
    //        const result = record.contract_ts > yearBegin && record.contract_ts < yearEnd;
    //        return result;
    //      },
    //      responsive: ['lg'],
    //    },
    {
      title: <>{formatMessage({ id: 'reseller_portal.sale', defaultMessage: 'Sale' })}</>,
      dataIndex: 'sale',
      key: 'sale',
      align: 'left',
      sorter: (a, b) => {
        if (a.latest_fees_ts && b.latest_fees_ts) {
          return a.latest_fees_ts - b.latest_fees_ts;
        }
        if (a.latest_fees_ts) {
          return 1;
        }
        if (b.latest_fees_ts) {
          return -1;
        }
        return 0;
      },
      sortDirections: ['descend', 'ascend', 'descend'],
      defaultSortOrder: 'descend',
      render: (text, record) => (
        <>
          <Button
            size="small"
            type="link"
            onClick={() => {
              getDvaApp()._store.dispatch({
                type: 'child_account/refresh',
                payload: { account_id: record.id },
              });
              getDvaApp()._store.dispatch({
                type: 'brt_child_account/refresh',
                payload: { account_id: record.id },
              });
              history.push('/int/brt/services_provided');
              window.scrollTo({
                top: 0,
                left: 0,
                behavior: 'smooth',
              });
            }}
          >
            {record.latest_fees_ts ? (
              <Moment format="DD-MM-YYYY" style={{ paddingRight: '0.3em' }}>
                {gregorianToDate(record.latest_fees_ts)}
              </Moment>
            ) : null}{' '}
            ({numeral(record.latest_fees_summ_money).format('0,0.00').replace(/,/g, ' ')}{' '}
            {formatMessage({ id: 'reseller_portal.rub_short', defaultMessage: 'rub' })})
          </Button>
          {record?.latest_fees_manually_corrected ? (
            <Tooltip
              placement="bottom"
              title={formatMessage({
                id: 'core.manually_corrected',
                defaultMessage: 'manually corrected',
              })}
              color={settings.primaryColor}
            >
              <IssuesCloseOutlined style={{ color: settings.primaryColor }} />
            </Tooltip>
          ) : null}
        </>
      ),
    },
    {
      title: <>{formatMessage({ id: 'core.Balance', defaultMessage: 'Balance' })}</>,
      dataIndex: 'balance',
      key: 'balance',
      align: 'center',
      render: (text, record) => {
        if (record.latest_fees_contract_id && record.current_balance) {
          const balance =
            record.current_balance[record.latest_fees_contract_id]?.data?.credit -
            record.current_balance[record.latest_fees_contract_id]?.data?.debit;
          return (
            <span style={balance < 0 ? { color: settings.primaryColor } : null}>
              {numeral(balance).format('0,0.00').replace(/,/g, ' ')}
            </span>
          );
        } else {
          return null;
        }
      },
      sorter: (a, b) => {
        if (
          a.latest_fees_contract_id &&
          a.current_balance &&
          b.latest_fees_contract_id &&
          b.current_balance
        ) {
          const Abalance =
            a.current_balance[a.latest_fees_contract_id]?.data?.credit -
            a.current_balance[a.latest_fees_contract_id]?.data?.debit;
          const Bbalance =
            b.current_balance[b.latest_fees_contract_id]?.data?.credit -
            b.current_balance[b.latest_fees_contract_id]?.data?.debit;
          return Abalance - Bbalance;
        }
        if (
          a.latest_fees_contract_id &&
          a.current_balance &&
          a.current_balance[a.latest_fees_contract_id]?.data?.credit
        ) {
          return 1;
        }
        if (
          b.latest_fees_contract_id &&
          b.current_balance &&
          b.current_balance[b.latest_fees_contract_id]?.data?.credit
        ) {
          return -1;
        }
        return 0;
      },
      sortDirections: ['descend', 'ascend', 'descend'],
      filters: [
        {
          text: 'Ненулевой',
          value: 'not_null_or_zero',
        },
        {
          text: 'Отрицательный',
          value: 'negative',
        },
        //   {
        //     text: 'Мусор',
        //     value: 'trash',
        //   },
      ],
      onFilter: (value, record) => {
        if (record.latest_fees_contract_id && record.current_balance) {
          if (value === 'not_null_or_zero') {
            if (!record.current_balance[record.latest_fees_contract_id]?.data?.credit) return false;
            if (!record.current_balance[record.latest_fees_contract_id]?.data?.debit) return false;
            const balance =
              record.current_balance[record.latest_fees_contract_id]?.data?.credit -
              record.current_balance[record.latest_fees_contract_id]?.data?.debit;
            if (balance === 0) return false;
            return true;
          } else if (value === 'negative') {
            if (!record.current_balance[record.latest_fees_contract_id]?.data?.credit) return false;
            if (!record.current_balance[record.latest_fees_contract_id]?.data?.debit) return false;
            const balance =
              record.current_balance[record.latest_fees_contract_id]?.data?.credit -
              record.current_balance[record.latest_fees_contract_id]?.data?.debit;
            if (balance >= 0) return false;
            return true;
          } else if (value === 'trash') {
            if (!record.current_balance[record.latest_fees_contract_id]?.data?.credit) return true;
            if (!record.current_balance[record.latest_fees_contract_id]?.data?.debit) return true;
            return false;
          } else {
            return true;
          }
        } else {
          return false;
        }
      },
    },
    {
      title: formatMessage({ id: 'reseller_portal.Comment', defaultMessage: 'Comment' }),
      dataIndex: 'comment',
      key: 'comment',
      align: 'center',
      //      ellipsis: true,
      render: (text, record) => (
        <Tooltip
          placement="bottom"
          title={record?.comment}
          arrow={{ pointAtCenter: true }}
          color={settings.primaryColor}
        >
          {record?.comment?.substring(0, 13)}
          <EditOutlined
            style={{ color: settings.primaryColor, paddingLeft: '0.5em' }}
            onClick={(event) => {
              console.log('event', event);
              const result = dataSource.find(({ id }) => id === record.id);
              console.log('result', result.comment);
              brtChildDocCommentModal(result, kz_account.data.id);
            }}
          />
        </Tooltip>
      ),
      responsive: ['lg'],
    },
    //  ];
    //  const cols_plus = [
    {
      //      title: 'Details',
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
            setSelectedAccountId(record.id);
            setIsAccountDetailsDrawerVisible(true);
          }}
        />
      ),
      //      responsive: ['lg'],
    },
  ];

  //  const columns = authority?.currentAuthority?.includes('show_tech_details')
  //    ? cols_base.concat(cols_plus)
  //    : cols_base;

  const onAccountDetailsDrawerClose = () => {
    setIsAccountDetailsDrawerVisible(false);
  };

  return (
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
              showSorterTooltip={false}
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
              scroll={{ x: true }}
            />
          }
        />
      </Card>
      <AccountDetailsDrawer
        isAccountDetailsDrawerVisible={isAccountDetailsDrawerVisible}
        onAccountDetailsDrawerClose={onAccountDetailsDrawerClose}
        selectedAccountId={selectedAccountId}
      />
    </Fragment>
  );
};

export default connect(({ settings, kz_account, brt_children, brt_account, authority }) => ({
  settings,
  kz_account,
  brt_children,
  brt_account,
  authority,
}))(ResellerChildrenTable);
