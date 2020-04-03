import React, { useState, useEffect, Fragment } from 'react';
import { connect } from 'dva';
import * as _ from 'lodash';
import { formatMessage } from 'umi-plugin-react/locale';
import Moment from 'react-moment';
import funReactJson from '@/pages/onnet-portal/core/components/info_details';
import { InfoCircleOutlined } from '@ant-design/icons';
import { Table, Button, Card } from 'antd';

import styles from './style.less';
import { resellerStatus } from '@/pages/onnet-portal/core/services/kazoo';
import { runAndDispatch } from '@/pages/onnet-portal/core/utils/subroutine';
import { cardProps } from '@/pages/onnet-portal/core/utils/props';
import { zbrtContracts } from '@/pages/brt-portal/services/zbrt';

const AccountContracts = props => {
  const [dataSource, setDataSource] = useState([]);

  const { dispatch, kz_account, child_account, brt_child_account } = props;

  useEffect(() => {
    if (_.get(child_account, 'data')) {
      zbrtContracts({
        account_id: child_account.data.id,
        method: 'GET',
      })
        .then(resp => {
            setDataSource(resp);
            console.log(`zbrtContracts child_account.data.id: ${child_account.data.id} resp: `, resp);
          }
        )
        .catch(() => console.log('Oops errors!'));
    }
  }, [child_account]);


  const columns = [
    {
      title: formatMessage({id: 'core.Number', defaultMessage: 'Number'}),
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: formatMessage({id: 'core.Contract_period', defaultMessage: 'Contract period'}),
      dataIndex: 'contract_period',
      key: 'contract_period',
      render: (text, record) => (
        <Fragment>
          <Moment format="YYYY-MM-DD">{record.date_begin}</Moment>
          {' - '}
          <Moment format="YYYY-MM-DD">{record.date_end}</Moment>
        </Fragment>
      ),
      align: 'center',
    },
    {
      title: formatMessage({id: 'core.Type', defaultMessage: 'Type'}),
      dataIndex: 'type',
      key: 'type',
      align: 'center',
    },
    {
      title: formatMessage({id: 'core.Status', defaultMessage: 'Status'}),
      dataIndex: 'status',
      key: 'status',
      align: 'center',
    },
  ];

  return (
    <Card hoverable className={styles.card} {...cardProps}>
      <Card.Meta
        title={
            formatMessage({
              id: 'core.Contracts',
              defaultMessage: 'Contracts',
            })
        }
        description={
          <Table
            dataSource={dataSource.data}
            columns={columns}
            pagination={false}
            showHeader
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
)(AccountContracts);
