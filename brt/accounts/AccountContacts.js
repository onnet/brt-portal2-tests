import { zbrtContacts } from '@/pages/brt-portal/services/zbrt';
import { cardProps } from '@/pages/brt-portal/utils/props';
import { CheckOutlined, CloseOutlined, UserAddOutlined } from '@ant-design/icons';
import { Card, Table, Tag, Button, Drawer } from 'antd';
import { findPhoneNumbersInText } from 'libphonenumber-js';
import { useMediaQuery } from 'react-responsive';
import { zbrtContactApplications } from '../../services/zbrt';
import React, { Fragment, useEffect, useState } from 'react';
import { connect, useIntl } from 'umi';
import BRTChildUserDetailsDrawer from '../components/BRTChildUserDetailsDrawer';
import CreateUserDrawer from './CreateAccountContactApplicationDrawer';
import styles from './style.less';

const AccountContacts = (props) => {
  const [dataSource, setDataSource] = useState([]);
  const [isBRTChildUserDetailsDrawerVisible, setIsBRTChildUserDetailsDrawerVisible] =
    useState(false);
  const [selectedUser, setSelectedUser] = useState(false);
  const { formatMessage } = useIntl();
  const [isCreateDrawerVisible, setIsCreateDrawerVisible] = useState(false);

  const { dispatch, settings, child_account, kz_login } = props;
  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const formRef = React.createRef();

  let isSubscribed = true;
  useEffect(() => {
    isSubscribed = true;
    if (child_account?.data?.id) {
      setDataSourceState();
    }
    return () => {
      isSubscribed = false;
    };
  }, [child_account]);

  function setDataSourceState() {
    zbrtContacts({
      account_id: child_account?.data?.id,
      method: 'GET',
    })
      .then((resp) => {
        if (isSubscribed) {
          setDataSource(resp);
          console.log(`zbrtContacts child_account.data.id: ${child_account.data.id} resp: `, resp);
        }
      })
      .catch(() => console.log('Oops errors!'));
  }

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
      title: formatMessage({ id: 'core.Portal', defaultMessage: 'Portal' }),
      key: 'brt_www',
      align: 'center',
      render: (text, record) =>
        record.contact.brt_www === 'true' ? (
          <CheckOutlined
            style={{ color: settings.primaryColor }}
            onClick={(event) => {
              console.log('event', event);
              console.log('record', record);
              console.log('record.id: ', record.id);
              setSelectedUser(record);
              setIsBRTChildUserDetailsDrawerVisible(true);
            }}
          />
        ) : (
          <CloseOutlined
            style={{ color: settings.primaryColor }}
            onClick={(event) => {
              console.log('event', event);
              console.log('record', record);
              console.log('record.id: ', record.id);
              setSelectedUser(record);
              setIsBRTChildUserDetailsDrawerVisible(true);
            }}
          />
        ),
    },
    {
      title: formatMessage({ id: 'core.TOS', defaultMessage: 'TOS' }),
      key: 'tos_www',
      align: 'center',
      render: (text, record) =>
        record.contact.tos_www === 'true' ? (
          <CheckOutlined style={{ color: settings.primaryColor }} />
        ) : (
          <CloseOutlined style={{ color: settings.primaryColor }} />
        ),
    },
  ];

  const onDrawerClose = () => {
    setSelectedUser(false);
  };

  const onCloseCancel = () => {
    formRef.current.resetFields();
    setIsCreateDrawerVisible(false);
  };

  const onCloseSubmit = () => {
    formRef.current.submit();
  };

  const onFinish = (values) => {
    if (typeof values.brt_www === 'undefined') {
      values.brt_www = false;
    }
    if (typeof values.tos_www === 'undefined') {
      values.tos_www = false;
    }
    const userDataBag = {
      data: {
      username: values.email,
      first_name: values.first_name,
      last_name: values.last_name,
      middle_name: values.middle_name,
      work_phone: values.phone,
      user_id: values.user_id,
      enabled: 'true',
      brt_www: values.brt_www,
      tos_www: values.tos_www,
      role: values.role,
      priv_level: 'admin',
      email: values.email,
<<<<<<< HEAD
    }};
    zbrtContactApplications({
      headers: {
        'X-Auth-Token': kz_login.auth_token,
      },

=======
    };
    zbrtContactApplications({
      method: 'PUT',
>>>>>>> 540d677707a8b87eccf990d06e3dbece7ee08627
      account_id: child_account?.data?.id,
      method: 'PUT',
      data: userDataBag,
    }).then((uRes) => {
      console.log('zbrtContactApplications uRes: ', uRes);
      dispatch({
        type: 'child_account/refresh',
        payload: { account_id: child_account?.data?.id },
      });
      dispatch({
        type: 'kz_children/refresh',
        payload: { account_id: child_account?.data?.id, owner_id: uRes?.data?.id },
      });
    });
    formRef.current.resetFields();
    setIsCreateDrawerVisible(false);
  }
  const onBRTChildUserDetailsDrawerClose = () => {
    setIsBRTChildUserDetailsDrawerVisible(false);
  };

  return (
    <Fragment>
      <Card hoverable className={styles.card} {...cardProps}>
        <Card.Meta
          key="accountcontactscardmeta"
          title={
            <Fragment>
              {formatMessage({
                id: 'core.Contacts',
                defaultMessage: 'Contacts',
              })}
              <UserAddOutlined
                style={{ color: settings.primaryColor, marginLeft: '1em' }}
                onClick={() => {
                  setIsCreateDrawerVisible(true);
                }}
              />
            </Fragment>}
          description={
            <Fragment>
              <Table
                key="accountcontactstable"
                rowKey={(record) => `contact_${record.id}`}
                dataSource={dataSource.data}
                columns={columns}
                pagination={false}
                showHeader
                size="small"
                scroll={{ x: true }}
              />
             <Drawer
                title={
                  <b style={{ color: settings.primaryColor }}>
                    {formatMessage({ id: 'core.Create_contact_application', defaultMessage: 'Create contact application' })}
                  </b>
                }
                width={isSmallDevice ? '100%' : '50%'}
                placement="right"
                onClose={onCloseCancel}
                open={isCreateDrawerVisible}
                  //     bodyStyle={{ paddingBottom: 80 }}
                styles={{
                  body: {
                   paddingBottom: 80,
                 },
                }}
                footer={
                 <div
                   style={{
                     textAlign: 'right',
                   }}
                 >
                    <Button onClick={onCloseSubmit} type="primary">
                     {formatMessage({ id: 'core.Create_contact_application', defaultMessage: 'Create contact application' })}
                    </Button>
                 </div>
                }
              >
               <CreateUserDrawer formRef={formRef} onFinish={onFinish}/>
              </Drawer>
            </Fragment>
          }
        />
      </Card>
      <BRTChildUserDetailsDrawer
        isBRTChildUserDetailsDrawerVisible={isBRTChildUserDetailsDrawerVisible}
        onBRTChildUserDetailsDrawerClose={onBRTChildUserDetailsDrawerClose}
        selectedUser={selectedUser}
        setDataSourceState={setDataSourceState}
      />
    </Fragment>
  );
};

export default connect(({ settings, kz_login, kz_children, child_account }) => ({
  settings,
  kz_login,
  kz_children,
  child_account,
}))(AccountContacts);
