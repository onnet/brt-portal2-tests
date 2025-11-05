import { Card, Switch, Table } from 'antd';
import dayjs from 'dayjs';
import * as _ from 'lodash';
import { Fragment, useEffect, useState } from 'react';
import Moment from 'react-moment';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';

import HeaderSearch from '@/pages/brt-portal/components/header-search';
import gh_styles from '@/pages/brt-portal/components/header-search/globhead.less';
import { bp1cPayments } from '@/pages/brt-portal/services/zbrt';
import styles from '@/pages/brt-portal/style.less';
import { cardProps } from '@/pages/brt-portal/utils/props';
import { dateToGregorian } from '@/pages/brt-portal/utils/subroutine';

const Payments = (props) => {
  const [isPaginated, setIsPaginated] = useState({ position: 'bottom' });
  const [dataSource, setDataSource] = useState([]);
  const [dataPayments, setDataPayments] = useState([]);
  const [dataSourceLoading, setDataSourceLoading] = useState(false);

  const { dispatch, kz_account, child_account, brt_child_account } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  useEffect(() => {
    if (kz_account.data) {
      if (child_account.data && brt_child_account.data) setPayments();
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

  function setPayments() {
    setDataSourceLoading(true);
    setDataPayments([]);
    setDataSource([]);
    bp1cPayments({
      account_id: child_account.data.id,
      method: 'GET',
      created_from: dateToGregorian(dayjs().year(2018).month(1).date(1).toDate()),
      created_to: dateToGregorian(dayjs().toDate()),
    })
      .then((resp) => {
        console.log('bp1cPayments resp: ', resp);
        const new_data = resp.data;
        if (resp.data && resp.data.length > 0) {
          for (let i = 0; i < resp.data.length; i++) {
            if (resp.data[i].payment_description && resp.data[i].payment_description.length > 0) {
              for (let j = 0; j < resp.data[i].payment_description.length; j++) {
                new_data[i].payment_description[j].key = (i + 1).toString() + (j + 1).toString();
              }
            }
          }
        }
        setDataPayments(new_data);
        setDataSource(new_data);
        setDataSourceLoading(false);
      })
      .catch(() => console.log('Oops bp1cPayments errors!'));
  }

  const onSearchChange = (value) => {
    console.log('Value: ', value);
    if (value.length > 1) {
      const searchRes = _.filter(dataPayments, (o) =>
        _.includes(_.toString(Object.values(o)).toLowerCase(), value.toLowerCase()),
      );
      setDataSource(searchRes);
    } else {
      setDataSource(dataPayments);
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
      title: formatMessage({ id: 'core.Date', defaultMessage: 'Date' }),
      dataIndex: 'date',
      key: 'date',
      width: '7em',
      render: (text) => <Moment format="YYYY-MM-DD">{text}</Moment>,
      defaultSortOrder: 'descend',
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
    },
    {
      title: formatMessage({ id: 'core.Number', defaultMessage: 'Number' }),
      dataIndex: 'number',
      key: 'number',
      align: 'center',
      width: '8em',
      responsive: ['md'],
    },
    {
      title: formatMessage({ id: 'core.Payment_order', defaultMessage: 'Payment order' }),
      dataIndex: 'payment_order',
      key: 'payment_order',
      align: 'center',
      width: '15em',
      render: (text, record) => (
        <Fragment>
          № {record.inputdoc_number} от <Moment format="YYYY-MM-DD">{record.inputdoc_date}</Moment>
        </Fragment>
      ),
    },
    {
      title: formatMessage({ id: 'core.Amount', defaultMessage: 'Amount' }),
      dataIndex: 'doc_amount',
      key: 'doc_amount',
      align: 'center',
      width: '9em',
      render: (text) => text,
    },
    {
      title: formatMessage({ id: 'core.Payment_purpose', defaultMessage: 'Payment purpose' }),
      dataIndex: 'payment_purpose',
      key: 'payment_purpose',
      align: 'center',
      ellipsis: true,
      responsive: ['md'],
    },
  ];

  const expandedRowRender = (record) => {
    console.log('expandedRowTable record: ', record.payment_description);
    const cols = [
      {
        title: formatMessage({ id: 'core.Reason', defaultMessage: 'Reason' }),
        dataIndex: 'invoice',
        key: 'invoice',
        align: 'center',
      },
      {
        title: formatMessage({ id: 'core.Amount', defaultMessage: 'Amount' }),
        dataIndex: 'settlement_payment',
        key: 'settlement_payment',
        align: 'center',
        render: (text, rec) =>
          rec.settlement_payment ? rec.settlement_payment : rec.payment_amount,
      },
      {
        title: formatMessage({ id: 'core.VAT', defaultMessage: 'VAT' }),
        dataIndex: 'tax_amount',
        key: 'tax_amount',
        align: 'center',
      },
    ];
    return (
      <Table
        columns={cols}
        dataSource={record.payment_description}
        pagination={false}
        footer={() => <p />}
        bordered
        style={{ margin: '2em' }}
        scroll={{ x: true }}
      />
    );
  };

  return (
    <Card hoverable className={styles.card} {...cardProps}>
      <Card.Meta
        title={
          <Fragment>
            {!isSmallDevice
              ? formatMessage({
                  id: 'core.Payments',
                  defaultMessage: 'Payments',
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
            expandable={{ expandedRowRender }}
          />
        }
      />
    </Card>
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
)(Payments);
