import { masonryBreakpointCols } from '@/pages/brt-portal/utils/props';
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
  const { dispatch, kz_account, brt_account, kz_user, kz_login, brt_user } = props;
  const { formatMessage } = useIntl();
  console.log(brt_user);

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
          {brt_user?.contact?.account_superuser === "true" | typeof(brt_user.contact) === "undefined" ?
            <AccountContacts key="AccountContacts" />
            :
            null
          }
          <AccountContracts key="AccountContracts" />
        </Masonry>
      ) : null}
    </PageContainer>
  );
};

export default connect(({ kz_login, kz_account, brt_account, kz_user, brt_user, authority }) => ({
  kz_login,
  kz_account,
  brt_account,
  kz_user,
  brt_user,
  authority,
}))(BRTPortal);
