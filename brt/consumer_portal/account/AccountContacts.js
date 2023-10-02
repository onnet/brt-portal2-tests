import { zbrtContacts } from '@/pages/brt-portal/services/zbrt';
import { cardProps } from '@/pages/onnet-portal/core/utils/props';
import { UserAddOutlined } from '@ant-design/icons';
import { Button, Card, Drawer, Table, Tag } from 'antd';
import { findPhoneNumbersInText } from 'libphonenumber-js';
import React, { useEffect, useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';
import CreateUserDrawer from './CreateUserDrawer';

import styles from './style.less';

const AccountContacts = (props) => {
  const [dataSource, setDataSource] = useState([]);
  const [isCreateDrawerVisible, setIsCreateDrawerVisible] = useState(false);
  const isSmallDevice = useMediaQuery({ maxWidth: 991 });

  const { settings, kz_account } = props;
  const { formatMessage } = useIntl();
  const formRef = React.createRef();

  useEffect(() => {
    let isSubscribed = true;
    if (kz_account?.data?.id) {
      zbrtContacts({
        account_id: kz_account.data.id,
        method: 'GET',
      })
        .then((resp) => {
          if (isSubscribed) {
            setDataSource(resp);
            console.log(`zbrtContacts kz_account.data.id: ${kz_account.data.id} resp: `, resp);
          }
        })
        .catch(() => console.log('Oops errors!'));
    }
    return () => {
      isSubscribed = false;
    };
  }, [kz_account]);

  const columns = [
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
          uniqPhones.add(phone.replace(/[^A-Za-z0-9+]/g, '')),
        );
        return [...uniqPhones].map((phone) => {
          const phoneNumber = findPhoneNumbersInText(phone, 'RU');
          return phone ? (
            <Tag
              key={`phone${index}tagPkey${phone.replace(/[^A-Za-z0-9]/g, '')}`}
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
              key={`email${index}tagAkey${email.replace(/[^A-Za-z0-9]/g, '')}`}
              color1={settings.primaryColor}
              style={{ marginRight: '0.5em' }}
            >
              <a href={`mailto:${email}`}>{email}</a>
            </Tag>
          ) : null,
        ),
    },
  ];

  const onCloseCancel = () => {
    formRef.current.resetFields();
    setIsCreateDrawerVisible(false);
  };

  const onCloseSubmit = () => {
    formRef.current.submit();
  };

  const onFinish = (values) => {
    const userDataBag = {
      username: values.email,
      first_name: values.first_name,
      last_name: values.last_name,
      enaled: 'true',
      priv_level: 'admin',
      email: values.email,
      password: values.password,
    };
    console.log('onFinish values: ', values);
    //    kzUsers({
    //      method: 'PUT',
    //      account_id: kz_account.data.id,
    //      data: userDataBag,
    //    }).then((uRes) => {
    //      console.log('kzUsers uRes: ', uRes);
    //      dispatch({
    //        type: 'kz_brief_users/refresh',
    //        payload: { account_id: kz_account.data.id },
    //      });
    //      setSelectedUser(uRes.data.id);
    //      dispatch({
    //        type: 'kz_full_users/refresh',
    //        payload: { account_id: kz_account.data.id, owner_id: uRes.data.id },
    //      });
    //      setIsDrawerVisible(true);
    //    });
    formRef.current.resetFields();
    setIsCreateDrawerVisible(false);
  };

  return (
    <>
      <Card key="accountcontactscard" hoverable className={styles.card} {...cardProps}>
        <Card.Meta
          key="accountcontactscardmeta"
          title={
            <>
              <>
                {formatMessage({
                  id: 'core.Contacts',
                  defaultMessage: 'Contacts',
                })}
              </>
              <UserAddOutlined
                style={{ float: 'right', color: settings.primaryColor, marginLeft: '1em' }}
                onClick={() => {
                  setIsCreateDrawerVisible(true);
                }}
              />
            </>
          }
          description={
            <Table
              key="accountcontactstable"
              rowKey={(record) => `contact_${record.id}`}
              dataSource={dataSource.data}
              columns={columns}
              pagination={false}
              showHeader
              size="small"
            />
          }
        />
      </Card>
      <Drawer
        title={
          <b style={{ color: settings.primaryColor }}>
            {formatMessage({ id: 'core.Create_user', defaultMessage: 'Create user' })}
          </b>
        }
        width={isSmallDevice ? '100%' : '50%'}
        placement="right"
        onClose={onCloseCancel}
        open={isCreateDrawerVisible}
        bodyStyle={{ paddingBottom: 80 }}
        footer={
          <div
            style={{
              textAlign: 'right',
            }}
          >
            <Button onClick={onCloseSubmit} type="primary">
              {formatMessage({ id: 'core.Create_user', defaultMessage: 'Create user' })}
            </Button>
          </div>
        }
      >
        <CreateUserDrawer formRef={formRef} onFinish={onFinish} />
      </Drawer>
    </>
  );
};

export default connect(({ settings, kz_login, kz_account }) => ({
  settings,
  kz_login,
  kz_account,
}))(AccountContacts);
