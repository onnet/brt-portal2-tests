import {
  zbrtMessages,
  zbrtMessagesAtt,
  zbrtMessagesComments,
} from '@/pages/brt-portal/services/zbrt';
import styles from '@/pages/brt-portal/style.less';
import { cardProps, reactJsonProps } from '@/pages/brt-portal/utils/props';
import { gregorianToDate, removeEmpty } from '@/pages/brt-portal/utils/subroutine';
import { FileOutlined, PlusCircleOutlined, UploadOutlined } from '@ant-design/icons';
import {
  Button,
  Card,
  Collapse,
  Drawer,
  Form,
  List,
  Tooltip,
  Upload,
  Tree,
  message as ant_message,
} from 'antd';
import { Fragment, useEffect, useState } from 'react';
import ReactHtmlParser from 'react-html-parser';
import ReactJson from 'react-json-view';
import Moment from 'react-moment';
import ReactQuill, { Quill } from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';
import DownloadMsgAtt from './DownloadMsgAtt';

const { Panel } = Collapse;

const MessageDrawerTree = (props) => {
  const [message, setMessage] = useState(false);
  const [, setUploading] = useState(false);
  const [fileList, setFileList] = useState([]);
  const [commentId, setCommentId] = useState(false);
  const [editorSubmitting] = useState(false);
  const [editorValue, setEditorValue] = useState('');
  const [editorPlainTxtValue, setEditorPlainTxtValue] = useState('');
  const [addCommentHidden, setAddCommentHidden] = useState(true);
  const [uplFiles, setUplFiles] = useState([]);

  const {
    dispatch,
    settings,
    selectedAccountId,
    selectedMessageId,
    selectedMessageWasNotRead,
    kz_account,
    kz_login,
    authority,
    onMessageDrawerClose,
    isMessageDrawerVisible,
    messagesRefresh,
    child_account,
  } = props;

  const Block = Quill.import('blots/block');
  Block.tagName = 'div';
  Quill.register(Block, true);

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  useEffect(() => {
    if (kz_account.data) {
      RefreshState();
    }
  }, [kz_account, selectedMessageId, selectedAccountId]);

  function RefreshState() {
    if (selectedMessageId && selectedAccountId) {
      console.log('useEffect selectedMessageId: ', selectedMessageId);
      console.log('useEffect selectedMessageId selectedAccountId: ', selectedAccountId);
      zbrtMessages({
        account_id: selectedAccountId,
        doc_id: selectedMessageId,
        method: 'GET',
      })
        .then((resp) => {
          console.log('useEffect selectedMessageId zbrtMessages resp: ', resp);
          setMessage(resp.data);
          if (selectedMessageWasNotRead) {
            console.log('About to start messagesRefresh because of selectedMessageWasNotRead.');
            messagesRefresh();
            dispatch({ type: 'brt_unread_messages/debouncedRefresh', payload: {} });
          }
        })
        .catch(() => console.log('zbrtMessages errors!'));
    }
  }

  const comments_ts = message?.comments
    ? Object.keys(message?.comments).sort(function (a, b) {
        return b - a;
      })
    : [];

  const upload_props = {
    multiple: false,
    customRequest: async (options) => {
      console.log('customRequest options: ', options);
      const { file } = options;
      console.log("file: ", file);
      console.log("fileList: ", fileList);
      if(file.size < 1000000) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append(
          'data',
          JSON.stringify({ data: { filename: file.name, comment_id: commentId } }),
        );
        zbrtMessagesAtt({
          headers: {
            'X-Auth-Token': kz_login.auth_token,
          },

          account_id: selectedAccountId,
          doc_id: selectedMessageId,
          method: 'POST',
          filename: file.name,
          data: formData,
        })
          .then((resp) => {
            console.log('zbrtMessagesAtt resp: ', resp);
            setFileList([]);
            setUploading(false);
            if (resp.status === 'success') {
              ant_message.success('upload successfully.');
            } else {
              console.log('zbrtMessagesAtt !!!!!!!! resp.status: ', resp.status);
              ant_message.error('upload failed!');
            }
            RefreshState();
            messagesRefresh();
          })
          .catch(() => {
            console.log('zbrtMessagesAtt errors!');
            setUploading(false);
            ant_message.error('upload failed!');
          });
      } else {
        console.log('beforeUpload errors!');
        ant_message.error('File is Very big.');
      }
    },
    fileList,
  };

  function att_to_list(msg, cmt_ts) {
    console.log('inside List dataSource ts:', cmt_ts);
    console.log('msg?.comments[cmt_ts]:', msg?.comments[cmt_ts]);
    console.log(
      'msg?.comments[cmt_ts]?.comment_attachments:',
      msg?.comments[cmt_ts]?.comment_attachments,
    );
    const attachments_ts = msg?.comments[cmt_ts]?.comment_attachments
      ? Object.keys(msg?.comments[cmt_ts]?.comment_attachments).sort(function (a, b) {
          return b - a;
        })
      : [];
    console.log('attachments_ts: ', attachments_ts);
    const att_jobjs = attachments_ts.map(
      (att_ts) => msg?.comments[cmt_ts]?.comment_attachments[att_ts],
    );
    console.log('att_jobjs: ', att_jobjs);
    if (msg?.comments[cmt_ts].user_id === kz_login?.data?.owner_id) {
      const att_jobjs2 = [...att_jobjs, { key: 'value' }];
      console.log('att_jobjs2: ', att_jobjs2);
      return att_jobjs2;
    }
    return att_jobjs;
  }

  const handleEditorChange = (value, delta, source, editor) => {
    console.log('handleEditorChange value: ', value);
    setEditorValue(value);
    setEditorPlainTxtValue(editor.getText(value));
  };

  const handleCloseConversationSubmit = () => {
    console.log('handleCloseConversationSubmit');
    zbrtMessages({
      account_id: selectedAccountId,
      doc_id: selectedMessageId,
      method: 'DELETE',
    })
      .then((resp) => {
        console.log('zbrtMessages resp: ', resp);
        console.log('About to start messagesRefresh because message closed.');
        messagesRefresh();
        dispatch({ type: 'brt_unread_messages/debouncedRefresh', payload: {} });
        onMessageDrawerClose();
      })
      .catch(() => console.log('zbrtMessages errors!'));
  };

  const handleEditorSubmit = (value, e) => {
    console.log('handleEditorSubmit value: ', value);
    console.log('handleEditorSubmit editorValue: ', editorValue);
    console.log('handleEditorSubmit: ', e);

    const formData = new FormData();
    if (uplFiles.length > 0) {
      uplFiles.forEach((uplFile, index) => {
        formData.append('file' + (index + 1), uplFile);
      })
    }
    formData.append(
      'data',
          JSON.stringify({ data: { comment_txt: editorValue, comment_plain_txt: editorPlainTxtValue } })
    );
    console.log("handleEditorSubmit data: ", formData.get('data'));
    const headers = { 'X-Auth-Token': kz_login.auth_token };
    console.log(' headers : ', headers);
    console.log('handleEditorSubmit formData: ', formData);
    zbrtMessagesComments({
      account_id: selectedAccountId,
      doc_id: selectedMessageId,
      method: 'POST',
      headers,
      data: formData,
    })
      .then((resp) => {
        console.log('zbrtMessagesComments resp: ', resp);
        RefreshState();
        setEditorValue('');
        setAddCommentHidden(true);
        messagesRefresh();
        setUplFiles([]);
      })
      .catch(() => {
        console.log('zbrtMessagesComments errors!');
        ant_message.error('comment failed.');
      });
  };

  const handleEditorCancel = () => {
    setEditorValue('');
    setAddCommentHidden(true);
  };

  let items_mess = [];
  for (let i = 0; i < comments_ts.length; i++) {
    let cmt_ts = comments_ts[i];
    let item_mess = {
      key: 'msg_drawer_panel_key_' + i,
      title: () => {
        const items = [
          {
            key: '1',
            label: (
              <Fragment>
                <Moment format="YYYY-MM-DD HH:mm:ss">{gregorianToDate(cmt_ts)}</Moment>{' '}
                <small>
                  (<Moment fromNow>{gregorianToDate(message?.comments[cmt_ts].comment_timestamp)}</Moment>
                  )
                </small>
                <b style={{ color: settings.primaryColor, paddingLeft: '1em' }}>
                  {message?.comments[cmt_ts].first_name} {message?.comments[cmt_ts].last_name} (
                    {message?.comments[cmt_ts].email
                      ? message?.comments[cmt_ts].email
                      : message?.comments[cmt_ts].username}
                  )
                </b>
                {message?.comments[cmt_ts]?.comment_attachments?.length > 0 ? (
                  <b style={{ color: settings.primaryColor, paddingLeft: '1em' }}>
                    <FileOutlined />
                  </b>
                ) : null}
              </Fragment>
            ),
            children: 
              <Card hoverable className={styles.card} {...cardProps} key="cntoperations">
                <Card.Meta
                  description={
                    <Fragment>
                      <span style={{ color: '#2a2f49', paddingBottom: '2em' }}>
                        {ReactHtmlParser(message?.comments[cmt_ts].comment_txt)}
                      </span>
                      {att_to_list(message, cmt_ts).length > 0 ? (
                        <Fragment>
                          <div
                            style={{
                              paddingTop: '0em',
                              paddingLeft: '1.5em',
                              paddingBottom: '0.5em',
                            }}
                            >
                            {formatMessage({
                              id: 'core.Files',
                              defaultMessage: 'Files',
                            })}
                          </div>
                          <List
                            grid={
                              {
                              }
                            }
                            size="small"
                            dataSource={att_to_list(message, cmt_ts)}
                            renderItem={(item) =>
                              item.upload_ts ? (
                                <List.Item>
                                  <Card
                                    size="small"
                                    title={
                                      <div style={{ textAlign: 'center' }}>
                                        <Moment format="YYYY-MM-DD HH:mm:ss">
                                          {gregorianToDate(item.upload_ts)}
                                        </Moment>
                                      </div>
                                    }
                                  >
                                    <div style={{ textAlign: 'center' }}>
                                      <DownloadMsgAtt
                                        style={{ textAlign: 'center' }}
                                        account_id={selectedAccountId}
                                        doc_id={selectedMessageId}
                                        filename={item.filename}
                                        comment_id={cmt_ts}
                                        attachment_id={item.upload_ts}
                                        content_type={item.content_type}
                                        />
                                    </div>
                                  </Card>
                                </List.Item>
                              ) : (
                                <List.Item>
                                  <Card
                                    size="small"
                                    title={
                                      <div style={{ textAlign: 'center' }}>
                                        {formatMessage({
                                          id: 'core.Upload_file',
                                          defaultMessage: 'Upload file',
                                        })}
                                      </div>
                                    }
                                    >
                                    <div style={{ textAlign: 'center' }}>
                                      <Upload {...upload_props}>
                                        <Tooltip
                                          placement="bottom"
                                          title={formatMessage({
                                            id: 'core.add_document',
                                            defaultMessage: 'add document',
                                          })}
                                          arrow={{ pointAtCenter: true }}
                                          color={settings.primaryColor}
                                        >
                                          <Button
                                            danger
                                            type="link"
                                            size="small"
                                            icon={
                                              <UploadOutlined style={{ color: settings.primaryColor }} />
                                            }
                                            onClick={() => {
                                              setCommentId(cmt_ts);
                                              //   setIsRatesDrawerEditDailyServices(true);
                                              console.log('Add document clicked');
                                            }}
                                          />
                                        </Tooltip>
                                      </Upload>
                                    </div>
                                  </Card>
                                </List.Item>
                              )
                            }
                          />
                        </Fragment>
                      ) : null}
                    </Fragment>
                  }
                />
              </Card>
            }
        ];
        return (
          <Collapse accordion defaultActiveKey={['1']} items={items} />
        )
      }
    };
    items_mess.push(item_mess);
  }
  if (authority?.currentAuthority?.includes('show_tech_details')) {
    const item_mess = {
      key: '33',
      title: formatMessage({
        id: 'core.Details',
        defaultMessage: 'Details',
      }),
      children_1: (
        <Card hoverable className={styles.card} {...cardProps} key="craneoperations">
          <Card.Meta description={<ReactJson src={message} {...reactJsonProps} />} />
        </Card>
      ),
    };
    items_mess.push(item_mess);
  }

  const upload_props_add_comment = {
    listType: 'picture',
    maxCount: '4',
    multiple: true,
    beforeUpload: (file) => {
      console.log("file size: ", file.size);
      if(file.size < 1000000) {
        let uplFiles_local = uplFiles
        uplFiles_local.push(file);
        setUplFiles(uplFiles_local.filter((obj, index, self) =>
            index === self.findIndex((t) => t.name === obj.name)
          )
        );
        return false;
      } else {
        console.log('beforeUpload errors!');
        ant_message.error('File is Very big.');
      }
    },
    fileList: uplFiles,
    onRemove: (file) => {
      console.log("file: ", file);
      let uplFiles_local = uplFiles.filter(element => element.name !== file.name);
      console.log("uplFiles_local: ", uplFiles_local);
      setUplFiles(uplFiles_local);
    }
  };
  
  return (
    <Drawer
      title={
        <Fragment>
          {!child_account?.data?.id && kz_login?.data?.is_reseller ? (
            <p className={'ant-page-header-heading-title'} style={{ marginBottom: '0.5em' }}>
              {message?.stakeholder_name}
            </p>
          ) : null}
          {addCommentHidden ? (
            <Fragment>
              <b style={{ color: settings.primaryColor, marginRight: '0.5em' }}>
                {message?.subj_txt}
              </b>
              {authority?.currentAuthority?.includes('allow_update_requests') ? (
                <Tooltip
                  placement="bottom"
                  title={formatMessage({
                    id: 'core.add_comment_btn',
                    defaultMessage: 'add comment',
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
                      //          setDailyFeeDocId(record?.id);
                      //          setIsRatesDrawerEditDailyServices(true);
                      console.log('Add comment clicked: ', selectedMessageId);
                      setAddCommentHidden(false);
                    }}
                  />
                </Tooltip>
              ) : null}
            </Fragment>
          ) : (
            <Fragment>
              <b style={{ marginRight: '0.5em', marginBottom: '0.5em' }}>
                {'Добавить комментарий к сообщению: '}
              </b>
              <b
                style={{
                  color: settings.primaryColor,
                  marginRight: '0.5em',
                  marginBottom: '0.5em',
                }}
              >
                {message?.subj_txt}
              </b>
            </Fragment>
          )}
          <Form hidden={addCommentHidden} style={{ margin: '1em' }}>
            <Form.Item>
              <ReactQuill value={editorValue} onChange={handleEditorChange} />
            </Form.Item>
            <Form.Item>
              <Upload {...upload_props_add_comment}>
                <Button icon={<UploadOutlined />}>Upload (Max: 4)</Button>
              </Upload>
            </Form.Item>
            <Form.Item>
              <Button
                htmlType="submit"
                loading={editorSubmitting}
                onClick={handleEditorSubmit}
                type="primary"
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
      width={isSmallDevice ? '100%' : '70%'}
      placement="right"
      onClose={onMessageDrawerClose}
      open={isMessageDrawerVisible}
    >
      <Fragment>
      {/*  <Collapse accordion defaultActiveKey={['msg_drawer_panel_key_0']} items={items_mess} /> */}
        <Tree treeData={items_mess} />

        <Button
          style={{
            marginTop: '1em',
            color: settings.primaryColor,
          }}
          onClick={handleCloseConversationSubmit}
        >
          {formatMessage({
            id: 'core.Close_conversation',
            defaultMessage: 'Close conversation',
          })}
        </Button>
      </Fragment>
    </Drawer>
  );
};

export default connect(({ settings, kz_account, kz_login, authority, child_account }) => ({
  settings,
  kz_account,
  kz_login,
  authority,
  child_account,
}))(MessageDrawerTree);
