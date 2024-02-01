import { zbrtCustomsInside } from '@/pages/brt-portal/services/zbrt';
import DetailsDrawer from '@/pages/onnet-portal/core/components/DetailsDrawer';
import HeaderSearch from '@/pages/onnet-portal/core/components/HeaderSearch';
import gh_styles from '@/pages/onnet-portal/core/components/HeaderSearch/globhead.less';
import styles from '@/pages/onnet-portal/core/style.less';
import { cardProps } from '@/pages/onnet-portal/core/utils/props';
import { gregorianToDate } from '@/pages/onnet-portal/core/utils/subroutine';
import { CarryOutFilled, CheckCircleTwoTone, MinusCircleTwoTone } from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-components';
import { Button, Card, Checkbox, Col, Modal, Row, Space, Table } from 'antd';
import * as _ from 'lodash';
import moment from 'moment';
import { Fragment, useEffect, useRef, useState } from 'react';
import Moment from 'react-moment';
import { connect, getDvaApp, useIntl } from 'umi';
import schemaSVX from '../../assets/warehouse_layout.jpg';
import table_styles from '../../brt/components/BRTChildrenTable.less';
import ContainerImage from '../../brt/components/ContainerImage';
import PageContainerExtra from '../../brt/components/PageContainerExtra';
import s from '../module_styles/customs_storage.module.css';

const CustomsStorage = (props) => {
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
  const [isDetailsDrawerVisible, setIsDetailsDrawerVisible] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(false);
  const [isSchemaModalOpen, setIsSchemaModalOpen] = useState(false);
  const [isSelectColumnModalOpen, setIsSelectColumnModalOpen] = useState(false);
  const [isImageVisible, setIsImageVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState(false);

  const modalRef = useRef(null);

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
        console.log('zbrtCustomsInside resp: ', resp.data);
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

  const uniqDataSource = Array.from(new Set(dataSource.map((obj) => obj.id))).map((id) => {
    return dataSource.find((obj) => obj.id === id);
  });

  const redux_state = getDvaApp()._store.getState();

  const onImageOpen = (record) => {
    console.log('onImageOpen record: ', record);
    console.log('onImageOpen record?.img_ref: ', record?.img_ref);
    console.log(
      'onImageOpen encodeURIComponent(record?.img_ref): ',
      encodeURIComponent(record?.img_ref),
    );
    setSelectedImage(encodeURIComponent(record?.img_ref));
    setIsImageVisible(true);
  };

  const onImageClose = () => {
    setIsImageVisible(false);
    setSelectedImage(false);
  };

  const columns = [
    {
      title: formatMessage({ id: 'reseller_portal.number', defaultMessage: 'Number' }),
      dataIndex: 'name', // Номер
      key: 'name',
      align: 'center',
      width: 150,
      sorter: (a, b) => {
        if (a.name && b.name) {
          return a.name.localeCompare(b.name);
        } else if (a.name) {
          return 1;
        } else if (b.name) {
          return -1;
        }
        return 0;
      },
      render: (text, record) => (
        <div style={ { color: redux_state.settings.primaryColor, cursor: 'pointer' } }>
          { record.name }
        </div>
      ),
      onCell: (record) => {
        console.log("RECORDDDD: ", record)
        return {
          onClick: () => {
            onImageOpen(record);
          },
        };
      },
    },
    {
      title: formatMessage({ id: 'reseller_portal.arrival_date', defaultMessage: 'Arrival date' }),
      dataIndex: 'term_in_date', // Дата прибытия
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
      title: formatMessage({
        id: 'reseller_portal.number_of_carriage',
        defaultMessage: 'Number of carriage',
      }),
      dataIndex: 'train_waggon', // Номер вагона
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
      title: formatMessage({ id: 'reseller_portal.loc_name', defaultMessage: 'Box cell number' }),
      dataIndex: 'loc_name', // Номер ячейки
      key: 'loc_name',
      align: 'center',
      width: 150,
      sorter: (a, b) => {
        if (a.loc_name && b.loc_name) {
          return a.loc_name.localeCompare(b.loc_name);
        } else if (a.loc_name) {
          return 1;
        } else if (b.loc_name) {
          return -1;
        }
        return 0;
      },
      render: (text, record) => {
        const isNotReleased = not_released.some(
          (nrRecord) => nrRecord.loc_name === record.loc_name,
        );

        const isTransitNotClosed = transit_is_not_closed.some(
          (tRecord) => tRecord.loc_name === record.loc_name,
        );

        const isTotalContainer = filteredData.some(
          (tcRecord) => tcRecord.loc_name === record.loc_name,
        );

        const hasCustomsDeliveryRcvDate = record.customs_delivery_rcv_date; // Проверка на наличие
                                                                            // customs_delivery_rcv_date
        const notReleaseDate = !record.release_date;

        let backgroundColor = 'inherit';

        if (isNotReleased && hasCustomsDeliveryRcvDate && notReleaseDate) {
          backgroundColor = 'lawngreen'; // Зеленый цвет для not_released с customs_delivery_rcv_date
        } else if (isTransitNotClosed || isTotalContainer) {
          backgroundColor = '#cfcb00'; // Желтый цвет для transit_is_not_closed и totalContainers с
                                       // customs_delivery_rcv_date
        }

        return <div style={ { backgroundColor } }>{ text }</div>;
      },
    },
    {
      title: formatMessage({
        id: 'reseller_portal.transit_closing_date',
        defaultMessage: 'Transit closing date',
      }),
      dataIndex: 'customs_delivery_date', // Дата закрытия транзита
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
      dataIndex: 'customs_delivery_rcv_date', // дата помещения на СВХ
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
      title: formatMessage({
        id: 'reseller_portal.release_date',
        defaultMessage: 'Date of issue',
      }),
      dataIndex: 'release_date', // Дата выпуска
      key: 'release_date',
      align: 'center',
      width: 170,
      sorter: (a, b) => {
        if (a.release_date && b.release_date) {
          return a.release_date - b.release_date;
        }
        if (a.release_date) {
          return 1;
        }
        if (b.release_date) {
          return -1;
        }
        return 0;
      },

      render: (text, record) => {
        if (record.release_date) {
          const date = gregorianToDate(text);
          const dateWithOffset = moment(date).subtract(3, 'hours');
          return <Moment format="DD-MM-YYYY | HH:mm">{ dateWithOffset }</Moment>;
        }
        return null;
      },
    },
    {
      title: formatMessage({ id: 'reseller_portal.train_name', defaultMessage: 'Train feed' }),
      dataIndex: 'train_name', // Подача
      key: 'train_name',
      align: 'center',
      width: 200,
      sorter: (a, b) => {
        if (a.train_name && b.train_name) {
          return a.train_name.localeCompare(b.train_name);
        } else if (a.train_name) {
          return 1;
        } else if (b.train_name) {
          return -1;
        }
        return 0;
      },
    },
    {
      title: formatMessage({
        id: 'reseller_portal.departure_station',
        defaultMessage: 'Departure station',
      }),
      dataIndex: 'departure_point_name', // Станция отправления
      key: 'departure_point_name',
      align: 'center',
      width: 200,
      sorter: (a, b) => {
        if (a.departure_point_name && b.departure_point_name) {
          return a.departure_point_name.localeCompare(b.departure_point_name);
        } else if (a.departure_point_name) {
          return 1;
        } else if (b.departure_point_name) {
          return -1;
        }
        return 0;
      },
    },
    {
      title: formatMessage({ id: 'reseller_portal.forwarder', defaultMessage: 'Forwarder' }),
      dataIndex: 'forwarder', // Экспедитор
      key: 'forwarder',
      align: 'center',
      width: 200,
      sorter: (a, b) => {
        if (a.forwarder && b.forwarder) {
          return a.forwarder.localeCompare(b.forwarder);
        } else if (a.forwarder) {
          return 1;
        } else if (b.forwarder) {
          return -1;
        }
        return 0;
      },
    },
    {
      title: formatMessage({
        id: 'reseller_portal.dt_submission_date',
        defaultMessage: 'DT submission date',
      }),
      dataIndex: 'registration_dt_date', // Дата подачи ДТ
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
      title: formatMessage({ id: 'reseller_portal.dt_number', defaultMessage: 'DT number' }),
      dataIndex: 'cnt_dt_number', // Номер ДТ
      key: 'cnt_dt_number',
      align: 'center',
      width: 150,
      sorter: (a, b) => {
        if (a.cnt_dt_number && b.cnt_dt_number) {
          return a.cnt_dt_number.localeCompare(b.cnt_dt_number);
        } else if (a.cnt_dt_number) {
          return 1;
        } else if (b.cnt_dt_number) {
          return -1;
        }
        return 0;
      },
    },
    {
      title: formatMessage({
        id: 'reseller_portal.phyto_vet_documents',
        defaultMessage: 'Phytosanitary-veterinary documents',
      }),
      dataIndex: 'fit_vet', // Фит-Вет документы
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
      dataIndex: 'customs_tare', // Таможенная тара
      key: 'customs_tare',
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
      title: formatMessage({ id: 'reseller_portal.ptd', defaultMessage: 'PTD' }),
      dataIndex: 'has_pre_customs_perm', // ПТД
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
        id: 'reseller_portal.application_for_inspection',
        defaultMessage: 'Application for inspection',
      }),
      dataIndex: 'is_inspection_req', // Заявка на досмотр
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
  ];

  const [visibleColumns, setVisibleColumns] = useState(
    columns
      .filter(
        (column) =>
          column.title !==
          formatMessage({
            id: 'reseller_portal.transit_closing_date',
            defaultMessage: 'Transit closing date',
          }) &&
          column.title !==
          formatMessage({
            id: 'reseller_portal.release_date',
            defaultMessage: 'Date of issue',
          }),
      )
      .map((column) => column.title),
  );

  const handleChange = (checkedValues) => {
    setVisibleColumns(checkedValues);
  };

  const allColumns = columns.filter((column) => visibleColumns.includes(column.title));

  const onDetailsDrawerClose = () => {
    setIsDetailsDrawerVisible(false);
  };

  const showSchemaModal = () => {
    setIsSchemaModalOpen(true);
  };

  const showSelectColumnModal = () => {
    setIsSelectColumnModalOpen(true);
  };

  const handleSchemaOk = () => {
    setIsSchemaModalOpen(false);
  };

  const handleSelectColumnOk = () => {
    setIsSelectColumnModalOpen(false);
  };

  const handleSchemaCancel = () => {
    setIsSchemaModalOpen(false);
  };

  const handleSelectColumnCancel = () => {
    setIsSelectColumnModalOpen(false);
  };

  const handleWheel = (e) => {
    if (modalRef.current) {
      modalRef.current['scrollLeft'] += e.deltaY;
    }
  };

  const filteredData = uniqDataSource.filter((record) => record.term_in_date);
  const released_but_not_exported = filteredData.filter((record) => record.doc_date);
  const transit_is_not_closed = filteredData.filter((record) => !record.customs_delivery_date);
  const storage_capacity = 2300;
  const not_released = filteredData
    .filter((record) => record.customs_delivery_rcv_date)
    .filter((record) => !record.release_date);

  const free_temporary_storage_cells = storage_capacity - not_released.length;

  const totalContainers = filteredData.length > 2300 ? 2300 : filteredData.length;

  return (
    <PageContainer
      breadcrumb={ false }
      title={ formatMessage({
        id: 'menu.svh.customs_storage',
        defaultMessage: 'Customs storage',
      }) }
      extra={ <PageContainerExtra/> }
      key="pagewrapperaappp"
    >
      <div>
        <p className={ s.brtStatisticsInformation }>
          <div className={ s.brtStatisticsInformation }>
            <Row gutter={ 16 }>
              <Col span={ 3 }>
                <Card className={ s.brtCard }
                      title={
                        <div className={ s.brtCardTitle }>
                          { formatMessage({
                            id: 'reseller_portal.temporary_svh',
                            defaultMessage: 'Temporary SVH',
                          }) }
                        </div>
                      }
                      bordered={ false }>
                  <div className={ s.brtContainerInformation }>
                    { dataSource.length > 0 ? storage_capacity : 0 }
                  </div>
                </Card>
              </Col>
              <Col span={ 4 }>
                <Card className={ s.brtCard }
                      title={
                        <div className={ s.brtCardTitle }>
                          { formatMessage({
                            id: 'reseller_portal.free_temporary',
                            defaultMessage: 'Free temporary storage cells',
                          }) }
                        </div>
                      }
                      bordered={ false }>
                  <div className={ s.brtContainerInformation }>
                    { dataSource.length > 0 ? free_temporary_storage_cells : 0 }
                  </div>
                </Card>
              </Col>
              <Col span={ 6 }>
                <Card className={ s.brtCard }
                      title={
                        <div className={ s.brtCardTitle }>
                          { formatMessage({
                            id: 'reseller_portal.currently_in_temporary_storage',
                            defaultMessage: 'Currently in temporary storage',
                          }) }
                        </div>
                      }
                      bordered={ false }>
                  <div className={ s.brtContainerInformation }>
                    { not_released.length }
                  </div>
                </Card>
              </Col>
              <Col span={ 6 }>
                <Card className={ s.brtCard }
                      title={
                        <div className={ s.brtCardTitle }>
                          { formatMessage({
                            id: 'reseller_portal.total_containers_number',
                            defaultMessage: 'Total number of containers in CCT',
                          }) }
                        </div>
                      }
                      bordered={ false }>
                  <div className={ s.brtContainerInformation }>
                    { dataSource.length > 0 ? totalContainers : 0 }
                  </div>
                </Card>
              </Col>
              <Col span={ 5 }>
                <Card className={ s.brtCard }
                      title={
                        <div className={ s.brtCardTitle }>
                          { formatMessage({
                            id: 'reseller_portal.released_but_not_exported',
                            defaultMessage: 'Released but not exported',
                          }) }
                        </div>
                      }
                      bordered={ false }>
                  <div className={ s.brtContainerInformation }>
                    { released_but_not_exported.length }
                  </div>
                </Card>
              </Col>
            </Row>
          </div>
        </p>
      </div>
      <Fragment>
        <Card hoverable className={ styles.card } { ...cardProps }>
          <Card.Meta
            title={
              <Row justify="space-between" align="baseline">
                <Col>
                  <HeaderSearch
                    className={ `${ gh_styles.action } ${ gh_styles.search } ${ s.brtHeaderSearch }` }
                    onSearch={ (value) => {
                      console.log('input', value);
                    } }
                    onChange={ onSearchChange }
                  />
                </Col>
                <div className={ s.brtDivCarryOutFilled }>
                  <CarryOutFilled className={ s.brtCarryOutFilledOne }/>
                  <span className={ s.brtCarryOutFilledSpan }>
                    { formatMessage({
                      id: 'reseller_portal.adjacent_territory',
                      defaultMessage: 'Adjacent territory',
                    }) }
                  </span>
                </div>
                <div className={ s.brtDivCarryOutFilled }>
                  <CarryOutFilled className={ s.brtCarryOutFilledTwo }/>
                  <span className={ s.brtCarryOutFilledSpan }>
                    { formatMessage({
                      id: 'reseller_portal.in_temporary_storage',
                      defaultMessage: 'In temporary storage',
                    }) }
                  </span>
                </div>
                <Col>
                  <Button
                    className={ s.brtWarehouseLayoutButton }
                    type="primary"
                    onClick={ showSchemaModal }>
                    { formatMessage({
                      id: 'reseller_portal.warehouse_layout',
                      defaultMessage: 'Warehouse layout',
                    }) }
                  </Button>
                  <Modal
                    title={ formatMessage({
                      id: 'reseller_portal.warehouse_layout',
                      defaultMessage: 'Warehouse layout',
                    }) }
                    open={ isSchemaModalOpen }
                    onOk={ handleSchemaOk }
                    onCancel={ handleSchemaCancel }
                    width={ 1500 }
                  >
                    <div
                      ref={ modalRef }
                      className={ s.brtWarehouseLayout }
                      onWheel={ handleWheel }
                    >
                      <img
                        src={ schemaSVX }
                        alt={ formatMessage({
                          id: 'reseller_portal.warehouse_layout',
                          defaultMessage: 'Warehouse layout',
                        }) }
                      />
                    </div>
                  </Modal>
                  <Button type="dashed" onClick={ showSelectColumnModal }>
                    { formatMessage({
                      id: 'reseller_portal.select_column',
                      defaultMessage: 'Select column',
                    }) }
                  </Button>
                  <Modal
                    title={ formatMessage({
                      id: 'reseller_portal.select_column',
                      defaultMessage: 'Select column',
                    }) }
                    open={ isSelectColumnModalOpen }
                    onOk={ handleSelectColumnOk }
                    onCancel={ handleSelectColumnCancel }
                  >
                    <Checkbox.Group
                      className={ s.brtColumnsCheckbox }
                      value={ visibleColumns }
                      onChange={ handleChange }
                    >
                      { columns.map((column) => (
                        <Checkbox key={ column.key } value={ column.title }>
                          { column.title }
                        </Checkbox>
                      )) }
                    </Checkbox.Group>
                  </Modal>
                </Col>
              </Row>
            }
            description={
              <Table
                rowKey="id"
                columns={ allColumns }
                dataSource={ filteredData }
                scroll={ {
                  x: 'max-content',
                  y: 600,
                } }
                bordered
                pagination={ paginationJObj }
                loading={ dataSourceLoading }
                size="small"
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
        <ContainerImage
          selectedImage={ selectedImage }
          onImageClose={ onImageClose }
          isImageVisible={ isImageVisible }
          setIsImageVisible={ setIsImageVisible }
        />
      </Fragment>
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
