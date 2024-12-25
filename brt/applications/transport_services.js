import { gregorianToDate, dateToGregorian } from '@/pages/brt-portal/utils/subroutine';
import { InfoCircleOutlined, PlusCircleOutlined } from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-components';
import { Card, DatePicker, Table } from 'antd';
import { Fragment, useEffect, useState } from 'react';
import { connect, useIntl } from 'umi';
//import ContainerDrawer from './components/ContainerDrawer';
//import BRTCargoes from './cargoes/cargoes_lookup';
import { cardProps } from '@/pages/brt-portal/utils/props';
import { useMediaQuery } from 'react-responsive';
import Moment from 'react-moment';
import dayjs from 'dayjs';
import { getDvaApp } from 'umi';
import { zbrtLastMileDeliveryApplications } from '../../services/zbrt'; // Поменять на другой запрос
import ContainerDrawerDelivery from '../components/ContainerDrawerDelivery';
import DownloadDeliveryXLSX from '../components/DownloadDeliveryXLSX';
import PageContainerExtra from '../components/PageContainerExtra';
import styles from '../style.less';
import TransportServicesDrawer from './TransportServicesDrawer';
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
  const [selectedContainer, setSelectedContainer] = useState(false);
  const [selectedContainerForApp, setSelectedContainerForApp] = useState(false);
  const [clientShow, setClientShow] = useState(false);
  const [drawerLoading, setDrawerLoading] = useState(true);
  const [selectedApplicationContainer, setSelectedApplicationContainer] = useState(false);
  const [isCntDrawerDeliveryContainerVisible, setIsCntDrawerDeliveryContainerVisible] =
    useState(false);
  const [drawerContainerLoading, setDrawerContainerLoading] = useState(true);
  const [updateContainerData, setUpdateContainerData] = useState(false);
  const redux_state = getDvaApp()._store.getState();
  const [createdFrom, setCreatedFrom] = useState(dayjs().subtract(1, 'weeks').startOf('day'));
  const [createdTo, setCreatedTo] = useState(dayjs().endOf('day'));

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });

  useEffect(() => {
    if (kz_account.data) SetAppListState();
    if (child_account.data !== undefined) {
      setClientShow(true);
    } else {
      setClientShow(false);
    }
  }, [kz_account, child_account, createdTo, createdFrom]);

  useEffect(() => {
    if (updateData || updateContainerData) {
      setUpdateData(false);
      setUpdateContainerData(false);
      SetAppListState();
    }
  }, [updateData, updateContainerData]);

  function onRangeChange(value, dateString) {
    if (value) {
      console.log('onRangeChange value: ~p', value);
      console.log('onRangeChange dateString: ~p', dateString);
      setCreatedFrom(value[0]);
      setCreatedTo(value[1].endOf('day'));
    }
  }

  const onDrawerDeliveryOpen = (record) => {
    //    setSelectedContainer(record);
    setSelectedApplication(record);
    setTimeout(setIsCntDrawerDeliveryVisible(true), 1000);
  };

  const onDrawerContainerOpen = (record) => {
    //  setSelectedApplication(record);
    setSelectedApplicationContainer(record);
    setIsCntDrawerDeliveryContainerVisible(true);
  };

  const onDrawerDeliveryClose = () => {
    setIsCntDrawerDeliveryVisible(false);
    setSelectedApplicationContainer(false);
  };

  const onDrawerDeliveryContainerClose = () => {
    setIsCntDrawerDeliveryContainerVisible(false);
    setSelectedApplicationContainer(false);
  };

  function SetAppListState() {
    setDataSourceLoading(true);
    zbrtLastMileDeliveryApplications({
      account_id: child_account?.data?.id || kz_account?.data?.id,
      method: 'GET',
      created_to: dateToGregorian(createdTo.toDate()),
      created_from: dateToGregorian(createdFrom.toDate()),
    })
      .then((resp) => {
        console.log('zbrtLastMileDeliveryApplications resp: ', resp);
        setSelectedApplicationContainer(false);
        setSelectedApplication(false);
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
      title: formatMessage({
        id: 'core.transport_services.Application_state',
        defaultMessage: 'State',
      }),
      key: 'application_state',
      //    render: (text, record) => <span>{record.application_state}</span>,
      render: (text, record) => <span>{record.application_state || 'created'}</span>,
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
        id: 'core.transport_services.Delivery_date',
        defaultMessage: 'Delivery Date',
      }),
      key: 'delivery_date',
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
      key: 'timeStart',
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
      key: 'adv_container_delivery_address',
      render: (text, record) => {
        return record.all_data?.point3?.name;
      },
    },
    {
      title: formatMessage({ id: 'core.Comment', defaultMessage: 'Comment' }),
      key: 'comment',
      render: (text, record) => record.all_data?.comment || '',
    },
    {
      title: '',
      key: 'info',
      render: (text, record) => (
        <InfoCircleOutlined
          style={{ color: settings.primaryColor, marginLeft: '1em' }}
          onClick={() => {
            onDrawerDeliveryOpen(record);
          }}
        />
      ),
    },
  ];

  const columns_containers = [
    {
      title: formatMessage({
        id: 'core.Container',
        defaultMessage: 'Container',
      }),
      key: 'container_name',
      render: (text, record) => {
        return (
          <div style={{ color: redux_state.settings.primaryColor, cursor: 'pointer' }}>
            {record.name}
          </div>
        );
      },
      onCell: (record) => {
        return {
          onClick: () => {
            setSelectedContainerForApp(dataSourceApp.find((x) => x.id === record.app_id));
            onDrawerContainerOpen(record);
          },
        };
      },
    },
    {
      title: formatMessage({ id: 'core.ContainerDWeight', defaultMessage: 'Container Weight' }),
      key: 'brutto_weight',
      render: (text, record) => record.brutto_weight,
    },
    {
      title: formatMessage({ id: 'core.ContainerDLength', defaultMessage: 'Container Length' }),
      key: 'cnt_length',
      render: (text, record) => record.cnt_length,
    },
    {
      title: formatMessage({
        id: 'core.transport_services.DeliveryCompany',
        defaultMessage: 'Delivery Company',
      }),
      key: 'delivery_company',
      dataIndex: 'delivery_company',
      render: (text, record) => record.delivery_company || '',
    },
    {
      title: formatMessage({
        id: 'core.transport_services.DriverFIO',
        defaultMessage: 'Driver FIO',
      }),
      key: 'driver_fio',
      render: (text, record) => record.driver_fio || '',
    },
    {
      title: formatMessage({
        id: 'core.transport_services.DriverPhone',
        defaultMessage: 'Driver Phone',
      }),
      key: 'driver_phone',
      render: (text, record) => record.driver_phone || '',
    },
    {
      title: formatMessage({
        id: 'core.transport_services.DriverData',
        defaultMessage: 'Driver Data',
      }),
      key: 'driver_data',
      render: (text, record) => record.driver_data || '',
    },
    {
      title: formatMessage({ id: 'core.TruckNumber', defaultMessage: 'Truck #' }),
      key: 'truck_number',
      render: (text, record) => record.truck_number || '',
    },
    {
      title: formatMessage({ id: 'core.CargoWeight', defaultMessage: 'CargoWeight (netto)' }),
      key: 'cargo_weight',
      render: (text, record) => record.cargo_weight || '',
    },
    {
      title: formatMessage({ id: 'core.EmptyLoaded', defaultMessage: 'Empty/Loaded' }),
      key: 'empty_loaded',
      render: (text, record) => {
        if (record.empty_load === 'empty')
          return formatMessage({ id: 'core.Empty', defaultMessage: 'Empty' });
        if (record.empty_load === 'loaded')
          return formatMessage({ id: 'core.Loaded', defaultMessage: 'Loaded' });
        if (record.empty_load === 'not_set') return '';
        return record.empty_load || '';
      },
    },
    {
      title: formatMessage({ id: 'core.LoadUnload', defaultMessage: 'Load/Unload' }),
      key: 'load_unload',
      render: (text, record) => {
        if (record.load_unload === 'load')
          return formatMessage({ id: 'core.Load', defaultMessage: 'Load' });
        if (record.load_unload === 'unload')
          return formatMessage({ id: 'core.Unload', defaultMessage: 'Unload' });
        if (record.load_unload === 'not_set') return '';
        return record.load_unload || '';
      },
    },
    {
      title: formatMessage({ id: 'core.Bid', defaultMessage: 'Bid' }),
      key: 'bid',
      render: (text, record) => record.bid || '',
    },
    {
      title: formatMessage({ id: 'core.DowntimeSumm', defaultMessage: 'Downtime / Summ' }),
      key: 'download_hour',
      render: (text, record) => record.download_hour || '',
      colSpan: 2,
    },
    {
      title: formatMessage({ id: 'core.DowntimeSumm', defaultMessage: 'Downtime / Summ' }),
      key: 'download_summ',
      render: (text, record) => record.download_summ || '',
      colSpan: 0,
    },
    {
      title: formatMessage({ id: 'core.OverloadSumm', defaultMessage: 'Overload / Summ' }),
      key: 'overload',
      render: (text, record) => record.overload || '',
      colSpan: 2,
    },
    {
      title: formatMessage({ id: 'core.OverloadSumm', defaultMessage: 'Overload / Summ' }),
      key: 'overload_summ',
      render: (text, record) => record.overload_summ || '',
      colSpan: 0,
    },
    {
      title: formatMessage({ id: 'core.Income', defaultMessage: 'Income' }),
      key: 'income',
      render: (text, record) => record.income || '',
    },
    {
      title: formatMessage({ id: 'core.Consumption', defaultMessage: 'Consumption' }),
      key: 'consumption',
      render: (text, record) => record.consumption || '',
    },
    {
      title: formatMessage({ id: 'core.AdvAddressSumm', defaultMessage: 'Advanced Address Summ' }),
      key: 'adv_address_summ',
      render: (text, record) => record.adv_address_summ || '',
    },
    {
      title: formatMessage({ id: 'core.Invoice', defaultMessage: 'Invoice #' }),
      key: 'invoice',
      render: (text, record) => record.invoice || '',
    },
    {
      title: formatMessage({ id: 'core.UPDDate', defaultMessage: 'UPD, Date' }),
      key: 'upd_date',
      render: (text, record) => record.upd_date || '',
    },
    {
      title: formatMessage({ id: 'core.Profit', defaultMessage: 'Profit' }),
      key: 'profit',
      render: (text, record) => record.profit || '',
    },
    {
      title: formatMessage({ id: 'core.Comment', defaultMessage: 'Comment' }),
      key: 'comment',
      render: (text, record) => record.comment || '',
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
            {dataSourceApp.length > 0 ? (
              <DownloadDeliveryXLSX dataSourceApp={dataSourceApp} />
            ) : (
              <></>
            )}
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
            {!isSmallDevice ? (
              <>
                <span style={{ marginLeft: '0.5em', display: 'inline-flex' }}>
                  {formatMessage({
                    id: 'core.DepartureDate',
                    defaultMessage: 'Departure Date',
                  })}
                </span>{' '}
                <RangePicker
                  format="DD.MM.YYYY"
                  style={{ marginLeft: '1em', display: 'inline-flex' }}
                  onChange={onRangeChange}
                  defaultValue={[createdFrom, createdTo]}
                />
              </>
            ) : null}
          </Fragment>
        }
      >
        <Card.Meta key="delivery_applications" />
        <Table
          pagination={false}
          showHeader
          size="small"
          scroll={{ x: true }}
          key="transport_services_table"
          rowKey={(record) => `request_${record.id}`}
          columns={columns_applications}
          loading={dataSourceLoading}
          expandable={{
            expandedRowRender: (record) => {
              if(record.containers) {
                for (let i=0; i<record.containers.length; i++) {
                  record.containers[i].app_id = record.id;
                }
              }
              return (
                <Table
                  pagination={false}
                  //    showHeader
                  size="small"
                  scroll={{ x: true }}
                  key={`container_${record.id}`}
                  rowKey={(record) => `request_${record.id}`}
                  dataSource={record.containers}
                  columns={columns_containers}
                />
              );
            },
            rowExpandable: (record) => true,
        //    onExpand: (expanded, record) => {
        //      console.log(expanded);
        //      if (expanded) setSelectedContainerForApp(record);
        //      else setSelectedContainerForApp(false);
        //    },
          }}
          dataSource={dataSourceApp}
        />

        <ContainerDrawerDelivery
          selectedApplication={selectedApplication}
          onDrawerDeliveryClose={onDrawerDeliveryClose}
          isCntDrawerDeliveryVisible={isCntDrawerDeliveryVisible}
          drawerLoading={drawerLoading}
          setDrawerLoading={setDrawerLoading}
          setUpdateData={setUpdateData}
        />
        <TransportServicesDrawer
          selectedContainer={selectedContainerForApp}
          selectedApplicationContainer={selectedApplicationContainer}
          onDrawerDeliveryContainerClose={onDrawerDeliveryContainerClose}
          isCntDrawerDeliveryContainerVisible={isCntDrawerDeliveryContainerVisible}
          setIsCntDrawerDeliveryContainerVisible={setIsCntDrawerDeliveryContainerVisible}
          drawerContainerLoading={drawerContainerLoading}
          setDrawerContainerLoading={setDrawerContainerLoading}
          setUpdateContainerData={setUpdateContainerData}
          SetAppListState={SetAppListState}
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
