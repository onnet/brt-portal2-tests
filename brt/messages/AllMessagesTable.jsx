import React, { useRef, useEffect, useState, Fragment } from 'react';
import Moment from 'react-moment';
import moment from 'moment';
import * as _ from 'lodash';
import numeral from 'numeral';
import { useIntl, connect, getDvaApp, history } from 'umi';
import { InfoCircleOutlined, EditOutlined } from '@ant-design/icons';
import { Card, Button, Table, Switch, Tooltip, Tag } from 'antd';
import { useMediaQuery } from 'react-responsive';
import { gregorianToDate, dateToGregorian } from 'onnet-portal/core/utils/subroutine';
import info_details_fun from 'onnet-portal/core/components/info_details';
import gh_styles from 'onnet-portal/core/components/HeaderSearch/globhead.less';
import styles from 'onnet-portal/core/style.less';
import table_styles from '../components/BRTChildrenTable.less';
import { cardProps } from 'onnet-portal/core/utils/props';
import HeaderSearch from 'onnet-portal/core/components/HeaderSearch';
import brtChildDocCommentModal from '../components/brtChildDocCommentModal';
import AccountDetailsDrawerId from '../components/AccountDetailsDrawerId';

const ResellerChildrenTable = (props) => {
  const { settings, kz_account, brt_children, brt_account, authority } = props;
  const { formatMessage } = useIntl();

  const [isPaginated, setIsPaginated] = useState({ position: 'bottom' });
  const [dataSource, setDataSource] = useState([]);
  const [dataSales, setDataSales] = useState([]);
  const [dataSourceLoading, setDataSourceLoading] = useState(true);
  const [isAccountDetailsDrawerIdVisible, setIsAccountDetailsDrawerIdVisible] = useState(false);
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
      setIsPaginated({ position: 'bottom' });
    } else {
      setIsPaginated(false);
    }
  };

  const tags_filters = brt_account.data?.available_tags.map((tag) => ({ text: tag, value: tag }));

  const columns = [
    {
      title: formatMessage({ id: 'core.date', defaultMessage: 'Date' }),
      dataIndex: 'date',
      key: 'date',
      width: '7%',
      align: 'center',
      sorter: (a, b) => {
        if (a.contract_ts && b.contract_ts) {
          return a.contract_ts - b.contract_ts;
        } else if (a.contract_ts) {
          return 1;
        } else if (b.contract_ts) {
          return -1;
        }
        return 0;
      },
      render: (text, record) => {
        if (record.contract_ts) {
          return <Moment format="DD-MM-YYYY">{gregorianToDate(record.contract_ts)}</Moment>;
        } else {
          return null;
        }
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
        let yearBegin = dateToGregorian(new Date(value + '-01-01'));
        let yearEnd = dateToGregorian(new Date(value + '-12-31'));
        let result = record.contract_ts > yearBegin && record.contract_ts < yearEnd;
        return result;
      },
    },
    {
      title: formatMessage({ id: 'core.Subject', defaultMessage: 'Subject' }),
      dataIndex: 'message_subject',
      key: 'message_subject',
      align: 'center',
    },
    {
      title: formatMessage({ id: 'reseller_portal.account_name', defaultMessage: 'Account name' }),
      dataIndex: 'name',
      key: 'name',
      width: '25%',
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
            history.push('/int/brt/messages');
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
        let result = record.tags?.includes(value);
        return result;
      },
    },
    {
      title: formatMessage({ id: 'core.Sender', defaultMessage: 'Sender' }),
      dataIndex: 'message_sender',
      key: 'message_sender',
      align: 'center',
    },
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
            //            const result = dataSource.find(({ id }) => id === record.id);
            //            console.log('result', result);
            //            info_details_fun(result);
            console.log('record.id: ', record.id);
            setSelectedAccountId(record.id);
            setIsAccountDetailsDrawerIdVisible(true);
          }}
        />
      ),
    },
  ];

  const onAccountDetailsDrawerIdClose = () => {
    setIsAccountDetailsDrawerIdVisible(false);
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
              bordered
              pagination={isPaginated}
              loading={dataSourceLoading}
              size="small"
              style={{ backgroundColor: 'white' }}
              rowClassName={(record) => {
                if (record.roles) {
                  return record.roles.includes('consumer_services_provided')
                    ? null
                    : table_styles.no_csprole;
                }
              }}
            />
          }
        />
      </Card>
      <AccountDetailsDrawerId
        isAccountDetailsDrawerIdVisible={isAccountDetailsDrawerIdVisible}
        onAccountDetailsDrawerIdClose={onAccountDetailsDrawerIdClose}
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
