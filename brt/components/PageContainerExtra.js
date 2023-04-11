import { useDispatch, useSelector } from 'react-redux';
import { useEffect } from 'react';
import { history, useIntl } from '@umijs/max';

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

  const transform_style = { transform: `translateY(-50%)` };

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
      ) : <span>null</span>}
      <div className={styles.statItem}>
        <p>
          {kz_user.data?.first_name ? `${kz_user.data.first_name} ` : ' '}
          {kz_user.data?.last_name ? kz_user.data.last_name : ' '}
        </p>
        <p>{kz_account.data?.name ? `${kz_account.data?.name}` : ' '}</p>
      </div>
    </div>
  ) : kz_account.data ? (
    kz_account.data.id !== kz_login.data?.account_id ? (
      <RsDemaskBtn />
    ) : null
  ) : null;

  return extraResellerContent;
};

export default PageContainerExtra;
