import { zbrtContactApplications, zbrtContacts } from '@/pages/brt-portal/services/zbrt';
import { cardProps } from '@/pages/brt-portal/utils/props';
import { DeleteOutlined, UserAddOutlined } from '@ant-design/icons';
import { Button, Card, Drawer, Popconfirm, Table, Tag } from 'antd';
import { findPhoneNumbersInText } from 'libphonenumber-js';
import React, { useEffect, useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';
import CreateUserDrawer from './CreateUserDrawer';

import styles from './style.less';

const AccountContacts = (props) => {
  const [dataSource, setDataSource] = useState([]);
  const [formValues, setFormValues] = useState(false);
  const [isCreateDrawerVisible, setIsCreateDrawerVisible] = useState(false);
  const [uplFile, setUplFile] = useState(false);
  const [uplFileSig, setUplFileSig] = useState(false);

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });

  const { settings, kz_account, kz_login } = props;
  const { formatMessage } = useIntl();
  const formRef = React.createRef();

  const getUser = function () {};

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

  function deleteAccountUser(id) {
    let isSubscribed = true;
    if (typeof id !== 'undefined') {
      zbrtContactApplications({
        account_id: kz_account.data.id,
        method: 'DELETE',
        data: {
          user_id: id,
        },
      })
        .then((resp) => {
          if (isSubscribed) {
            if (kz_account?.data?.id) {
              zbrtContacts({
                account_id: kz_account.data.id,
                method: 'GET',
              })
                .then((resp) => {
                  if (isSubscribed) {
                    setDataSource(resp);
                    console.log(
                      `zbrtContacts kz_account.data.id: ${kz_account.data.id} resp: `,
                      resp,
                    );
                  }
                })
                .catch(() => console.log('Oops errors!'));
            }
            console.log(
              `zbrtContactApplications kz_account.data.id: ${kz_account.data.id} resp: `,
              resp,
            );
          }
        })
        .catch(() => console.log('Oops errors!'));
    }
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
    {
      title: formatMessage({ id: 'core.Delete', defaultMessage: 'Delete' }),
      key: 'delete',
      hidden: true,
      align: 'center',
      render: (text, record) =>
        record.is_delete_sent !== true ? (
          <Popconfirm
            title={`${formatMessage({
              id: 'core.DeleteUser',
              defaultMessage: 'Do you want to delete this user',
            })}?`}
            okText={formatMessage({ id: 'core.Delete', defaultMessage: 'Delete' })}
            cancelText={formatMessage({ id: 'core.Cancel', defaultMessage: 'Cancel' })}
            onConfirm={() => {
              console.log('Confirmed delete record: ', record);
              console.log('Confirmed delete user record.id: ', record.id);
              deleteAccountUser(record.id);
            }}
          >
            <Button
              danger
              type="link"
              size="small"
              icon={<DeleteOutlined style={{ color: settings.primaryColor }} />}
            />
          </Popconfirm>
        ) : null,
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
    setFormValues(values);

    const userDataBag = {
      username: values.email,
      first_name: values.first_name,
      last_name: values.last_name,
      enaled: 'true',
      priv_level: 'admin',
      email: values.email,
      password: values.password,
    };

    const formData = new FormData();
    if (uplFile) formData.append('file', uplFile);
    if (uplFileSig) formData.append('file_sig', uplFileSig);
    console.log('FORMDATA: ', formData);
    console.log('uplFile: ', uplFile);
    console.log('uplFileSig: ', uplFileSig);
    formData.append(
      'data',
      JSON.stringify({
        data: {
          filename: uplFile.name,
          filename_sig: uplFileSig.name,
          ...values,
        },
      }),
    );

    console.log('onFinish values: ', values);
    zbrtContacts({
      headers: {
        'X-Auth-Token': kz_login.auth_token,
      },

      account_id: kz_account.data.id,
      method: 'PUT',
      filename: uplFile.name,
      filename_sig: uplFileSig.name,
      data: formData,
    }).then((uRes) => {
      console.log('zbrtContacts uRes: ', uRes);
    });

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
                hidden={true}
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
        //  bodyStyle={{ paddingBottom: 80 }}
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
              {formatMessage({ id: 'core.Create_user', defaultMessage: 'Create user' })}
            </Button>
          </div>
        }
      >
        <CreateUserDrawer
          formRef={formRef}
          onFinish={onFinish}
          uplFile={uplFile}
          setUplFile={setUplFile}
          uplFileSig={uplFileSig}
          setUplFileSig={setUplFileSig}
        />
      </Drawer>
    </>
  );
};

export default connect(({ settings, kz_login, kz_account }) => ({
  settings,
  kz_login,
  kz_account,
}))(AccountContacts);
