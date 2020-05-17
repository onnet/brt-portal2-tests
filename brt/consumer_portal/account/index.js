import React, { useEffect } from 'react';
import { useIntl, connect } from 'umi';
import Masonry from 'react-masonry-css';
import { PageHeaderWrapper } from '@ant-design/pro-layout';
import { zbrtContainers } from '@/pages/brt-portal/services/zbrt';
import AccountDetails from './AccountDetails';
import AccountContracts from './AccountContracts';
import AccountContacts from './AccountContacts';
import { masonryBreakpointCols } from 'onnet-portal/core/utils/props';

const BRTPortal = props => {
  const { dispatch, kz_account, brt_account } = props;
  const { formatMessage } = useIntl();

  useEffect(() => {
    if (kz_account.data) {
      zbrtContainers({ account_id: kz_account.data.id, method: 'GET' })
        .then(resp => console.log('zbrtContainers: ', resp))
        .catch(() => console.log('Oops errors!'));
    }
  }, [kz_account, brt_account]);

  if (!brt_account) return null;

  return (
    <PageHeaderWrapper
      title={ brt_account.data ? brt_account.data.mdm_stakeholder.name : null }
      key="pagewrapper"
      extra={[
      ]}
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
      ) : null
      }
    </PageHeaderWrapper>
  );
};

export default connect(({ kz_login, kz_account, brt_account }) => ({
  kz_login,
  kz_account,
  brt_account,
}))(BRTPortal);
