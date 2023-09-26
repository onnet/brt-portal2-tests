import {
  zbrtCustomsInside,
  zbrtCustomsJdPodacha,
  zbrtCustomsJdPodachaRaw,
} from '@/pages/brt-portal/services/zbrt';
import DetailsDrawer from '@/pages/onnet-portal/core/components/DetailsDrawer';
import HeaderSearch from '@/pages/onnet-portal/core/components/HeaderSearch';
import gh_styles from '@/pages/onnet-portal/core/components/HeaderSearch/globhead.less';
import styles from '@/pages/onnet-portal/core/style.less';
import { cardProps } from '@/pages/onnet-portal/core/utils/props';
import { gregorianToDate } from '@/pages/onnet-portal/core/utils/subroutine';
import { PageContainer } from '@ant-design/pro-components';
import { Card, Checkbox, Col, Collapse, DatePicker, Row, Space, Table } from 'antd';
import * as _ from 'lodash';
import moment from 'moment';
import { Fragment, useEffect, useState } from 'react';
import Moment from 'react-moment';
import { connect, useIntl } from 'umi';
import table_styles from '../../brt/components/BRTChildrenTable.less';
import PageContainerExtra from '../../brt/components/PageContainerExtra';

{
  /*_________________________________________*/
}

{
  /*_________________________________________*/
}

const RailwayFeed = (props) => {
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
    if (
      kz_account.data?.is_reseller ||
      kz_account.data?.id === '17bae392a34d9d800fc5b809f24da672'
    ) {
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
    ///// JUST FOR TEST ////
    zbrtCustomsJdPodacha({
      account_id: kz_account.data.id,
      method: 'GET',
    })
      .then((resp) => {
        console.log('zbrtCustomsJdPodacha resp: ', resp);
      })
      .catch(() => console.log('Oops errors!'));
    zbrtCustomsJdPodachaRaw({
      account_id: kz_account.data.id,
      method: 'GET',
    })
      .then((resp) => {
        console.log('zbrtCustomsJdPodachaRaw resp: ', resp);
      })
      .catch(() => console.log('Oops errors!'));
    ///////////////////////
  }

  const onSearchChange = (value) => {
    console.log('Value: ', value);
    if (value.length > 1) {
      const searchRes = _.filter(dataSales, (o) =>
        _.includes(_.toString(Object.values(o)).toLowerCase(), value.toLowerCase()),
      );
      setSelectedDate(searchRes);
    } else {
      setSelectedDate([]);
    }
  };

  {
    /*_________________________________________*/
  }

  const onChange = (value) => {
    console.log(`onChangeDate ${value}`);

    if (value) {
      setSelectedDate(
        dataSource.filter(
          (date) =>
            moment(gregorianToDate(date.term_in_date)).format('DD-MM-YYYY') ===
            value.format('DD-MM-YYYY'),
        ),
      );
    } else {
      setSelectedDate([]);
    }
  };

  {
    /*_________________________________________*/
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

      render: (text, record) => {
        if (record.term_in_date) {
          const date = gregorianToDate(text);
          const dateWithOffset = moment(date).subtract(3, 'hours').utcOffset(moment().utcOffset());

          console.log(`dateWithOffset: ${dateWithOffset}`);
          return <Moment format="DD-MM-YYYY | HH:mm">{dateWithOffset}</Moment>;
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
      children: [
        {
          title: 'Container_1',
          dataIndex: 'train_waggon',
          key: 'train_waggon',
          align: 'center',
          width: 150,
        },
        {
          title: 'Container_2',
          dataIndex: 'train_waggon',
          key: 'train_waggon',
          align: 'center',
          width: 150,
        },
      ],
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

  return (
    <PageContainer
      breadcrumb={false}
      title={formatMessage({
        id: 'menu.dbsync.railway_feed',
        defaultMessage: 'Railway feed',
      })}
      extra={<PageContainerExtra />}
      key="pagewrapperaappp"
    >
      <Fragment>
        <Card hoverable className={styles.card} {...cardProps}>
          <Card.Meta
            title={
              <Row justify="space-between" align="baseline">
                <Col>
                  <HeaderSearch
                    className={`${gh_styles.action} ${gh_styles.search}`}
                    style={{ marginLeft: '1em', display: 'inline-flex' }}
                    onSearch={(value) => {
                      console.log('input', value);
                    }}
                    onChange={onSearchChange}
                  />
                </Col>
                {/*_________________________________________*/}
                <Space direction="vertical">
                  <DatePicker onChange={onChange} picker="days" format={'DD-MM-YYYY'} />
                </Space>
                {/*_________________________________________*/}
                <Col>
                  <div style={{ display: 'inline-block', marginRight: 10 }}>
                    <div style={{ backgroundColor: 'lightskyblue', width: 70, marginRight: 10 }}>
                      <span
                        style={{
                          display: 'inline-block',
                          width: 110,
                          textAlign: 'right',
                          fontWeight: 'bold',
                        }}
                      >
                        {' '}
                        - ЗПУ
                      </span>
                    </div>
                    <div style={{ backgroundColor: 'red', width: 70, marginRight: 10 }}>
                      <span
                        style={{
                          display: 'inline-block',
                          width: 150,
                          textAlign: 'right',
                          fontWeight: 'bold',
                        }}
                      >
                        {' '}
                        - Радиация
                      </span>
                    </div>
                  </div>
                </Col>
                <Col>
                  <Collapse bordered={false}>
                    <Collapse.Panel
                      style={{ margin: '-0.5em', width: '20em', position: 'relative' }}
                      header={
                        <div style={{ textAlign: 'center' }}>
                          {formatMessage({
                            id: 'reseller_portal.select_column',
                            defaultMessage: 'Select column',
                          })}
                        </div>
                      }
                      key="1"
                    >
                      <Checkbox.Group
                        style={{ width: '7%' }}
                        value={visibleColumns}
                        onChange={handleChange}
                      >
                        {columns.map((column) => (
                          <Checkbox key={column.key} value={column.title}>
                            {column.title}
                          </Checkbox>
                        ))}
                      </Checkbox.Group>
                    </Collapse.Panel>
                  </Collapse>
                </Col>
              </Row>
            }
            description={
              <Table
                rowKey="id"
                options
                columns={allColumns}
                dataSource={selectedDate}
                scroll={{
                  x: 'max-content',
                }}
                bordered
                pagination={paginationJObj}
                loading={dataSourceLoading}
                size="small"
                style={{ backgroundColor: 'white' }}
                rowClassName={(record) =>
                  record.roles && !record.roles?.includes('consumer_services_provided')
                    ? table_styles.no_csprole
                    : null
                }
              />
            }
          />
        </Card>
        <DetailsDrawer
          isDetailsDrawerVisible={isDetailsDrawerVisible}
          onDetailsDrawerClose={onDetailsDrawerClose}
          details={selectedRecord}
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
}))(RailwayFeed);
