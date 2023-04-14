import { history, useIntl } from '@umijs/max';
import { useSelector } from 'react-redux';

import styles from '@/pages/onnet-portal/core/style.less';

import BRTChildFlush from './BRTChildFlush';
import BRTChildSearch from './BRTChildSearch';
import BRTMaskDropDown from './BRTMaskDropDown';
import RsDemaskBtn from './RsDemaskBtn';

const PageContainerExtra = (props) => {
  //  const { kz_account, kz_user } = props;

  const kz_login = useSelector((state) => state.kz_login);
  const kz_account = useSelector((state) => state.kz_account);
  const kz_user = useSelector((state) => state.kz_user);
  const settings = useSelector((state) => state.settings);

  const { formatMessage } = useIntl();

  const transform_style = { transform: `translateY(-50%)` };

  const extraConsumerContent = (
    <div className={styles.extraContent}>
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
      {kz_account.data && kz_account.data.id !== kz_login.data?.account_id ? (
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
          <div className={styles.statItem_reseller} style={{ transform: `translateY(-45%)` }}>
            <BRTChildSearch key="extraSearch" />
          </div>
        </>
      ) : null}
      <div className={styles.statItem}>
        <p>
          {kz_user.data?.first_name ? `${kz_user.data.first_name} ` : ' '}
          {kz_user.data?.last_name ? kz_user.data.last_name : ' '}
        </p>
        <p style={{ color: settings.primaryColor }}>
          {kz_account.data?.name ? `${kz_account.data?.name}` : ' '}
        </p>
      </div>
    </div>
  ) : kz_account.data ? (
    kz_account.data.id !== kz_login.data?.account_id ? (
      <RsDemaskBtn />
    ) : null
  ) : null;

  return kz_account?.data?.is_reseller ? extraResellerContent : extraConsumerContent;
};

export default PageContainerExtra;
