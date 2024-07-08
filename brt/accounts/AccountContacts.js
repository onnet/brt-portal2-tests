import { zbrtContactApplications, zbrtContacts } from '@/pages/brt-portal/services/zbrt';
import { cardProps } from '@/pages/brt-portal/utils/props';
import { CheckOutlined, CloseOutlined, UserAddOutlined, DeleteOutlined, EditOutlined, StopOutlined } from '@ant-design/icons';
import { Card, Table, Tag, Popconfirm, Button, Space, Tooltip } from 'antd';
import { findPhoneNumbersInText } from 'libphonenumber-js';
import { Fragment, useEffect, useState } from 'react';
import { connect, useIntl } from 'umi';
import BRTChildUserDetailsDrawer from '../components/BRTChildUserDetailsDrawer';
import CreateUserDrawer from './CreateAccountContactApplicationDrawer';
import EditUserDrawer from './EditAccountContactApplicationDrawer';
import styles from './style.less';

const AccountContacts = (props) => {
  const [dataSource, setDataSource] = useState([]);
  const [isBRTChildUserDetailsDrawerVisible, setIsBRTChildUserDetailsDrawerVisible] =
    useState(false);
  const [selectedUser, setSelectedUser] = useState(false);
  const { formatMessage } = useIntl();
  const [isCreateDrawerVisible, setIsCreateDrawerVisible] = useState(false);
  const [isEditDrawerVisible, setIsEditDrawerVisible] = useState(false);
  const [isEditUser, setIsEditUser] = useState([]);

  const { settings, child_account } = props;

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

  function deleteAccountUser(id) {
    let isSubscribed = true;
    if (typeof id !== 'undefined') {
      zbrtContactApplications({
        account_id: child_account.data.id,
      //  account_id: kz_account.data.id,
        method: 'DELETE',
        data: {
          user_id: id,
          type: "delete",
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

  function blockAccountUser(id) {
    let isSubscribed = true;
    if (typeof id !== 'undefined') {
      zbrtContactApplications({
        account_id: child_account.data.id,
      //  account_id: kz_account.data.id,
        method: 'DELETE',
        data: {
          user_id: id,
          type: "block",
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
    {
      title: "",
      key: 'delete',
      align: 'center',
      render: (text, record) =>
        record.is_delete_sent !== true ? (
          <Space>
            <Tooltip title={formatMessage({
                id: 'core.EditUser',
                defaultMessage: 'Edit user',
              })}
            >
              <Button
                danger
                type="link"
                size="small"
                icon={
                  <EditOutlined
                    style={{ color: settings.primaryColor }}
                    onClick={() => {
                      setIsEditDrawerVisible(true);
                      setIsEditUser(record);
                    }}
                  />}
              />
            </Tooltip>
            <Popconfirm
              title={formatMessage({
                id: 'core.BlockUserAsk',
                defaultMessage: 'Do you want to block this user?',
              })}
              okText={formatMessage({ id: 'core.Block', defaultMessage: 'Block' })}
              cancelText={formatMessage({ id: 'core.Cancel', defaultMessage: 'Cancel' })}
              onConfirm={() => {
                console.log('Confirmed block record: ', record);
                console.log('Confirmed block user record.id: ', record.id);
                blockAccountUser(record.id);
              }}
            >
              <Tooltip title={formatMessage({
                id: 'core.BlockUser',
                defaultMessage: 'Block user',
              })}
              >
                <Button
                  danger
                  type="link"
                  size="small"
                  icon={<StopOutlined style={{ color: settings.primaryColor }} />}
                />
              </Tooltip>
            </Popconfirm>
            <Popconfirm
             title={formatMessage({
                id: 'core.DeleteUserAsk',
                defaultMessage: 'Do you want to delete this user?',
              })}
              okText={formatMessage({ id: 'core.Delete', defaultMessage: 'Delete' })}
              cancelText={formatMessage({ id: 'core.Cancel', defaultMessage: 'Cancel' })}
              onConfirm={() => {
                console.log('Confirmed delete record: ', record);
                console.log('Confirmed delete user record.id: ', record.id);
                deleteAccountUser(record.id);
              }}
            >
              <Tooltip title={formatMessage({
                  id: 'core.DeleteUser',
                  defaultMessage: 'Delete user',
                })}
              >
                <Button
                  danger
                  type="link"
                  size="small"
                  icon={<DeleteOutlined style={{ color: settings.primaryColor }} />}
                />
              </Tooltip>
            </Popconfirm>
          </Space>  
        ) : null,
    },
  ];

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
            </Fragment>
          }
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
              <CreateUserDrawer
                isCreateDrawerVisible={isCreateDrawerVisible}
                setIsCreateDrawerVisible={setIsCreateDrawerVisible}
              />
              <EditUserDrawer
                isEditDrawerVisible={isEditDrawerVisible}
                setIsEditDrawerVisible={setIsEditDrawerVisible}
                isEditUser={isEditUser}
                setIsEditUser={setIsEditUser}
              />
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

export default connect(({ settings, kz_children, child_account }) => ({
  settings,
  kz_children,
  child_account,
}))(AccountContacts);
