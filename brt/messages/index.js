import React from 'react';
import { useIntl, connect } from 'umi';
import { PageHeaderWrapper } from '@ant-design/pro-layout';
import AllMessagesTable from './AllMessagesTable';

const BRTPortal = (props) => {
  const { brt_children, brt_child_account } = props;
  const { formatMessage } = useIntl();

  if (!brt_child_account) return null;

  return (
    <PageHeaderWrapper
      breadcrumb={false}
      title={
        brt_child_account.data
          ? brt_child_account.data?.mdm_stakeholder?.name
          : formatMessage({ id: 'core.Messages', defaultMessage: 'Messages' })
      }
      subTitle={
        brt_children?.page_size && !brt_child_account?.data ? (
          <>({brt_children?.page_size})</>
        ) : null
      }
      key="pagewrapper"
    >
      {/* brt_child_account.data ? <ChildMessagesTable /> : <AllMessagesTable /> */}
      <AllMessagesTable />
    </PageHeaderWrapper>
  );
};

export default connect(
  ({ kz_login, kz_children, brt_children, brt_child_account }) => ({
    kz_login,
    kz_children,
    brt_children,
    brt_child_account,
  }),
)(BRTPortal);
