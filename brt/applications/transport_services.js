import ApplicationHistoryDrawer from '@/pages/brt-portal/components/DetailsDrawer';
import { cardProps } from '@/pages/brt-portal/utils/props';
import { dateToGregorian, gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import {
  CloseCircleOutlined,
  DeleteOutlined,
  EditOutlined,
  InfoCircleOutlined,
  PercentageOutlined,
  PlusCircleOutlined,
  ShoppingCartOutlined,
  TableOutlined,
  TruckOutlined,
} from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-components';
import { Button, Card, DatePicker, Flex, Popconfirm, Radio, Table, Tooltip, message } from 'antd';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { useEffect, useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { connect, getDvaApp, history, useIntl } from 'umi';
import {
  zbrtLastMileDeliveryApplication,
  zbrtLastMileDeliveryApplications,
} from '../../services/zbrt';
import DownloadDeliveryXLSX from '../components/DownloadDeliveryXLSX';
import PageContainerExtra from '../components/PageContainerExtra';
import PageContainerSubTitle from '../components/PageContainerSubTitle';
import styles from '../style.less';
import ChomboApplicationsListDrawer from './ChomboApplicationsListDrawer';
import ContainerDrawerDelivery from './ContainerDrawerDelivery';
import LMDPlaceOrderDrawer from './LMDPlaceOrderDrawer';
import PaymentServicesDrawer from './PaymentServicesDrawer';
import TransportServicesDrawer from './TransportServicesDrawer';

const { RangePicker } = DatePicker;

const TransportServices = (props) => {
  const { dispatch, settings, child_account, kz_account, brt_child_account, authority } = props;
  const { formatMessage } = useIntl();
  const [isLMDPlaceOrderDrawerVisible, setIsLMDPlaceOrderDrawerVisible] = useState(false);
  const [isCntDrawerDeliveryVisible, setIsCntDrawerDeliveryVisible] = useState(false);
  const [updateData, setUpdateData] = useState(false);
  const [dataSourceApp, setDataSourceApp] = useState([]);
  const [dataSourceAppAll, setDataSourceAppAll] = useState([]);
  const [dataSourceLoading, setDataSourceLoading] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(false);
  const [selectedContainer, setSelectedContainer] = useState(false);
  const [selectedContainerForApp, setSelectedContainerForApp] = useState(false);
  const [clientShow, setClientShow] = useState(false);
  const [drawerLoading, setDrawerLoading] = useState(true);
  const [selectedApplicationContainer, setSelectedApplicationContainer] = useState(false);
  const [isCntDrawerDeliveryContainerVisible, setIsCntDrawerDeliveryContainerVisible] =
    useState(false);
  const [
    isCntPaymentDrawerDeliveryContainerVisible,
    setIsCntPaymentDrawerDeliveryContainerVisible,
  ] = useState(false);
  const [drawerContainerLoading, setDrawerContainerLoading] = useState(true);
  const [updateContainerData, setUpdateContainerData] = useState(false);
  const redux_state = getDvaApp()._store.getState();
  const [createdFrom, setCreatedFrom] = useState(
    dateToGregorian(dayjs().subtract(5, 'week').startOf('day').toDate()),
  );
  const [createdTo, setCreatedTo] = useState(dateToGregorian(dayjs().endOf('day').toDate()));
  const [orderBy, setOrderBy] = useState('created');
  const [chomboStatus, setChomboStatus] = useState('');
  const [showAll, setShowAll] = useState(false);

  const [selectedRecordApplicationHistory, setSelectedRecordApplicationHistory] = useState(false);
  const [isApplicationHistoryDrawerVisible, setIsApplicationHistoryDrawerVisible] = useState(false);

  const [chomboApplicationsList, setChomboApplicationsList] = useState(false);
  const [isDrawerVisibleChomboApplicationsList, setIsDrawerVisibleChomboApplicationsList] =
    useState(false);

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

  useEffect(() => {
    if (showAll) setDataSourceApp(dataSourceAppAll);
    else
      setDataSourceApp(
        dataSourceAppAll.filter(
          (x) => !['deleted', 'canceled', 'error', 'closed'].includes(x.application_state),
        ),
      );
  }, [showAll]);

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

  /*"ACCEPTED" - "ГП принята водителем"
  "ASSIGNED" - "Подписана" // Непонятный статус в тестах
"ARRIVED_LADING" - "Прибыл для получения контейнера"
"DEPARTED_LADING" - "Получил контейнер и убыл"
"ARRIVED_UNLADING" - "Прибыл для разгрузки"
"STARTED_UNLADING" - "Начал разгрузку"
"DEPARTED_UNLADING" - "Разгрузился и убыл"
"ARRIVED_EMPTY" - "Прибыл для сдачи порожнего"
"PASSED_EMPTY" - "Сдал порожний"
"FINISHED" - "ГП завершена"
"CANCELLED" - "ГП была отменена администратором"
*/
  const chomboStatusList = new Map([
    [
      'SENT_TO_CHOMBO',
      formatMessage({
        id: 'core.transport_services.SENT_TO_CHOMBO',
        defaultMessage: 'SENT TO CHOMBO',
      }),
    ],
    [
      'SENT_TO_CHOMBO',
      formatMessage({
        id: 'core.transport_services.SENT_TO_CHOMBO',
        defaultMessage: 'SENT TO CHOMBO',
      }),
    ],
    [
      'ACCEPTED',
      formatMessage({
        id: 'core.transport_services.ACCEPTED',
        defaultMessage: 'ACCEPTED',
      }),
    ],
    [
      'ASSIGNED',
      formatMessage({
        id: 'core.transport_services.ASSIGNED',
        defaultMessage: 'ASSIGNED',
      }),
    ],
    [
      'ARRIVED_LADING',
      formatMessage({
        id: 'core.transport_services.ARRIVED_LADING',
        defaultMessage: 'ARRIVED LADING',
      }),
    ],
    [
      'DEPARTED_LADING',
      formatMessage({
        id: 'core.transport_services.DEPARTED_LADING',
        defaultMessage: 'DEPARTED LADING',
      }),
    ],
    [
      'ARRIVED_UNLADING',
      formatMessage({
        id: 'core.transport_services.ARRIVED_UNLADING',
        defaultMessage: 'ARRIVED UNLADING',
      }),
    ],
    [
      'STARTED_UNLADING',
      formatMessage({
        id: 'core.transport_services.STARTED_UNLADING',
        defaultMessage: 'STARTED UNLADING',
      }),
    ],
    [
      'DEPARTED_UNLADING',
      formatMessage({
        id: 'core.transport_services.DEPARTED_UNLADING',
        defaultMessage: 'DEPARTED UNLADING',
      }),
    ],
    [
      'ARRIVED_EMPTY',
      formatMessage({
        id: 'core.transport_services.ARRIVED_EMPTY',
        defaultMessage: 'ARRIVED EMPTY',
      }),
    ],
    [
      'PASSED_EMPTY',
      formatMessage({
        id: 'core.transport_services.PASSED_EMPTY',
        defaultMessage: 'PASSED EMPTY',
      }),
    ],
    [
      'FINISHED',
      formatMessage({
        id: 'core.transport_services.FINISHED',
        defaultMessage: 'FINISHED',
      }),
    ],
    [
      'CANCELLED',
      formatMessage({
        id: 'core.transport_services.CANCELLED',
        defaultMessage: 'Canceled',
      }),
    ],
  ]);

  const closeApplication = (application) => {
    //  applicationDataBag.account_id = application.account_id;
    //  ['in_work', 'commited', 'processing', 'success', 'closed', 'canceled'];
    //  applicationDataBag.application_state = 'closed';
    //  applicationDataBag.all_data.container = selectedApplication.all_data.container;
    console.log('Close applicationDataBag: ', application);
    //  if (applicationDataBag.containers.length > 0) applicationDataBag.containers[0].income = income;
    //  if (applicationDataBag.cargoes.length > 0) applicationDataBag.cargoes[0].income = income;
    zbrtLastMileDeliveryApplication({
      account_id: application.account_id,
      application_id: application.id,
      method: 'POST',
      data: { application_state: 'closed', id: application.id, account_id: application.account_id },
    }).then((result) => {
      console.log('zbrtLastMileDeliveryApplication result: ', result);
      message.success(
        formatMessage({
          id: 'core.RequestSent',
          defaultMessage: 'Request Sent',
        }) + '!',
      );
      SetAppListState();
    });
  };

  const deleteApplication = (application) => {
    console.log('Delete applicationDataBag: ', application);
    setDataSourceLoading(true);
    zbrtLastMileDeliveryApplication({
      account_id: application.account_id,
      application_id: application.id,
      method: 'DELETE',
      data: { id: application.id, account_id: application.account_id },
    }).then((result) => {
      console.log('zbrtLastMileDeliveryApplication result: ', result);
      message.success(
        formatMessage({
          id: 'core.RequestSent',
          defaultMessage: 'Request Sent',
        }) + '!',
      );
      SetAppListState();
    });
  };

  function onRangeChange(value, dateString) {
    if (value) {
      const dSS = dateString[0].split('.');
      const dSE = dateString[1].split('.');
      //  console.log(dateToGregorian(value[0].startOf('day').toDate));
      const CreatedFrom = dateToGregorian(
        dayjs.utc(`${dSS[2]}-${dSS[1]}-${dSS[0]}`).startOf('day').toDate(),
      );
      const CreatedTo = dateToGregorian(
        dayjs.utc(`${dSE[2]}-${dSE[1]}-${dSE[0]}`).endOf('day').toDate(),
      );
      console.log(
        dateToGregorian(dayjs.utc(`${dSS[2]}-${dSS[1]}-${dSS[0]}`).startOf('day').toDate()),
      );
      console.log(
        dateToGregorian(dayjs.utc(`${dSE[2]}-${dSE[1]}-${dSE[0]}`).endOf('day').toDate()),
      );
      if (CreatedTo - CreatedFrom > 2682000) {
        setCreatedFrom(CreatedTo - 2681999);
      } else {
        setCreatedFrom(CreatedFrom);
      }
      setCreatedTo(CreatedTo);
    }
  }

  const onDrawerDeliveryOpen = (record) => {
    setSelectedApplication(record);
    setTimeout(setIsCntDrawerDeliveryVisible(true), 1000);
  };

  const onDrawerContainerOpen = (record) => {
    setSelectedApplicationContainer(record);
    console.log('setIsCntDrawerDeliveryContainerVisible: ', isCntDrawerDeliveryContainerVisible);
    setIsCntDrawerDeliveryContainerVisible(true);
  };

  const onDrawerPaymentContainerOpen = (record) => {
    //  setSelectedApplication(record);
    setSelectedApplicationContainer(record);
    setIsCntPaymentDrawerDeliveryContainerVisible(true);
  };

  const onDrawerLMDPlaceOrderClose = () => {
    setIsLMDPlaceOrderDrawerVisible(false);
    setSelectedApplication(false);
  };

  const onDrawerDeliveryClose = () => {
    setIsCntDrawerDeliveryVisible(false);
    setSelectedApplication(false);
  };

  const onDrawerDeliveryContainerClose = () => {
    setSelectedApplication(false);
    setIsCntDrawerDeliveryContainerVisible(false);
    setSelectedApplicationContainer(false);
  };

  const onDrawerPaymentDeliveryContainerClose = () => {
    setIsCntPaymentDrawerDeliveryContainerVisible(false);
    setSelectedApplicationContainer(false);
  };

  const onApplicationHistoryDrawerClose = () => {
    setIsApplicationHistoryDrawerVisible(false);
    setSelectedRecordApplicationHistory(false);
  };

  const onDrawerCloseChomboApplicationsList = () => {
    setIsDrawerVisibleChomboApplicationsList(false);
    //    setChomboApplicationsList(false);
  };

  function SetAppListState() {
    setDataSourceLoading(true);
    console.log('orderBy: ', orderBy);
    zbrtLastMileDeliveryApplications({
      account_id: child_account?.data?.id || kz_account?.data?.id,
      method: 'GET',
      created_to: createdTo,
      created_from: createdFrom,
      order_by: orderBy,
    })
      .then((resp) => {
        console.log('zbrtLastMileDeliveryApplications resp: ', resp);
        if (resp.status === 'success') {
          setSelectedApplicationContainer(false);
          setSelectedApplication(false);
          setDataSourceAppAll(resp.data);
          setDataSourceApp(
            resp.data.filter(
              (x) => !['deleted', 'canceled', 'error', 'closed'].includes(x.application_state),
            ),
          );
          setDataSourceLoading(false);
        } else {
          setDataSourceApp([]);
          setDataSourceAppAll([]);
        }
      })
      .catch(() => {
        console.log('Oops zbrtLastMileDeliveryApplications errors!');
      });
  }

  const [filteredInfo, setFilteredInfo] = useState({
    application_state: ['filter'],
    created: null,
  });

  const columns_applications = [
    {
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
                onDrawerDeliveryOpen(record);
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
                    setChomboStatus(record.chombo_status || '');
                    onDrawerContainerOpen(
                      record.containers.find((x) => x.name === record.all_data?.container),
                    );
                  }
                } else if (record.all_data?.cargo) {
                  console.log('Cargo selected', record);
                  message.success('Cargoes not functional yet!');
                  //  setSelectedContainerForApp(dataSourceApp.find((x) => x.id === record.app_id));
                  //  onDrawerCargoOpen(record.cargoes);
                } else {
                  console.log("Haven't containers and cargoes", record);
                  message.success('Neither cargo nor container selected yet!');
                }
              }}
              hidden={
                record.application_state !== 'request_sent_to_delivery_service'
                // record.application_state === 'request' || record.application_state === 'in_work'
              }
            />
          </Tooltip>
          <Tooltip
            title={formatMessage({
              id: 'core.transport_services.Payments',
              defaultMessage: 'Payments',
            })}
          >
            <PercentageOutlined
              style={{ color: settings.primaryColor, marginLeft: '1em' }}
              onClick={() => {
                if (record.all_data?.container) {
                  if (record.containers && Array.isArray(record.containers)) {
                    console.log(record);
                    setSelectedContainerForApp(record);
                    onDrawerPaymentContainerOpen(record.containers[0]);
                  }
                } else if (record.all_data?.cargo) {
                  console.log('Cargo selected', record);
                  //  setSelectedContainerForApp(dataSourceApp.find((x) => x.id === record.app_id));
                  //  onDrawerCargoOpen(record.cargoes);
                } else {
                  console.log("Haven't containers and cargoes", record);
                }
              }}
              hidden={record.chombo_last_status !== 'FINISHED'}
            />
          </Tooltip>
          <Tooltip
            title={formatMessage({
              id: 'core.transport_services.CloseApp',
              defaultMessage: 'Close Application',
            })}
          >
            <Popconfirm
              title={formatMessage({
                id: 'core.transport_services.CloseApp',
                defaultMessage: 'Close Application',
              })}
              description={formatMessage({
                id: 'core.transport_services.CloseAppConfirm',
                defaultMessage: 'Are you ',
              })}
              onConfirm={() => closeApplication(record)}
              //    onCancel={cancel}
              okText={formatMessage({
                id: 'core.transport_services.Close',
                defaultMessage: 'Yes, Close!',
              })}
              cancelText={formatMessage({
                id: 'core.No',
                defaultMessage: 'No',
              })}
            >
              <CloseCircleOutlined
                style={{ color: settings.primaryColor, marginLeft: '1em' }}
                //  onClick={() => {
                //    closeApplication(record)
                //  }}
                hidden={
                  record.chombo_last_status !== 'FINISHED' || record.application_state === 'closed'
                }
              />
            </Popconfirm>
          </Tooltip>
        </Flex>
      ),
    },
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
            <Flex>
              <Tooltip
                title={formatMessage({
                  id: 'core.transport_services.TTEditPayment',
                  defaultMessage: 'Edit payment',
                })}
              >
                <span style={{ color: redux_state.settings.primaryColor, cursor: 'pointer' }}>
                  {record.all_data?.container ? (
                    <span>
                      <span
                        style={{
                          fontSize: 'smaller',
                          color: settings.primaryColor,
                          marginRight: '0.3em',
                        }}
                      >
                        <TableOutlined style={{ color: settings.primaryColor }} />
                      </span>
                      {record.all_data?.container}
                    </span>
                  ) : record.all_data?.cargo ? (
                    <span>
                      <span
                        style={{
                          fontSize: 'smaller',
                          color: settings.primaryColor,
                          marginRight: '0.3em',
                        }}
                      >
                        <ShoppingCartOutlined style={{ color: settings.primaryColor }} />
                      </span>
                      {record.all_data?.cargo}
                    </span>
                  ) : (
                    ''
                  )}
                </span>
              </Tooltip>
            </Flex>
          );
        } else {
          return (
            <Flex>
              {record.all_data?.container ? (
                <span>
                  <span
                    style={{
                      fontSize: 'smaller',
                      marginRight: '0.3em',
                    }}
                  >
                    <ShoppingCartOutlined style={{ color: settings.primaryColor }} />
                  </span>
                  {record.all_data?.container}
                </span>
              ) : record.all_data?.cargo ? (
                <span>
                  <span
                    style={{
                      fontSize: 'smaller',
                      marginRight: '0.3em',
                    }}
                  >
                    <ShoppingCartOutlined style={{ color: settings.primaryColor }} />
                  </span>
                  {record.all_data?.cargo}
                </span>
              ) : (
                ''
              )}
            </Flex>
          );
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
              message.success('Cargoes not functional yet!');
              //  setSelectedContainerForApp(dataSourceApp.find((x) => x.id === record.app_id));
              //  onDrawerCargoOpen(record.cargoes);
            } else {
              console.log("Haven't containers and cargoes", record);
              message.success('Neither cargo nor container selected yet!');
            }
          },
        };
      },
      ellipsis: true,
    },
    {
      title: formatMessage({
        id: 'core.transport_services.Application_state',
        defaultMessage: 'State',
      }),
      key: 'application_state',
      render: (text, record) => <span>{stateList.get(record.application_state) || 'request'}</span>,
      filteredValue: filteredInfo.application_state || null,
      align: 'center',
      onCell: (record) => {
        return {
          onClick: () => {
            console.log('IAM onCell onClick record: ', record);
            setSelectedRecordApplicationHistory(record);
            setIsApplicationHistoryDrawerVisible(true);
          },
        };
      },
      ellipsis: true,
    },
    {
      title: formatMessage({
        id: 'core.transport_services.CreatedDate',
        defaultMessage: 'Created',
      }),
      key: 'created',
      render: (text, record) => {
        return record?.created
          ? dayjs(gregorianToDate(record.created)).tz('Europe/Moscow').format('YYYY-MM-DD HH:mm')
          : //  <Moment format="YYYY-MM-DD HH:mm">{gregorianToDate(record?.created)}</Moment>
            null;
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
      ellipsis: true,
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
            ? Number.isInteger(record.all_data?.timeStart)
              ? dayjs(gregorianToDate(record.all_data?.timeStart))
                  .tz('Europe/Moscow')
                  .format('YYYY-MM-DD')
              : record.all_data?.timeStart.split(' ')[0]
            : record.all_data?.timeStart}
        </>
      ),
      className: (text, record) => {
        record.delete_mark ? 'textRed' : 'textBlack';
      },
      align: 'center',
      ellipsis: true,
    },
    {
      title: formatMessage({ id: 'core.transport_services.Client', defaultMessage: 'Client' }),
      key: 'stakeholder_name',
      render: (text, record) => (
        <Button
          size="small"
          type="link"
          onClick={() => {
            dispatch({
              type: 'child_account/refresh',
              payload: { account_id: record.account_id },
            });
            dispatch({
              type: 'brt_child_account/refresh',
              payload: { account_id: record.account_id },
            });
            history.push('/int/brt/applications/transport_services');
            window.scrollTo({
              top: 0,
              left: 0,
              behavior: 'smooth',
            });
          }}
        >
          {record?.stakeholder_name}
        </Button>
      ),
      hidden: clientShow,
      ellipsis: true,
    },
    {
      title: formatMessage({
        id: 'core.transport_services.SubmissionTime',
        defaultMessage: 'Submission Time',
      }),
      ellipsis: true,
      key: 'timeStart',
      render: (text, record) => (
        <>
          {record.all_data?.timeStart
            ? Number.isInteger(record.all_data?.timeStart)
              ? dayjs(gregorianToDate(record.all_data?.timeStart))
                  .tz('Europe/Moscow')
                  .format('HH:mm')
              : record.all_data?.timeStart.split(' ')[1]
              ? record.all_data?.timeStart.split(' ')[1]
              : record.all_data?.timeStart
            : record.all_data?.timeStart}
        </>
      ),
      className: (text, record) => {
        record.delete_mark ? 'textRed' : 'textBlack';
      },
      align: 'center',
      ellipsis: true,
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
      ellipsis: true,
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
      ellipsis: true,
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
      ellipsis: true,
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
      ellipsis: true,
    },
    /*    {
      title: formatMessage({ id: 'core.Weight', defaultMessage: 'Weight' }),
      key: 'brutto_weight',
      render: (text, record) => record.all_data?.truckWeight,
    }, */
    /*    {
      title: formatMessage({ id: 'core.Length', defaultMessage: 'Length' }),
      key: 'cnt_length',
      render: (text, record) => record.all_data?.truckLength,
    }, */
    {
      title: formatMessage({ id: 'core.Comment', defaultMessage: 'Comment' }),
      key: 'comment',
      render: (text, record) => record.all_data?.comment || '',
      ellipsis: true,
    },
    {
      title: formatMessage({
        id: 'core.transport_services.LastEditDate',
        defaultMessage: 'Edited Date',
      }),
      key: 'modified',
      render: (text, record) =>
        record?.modified
          ? dayjs(gregorianToDate(record.modified)).tz('Europe/Moscow').format('YYYY-MM-DD HH:mm')
          : //  <Moment format="YYYY-MM-DD HH:mm">{gregorianToDate(record?.modified)}</Moment>
          record?.created
          ? dayjs(gregorianToDate(record.created)).tz('Europe/Moscow').format('YYYY-MM-DD HH:mm')
          : //  <Moment format="YYYY-MM-DD HH:mm">{gregorianToDate(record?.created)}</Moment>
            null,
      sorter: (a, b) => a.modified - b.modified,
      align: 'center',
      ellipsis: true,
    },
    {
      title: formatMessage({ id: 'core.Id', defaultMessage: 'Id' }),
      key: 'id',
      render: (text, record) => record.id,
      hidden: true,
    },
    {
      //title: formatMessage({ id: 'core.Delete', defaultMessage: 'Delete' }),
      key: 'delete',
      render: (text, record) => (
        <Tooltip
          title={formatMessage({
            id: 'core.transport_services.DeleteApp',
            defaultMessage: 'Delete Application',
          })}
        >
          <Popconfirm
            title={formatMessage({
              id: 'core.transport_services.DeleteApp',
              defaultMessage: 'Delete Application',
            })}
            description={formatMessage({
              id: 'core.transport_services.DeleteAppConfirm',
              defaultMessage: 'Are you ',
            })}
            onConfirm={() => deleteApplication(record)}
            okText={formatMessage({
              id: 'core.transport_services.Delete',
              defaultMessage: 'Yes, Delete!',
            })}
            cancelText={formatMessage({
              id: 'core.No',
              defaultMessage: 'No',
            })}
          >
            <DeleteOutlined style={{ color: settings.primaryColor, marginLeft: '1em' }} />
          </Popconfirm>
        </Tooltip>
      ),
      hidden: !authority?.currentAuthority?.includes('show_tech_details'),
    },
  ];

  const columns_containers = [
    /*    {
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
    }, */
    {
      title: formatMessage({
        id: 'core.transport_services.DeliveryCompany',
        defaultMessage: 'Delivery Company',
      }),
      key: 'delivery_company',
      dataIndex: 'delivery_company',
      render: (text, record) => (
        <div style={{ color: redux_state.settings.primaryColor, cursor: 'pointer' }}>
          {record.delivery_company || (
            <Tooltip
              title={formatMessage({
                id: 'core.transport_services.TTDeliveryRequest',
                defaultMessage: 'Send delivery request',
              })}
            >
              <TruckOutlined
                style={{ color: settings.primaryColor, marginLeft: '1em' }}
                hidden={
                  dataSourceApp.find((x) => x.id === record.app_id).application_state ===
                    'request' ||
                  dataSourceApp.find((x) => x.id === record.app_id).application_state === 'in_work'
                }
              />
            </Tooltip>
          )}
        </div>
      ),
      onCell: (record) => {
        return {
          onClick: () => {
            const recordApp = dataSourceApp.find((x) => x.id === record.app_id);
            if (
              recordApp.all_data?.container &&
              recordApp.application_state !== 'request' &&
              recordApp.application_state !== 'in_work'
            ) {
              if (recordApp.containers && Array.isArray(recordApp.containers)) {
                console.log(recordApp);
                setSelectedContainerForApp(recordApp);
                onDrawerContainerOpen(record);
              }
            } else if (recordApp.all_data?.cargo) {
              console.log('Cargo selected', recordApp);
              //  setSelectedContainerForApp(dataSourceApp.find((x) => x.id === record.app_id));
              //  onDrawerCargoOpen(record.cargoes);
            } else {
              console.log("Haven't containers and cargoes", recordApp);
            }
          },
        };
      },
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
      title: formatMessage({ id: 'core.PaymentOrder', defaultMessage: 'Payment order #' }),
      key: 'payment_order',
      render: (text, record) => record.payment_order || '',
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
      title: formatMessage({ id: 'core.ContainerDLength', defaultMessage: 'Container Length' }),
      key: 'cnt_length',
      render: (text, record) => record.length,
    },
    {
      title: formatMessage({ id: 'core.DeliveryCargoName', defaultMessage: 'Cargo Name' }),
      key: 'cargo_name',
      dataIndex: 'cargo_name',
      render: (text, record) => record.cargo_name,
      hidden: true,
    },
    {
      title: formatMessage({ id: 'core.DeliveryCargoCost', defaultMessage: 'Cargo Cost' }),
      key: 'cargo_cost',
      dataIndex: 'cargo_cost',
      render: (text, record) => record.cargo_cost,
      hidden: true,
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
      title: formatMessage({
        id: 'core.DeliveryContainerWeight',
        defaultMessage: 'Cargo Weight',
      }),
      key: 'cnt_weight',
      dataIndex: 'cnt_weight',
      render: (text, record) => record.cargo_weight,
      hidden: (text, record) => record.cargo_weight === undefined || record.cargo_weight === '',
    },
    {
      title: formatMessage({ id: 'core.Bid', defaultMessage: 'Bid' }),
      key: 'bid',
      render: (text, record) => (
        <div style={{ color: redux_state.settings.primaryColor, cursor: 'pointer' }}>
          {record.bid || (
            <Tooltip
              title={formatMessage({
                id: 'core.Bid',
                defaultMessage: 'Bid',
              })}
            >
              <EditOutlined
                style={{ color: settings.primaryColor, marginLeft: '1em' }}
                hidden={
                  dataSourceApp.find((x) => x.id === record.app_id).application_state ===
                    'request' ||
                  dataSourceApp.find((x) => x.id === record.app_id).application_state === 'in_work'
                }
              />
            </Tooltip>
          )}
        </div>
      ),
      onCell: (record) => {
        return {
          onClick: () => {
            const recordApp = dataSourceApp.find((x) => x.id === record.app_id);
            if (
              recordApp.all_data?.container &&
              recordApp.application_state !== 'request' &&
              recordApp.application_state !== 'in_work'
            ) {
              if (recordApp.containers && Array.isArray(recordApp.containers)) {
                setSelectedContainerForApp(recordApp);
                onDrawerPaymentContainerOpen(record);
              }
            } else if (recordApp.all_data?.cargo) {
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
      title: formatMessage({ id: 'core.DowntimeHour', defaultMessage: 'Downtime' }),
      key: 'downtime_hour',
      render: (text, record) => record.downtime_hour || '',
    },
    {
      title: formatMessage({ id: 'core.DowntimeSumm', defaultMessage: 'Downtime / Summ' }),
      key: 'downtime_summ',
      render: (text, record) => record.downtime_summ || '',
    },
    {
      title: formatMessage({ id: 'core.Overload', defaultMessage: 'Overload' }),
      key: 'overload',
      render: (text, record) => record.overload || '',
    },
    {
      title: formatMessage({ id: 'core.OverloadSumm', defaultMessage: 'Overload / Summ' }),
      key: 'overload_summ',
      render: (text, record) => record.overload_summ || '',
    },
    {
      title: formatMessage({ id: 'core.AdvAddressSumm', defaultMessage: 'Advanced Address Summ' }),
      key: 'adv_address_summ',
      render: (text, record) => record.adv_address_summ || '',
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
    /*    {
      title: formatMessage({ id: 'core.Comment', defaultMessage: 'Comment' }),
      key: 'comment',
      render: (text, record) => record.comment || '',
    }, */
    /*    {
      title: formatMessage({ id: 'core.ContainerDWeight', defaultMessage: 'Container Weight' }),
      key: 'brutto_weight',
      render: (text, record) => record.brutto_weight,
    } */
  ];

  return (
    <PageContainer
      breadcrumb={false}
      title={
        brt_child_account.data
          ? brt_child_account.data.mdm_stakeholder.name
          : formatMessage({
              id: 'core.LastMileDeliveryApplications',
              defaultMessage: 'Last mile delivery applications',
            })
      }
      subTitle={
        brt_child_account.data ? (
          <>
            <span style={{ paddingRight: '0.7em' }}>
              {formatMessage({
                id: 'core.LastMileDeliveryApplications',
                defaultMessage: 'Last mile delivery applications',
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
                  defaultValue={[dayjs().subtract(5, 'week'), dayjs()]}
                />
              </>
            ) : null}
            <Radio.Group
              style={{ marginLeft: 10 }}
              value={showAll}
              //  buttonStyle="solid"
              onChange={(e) => setShowAll(e.target.value)}
              options={[
                {
                  value: false,
                  label: formatMessage({
                    id: 'core.Autovizit.Active',
                    defaultMessage: 'Active',
                  }),
                },
                {
                  value: true,
                  label: formatMessage({
                    id: 'core.Autovizit.All',
                    defaultMessage: 'All',
                  }),
                },
              ]}
            />
            {dataSourceApp.length > 0 ? (
              <DownloadDeliveryXLSX dataSourceApp={dataSourceApp} orderBy={orderBy} />
            ) : (
              <></>
            )}
            {child_account?.data !== undefined ? (
              <PlusCircleOutlined
                style={{ color: settings.primaryColor, marginLeft: '1em' }}
                onClick={() => {
                  setIsLMDPlaceOrderDrawerVisible(true);
                  setDrawerLoading(false);
                }}
              />
            ) : authority?.currentAuthority?.includes('show_tech_details') ? (
              <InfoCircleOutlined
                style={{ color: settings.primaryColor, marginLeft: '1em' }}
                onClick={() => {
                  setIsDrawerVisibleChomboApplicationsList(true);
                }}
              />
            ) : null}
          </Flex>
        }
      >
        <Card.Meta key="delivery_applications" />
        <Table
          pagination={false}
          showHeader
          size="small"
          // scroll={{ x: true }}
          key="transport_services_table"
          rowKey={(record) => `request_${record.id}`}
          columns={columns_applications}
          loading={dataSourceLoading}
          expandable={{
            expandedRowRender: (record) => {
              if (record.containers) {
                for (let i = 0; i < record.containers.length; i++) {
                  record.containers[i].app_id = record.id;
                }
              }
              return (
                <Table
                  pagination={false}
                  //    showHeader
                  size="small"
                  //   scroll={{ x: true }}
                  key={`container_${record.id}`}
                  rowKey={(record) => `request_${record.id}`}
                  dataSource={record.containers?.length > 0 ? record.containers.slice(0, 1) : []}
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

        <LMDPlaceOrderDrawer
          onDrawerLMDPlaceOrderClose={onDrawerLMDPlaceOrderClose}
          isLMDPlaceOrderDrawerVisible={isLMDPlaceOrderDrawerVisible}
          drawerLoading={drawerLoading}
          setDrawerLoading={setDrawerLoading}
          setUpdateData={setUpdateData}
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
          chomboStatusList={chomboStatusList}
          chomboStatus={chomboStatus}
        />
        <PaymentServicesDrawer
          selectedContainer={selectedContainerForApp}
          selectedApplicationContainer={selectedApplicationContainer}
          onDrawerPaymentDeliveryContainerClose={onDrawerPaymentDeliveryContainerClose}
          isCntPaymentDrawerDeliveryContainerVisible={isCntPaymentDrawerDeliveryContainerVisible}
          setIsCntPaymentDrawerDeliveryContainerVisible={
            setIsCntPaymentDrawerDeliveryContainerVisible
          }
          drawerContainerLoading={drawerContainerLoading}
          setDrawerContainerLoading={setDrawerContainerLoading}
          setUpdateContainerData={setUpdateContainerData}
          SetAppListState={SetAppListState}
        />
        <ChomboApplicationsListDrawer
          isDetailsDrawerVisible={isDrawerVisibleChomboApplicationsList}
          onDetailsDrawerClose={onDrawerCloseChomboApplicationsList}
        />
        <ApplicationHistoryDrawer
          isDetailsDrawerVisible={isApplicationHistoryDrawerVisible}
          onDetailsDrawerClose={onApplicationHistoryDrawerClose}
          details={selectedRecordApplicationHistory}
        />
      </Card>
    </PageContainer>
  );
};

export default connect(
  ({
    kz_login,
    kz_account,
    kz_children,
    child_account,
    brt_child_account,
    settings,
    authority,
  }) => ({
    kz_login,
    kz_account,
    kz_children,
    child_account,
    brt_child_account,
    settings,
    authority,
  }),
)(TransportServices);
