import React, { Fragment } from 'react';
import * as _ from 'lodash';
import { useIntl, connect } from 'umi';
import funReactJson from 'onnet-portal/core/components/info_details';
import { InfoCircleOutlined } from '@ant-design/icons';
import { Table, Button, Card } from 'antd';
import { cardProps } from 'onnet-portal/core/utils/props';
import styles from './style.less';

const AccountDetails = (props) => {
  const { brt_account } = props;
  const { formatMessage } = useIntl();

  const tableDataName = [
    {
      key: '2',
      name: formatMessage({
        id: 'brt.Full_name',
        defaultMessage: 'Full name',
      }),
      value: _.get(brt_account, 'data.mdm_stakeholder.fullname', null),
    },
  ];

  const tableDataINN = _.get(brt_account, 'data.mdm_stakeholder.accounting_code', null)
    ? [
        {
          key: '3',
          name: `${formatMessage({
            id: 'brt.INN',
            defaultMessage: 'INN',
          })} / ${formatMessage({
            id: 'brt.KPP',
            defaultMessage: 'KPP',
          })}`,
          value: `${_.get(brt_account, 'data.mdm_stakeholder.accounting_code', null)} / ${_.get(
            brt_account,
            'data.mdm_stakeholder.kpp',
            null,
          )}`,
        },
      ]
    : [];
  const tableDataTaxNumber = brt_account.data?.mdm_stakeholder?.tax_number
    ? [
        {
          key: '3',
          name: `${formatMessage({
            id: 'brt.Tax_number',
            defaultMessage: 'Tax number',
          })} / ${formatMessage({
            id: 'brt.Registration_number',
            defaultMessage: 'Registration number',
          })}`,
          value: `${_.get(brt_account, 'data.mdm_stakeholder.tax_number', null)} / ${_.get(
            brt_account,
            'data.mdm_stakeholder.registration_number',
            null,
          )}`,
        },
      ]
    : [];

  const tableData = [...tableDataName, ...tableDataINN, ...tableDataTaxNumber];

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      width: '50%',
    },
    {
      title: 'Value',
      dataIndex: 'value',
      key: 'value',
      //    align: 'center',
    },
  ];

  return (
    <Card key="accountdetailscard" hoverable className={styles.card} {...cardProps}>
      <Card.Meta
        key="accountdetailscardmeta"
        title={formatMessage({
          id: 'reseller_portal.account_details',
          defaultMessage: 'Account details',
        })}
        description={
          <Table
            key="accountdetailsstable"
            rowKey={() => `details_$(record.id}`}
            dataSource={tableData}
            columns={columns}
            pagination={false}
            showHeader={false}
            size="small"
          />
        }
      />
    </Card>
  );
};

export default connect(({ kz_login, brt_account }) => ({
  kz_login,
  brt_account,
}))(AccountDetails);
