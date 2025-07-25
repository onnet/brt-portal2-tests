import {
  zbrtMessages,
  zbrtMessagesAtt,
  zbrtMessagesComments,
} from '@/pages/brt-portal/services/zbrt';
import styles from '@/pages/brt-portal/style.less';
import { cardProps, reactJsonProps } from '@/pages/brt-portal/utils/props';
import { gregorianToDate, removeEmpty } from '@/pages/brt-portal/utils/subroutine';
import {
  FileOutlined,
  PlusCircleOutlined,
  MinusCircleOutlined,
  UploadOutlined,
  RollbackOutlined,
  RightOutlined,
  DownOutlined,
  PaperClipOutlined } from '@ant-design/icons';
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
  Switch,
  Flex,
  message as ant_message,
} from 'antd';
import { Fragment, useEffect, useState } from 'react';
import ReactHtmlParser from 'react-html-parser';
import ReactJson from 'react-json-view';
import Moment from 'react-moment';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import ReactQuill, { Quill } from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';
import DownloadMsgAtt from './DownloadMsgAtt';

const { Panel } = Collapse;

const MessageDrawerTree = (props) => {
  const [message, setMessage] = useState(false);
  const [messageCommentTree, setMessageCommentTree] = useState(false);
  const [, setUploading] = useState(false);
  const [fileList, setFileList] = useState([]);
  const [commentId, setCommentId] = useState(false);
  const [editorSubmitting] = useState(false);
  const [editorValue, setEditorValue] = useState('');
  const [editorPlainTxtValue, setEditorPlainTxtValue] = useState('');
  const [addCommentHidden, setAddCommentHidden] = useState(true);
  const [uplFiles, setUplFiles] = useState([]);
  const [replyMessageId, setReplyMessageId] = useState(false);
  const [expandAll, setExpandAll] = useState([]);
  const [expandCollapseAll, setExpandCollapseAll] = useState([]);
  const [expandAllLength, setExpandAllLength] = useState(0);
  const [expandCollapseAllLength, setExpandCollapseAllLength] = useState(0);
  const [keyMax, setKeyMax] = useState(0);
  const [treeMode, setTreeMode] = useState(false);
  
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
  
  dayjs.extend(relativeTime);

  useEffect(() => {
    if (kz_account.data) {
      RefreshState();
    }
  }, [kz_account, selectedMessageId, selectedAccountId]);
  
  useEffect(() => {
    //  console.log(expandAll);
    //  console.log(expandCollapseAll);
  }, [expandAllLength, expandCollapseAllLength])
  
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
          console.log('RefreshState zbrtMessages resp: ', resp);
          console.log('RefreshState zbrtMessages resp.data.comments: ', resp.data.comments);
          const comments_ordered = Object.keys(resp.data.comments).sort().reduce(
            (obj, key) => { 
              obj[key] = resp.data.comments[key]; 
              return obj;
            }, 
            {}
          );
          const comments_ordered_keys = Object.keys(comments_ordered);
          const keyMax_obj = comments_ordered_keys.length > 0 ? comments_ordered_keys.reduce((a, b) => {
            return a.comment_timestamp > b.comment_timestamp ? a : b
          }) : 0;
          const keyMax_comment_timestamp = comments_ordered_keys.length > 0 ? comments_ordered[keyMax_obj].comment_timestamp : 0;
          let expandLocal = expandAll;
          const comments_tree = Object.keys(comments_ordered).reduce(
            (obj, key) => {
              if (comments_ordered[key].reply_to_message === undefined) {
                obj[key] = comments_ordered[key];
              } else if (updateNestedObject(obj, comments_ordered[key].reply_to_message, key, comments_ordered[key])) {
                expandLocal.push(comments_ordered[key].comment_timestamp);
              } else {
                obj[key] = comments_ordered[key];
              }
              //  obj[key] = resp.data[key]; 
              return obj;
            }, 
            {}
          );
          Object.keys(comments_tree).map(
            (key) => {
              if (comments_tree[key].children === undefined) {
              } else if (typeof comments_tree[key].children === "object") {
                const valuesArr = findValuesByKey(comments_tree[key].children, "comment_timestamp");
                if(valuesArr.includes(keyMax_comment_timestamp)) {
                  expandLocal.push(comments_tree[key].comment_timestamp);
                }
                return valuesArr;
              } else {
              }
              //  obj[key] = resp.data[key];
            }, 
            {}
          );
          expandLocal = expandLocal.filter((item, index) => {
                return expandLocal.indexOf(item) === index
              })
          setExpandAll(expandLocal);
          setExpandCollapseAll(expandLocal);
          setExpandAllLength(expandLocal.length);
          setExpandCollapseAllLength(expandLocal.length);
        //  setExpandAll(keyMaxTreeList);
          
          setKeyMax(keyMax_comment_timestamp);
          setMessage(resp.data);
          setMessageCommentTree(comments_tree);

          if (selectedMessageWasNotRead) {
            console.log('About to start messagesRefresh because of selectedMessageWasNotRead.');
            messagesRefresh();
            dispatch({ type: 'brt_unread_messages/debouncedRefresh', payload: {} });
          }
        })
        .catch((e) => console.log('zbrtMessages errors: ', e));
    }
  }

  function findValuesByKey(obj, key) {
    let results = [];

    function recurse(current) {
      if (typeof current === 'object' && current !== null) {
        for (const k in current) {
          if (current.hasOwnProperty(k)) {
            if (k === key) {
              results.push(current[k]);
            }
            recurse(current[k]);
          }
        }
      }
    }

    recurse(obj);
    return results;
  }

  function updateNestedObject(obj, keyToFind, keyAdd, newValue, currentPath = []) {
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        const currentPathWithKey = [...currentPath, key];
        if (key === keyToFind) {
          if(obj[key].children === undefined) {
            obj[key].children = new Object();
          }
          obj[key].children[keyAdd] = newValue;
          return true; // Ключ найден и обновлен
        } else if (typeof obj[key] === 'object' && obj[key] !== null && key !== 'comment_attachments') {
          if (updateNestedObject(obj[key], keyToFind, keyAdd, newValue, currentPathWithKey)) {
            return true; // Ключ найден и обновлен на более глубоком уровне
          }
        }
      }
    }
    return false; // Ключ не найден
  }

  const onChangeTreeMode = (value) => {
    setTreeMode(value);
  }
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
    const attachments_ts = msg[cmt_ts]?.comment_attachments
      ? Object.keys(msg[cmt_ts]?.comment_attachments).sort(function (a, b) {
          return b - a;
        })
      : [];
    const att_jobjs = attachments_ts.map(
      (att_ts) => msg[cmt_ts]?.comment_attachments[att_ts],
    );
    if (msg[cmt_ts].user_id === kz_login?.data?.owner_id) {
      const att_jobjs2 = [...att_jobjs, { key: 'value' }];
      return att_jobjs2;
    }
    return att_jobjs;
  }

  function att_to_list_tree(msg, cmt_ts) {
    const attachments_ts = msg[cmt_ts]?.comment_attachments
      ? Object.keys(msg[cmt_ts]?.comment_attachments).sort(function (a, b) {
          return b - a;
        })
      : [];
    const att_jobjs = attachments_ts.map(
      (att_ts) => msg[cmt_ts]?.comment_attachments[att_ts],
    );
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
        onMessageDrawerCloseLocal();
      })
      .catch(() => console.log('zbrtMessages errors!'));
  };

  const onMessageDrawerCloseLocal = () => {
    setMessageCommentTree(false)
    setAddCommentHidden(true);
    setReplyMessageId(false);
    setExpandAll([]);
    setKeyMax(0);
    items_mess_collapse = [];
    onMessageDrawerClose();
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
          JSON.stringify({ data: { comment_txt: editorValue, comment_plain_txt: editorPlainTxtValue, reply_to_message: replyMessageId } })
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
        setReplyMessageId(false);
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

  const treeAtts = (obj, cmt_ts) => {
    const attList = att_to_list_tree(obj, cmt_ts);
    const treeAtt = attList.map((item, index) => {
      const itemData = {
        title: () => {
          return ( 
            <Flex wrap align="center" justify='start'>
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
              </div>&nbsp;(
              <div style={{ textAlign: 'center', fontSize: 12 }}>
                <Moment format="YYYY-MM-DD HH:mm:ss">
                  {gregorianToDate(item.upload_ts)}
                </Moment>
              </div>)
            </Flex>
            )
        },
        key: index,
      };
      return itemData;
    });
    if (treeAtt.length > 0) {
      const header = (
            <Flex wrap gap="middle" justify='flex-end'>
              <Tooltip
                      placement="bottom"
                      title={formatMessage({
                        id: 'core.show_documents',
                        defaultMessage: 'show documents',
                      })}
                      arrow={{ pointAtCenter: true }}
                      color={settings.primaryColor}
              >
                <PaperClipOutlined
                  onClick={() => {
                    const attClasses = document.getElementsByClassName(obj[cmt_ts].comment_key);
                    console.log('attClasses: ', attClasses);
                    for (let i = 0; i < attClasses.length; i++) {
                      if (attClasses[i].style.display === 'block') attClasses[i].style.display = 'none'
                      else attClasses[i].style.display = 'block'
                    };
                  }}
                />
              </Tooltip>
              { obj[cmt_ts].user_id === kz_login?.data?.owner_id ?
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
                : <></>
              }
            </Flex>
      )
      return {header, treeAtt, attList}
    } else if(obj[cmt_ts].user_id === kz_login?.data?.owner_id) {
      const header = (
            <Flex wrap justify='flex-end'>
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
                        console.log('Add document clicked');
                      }}
                    />
                  </Tooltip>
                </Upload>
              </div>
            </Flex>
      )
      return {header, treeAtt, attList};
    } else {
      const header = (<></>);
      return {header, treeAtt, attList}
    } 
  }

  let items_mess = [];

  function make_items(obj) {
    const comments_ts_make = obj
    ? Object.keys(obj).sort(function (a, b) {
      return b.comment_timestamp - a.comment_timestamp;
    })
    : [];
    let items_mess_make = [];
    comments_ts_make.forEach((cmt_ts) => {
    const keymax = obj[cmt_ts].children ? getKeyMax(obj[cmt_ts].children) : obj[cmt_ts].comment_timestamp;
    
    const {header, treeAtt, attList} = treeAtts(obj, cmt_ts);

    const item_mess = {
      key: obj[cmt_ts].comment_timestamp,
      keymax: keymax,
      title: () => {
        const items = [
          {
            key: obj[cmt_ts].comment_timestamp,
            label: (
              <Flex
                gap="small"
                style={{ color: settings.primaryColor}}
                align="center"
              >
                <Moment format="YYYY-MM-DD HH:mm:ss">{gregorianToDate(obj[cmt_ts].comment_timestamp)}</Moment>{' '}
                <small>
                  (
                  {/*  <Moment fromNow>{gregorianToDate(obj[cmt_ts].comment_timestamp)}</Moment> */}
                    {dayjs(gregorianToDate(obj[cmt_ts].comment_timestamp)).fromNow()}
                  )
                </small>
                {obj[cmt_ts].first_name} {obj[cmt_ts].last_name} (
                  {obj[cmt_ts].email
                    ? obj[cmt_ts].email
                    : obj[cmt_ts].username}
                )
                {treeAtt?.length > 0 ? (
                    <PaperClipOutlined />
                ) : null}
              </Flex>
            ),
            extra: (
              <Flex wrap gap='small'>
                {obj[cmt_ts].children ?
                  <Tooltip
                    placement="bottom"
                    title={formatMessage({
                      id: 'core.collapse_expand',
                      defaultMessage: 'Collapse / Expand',
                    })}
                    arrow={{ pointAtCenter: true }}
                    color={settings.primaryColor}
                  >
                    <Button
                      danger
                      type="link"
                      size="small"
                      icon={expandAll.includes(obj[cmt_ts].comment_timestamp) ?
                        <MinusCircleOutlined style={{ color: settings.primaryColor }} />
                        :
                        <PlusCircleOutlined style={{ color: settings.primaryColor }} />
                      }
                      onClick={(event) => {
                        event.stopPropagation();
                        console.log('Collapse / Expand: ', selectedMessageId);
                        let expandLocal = expandAll;
                        if(expandAll.includes(obj[cmt_ts].comment_timestamp)) {
                          expandLocal = expandLocal.filter((item, index) => {
                            return item !== obj[cmt_ts].comment_timestamp && expandLocal.indexOf(item) === index
                          })
                          setExpandAll(expandLocal);
                          setExpandAllLength(expandLocal.length);
                          setExpandCollapseAll(expandLocal);
                          setExpandCollapseAllLength(expandLocal.length);
                        } else {
                          expandLocal = expandLocal.filter((item, index) => {
                            return item !== obj[cmt_ts].comment_timestamp && expandLocal.indexOf(item) === index
                          })
                          expandLocal.push(obj[cmt_ts].comment_timestamp)
                          setExpandAll(expandLocal);
                          setExpandAllLength(expandLocal.length);
                          setExpandCollapseAll(expandLocal);
                          setExpandCollapseAllLength(expandLocal.length);
                        }
                      }}
                    />
                  </Tooltip>
                  : null  
                }    
                {authority?.currentAuthority?.includes('allow_update_requests') ? (
                  <Tooltip
                    placement="bottom"
                    title={formatMessage({
                      id: 'core.reply_on_comment_btn',
                      defaultMessage: 'Reply on comment',
                    })}
                    arrow={{ pointAtCenter: true }}
                    color={settings.primaryColor}
                  >
                    <Button
                      danger
                      type="link"
                      size="small"
                      icon={<RollbackOutlined style={{ color: settings.primaryColor }} />}
                      onClick={(event) => {
                        event.stopPropagation();
                        console.log('Add comment clicked: ', selectedMessageId);
                        setReplyMessageId(cmt_ts);
                        setAddCommentHidden(false);
                      }}
                    />
                  </Tooltip>
                ) : null
                }
              </Flex>
            ),
            children: 
              <Flex justify="space-between">
                {obj[cmt_ts].comment_txt !== "" ?
                  <span style={{ color: '#2a2f49'}}>
                    {ReactHtmlParser(obj[cmt_ts].comment_txt)}
                  </span>
                  : null
                }
                {treeAtt.length > 0 ? (
                  <Flex vertical justify='flex-end'>
                    {header}
                    <Tree
                      treeData={treeAtt}
                      className={`${obj[cmt_ts].comment_key} ${styles.treeDisplayClass}`}
                      selectable={false}
                    />
                  </Flex>
                ) : null}
              </Flex>
          }
        ];
          return (
            <Collapse
              activeKey={expandCollapseAll}
              size={"small"}
              items={items}
              onChange={(e) => {
                let expandLocal = expandAll;
                if(e.includes(obj[cmt_ts].comment_timestamp.toString())) {
              //            expandLocal = expandLocal.filter((item, index) => {
              //              return item !== obj[cmt_ts].comment_timestamp && expandLocal.indexOf(item) === index
              //            })
              //            setExpandAll(expandLocal);
              //            setExpandAllLength(expandLocal.length);
              //          } else {
                          expandLocal = expandLocal.filter((item, index) => {
                            return item !== obj[cmt_ts].comment_timestamp && expandLocal.indexOf(item) === index
                          })
                          expandLocal.push(obj[cmt_ts].comment_timestamp)
                          setExpandAll(expandLocal);
                          setExpandAllLength(expandLocal.length);
                        }
                setExpandCollapseAll(e);
                setExpandCollapseAllLength(e.length);
              }}
            /> )
      },
      children: (
        obj[cmt_ts].children  ?
        make_items(obj[cmt_ts].children)
        :
        []
      )
    };
    items_mess_make.push(item_mess);
  })

  return items_mess_make.sort((a, b) => {
    let keyA = a.keymax;
    let keyB = b.keymax;

    if (keyA > keyB) {
      return -1;
    }
    if (keyA < keyB) {
      return 1;
    }
    return 0;
  });
  }

  function getKeyMax(obj) {
    const comments_ts_make = obj
    ? Object.keys(obj).sort(function (a, b) {
      return b.comment_timestamp - a.comment_timestamp;
    })
    : []
    let keymax = new Array();
    comments_ts_make.map((comment) => {
      if(typeof obj[comment].children === 'object') {
        const ts = getKeyMax(obj[comment].children);
        keymax.push(ts);
      } else {
        keymax.push(obj[comment].comment_timestamp)
      }
    })
    const max_of_array = Math.max.apply(Math, keymax);

    return max_of_array;
  }

  items_mess = make_items(messageCommentTree);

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

  const comments_ts = message?.comments
    ? Object.keys(message?.comments).sort(function (a, b) {
        return b - a;
      })
    : [];

  let items_mess_collapse = [];
  for (let i = 0; i < comments_ts.length; i++) {
    let cmt_ts = comments_ts[i];
    const {header, treeAtt, attList} = treeAtts(message?.comments, cmt_ts);
    let item_mess_collapse = {
      key: 'msg_drawer_panel_key_' + i,
      label: (
        <Flex
          gap="small"
          style={{ color: settings.primaryColor}}
          align="center"
        >
          <Moment format="YYYY-MM-DD HH:mm:ss">{gregorianToDate(cmt_ts)}</Moment>{' '}
          <small>
            (
            {/*  <Moment fromNow>{gregorianToDate(message?.comments[cmt_ts].comment_timestamp)}</Moment> */}
              {dayjs(gregorianToDate(message?.comments[cmt_ts].comment_timestamp)).fromNow()}
            )
          </small>
          {message?.comments[cmt_ts].first_name} {message?.comments[cmt_ts].last_name} (
          {message?.comments[cmt_ts].email
            ? message?.comments[cmt_ts].email
            : message?.comments[cmt_ts].username}
          )
          {treeAtt.length > 0 ? (
            <PaperClipOutlined />
          ) : null}
        </Flex>
      ),
      children: (
        <Flex justify="space-between">
                {message?.comments[cmt_ts].comment_txt !== "" ?
                  <span style={{ color: '#2a2f49'}}>
                    {ReactHtmlParser(message?.comments[cmt_ts].comment_txt)}
                  </span>
                  : null
                }
                {treeAtt.length > 0 ? (
                  <Flex vertical justify='flex-end'>
                    {header}
                    <Tree
                      treeData={treeAtt}
                      className={`${message?.comments[cmt_ts].comment_key} ${styles.treeDisplayClass}`}
                      selectable={false}
                    />
                  </Flex>
                ) : null}
              </Flex>
      ),
    };
    items_mess_collapse.push(item_mess_collapse);
  }

  if (authority?.currentAuthority?.includes('show_tech_details')) {
    const item_mess_details = {
      key: '33',
      label: formatMessage({
        id: 'core.Details',
        defaultMessage: 'Details',
      }),
      children: (
        <Card hoverable className={styles.card} {...cardProps} key="craneoperations">
          <Card.Meta description={<ReactJson src={message} {...reactJsonProps} />} />
        </Card>
      ),
    };
    const item_mess_tree_details = {
      key: 0,
      keymax: 0,
      title: () => {
        const items = [
          item_mess_details
        ]
        return (<Collapse accordion items={items} />)
      }
    }
    items_mess_collapse.push(item_mess_details);
    items_mess.push(item_mess_tree_details);
  }

  return (
    <Drawer
      extra={
        <Flex wrap gap='small'
          style={{position: 'absolute', top: 15, right: 20}} 
        >
          <Switch onChange={onChangeTreeMode}/>
          {formatMessage({
            id: 'core.tree_mode',
            defaultMessage: 'Tree mode',
          })}
        </Flex>
      }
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
                      setReplyMessageId(false);
                    }}
                  />
                </Tooltip>
              ) : null}
            </Fragment>
          ) : (
            <Fragment>
              <b style={{ marginRight: '0.5em', marginBottom: '0.5em' }}>
                {replyMessageId ? 'Ответить на комментарий к сообщению: ' : 'Добавить комментарий к сообщению: '}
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
      onClose={onMessageDrawerCloseLocal}
      open={isMessageDrawerVisible}
    >
      <Fragment>
        {treeMode ?
        <Tree treeData={items_mess}
          className={styles.treeClass}
          blockNode
          switcherIcon={ false
          //  <DownOutlined style={{fontSize: 16, marginTop: 12}}/>
          }
          expandedKeys={expandAll}
          defaultExpandedKeys={expandAll}
          onLoad={() => {
            setExpandAllLength(expandAll.length)
            setExpandCollapseAllLength(expandCollapseAll.length)
          }}
          selectable={false}
          onExpand={(ex, e) => {
            let expandLocal = expandAll;
            if(e.expanded) {
              expandLocal = expandLocal.filter((item, index) => {
                return item !== e.node.key && expandLocal.indexOf(item) === index
              })
              expandLocal.push(e.node.key)
              setExpandAll(expandLocal);
              setExpandAllLength(expandLocal.length);
              setExpandCollapseAll(expandLocal);
              setExpandCollapseAllLength(expandLocal.length);
            } else {
              console.log(e.expanded);
              expandLocal = expandLocal.filter((item, index) => {
                return item !== e.node.key && expandLocal.indexOf(item) === index
              })
              setExpandAll(expandLocal);
              setExpandAllLength(expandLocal.length);
              setExpandCollapseAll(expandLocal);
              setExpandCollapseAllLength(expandLocal.length);
            }
          }}
        />
        :
        <Collapse 
          defaultActiveKey={['msg_drawer_panel_key_0']}
          items={items_mess_collapse}
          size={"small"}
        />
        }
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
