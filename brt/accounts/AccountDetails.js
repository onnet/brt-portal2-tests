import React, { useEffect, useState, Fragment } from 'react';
import * as _ from 'lodash';
import { useIntl, connect } from 'umi';
import funReactJson from 'onnet-portal/core/components/info_details';
import { InfoCircleOutlined } from '@ant-design/icons';
import { Table, Button, Card, Tag } from 'antd';

import { cardProps } from 'onnet-portal/core/utils/props';
import styles from './style.less';
import AccountDetailsDrawer from '../components/AccountDetailsDrawer';

const AccountDetails = (props) => {
  const { dispatch, kz_account, child_account, brt_child_account } = props;
  const { formatMessage } = useIntl();
  const [isAccountDetailsDrawerVisible, setIsAccountDetailsDrawerVisible] = useState(false);

  useEffect(() => {
    if (kz_account.data) {
      dispatch({
        type: 'kz_children/refresh',
        payload: { account_id: kz_account.data.id },
      });
    }
  }, [kz_account, brt_child_account]);

  const tableDataName = [
    {
      key: '2',
      name: formatMessage({
        id: 'brt.Full_name',
        defaultMessage: 'Full name',
      }),
      value: _.get(brt_child_account, 'data.mdm_stakeholder.fullname', null),
    },
  ];
  const tableDataINN = _.get(brt_child_account, 'data.mdm_stakeholder.accounting_code', null)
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
          value: `${_.get(
            brt_child_account,
            'data.mdm_stakeholder.accounting_code',
            null,
          )} / ${_.get(brt_child_account, 'data.mdm_stakeholder.kpp', null)}`,
        },
      ]
    : [];
  const tableDataTaxNumber = brt_child_account.data?.mdm_stakeholder?.tax_number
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
          value: `${_.get(brt_child_account, 'data.mdm_stakeholder.tax_number', null)} / ${_.get(
            brt_child_account,
            'data.mdm_stakeholder.registration_number',
            null,
          )}`,
        },
      ]
    : [];
  const tableDataComment = brt_child_account?.data?.comment
    ? [
        {
          key: '3',
          name: formatMessage({ id: 'reseller_portal.Comment', defaultMessage: 'Comment' }),
          value: brt_child_account.data.comment,
        },
      ]
    : [];
  const tableDataTags =
    brt_child_account?.data?.tags.length > 0
      ? [
          {
            key: '3',
            name: formatMessage({ id: 'core.Tags', defaultMessage: 'Tags' }),
            value: brt_child_account.data?.tags.map((tag) => (
              <Tag key={`tagkey${tag}`} color="red">
                {tag}
              </Tag>
            )),
          },
        ]
      : [];

  const tableData = [
    ...tableDataName,
    ...tableDataINN,
    ...tableDataTaxNumber,
    ...tableDataComment,
    ...tableDataTags,
  ];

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

  const onAccountDetailsDrawerClose = () => {
    console.log('Drawer closing');
    dispatch({
      type: 'brt_child_account/refresh',
      payload: { account_id: child_account.data.id },
    });
    setIsAccountDetailsDrawerVisible(false);
  };

  return (
    <Card hoverable className={styles.card} {...cardProps}>
      <Card.Meta
        title={
          <Fragment>
            {formatMessage({
              id: 'reseller_portal.account_details',
              defaultMessage: 'Account details',
            })}
            <Button type="link" onClick={() => setIsAccountDetailsDrawerVisible(true)}>
              <InfoCircleOutlined />
            </Button>
          </Fragment>
        }
        description={
          <Fragment>
            <Table
              key="accountdetailsstable"
              rowKey={() => `details_$(record.id}`}
              dataSource={tableData}
              columns={columns}
              pagination={false}
              showHeader={false}
              size="small"
            />
            <AccountDetailsDrawer
              isAccountDetailsDrawerVisible={isAccountDetailsDrawerVisible}
              onAccountDetailsDrawerClose={onAccountDetailsDrawerClose}
            />
          </Fragment>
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
)(AccountDetails);
