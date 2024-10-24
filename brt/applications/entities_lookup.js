import { DatePicker, Space } from 'antd';
import { connect, useIntl } from 'umi';

import { PageContainer } from '@ant-design/pro-components';
//import ContainerDrawer from './components/ContainerDrawer';
import BRTCargoes from '../cargoes/cargoes_lookup';
import PageContainerExtra from '../components/PageContainerExtra';
import BRTContainers from '../containers/containers_lookup';
//import { columns } from './containers/columns_lookup';

const { RangePicker } = DatePicker;

const EntitiesLookup = (props) => {
  const { formatMessage } = useIntl();
  return (
    <PageContainer
      breadcrumb={false}
      title={formatMessage({
        id: 'menu.lookup',
        defaultMessage: 'Lookup',
      })}
      extra={<PageContainerExtra />}
      key="pagewrapper"
    >
      <Space direction="vertical">
        <BRTContainers props={props} />
        <BRTCargoes props={props} />
      </Space>
    </PageContainer>
  );
};

export default connect(
  ({ kz_login, kz_account, kz_children, child_account, brt_child_account }) => ({
    kz_login,
    kz_account,
    kz_children,
    child_account,
    brt_child_account,
  }),
)(EntitiesLookup);
