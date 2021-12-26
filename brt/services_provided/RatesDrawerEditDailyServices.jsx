import React, { useState, useEffect, Fragment } from 'react';
import { useMediaQuery } from 'react-responsive';
import numeral from 'numeral';
import { useIntl, connect } from 'umi';
import { Drawer, Collapse, Card, Table, Input, InputNumber, Form, Button, message } from 'antd';
import {
  zbrts,
  zbrtsDailyFeeDoc,
  zbrtsDailyFee,
  zbrtLedgersDebit,
} from '@/pages/brt-portal/services/zbrt';
import { cardProps } from 'onnet-portal/core/utils/props';
import styles from 'onnet-portal/core/style.less';
import { branchEndObjects, dateToGregorian } from '@/pages/onnet-portal/core/utils/subroutine';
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
    setDataSales,
    setDataSource,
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
      //    zbrtsDailyFeeDoc({
      //      method: 'POST',
      //      account_id: child_account.data?.id,
      //      doc_id: dailyFeeDocId,
      //      data: {
      //        nomenclature_key: selectedService.nomenclature_key,
      //        quantity: values.quantity,
      //        registry_num: values.registry_num,
      //        //    rate_path: selectedService.nomenclature_key,
      //      },
      //    })
      .then((res) => {
        console.log('zbrtsDailyFeeDoc res: ', res);
        //     message.info(`Service successfully added.`);
        console.log('zbrtsDailyFeeDoc res: ', res);
        console.log('zbrtsDailyFeeDoc res.ok: ', res.ok);
        console.log('zbrtsDailyFeeDoc res.status: ', res.status);
        if (res.status === 'success') {
          zbrtsDailyFee({
            account_id: child_account?.data?.id,
            created_from: dateToGregorian(createdFrom.add(3, 'hours').toDate()),
            created_to: dateToGregorian(createdTo.add(3, 'hours').toDate()),
            method: 'GET',
          })
            .then((resp) => {
              console.log('zbrtsDailyFee in btn_delete_service_line_clicked resp: ', resp);
              setDataSales(resp.data);
              setDataSource(resp.data);
              setExpDataSourceLoading(false);
            })
            .catch(() => {
              console.log('Oops zbrtsDailyFee in btn_delete_service_line_clicked errors!');
              setExpDataSourceLoading(false);
            });
        } else {
          const err_obj = { name: 'ResponseNotOkError', message: 'message', status: res.status };
          throw err_obj;
        }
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

  return (
    <Drawer
      title={
        <b style={{ color: settings.primaryColor }}>
          {formatMessage({
            id: 'core.SelectService',
            defaultMessage: 'Select service',
          })}
        </b>
      }
      width={isSmallDevice ? '100%' : '70%'}
      placement="right"
      onClose={onRatesDrawerClose}
      visible={isRatesDrawerVisible}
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

      {rates && !selectedService ? (
        <Collapse accordion>
          <Panel
            header={`1. ${formatMessage({
              id: 'core.ServicesPack',
              defaultMessage: 'Services pack',
            })}`}
            key="1"
          >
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
          </Panel>
          <Panel
            header={`2. ${formatMessage({
              id: 'core.CraneOperations',
              defaultMessage: 'Crane operations',
            })}`}
            key="2"
          >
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
          </Panel>
          <Panel
            header={`3. ${formatMessage({
              id: 'core.StorageServices',
              defaultMessage: 'Storage services',
            })}`}
            key="3"
          >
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
          </Panel>
          <Panel
            header={`4. ${formatMessage({
              id: 'core.CustomsStorageServices',
              defaultMessage: 'Customs storage services',
            })}`}
            key="4"
          >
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
          </Panel>
          <Panel
            header={`5. ${formatMessage({
              id: 'core.TransportationServices',
              defaultMessage: 'Transportation services',
            })}`}
            key="5"
          >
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
          </Panel>
          <Panel
            header={`6. ${formatMessage({
              id: 'core.OtherServices',
              defaultMessage: 'Other services',
            })}`}
            key="6"
          >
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
          </Panel>
          <Panel
            header={`7. ${formatMessage({
              id: 'core.WaggonTerminalParkingServices',
              defaultMessage: 'Waggon Terminal Parkin gServices',
            })}`}
            key="7"
          >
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
          </Panel>
          <Panel
            header={`8. ${formatMessage({
              id: 'core.ContrailersServices',
              defaultMessage: 'Contrailers',
            })}`}
            key="8"
          >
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
          </Panel>
        </Collapse>
      ) : null}
    </Drawer>
  );
};

export default connect(({ settings, kz_account, child_account, brt_child_account }) => ({
  settings,
  kz_account,
  child_account,
  brt_child_account,
}))(RatesDrawerEditDailyServices);
