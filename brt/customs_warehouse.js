import { PageContainer } from '@ant-design/pro-components';
import { DatePicker } from 'antd';
import { useState } from 'react';
import { connect, useIntl } from 'umi';
//import ContainerDrawer from './components/ContainerDrawer';
//import BRTCargoes from './cargoes/cargoes_lookup';
import PageContainerExtra from './components/PageContainerExtra';
//import { columns } from './containers/columns_lookup';

const { RangePicker } = DatePicker;

const СustomsWarehouse = (props) => {
  const { settings } = props;
  const { formatMessage } = useIntl();
  const [isCntDrawerDeliveryVisible, setIsCntDrawerDeliveryVisible] = useState(false);

  const onDrawerDeliveryOpen = (record) => {
    //    setSelectedContainer(record);
    setIsCntDrawerDeliveryVisible(true);
  };

  const onDrawerDeliveryClose = () => {
    setIsCntDrawerDeliveryVisible(false);
    //    setSelectedContainer(false);
  };

  return (
    <PageContainer
      breadcrumb={false}
      title={formatMessage({
        id: 'menu.accounts.applications.customs_warehouse',
        defaultMessage: 'Сustoms Warehouse',
      })}
      extra={<PageContainerExtra />}
      key="pagewrapper"
    >
      <div></div>
    </PageContainer>
  );
};

export default connect(
  ({ kz_login, kz_account, kz_children, child_account, brt_child_account, settings }) => ({
    kz_login,
    kz_account,
    kz_children,
    child_account,
    brt_child_account,
    settings,
  }),
)(СustomsWarehouse);
