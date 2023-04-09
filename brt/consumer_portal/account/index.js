import { PageContainer } from '@ant-design/pro-components';
import { masonryBreakpointCols } from '@/pages/onnet-portal/core/utils/props';
import { useEffect } from 'react';
import Masonry from 'react-masonry-css';
import { history, useIntl } from '@umijs/max';
import { connect } from 'dva';
import styles from '@/pages/onnet-portal/core/style.less';
import AccountContacts from './AccountContacts';
import AccountContracts from './AccountContracts';
import AccountDetails from './AccountDetails';

import RsDemaskBtn from '../../components/RsDemaskBtn';

const BRTPortal = (props) => {
  const { dispatch, kz_account, brt_account, kz_user, kz_login } = props;
  const { formatMessage } = useIntl();

  useEffect(() => {
    if (kz_account.data) {
      dispatch({
        type: 'brt_account/refresh',
        payload: { account_id: kz_account.data?.id },
      });
    }
  }, [kz_account]);

  if (!brt_account) return null;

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
        <p>Active</p>
      </div>
      <div className={styles.statItem}>
        <p>
          {kz_user.data?.first_name ? `${kz_user.data.first_name} ` : ' '}
          {kz_user.data?.last_name ? kz_user.data.last_name : ' '}
        </p>
        <p>{kz_account.data?.name ? `${kz_account.data?.name}` : ' '}</p>
      </div>
      {kz_account.data && kz_account.data.id !== kz_login.data?.account_id ? (
        <div className={styles.statItem} style={transform_style}>
          <RsDemaskBtn />
        </div>
      ) : null}
    </div>
  );

  return (
    <PageContainer
      breadcrumb={false}
      title={brt_account.data?.mdm_stakeholder?.name || null}
      extra={extraConsumerContent}
      key="pagewrapper"
    >
      {brt_account.data ? (
        <Masonry
          breakpointCols={masonryBreakpointCols}
          className="my-masonry-grid"
          columnClassName="my-masonry-grid_column"
        >
          <AccountDetails key="AccountDetails" />
          <AccountContacts key="AccountContacts" />
          <AccountContracts key="AccountContracts" />
        </Masonry>
      ) : null}
    </PageContainer>
  );
};

export default connect(({ kz_login, kz_account, brt_account, kz_user }) => ({
  kz_login,
  kz_account,
  brt_account,
  kz_user,
}))(BRTPortal);
