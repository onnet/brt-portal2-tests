import { Card, Switch, Table } from 'antd';
import dayjs from 'dayjs';
import * as _ from 'lodash';
import numeral from 'numeral';
import { Fragment, useEffect, useState } from 'react';
import Moment from 'react-moment';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';

import HeaderSearch from '@/pages/brt-portal/components/HeaderSearch';
import gh_styles from '@/pages/brt-portal/components/HeaderSearch/globhead.less';
import { zbrtsAPPI } from '@/pages/brt-portal/services/zbrt';
import styles from '@/pages/brt-portal/style.less';
import { cardProps } from '@/pages/brt-portal/utils/props';
import { dateToGregorian, gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import AddInvoice from './AddInvoice';
import DownloadAPPIDoc from './DownloadAPPIDoc';

const Invoices = (props) => {
  const [isPaginated, setIsPaginated] = useState({ position: 'bottom' });
  const [dataSource, setDataSource] = useState([]);
  const [dataInvoices, setDataInvoices] = useState([]);
  const [dataSourceLoading, setDataSourceLoading] = useState(false);
  const [createdFrom] = useState(dayjs().subtract(13, 'weeks').startOf('day'));
  const [createdTo] = useState(dayjs().endOf('day'));

  const { kz_account, brt_account } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  useEffect(() => {
    if (kz_account.data && brt_account.data) loadInvoices();
  }, [kz_account, brt_account]);

  function loadInvoices() {
    setDataSourceLoading(true);
    setDataInvoices([]);
    setDataSource([]);
    zbrtsAPPI({
      account_id: kz_account.data.id,
      created_from: dateToGregorian(createdFrom.add(3, 'hours').toDate()),
      created_to: dateToGregorian(createdTo.add(3, 'hours').toDate()),
      method: 'GET',
    })
      .then((resp) => {
        console.log('zbrtsAPPI resp: ', resp);
        setDataInvoices(resp.data);
        setDataSource(resp.data);
        setDataSourceLoading(false);
      })
      .catch(() => console.log('Oops zbrtsAPPI errors!'));
  }

  const onSearchChange = (value) => {
    console.log('Value: ', value);
    if (value.length > 1) {
      const searchRes = _.filter(dataInvoices, (o) =>
        _.includes(_.toString(Object.values(o)).toLowerCase(), value.toLowerCase()),
      );
      setDataSource(searchRes);
    } else {
      setDataSource(dataInvoices);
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
      render: (text) => <Moment format="YYYY-MM-DD">{gregorianToDate(text)}</Moment>,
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
      dataIndex: 'ippi_number',
      key: 'ippi_number',
      align: 'center',
      width: '8em',
    },
    {
      title: formatMessage({ id: 'core.Amount', defaultMessage: 'Amount' }),
      dataIndex: 'amount',
      key: 'amount',
      align: 'center',
      width: '9em',
      render: (text) => numeral(text).format('0,0.00').replace(/,/g, ' '),
    },
    {
      title: formatMessage({ id: 'core.Payment_purpose', defaultMessage: 'Payment purpose' }),
      dataIndex: 'service_description',
      key: 'service_description',
      align: 'center',
      ellipsis: true,
    },
    {
      key: 'download_proforma_invoice',
      align: 'center',
      render: (text, record) => (
        <DownloadAPPIDoc account_id={kz_account?.data?.id} doc_id={record?.id} />
      ),
    },
  ];

  return (
    <Card hoverable className={styles.card} {...cardProps}>
      <Card.Meta
        title={
          <Fragment>
            {!isSmallDevice
              ? formatMessage({
                  id: 'core.AdvanceInvoices',
                  defaultMessage: 'Advance invoices',
                })
              : null}
            <AddInvoice
              className={`${gh_styles.action} ${gh_styles.search}`}
              style={{ marginLeft: '1em', display: 'inline-flex' }}
              loadInvoices={loadInvoices}
            />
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
  );
};

export default connect(({ kz_account, brt_account }) => ({
  kz_account,
  brt_account,
}))(Invoices);
