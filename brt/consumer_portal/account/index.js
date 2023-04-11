import { masonryBreakpointCols } from '@/pages/onnet-portal/core/utils/props';
import { PageContainer } from '@ant-design/pro-components';
import { useIntl } from '@umijs/max';
import { connect } from 'dva';
import { useEffect } from 'react';
import Masonry from 'react-masonry-css';
import PageContainerExtra from '../../components/PageContainerExtra';
import AccountContacts from './AccountContacts';
import AccountContracts from './AccountContracts';
import AccountDetails from './AccountDetails';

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

  return (
    <PageContainer
      breadcrumb={false}
      title={brt_account.data?.mdm_stakeholder?.name || null}
      extra={<PageContainerExtra />}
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
