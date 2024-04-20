import { zbrtContactsReq } from '@/pages/brt-portal/services/zbrt';
import { cardProps } from '@/pages/brt-portal/utils/props';
import { Card, Table, Tag, Button, Drawer } from 'antd';
import { findPhoneNumbersInText } from 'libphonenumber-js';
import React, { useEffect, useState } from 'react';
import { connect, useIntl } from 'umi';
import styles from './style.less';

const AccountContactsReq = (props) => {
  const [dataSourceReq, setDataSourceReq] = useState([]);
  const { formatMessage } = useIntl();

  const { settings, child_account } = props;

  let isSubscribed = true;
  useEffect(() => {
    isSubscribed = true;
    if (child_account?.data?.id) {
      setDataSourceStateReq();
    }
    return () => {
      isSubscribed = false;
    };
  }, [child_account]);

  function setDataSourceStateReq() {
    zbrtContactsReq({
      account_id: child_account?.data?.id,
      method: 'GET',
    })
      .then((resp) => {
        if (isSubscribed) {
          setDataSourceReq(resp);
          console.log(`zbrtContacts child_account.data.id: ${child_account.data.id} resp: `, resp);
        }
      })
      .catch(() => console.log('Oops errors!'));
  }

  const columns_requests = [
    {
      title: formatMessage({ id: 'core.Full_name', defaultMessage: 'Full name' }),
      key: 'name',
      render: (text, record) => <span>{record.contact.name}</span>,
    },
    {
      title: formatMessage({ id: 'core.Position', defaultMessage: 'Position' }),
      key: 'position',
      render: (text, record) => <span>{record.contact.position}</span>,
      align: 'center',
    },
    {
      title: formatMessage({ id: 'core.Phone', defaultMessage: 'Phone' }),
      key: 'phone',
      render: (text, record, index) => {
        const uniqPhones = new Set();
        [...record.contact.phone, ...record.contact.work_phone].forEach((phone) =>
          uniqPhones.add(phone.replace(/[^A-Za-z0-9]/g, '')),
        );
        return [...uniqPhones].map((phone) => {
          const phoneNumber = findPhoneNumbersInText(phone, 'RU');
          return phone ? (
            <Tag
              key={`phone${index}tagDDkey${phone.replace(/[^A-Za-z0-9]/g, '')}`}
              color1={settings.primaryColor}
              style={{ marginRight: '0.5em' }}
            >
              {phoneNumber.length > 0 ? phoneNumber[0].number.format('NATIONAL') : phone}
            </Tag>
          ) : null;
        });
      },
      align: 'center',
    },
    {
      title: formatMessage({ id: 'core.Email', defaultMessage: 'Email' }),
      key: 'email',
      align: 'center',
      render: (text, record, index) =>
        [...new Set(record.contact.email)].map((email) =>
          email ? (
            <Tag
              key={`email${index}tagSkey${email.replace(/[^A-Za-z0-9]/g, '')}`}
              color1={settings.primaryColor}
              style={{ marginRight: '0.5em' }}
            >
              <a href={`mailto:${email}`}>{email}</a>
            </Tag>
          ) : null,
        ),
    },
    {
      title: formatMessage({ id: 'core.Requests_state', defaultMessage: 'Requests State' }),
      key: 'request_state',
      render: (text, record) => <span>{record.contact.request_state}</span>,
    },
  ];

  return (
      <Card hoverable className={styles.card} {...cardProps}>
        <Card.Meta
          key="accountcontactsreqcardmeta"
          title={
           formatMessage({
                id: 'core.Contacts_requests',
                defaultMessage: 'Contacts Requests',
              })}
          description={
              <Table
                key="accountcontactreqstable"
                rowKey={(record) => `contact_${record.id}`}
                dataSource={dataSourceReq.data}
                columns={columns_requests}
                pagination={false}
                showHeader
                size="small"
                scroll={{ x: true }}
              />
          }
        />
      </Card>
  );
};

export default connect(({ settings, kz_login, kz_children, child_account }) => ({
  settings,
  kz_login,
  kz_children,
  child_account,
}))(AccountContactsReq);
