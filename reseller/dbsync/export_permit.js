import { zbrtCustomsInside } from '@/pages/brt-portal/services/zbrt';
import { PageContainer } from '@ant-design/pro-components';
import * as _ from 'lodash';
import { Fragment, useEffect, useState } from 'react';
import { connect, getDvaApp, useIntl } from 'umi';
import PageContainerExtra from '../../brt/components/PageContainerExtra';
import { Button, Card, Col, Table } from 'antd';
import s from '../module_styles/export_permit.modules.css'
import HeaderSearch from '@/pages/brt-portal/components/HeaderSearch';
import gh_styles from '@/pages/brt-portal/components/HeaderSearch/globhead.less';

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
  const [table, setTable] = useState('1')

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
    },
    {
      title: 'Свойство контейнера',
      dataIndex: 'container_property',
      align: 'center',
      width: 120,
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
      width: 100,
    },
  ];

  const dataToday = [
    {
      key: '1',
      container_number: 'TKRU4249803',
      blocked: false,
      container_property: 'Ok',
      wagon: '98149412',
      reestr_number: '42342341412',
      request_date: '27-03-2024 | 16:53',
      departure_plan: '27-03-2024',
      appointment: 'Магадан',
      road: 'RT3',
      actual_departure: '27-03-2024 | 21:00',
      tip: '5',
    },
    {
      key: '2',
      container_number: 'DLRU0106504',
      blocked: false,
      container_property: 'Ok',
      wagon: '98023955',
      reestr_number: '567341412',
      request_date: '27-03-2024 | 16:51',
      departure_plan: '27-03-2024',
      appointment: 'Сыктывкар',
      road: 'RT3',
      actual_departure: '27-03-2024 | 21:00',
      tip: '4',
    },
    {
      key: '3',
      container_number: 'TBJU7438720',
      blocked: false,
      container_property: 'Ok',
      wagon: '98559230',
      reestr_number: '66971412',
      request_date: '27-03-2024 | 13:36',
      departure_plan: '27-03-2024',
      appointment: 'ДОСТЫК (ЭКСП.)',
      road: 'RT3',
      actual_departure: '27-03-2024 | 21:00',
      tip: '4',
    },
  ];

  const dataTomorrow = [
    {
      key: '1',
      container_number: 'TKRU4249803',
      blocked: false,
      container_property: 'Ok',
      wagon: '98149412',
      reestr_number: '42342341412',
      request_date: '28-03-2024 | 16:53',
      departure_plan: '28-03-2024',
      appointment: 'АЛТЫНКОЛЬ (ЭКСП)',
      road: 'RT4',
      tip: '3',
    },
    {
      key: '2',
      container_number: 'DLRU0106504',
      blocked: false,
      container_property: 'Ok',
      wagon: '98023955',
      reestr_number: '567341412',
      request_date: '28-03-2024 | 16:51',
      departure_plan: '28-03-2024',
      appointment: 'АЛТЫНКОЛЬ (ЭКСП)',
      road: 'RT5',
      tip: '3',
    },
    {
      key: '3',
      container_number: 'TBJU7438720',
      blocked: false,
      container_property: 'Ok',
      wagon: '98559230',
      reestr_number: '66971412',
      request_date: '28-03-2024 | 13:36',
      departure_plan: '28-03-2024',
      appointment: 'ДОСТЫК (ЭКСП.)',
      road: 'RT5',
      tip: '2',
    },
  ];

  let columnsTomorrowTable = columnsDepartureTable.filter(el => el.dataIndex !== 'actual_departure')

  const onClickDepartureHandler = () => {
    setButtonDepartureDisabled(!buttonDepartureDisabled)
    setButtonTomorrowDisabled(false)
    setTable('1')
  }

  const onClickTomorrowHandler = () => {
    setButtonTomorrowDisabled(!buttonTomorrowDisabled)
    setButtonDepartureDisabled(false)
    setTable('2')
  }

  if (table === '1') {
    return (
      <PageContainer
        breadcrumb={ false }
        title={ formatMessage({
          id: 'menu.svh.export_permit',
          defaultMessage: 'Export permit',
        }) }
        extra={ <PageContainerExtra/> }
        key="pagewrapperaappp"
      >
        <div>
          <Button
            className={ s.departureButton }
            disabled={ buttonDepartureDisabled }
            onClick={ onClickDepartureHandler }
          >
            Отправление
          </Button>
          <Button
            disabled={ buttonTomorrowDisabled }
            onClick={ onClickTomorrowHandler }
          >
            План на завтра
          </Button>
        </div>
        <Fragment>
          <Card className={ s.table }>
            <Col>
              <HeaderSearch
                onChange={ onSearchChange }
              />
            </Col>
            <Table
              className={ s.table }
              columns={ columnsDepartureTable }
              dataSource={ dataToday }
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
        breadcrumb={ false }
        title={ formatMessage({
          id: 'menu.svh.export_permit',
          defaultMessage: 'Export permit',
        }) }
        extra={ <PageContainerExtra/> }
        key="pagewrapperaappp"
      >
        <div>
          <Button
            className={ s.departureButton }
            disabled={ buttonDepartureDisabled }
            onClick={ onClickDepartureHandler }
          >
            Отправление
          </Button>
          <Button
            disabled={ buttonTomorrowDisabled }
            onClick={ onClickTomorrowHandler }
          >
            План на завтра
          </Button>
        </div>
        <Fragment>
          <Card className={ s.table }>
            <Col>
              <HeaderSearch
                onChange={ onSearchChange }
              />
            </Col>
            <Table
              className={ s.table }
              columns={ columnsTomorrowTable }
              dataSource={ dataTomorrow }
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
