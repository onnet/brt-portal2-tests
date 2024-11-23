import { gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import {
  DeleteOutlined,
  EditOutlined,
  InfoCircleOutlined,
  PlusCircleOutlined,
  StopOutlined,
  UserAddOutlined,
} from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-components';
import { Card, DatePicker, Table, Tooltip } from 'antd';
import { Fragment, useEffect, useState } from 'react';
import { connect, useIntl } from 'umi';
//import ContainerDrawer from './components/ContainerDrawer';
//import BRTCargoes from './cargoes/cargoes_lookup';
import { cardProps } from '@/pages/brt-portal/utils/props';
import Moment from 'react-moment';
import { zbrtLastMileDeliveryApplications } from '../../services/zbrt'; // Поменять на другой запрос
import ContainerDrawerDelivery from '../components/ContainerDrawerDelivery';
import PageContainerExtra from '../components/PageContainerExtra';
import styles from '../style.less';
//import { columns } from './containers/columns_lookup';

const { RangePicker } = DatePicker;

const TransportServices = (props) => {
  const { settings, child_account, kz_account } = props;
  const { formatMessage } = useIntl();
  const [isCntDrawerDeliveryVisible, setIsCntDrawerDeliveryVisible] = useState(false);
  const [updateData, setUpdateData] = useState(false);
  const [dataSourceApp, setDataSourceApp] = useState([]);
  const [dataSourceLoading, setDataSourceLoading] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(false);
  const [clientShow, setClientShow] = useState(false);
  const [drawerLoading, setDrawerLoading] = useState(true);

  useEffect(() => {
    if (kz_account.data) SetAppListState();
    if (child_account.data !== undefined) {
      setClientShow(true);
    } else {
      setClientShow(false);
    }
  }, [kz_account, child_account]);

  useEffect(() => {
    if (updateData) {
      setUpdateData(false);
      SetAppListState();
    }
  }, [updateData]);

  const onDrawerDeliveryOpen = (record) => {
    //    setSelectedContainer(record);
    setSelectedApplication(record);
    setIsCntDrawerDeliveryVisible(true);
  };

  const onDrawerDeliveryClose = () => {
    setIsCntDrawerDeliveryVisible(false);
    setSelectedApplication(false);
  };

  function SetAppListState() {
    setDataSourceLoading(true);
    zbrtLastMileDeliveryApplications({
      account_id: child_account?.data?.id || kz_account?.data?.id,
      method: 'GET',
    })
      .then((resp) => {
        console.log('zbrtLastMileDeliveryApplications resp: ', resp);
        setDataSourceApp(resp.data);
        setDataSourceLoading(false);
      })
      .catch(() => console.log('Oops zbrtLastMileDeliveryApplications errors!'));
  }

  const [filteredInfo, setFilteredInfo] = useState({
    application_state: ['filter'],
    created: null,
  });

  const columns_applications = [
    {
      title: '',
      key: 'type',
      width: 32,
      render: (text, record) =>
        record.type && record.type === 'create' ? (
          <UserAddOutlined />
        ) : record.type && record.type === 'edit' ? (
          <EditOutlined />
        ) : record.type && record.type === 'delete' ? (
          <DeleteOutlined />
        ) : record.type && record.type === 'block' ? (
          <StopOutlined />
        ) : null,
    },
    {
      title: formatMessage({
        id: 'core.transport_services.CreatedDate',
        defaultMessage: 'Created',
      }),
      key: 'created',
      render: (text, record) => {
        return record?.created ? (
          <Moment format="YYYY-MM-DD HH:mm">{gregorianToDate(record?.created)}</Moment>
        ) : null;
      },
      sorter: (a, b) => a.created - b.created,
      defaultSortOrder: ['descend'],
      filteredValue: filteredInfo.created || null,
      onFilter: (value, record) => {
        if (
          (record?.application_state.includes('success') ||
            record?.application_state.includes('reject')) &&
          record?.created < value
        ) {
          return false;
        } else {
          return true;
        }
      },
      align: 'center',
    },
    {
      title: formatMessage({
        id: 'core.transport_services.Application_state',
        defaultMessage: 'State',
      }),
      key: 'application_state',
      render: (text, record) => <span>{record.application_state}</span>,
      filteredValue: filteredInfo.application_state || null,
      //    onFilter: (value, record) => {
      //      return !(
      //        record.application_state.includes('success') ||
      //        record.application_state.includes('reject')
      //      );
      //    },
      align: 'center',
    },
    {
      title: formatMessage({
        id: 'core.transport_services.Delivery_date',
        defaultMessage: 'Delivery Date',
      }),
      key: 'name',
      render: (text, record) => (
        <>
          {record.all_data?.timeStart
            ? record.all_data?.timeStart.split(' ')[0]
            : record.all_data?.timeStart}
        </>
      ),
      className: (text, record) => {
        record.delete_mark ? 'textRed' : 'textBlack';
      },
      align: 'center',
    },
    {
      title: formatMessage({ id: 'core.transport_services.Client', defaultMessage: 'Client' }),
      key: 'stakeholder_name',
      render: (text, record) => record.stakeholder_name,
      hidden: clientShow,
    },
    {
      title: formatMessage({
        id: 'core.transport_services.ProductionAddress',
        defaultMessage: 'Production address',
      }),
      key: 'production_address',
      render: (text, record) => {
        if (record.all_data?.point1?.point?.ll === '37.437244,56.134545') {
          return formatMessage({
            id: 'core.transport_services.TLCBeliyRast',
            defaultMessage: 'TLC Beliy Rast',
          });
        } else {
          return record.all_data?.point1?.name;
        }
      },
    },
    {
      title: formatMessage({
        id: 'core.transport_services.UnloadingAddress',
        defaultMessage: 'Unloading address',
      }),
      key: 'unloading_address',
      render: (text, record) => {
        if (record.all_data?.point2?.point?.ll === '37.437244,56.134545') {
          return formatMessage({
            id: 'core.transport_services.TLCBeliyRast',
            defaultMessage: 'TLC Beliy Rast',
          });
        } else {
          return record.all_data?.point2?.name;
        }
      },
    },
    {
      title: formatMessage({
        id: 'core.transport_services.SubmissionTime',
        defaultMessage: 'Submission Time',
      }),
      key: 'name',
      render: (text, record) => (
        <>
          {record.all_data?.timeStart
            ? record.all_data?.timeStart.split(' ')[1]
              ? record.all_data?.timeStart.split(' ')[1]
              : record.all_data?.timeStart
            : record.all_data?.timeStart}
        </>
      ),
      className: (text, record) => {
        record.delete_mark ? 'textRed' : 'textBlack';
      },
      align: 'center',
    },
    {
      title: formatMessage({
        id: 'core.transport_services.ContainerDeliveryAddress',
        defaultMessage: 'Container delivery address',
      }),
      key: 'container_delivery_address',
      render: (text, record) => {
        if (record.all_data?.point4?.point?.ll === '37.437244,56.134545') {
          return formatMessage({
            id: 'core.transport_services.TLCBeliyRast',
            defaultMessage: 'TLC Beliy Rast',
          });
        } else {
          return record.all_data?.point4?.name;
        }
      },
    },
    {
      title: formatMessage({
        id: 'core.transport_services.LastEditDate',
        defaultMessage: 'Edited Date',
      }),
      key: 'modified',
      render: (text, record) =>
        record?.modified ? (
          <Moment format="YYYY-MM-DD HH:mm">{gregorianToDate(record?.modified)}</Moment>
        ) : record?.created ? (
          <Moment format="YYYY-MM-DD HH:mm">{gregorianToDate(record?.created)}</Moment>
        ) : null,
      sorter: (a, b) => a.modified - b.modified,
      align: 'center',
    },
    {
      title: formatMessage({ id: 'core.Id', defaultMessage: 'Id' }),
      key: 'id',
      render: (text, record) => record.id,
      hidden: true,
      //  record?.customer_notification_date
    },
    {
      title: formatMessage({ id: 'core.Weight', defaultMessage: 'Weight' }),
      key: 'brutto_weight',
      render: (text, record) => record.all_data?.truckWeight,
    },
    {
      title: formatMessage({ id: 'core.Length', defaultMessage: 'Length' }),
      key: 'cnt_length',
      render: (text, record) => record.all_data?.truckLength,
    },
    {
      title: formatMessage({
        id: 'core.transport_services.AdvancedDeliveryAddress',
        defaultMessage: 'Advanced unloading address',
      }),
      key: 'container_delivery_address',
      render: (text, record) => {
        return record.all_data?.point3?.name;
      },
    },
    {
      title: formatMessage({
        id: 'core.transport_services.Containers',
        defaultMessage: 'Containers',
      }),
      key: 'containers',
      render: (text, record) => {
        let cont = '';
        for (let i = 0; i < record.containers?.length; i++) {
          cont = cont + record.containers[i].name + ', ';
        }
        return (
          <Tooltip title={cont.slice(0, -2)}>
            {cont.slice(0, -2).length > 24
              ? cont.slice(0, -2).substring(0, 24) + '...'
              : cont.slice(0, -2)}
          </Tooltip>
        );
      },
      ellipsis: true,
    },
    {
      title: '',
      key: 'info',
      render: (text, record) => (
        <InfoCircleOutlined
          style={{ color: settings.primaryColor, marginLeft: '1em' }}
          onClick={() => {
            //         setRequestData(record);
            setSelectedApplication(record);
            setTimeout(setIsCntDrawerDeliveryVisible(true), 1000);
            //        setIsCWDrawerVisible(true);
          }}
        />
      ),
    },
  ];

  return (
    <PageContainer
      breadcrumb={false}
      title={formatMessage({
        id: 'core.LastMileDeliveryApplications',
        defaultMessage: 'Last mile delivery applications',
      })}
      extra={<PageContainerExtra />}
      key="pagewrapper"
    >
      <Card
        hoverable
        className={styles.card}
        {...cardProps}
        title={
          <Fragment>
            {formatMessage({
              id: 'core.containers',
              defaultMessage: 'Containers',
            })}
            {child_account?.data !== undefined ? (
              <PlusCircleOutlined
                style={{ color: settings.primaryColor, marginLeft: '1em' }}
                onClick={() => {
                  setIsCntDrawerDeliveryVisible(true);
                  setDrawerLoading(false);
                }}
              />
            ) : (
              <></>
            )}
          </Fragment>
        }
      >
        <Card.Meta
          key="delivery_applications"
          description={
            <Table
              key="transport_services_table"
              rowKey={(record) => `request_${record.id}`}
              dataSource={dataSourceApp}
              columns={columns_applications}
              loading={dataSourceLoading}
              pagination={false}
              showHeader
              size="small"
              scroll={{ x: true }}
            />
          }
        />
        <ContainerDrawerDelivery
          selectedApplicationRecord={selectedApplication}
          onDrawerDeliveryClose={onDrawerDeliveryClose}
          isCntDrawerDeliveryVisible={isCntDrawerDeliveryVisible}
          drawerLoading={drawerLoading}
          setDrawerLoading={setDrawerLoading}
          setUpdateData={setUpdateData}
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
