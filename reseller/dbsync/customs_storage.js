import { zbrtCustomsInside } from '@/pages/brt-portal/services/zbrt';
import DetailsDrawer from '@/pages/onnet-portal/core/components/DetailsDrawer';
import HeaderSearch from '@/pages/onnet-portal/core/components/HeaderSearch';
import gh_styles from '@/pages/onnet-portal/core/components/HeaderSearch/globhead.less';
import styles from '@/pages/onnet-portal/core/style.less';
import { cardProps } from '@/pages/onnet-portal/core/utils/props';
import { gregorianToDate } from '@/pages/onnet-portal/core/utils/subroutine';
import { CheckCircleTwoTone, MinusCircleTwoTone } from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-components';
import { Card, Checkbox, Col, Collapse, DatePicker, Row, Space, Table } from 'antd';
import * as _ from 'lodash';
import moment from 'moment';
import { Fragment, useEffect, useState } from 'react';
import Moment from 'react-moment';
import { connect, useIntl } from 'umi';
import table_styles from '../../brt/components/BRTChildrenTable.less';
import PageContainerExtra from '../../brt/components/PageContainerExtra';

const CustomsStorage = (props) => {
  const { kz_account, authority } = props;
  const { formatMessage } = useIntl();

  const paginationJObj = {
    position: 'bottom',
    defaultPageSize: 15,
    showSizeChanger: true,
    pageSizeOptions: ['10', '15', '30', '100', 'all'],
  };

  const [dataSource, setDataSource] = useState([]);
  const [dataSales, setDataSales] = useState([]);
  const [dataSourceLoading, setDataSourceLoading] = useState(true);
  const [isDetailsDrawerVisible, setIsDetailsDrawerVisible] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(false);

  const [rebuilds, setRebuilds] = useState(false);
  const [selectedDate, setSelectedDate] = useState([]);

  useEffect(() => {
    if (kz_account.data?.is_reseller) {
      getFreshRebuilds();
    }
  }, [kz_account, authority]);

  function getFreshRebuilds() {
    setRebuilds(false);
    setDataSourceLoading(true);
    zbrtCustomsInside({
      account_id: kz_account.data.id,
      method: 'GET',
    })
      .then((resp) => {
        console.log('zbrtCustomsInside resp: ', resp);
        setRebuilds(resp.data);
        setDataSales(resp.data);
        setDataSource(resp.data);
        setSelectedDate(resp.data);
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
      setSelectedDate(searchRes);
    } else {
      setSelectedDate(dataSales);
    }
  };

  function roundToInteger(value) {
    return Math.round(value);
  }

  const columns = [
    {
      title: formatMessage({ id: 'reseller_portal.number', defaultMessage: 'Number' }),
      dataIndex: 'name',
      key: 'name',
      align: 'center',
      width: 150,
    },
    {
      title: formatMessage({ id: 'reseller_portal.arrival_date', defaultMessage: 'Arrival date' }),
      dataIndex: 'term_in_date',
      key: 'term_in_date',
      align: 'center',
      width: 170,
      sorter: (a, b) => {
        if (a.term_in_date && b.term_in_date) {
          return a.term_in_date - b.term_in_date;
        }
        if (a.term_in_date) {
          return 1;
        }
        if (b.term_in_date) {
          return -1;
        }
        return 0;
      },
      defaultSortOrder: 'desc',
      render: (text, record) => {
        if (record.term_in_date) {
          const date = gregorianToDate(text);
          const dateWithOffset = moment(date).subtract(3, 'hours').utcOffset(moment().utcOffset());
          return <Moment format="DD-MM-YYYY | HH:mm">{ dateWithOffset }</Moment>;
        }
        return null;
      },
    },
    {
      title: formatMessage({ id: 'reseller_portal.arrival_type', defaultMessage: 'Arrival type' }),
      dataIndex: 'visit_type',
      key: 'visit_type',
      align: 'center',
      width: 100,
      render: (text) => {
        return text === 'R' ? 'Ж/Д' : text;
      },
    },
    {
      title: formatMessage({
        id: 'reseller_portal.number_of_carriage',
        defaultMessage: 'Number of carriage',
      }),
      dataIndex: 'train_waggon',
      key: 'train_waggon',
      align: 'center',
      width: 100,
      sorter: (a, b) => {
        if (a.train_waggon && b.train_waggon) {
          return a.train_waggon - b.train_waggon;
        }
        if (a.train_waggon) {
          return 1;
        }
        if (b.train_waggon) {
          return -1;
        }
        return 0;
      },
    },
    {
      title: formatMessage({
        id: 'reseller_portal.transit_closing_date',
        defaultMessage: 'Transit closing date',
      }),
      dataIndex: 'customs_delivery_date',
      key: 'customs_delivery_date',
      align: 'center',
      width: 170,
      sorter: (a, b) => {
        if (a.customs_delivery_date && b.customs_delivery_date) {
          return a.customs_delivery_date - b.customs_delivery_date;
        }
        if (a.customs_delivery_date) {
          return 1;
        }
        if (b.customs_delivery_date) {
          return -1;
        }
        return 0;
      },

      render: (text, record) => {
        if (record.customs_delivery_date) {
          const date = gregorianToDate(text);
          const dateWithOffset = moment(date).subtract(3, 'hours');
          return <Moment format="DD-MM-YYYY | HH:mm">{ dateWithOffset }</Moment>;
        }
        return null;
      },
    },
    {
      title: formatMessage({
        id: 'reseller_portal.date_of_placement_on_tsw',
        defaultMessage: 'Date of placement on TSW',
      }),
      dataIndex: 'customs_delivery_rcv_date',
      key: 'customs_delivery_rcv_date',
      align: 'center',
      width: 170,
      sorter: (a, b) => {
        if (a.customs_delivery_rcv_date && b.customs_delivery_rcv_date) {
          return a.customs_delivery_rcv_date - b.customs_delivery_rcv_date;
        }
        if (a.customs_delivery_rcv_date) {
          return 1;
        }
        if (b.customs_delivery_rcv_date) {
          return -1;
        }
        return 0;
      },

      render: (text, record) => {
        if (record.customs_delivery_rcv_date) {
          const date = gregorianToDate(text);
          const dateWithOffset = moment(date).subtract(3, 'hours');
          return <Moment format="DD-MM-YYYY | HH:mm">{ dateWithOffset }</Moment>;
        }
        return null;
      },
    },
    {
      title: formatMessage({ id: 'reseller_portal.date_do1', defaultMessage: 'Date DO-1' }),
      dataIndex: 'customs_registry_date',
      key: 'customs_registry_date',
      align: 'center',
      width: 170,
      sorter: (a, b) => {
        if (a.customs_registry_date && b.customs_registry_date) {
          return a.customs_registry_date - b.customs_registry_date;
        }
        if (a.customs_registry_date) {
          return 1;
        }
        if (b.customs_registry_date) {
          return -1;
        }
        return 0;
      },
      render: (text, record) => {
        if (record.customs_registry_date) {
          const date = gregorianToDate(text);
          const dateWithOffset = moment(date).subtract(3, 'hours');
          return <Moment format="DD-MM-YYYY | HH:mm">{ dateWithOffset }</Moment>;
        }
        return null;
      },
    },
    {
      title: formatMessage({
        id: 'reseller_portal.total_weight_zdn',
        defaultMessage: 'Total weight to the railway tax',
      }),
      dataIndex: 'cnt_tare_weight_doc1',
      key: 'cnt_tare_weight_doc1',
      align: 'center',
      width: 150,
      sorter: (a, b) => {
        if (a.cnt_tare_weight_doc1 && b.cnt_tare_weight_doc1) {
          return a.cnt_tare_weight_doc1 - b.cnt_tare_weight_doc1;
        }
        if (a.cnt_tare_weight_doc1) {
          return 1;
        }
        if (b.cnt_tare_weight_doc1) {
          return -1;
        }
        return 0;
      },
      render: (text, record) => {
        if (record.cnt_tare_weight_doc1 !== undefined) {
          const roundedValue = roundToInteger(text);
          return <span>{ roundedValue }</span>;
        }
        return null;
      },
    },
    {
      title: formatMessage({
        id: 'reseller_portal.total_weight_do1',
        defaultMessage: 'Total weight according to DO-1',
      }),
      dataIndex: 'cnt_tare_weight_doc2',
      key: 'cnt_tare_weight_doc2',
      align: 'center',
      width: 150,
      sorter: (a, b) => {
        if (a.cnt_tare_weight_doc2 && b.cnt_tare_weight_doc2) {
          return a.cnt_tare_weight_doc2 - b.cnt_tare_weight_doc2;
        }
        if (a.cnt_tare_weight_doc2) {
          return 1;
        }
        if (b.cnt_tare_weight_doc2) {
          return -1;
        }
        return 0;
      },
      render: (text, record) => {
        if (record.cnt_tare_weight_doc2 !== undefined) {
          const roundedValue = roundToInteger(text);
          return <span>{ roundedValue }</span>;
        }
        return null;
      },
    },
    // {
    //   title: formatMessage({
    //     id: 'reseller_portal.departure_allowed',
    //     defaultMessage: 'Departure allowed',
    //   }),
    //   dataIndex: 'doc_date',
    //   key: 'doc_date',
    //   align: 'center',
    //   width: 170,
    //   sorter: (a, b) => {
    //     if (a.doc_date && b.doc_date) {
    //       return a.doc_date - b.doc_date;
    //     }
    //     if (a.doc_date) {
    //       return 1;
    //     }
    //     if (b.doc_date) {
    //       return -1;
    //     }
    //     return 0;
    //   },
    //
    //   render: (text, record) => {
    //     if (record.doc_date) {
    //       const date = gregorianToDate(text);
    //       const dateWithOffset = moment(date).subtract(3, 'hours');
    //       return <Moment format="DD-MM-YYYY | HH:mm">{ dateWithOffset }</Moment>;
    //     }
    //     return null;
    //   },
    // },
    {
      title: formatMessage({
        id: 'reseller_portal.date_from_tsw',
        defaultMessage: 'Date of removal of the container from TSW',
      }),
      dataIndex: 'export_date',
      key: 'export_date',
      align: 'center',
      width: 170,
      sorter: (a, b) => {
        if (a.export_date && b.export_date) {
          return a.export_date - b.export_date;
        }
        if (a.export_date) {
          return 1;
        }
        if (b.export_date) {
          return -1;
        }
        return 0;
      },

      render: (text, record) => {
        if (record.export_date) {
          const date = gregorianToDate(text);
          const dateWithOffset = moment(date).subtract(3, 'hours');
          return <Moment format="DD-MM-YYYY | HH:mm">{ dateWithOffset }</Moment>;
        }
        return null;
      },
    },
    {
      title: formatMessage({ id: 'reseller_portal.train', defaultMessage: 'Train' }),
      dataIndex: 'train_number',
      key: 'train_number',
      align: 'center',
      width: 150,
    },
    {
      title: formatMessage({
        id: 'reseller_portal.departure_station',
        defaultMessage: 'Departure station',
      }),
      dataIndex: 'departure_point_name',
      key: 'departure_point_name',
      align: 'center',
      width: 200,
    },
    {
      title: formatMessage({ id: 'reseller_portal.forwarder', defaultMessage: 'Forwarder' }),
      dataIndex: 'forwarder',
      key: 'forwarder',
      align: 'center',
      width: 200,
    },
    {
      title: formatMessage({
        id: 'reseller_portal.transit_closed',
        defaultMessage: 'Transit closed',
      }),
      dataIndex: 'customs_delivery_flag',
      key: 'customs_delivery_flag',
      align: 'center',
      width: 150,
      render: (value) =>
        value === 't' ? (
          <Space>
            <CheckCircleTwoTone twoToneColor="#52c41a"/>
          </Space>
        ) : (
          <MinusCircleTwoTone twoToneColor="red"/>
        ),
    },
    {
      title: formatMessage({
        id: 'reseller_portal.phyto_vet_documents',
        defaultMessage: 'Phytosanitary-veterinary documents',
      }),
      dataIndex: 'fit_vet',
      key: 'fit_vet',
      align: 'center',
      width: 100,
      render: (value) =>
        value === 't' ? (
          <Space>
            <CheckCircleTwoTone twoToneColor="#52c41a"/>
          </Space>
        ) : (
          <MinusCircleTwoTone twoToneColor="red"/>
        ),
    },
    {
      title: formatMessage({ id: 'reseller_portal.customs_tare', defaultMessage: 'Customs tare' }),
      dataIndex: 'customs_tare',
      key: 'customs_tare',
      align: 'center',
      width: 100,
      render: (value) =>
        value === 't' ? (
          <Space>
            <CheckCircleTwoTone twoToneColor="#52c41a"/>
          </Space>
        ) : (
          <MinusCircleTwoTone twoToneColor="red"/>
        ),
    },
    {
      title: formatMessage({ id: 'reseller_portal.ptd', defaultMessage: 'PTD' }),
      dataIndex: 'has_pre_customs_perm',
      key: 'has_pre_customs_perm',
      align: 'center',
      width: 150,
      render: (value) =>
        value === 't' ? (
          <Space>
            <CheckCircleTwoTone twoToneColor="#52c41a"/>
          </Space>
        ) : (
          <MinusCircleTwoTone twoToneColor="red"/>
        ),
    },
    {
      title: formatMessage({
        id: 'reseller_portal.dt_submission_date',
        defaultMessage: 'DT submission date',
      }),
      dataIndex: 'registration_dt_date',
      key: 'registration_dt_date',
      align: 'center',
      width: 170,
      sorter: (a, b) => {
        if (a.registration_dt_date && b.registration_dt_date) {
          return a.registration_dt_date - b.registration_dt_date;
        }
        if (a.registration_dt_date) {
          return 1;
        }
        if (b.registration_dt_date) {
          return -1;
        }
        return 0;
      },

      render: (text, record) => {
        if (record.registration_dt_date) {
          const date = gregorianToDate(text);
          const dateWithOffset = moment(date).subtract(3, 'hours');
          return <Moment format="DD-MM-YYYY | HH:mm">{ dateWithOffset }</Moment>;
        }
        return null;
      },
    },
    {
      title: formatMessage({
        id: 'reseller_portal.application_for_inspection',
        defaultMessage: 'Application for inspection',
      }),
      dataIndex: 'is_inspection_req',
      key: 'is_inspection_req',
      align: 'center',
      width: 150,
      render: (value) =>
        value === 't' ? (
          <Space>
            <CheckCircleTwoTone twoToneColor="#52c41a"/>
          </Space>
        ) : (
          <MinusCircleTwoTone twoToneColor="red"/>
        ),
    },
    {
      title: formatMessage({ id: 'reseller_portal.dt_number', defaultMessage: 'DT number' }),
      dataIndex: 'cnt_dt_number',
      key: 'cnt_dt_number',
      align: 'center',
      width: 150,
    },
  ];

  const [visibleColumns, setVisibleColumns] = useState(columns.map((column) => column.title));

  const handleChange = (checkedValues) => {
    setVisibleColumns(checkedValues);
  };

  const allColumns = columns.filter((column) => visibleColumns.includes(column.title));

  const onDetailsDrawerClose = () => {
    setIsDetailsDrawerVisible(false);
  };

  const filteredData = selectedDate.filter((record) => !record.doc_date)
  const totalContainers = filteredData.length > 2400 ? 2400 : filteredData.length;


  return (
    <PageContainer
      breadcrumb={ false }
      title={ formatMessage({
        id: 'menu.dbsync.customs_storage',
        defaultMessage: 'Customs storage',
      }) }
      extra={ <PageContainerExtra/> }
      key="pagewrapperaappp"
    >
      <Fragment>
        <Card hoverable className={ styles.card } { ...cardProps }>
          <Card.Meta
            title={
              <Row justify="space-between" align="baseline">
                <Col>
                  <HeaderSearch
                    className={ `${ gh_styles.action } ${ gh_styles.search }` }
                    style={{ marginLeft: '1em', display: 'inline-flex' }}
                    onSearch={ (value) => {
                      console.log('input', value);
                    } }
                    onChange={ onSearchChange }
                  />
                </Col>
                <Col>
                  <Collapse bordered={ false }>
                    <Collapse.Panel
                      style={{ margin: '-0.5em', width: '20em', position: 'relative' }}
                      header={
                        <div style={{ textAlign: 'center' }}>
                          { formatMessage({
                            id: 'reseller_portal.select_column',
                            defaultMessage: 'Select column',
                          }) }
                        </div>
                      }
                      key="1"
                    >
                      <Checkbox.Group
                        style={ { width: '7%' } }
                        value={ visibleColumns }
                        onChange={ handleChange }
                      >
                        { columns.map((column) => (
                          <Checkbox key={ column.key } value={ column.title }>
                            { column.title }
                          </Checkbox>
                        )) }
                      </Checkbox.Group>
                    </Collapse.Panel>
                  </Collapse>
                </Col>
              </Row>
            }
            description={
              <Table
                rowKey="id"
                columns={ allColumns }
                dataSource={ filteredData }
                scroll={{
                  x: 'max-content',
                }}
                bordered
                pagination={ paginationJObj }
                loading={ dataSourceLoading }
                size="small"
                style={{ backgroundColor: 'white' }}
                rowClassName={ (record) =>
                  record.roles && !record.roles?.includes('consumer_services_provided')
                    ? table_styles.no_csprole
                    : null
                }
              />
            }
          />
        </Card>
        <DetailsDrawer
          isDetailsDrawerVisible={ isDetailsDrawerVisible }
          onDetailsDrawerClose={ onDetailsDrawerClose }
          details={ selectedRecord }
        />
      </Fragment>
      <b>Общее кол-во контейнеров на СВХ:</b> { totalContainers }
    </PageContainer>
  );
};

export default connect(({ settings, kz_account, brt_children, brt_account, authority }) => ({
  settings,
  kz_account,
  brt_children,
  brt_account,
  authority,
}))(CustomsStorage);
