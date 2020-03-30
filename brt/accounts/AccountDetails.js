import React, { useEffect, Fragment } from 'react';
import { connect } from 'dva';
import * as _ from 'lodash';
import { formatMessage } from 'umi-plugin-react/locale';
import funReactJson from '@/pages/onnet-portal/core/components/info_details';
import { InfoCircleOutlined } from '@ant-design/icons';
import { Table, Button, Card } from 'antd';

import styles from './style.less';
import { resellerStatus } from '@/pages/onnet-portal/core/services/kazoo';
import { runAndDispatch } from '@/pages/onnet-portal/core/utils/subroutine';
import { cardProps } from '@/pages/onnet-portal/core/utils/props';
import { zbrtContainers } from '@/pages/brt-portal/services/zbrt';

const AccountDetails = props => {
  const { dispatch, kz_account, child_account, brt_child_account } = props;

  useEffect(() => {
    if (kz_account.data) {
      dispatch({
        type: 'kz_children/refresh',
        payload: { account_id: kz_account.data.id },
      });
    }
  }, [kz_account]);

  if (_.get(child_account, 'data')) {
    zbrtContainers({
      account_id: kz_account.data.id,
      forwarder_id: child_account.data.id,
      method: 'GET',
    })
      .then(resp =>
        console.log(`zbrtContainers child_account.data.id: ${child_account.data.id} resp: `, resp),
      )
      .catch(() => console.log('Oops errors!'));
  }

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
      })} /
	     ${formatMessage({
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

  return (
    <Card hoverable className={styles.card} {...cardProps}>
      <Card.Meta
        title={
          <Fragment>
            {formatMessage({
              id: 'reseller_portal.account_details',
              defaultMessage: 'Account details',
            })}
            <Button type="link" onClick={() => funReactJson(_.omit(child_account, 'auth_token'))}>
              <InfoCircleOutlined />
            </Button>
          </Fragment>
        }
        description={
          <Table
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

export default connect(
  ({ kz_login, kz_account, kz_children, child_account, brt_child_account }) => ({
    kz_login,
    kz_account,
    kz_children,
    child_account,
    brt_child_account,
  }),
)(AccountDetails);
