import React, { useEffect } from 'react';
import { useIntl, connect } from 'umi';
import Masonry from 'react-masonry-css';
import { PageHeaderWrapper } from '@ant-design/pro-layout';
import { zbrtContainers } from '@/pages/brt-portal/services/zbrt';
import { masonryBreakpointCols } from 'onnet-portal/core/utils/props';
import AccountDetails from './AccountDetails';
import AccountContracts from './AccountContracts';
import AccountContacts from './AccountContacts';
import BRTChildFlush from '../components/BRTChildFlush';
import BRTChildSearch from '../components/BRTChildSearch';
import BRTChildrenTable from '../components/BRTChildrenTable';
import BRTMaskDropDown from '../components/BRTMaskDropDown';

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
    <PageHeaderWrapper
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
      extra={[
        <BRTChildFlush key="extraFlush" />,
        <BRTMaskDropDown key="extraMask" />,
        <BRTChildSearch key="extraSearch" />,
      ]}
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
    </PageHeaderWrapper>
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
