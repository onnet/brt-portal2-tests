import { zbrtContracts } from '@/pages/brt-portal/services/zbrt';
import { cardProps } from '@/pages/brt-portal/utils/props';
import { gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import { DownOutlined, UpOutlined } from '@ant-design/icons';
import { Card, Table } from 'antd';
import * as _ from 'lodash';
import numeral from 'numeral';
import { Fragment, useEffect, useState } from 'react';
import Moment from 'react-moment';
import { connect, useIntl } from 'umi';
import BRTChildContractDetailsDrawer from '../components/brt-child-contract-details-drawer';
import DownloadDailyFeeDoc from '../components/download-daily-fee-doc';
import styles from '../style.less';

const AccountContracts = (props) => {
  const [dataSource, setDataSource] = useState([]);
  const [isBRTChildContractDetailsDrawerVisible, setIsBRTChildContractDetailsDrawerVisible] =
    useState(false);
  const [selectedContract, setSelectedContract] = useState(false);

  const { formatMessage } = useIntl();

  const { settings, child_account } = props;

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
      title: formatMessage({ id: 'core.num_tp', defaultMessage: '#TP' }),
      dataIndex: 'num_tp',
      key: 'num_tp',
      align: 'center',
      responsive: ['lg'],
    },
    {
      title: formatMessage({ id: 'core.Status', defaultMessage: 'Status' }),
      dataIndex: 'status',
      key: 'contract_status',
      align: 'center',
      responsive: ['lg'],
      hidden: true,
    },
    {
      title: formatMessage({ id: 'core.Balance', defaultMessage: 'Balance' }),
      dataIndex: 'balance',
      key: 'contract_balance',
      render: (text, record, _index) => (
        <>
          <span
            style={
              record.current_balance_jobj?.credit - record.current_balance_jobj?.debit < 0
                ? { color: settings.primaryColor }
                : null
            }
          >
            {numeral(record.current_balance_jobj?.credit - record.current_balance_jobj?.debit)
              .format('0,0.00')
              .replace(/,/g, ' ')}{' '}
          </span>
        </>
      ),
      align: 'center',
    },
  ];

  const onBRTChildContractDetailsDrawerClose = () => {
    setIsBRTChildContractDetailsDrawerVisible(false);
  };

  const expandedRowRender = (record) => {
    console.log(`expandedRowTable ${record?.id} record: `, record?.fees);
    console.log('expandedRowTable record.id: ', record?.id);
    console.log('expandedRowTable record: ', record);
    console.log('expandedRowTable record.manual_discounts: ', record?.manual_discounts);
    const cols = [
      {
        title: formatMessage({ id: 'core.Date', defaultMessage: 'Date' }),
        dataIndex: 'date',
        key: 'date',
        render: (text, record) =>
          record?.doc_date_iso ? (
            <Moment format="YYYY-MM-DD">{record?.doc_date_iso}</Moment>
          ) : (
            <Moment format="YYYY-MM-DD">{gregorianToDate(record?.doc_date)}</Moment>
          ),
      },
      {
        title: formatMessage({ id: 'core.InvoiceNumber', defaultMessage: 'Invoice #' }),
        dataIndex: 'number',
        key: 'number',
        align: 'center',
        render: (text, expanded_record) => expanded_record?.paymentwriteoff_msg?.number,
      },
      {
        title: formatMessage({ id: 'core.Amount', defaultMessage: 'Amount' }),
        dataIndex: 'summ_money',
        key: 'summ_money',
        align: 'center',
        render: (text, expanded_record) =>
          expanded_record.summ_money
            ? numeral(expanded_record.summ_money).format('0,0.00').replace(/,/g, ' ')
            : numeral(text).format('0,0.00').replace(/,/g, ' '),
      },
      {
        title: formatMessage({ id: 'core.Debt', defaultMessage: 'Debt' }),
        dataIndex: 'debt_balance',
        key: 'debt_balance',
        align: 'center',
        render: (text, expanded_record) => (
          <span style={expanded_record.debt_balance > 0 ? { color: settings.primaryColor } : null}>
            {expanded_record.debt_balance
              ? numeral(expanded_record.debt_balance).format('0,0.00').replace(/,/g, ' ')
              : numeral(text).format('0,0.00').replace(/,/g, ' ')}
          </span>
        ),
      },
      {
        title: formatMessage({ id: 'core.ServicesReport', defaultMessage: 'Services report' }),
        dataIndex: 'account_services_report',
        key: 'account_services_report',
        align: 'center',
        render: (text, record) =>
          record?.docs_attached?.account_services_report ? (
            <span>
              {formatMessage({ id: 'core.number_sign', defaultMessage: '#' })}{' '}
              {record?.docs_attached?.account_services_report?.doc_number}
              <DownloadDailyFeeDoc
                account_id={child_account?.data?.id}
                doc_id={record?.id}
                filename={record?.docs_attached?.account_services_report.doc_id}
              />
            </span>
          ) : null,
      },
    ];
    return (
      <Table
        columns={cols}
        rowKey={(rec) => `agrm_${rec.id}`}
        dataSource={record?.current_balance_jobj?.debts_normalized}
        pagination={false}
        footer={() => <p />}
        bordered
        style={{ margin: '2em' }}
      />
    );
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
              dataSource={dataSource?.data}
              columns={columns}
              pagination={false}
              showHeader
              size="small"
              expandable={{
                expandedRowRender,
                expandIcon: ({ expanded, onExpand, record }) =>
                  record?.current_balance_jobj?.debts_normalized.length > 0 ? (
                    expanded ? (
                      <UpOutlined
                        onClick={(e) => onExpand(record, e)}
                        style={{ color: settings.primaryColor }}
                      />
                    ) : (
                      <DownOutlined
                        onClick={(e) => onExpand(record, e)}
                        style={{ color: settings.primaryColor }}
                      />
                    )
                  ) : null,
                //expandIconColumnIndex: 5,
                EXPAND_COLUMN: 5,
                rowExpandable: (record) =>
                  record?.current_balance_jobj?.debts_normalized.length > 0,
              }}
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

export default connect(({ settings, kz_login, kz_children, child_account }) => ({
  settings,
  kz_login,
  kz_children,
  child_account,
}))(AccountContracts);
