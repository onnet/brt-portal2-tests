import { dateToGregorian, gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import { PlusCircleOutlined } from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-components';
import { Card, DatePicker, Flex, Radio, Table, Tooltip } from 'antd';
import { useEffect, useState } from 'react';
import { connect, useIntl } from 'umi';
//import ContainerDrawer from './components/ContainerDrawer';
//import BRTCargoes from './cargoes/cargoes_lookup';
import { cardProps } from '@/pages/brt-portal/utils/props';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import Moment from 'react-moment';
import { useMediaQuery } from 'react-responsive';
import { getDvaApp } from 'umi';
import { zbrtAutovizitApplications } from '../../services/zbrt'; // Поменять на другой запрос
import PageContainerExtra from '../components/PageContainerExtra';
import PageContainerSubTitle from '../components/PageContainerSubTitle';
import styles from '../style.less';
import ContainerDrawerAutovizit from './ContainerDrawerAutovizit';
import DownloadAutovizitXLSX from './DownloadAutovizitXLSX';
//import PaymentServicesDrawer from './PaymentServicesDrawer';
//import TransportServicesDrawer from './TransportServicesDrawer';
//import { columns } from './containers/columns_lookup';

const { RangePicker } = DatePicker;

const Autovizit = (props) => {
  const { settings, child_account, kz_account, brt_child_account } = props;
  const { formatMessage } = useIntl();
  const [isCntDrawerAutovizitVisible, setIsCntDrawerAutovizitVisible] = useState(false);
  const [updateData, setUpdateData] = useState(false);
  const [dataSourceApp, setDataSourceApp] = useState([]);
  const [dataSourceLoading, setDataSourceLoading] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(false);
  const [selectedContainer, setSelectedContainer] = useState(false);
  const [selectedContainerForApp, setSelectedContainerForApp] = useState(false);
  const [clientShow, setClientShow] = useState(false);
  const [drawerLoading, setDrawerLoading] = useState(true);
  const [selectedApplicationContainer, setSelectedApplicationContainer] = useState(false);
  const [isCntDrawerAutovizitContainerVisible, setIsCntDrawerAutovizitContainerVisible] =
    useState(false);
  const [
    isCntPaymentDrawerAutovizitContainerVisible,
    setIsCntPaymentDrawerAutovizitContainerVisible,
  ] = useState(false);
  const [drawerContainerLoading, setDrawerContainerLoading] = useState(true);
  const [updateContainerData, setUpdateContainerData] = useState(false);
  const redux_state = getDvaApp()._store.getState();
  const [createdFrom, setCreatedFrom] = useState(
    dateToGregorian(dayjs().subtract(1, 'month').startOf('day').toDate()),
  );
  const [createdTo, setCreatedTo] = useState(dateToGregorian(dayjs().endOf('day').toDate()));
  const [orderBy, setOrderBy] = useState('created');

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });

  dayjs.extend(utc);
  dayjs.extend(timezone);

  useEffect(() => {
    if (kz_account.data) SetAppListState();
    if (child_account.data !== undefined) {
      setClientShow(true);
    } else {
      setClientShow(false);
    }
  }, [kz_account, child_account, createdTo, createdFrom, orderBy]);

  useEffect(() => {
    if (updateData || updateContainerData) {
      setUpdateData(false);
      setUpdateContainerData(false);
      SetAppListState();
    }
  }, [updateData, updateContainerData]);

  /*
1. Запрос -клиент создает, нажимает сохранить
2. Менеджер видит новую заявку, проверяет и подтверждает стоимость перевозки ('request')
3. В работе – заявка направлена клиенту на подтверждение стоимости перевозки.
4. Подтверждена – менеджер ищет перевозчика и вносит данные на водителя (или предлагает другую дату , меняет дату доставки и вносит данные на водителя)
5. Выполняется- данные на водителя появляются в таблице клиента, далее в ходе выполнения при необходимости менеджер дополняет данными о простое и доп. Адресе стоимость перевозки пересчитывается и направляется клиенту на согласование (в течении дня, данные водителя могут манятся после подтверждения заявки)
6. Выполнена- подтверждено клиентом факт перевозки и доп. расходы
7. Закрыта – выставлены и оплачены счета на перевозку, акты сдачи и ТН предоставлены.
8. Отменена заказчиком- если после 15 часов этого дня клиент отменяет заявку, ему прилетает 23.р(сумма условна , может быть другая)
9. На доработке
*/
  const stateList = new Map([
    [
      'request',
      formatMessage({
        id: 'core.transport_services.request',
        defaultMessage: 'Request',
      }),
    ],
    [
      'in_work',
      formatMessage({
        id: 'core.transport_services.in_work',
        defaultMessage: 'In Work',
      }),
    ],
    [
      'commited',
      formatMessage({
        id: 'core.transport_services.commited',
        defaultMessage: 'Commited',
      }),
    ],
    [
      'processing',
      formatMessage({
        id: 'core.transport_services.processing',
        defaultMessage: 'Processing',
      }),
    ],
    [
      'success',
      formatMessage({
        id: 'core.transport_services.success',
        defaultMessage: 'Success',
      }),
    ],
    [
      'closed',
      formatMessage({
        id: 'core.transport_services.closed',
        defaultMessage: 'Closed',
      }),
    ],
    [
      'error',
      formatMessage({
        id: 'core.transport_services.error',
        defaultMessage: 'Error',
      }),
    ],
    [
      'canceled',
      formatMessage({
        id: 'core.transport_services.canceled',
        defaultMessage: 'Canceled',
      }),
    ],
  ]);

  function onRangeChange(value, dateString) {
    if (value) {
      const dSS = dateString[0].split('.');
      const dSE = dateString[1].split('.');
      //  console.log(dateToGregorian(value[0].startOf('day').toDate));

      console.log(dateToGregorian(dayjs(`${dSS[2]}-${dSS[1]}-${dSS[0]}`).startOf('day').toDate()));
      console.log(dateToGregorian(dayjs(`${dSE[2]}-${dSE[1]}-${dSE[0]}`).endOf('day').toDate()));
      setCreatedFrom(
        dateToGregorian(dayjs(`${dSS[2]}-${dSS[1]}-${dSS[0]}`).startOf('day').toDate()),
      );
      setCreatedTo(dateToGregorian(dayjs(`${dSE[2]}-${dSE[1]}-${dSE[0]}`).endOf('day').toDate()));
    }
  }

  const onDrawerAutovizitOpen = (record) => {
    //    setSelectedContainer(record);
    setSelectedApplication(record);
    setTimeout(setIsCntDrawerAutovizitVisible(true), 1000);
  };

  const onDrawerContainerOpen = (record) => {
    setSelectedApplicationContainer(record);
    setIsCntDrawerAutovizitContainerVisible(true);
  };

  const onDrawerPaymentContainerOpen = (record) => {
    //  setSelectedApplication(record);
    setSelectedApplicationContainer(record);
    setIsCntPaymentDrawerAutovizitContainerVisible(true);
  };

  const onDrawerAutovizitClose = () => {
    setIsCntDrawerAutovizitVisible(false);
    setSelectedApplication(false);
  };

  const onDrawerAutovizitContainerClose = () => {
    setSelectedApplication(false);
    setIsCntDrawerAutovizitContainerVisible(false);
    setSelectedApplicationContainer(false);
  };

  const onDrawerPaymentAutovizitContainerClose = () => {
    setIsCntPaymentDrawerAutovizitContainerVisible(false);
    setSelectedApplicationContainer(false);
  };

  function SetAppListState() {
    setDataSourceLoading(true);
    console.log('orderBy: ', orderBy);
    zbrtAutovizitApplications({
      account_id: child_account?.data?.id || kz_account?.data?.id,
      method: 'GET',
      created_to: createdTo,
      created_from: createdFrom,
      order_by: orderBy,
    })
      .then((resp) => {
        console.log('zbrtAutovizitApplications resp: ', resp);
        if (resp.status === 'success') {
          setSelectedApplicationContainer(false);
          setSelectedApplication(false);
          setDataSourceApp(resp.data);
          setDataSourceLoading(false);
        } else {
          setDataSourceApp([]);
        }
      })
      .catch(() => {
        console.log('Oops zbrtAutovizitApplications errors!');
      });
  }

  const [filteredInfo, setFilteredInfo] = useState({
    application_state: ['filter'],
    created: null,
  });

  const columns_applications = [
    /*  {
      title: '',
      key: 'info',
      render: (text, record) => (
        <Flex>
          <Tooltip
            title={formatMessage({
              id: 'core.transport_services.TTEditAddresses',
              defaultMessage: 'Edit addresses',
            })}
          >
            <EditOutlined
              style={{ color: settings.primaryColor, marginLeft: '1em' }}
              onClick={() => {
                onDrawerAutovizitOpen(record);
              }}
            />
          </Tooltip>
          <Tooltip
            title={formatMessage({
              id: 'core.transport_services.TTDeliveryRequest',
              defaultMessage: 'Send delivery request',
            })}
          >
            <TruckOutlined
              style={{ color: settings.primaryColor, marginLeft: '1em' }}
              onClick={() => {
                if (record.all_data?.container) {
                  if (record.containers && Array.isArray(record.containers)) {
                    console.log(record);
                    setSelectedContainerForApp(record);
                    onDrawerContainerOpen(
                      record.containers.find((x) => x.name === record.all_data?.container),
                    );
                  }
                } else if (record.all_data?.cargo) {
                  console.log('Cargo selected', record);
                  //  setSelectedContainerForApp(dataSourceApp.find((x) => x.id === record.app_id));
                  //  onDrawerCargoOpen(record.cargoes);
                } else {
                  console.log("Haven't containers and cargoes", record);
                }
              }}
              hidden={
                record.application_state === 'request' || record.application_state === 'in_work'
              }
            />
          </Tooltip>
        </Flex>
      ),
    }, */
    {
      title: formatMessage({
        id: 'core.transport_services.ContainerCargoName',
        defaultMessage: 'Container / Cargo name',
      }),
      key: 'container_cargo_name',
      //    render: (text, record) => <span>{record.application_state}</span>,
      render: (text, record) => {
        if (record.application_state !== 'request' && record.application_state !== 'in_work') {
          return (
            <Tooltip
              title={formatMessage({
                id: 'core.transport_services.TTEditPayment',
                defaultMessage: 'Edit payment',
              })}
            >
              <div style={{ color: redux_state.settings.primaryColor, cursor: 'pointer' }}>
                {record.all_data?.container
                  ? record.all_data?.container
                  : record.all_data?.cargo
                  ? record.all_data?.cargo
                  : ''}
              </div>
            </Tooltip>
          );
        } else {
          return record.all_data?.container
            ? record.all_data?.container
            : record.all_data?.cargo
            ? record.all_data?.cargo
            : '';
        }
      },
      align: 'center',
      onCell: (record) => {
        return {
          onClick: () => {
            if (
              record.all_data?.container &&
              record.application_state !== 'request' &&
              record.application_state !== 'in_work'
            ) {
              console.log(record);
              if (record.containers && Array.isArray(record.containers)) {
                setSelectedContainerForApp(record);
                onDrawerPaymentContainerOpen(
                  record.containers.find((x) => x.name === record.all_data?.container),
                );
              }
            } else if (record.all_data?.cargo) {
              console.log('Cargo selected', record);
              //  setSelectedContainerForApp(dataSourceApp.find((x) => x.id === record.app_id));
              //  onDrawerCargoOpen(record.cargoes);
            } else {
              console.log("Haven't containers and cargoes", record);
            }
          },
        };
      },
    },
    {
      title: formatMessage({
        id: 'core.transport_services.Application_state',
        defaultMessage: 'State',
      }),
      key: 'application_state',
      //    render: (text, record) => <span>{record.application_state}</span>,
      render: (text, record) => <span>{stateList.get(record.application_state) || 'request'}</span>,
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
        id: 'core.Autovizit.TimeSlot',
        defaultMessage: 'Time Slot',
      }),
      key: 'time_slot_date',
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
  ];

  return (
    <PageContainer
      breadcrumb={false}
      title={
        brt_child_account.data
          ? brt_child_account.data.mdm_stakeholder.name
          : formatMessage({
            id: 'core.AutovizitApplications',
            defaultMessage: 'Autovizit applications',
          })
      }
      subTitle={
        brt_child_account.data ? (
          <>
            <span style={{ paddingRight: '0.7em' }}>
              {formatMessage({
                id: 'core.AutovizitApplications',
                defaultMessage: 'Autovizit applications',
              })}
            </span>
            <PageContainerSubTitle />
          </>
        ) : null
      }
      extra={<PageContainerExtra />}
      key="pagewrapper"
    >
      <Card
        hoverable
        className={styles.card}
        {...cardProps}
        title={
          <Flex wrap gap="small" align="center">
            {!isSmallDevice ? (
              <>
                <span style={{ marginLeft: '0.5em', display: 'inline-flex' }}>
                  {formatMessage({
                    id: 'core.SearchBy',
                    defaultMessage: 'Search by date of',
                  })}
                </span>{' '}
                <Radio.Group
                  defaultValue="created"
                  buttonStyle="solid"
                  onChange={(e) => setOrderBy(e.target.value)}
                >
                  <Radio.Button value="created">
                    {formatMessage({
                      id: 'core.byCreate',
                      defaultMessage: 'created',
                    })}
                  </Radio.Button>
                  <Radio.Button value="delivery">
                    {formatMessage({
                      id: 'core.byDelivery',
                      defaultMessage: 'delivery',
                    })}
                  </Radio.Button>
                </Radio.Group>
                <RangePicker
                  format="DD.MM.YYYY"
                  style={{ marginLeft: '1em', display: 'inline-flex' }}
                  onChange={onRangeChange}
                  defaultValue={[dayjs().subtract(1, 'month'), dayjs()]}
                />
              </>
            ) : null}
            {dataSourceApp.length > 0 ? (
              <DownloadAutovizitXLSX dataSourceApp={dataSourceApp} orderBy={orderBy} />
            ) : (
              <></>
            )}
            {child_account?.data !== undefined ? (
              <PlusCircleOutlined
                style={{ color: settings.primaryColor, marginLeft: '1em' }}
                onClick={() => {
                  setIsCntDrawerAutovizitVisible(true);
                  setDrawerLoading(false);
                }}
              />
            ) : (
              <></>
            )}
          </Flex>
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
          dataSource={dataSourceApp}
        />

        <ContainerDrawerAutovizit
          selectedApplication={selectedApplication}
          onDrawerAutovizitClose={onDrawerAutovizitClose}
          isCntDrawerAutovizitVisible={isCntDrawerAutovizitVisible}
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
)(Autovizit);
