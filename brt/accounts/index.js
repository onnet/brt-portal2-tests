import { zbrtContainers } from '@/pages/brt-portal/services/zbrt';
import { PageContainer } from '@ant-design/pro-components';
import { masonryBreakpointCols } from '@/pages/onnet-portal/core/utils/props';
import { useEffect } from 'react';
import Masonry from 'react-masonry-css';
import { history, useIntl } from '@umijs/max';
import { connect } from 'dva';
import styles from '@/pages/onnet-portal/core/style.less';
import BRTChildrenTable from '../components/BRTChildrenTable';
import AccountContacts from './AccountContacts';
import AccountContracts from './AccountContracts';
import AccountDetails from './AccountDetails';

import BRTChildFlush from '../components/BRTChildFlush';
import BRTChildSearch from '../components/BRTChildSearch';
import BRTMaskDropDown from '../components/BRTMaskDropDown';
import RsDemaskBtn from '../components/RsDemaskBtn';

const BRTPortal = (props) => {
  const { dispatch, kz_account, brt_children, brt_child_account, kz_user, kz_login } = props;
  const { formatMessage } = useIntl();

  useEffect(() => {
    if (kz_account.data) {
      zbrtContainers({ account_id: kz_account.data?.id, method: 'GET' })
        .then((resp) => console.log('zbrtContainers: ', resp))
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
  }, [kz_account]);

  if (!brt_child_account) return null;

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
      ) : null}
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

  return (
    <PageContainer
      breadcrumb={false}
      title={
        brt_child_account.data
          ? brt_child_account.data.mdm_stakeholder.name
          : formatMessage({ id: 'menu.billing.accounts', defaultMessage: 'Accounts' })
      }
      subTitle={
        brt_children?.page_size && !brt_child_account?.data ? (
          <>({brt_children?.page_size})</>
        ) : null
      }
      extra={extraResellerContent}
      key="pagewrapper"
    >
      {brt_child_account.data ? (
        <Masonry
          breakpointCols={masonryBreakpointCols}
          className="my-masonry-grid"
          columnClassName="my-masonry-grid_column"
        >
          <AccountDetails key="AccountDetails" />
          <AccountContacts key="AccountContacts" />
          <AccountContracts key="AccountContracts" />
        </Masonry>
      ) : (
        <BRTChildrenTable />
      )}
    </PageContainer>
  );
};

export default connect(
  ({ kz_login, kz_account, kz_children, brt_children, brt_child_account, kz_user }) => ({
    kz_login,
    kz_account,
    kz_children,
    brt_children,
    brt_child_account,
    kz_user,
  }),
)(BRTPortal);
