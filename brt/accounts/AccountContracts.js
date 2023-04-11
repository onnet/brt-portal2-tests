import { zbrtContracts } from '@/pages/brt-portal/services/zbrt';
import { cardProps } from '@/pages/onnet-portal/core/utils/props';
import { Card, Table } from 'antd';
import * as _ from 'lodash';
import numeral from 'numeral';
import { Fragment, useEffect, useState } from 'react';
import Moment from 'react-moment';
import { connect, useIntl } from 'umi';
import BRTChildContractDetailsDrawer from '../components/BRTChildContractDetailsDrawer';
import styles from './style.less';

const AccountContracts = (props) => {
  const [dataSource, setDataSource] = useState([]);
  const [isBRTChildContractDetailsDrawerVisible, setIsBRTChildContractDetailsDrawerVisible] =
    useState(false);
  const [selectedContract, setSelectedContract] = useState(false);

  const { formatMessage } = useIntl();

  const { child_account } = props;

  useEffect(() => {
    let isSubscribed = true;
    if (_.get(child_account, 'data')) {
      zbrtContracts({
        account_id: child_account.data.id,
        method: 'GET',
      })
        .then((resp) => {
          if (isSubscribed) {
            setDataSource(resp);
            console.log(
              `zbrtContracts child_account.data.id: ${child_account.data.id} resp: `,
              resp,
            );
          }
        })
        .catch(() => console.log('Oops errors!'));
    }
    return () => {
      isSubscribed = false;
    };
  }, [child_account]);

  const columns = [
    {
      title: formatMessage({ id: 'core.Number', defaultMessage: 'Number' }),
      dataIndex: 'name',
      key: 'contract_name',
      render: (text, record) => (
        <span
          onClick={(event) => {
            console.log('event', event);
            console.log('record', record);
            console.log('record.id: ', record.id);
            setSelectedContract(record);
            setIsBRTChildContractDetailsDrawerVisible(true);
          }}
        >
          {text}
        </span>
      ),
    },
    {
      title: formatMessage({ id: 'core.Contract_period', defaultMessage: 'Contract period' }),
      dataIndex: 'contract_period',
      key: 'contract_period',
      render: (text, record) => (
        <Fragment>
          {record.date_begin ? (
            <Moment format="YYYY-MM-DD">{record.date_begin}</Moment>
          ) : (
            <span>... - </span>
          )}
          {record.date_end ? (
            <>
              {' - '} <Moment format="YYYY-MM-DD">{record.date_end}</Moment>
            </>
          ) : (
            <span> - ...</span>
          )}
        </Fragment>
      ),
      align: 'center',
    },
    {
      title: formatMessage({ id: 'core.Type', defaultMessage: 'Type' }),
      dataIndex: 'type',
      key: 'contract_type',
      align: 'center',
      responsive: ['lg'],
    },
    {
      title: formatMessage({ id: 'core.Status', defaultMessage: 'Status' }),
      dataIndex: 'status',
      key: 'contract_status',
      align: 'center',
      responsive: ['lg'],
    },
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
  ];

  const onBRTChildContractDetailsDrawerClose = () => {
    setIsBRTChildContractDetailsDrawerVisible(false);
  };

  return (
    <Fragment>
      <Card hoverable className={styles.card} {...cardProps}>
        <Card.Meta
          key="contractcardmeta1"
          title={formatMessage({
            id: 'core.Contracts',
            defaultMessage: 'Contracts',
          })}
          description={
            <Table
              key="contracttable1"
              rowKey={(record) => `agrm_${record.id}`}
              dataSource={dataSource.data}
              columns={columns}
              pagination={false}
              showHeader
              size="small"
              scroll={{ x: true }}
            />
          }
        />
      </Card>
      <BRTChildContractDetailsDrawer
        isBRTChildContractDetailsDrawerVisible={isBRTChildContractDetailsDrawerVisible}
        onBRTChildContractDetailsDrawerClose={onBRTChildContractDetailsDrawerClose}
        selectedContract={selectedContract}
      />
    </Fragment>
  );
};

export default connect(({ kz_login, kz_children, child_account }) => ({
  kz_login,
  kz_children,
  child_account,
}))(AccountContracts);
