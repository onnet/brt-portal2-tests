import { zbrtFeePredictionsByCnt } from '@/pages/brt-portal/services/zbrt';
import { Table } from 'antd';
import { useEffect, useState } from 'react';
import { connect, useIntl } from 'umi';

const ContainerServicesCostPredictions = (props) => {
  const [fees, setFees] = useState(false);
  const [servicesLoading, setServicesLoading] = useState(false);

  const { settings, kz_account, child_account, selectedContainerId } = props;

  const { formatMessage } = useIntl();

  useEffect(() => {
    if (kz_account.data) {
      if (child_account.data) {
        setFees(false);
        setServicesLoading(true);

        zbrtFeePredictionsByCnt({
          account_id: child_account.data.id,
          cnt_id: selectedContainerId,
          method: 'GET',
        })
          .then((resp) => {
            console.log('zbrtFeePredictionsByCnt resp: ', resp);
            setFees(resp.data);
            setServicesLoading(false);
          })
          .catch(() => console.log('Oops errors!'));
      }
    }
  }, [kz_account, child_account]);

  const columns = [
    {
      title: formatMessage({ id: 'core.Service_name', defaultMessage: 'Service' }),
      dataIndex: 'name',
      key: 'name',
      width: '50%',
      render: (text, record) => {
        return (
          <span>
            {record?.name}. {record?.ratedeck_webname}
          </span>
        );
      },
    },
    {
      title: formatMessage({ id: 'core.Rate', defaultMessage: 'Rate' }),
      dataIndex: 'discounted_rate_money',
      key: 'discounted_rate_money',
      align: 'center',
      render: (text, record) => record.discounted_rate_money,
    },
    {
      title: formatMessage({ id: 'core.Quantity', defaultMessage: 'Quantity' }),
      dataIndex: 'quantity',
      key: 'quantity',
      align: 'center',
      render: (text, record) => record.quantity,
    },
    {
      title: formatMessage({ id: 'core.Amount', defaultMessage: 'Amount' }),
      dataIndex: 'discounted_cost_money',
      key: 'discounted_cost_money',
      align: 'center',
      render: (text, record) => Math.abs(record.discounted_cost_money),
    },
  ];

  return (
    <Table
      dataSource={fees}
      loading={servicesLoading}
      columns={columns}
      pagination={false}
      showHeader
      size="small"
    />
  );
};

export default connect(({ settings, kz_account, child_account }) => ({
  settings,
  kz_account,
  child_account,
}))(ContainerServicesCostPredictions);
