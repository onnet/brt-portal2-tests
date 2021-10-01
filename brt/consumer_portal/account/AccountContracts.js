import React, { useState, useEffect, Fragment } from 'react';
import * as _ from 'lodash';
import { useIntl, connect } from 'umi';
import Moment from 'react-moment';
import numeral from 'numeral';
import { Table, Card, Button } from 'antd';
import { InfoCircleOutlined } from '@ant-design/icons';
import { cardProps } from 'onnet-portal/core/utils/props';
import { zbrtContracts } from '@/pages/brt-portal/services/zbrt';
import styles from './style.less';
import AccountRatesDrawer from './AccountRatesDrawer';

const AccountContracts = (props) => {
  const [dataSource, setDataSource] = useState([]);
  const { formatMessage } = useIntl();
  const [isAccountRatesDrawerVisible, setIsAccountRatesDrawerVisible] = useState(false);

  const { kz_account } = props;

  useEffect(() => {
    let isSubscribed = true;
    if (_.get(kz_account, 'data')) {
      zbrtContracts({
        account_id: kz_account.data.id,
        method: 'GET',
      })
        .then((resp) => {
          if (isSubscribed) {
            setDataSource(resp);
            console.log(`zbrtContracts kz_account.data.id: ${kz_account.data.id} resp: `, resp);
          }
        })
        .catch(() => console.log('Oops errors!'));
    }
    return () => {
      isSubscribed = false;
    };
  }, [kz_account]);

  const columns = [
    {
      title: formatMessage({ id: 'core.Number', defaultMessage: 'Number' }),
      dataIndex: 'name',
      key: 'contract_name',
    },
    {
      title: formatMessage({ id: 'core.Contract_period', defaultMessage: 'Contract period' }),
      dataIndex: 'contract_period',
      key: 'contract_period',
      render: (text, record) => (
        <Fragment>
          <Moment format="YYYY-MM-DD">{record.date_begin}</Moment>
          {record.date_end.length === 10 ? (
            <>
              {' - '} <Moment format="YYYY-MM-DD">{record.date_end}</Moment>
            </>
          ) : null}
        </Fragment>
      ),
      align: 'center',
    },
    //    {
    //      title: formatMessage({ id: 'core.Type', defaultMessage: 'Type' }),
    //      dataIndex: 'type',
    //      key: 'contract_type',
    //      align: 'center',
    //      responsive: ['md'],
    //    },
    //    {
    //      title: formatMessage({ id: 'core.Status', defaultMessage: 'Status' }),
    //      dataIndex: 'status',
    //      key: 'contract_status',
    //      align: 'center',
    //      responsive: ['md'],
    //    },
    {
      title: formatMessage({ id: 'core.Balance', defaultMessage: 'Balance' }),
      dataIndex: 'balance',
      key: 'contract_balance',
      render: (text, record) =>
        numeral(record.current_balance_jobj?.credit - record.current_balance_jobj?.debit)
          .format('0,0.00')
          .replace(/,/g, ' '),
      align: 'center',
    },
    {
      title: formatMessage({ id: 'core.Rates', defaultMessage: 'Rates' }),
      dataIndex: 'rates',
      key: 'contract_rates',
      render: () => (
        <Button type="link" onClick={() => setIsAccountRatesDrawerVisible(true)}>
          <InfoCircleOutlined />
        </Button>
      ),
      align: 'center',
    },
  ];

  const onAccountRatesDrawerClose = () => {
    console.log('Drawer closing');
    setIsAccountRatesDrawerVisible(false);
  };

  return (
    <Card key="acctcontractscard" hoverable className={styles.card} {...cardProps}>
      <Card.Meta
        key="acccontractcardmeta13"
        title={formatMessage({
          id: 'core.Contracts',
          defaultMessage: 'Contracts',
        })}
        description={
          <Fragment>
            <Table
              key="contracttable1"
              rowKey={(record) => `agrm_${  record.id}`}
              dataSource={dataSource.data}
              columns={columns}
              pagination={false}
              showHeader
              size="small"
            />
            <AccountRatesDrawer
              isAccountRatesDrawerVisible={isAccountRatesDrawerVisible}
              onAccountRatesDrawerClose={onAccountRatesDrawerClose}
            />
          </Fragment>
        }
      />
    </Card>
  );
};

export default connect(({ kz_login, kz_account }) => ({
  kz_login,
  kz_account,
}))(AccountContracts);
