import { zbrtContacts } from '@/pages/brt-portal/services/zbrt';
import { cardProps } from '@/pages/brt-portal/utils/props';
import { CheckOutlined, CloseOutlined, EditOutlined, InfoCircleOutlined, UserAddOutlined } from '@ant-design/icons';
import { Card, Table, Tag } from 'antd';
import { findPhoneNumbersInText } from 'libphonenumber-js';
import { Fragment, useEffect, useState } from 'react';
import { connect, useIntl } from 'umi';
import BRTChildUserDetailsDrawer from '../components/BRTChildUserDetailsDrawer';
import CreateUserDrawer from './CreateAccountContactApplicationDrawer';
import styles from '../style.less';

const AccountContacts = (props) => {
  const [dataSource, setDataSource] = useState([]);
  const [isBRTChildUserDetailsDrawerVisible, setIsBRTChildUserDetailsDrawerVisible] =
    useState(false);
  const [selectedUser, setSelectedUser] = useState(false);
  const { formatMessage } = useIntl();
  const [isCreateDrawerVisible, setIsCreateDrawerVisible] = useState(false);
  const [userEdited, setUserEdited] = useState(false);

  const { settings, child_account, kz_account, brt_user } = props;

  let isSubscribed = true;
  useEffect(() => {
    isSubscribed = true;
    if (
      (kz_account?.data?.is_reseller && child_account?.data?.id) ||
      (!kz_account?.data?.is_reseller && brt_user?.contact?.operator === 'true')
    ) {
      setDataSourceState();
    }
    return () => {
      isSubscribed = false;
    };
  }, [child_account]);

  function setDataSourceState() {
    const accountId = child_account?.data?.id ? child_account?.data?.id : kz_account?.data?.id;
    zbrtContacts({
      account_id: accountId,
      method: 'GET',
    })
      .then((resp) => {
        if (isSubscribed) {
          setDataSource(resp.data.filter((x) =>
            x.contact.is_deleted !== true
            && x.contact.is_deleted !== 'true')
          );
          console.log(`zbrtContacts accountId: ${accountId} resp: `, resp);
        }
      })
      .catch(() => console.log('Oops errors!'));
  }

  const columns = [
    {
      title: formatMessage({ id: 'core.Full_name', defaultMessage: 'Full name' }),
      key: 'name',
      render: (text, record) => {
        let bgBold = styles.textBold;
        return record.contact.roles?.MDM_Key === '28ba08e9-bf59-11ea-b15c-00155d063500' ? (
          <span className={bgBold}>{record.contact.name}</span>
        ) : (
          <span>{record.contact.name}</span>
        );
      },
    },
    {
      title: formatMessage({ id: 'core.Position', defaultMessage: 'Position' }),
      key: 'position',
      render: (text, record) => <span>{record.contact.position}</span>,
      align: 'center',
      hidden: true,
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
      title: formatMessage({ id: 'core.Roles', defaultMessage: 'Roles' }),
      key: 'roles',
      align: 'center',
      render: (text, record) => {
        let roles = [];
        if (record.contact.brt_www === 'true' || record.contact.brt_www === true)
          roles.push(formatMessage({ id: 'account.brt', defaultMessage: 'Portal' }));
        if (record.contact.tos_www === 'true' || record.contact.tos_www === true)
          roles.push(formatMessage({ id: 'account.tos', defaultMessage: 'TOS' }));
        if (record.contact.auto_carrier === 'true' || record.contact.auto_carrier === true)
          roles.push(formatMessage({ id: 'account.ac', defaultMessage: 'AC' }));
        if (record.contact.cargo_owner_tos === 'true' || record.contact.cargo_owner_tos === true)
          roles.push(formatMessage({ id: 'account.co_tos', defaultMessage: 'CO TOS' }));
        if (record.contact.cargo_owner_wms === 'true' || record.contact.cargo_owner_wms === true)
          roles.push(formatMessage({ id: 'account.co_wms', defaultMessage: 'CO WMS' }));
        if (record.contact.operator === 'true' || record.contact.operator === true)
          roles.push(formatMessage({ id: 'account.operator_short', defaultMessage: 'Operator' }));
        return roles.join(', ');
      },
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
      hidden: true,
    },
    {
      title: '',
      key: 'delete',
      align: 'center',
      render: (text, record) => (
        record.contact.is_blocked
          || record.contact.is_blocked === 'true' ?
          <></>
          : 
          <InfoCircleOutlined
            style={{ color: settings.primaryColor }}
            onClick={() => {
              setSelectedUser(record);
              setIsBRTChildUserDetailsDrawerVisible(true);
            }}
          />
      ),
    },
  ];

  const onBRTChildUserDetailsDrawerClose = () => {
    setUserEdited(false);
    setIsBRTChildUserDetailsDrawerVisible(false);
    setSelectedUser(false);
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
                dataSource={dataSource}
                columns={columns}
                pagination={false}
                showHeader
                size="small"
                scroll={{ x: true }}
                rowClassName={(record, index) =>
                  record.contact.is_blocked === 'true' || record.contact.is_blocked === true
                    ? styles.tableRowGray
                    :
                    record.contact.operator === 'true' || record.contact.operator === true
                      ? styles.tableRowDark
                      : 'none'
                }
              />
              <CreateUserDrawer
                isCreateDrawerVisible={isCreateDrawerVisible}
                setIsCreateDrawerVisible={setIsCreateDrawerVisible}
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
        edited={userEdited}
        setEdited={setUserEdited}
      />
    </Fragment>
  );
};

export default connect(({ settings, kz_children, child_account, kz_account, brt_user }) => ({
  settings,
  kz_children,
  child_account,
  kz_account,
  brt_user,
}))(AccountContacts);
