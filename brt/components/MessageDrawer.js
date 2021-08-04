import React, { useState, useEffect, Fragment } from 'react';
import ReactJson from 'react-json-view';
import * as _ from 'lodash';
import { useMediaQuery } from 'react-responsive';
import numeral from 'numeral';
import Moment from 'react-moment';
import moment from 'moment';
import ReactQuill, { Quill, Mixin, Toolbar } from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import ReactHtmlParser from 'react-html-parser';
import { useIntl, connect } from 'umi';
import {
  Drawer,
  Collapse,
  Card,
  Table,
  Comment,
  Avatar,
  Tooltip,
  List,
  Upload,
  message as ant_message,
  Button,
  Form,
  Input,
} from 'antd';
import { FileOutlined, UploadOutlined, PlusCircleOutlined, PlusOutlined } from '@ant-design/icons';
import {
  zbrtMessages,
  zbrtMessagesComments,
  zbrtMessagesAtt,
} from '@/pages/brt-portal/services/zbrt';
import { reactJsonProps } from 'onnet-portal/core/utils/props';
import { gregorianToDate } from 'onnet-portal/core/utils/subroutine';
import { cardProps } from 'onnet-portal/core/utils/props';
import styles from 'onnet-portal/core/style.less';
import { branchEndObjects } from '@/pages/onnet-portal/core/utils/subroutine';
import ResellerAccountIdRoles from './ResellerAccountIdRoles';
import ResellerAccountIdTags from './ResellerAccountIdTags';
import DownloadMsgAtt from './DownloadMsgAtt';
import { zbrtVariables } from '@/pages/brt-portal/services/zbrt';
import {
  kzRequest,
  accountsUrl,
  timeRange,
  JSON_HEADERS,
  PDF_HEADERS,
  CSV_HEADERS,
} from 'onnet-portal/core/services/kazoo';

const { Panel } = Collapse;
const { TextArea } = Input;

const MessageDrawer = (props) => {
  const [message, setMessage] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [fileList, setFileList] = useState([]);
  const [commentId, setCommentId] = useState(false);
  const [editorSubmitting, setEditorSubmitting] = useState(false);
  const [editorValue, setEditorValue] = useState('');
  const [addCommentHidden, setAddCommentHidden] = useState(true);

  const {
    settings,
    selectedAccountId,
    selectedMessageId,
    kz_account,
    kz_login,
    authority,
    onMessageDrawerClose,
    isMessageDrawerVisible,
    messagesRefresh,
    child_account,
  } = props;

  var Block = Quill.import('blots/block');
  Block.tagName = 'div';
  Quill.register(Block);

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  useEffect(() => {
    if (kz_account.data) {
      RefreshState();
    }
  }, [kz_account, selectedMessageId]);

  function RefreshState() {
    if (selectedMessageId) {
      console.log('useEffect selectedMessageId: ', selectedMessageId);
      zbrtMessages({
        account_id: selectedAccountId,
        doc_id: selectedMessageId,
        method: 'GET',
      })
        .then((resp) => {
          console.log('zbrtMessages resp: ', resp);
          setMessage(resp.data);
        })
        .catch(() => console.log('zbrtVariables errors!'));
    }
  }

  const comments_ts = message?.comments
    ? Object.keys(message?.comments).sort(function (a, b) {
        return b - a;
      })
    : [];

  const upload_props = {
    //    onRemove: (file) => {
    //      const index = fileList.indexOf(file);
    //      const newFileList = fileList.slice();
    //      newFileList.splice(index, 1);
    //      setFileList(newFileList);
    //    },
    //    beforeUpload: (file) => {
    //      const newFileList = [...fileList, file];
    //      setFileList(newFileList);
    //      console.log('newFileList: ', newFileList);
    //      //      return false;
    //    },
    customRequest: async (options) => {
      console.log('customRequest options: ', options);
      const { onSuccess, onError, file, onProgress } = options;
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
    },
    fileList,
  };

  function att_to_list(message, cmt_ts) {
    console.log('inside List dataSource ts:', cmt_ts);
    console.log('message?.comments[cmt_ts]:', message?.comments[cmt_ts]);
    console.log(
      'message?.comments[cmt_ts]?.comment_attachments:',
      message?.comments[cmt_ts]?.comment_attachments,
    );
    const attachments_ts = message?.comments[cmt_ts]?.comment_attachments
      ? Object.keys(message?.comments[cmt_ts]?.comment_attachments).sort(function (a, b) {
          return b - a;
        })
      : [];
    console.log('attachments_ts: ', attachments_ts);
    const att_jobjs = attachments_ts.map(
      (att_ts, idx) => message?.comments[cmt_ts]?.comment_attachments[att_ts],
    );
    console.log('att_jobjs: ', att_jobjs);
    if (message?.comments[cmt_ts].user_id === kz_login?.data?.owner_id) {
      const att_jobjs2 = [...att_jobjs, { key: 'value' }];
      console.log('att_jobjs2: ', att_jobjs2);
      return att_jobjs2;
    } else {
      return att_jobjs;
    }
  }

  //const Editor = ({ onChange, onSubmit, submitting, value }) => (
  //  <>
  //    <Form.Item>
  //      <TextArea rows={4} onChange={onChange} />
  ///  <TextArea rows={4} onChange={handleEditorChange} value={editorValue} />
  //    </Form.Item>
  //    <Form.Item>
  //      <Button htmlType="submit" loading={submitting} onClick={onSubmit} type="primary">
  //        Add Comment
  //      </Button>
  //    </Form.Item>
  //  </>
  //);

  const handleEditorChange = (value) => {
    console.log('handleEditorChange value: ', value);
    //    console.log('handleEditorChange e.target: ', e.target);
    //    console.log('handleEditorChange e.target.value: ', e.target.value);
    setEditorValue(value);
  };

  const handleEditorSubmit = (value, e) => {
    console.log('handleEditorSubmit value: ', value);
    console.log('handleEditorSubmit editorValue: ', editorValue);
    console.log('handleEditorSubmit: ', e);
    zbrtMessagesComments({
      account_id: selectedAccountId,
      doc_id: selectedMessageId,
      method: 'POST',
      //   data: { comment_txt: editorValue.replace(/<p><br><\/p>/g, '') },
      data: { comment_txt: editorValue },
    })
      .then((resp) => {
        console.log('zbrtMessagesComments resp: ', resp);
        RefreshState();
        setEditorValue('');
        setAddCommentHidden(true);
        messagesRefresh();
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
              <Tooltip
                placement="bottom"
                title={formatMessage({
                  id: 'core.add_comment_btn',
                  defaultMessage: 'add comment',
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
                    //          setDailyFeeDocId(record?.id);
                    //          setIsRatesDrawerEditDailyServices(true);
                    console.log('Add comment clicked: ', selectedMessageId);
                    setAddCommentHidden(false);
                  }}
                />
              </Tooltip>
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
      visible={isMessageDrawerVisible}
    >
      <Fragment>
        <Collapse accordion defaultActiveKey={['0']}>
          {comments_ts.map((cmt_ts, idx) => (
            <Panel
              header=<Fragment>
                <Moment format="YYYY-MM-DD HH:mm:ss">{gregorianToDate(cmt_ts)}</Moment>{' '}
                <small>
                  (
                  <Moment fromNow>
                    {gregorianToDate(message?.comments[cmt_ts].comment_timestamp)}
                  </Moment>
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
              key={idx}
            >
              <Card hoverable className={styles.card} {...cardProps} key="cntoperations">
                <Card.Meta
                  description=<Fragment>
                    <span style={{ color: '#2a2f49', paddingBottom: '2em' }}>
                      {ReactHtmlParser(message?.comments[cmt_ts].comment_txt)}
                    </span>
                    {att_to_list(message, cmt_ts).length > 0 ? (
                      <Fragment>
                        <div
                          style={{
                            paddingTop: '1em',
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
                          grid={{
                            gutter: 16,
                            xs: 1,
                            sm: 2,
                            md: 4,
                            lg: 4,
                            xl: 6,
                            xxl: 3,
                          }}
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
                                        arrowPointAtCenter
                                        color={settings.primaryColor}
                                      >
                                        <Button
                                          danger
                                          type="link"
                                          size="small"
                                          icon={
                                            <UploadOutlined
                                              style={{ color: settings.primaryColor }}
                                            />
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
                />
              </Card>
            </Panel>
          ))}
          {authority?.currentAuthority?.includes('show_tech_details') ? (
            <Panel
              header={`${formatMessage({
                id: 'core.Details',
                defaultMessage: 'Details',
              })}`}
              key="33"
            >
              <Card hoverable className={styles.card} {...cardProps} key="craneoperations">
                <Card.Meta description={<ReactJson src={message} {...reactJsonProps} />} />
              </Card>
            </Panel>
          ) : null}
        </Collapse>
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
}))(MessageDrawer);
