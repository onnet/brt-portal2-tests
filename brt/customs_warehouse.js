import { DatePicker, Space, Card, Table } from 'antd';
import { connect, useIntl } from 'umi';
import { cardProps } from '@/pages/brt-portal/utils/props';
import { CheckOutlined, CloseOutlined, EditOutlined, UserAddOutlined } from '@ant-design/icons';
import { Fragment, useEffect, useState } from 'react';
import { PageContainer } from '@ant-design/pro-components';
//import ContainerDrawer from './components/ContainerDrawer';
//import BRTCargoes from './cargoes/cargoes_lookup';
import PageContainerExtra from './components/PageContainerExtra';
import ContainerDrawerDelivery from './components/ContainerDrawerDelivery';
import styles from './style.less';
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
