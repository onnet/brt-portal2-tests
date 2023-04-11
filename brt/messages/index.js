import { PageContainer } from '@ant-design/pro-components';
import PageContainerExtra from '../components/PageContainerExtra';

import { connect, useIntl } from 'umi';
import AllMessagesTable from './AllMessagesTable';

const BRTPortal = (props) => {
  const { brt_children, brt_child_account } = props;
  const { formatMessage } = useIntl();

  if (!brt_child_account) return null;

  return (
    <PageContainer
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
      extra={<PageContainerExtra />}
      key="pagewrapper"
    >
      {/* brt_child_account.data ? <ChildMessagesTable /> : <AllMessagesTable /> */}
      <AllMessagesTable />
    </PageContainer>
  );
};

export default connect(({ kz_login, kz_children, brt_children, brt_child_account }) => ({
  kz_login,
  kz_children,
  brt_children,
  brt_child_account,
}))(BRTPortal);
