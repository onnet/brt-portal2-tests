import React, { useState, useEffect, Fragment } from 'react';
import ReactJson from 'react-json-view';
import * as _ from 'lodash';
import { useMediaQuery } from 'react-responsive';
import numeral from 'numeral';
import Moment from 'react-moment';
import moment from 'moment';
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
} from 'antd';
import { FileOutlined, UploadOutlined, PlusCircleOutlined } from '@ant-design/icons';
import { zbrtMessages } from '@/pages/brt-portal/services/zbrt';
import { reactJsonProps } from 'onnet-portal/core/utils/props';
import { gregorianToDate } from 'onnet-portal/core/utils/subroutine';
import { cardProps } from 'onnet-portal/core/utils/props';
import styles from 'onnet-portal/core/style.less';
import { branchEndObjects } from '@/pages/onnet-portal/core/utils/subroutine';
import ResellerAccountIdRoles from './ResellerAccountIdRoles';
import ResellerAccountIdTags from './ResellerAccountIdTags';
import { zbrtVariables } from '@/pages/brt-portal/services/zbrt';

const { Panel } = Collapse;

const MessageDrawer = (props) => {
  const [message, setMessage] = useState(false);

  const {
    settings,
    selectedAccountId,
    selectedMessageId,
    kz_account,
    authority,
    onMessageDrawerClose,
    isMessageDrawerVisible,
  } = props;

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

  const data = comments_ts.map((cmt_ts, idx) => ({
    actions: [<span key="comment-list-reply-to-0">Reply to</span>],
    author: 'Han Solo',
    author: (
      <b style={{ color: settings.primaryColor, paddingLeft: '1em' }}>
        {message?.comments[cmt_ts].first_name} {message?.comments[cmt_ts].last_name} (
        {message?.comments[cmt_ts].username})
      </b>
    ),
    //   avatar: 'https://zos.alipayobjects.com/rmsportal/ODTLcjxAfvqbxHnVXCYX.png',
    content: <p>{message?.comments[cmt_ts].comment_txt}</p>,
    datetime: (
      <Tooltip
        title={moment(gregorianToDate(message?.comments[cmt_ts].comment_timestamp)).format(
          'YYYY-MM-DD HH:mm:ss',
        )}
      >
        <Moment fromNow>{gregorianToDate(message?.comments[cmt_ts].comment_timestamp)}</Moment>
      </Tooltip>
    ),
  }));

  const list_data = [
    {
      title: 'Title 1',
    },
    {
      title: 'Title 2',
    },
    {
      title: 'Title 3',
    },
    {
      title: 'Title 4',
    },
    {
      title: 'Title 5',
    },
    {
      title: 'Title 6',
    },
  ];

  const upload_props = {
    //  name: 'file',
    //  action: 'https://www.mocky.io/v2/5cc8019d300000980a055e76',
    //  headers: {
    //    authorization: 'authorization-text',
    //  },
    onChange(info) {
      if (info.file.status !== 'uploading') {
        console.log(info.file, info.fileList);
      }
      if (info.file.status === 'done') {
        ant_message.success(`${info.file.name} file uploaded successfully`);
      } else if (info.file.status === 'error') {
        ant_message.error(`${info.file.name} file upload failed.`);
      }
    },
  };

  return (
    <Drawer
      title={<b style={{ color: settings.primaryColor }}>{message?.subj_txt}</b>}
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
                  {message?.comments[cmt_ts].username})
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
                    <span style={{ color: settings.primaryColor, paddingBottom: '2em' }}>
                      {message?.comments[cmt_ts].comment_txt}
                    </span>
                    <div
                      style={{ paddingTop: '1em', paddingLeft: '1.5em', paddingBottom: '0.5em' }}
                    >
                      Attachments
                      <Upload {...upload_props}>
                        <Tooltip
                          placement="bottom"
                          title={formatMessage({
                            id: 'core.add_service_btn',
                            defaultMessage: 'add service',
                          })}
                          arrowPointAtCenter
                          color={settings.primaryColor}
                        >
                          <Button
                            danger
                            type="link"
                            size="small"
                            icon={<PlusCircleOutlined style={{ color: settings.primaryColor }} />}
                            //        onClick={() => {
                            //          setDailyFeeDocId(record?.id);
                            //          setIsRatesDrawerEditDailyServices(true);
                            //          console.log('Add service clicked: ', record?.id);
                            //        }}
                          />
                        </Tooltip>
                      </Upload>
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
                      dataSource={list_data}
                      renderItem={(item) => (
                        <List.Item>
                          <Card size="small" title={item.title}>
                            Card content
                          </Card>
                        </List.Item>
                      )}
                    />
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

export default connect(({ settings, kz_account, authority }) => ({
  settings,
  kz_account,
  authority,
}))(MessageDrawer);
