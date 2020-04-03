import React, { useState, useEffect, Fragment } from 'react';
import { connect } from 'dva';
import * as _ from 'lodash';
import { formatMessage } from 'umi-plugin-react/locale';
import { parsePhoneNumberFromString, findNumbers, findPhoneNumbersInText } from 'libphonenumber-js';
import Moment from 'react-moment';
import funReactJson from '@/pages/onnet-portal/core/components/info_details';
import { InfoCircleOutlined } from '@ant-design/icons';
import { Table, Button, Card, Tag } from 'antd';

import styles from './style.less';
import { resellerStatus } from '@/pages/onnet-portal/core/services/kazoo';
import { runAndDispatch } from '@/pages/onnet-portal/core/utils/subroutine';
import { cardProps } from '@/pages/onnet-portal/core/utils/props';
import { zbrtContacts } from '@/pages/brt-portal/services/zbrt';

const AccountContacts = props => {
  const [dataSource, setDataSource] = useState([]);

  const { dispatch, settings, kz_account, child_account, brt_child_account } = props;

  useEffect(() => {
    if (_.get(child_account, 'data')) {
      zbrtContacts({
        account_id: child_account.data.id,
        method: 'GET',
      })
        .then(resp => {
            setDataSource(resp);
            console.log(`zbrtContacts child_account.data.id: ${child_account.data.id} resp: `, resp);
          }
        )
        .catch(() => console.log('Oops errors!'));
    }
  }, [child_account]);


  const columns = [
    {
      title: formatMessage({id: 'core.Full_name', defaultMessage: 'Full name'}),
      key: 'name',
      render: (text, record) => (
	     <span>{record.contact.name}</span>
      ),
    },
    {
      title: formatMessage({id: 'core.Position', defaultMessage: 'Position'}),
      key: 'position',
      render: (text, record) => (
	     <span>{record.contact.position}</span>
      ),
      align: 'center',
    },
    {
      title: formatMessage({id: 'core.Phone', defaultMessage: 'Phone'}),
      key: 'phone',
      render: (text, record, index) =>
        record.contact.phone.concat(record.contact.work_phone).map(phone => {
        const phoneNumber = findPhoneNumbersInText(phone,'RU');
	return (
            <Tag
              key={`${index}tagkey${phone.replace(/[^A-Za-z0-9]/g, '')}`}
              color={settings.primaryColor}
              style={{ marginRight: '0.5em' }}
            >
              {phoneNumber.length > 0 ? phoneNumber[0].number.format("NATIONAL") : phone}
            </Tag>
          );
        }),
      align: 'center',
    },
    {
      title: formatMessage({id: 'core.Email', defaultMessage: 'Email'}),
      key: 'email',
      align: 'center',
      render: (text, record, index) =>
	record.contact.email.map(email => (
            <Tag
              key={`${index}tagkey${email.replace(/[^A-Za-z0-9]/g, '')}`}
              color={settings.primaryColor}
              style={{ marginRight: '0.5em' }}
            >
              {email}
            </Tag>
          ))
    },
  ];

  return (
    <Card hoverable className={styles.card} {...cardProps}>
      <Card.Meta
        title={
            formatMessage({
              id: 'core.Contacts',
              defaultMessage: 'Contacts',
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
  ({ settings, kz_login, kz_account, kz_children, child_account, brt_child_account }) => ({
    settings,
    kz_login,
    kz_account,
    kz_children,
    child_account,
    brt_child_account,
  }),
)(AccountContacts);
