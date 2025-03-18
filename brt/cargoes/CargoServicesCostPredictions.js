import { dateToGregorian, gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import { Table } from 'antd';
import numeral from 'numeral';
import { useEffect, useState } from 'react';
import Moment from 'react-moment';
import { connect, useIntl } from 'umi';

const CargoServicesCostPredictions = (props) => {
  const [fees, setFees] = useState(false);
  const [servicesLoading, setServicesLoading] = useState(false);

  const {
    settings,
    kz_account,
    child_account,
    selectedCargo,
    getLedgersFun,
    predictionDate,
    expDataSourceLoading,
  } = props;

  const { formatMessage } = useIntl();

  useEffect(() => {
    if (kz_account.data) {
      if (child_account.data) {
        setFees(false);
        setServicesLoading(true);
        getLedgersFun({
          account_id: child_account.data.id,
          cargo_id: selectedCargo.id,
          out_ts: predictionDate ? dateToGregorian(predictionDate.toDate()) : null,
          method: 'GET',
        })
          .then((resp) => {
            console.log('getLedgersFun resp: ', resp);
            setFees(
              resp.data.sort(function (a, b) {
                return (
                  (a.metadata?.rate_jobj?.date_start_ts
                    ? a.metadata?.rate_jobj?.date_start_ts
                    : a.period?.start) -
                  (b.metadata?.rate_jobj?.date_start_ts
                    ? b.metadata?.rate_jobj?.date_start_ts
                    : b.period?.start)
                );
              }),
            );
            setServicesLoading(false);
          })
          .catch(() => {
            console.log('Oops errors!');
            setServicesLoading(false);
          });
      }
    }
  }, [kz_account, child_account, selectedCargo, predictionDate]);

  const columns = [
    {
      title: formatMessage({ id: 'core.Service_name', defaultMessage: 'Service' }),
      dataIndex: 'name',
      key: 'name',
      width: '50%',
      render: (text, record) => {
        if (
          record?.metadata?.rate_jobj?.date_start_ts &&
          record?.metadata?.rate_jobj?.date_end_ts
        ) {
          return (
            <span>
              {record?.metadata?.rate_jobj?.name} (
              <Moment format="DD.MM.YYYY">
                {gregorianToDate(record?.metadata?.rate_jobj?.date_start_ts)}
              </Moment>{' '}
              -{' '}
              <Moment format="DD.MM.YYYY">
                {gregorianToDate(record?.metadata?.rate_jobj?.date_end_ts)}
              </Moment>
              ). {record?.metadata?.rate_jobj?.plan_data?.ratedeck_webname}{' '}
            </span>
          );
        } else {
          return (
            <span>
              {record?.metadata?.rate_jobj?.name}.{' '}
              {record?.metadata?.rate_jobj?.plan_data?.ratedeck_webname}
            </span>
          );
        }
      },
    },
    {
      title: formatMessage({ id: 'core.Date', defaultMessage: 'Date' }),
      dataIndex: 'date',
      key: 'date',
      align: 'center',
      render: (text, record) =>
        record?.metadata?.service_ts ? (
          <Moment format="DD.MM.YYYY">{gregorianToDate(record.metadata?.service_ts)}</Moment>
        ) : (
          <Moment format="DD.MM.YYYY">{gregorianToDate(record.period?.start)}</Moment>
        ),
    },
    {
      title: formatMessage({ id: 'core.Rate', defaultMessage: 'Rate' }),
      dataIndex: 'rate',
      key: 'rate',
      align: 'center',
      render: (text, record) => record.metadata.rate_jobj.rate,
    },
    {
      title: formatMessage({ id: 'core.Quantity', defaultMessage: 'Quantity' }),
      dataIndex: 'quantity',
      key: 'quantity',
      align: 'center',
      render: (text, record) =>
        record.metadata.days_amount ? (
          <div>
            {record.usage.quantity}
            <small>
              {' '}
              ({record.metadata.effective_load_volume} * {record.metadata.days_amount})
            </small>
          </div>
        ) : (
          record.usage.quantity
        ),
    },
    {
      title: formatMessage({ id: 'core.Amount', defaultMessage: 'Amount' }),
      dataIndex: 'amount',
      key: 'amount',
      align: 'center',
      render: (text, record) =>
        numeral(Math.abs(record.amount / 10000))
          .format('0,0.00')
          .replace(/,/g, ' '),
    },
  ];

  return (
    <Table
      rowKey={(record) => record.source?.id + record.metadata?.rate_jobj?.nomenclature_key}
      dataSource={fees}
      loading={servicesLoading || expDataSourceLoading}
      columns={columns}
      pagination={false}
      showHeader
      size="small"
      summary={(pageData) => {
        console.log('pageData: ', pageData);
        let totalLedgers = 0;
        pageData.forEach((ledgerObj) => {
          totalLedgers += ledgerObj.amount;
        });
        return (
          <Table.Summary fixed>
            <Table.Summary.Row>
              <Table.Summary.Cell index={0} colSpan={4} align="right">
                Итого:
              </Table.Summary.Cell>
              <Table.Summary.Cell index={5} colSpan={1} align="center">
                {numeral(Math.abs(totalLedgers / 10000))
                  .format('0,0.00')
                  .replace(/,/g, ' ')}
              </Table.Summary.Cell>
            </Table.Summary.Row>
          </Table.Summary>
        );
      }}
    />
  );
};

export default connect(({ settings, kz_account, child_account }) => ({
  settings,
  kz_account,
  child_account,
}))(CargoServicesCostPredictions);
