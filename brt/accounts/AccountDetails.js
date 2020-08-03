import React, { useEffect, useState, Fragment } from 'react';
import * as _ from 'lodash';
import { useIntl, connect } from 'umi';
import funReactJson from 'onnet-portal/core/components/info_details';
import { InfoCircleOutlined } from '@ant-design/icons';
import { Table, Button, Card, Drawer } from 'antd';

import { cardProps } from 'onnet-portal/core/utils/props';
import styles from './style.less';
import AccountDetailsDrawer from './AccountDetailsDrawer';

const AccountDetails = (props) => {
  const { dispatch, kz_account, brt_child_account } = props;
  const { formatMessage } = useIntl();
  const [isAccountDetailsDrawerVisible, setIsAccountDetailsDrawerVisible] = useState(false);

  useEffect(() => {
    if (kz_account.data) {
      dispatch({
        type: 'kz_children/refresh',
        payload: { account_id: kz_account.data.id },
      });
    }
  }, [kz_account]);

  const tableData = [
    {
      key: '2',
      name: formatMessage({
        id: 'brt.Full_name',
        defaultMessage: 'Full name',
      }),
      value: _.get(brt_child_account, 'data.mdm_stakeholder.fullname', null),
    },
    {
      key: '3',
      name: `${formatMessage({
        id: 'brt.INN',
        defaultMessage: 'INN',
      })} / ${formatMessage({
        id: 'brt.KPP',
        defaultMessage: 'KPP',
      })}`,
      value: `${_.get(brt_child_account, 'data.mdm_stakeholder.accounting_code', null)} / ${_.get(
        brt_child_account,
        'data.mdm_stakeholder.kpp',
        null,
      )}`,
    },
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
            <Button
              type="link"
              onClick={() => setIsAccountDetailsDrawerVisible(true)}
            >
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

export default connect(({ kz_login, kz_account, kz_children, brt_child_account }) => ({
  kz_login,
  kz_account,
  kz_children,
  brt_child_account,
}))(AccountDetails);
