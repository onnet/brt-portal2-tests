import React, { useEffect, useState, Fragment } from 'react';
import Moment from 'react-moment';
import * as _ from 'lodash';
import ReactQuill, { Quill } from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { useIntl, connect, history } from 'umi';
import { UploadOutlined, PlusCircleOutlined } from '@ant-design/icons';
import {
  Card,
  Button,
  Table,
  Switch,
  Tooltip,
  Form,
  Input,
  message as ant_message,
  Upload,
  Alert,
  Checkbox,
} from 'antd';
import { useMediaQuery } from 'react-responsive';
import { gregorianToDate } from 'onnet-portal/core/utils/subroutine';
import { zbrtMessages } from '@/pages/brt-portal/services/zbrt';
import gh_styles from 'onnet-portal/core/components/HeaderSearch/globhead.less';
import styles from 'onnet-portal/core/style.less';
import table_styles from '../components/BRTChildrenTable.less';
import { cardProps } from 'onnet-portal/core/utils/props';
import HeaderSearch from 'onnet-portal/core/components/HeaderSearch';
import MessageDrawer from '../components/MessageDrawer';

const ResellerChildrenTable = (props) => {
  const { dispatch, settings, kz_account, kz_login, child_account, brt_child_account, brt_user } =
    props;
  const { formatMessage } = useIntl();
  const [form] = Form.useForm();

  const [isPaginated, setIsPaginated] = useState({ position: 'bottom' });
  const [dataSource, setDataSource] = useState([]);
  const [dataSales, setDataSales] = useState([]);
  const [dataSourceLoading, setDataSourceLoading] = useState(true);
  const [isMessageDrawerVisible, setIsMessageDrawerVisible] = useState(false);
  const [selectedMessageId, setSelectedMessageId] = useState(false);
  const [selectedAccountId, setSelectedAccountId] = useState(false);
  const [editorSubmitting] = useState(false);
  const [textAreaValue, setTextAreaValue] = useState('');
  const [subjectValue, setSubjectValue] = useState('');
  const [addMessageHidden, setAddMessageHidden] = useState(true);
  const [uplFile, setUplFile] = useState(false);
  const [checkBroadcast, setCheckBroadcast] = useState(false);

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });

  const Block = Quill.import('blots/block');
  Block.tagName = 'div';
  Quill.register(Block);

  const quill_modules = {
    clipboard: {
      matchVisual: false,
    },
  };

  useEffect(() => {
    if (kz_account.data) {
      RefreshState();
    }
  }, [kz_account, child_account]);

  function RefreshState() {
    setDataSourceLoading(true);
    zbrtMessages({
      account_id: child_account.data?.id ? child_account.data?.id : kz_account.data?.id,
      method: 'GET',
    })
      .then((resp) => {
        console.log('zbrtMessages: ', resp);
        setDataSales(resp.data);
        setDataSource(resp.data);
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
    setDataSourceLoading(false);
  }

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
      setIsPaginated({ position: 'bottom' });
    } else {
      setIsPaginated(false);
    }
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
            setIsMessageDrawerVisible(true);
          }}
        >
          {text}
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
      // width: '9%',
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
      // width: '9%',
      align: 'center',
    },
    {
      title: formatMessage({ id: 'core.LastActivity', defaultMessage: 'Last activity' }),
      dataIndex: 'last_activity',
      key: 'last_activity',
      align: 'center',
      // width: '9%',
      render: (text, record) => {
        if (record.modified) {
          return <Moment fromNow>{gregorianToDate(record.modified)}</Moment>;
        }
        return null;
      },
    },
  ];

  const columns = [...columns1, ...columns2, ...columns3];

  const onMessageDrawerClose = () => {
    setIsMessageDrawerVisible(false);
  };

  const handleSubjectChange = (e) => {
    setSubjectValue(e.target.value);
    console.log('handleSubjectChange e.target.value: ', e.target.value);
  };

  const handleTextAreaChange = (value) => {
    setTextAreaValue(value);
    console.log('handleTextAreaChange value: ', value);
  };

  const handleEditorSubmit = (e) => {
    console.log('handleEditorSubmit: ', e);
    console.log(
      'handleEditorSubmit broadcast_message_approve.checked: ',
      broadcast_message_approve.checked,
    );
    console.log(
      'handleEditorSubmit broadcast_message_approve.value: ',
      broadcast_message_approve.value,
    );
    console.log('handleEditorSubmit subjectValue: ', subjectValue);
    console.log('handleEditorSubmit textAreaValue: ', textAreaValue);
    console.log('handleEditorSubmit uplFile: ', uplFile);
    const formData = new FormData();
    if (uplFile) formData.append('file', uplFile);
    formData.append(
      'data',
      JSON.stringify({
        data: {
          filename: uplFile.name,
          //     comment_txt: textAreaValue.replace(/<p><br><\/p>/g, ''),
          comment_txt: textAreaValue,
          subj_txt: subjectValue,
          broadcast_message_approve: broadcast_message_approve.checked,
        },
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
        setUplFile(false);
        setCheckBroadcast(false);
      });
  };

  const handleEditorCancel = () => {
    setTextAreaValue('');
    setSubjectValue('');
    setUplFile(false);
    setCheckBroadcast(false);
    setAddMessageHidden(true);
  };

  const upload_props = {
    listType: 'picture',
    maxCount: '1',
    beforeUpload: (file) => {
      setUplFile(file);
      return false;
    },
    fileList: uplFile ? [uplFile] : [],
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
              addMessageHidden ? (
                <Tooltip
                  placement="bottom"
                  title={formatMessage({
                    id: 'core.add_message_btn',
                    defaultMessage: 'add message',
                  })}
                  arrowPointAtCenter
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
              <p style={{ float: 'right', display: 'inline-flex' }}>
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
                  <Form.Item name="broadcast_message_approve">
                    <Checkbox checked={checkBroadcast} onChange={onBroadcastCheckboxChange}>
                      {formatMessage({
                        id: 'core.ApproveBroadcastMessage',
                        defaultMessage: 'Approve broadcast message',
                      })}
                    </Checkbox>
                  </Form.Item>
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
                    <Button icon={<UploadOutlined />}>Upload (Max: 1)</Button>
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
      <MessageDrawer
        isMessageDrawerVisible={isMessageDrawerVisible}
        onMessageDrawerClose={onMessageDrawerClose}
        selectedMessageId={selectedMessageId}
        selectedAccountId={selectedAccountId}
        messagesRefresh={RefreshState}
      />
    </Fragment>
  );
};

export default connect(
  ({ settings, kz_account, kz_login, child_account, brt_child_account, brt_user }) => ({
    settings,
    kz_account,
    kz_login,
    child_account,
    brt_child_account,
    brt_user,
  }),
)(ResellerChildrenTable);
