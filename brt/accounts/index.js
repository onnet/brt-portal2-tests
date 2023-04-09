import { zbrtContainers } from '@/pages/brt-portal/services/zbrt';
import { PageContainer } from '@ant-design/pro-components';
import { masonryBreakpointCols } from '@/pages/onnet-portal/core/utils/props';
import { useEffect } from 'react';
import Masonry from 'react-masonry-css';
import { connect, useIntl } from 'umi';
import BRTChildrenTable from '../components/BRTChildrenTable';
import AccountContacts from './AccountContacts';
import AccountContracts from './AccountContracts';
import AccountDetails from './AccountDetails';

const BRTPortal = (props) => {
  const { dispatch, kz_account, brt_children, brt_child_account } = props;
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
  ({ kz_login, kz_account, kz_children, brt_children, brt_child_account }) => ({
    kz_login,
    kz_account,
    kz_children,
    brt_children,
    brt_child_account,
  }),
)(BRTPortal);
