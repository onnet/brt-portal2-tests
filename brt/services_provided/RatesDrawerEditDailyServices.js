import { zbrtLedgersDebit, zbrts } from '@/pages/brt-portal/services/zbrt';
import styles from '@/pages/brt-portal/style.less';
import { cardProps } from '@/pages/brt-portal/utils/props';
import { branchEndObjects } from '@/pages/brt-portal/utils/subroutine';
import { Button, Card, Collapse, Drawer, Form, Input, InputNumber, Table, message } from 'antd';
import numeral from 'numeral';
import { Fragment, useEffect, useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';
import ServicesPackCollapse from './ServicesPackCollapse';
import StorageServicesCollapse from './StorageServicesCollapse';

const { Panel } = Collapse;

const RatesDrawerEditDailyServices = (props) => {
  const [rates, setRates] = useState(false);
  const [craneOperations, setCraneOperations] = useState([]);
  const [customsStorageServices, setCustomsStorageServices] = useState([]);
  const [transportationServices, setTransportationServices] = useState([]);
  const [otherServices, setOtherServices] = useState([]);
  const [waggonTerminalParkingServices, setWaggonTerminalParkingServices] = useState([]);
  const [contrailersServices, setContrailersServices] = useState([]);

  const [selectedService, setSelectedService] = useState(false);

  const {
    settings,
    kz_account,
    child_account,
    brt_child_account,
    onRatesDrawerClose,
    isRatesDrawerVisible,
    dailyFeeDocId,
    dailyFeeDocDate,
    createdFrom,
    createdTo,
    setSalesState,
    setExpDataSourceLoading,
    setIsRatesDrawerEditDailyServices,
  } = props;

  const [form] = Form.useForm();

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  useEffect(() => {
    if (kz_account.data) {
      if (child_account.data) {
        setRates(false);
        zbrts({
          account_id: child_account.data.id,
          doc_id: 'zbrt_rates',
          method: 'GET',
        })
          .then((resp) => {
            console.log('zbrts resp: ', resp);
            setRates(resp.data);
            setCraneOperations(branchEndObjects(resp.data?.crane_operations, []).slice());
            setCustomsStorageServices(branchEndObjects(resp.data?.svh_services, []).slice());
            setTransportationServices(
              branchEndObjects(resp.data?.transportation_services, []).slice(),
            );
            setOtherServices(branchEndObjects(resp.data?.other_services, []).slice());
            setWaggonTerminalParkingServices(
              branchEndObjects(resp.data?.waggon_terminal_parking, []).slice(),
            );
            setContrailersServices(branchEndObjects(resp.data?.contrailers, []).slice());
          })
          .catch(() => console.log('Oops errors!'));
      }
    }
  }, [kz_account, brt_child_account, child_account]);

  const onServiceSelect = (record) => {
    console.log('onServiceSelect record: ', record);
    setSelectedService(record);
  };

  const handleSubmit = (values) => {
    console.log('Submit values: ', values);
    setExpDataSourceLoading(true);
    setIsRatesDrawerEditDailyServices(false);
    zbrtLedgersDebit({
      method: 'PUT',
      account_id: child_account.data?.id,
      data: {
        amount: selectedService.rate * values.quantity,
        description: selectedService.nomenclature_key,
        metadata: {
          rate_jobj: selectedService,
          registry_num: values.registry_num,
          //        rate_path: selectedService.nomenclature_key,
        },
        source: {
          service: 'manual_addons',
          id: selectedService.nomenclature_key,
        },
        usage: {
          type: 'manual_addon',
          quantity: values.quantity,
          unit: 'unit',
        },
        period: {
          start: dailyFeeDocDate,
          //          start: dateToGregorian(createdFrom.add(3, 'hours').toDate()),
        },
      },
    })
      .then((res) => {
        console.log('zbrtsDailyFeeDoc res: ', res);
        //     message.info(`Service successfully added.`);
        console.log('zbrtsDailyFeeDoc res: ', res);
        console.log('zbrtsDailyFeeDoc res.ok: ', res.ok);
        console.log('zbrtsDailyFeeDoc res.status: ', res.status);
        setSalesState();
      })
      .catch(() => {
        console.log('Oops add service_line errors!');
        message.error('Something went wrong!');
        setExpDataSourceLoading(false);
      });
    form.resetFields();
    setSelectedService(false);
  };

  const handleReset = () => {
    form.resetFields();
    setSelectedService(false);
  };

  const columns = [
    {
      title: formatMessage({ id: 'core.Service_name', defaultMessage: 'Service' }),
      dataIndex: 'name',
      key: 'name',
      width: '90%',
    },
    {
      title: formatMessage({ id: 'core.Rate', defaultMessage: 'Rate' }),
      dataIndex: 'rate',
      key: 'rate',
      align: 'center',
      render: (text, record) => numeral(record?.rate).format('0,0.00').replace(/,/g, ' '),
    },
  ];

  const item1 = {
    key: '1',
    label:
      '1. ' +
      formatMessage({
        id: 'core.ServicesPack',
        defaultMessage: 'Services pack',
      }),
    children: (
      <Card hoverable className={styles.card} {...cardProps} key="cntoperations">
        <Card.Meta
          description={
            <ServicesPackCollapse
              spRates={rates?.services_pack}
              columns={columns}
              onServiceSelect={onServiceSelect}
            />
          }
        />
      </Card>
    ),
  };

  const item2 = {
    key: '2',
    label:
      '2. ' +
      formatMessage({
        id: 'core.CraneOperations',
        defaultMessage: 'Crane operations',
      }),
    children: (
      <Card hoverable className={styles.card} {...cardProps} key="craneoperations">
        <Card.Meta
          description={
            <Table
              rowKey={(record) => record.nomenclature_key}
              dataSource={craneOperations}
              columns={columns}
              pagination={false}
              showHeader
              size="small"
              onRow={(record) => {
                return {
                  onClick: () => {
                    onServiceSelect(record);
                  },
                };
              }}
              rowClassName={() => styles.cursorpointer}
            />
          }
        />
      </Card>
    ),
  };

  const item3 = {
    key: '3',
    label:
      '3. ' +
      formatMessage({
        id: 'core.StorageServices',
        defaultMessage: 'Storage services',
      }),
    children: (
      <Card hoverable className={styles.card} {...cardProps} key="cntservices">
        <Card.Meta
          description={
            <StorageServicesCollapse
              stRates={rates?.storage_services}
              columns={columns}
              onServiceSelect={onServiceSelect}
            />
          }
        />
      </Card>
    ),
  };

  const item4 = {
    key: '4',
    label:
      '4. ' +
      formatMessage({
        id: 'core.CustomsStorageServices',
        defaultMessage: 'Customs storage services',
      }),
    children: (
      <Card hoverable className={styles.card} {...cardProps} key="svh_services">
        <Card.Meta
          description={
            <Table
              rowKey={(record) => record.nomenclature_key}
              dataSource={customsStorageServices}
              columns={columns}
              pagination={false}
              showHeader
              size="small"
              onRow={(record) => {
                return {
                  onClick: () => {
                    onServiceSelect(record);
                  },
                };
              }}
              rowClassName={() => styles.cursorpointer}
            />
          }
        />
      </Card>
    ),
  };

  const item5 = {
    key: '5',
    label:
      '5. ' +
      formatMessage({
        id: 'core.TransportationServices',
        defaultMessage: 'Transportation services',
      }),
    children: (
      <Card hoverable className={styles.card} {...cardProps} key="transportationservices">
        <Card.Meta
          description={
            <Table
              rowKey={(record) => record.nomenclature_key}
              dataSource={transportationServices}
              columns={columns}
              pagination={false}
              showHeader
              size="small"
              onRow={(record) => {
                return {
                  onClick: () => {
                    onServiceSelect(record);
                  },
                };
              }}
              rowClassName={() => styles.cursorpointer}
            />
          }
        />
      </Card>
    ),
  };

  const item6 = {
    key: '6',
    label:
      '6. ' +
      formatMessage({
        id: 'core.OtherServices',
        defaultMessage: 'Other services',
      }),
    children: (
      <Card hoverable className={styles.card} {...cardProps} key="otherservices">
        <Card.Meta
          description={
            <Table
              rowKey={(record) => record.nomenclature_key}
              dataSource={otherServices}
              columns={columns}
              pagination={false}
              showHeader
              size="small"
              onRow={(record) => {
                return {
                  onClick: () => {
                    onServiceSelect(record);
                  },
                };
              }}
              rowClassName={() => styles.cursorpointer}
            />
          }
        />
      </Card>
    ),
  };

  const item7 = {
    key: '7',
    label:
      '7. ' +
      formatMessage({
        id: 'core.WaggonTerminalParkingServices',
        defaultMessage: 'Waggon Terminal Parking Services',
      }),
    children: (
      <Card hoverable className={styles.card} {...cardProps} key="waggon_terminal_parking">
        <Card.Meta
          description={
            <Table
              rowKey={(record) => record.nomenclature_key}
              dataSource={waggonTerminalParkingServices}
              columns={columns}
              pagination={false}
              showHeader
              size="small"
              onRow={(record) => {
                return {
                  onClick: () => {
                    onServiceSelect(record);
                  },
                };
              }}
              rowClassName={() => styles.cursorpointer}
            />
          }
        />
      </Card>
    ),
  };

  const item8 = {
    key: '8',
    label:
      '8. ' +
      formatMessage({
        id: 'core.ContrailersServices',
        defaultMessage: 'Contrailers',
      }),
    children: (
      <Card hoverable className={styles.card} {...cardProps} key="contrailers">
        <Card.Meta
          description={
            <Table
              rowKey={(record) => record.nomenclature_key}
              dataSource={contrailersServices}
              columns={columns}
              pagination={false}
              showHeader
              size="small"
              onRow={(record) => {
                return {
                  onClick: () => {
                    onServiceSelect(record);
                  },
                };
              }}
              rowClassName={() => styles.cursorpointer}
            />
          }
        />
      </Card>
    ),
  };

  const items = [item1, item2, item3, item4, item5, item6, item7, item8];

  return (
    <Drawer
      title={
        <b style={{ color: settings.primaryColor }}>
          {formatMessage({
            id: 'core.SelectService2',
            defaultMessage: 'Select service2',
          })}
        </b>
      }
      width={isSmallDevice ? '100%' : '70%'}
      placement="right"
      onClose={onRatesDrawerClose}
      open={isRatesDrawerVisible}
    >
      {selectedService ? (
        <Card hoverable className={styles.card} {...cardProps} key="addservice">
          <Card.Meta
            description={
              <Fragment>
                <h3>
                  {formatMessage({
                    id: 'core.AssignService',
                    defaultMessage: 'Assign service',
                  })}
                  :
                </h3>
                <h2
                  style={{
                    color: settings.primaryColor,
                    marginTop: '1em',
                    marginBottom: '1.5em',
                  }}
                >
                  {selectedService?.name}
                  <br />
                  {`  Стоимость: ${numeral(selectedService?.rate)
                    .format('0,0.00')
                    .replace(/,/g, ' ')} руб/ед.`}
                </h2>
                <Form
                  form={form}
                  name="horizontal_login"
                  layout="inline"
                  onFinish={handleSubmit}
                  initialValues={{ quantity: 1 }}
                >
                  <Form.Item
                    name="quantity"
                    label={
                      <span>
                        {formatMessage({ id: 'core.Quantity', defaultMessage: 'Quantity' })}
                      </span>
                    }
                  >
                    <InputNumber min={1} max={10000} />
                  </Form.Item>
                  <Form.Item
                    //  style={{display: 'none'}}
                    name="registry_num"
                    label={
                      <span>
                        {formatMessage({
                          id: 'core.RegistryNumber',
                          defaultMessage: 'Registry Number',
                        })}
                      </span>
                    }
                  >
                    <Input style={{ width: 100, textAlign: 'center' }} />
                  </Form.Item>
                  <Form.Item shouldUpdate>
                    {() => (
                      <Button type="primary" htmlType="submit">
                        {formatMessage({ id: 'core.AddFee', defaultMessage: 'Add fee' })}
                      </Button>
                    )}
                  </Form.Item>
                  <Form.Item>
                    <Button type="primary" onClick={handleReset}>
                      {formatMessage({ id: 'core.Cancel', defaultMessage: 'Cancel' })}
                    </Button>
                  </Form.Item>
                </Form>
              </Fragment>
            }
          />
        </Card>
      ) : null}

      {rates && !selectedService ? <Collapse accordion items={items}></Collapse> : null}
    </Drawer>
  );
};

export default connect(({ settings, kz_account, child_account, brt_child_account }) => ({
  settings,
  kz_account,
  child_account,
  brt_child_account,
}))(RatesDrawerEditDailyServices);
