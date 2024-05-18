import HeaderSearch from '@/pages/brt-portal/components/HeaderSearch';
import { zbrtCustomsDeparturePlan } from '@/pages/brt-portal/services/zbrt';
import { gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import { CheckCircleTwoTone, MinusCircleTwoTone, PlusCircleTwoTone } from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-components';
import { Button, Card, Checkbox, Col, Space, Table } from 'antd';
import * as _ from 'lodash';
import moment from 'moment/moment';
import { Fragment, useEffect, useState } from 'react';
import Moment from 'react-moment';
import { connect, getDvaApp, useIntl } from 'umi';
import PageContainerExtra from '../../brt/components/PageContainerExtra';
import s from '../module_styles/export_permit.module.css';
import { gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import moment from 'moment/moment';
import Moment from 'react-moment';

const ExportPermit = (props) => {
  const { kz_account, authority } = props;
  const { formatMessage } = useIntl();

  const paginationJObj = {
    position: 'bottom',
    defaultPageSize: 100,
    showSizeChanger: true,
    pageSizeOptions: ['50', '100', '500'],
  };

  const [dataSource, setDataSource] = useState([]);
  const [dataSourceTomorrow, setDataSourceTomorrow] = useState([]);
  const [dataSales, setDataSales] = useState([]);
  const [dataSourceLoading, setDataSourceLoading] = useState(true);
  const [buttonDepartureDisabled, setButtonDepartureDisabled] = useState(true);
  const [buttonTomorrowDisabled, setButtonTomorrowDisabled] = useState(false);
  const [table, setTable] = useState('1');
  const [currentPageTable1, setCurrentPageTable1] = useState(1);
  const [currentPageTable2, setCurrentPageTable2] = useState(1);

  // Функция для проверки, является ли дата в поле rw_transfer_req_end_date меньше или равной текущей дате
  const filterDataByDate = (data) => {
    const currentDate = moment().startOf('day'); // Текущая дата без времени
    return data.filter((item) => {
      if (item.rw_transfer_req_end_date) {
        const date = gregorianToDate(item.rw_transfer_req_end_date); // Преобразуем дату в соответствии с функцией
        const transferDate = moment(date).subtract(3, 'hours').utcOffset(moment().utcOffset()); // Применяем смещение и конвертируем в момент времени
        return transferDate.isSameOrBefore(currentDate, 'day'); // Проверяем, если дата не позже текущего дня
      }
      return false; // Если поле rw_transfer_req_end_date отсутствует или пустое, возвращаем false
    });
  };

  // Функция для проверки, является ли дата в поле rw_transfer_req_end_date больше текущего дня
  const filterDataByFutureDate = (data) => {
    const currentDate = moment().startOf('day'); // Текущая дата без времени
    return data.filter((item) => {
      if (item.rw_transfer_req_end_date) {
        const date = gregorianToDate(item.rw_transfer_req_end_date); // Преобразуем дату в соответствии с функцией
        const transferDate = moment(date).subtract(3, 'hours').utcOffset(moment().utcOffset()); // Применяем смещение и конвертируем в момент времени
        return transferDate.isAfter(currentDate, 'day'); // Проверяем, если дата больше текущего дня
      }
      return false; // Если поле rw_transfer_req_end_date отсутствует или пустое, возвращаем false
    });
  };

  useEffect(() => {
    if (kz_account.data?.is_reseller) {
      getFreshRebuilds();
    }
  }, [kz_account, authority]);

  function getFreshRebuilds() {
    setDataSourceLoading(true);
    zbrtCustomsDeparturePlan({
      account_id: kz_account.data.id,
      method: 'GET',
    })
      .then((resp) => {
        console.log('zbrtExportInside resp: ', resp.data);
        setDataSales(resp.data);
        setDataSource(filterDataByDate(resp.data)); // Фильтруем данные перед установкой в dataSource
        setDataSourceTomorrow(filterDataByFutureDate(resp.data)); // Фильтруем данные перед установкой в dataSourceTomorrow
        setDataSourceLoading(false);
      })
      .catch(() => console.log('Oops errors!'));
    zbrtCustomsDeparturePlan({
      account_id: kz_account.data.id,
      method: 'GET',
    });
  }

  const onSearchChange = (value) => {
    console.log('Value: ', value);
    if (value.length > 1) {
      const searchRes = _.filter(dataSales, (o) =>
        _.includes(_.toString(Object.values(o)).toLowerCase(), value.toLowerCase()),
      );
      setDataSource(searchRes);
    } else {
      setDataSource(dataSales);
    }
  };

  const redux_state = getDvaApp()._store.getState();

  const columnsTable = [
    {
      title: formatMessage({ id: 'export_permit.cnt_name', defaultMessage: 'Container number' }),
      dataIndex: 'cnt_name', // Номер контейнера
      key: 'cnt_name',
      align: 'center',
      width: 120,
    },
    {
      title: formatMessage({
        id: 'export_permit.is_hold_flag',
        defaultMessage: 'Blocked by customs',
      }),
      dataIndex: 'is_hold_flag', // Вывоз разрешен
      key: 'is_hold_flag',
      align: 'center',
      width: 120,
      render: (value) =>
        value === 'f' ? (
          <Space className={s.icon}>
            <CheckCircleTwoTone twoToneColor="#52c41a" />
          </Space>
        ) : (
          <Space className={s.icon}>
            <MinusCircleTwoTone twoToneColor="red" />
          </Space>
        ),

      sorter: (a, b) => {
        if (a.is_hold_flag && b.is_hold_flag) {
          return a.is_hold_flag.localeCompare(b.is_hold_flag);
        } else if (a.is_hold_flag) {
          return 1;
        } else if (b.is_hold_flag) {
          return -1;
        }
        return 0;
      },
    },
    {
      title: formatMessage({ id: 'export_permit.adjustment', defaultMessage: 'Adjustment' }),
      dataIndex: 'adjustment',
      key: 'adjustment',
      align: 'center',
      width: 120,
      render: (value, record) => {
        if (!record.registry_number) {
          return (
            <Space className={s.icon}>
              <PlusCircleTwoTone twoToneColor="#32CD32" />
            </Space>
          );
        }

        if (value === 'danger') {
          return (
            <Space className={s.icon}>
              <MinusCircleTwoTone twoToneColor="red" />
            </Space>
          );
        }
      },

      sorter: (a, b) => {
        if (a.correction && b.correction) {
          return a.correction - b.correction;
        }
        if (a.correction) {
          return 1;
        }
        if (b.correction) {
          return -1;
        }
        return 0;
      },
    },
    {
      title: formatMessage({ id: 'export_permit.wgn_number', defaultMessage: 'Wagon' }),
      dataIndex: 'wgn_number', // Вагон
      key: 'wgn_number',
      align: 'center',
      width: 80,
    },
    {
      title: formatMessage({ id: 'export_permit.is_empty', defaultMessage: 'Is empty' }),
      dataIndex: 'is_empty', // Порожний
      key: 'is_empty',
      align: 'center',
      width: 100,
      render: (value) =>
        value === 'f' ? <Checkbox checked={false} /> : <Checkbox checked={true} />,
      sorter: (a, b) => {
        if (a.is_empty && b.is_empty) {
          return a.is_empty.localeCompare(b.is_empty);
        } else if (a.is_empty) {
          return 1;
        } else if (b.is_empty) {
          return -1;
        }
        return 0;
      },
    },
    {
      title: formatMessage({
        id: 'export_permit.order_doc_num',
        defaultMessage: 'Order doc number',
      }),
      dataIndex: 'order_doc_num', // Номер разнарядки
      key: 'order_doc_num',
      align: 'center',
      width: 120,
    },
    {
      title: formatMessage({
        id: 'export_permit.order_doc_date',
        defaultMessage: 'Order doc date',
      }),
      dataIndex: 'order_doc_date', // Дата разнарядки
      key: 'order_doc_date',
      align: 'center',
      width: 120,
      sorter: (a, b) => {
        if (a.order_doc_date && b.order_doc_date) {
          return a.order_doc_date - b.order_doc_date;
        }
        if (a.order_doc_date) {
          return 1;
        }
        if (b.order_doc_date) {
          return -1;
        }
        return 0;
      },
      render: (text, record) => {
        if (record.order_doc_date) {
          const date = gregorianToDate(text);
          const dateWithOffset = moment(date).subtract(3, 'hours').utcOffset(moment().utcOffset());
          return <Moment format="DD-MM-YYYY | HH:mm">{dateWithOffset}</Moment>;
        }
        return null;
      },
    },
    {
      title: formatMessage({ id: 'export_permit.order_status', defaultMessage: 'Order status' }),
      dataIndex: 'order_status', // Статус разнарядки
      key: 'order_status',
      align: 'center',
      width: 120,
      render: (value) => (value === 'R' ? 'Готова' : 'Начальный'),
    },
    {
      title: formatMessage({
        id: 'export_permit.registry_number',
        defaultMessage: 'Registry date',
      }),
      dataIndex: 'registry_number', // Номер реестра
      key: 'registry_number',
      align: 'center',
      width: 120,
      sorter: (a, b) => {
        if (a.registry_number && b.registry_number) {
          return a.registry_number - b.registry_number;
        }
        if (a.registry_number) {
          return 1;
        }
        if (b.registry_number) {
          return -1;
        }
        return 0;
      },
    },
    {
      title: formatMessage({ id: 'export_permit.registry_date', defaultMessage: 'Registry date' }),
      dataIndex: 'registry_date', // Дата запроса
      key: 'registry_date',
      align: 'center',
      width: 150,
      sorter: (a, b) => {
        if (a.registry_date && b.registry_date) {
          return a.registry_date - b.registry_date;
        }
        if (a.registry_date) {
          return 1;
        }
        if (b.registry_date) {
          return -1;
        }
        return 0;
      },
      render: (text, record) => {
        if (record.registry_date) {
          const date = gregorianToDate(text);
          const dateWithOffset = moment(date).subtract(3, 'hours').utcOffset(moment().utcOffset());
          return <Moment format="DD-MM-YYYY | HH:mm">{dateWithOffset}</Moment>;
        }
        return null;
      },
    },
    {
      title: formatMessage({
        id: 'export_permit.order_station_name',
        defaultMessage: 'Destination station',
      }),
      dataIndex: 'order_station_name', // Станция назначения
      key: 'order_station_name',
      align: 'center',
      width: 130,
    },
    {
      title: formatMessage({ id: 'export_permit.way_name', defaultMessage: 'Way name' }),
      dataIndex: 'way_name', // Путь
      key: 'way_name',
      align: 'center',
      width: 80,
    },
    {
      title: formatMessage({
        id: 'export_permit.rw_transfer_req_end_date',
        defaultMessage: 'Departure plan',
      }),
      dataIndex: 'rw_transfer_req_end_date', // Плановое отправление
      key: 'rw_transfer_req_end_date',
      align: 'center',
      width: 150,
      sorter: (a, b) => {
        if (a.rw_transfer_req_end_date && b.rw_transfer_req_end_date) {
          return a.rw_transfer_req_end_date - b.rw_transfer_req_end_date;
        }
        if (a.rw_transfer_req_end_date) {
          return 1;
        }
        if (b.rw_transfer_req_end_date) {
          return -1;
        }
        return 0;
      },
      render: (text, record) => {
        if (record.rw_transfer_req_end_date) {
          const date = gregorianToDate(text);
          const dateWithOffset = moment(date).subtract(3, 'hours').utcOffset(moment().utcOffset());
          return <Moment format="DD-MM-YYYY | HH:mm">{dateWithOffset}</Moment>;
        }
        return null;
      },
    },
    {
      title: formatMessage({
        id: 'export_permit.train_close_date',
        defaultMessage: 'Actual departure',
      }),
      dataIndex: 'train_close_date', // Фактическое отправление
      key: 'train_close_date',
      align: 'center',
      width: 150,
      sorter: (a, b) => {
        if (a.train_close_date && b.train_close_date) {
          return a.train_close_date - b.train_close_date;
        }
        if (a.train_close_date) {
          return 1;
        }
        if (b.train_close_date) {
          return -1;
        }
        return 0;
      },
      render: (text, record) => {
        if (record.train_close_date) {
          const date = gregorianToDate(text);
          const dateWithOffset = moment(date).subtract(3, 'hours').utcOffset(moment().utcOffset());
          return <Moment format="DD-MM-YYYY | HH:mm">{dateWithOffset}</Moment>;
        }
        return null;
      },
    },
    {
      title: formatMessage({
        id: 'export_permit.customs_expiration_date',
        defaultMessage: 'Temporary import period',
      }),
      dataIndex: 'customs_expiration_date', // Срок временного ввоза
      key: 'customs_expiration_date',
      align: 'center',
      width: 150,
      sorter: (a, b) => {
        if (a.customs_expiration_date && b.customs_expiration_date) {
          return a.customs_expiration_date - b.customs_expiration_date;
        }
        if (a.customs_expiration_date) {
          return 1;
        }
        if (b.customs_expiration_date) {
          return -1;
        }
        return 0;
      },
      render: (text, record) => {
        if (text === 31795200) {
          return 'ЕАЭС';
        }

        if (record.customs_expiration_date && record.rw_transfer_req_end_date) {
          const customsExpirationDate = gregorianToDate(record.customs_expiration_date);
          const customsExpirationMoment = moment(customsExpirationDate).subtract(3, 'hours').utcOffset(moment().utcOffset());

          const transferReqEndDate = gregorianToDate(record.rw_transfer_req_end_date);
          const transferReqEndMoment = moment(transferReqEndDate).subtract(3, 'hours').utcOffset(moment().utcOffset());

          const diffInDays = customsExpirationMoment.diff(transferReqEndMoment, 'days');

          const dateElement = (
            <Moment format="DD-MM-YYYY">{customsExpirationMoment}</Moment>
          );

          if (diffInDays <= 14) {
            return <div className={s.brtRedBackground}>{dateElement}</div>;
          } else {
            return dateElement;
          }
        }

        return null;
      },
    },
  ];

  let columnsTomorrowTable = columnsTable.filter((el) => el.dataIndex !== 'train_close_date');

  const onClickDepartureHandler = () => {
    setButtonDepartureDisabled(!buttonDepartureDisabled);
    setButtonTomorrowDisabled(false);
    setTable('1');
    setCurrentPageTable2(1); // Сброс текущей страницы пагинации второй таблицы
  };

  const onClickTomorrowHandler = () => {
    setButtonTomorrowDisabled(!buttonTomorrowDisabled);
    setButtonDepartureDisabled(false);
    setTable('2');
    setCurrentPageTable1(1); // Сброс текущей страницы пагинации первой таблицы
  };

  if (table === '1') {
    return (
      <PageContainer
        breadcrumb={false}
        title={formatMessage({
          id: 'menu.svh.export_permit',
          defaultMessage: 'Export permit',
        })}
        extra={<PageContainerExtra />}
        key="pagewrapperaappp"
      >
        <div>
          <Button
            className={s.departureButton}
            disabled={buttonDepartureDisabled}
            onClick={onClickDepartureHandler}
          >
            Отправление
          </Button>
          <Button disabled={buttonTomorrowDisabled} onClick={onClickTomorrowHandler}>
            План на завтра
          </Button>
        </div>
        <Fragment>
          <Card className={s.table}>
            <Col>
              <HeaderSearch onChange={onSearchChange} />
            </Col>
            <Table
              rowKey={record => record.cnt_id}
              className={s.table}
              columns={columnsTable}
              dataSource={dataSource}
              loading={dataSourceLoading}
              scroll={{
                x: false,
                y: 600,
              }}
              pagination={{
                ...paginationJObj,
                current: table === '1' ? currentPageTable1 : currentPageTable2,
                onChange: (page) => {
                  if (table === '1') {
                    setCurrentPageTable1(page);
                  } else {
                    setCurrentPageTable2(page);
                  }
                },
              }}
              bordered
              size="middle"
            />
          </Card>
        </Fragment>
      </PageContainer>
    );
  }

  if (table === '2') {
    return (
      <PageContainer
        breadcrumb={false}
        title={formatMessage({
          id: 'menu.svh.export_permit',
          defaultMessage: 'Export permit',
        })}
        extra={<PageContainerExtra />}
        key="pagewrapperaappp"
      >
        <div>
          <Button
            className={s.departureButton}
            disabled={buttonDepartureDisabled}
            onClick={onClickDepartureHandler}
          >
            Отправление
          </Button>
          <Button disabled={buttonTomorrowDisabled} onClick={onClickTomorrowHandler}>
            План на завтра
          </Button>
        </div>
        <Fragment>
          <Card className={s.table}>
            <Col>
              <HeaderSearch onChange={onSearchChange} />
            </Col>
            <Table
              rowKey={record => record.cnt_id}
              className={s.table}
              columns={columnsTomorrowTable}
              dataSource={dataSourceTomorrow}
              loading={dataSourceLoading}
              scroll={{
                x: false,
                y: 600,
              }}
              pagination={{
                ...paginationJObj,
                current: table === '1' ? currentPageTable1 : currentPageTable2,
                onChange: (page) => {
                  if (table === '1') {
                    setCurrentPageTable1(page);
                  } else {
                    setCurrentPageTable2(page);
                  }
                },
              }}
              bordered
              size="middle"
            />
          </Card>
        </Fragment>
      </PageContainer>
    );
  }
};

export default connect(({ settings, kz_account, brt_children, brt_account, authority }) => ({
  settings,
  kz_account,
  brt_children,
  brt_account,
  authority,
}))(ExportPermit);
