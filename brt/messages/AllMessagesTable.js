import HeaderSearch from '@/pages/brt-portal/components/header-search';
import gh_styles from '@/pages/brt-portal/components/header-search/globhead.less';
import { zbrtMessages, zbrtTgbot } from '@/pages/brt-portal/services/zbrt';
import styles from '@/pages/brt-portal/style.less';
import { cardProps } from '@/pages/brt-portal/utils/props';
import { gregorianToDate, removeEmpty } from '@/pages/brt-portal/utils/subroutine';
import {
  PlusCircleOutlined,
  ReloadOutlined,
  SendOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  Checkbox,
  Flex,
  Form,
  Input,
  Radio,
  Switch,
  Table,
  Tooltip,
  Upload,
  message as ant_message,
} from 'antd';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import * as _ from 'lodash';
import { Fragment, useEffect, useState } from 'react';
import Moment from 'react-moment';
import ReactQuill, { Quill } from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { useMediaQuery } from 'react-responsive';
import { useLocation, useSearchParams } from 'react-router-dom';
import { connect, history, useIntl } from 'umi';
import table_styles from '../components/BRTChildrenTable.less';
//import MessageDrawer from '../components/MessageDrawer';
import MessageDrawerTree from '../components/MessageDrawerTree';

const AllMessagesTable = (props) => {
  const {
    dispatch,
    settings,
    kz_account,
    kz_user,
    kz_login,
    child_account,
    brt_child_account,
    brt_user,
    authority,
    messageId,
    counterpartAccountId,
    msgLookupRespStatus,
    paramsMsgData,
    setParamsMsgData,
  } = props;
  const { formatMessage } = useIntl();
  const [form] = Form.useForm();

  const paginationJObj = {
    position: 'bottom',
    defaultPageSize: 15,
    showSizeChanger: true,
    pageSizeOptions: ['15', '30', '60'],
  };

  const [isPaginated, setIsPaginated] = useState(paginationJObj);
  const [showAllMessages, setShowAllMessages] = useState(false);
  const [showClosedMessages, setShowClosedMessages] = useState(false);

  const [dataSource, setDataSource] = useState([]);
  const [dataSales, setDataSales] = useState([]);
  const [dataSourceLoading, setDataSourceLoading] = useState(false);
  //  const [isMessageDrawerVisible, setIsMessageDrawerVisible] = useState(false);
  const [isMessageDrawerTreeVisible, setIsMessageDrawerTreeVisible] = useState(false);
  const [selectedMessageId, setSelectedMessageId] = useState(false);
  const [selectedAccountId, setSelectedAccountId] = useState(false);
  const [editorSubmitting] = useState(false);
  const [textAreaValue, setTextAreaValue] = useState(false);
  const [plainTextAreaValue, setPlainTextAreaValue] = useState('');
  const [subjectValue, setSubjectValue] = useState('');
  const [addMessageHidden, setAddMessageHidden] = useState(true);
  const [uplFiles, setUplFiles] = useState([]);
  const [checkBroadcast, setCheckBroadcast] = useState(false);
  const [maybeBillingOnly, setMaybeBillingOnly] = useState('all_accounts');
  const [maybePortalUsers, setMaybePortalUsers] = useState('mailing_matrix');
  const [selectedMessageWasNotRead, setSelectedMessageWasNotRead] = useState(false);
  const [telegramChatLink, setTelegramChatLink] = useState(true);

  const location = useLocation();
  const { pathname, search } = location;
  console.log('TTTT useLocation(): ', useLocation());
  console.log('TTTT useLocation() pathname: ', pathname);
  console.log('TTTT useLocation() search: ', search);

  const [searchParams] = useSearchParams();

  //  console.log('TTTT searchParams: ', searchParams);
  //  console.log('TTTT searchParams.toString() before del: ', searchParams.toString());
  //  console.log("TTTT searchParams.delete('auth_token'): ", searchParams.delete('auth_token'));
  //  console.log('TTTT searchParams.toString() after del: ', searchParams.toString());

  const data = { auth_token: 'md5' };

  dayjs.extend(relativeTime);

  if (searchParams.get('auth_token')) {
    const authToken = searchParams.get('auth_token');
    searchParams.delete('auth_token');
    const queryString = searchParams.toString();
    console.log('TTTT authToken: ', authToken);
    console.log('TTTT queryString: ', queryString);
    dispatch({
      type: 'kz_login/auth_token_relogin',
      payload: { auth_token: authToken, path: pathname + '?' + queryString },
    });
  }

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });

  const Block = Quill.import('blots/block');
  Block.tagName = 'div';
  Quill.register(Block, true);

  const quill_modules = {
    clipboard: {
      matchVisual: false,
    },
  };

  useEffect(() => {
    console.log('TTTT Inside useEffect messageId: ', messageId);
    console.log('TTTT Inside useEffect paramsMsgData: ', paramsMsgData);
    if (kz_account.data) {
      if (messageId && paramsMsgData?.counterpart_account_id) {
        setSelectedMessageId(messageId);
        setSelectedAccountId(counterpartAccountId);
        setIsMessageDrawerVisible(true);
      } else if (messageId && paramsMsgData?.maybe_counterpart_account_id) {
        setSubjectValue(paramsMsgData?.suffix ? `Заявка №${paramsMsgData?.suffix}` : '');

        if (!textAreaValue) {
          let MsgTxtAreaHeadInfo = '';
          if (searchParams.get('tr_num') || searchParams.getAll('cnt_num[]'))
            MsgTxtAreaHeadInfo += `<span>Относительно:</span><br />`;
          if (searchParams.get('tr_num'))
            MsgTxtAreaHeadInfo += `<span>- таможенное разрешение: ${searchParams.get(
              'tr_num',
            )};</span><br />`;
          if (searchParams.getAll('cnt_num[]'))
            MsgTxtAreaHeadInfo += `<span>- контейнеры: ${searchParams.getAll(
              'cnt_num[]',
            )}.</span><br /><br />`;
          MsgTxtAreaHeadInfo += `<span>Добрый день!</span><br /><span>&nbsp</span>`;
          setTextAreaValue(MsgTxtAreaHeadInfo);
        }
        setAddMessageHidden(false);
      } else {
        setTextAreaValue('');
      }
      getTelegramChat();
      RefreshState();
    }
  }, [kz_account, child_account, showAllMessages, showClosedMessages]);

  function RefreshState() {
    setDataSourceLoading(true);
    zbrtMessages({
      account_id: counterpartAccountId
        ? counterpartAccountId
        : child_account.data?.id
        ? child_account.data?.id
        : kz_account.data?.id,
      user_id: kz_user?.data?.id,
      show_all_messages: showAllMessages,
      show_closed_messages: showClosedMessages,
      method: 'GET',
    })
      .then((resp) => {
        console.log('zbrtMessages: ', resp);
        setDataSales(resp.data);
        setDataSource(resp.data);
        setDataSourceLoading(false);
      })
      .catch(() => console.log('Oops errors!'));

    dispatch({
      type: 'kz_children/refresh',
      payload: { account_id: kz_account.data?.id, method: 'GET' },
    });
    dispatch({
      type: 'brt_children/refresh',
      payload: { account_id: kz_account.data?.id, method: 'GET' },
    });
  }

  const getTelegramChat = () => {
    const account_id = counterpartAccountId
      ? counterpartAccountId
      : child_account.data?.id
      ? child_account.data?.id
      : kz_account.data?.id;
    console.log('getTelegramChat: ', account_id);
    if (account_id) {
      zbrtTgbot({
        account_id: account_id,
        method: 'GET',
      })
        .then((resp) => {
          if (resp.data?.chat_invite_link) {
            setTelegramChatLink(resp);
          } else {
            setTelegramChatLink(false);
          }
        })
        .catch((e) => console.log('getTelegramChat errors: ', e));
    }
  };

  const addTelegramChat = () => {
    const account_id = counterpartAccountId
      ? counterpartAccountId
      : child_account.data?.id
      ? child_account.data?.id
      : kz_account.data?.id;
    const data = {
      account_id: account_id,
    };
    console.log('addTelegramChat: ', account_id);
    if (account_id) {
      zbrtTgbot({
        account_id: account_id,
        method: 'PUT',
        data: data,
      })
        .then((resp) => {
          console.log('addTelegramChat resp: ', resp);
          getTelegramChat();
        })
        .catch((e) => console.log('addTelegramChat errors: ', e));
    }
  };

  const onSearchChange = (value) => {
    console.log('Value: ', value);
    if (value.length > 1) {
      const searchRes = _.filter(dataSales, (o) =>
        _.includes(_.toString(Object.values(o)).toLowerCase(), value.toLowerCase()),
      );
      setDataSource(searchRes);
    } else {
      setDataSource(dataSales);
    }
  };

  const handlePagination = (e) => {
    if (e) {
      setIsPaginated(paginationJObj);
    } else {
      setIsPaginated(false);
    }
  };

  const handleShowAllMessages = (e) => {
    console.log('IAM handleShowAllMessages all_mess e: ', e);
    setShowAllMessages(e);
  };

  const handleShowClosedMessages = (e) => {
    console.log('IAM handleShowAllMessages all_mess e: ', e);
    setShowClosedMessages(e);
  };

  const columns1 = [
    {
      title: formatMessage({ id: 'core.Subject', defaultMessage: 'Subject' }),
      dataIndex: 'subj_txt',
      key: 'subj_txt',
      //      width: '50%',
      ellipsis: true,
      render: (text, record) => (
        <Button
          size="small"
          type="link"
          onClick={(event) => {
            console.log('event', event);
            console.log('record.id: ', record.id);
            setSelectedMessageId(record.id);
            setSelectedAccountId(record.account_id);
            setSelectedMessageWasNotRead(record.msg_has_fresh_update);
            setIsMessageDrawerTreeVisible(true);
          }}
        >
          {record.msg_has_fresh_update ? (
            <strong>{text}</strong>
          ) : (
            <span style={{ fontWeight: 'normal' }}>{text}</span>
          )}
        </Button>
      ),
    },
    {
      title: formatMessage({ id: 'core.LastReplier', defaultMessage: 'Last replier' }),
      dataIndex: 'last_replier',
      key: 'last_replier',
      align: 'center',
      render: (text, record) => (
        <span>
          {record.last_replier?.first_name} {record.last_replier?.last_name} (
          {record.last_replier?.email ? record.last_replier?.email : record.last_replier?.username})
        </span>
      ),
    },
    {
      title: formatMessage({ id: 'core.date', defaultMessage: 'Date' }),
      dataIndex: 'date',
      key: 'date',
      width: '15%',
      align: 'center',
      defaultSortOrder: 'descend',
      sorter: (a, b) => {
        if (a.modified && b.modified) {
          return a.modified - b.modified;
        }
        if (a.modified) {
          return 1;
        }
        if (b.modified) {
          return -1;
        }
        return 0;
      },
      render: (text, record) => {
        if (record.modified) {
          return <Moment format="DD-MM-YYYY HH:mm">{gregorianToDate(record.modified)}</Moment>;
        }
        return null;
      },
    },
  ];
  const columns2 =
    child_account.data?.id || !kz_login?.data?.is_reseller
      ? []
      : [
          {
            title: formatMessage({
              id: 'reseller_portal.account_name',
              defaultMessage: 'Account name',
            }),
            dataIndex: 'stakeholder_name',
            key: 'stakeholder_name',
            //     width: '20%',
            ellipsis: true,
            align: 'center',
            render: (text, record) => (
              <Button
                size="small"
                type="link"
                onClick={() => {
                  dispatch({
                    type: 'child_account/refresh',
                    payload: { account_id: record.account_id },
                  });
                  dispatch({
                    type: 'brt_child_account/refresh',
                    payload: { account_id: record.account_id },
                  });
                  history.push('/int/brt/messages');
                  window.scrollTo({
                    top: 0,
                    left: 0,
                    behavior: 'smooth',
                  });
                }}
              >
                {text}
              </Button>
            ),
          },
        ];
  const columns3 = [
    {
      title: formatMessage({ id: 'core.Replies', defaultMessage: 'Replies' }),
      dataIndex: 'comments_amount',
      key: 'comments_amount',
      width: '9%',
      align: 'center',
    },
    {
      title: formatMessage({ id: 'core.LastActivity', defaultMessage: 'Last activity' }),
      dataIndex: 'last_activity',
      key: 'last_activity',
      align: 'center',
      width: '10%',
      render: (text, record) => {
        if (record.modified) {
          return dayjs(gregorianToDate(record.modified)).fromNow();
          // <Moment fromNow>{gregorianToDate(record.modified)}</Moment>;
        }
        return null;
      },
    },
  ];

  /*  const columns4 = [
    {
      title: '',
      dataIndex: 'info',
      key: 'info',
      align: 'center',
      render: (text, record) => (
        <InfoCircleOutlined
          onClick={(event) => {
            console.log('event', event);
            console.log('record.id: ', record.id);
            setSelectedMessageId(record.id);
            setSelectedAccountId(record.account_id);
            setSelectedMessageWasNotRead(record.msg_has_fresh_update);
            setIsMessageDrawerTreeVisible(true);
          }}
        />
      ),
      hidden: !(authority?.currentAuthority?.includes('show_tech_details'))
    },
  ]
*/
  const columns = [...columns1, ...columns2, ...columns3];

  const onMessageDrawerClose = () => {
    setIsMessageDrawerVisible(false);
    setSelectedAccountId(false);
    setSelectedMessageId(false);
    setSelectedMessageWasNotRead(false);
  };

  const onMessageDrawerTreeClose = () => {
    setIsMessageDrawerTreeVisible(false);
    setSelectedAccountId(false);
    setSelectedMessageId(false);
    setSelectedMessageWasNotRead(false);
  };

  const handleSubjectChange = (e) => {
    setSubjectValue(e.target.value);
    console.log('handleSubjectChange e.target.value: ', e.target.value);
  };

  const handleTextAreaChange = (value, delta, source, editor) => {
    setTextAreaValue(value);
    console.log('handleTextAreaChange value: ', value);
    setPlainTextAreaValue(editor.getText(value));
  };

  const handleEditorSubmit = (e) => {
    console.log('handleEditorSubmit: ', e);
    console.log('handleEditorSubmit checkBroadcast: ', checkBroadcast);
    console.log('handleEditorSubmit subjectValue: ', subjectValue);
    console.log('handleEditorSubmit textAreaValue: ', textAreaValue);
    console.log('handleEditorSubmit plainTextAreaValue: ', plainTextAreaValue);
    console.log('handleEditorSubmit uplFiles: ', uplFiles);
    const formData = new FormData();
    if (uplFiles.length > 0) {
      uplFiles.forEach((uplFile, index) => {
        formData.append('file' + (index + 1), uplFile);
      });
    }
    formData.append(
      'data',
      JSON.stringify({
        data: removeEmpty({
          //     comment_txt: textAreaValue.replace(/<p><br><\/p>/g, ''),
          comment_txt: textAreaValue,
          comment_plain_txt: plainTextAreaValue,
          subj_txt: subjectValue,
          broadcast_message_approve: checkBroadcast,
          maybe_billing_only: maybeBillingOnly,
          maybe_portal_users: maybePortalUsers,
          suffix: paramsMsgData?.suffix ?? null,
        }),
      }),
    );
    console.log('handleEditorSubmit formData: ', formData);
    const headers = { 'X-Auth-Token': kz_login.auth_token };
    console.log(' headers : ', headers);

    zbrtMessages({
      account_id: child_account.data?.id ? child_account.data?.id : kz_account.data?.id,
      method: 'POST',
      headers,
      data: formData,
    })
      .then((resp) => {
        console.log('zbrtMessagesComments resp: ', resp);
        RefreshState();
        setAddMessageHidden(true);
      })
      .catch(() => {
        console.log('zbrtMessagesComments errors!');
        ant_message.error('comment failed.');
      })
      .finally(() => {
        formData.forEach(function (val, key) {
          formData.delete(key);
        });
        setSubjectValue('');
        setTextAreaValue('');
        setPlainTextAreaValue('');
        setUplFiles([]);
        setCheckBroadcast(false);
        setParamsMsgData(false);
      });
  };

  const handleEditorCancel = () => {
    setTextAreaValue('');
    setPlainTextAreaValue('');
    setSubjectValue('');
    setUplFiles([]);
    setCheckBroadcast(false);
    setAddMessageHidden(true);
  };

  const upload_props = {
    listType: 'picture',
    maxCount: '4',
    multiple: true,
    beforeUpload: (file) => {
      console.log('file size: ', file.size);
      if (file.size < 10000000) {
        const uplFiles_local = uplFiles;
        uplFiles_local.push(file);
        setUplFiles(
          uplFiles_local.filter(
            (obj, index, self) => index === self.findIndex((t) => t.name === obj.name),
          ),
        );
        return false;
      } else {
        console.log('beforeUpload errors!');
        ant_message.error('File is Very big.');
      }
    },
    fileList: uplFiles,
    onRemove: (file) => {
      console.log('file: ', file);
      const uplFiles_local = uplFiles.filter((element) => element.name !== file.name);
      console.log('uplFiles_local: ', uplFiles_local);
      setUplFiles(uplFiles_local);
    },
  };

  const onBroadcastCheckboxChange = (e) => {
    setCheckBroadcast(e.target.checked);
  };

  return (
    <Fragment>
      <Card hoverable className={styles.card} {...cardProps}>
        <Card.Meta
          title={
            <Fragment>
              <Flex justify="space-between">
                <Flex gap="middle" align="center">
                  {!isSmallDevice && brt_child_account?.data?.mdm_stakeholder?.name ? (
                    <span style={{ marginRight: '1em' }}>
                      {formatMessage({
                        id: 'core.Messages',
                        defaultMessage: 'Messages',
                      })}
                    </span>
                  ) : null}
                  {(child_account.data?.id ||
                    !kz_login?.data?.is_reseller ||
                    brt_user?.roles?.includes('broadcast_messaging')) &&
                  addMessageHidden &&
                  authority?.currentAuthority?.includes('allow_update_requests') ? (
                    <Tooltip
                      placement="bottom"
                      title={formatMessage({
                        id: 'core.add_message_btn',
                        defaultMessage: 'add message',
                      })}
                      arrow={{ pointAtCenter: true }}
                      color={settings.primaryColor}
                    >
                      <Button
                        danger
                        type="link"
                        size="small"
                        icon={<PlusCircleOutlined style={{ color: settings.primaryColor }} />}
                        onClick={() => {
                          console.log('Add message clicked: ');
                          setAddMessageHidden(false);
                        }}
                      />
                    </Tooltip>
                  ) : null}
                  <HeaderSearch
                    className={`${gh_styles.action} ${gh_styles.search}`}
                    style={{ marginLeft: '1em', display: 'inline-flex' }}
                    onSearch={(value) => {
                      console.log('input', value);
                    }}
                    onChange={onSearchChange}
                  />
                  <ReloadOutlined style={{ color: settings.primaryColor }} onClick={RefreshState} />
                  {authority?.currentAuthority?.includes('show_tech_details') &&
                  child_account.data &&
                  kz_account?.data?.is_reseller &&
                  telegramChatLink === false ? (
                    <Tooltip
                      placement="bottom"
                      title={formatMessage({
                        id: 'core.add_telegram_btn',
                        defaultMessage: 'add Telegram',
                      })}
                      arrow={{ pointAtCenter: true }}
                      color={settings.primaryColor}
                    >
                      <Button
                        danger
                        type="link"
                        size="small"
                        icon={
                          <SendOutlined rotate={-45} style={{ color: settings.primaryColor }} />
                        }
                        onClick={() => {
                          console.log('Add telegram clicked: ');
                          addTelegramChat();
                        }}
                      />
                    </Tooltip>
                  ) : (
                    <></>
                  )}
                </Flex>
                <Flex gap="middle">
                  <p style={{ float: 'right', display: 'inline-flex', marginRight: '2em' }}>
                    {!isSmallDevice
                      ? `${formatMessage({
                          id: 'core.pagination',
                          defaultMessage: 'pagination',
                        })}: `
                      : null}
                    <Switch
                      style={{ marginLeft: '1em', marginTop: '0.4em' }}
                      checked={!!isPaginated}
                      onChange={handlePagination}
                      size="small"
                    />
                  </p>
                  {!child_account.data?.id && kz_account?.data?.is_reseller ? (
                    <p style={{ float: 'right', display: 'inline-flex', marginRight: '2em' }}>
                      {!isSmallDevice
                        ? `${formatMessage({
                            id: 'core.show_all_messages',
                            defaultMessage: 'show all',
                          })}: `
                        : null}
                      <Switch
                        style={{ marginLeft: '1em', marginTop: '0.4em' }}
                        checked={!!showAllMessages}
                        onChange={handleShowAllMessages}
                        size="small"
                      />
                    </p>
                  ) : null}
                  {!showAllMessages ? (
                    <p style={{ float: 'right', display: 'inline-flex', marginRight: '2em' }}>
                      {!isSmallDevice
                        ? `${formatMessage({
                            id: 'core.show_closed_messages',
                            defaultMessage: 'show closed',
                          })}: `
                        : null}
                      <Switch
                        style={{ marginLeft: '1em', marginTop: '0.4em' }}
                        checked={!!showClosedMessages}
                        onChange={handleShowClosedMessages}
                        size="small"
                      />
                    </p>
                  ) : null}
                </Flex>
              </Flex>
              <Form
                form={form}
                hidden={addMessageHidden}
                layout="vertical"
                style={{ margin: '1em' }}
              >
                {!child_account.data?.id &&
                kz_login?.data?.is_reseller &&
                brt_user?.roles?.includes('broadcast_messaging') ? (
                  <Alert
                    message={
                      formatMessage({
                        id: 'core.Warning',
                        defaultMessage: 'Warning',
                      }) + '!'
                    }
                    description={
                      formatMessage({
                        id: 'core.BroadcastMessage',
                        defaultMessage: 'This message will be sent to ALL ACCOUNTS',
                      }) + '!!!'
                    }
                    type="warning"
                    style={{ display: 'block', marginBottom: '1em', textAlign: 'center' }}
                  />
                ) : null}
                {!child_account.data?.id &&
                kz_login?.data?.is_reseller &&
                brt_user?.roles?.includes('broadcast_messaging') ? (
                  <>
                    <Form.Item name="broadcast_message_approve">
                      <Checkbox checked={checkBroadcast} onChange={onBroadcastCheckboxChange}>
                        {formatMessage({
                          id: 'core.ApproveBroadcastMessage',
                          defaultMessage: 'Approve broadcast message',
                        })}
                      </Checkbox>
                    </Form.Item>

                    <Radio.Group
                      name="maybe_billing_only"
                      defaultValue="all_accounts"
                      size="small"
                      style={{ marginBottom: 24 }}
                      onChange={(e) =>
                        setMaybeBillingOnly(e.target.value ? e.target.value : 'all_accounts')
                      }
                    >
                      <Radio.Button value="all_accounts">All accounts</Radio.Button>
                      <Radio.Button value="auto_billing_only">Auto billing only</Radio.Button>
                    </Radio.Group>
                    <Radio.Group
                      name="maybe_portal_users"
                      defaultValue="mailing_matrix"
                      size="small"
                      style={{ marginLeft: 16, marginBottom: 24 }}
                      onChange={(e) =>
                        setMaybePortalUsers(e.target.value ? e.target.value : 'mailing_matrix')
                      }
                    >
                      <Radio.Button value="mailing_matrix">mailing matrix</Radio.Button>
                      <Radio.Button value="portal_users">portal users</Radio.Button>
                    </Radio.Group>
                  </>
                ) : null}
                <Form.Item
                  label={formatMessage({
                    id: 'core.Subject',
                    defaultMessage: 'Subject',
                  })}
                >
                  <Input onChange={handleSubjectChange} value={subjectValue} />
                </Form.Item>
                <Form.Item
                  label={formatMessage({
                    id: 'core.Comment',
                    defaultMessage: 'Comment',
                  })}
                >
                  <ReactQuill
                    modules={quill_modules}
                    value={textAreaValue}
                    onChange={handleTextAreaChange}
                  />
                </Form.Item>
                <Form.Item>
                  <Upload {...upload_props}>
                    <Button icon={<UploadOutlined />}>Upload (Max: 4)</Button>
                  </Upload>
                </Form.Item>
                <Form.Item style={{ marginTop: '1em' }}>
                  <Button
                    htmlType="submit"
                    loading={editorSubmitting}
                    onClick={handleEditorSubmit}
                    type="primary"
                    disabled={
                      !child_account.data?.id &&
                      kz_login?.data?.is_reseller &&
                      brt_user?.roles?.includes('broadcast_messaging')
                        ? !checkBroadcast
                        : false
                    }
                  >
                    {formatMessage({
                      id: 'core.Save',
                      defaultMessage: 'Save',
                    })}
                  </Button>
                  <Button style={{ marginLeft: '1em' }} onClick={handleEditorCancel}>
                    {formatMessage({
                      id: 'core.Cancel',
                      defaultMessage: 'Cancel',
                    })}
                  </Button>
                </Form.Item>
              </Form>
            </Fragment>
          }
          description={
            <Table
              dataSource={dataSource}
              rowKey="id"
              columns={columns}
              bordered
              pagination={isPaginated}
              loading={dataSourceLoading}
              size="small"
              style={{ backgroundColor: 'white' }}
              rowClassName={(record) => {
                if (record.roles) {
                  return record.roles.includes('consumer_services_provided')
                    ? null
                    : table_styles.no_csprole;
                }
                return null;
              }}
            />
          }
        />
      </Card>
      {/*      <MessageDrawer
        isMessageDrawerVisible={isMessageDrawerVisible}
        onMessageDrawerClose={onMessageDrawerClose}
        selectedMessageId={selectedMessageId}
        selectedAccountId={selectedAccountId}
        selectedMessageWasNotRead={selectedMessageWasNotRead}
        messagesRefresh={RefreshState}
      />
*/}
      <MessageDrawerTree
        isMessageDrawerVisible={isMessageDrawerTreeVisible}
        onMessageDrawerClose={onMessageDrawerTreeClose}
        selectedMessageId={selectedMessageId}
        selectedAccountId={selectedAccountId}
        selectedMessageWasNotRead={selectedMessageWasNotRead}
        messagesRefresh={RefreshState}
      />
    </Fragment>
  );
};

export default connect(
  ({
    settings,
    kz_account,
    kz_user,
    kz_login,
    child_account,
    brt_child_account,
    brt_user,
    authority,
  }) => ({
    settings,
    kz_account,
    kz_user,
    kz_login,
    child_account,
    brt_child_account,
    brt_user,
    authority,
  }),
)(AllMessagesTable);
