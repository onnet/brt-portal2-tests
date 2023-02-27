import React, { useState, useEffect, Fragment } from 'react';
import { useMediaQuery } from 'react-responsive';
import numeral from 'numeral';
import moment from 'moment';
import { useIntl, connect } from 'umi';
import {
  Drawer,
  Collapse,
  Card,
  Table,
  Input,
  InputNumber,
  Form,
  Button,
  message,
  DatePicker,
} from 'antd';
import { zbrts, zbrtContainerManualServices } from '@/pages/brt-portal/services/zbrt';
import { cardProps } from 'onnet-portal/core/utils/props';
import styles from 'onnet-portal/core/style.less';
import {
  branchEndObjects,
  dateToGregorian,
  gregorianToDate,
} from '@/pages/onnet-portal/core/utils/subroutine';
import ServicesPackCollapse from '../services_provided/ServicesPackCollapse';
import StorageServicesCollapse from '../services_provided/StorageServicesCollapse';
import RatesDrawerAccordion from '../services_provided/RatesDrawerAccordion';

const { Panel } = Collapse;

const RatesDrawerEditContainerServices = (props) => {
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
    selectedContainer,
    setSelectedContainer,
    setExpDataSourceLoading,
    setServicesLoading,
    setIsRatesDrawerEditContainerServices,
    setContainerState,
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
    setServicesLoading(true);
    setIsRatesDrawerEditContainerServices(false);
    zbrtContainerManualServices({
      method: 'POST',
      account_id: child_account.data?.id,
      cnt_id: selectedContainer.id,
      data: {
        nomenclature_key: selectedService.nomenclature_key,
        quantity: values.quantity,
        service_ts: values.feedate ? dateToGregorian(values.feedate.toDate()) : null,
      },
    })
      .then((res) => {
        console.log('zbrtContainerManualServices res: ', res);
        if (res.status === 'success') {
          setSelectedContainer(res.data);
        } else {
          const err_obj = { name: 'ResponseNotOkError', message: 'message', status: res.status };
          throw err_obj;
        }
        setExpDataSourceLoading(false);
        setServicesLoading(false);
        setContainerState();
      })
      .catch(() => {
        console.log('Oops add service_line errors!');
        message.error('Something went wrong!');
        setExpDataSourceLoading(false);
        setServicesLoading(false);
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
      width={isSmallDevice ? '100%' : '50%'}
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
                    name="feedate"
                    label={
                      <span>
                        {formatMessage({ id: 'core.FeeDate', defaultMessage: 'Fee date' })}
                      </span>
                    }
                  >
                    <DatePicker
                      format="DD.MM.YYYY"
                      style={{ marginLeft: '1em', display: 'inline-flex' }}
                      //    disabled={dailyFeeDocId ? true : false}
                      disabledDate={(current) => {
                        console.log('current: ', current);
                        console.log('selectedContainer: ', selectedContainer);
                        return (
                          current &&
                          (moment(
                            gregorianToDate(selectedContainer.discharge_event_timestamp),
                          ).subtract(1, 'days') >= current ||
                            moment(
                              gregorianToDate(selectedContainer.discharge_event_timestamp),
                            ).add(30, 'days') <= current)
                        );
                      }}
                    />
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
        <RatesDrawerAccordion onServiceSelect={onServiceSelect} rowCN={'cursorpointer'} />
      ) : null}
    </Drawer>
  );
};

export default connect(({ settings, kz_account, child_account, brt_child_account }) => ({
  settings,
  kz_account,
  child_account,
  brt_child_account,
}))(RatesDrawerEditContainerServices);
