import { List, Spin } from 'antd';
import { connect } from 'umi';

import UsersList from '@/pages/onnet-portal/core/components/UsersList';
import { PageContainer } from '@ant-design/pro-components';

const ResellerSettings = (props) => {
  const { settings, kz_account } = props;

  if (!kz_account.data) {
    return <Spin />;
  }

  const data = [<UsersList key="UsersList1" />];

  return (
    <PageContainer breadcrumb={false}>
      <div
        style={{
          backgroundColor: 'white',
          display: 'flow-root',
          marginBottom: '1em',
          padding: '1em',
        }}
      >
        Hello <b style={{ color: settings.primaryColor }}>{kz_account.data.name}</b>!
      </div>

      <List
        grid={{ gutter: 24, xxl: 2, xl: 1, lg: 1, md: 1, sm: 1, xs: 1 }}
        dataSource={data}
        renderItem={(item) => <List.Item>{item}</List.Item>}
      />
    </PageContainer>
  );
};

export default connect(({ settings, kz_account }) => ({
  settings,
  kz_account,
}))(ResellerSettings);
