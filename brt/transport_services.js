import { DatePicker, Space, Card, Table } from 'antd';
import { connect, useIntl } from 'umi';
import { CheckOutlined, CloseOutlined, EditOutlined, UserAddOutlined } from '@ant-design/icons';
import { Fragment, useEffect, useState } from 'react';
import { PageContainer } from '@ant-design/pro-components';
//import ContainerDrawer from './components/ContainerDrawer';
//import BRTCargoes from './cargoes/cargoes_lookup';
import PageContainerExtra from './components/PageContainerExtra';
import ContainerDrawerDelivery from './components/ContainerDrawerDelivery';
import { cardProps } from '@/pages/brt-portal/utils/props';
import styles from './style.less';
//import { columns } from './containers/columns_lookup';

const { RangePicker } = DatePicker;

const TransportServices = (props) => {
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
        id: 'menu.accounts.applications.transport_services',
        defaultMessage: 'Transport Services',
      })}
      extra={<PageContainerExtra />}
      key="pagewrapper"
    >
      <Card hoverable className={styles.card} {...cardProps}>
        <Card.Meta
          key="containers"
          title={
            <Fragment>
              {formatMessage({
                id: 'core.containers',
                defaultMessage: 'Containers',
              })}
              <UserAddOutlined
                style={{ color: settings.primaryColor, marginLeft: '1em' }}
                onClick={() => {
                  setIsCntDrawerDeliveryVisible(true);
                }}
              />
            </Fragment>
          }
          description={
            <Fragment>
              <dir>
                История доставок. Можно открыть и редактировать.
              </dir>
              <ContainerDrawerDelivery
                onDrawerDeliveryClose={onDrawerDeliveryClose}
                isCntDrawerDeliveryVisible={isCntDrawerDeliveryVisible}
              />
            </Fragment>
          }
          />
      </Card>
      <Card hoverable className={styles.card} {...cardProps}>
        <Card.Meta
          key="cargos"
          title={
            <Fragment>
              {formatMessage({
                id: 'core.cargos',
                defaultMessage: 'Cargos',
              })}
              <UserAddOutlined
                style={{ color: settings.primaryColor, marginLeft: '1em' }}
                onClick={() => {
                  setIsCntDrawerDeliveryVisible(true);
                }}
              />
            </Fragment>
          }
          description={
            <Fragment>
              <dir>
                История доставок. Можно открыть и редактировать.
              </dir>
              <ContainerDrawerDelivery
                onDrawerDeliveryClose={onDrawerDeliveryClose}
                isCntDrawerDeliveryVisible={isCntDrawerDeliveryVisible}
              />
            </Fragment>
          }
        />
      </Card>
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
)(TransportServices);
