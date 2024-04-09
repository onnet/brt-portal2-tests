import HeaderSearch from '@/pages/brt-portal/components/HeaderSearch';
import { zbrtCustomsInside, zbrtCustomsDeparturePlan } from '@/pages/brt-portal/services/zbrt';
import { CheckCircleTwoTone, MinusCircleTwoTone, PlusCircleTwoTone } from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-components';
import { Button, Card, Col, Space, Table } from 'antd';
import * as _ from 'lodash';
import { Fragment, useEffect, useState } from 'react';
import { connect, getDvaApp, useIntl } from 'umi';
import PageContainerExtra from '../../brt/components/PageContainerExtra';
import s from '../module_styles/export_permit.modules.css';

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
  const [dataSales, setDataSales] = useState([]);
  const [dataSourceLoading, setDataSourceLoading] = useState(true);
  const [buttonDepartureDisabled, setButtonDepartureDisabled] = useState(true);
  const [buttonTomorrowDisabled, setButtonTomorrowDisabled] = useState(false);
  const [table, setTable] = useState('1');

  useEffect(() => {
    if (kz_account.data?.is_reseller) {
      getFreshRebuilds();
    }
  }, [kz_account, authority]);

  function getFreshRebuilds() {
    setDataSourceLoading(true);
    zbrtCustomsInside({
      account_id: kz_account.data.id,
      method: 'GET',
    })
      .then((resp) => {
        console.log('zbrtExportInside resp: ', resp.data);
        setDataSales(resp.data);
        setDataSource(resp.data);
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

  const columnsDepartureTable = [
    {
      title: 'Номер контейнера',
      dataIndex: 'container_number',
      align: 'center',
      width: 180,
    },
    {
      title: 'Заблокирован',
      dataIndex: 'blocked',
      align: 'center',
      width: 130,
      render: (value) =>
        value === false ? (
          <Space className={s.icon}>
            <CheckCircleTwoTone twoToneColor="#52c41a" />
          </Space>
        ) : (
          <Space className={s.icon}>
            <MinusCircleTwoTone twoToneColor="red" />
          </Space>
        ),

      sorter: (a, b) => {
        if (a.blocked && b.blocked) {
          return a.blocked.localeCompare(b.blocked);
        } else if (a.blocked) {
          return 1;
        } else if (b.blocked) {
          return -1;
        }
        return 0;
      },
    },
    {
      title: 'Корректировка',
      dataIndex: 'correction',
      align: 'center',
      width: 120,
      render: (value) => {
        if (value === '1') {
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

        if (value === '2') {
          return (
            <Space className={s.icon}>
              <MinusCircleTwoTone twoToneColor="#FF8C00" size="large" />
            </Space>
          );
        }
      },

      sorter: (a, b) => {
        if (a.correction && b.correction) {
          return a.correction.localeCompare(b.correction);
        } else if (a.correction) {
          return 1;
        } else if (b.correction) {
          return -1;
        }
        return 0;
      },
    },
    {
      title: 'Вагон',
      dataIndex: 'wagon',
      align: 'center',
      width: 100,
    },
    {
      title: 'Номер реестра',
      dataIndex: 'reestr_number',
      align: 'center',
      width: 150,
    },
    {
      title: 'Дата запроса',
      dataIndex: 'request_date',
      align: 'center',
      width: 250,
    },
    {
      title: 'План отправления',
      dataIndex: 'departure_plan',
      align: 'center',
      width: 100,
    },
    {
      title: 'Назначение',
      dataIndex: 'appointment',
      align: 'center',
      width: 150,
    },
    {
      title: 'Путь',
      dataIndex: 'road',
      align: 'center',
      width: 100,
    },
    {
      title: 'Фактическое отправление',
      dataIndex: 'actual_departure',
      align: 'center',
      width: 200,
    },
    {
      title: 'СВВ',
      dataIndex: 'tip',
      align: 'center',
      width: 150,
      render: (text, record) => {
        // Проверяем, если tip равен 28-03-2024, применяем красный фон
        if (text === '28-03-2024') {
          return <div style={{ backgroundColor: 'red' }}>{text}</div>;
        }
        return text;
      },
    },
  ];

  const dataToday = [
    {
      key: '1',
      container_number: 'TKRU4347420',
      blocked: false,
      correction: '1',
      wagon: '95180097',
      reestr_number: '577',
      request_date: '25-03-2024 | 11:53',
      departure_plan: '27-03-2024',
      appointment: 'АЛТЫНКОЛЬ (ЭКСП)',
      road: 'RT3',
      actual_departure: '27-03-2024 | 21:00',
      tip: '26-06-2024',
    },
    {
      key: '2',
      container_number: 'TKRU4347420',
      blocked: false,
      correction: '3',
      wagon: '98023955',
      reestr_number: '577',
      request_date: '25-03-2024 | 11:51',
      departure_plan: '27-03-2024',
      appointment: 'АЛТЫНКОЛЬ (ЭКСП)',
      road: 'RT3',
      actual_departure: '',
      tip: '28-03-2024',
    },
    {
      key: '3',
      container_number: 'TBJU7438720',
      blocked: false,
      correction: '3',
      wagon: '98559230',
      reestr_number: '577',
      request_date: '25-03-2024 | 13:36',
      departure_plan: '27-03-2024',
      appointment: 'ДОСТЫК (ЭКСП.)',
      road: 'RT3',
      actual_departure: '27-03-2024 | 21:00',
      tip: '26-07-2024',
    },
    {
      key: '4',
      container_number: 'RZZU0034840',
      blocked: true,
      correction: 'danger',
      wagon: '98325855',
      reestr_number: '577',
      request_date: '25-03-2024 | 13:30',
      departure_plan: '27-03-2024',
      appointment: 'ДОСТЫК (ЭКСП.)',
      road: 'RT3',
      actual_departure: '',
      tip: '26-07-2024',
    },
    {
      key: '5',
      container_number: 'FESU5238588',
      blocked: false,
      correction: '3',
      wagon: '98520174',
      reestr_number: '577',
      request_date: '25-03-2024 | 13:36',
      departure_plan: '27-03-2024',
      appointment: 'АЛТЫНКОЛЬ (ЭКСП)',
      road: 'RT3',
      actual_departure: '27-03-2024 | 20:15',
      tip: '26-06-2024',
    },
    {
      key: '6',
      container_number: 'FESU5247445',
      blocked: false,
      correction: '3',
      wagon: '97890297',
      reestr_number: '577',
      request_date: '25-03-2024 | 13:36',
      departure_plan: '27-03-2024',
      appointment: 'АЛТЫНКОЛЬ (ЭКСП)',
      road: 'RT3',
      actual_departure: '27-03-2024 | 20:20',
      tip: '26-07-2024',
    },
    {
      key: '7',
      container_number: 'FESU5305069',
      blocked: false,
      correction: '2',
      wagon: '97887897',
      reestr_number: '577',
      request_date: '25-03-2024 | 13:36',
      departure_plan: '27-03-2024',
      appointment: 'НАУШКИ',
      road: 'RT3',
      actual_departure: '',
      tip: '26-06-2024',
    },
    {
      key: '8',
      container_number: 'FESU5252781',
      blocked: false,
      correction: '3',
      wagon: '97889893',
      reestr_number: '577',
      request_date: '25-03-2024 | 13:36',
      departure_plan: '27-03-2024',
      appointment: 'НАУШКИ',
      road: 'RT3',
      actual_departure: '27-03-2024 | 20:40',
      tip: '20-08-2024',
    },
  ];

  const dataTomorrow = [
    {
      key: '1',
      container_number: 'TKRU4249803',
      blocked: false,
      correction: '3',
      wagon: '98149412',
      reestr_number: '578',
      request_date: '26-03-2024 | 16:53',
      departure_plan: '28-03-2024',
      appointment: 'НАУШКИ',
      road: 'RT4',
      tip: '01-09-2024',
    },
    {
      key: '2',
      container_number: 'DLRU0106504',
      blocked: false,
      correction: '3',
      wagon: '98023955',
      reestr_number: '578',
      request_date: '26-03-2024 | 16:51',
      departure_plan: '28-03-2024',
      appointment: 'НАУШКИ',
      road: 'RT4',
      tip: '29-05-2024',
    },
    {
      key: '3',
      container_number: 'TBJU7438720',
      blocked: false,
      correction: '3',
      wagon: '98559230',
      reestr_number: '578',
      request_date: '26-03-2024 | 13:36',
      departure_plan: '28-03-2024',
      appointment: 'ДОСТЫК (ЭКСП.)',
      road: 'RT5',
      tip: '20-05-2024',
    },
    {
      key: '4',
      container_number: 'RZZU0034840',
      blocked: false,
      correction: '3',
      wagon: '98325855',
      reestr_number: '578',
      request_date: '26-03-2024 | 13:30',
      departure_plan: '28-03-2024',
      appointment: 'ДОСТЫК (ЭКСП.)',
      road: 'RT3',
      tip: '08-07-2024',
    },
    {
      key: '5',
      container_number: 'FESU5238588',
      blocked: false,
      correction: '3',
      wagon: '98520174',
      reestr_number: '578',
      request_date: '26-03-2024 | 13:36',
      departure_plan: '28-03-2024',
      appointment: 'АЛТЫНКОЛЬ (ЭКСП)',
      road: 'RT3',
      tip: '18-07-2024',
    },
    {
      key: '6',
      container_number: 'FESU5247445',
      blocked: false,
      correction: '3',
      wagon: '97890297',
      reestr_number: '578',
      request_date: '26-03-2024 | 13:36',
      departure_plan: '28-03-2024',
      appointment: 'АЛТЫНКОЛЬ (ЭКСП)',
      road: 'RT3',
      tip: '26-07-2024',
    },
    {
      key: '7',
      container_number: 'FESU5305069',
      blocked: false,
      correction: '3',
      wagon: '97887897',
      reestr_number: '578',
      request_date: '26-03-2024 | 13:36',
      departure_plan: '28-03-2024',
      appointment: 'ДОСТЫК (ЭКСП.)',
      road: 'RT3',
      tip: '26-06-2024',
    },
    {
      key: '8',
      container_number: 'FESU5252781',
      blocked: false,
      correction: '3',
      wagon: '97889893',
      reestr_number: '578',
      request_date: '26-03-2024 | 13:36',
      departure_plan: '28-03-2024',
      appointment: 'ДОСТЫК (ЭКСП.)',
      road: 'RT3',
      tip: '20-08-2024',
    },
  ];

  let columnsTomorrowTable = columnsDepartureTable.filter(
    (el) => el.dataIndex !== 'actual_departure',
  );

  const onClickDepartureHandler = () => {
    setButtonDepartureDisabled(!buttonDepartureDisabled);
    setButtonTomorrowDisabled(false);
    setTable('1');
  };

  const onClickTomorrowHandler = () => {
    setButtonTomorrowDisabled(!buttonTomorrowDisabled);
    setButtonDepartureDisabled(false);
    setTable('2');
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
              className={s.table}
              columns={columnsDepartureTable}
              dataSource={dataToday}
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
              className={s.table}
              columns={columnsTomorrowTable}
              dataSource={dataTomorrow}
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
