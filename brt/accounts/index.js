import { zbrtContainers } from '@/pages/brt-portal/services/zbrt';
import { masonryBreakpointCols } from '@/pages/brt-portal/utils/props';
import { PageContainer } from '@ant-design/pro-components';
import { useIntl } from '@umijs/max';
import { connect } from 'dva';
import { useEffect } from 'react';
import Masonry from 'react-masonry-css';
import BRTChildrenTable from '../components/BRTChildrenTable';
import AccountContacts from './AccountContacts';
import AccountContactsReq from './AccountContactsReq';
import AccountContracts from './AccountContracts';
import AccountDetails from './AccountDetails';

import PageContainerExtra from '../components/PageContainerExtra';
import PageContainerSubTitle from '../components/PageContainerSubTitle';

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
      dispatch({
        type: 'brt_unread_messages/debouncedRefresh',
        payload: {},
      });
    }
  }, [kz_account, brt_child_account]);

  if (!brt_child_account) return null;

  return (
    <PageContainer
      breadcrumb={false}
      title={
        brt_child_account.data
          ? brt_child_account.data.mdm_stakeholder.name
          : formatMessage({ id: 'menu.billing.accounts', defaultMessage: 'Accounts' })
      }
      subTitle={
        <>
          {brt_children?.page_size && !brt_child_account?.data ? (
            <>({brt_children?.page_size})</>
          ) : null}
          <PageContainerSubTitle />
        </>
      }
      extra={<PageContainerExtra />}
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
          <AccountContactsReq key="AccountContactsReq" />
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
