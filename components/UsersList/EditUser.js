import { CheckOutlined, CloseOutlined, SendOutlined } from '@ant-design/icons';
import { Button, Collapse, Flex, QRCode, Table, Tag, Tooltip } from 'antd';
import { connect } from 'dva';
import { findPhoneNumbersInText } from 'libphonenumber-js';
import { useEffect, useState } from 'react';
import ReactJson from 'react-json-view';
import { useIntl } from 'umi';
import { reactJsonProps } from '../../utils/props';
// import UploadUserMCHD from './UploadUserMCHD';
import { zbrtTgbot } from '@/pages/brt-portal/services/zbrt';
import UserPassword from './UserPassword';
import UploadUserMCHD from './UserUploadUserMCHD';

const { Panel } = Collapse;

const EditUser = (props) => {
  const {
    selectedUser,
    full_users,
    kz_account,
    account_numbers,
    brief_devices,
    onDrawerClose,
    isDrawerVisible,
    brt_user,
    settings,
    authority,
  } = props;
  const { formatMessage } = useIntl();
  const [dataSource, setDataSource] = useState([]);
  const [telegramChatLink, setTelegramChatLink] = useState(false);
  const [telegramBotLink, setTelegramBotLink] = useState(false);

  useEffect(() => {
    if (brt_user.contact) {
      setDataSource([brt_user]);
      getTelegramChat();
    } else {
      setDataSource([]);
    }
  }, [brt_user]);

  if (!selectedUser) return null;
  if (!full_users[selectedUser]) return null;

  const getTelegramChat = () => {
    const account_id = kz_account.data?.id;
    console.log('getTelegramChat: ', account_id);
    if (account_id) {
      zbrtTgbot({
        account_id: account_id,
        method: 'GET',
      })
        .then((resp) => {
          if (resp.data?.chat_invite_link) {
            setTelegramChatLink(resp.data?.chat_invite_link);
            setTelegramBotLink(resp.data?.chat_bot_link);
          } else {
            setTelegramChatLink(false);
            setTelegramBotLink(false);
          }
        })
        .catch((e) => console.log('getTelegramChat errors: ', e));
    }
  };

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
            /*          onClick={(event) => {
              console.log('event', event);
              console.log('record', record);
              console.log('record.id: ', record.id);
              setSelectedUser(record);
              setIsBRTChildUserDetailsDrawerVisible(true);
            }} */
          />
        ) : (
          <CloseOutlined
            style={{ color: settings.primaryColor }}
            /*}          onClick={(event) => {
              console.log('event', event);
              console.log('record', record);
              console.log('record.id: ', record.id);
              setSelectedUser(record);
              setIsBRTChildUserDetailsDrawerVisible(true);
            }} */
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

  let items = [];
  if (brt_user.contact) {
    const item_contact = {
      key: '1',
      label: formatMessage({
        id: 'core.User',
        defaultMessage: 'User',
      }),
      children: (
        <Table
          key="accountcontacttable"
          rowKey={(record) => `contact_${record.user_id}`}
          dataSource={dataSource}
          columns={columns}
          pagination={false}
          showHeader
          size="small"
          scroll={{ x: true }}
        />
      ),
      extra:
        telegramChatLink !== false && authority.currentAuthority?.includes('consumer_messages') ? (
          <Tooltip
            placement="leftBottom"
            trigger="click"
            title={
              <Flex vertical justify="center" align="center">
                <span style={{ color: settings.primaryColor, textAlign: 'center', padding: '5px' }}>
                  {formatMessage({
                    id: 'core.add_telegram_btn',
                    defaultMessage: 'add Telegram',
                  })}
                </span>
                {authority?.currentAuthority?.includes('show_tech_details') ? (
                  <QRCode
                    value={
                      telegramBotLink +
                        '?start=' +
                        kz_account.data.id +
                        brt_user?.user_id.replace('zuser-', '') || '-'
                    }
                  />
                ) : null}
                <Button
                  type="link"
                  style={{ whiteSpace: 'normal', padding: '25px 0' }}
                  href={
                    telegramBotLink +
                    '?start=' +
                    kz_account.data.id +
                    brt_user?.user_id.replace('zuser-', '')
                  }
                  target="_blank"
                >
                  {formatMessage({
                    id: 'core.add_telegram_btn_link',
                    defaultMessage: 'Link for Desktop Телеграм Application',
                  })}
                </Button>
              </Flex>
            }
            arrow={{ pointAtCenter: true }}
            color={'white'}
          >
            <SendOutlined
              rotate={-45}
              style={{ color: settings.primaryColor }}
              onClick={(e) => e.stopPropagation()}
            />
          </Tooltip>
        ) : (
          <></>
        ),
    };
    items.push(item_contact);
  }

  const item2 = {
    key: '2',
    label: formatMessage({
      id: 'core.Change_password',
      defaultMessage: 'Change password',
    }),
    children: <UserPassword owner_id={selectedUser} />,
  };
  items.push(item2);

  if (!kz_account.data?.is_reseller) {
    const item_upload_mchd = {
      key: 'power_of_attorney',
      label: formatMessage({
        id: 'core.Power_of_attorney',
        defaultMessage: 'Power of attorney',
      }),
      children: (
        <UploadUserMCHD
          owner_id={selectedUser}
          onDrawerClose={onDrawerClose}
          isDrawerVisible={isDrawerVisible}
        />
      ),
    };
    items.push(item_upload_mchd);
  }

  if (kz_account.data?.is_reseller) {
    const item4 = {
      key: '4',
      label: formatMessage({
        id: 'core.Details',
        defaultMessage: 'Details',
      }),
      children: <ReactJson src={full_users[selectedUser].data} {...reactJsonProps} />,
    };
    items.push(item4);
  }

  return <Collapse accordion defaultActiveKey="1" items={items} />;
};

export default connect(({ kz_full_users, kz_account, brt_user, settings, authority }) => ({
  full_users: kz_full_users,
  kz_account,
  brt_user,
  settings,
  authority,
}))(EditUser);
