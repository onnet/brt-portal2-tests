import styles from '@/pages/onnet-portal/core/style.less';
import { BellOutlined } from '@ant-design/icons';
import { history, useIntl } from '@umijs/max';
import { Badge } from 'antd';
import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { connect } from 'umi';

import BRTChildFlush from './BRTChildFlush';
import BRTChildSearch from './BRTChildSearch';
import BRTMaskDropDown from './BRTMaskDropDown';
import RsDemaskBtn from './RsDemaskBtn';

const PageContainerExtra = (props) => {
  const { brt_child_account, brt_unread_messages, authority } = props;

  const kz_login = useSelector((state) => state.kz_login);
  const kz_account = useSelector((state) => state.kz_account);
  const kz_user = useSelector((state) => state.kz_user);
  const settings = useSelector((state) => state.settings);

  const { formatMessage } = useIntl();

  const transform_style = { transform: `translateY(-50%)` };

  useEffect(() => {
    console.log('brt_unread_messages: ', brt_unread_messages);
  }, [brt_unread_messages, authority]);

  const maybeShowMessages = authority?.currentAuthority?.includes('reseller_messages') || authority?.currentAuthority?.includes('consumer');

  console.log("PageContainerExtraMessages maybeShowMessages: ", maybeShowMessages);

  const unreadMessagesExist = brt_unread_messages && (brt_unread_messages?.data?.length > 0);

  console.log("PageContainerExtraMessages unreadMessagesExist: ", unreadMessagesExist);

  const PageContainerExtraMessages = () => {if (maybeShowMessages) {
			return unreadMessagesExist ? (          <div className={styles.statItem}>
            <p>
              {formatMessage({
                id: 'core.New_messages',
                defaultMessage: 'New messages',
              })}
            </p>
            <p>
              <Badge
                count={brt_unread_messages?.data?.length}
                onClick={() => {
                  history.push('/int/brt/messages');
                  window.scrollTo({
                    top: 0,
                    left: 0,
                    behavior: 'smooth',
                  });
                }}
                style={{ cursor: 'pointer' }}
              >
                <BellOutlined
                  style={{ cursor: 'pointer', color: settings.primaryColor, fontSize: '100%' }}
                />
              </Badge>
            </p>
          </div>) : null;

		} else { return null;}
  };

  const extraConsumerContent = (
    <div className={styles.extraContent}>
      { maybeShowMessages ? (
        unreadMessagesExist ? (
          <div className={styles.statItem}>
            <p>
              {formatMessage({
                id: 'core.New_messages',
                defaultMessage: 'New messages',
              })}
            </p>
            <p>
              <Badge
                count={brt_unread_messages?.data?.length}
                onClick={() => {
                  history.push('/int/brt/messages');
                  window.scrollTo({
                    top: 0,
                    left: 0,
                    behavior: 'smooth',
                  });
                }}
                style={{ cursor: 'pointer' }}
              >
                <BellOutlined
                  style={{ cursor: 'pointer', color: settings.primaryColor, fontSize: '100%' }}
                />
              </Badge>
            </p>
          </div>
        ) : null
      ) : null}
      <div className={styles.statItem}>
        <p>
          {formatMessage({
            id: 'reseller_portal.Account_status',
            defaultMessage: 'Account status',
          })}
        </p>
        <p style={{ color: settings.primaryColor }}>Active</p>
      </div>
      <div className={styles.statItem}>
        <p>
          {kz_user.data?.first_name ? `${kz_user.data.first_name} ` : ' '}
          {kz_user.data?.last_name ? kz_user.data.last_name : ' '}
        </p>
        <p style={{ color: settings.primaryColor }}>
          {kz_account.data?.name ? `${kz_account.data?.name}` : ' '}
        </p>
      </div>
      {kz_account.data && kz_account.data.id !== kz_login?.data?.account_id ? (
        <div className={styles.statItem} style={transform_style}>
          <RsDemaskBtn />
        </div>
      ) : null}
    </div>
  );

  const extraResellerContent = kz_account?.data?.is_reseller ? (
    <div className={styles.extraContent}>
      {history.location?.pathname.includes('int/brt') ? (
        <>
          <div className={styles.statItem_reseller} style={transform_style}>
            <BRTChildFlush key="extraFlush" />
          </div>
          <div
            className={styles.statItem_reseller}
            style={{ transform: `translateY(-50%)`, marginRight: '1.5em' }}
          >
            <BRTMaskDropDown key="extraMask" />
          </div>
          <div
            className={styles.statItem_reseller}
            style={{ transform: `translateY(-45%)`, marginRight: '1.5em' }}
          >
            <BRTChildSearch key="extraSearch" />
          </div>
        </>
      ) : null}
      {
        (!brt_child_account?.data,
        brt_unread_messages && brt_unread_messages?.data?.length > 0 ? (
          <div className={styles.statItem_reseller}>
            <p>
              {formatMessage({
                id: 'core.New_messages',
                defaultMessage: 'New messages',
              })}
            </p>
            <p>
              <Badge
                count={brt_unread_messages?.data?.length}
                onClick={() => {
                  history.push('/int/brt/messages');
                  window.scrollTo({
                    top: 0,
                    left: 0,
                    behavior: 'smooth',
                  });
                }}
                style={{ cursor: 'pointer' }}
              >
                <BellOutlined
                  style={{ cursor: 'pointer', color: settings.primaryColor, fontSize: '100%' }}
                />
              </Badge>
            </p>
          </div>
        ) : null)
      }
      <div className={styles.statItem}>
        <p>
          {kz_user.data?.first_name ? `${kz_user.data.first_name} ` : ' '}
          {kz_user.data?.last_name ? kz_user.data.last_name : ' '}
        </p>
        <p style={{ color: settings.primaryColor }}>
          {kz_account.data?.name ? `${kz_account.data?.name}` : ' '}
        </p>
      </div>
      {kz_account.data && kz_account.data.id !== kz_login?.data?.account_id ? (
        <div className={styles.statItem} style={transform_style}>
          <RsDemaskBtn />
        </div>
      ) : null}
    </div>
  ) : kz_account.data ? (
    kz_account.data.id !== kz_login?.data?.account_id ? (
      <RsDemaskBtn />
    ) : null
  ) : null;

  return kz_account?.data?.is_reseller ? extraResellerContent : extraConsumerContent;
};

export default connect(({ brt_child_account, brt_unread_messages, authority }) => ({
  brt_unread_messages,
  brt_child_account,
  authority,
}))(PageContainerExtra);
