import React, { useState, useEffect, Fragment } from 'react';
import * as _ from 'lodash';
import Moment from 'react-moment';
import { useMediaQuery } from 'react-responsive';
import { useIntl, connect } from 'umi';
import moment from 'moment';
import {
  Drawer,
  Timeline,
  Collapse,
  Card,
  Table,
  Button,
  Form,
  Input,
  InputNumber,
  message,
} from 'antd';
import { gregorianToDate, dateToGregorian } from 'onnet-portal/core/utils/subroutine';
import { ledgers } from '@/pages/brt-portal/services/zbrt';
import { cardProps } from 'onnet-portal/core/utils/props';
import styles from 'onnet-portal/core/style.less';
import { kzUser } from '@/pages/onnet-portal/core/services/kazoo';
import RatesDrawer from './RatesDrawer';

const { Panel } = Collapse;

const OneTimeSvcDrawer = (props) => {
  const [isRatesDrawerVisible, setIsRatesDrawerVisible] = useState(false);
  const [selectedService, setSelectedService] = useState(false);
  const [ledgersBag, setLedgersBag] = useState([]);
  const [createdFrom, setCreatedFrom] = useState(moment().subtract(1, 'days').startOf('day'));
  const [createdTo, setCreatedTo] = useState(moment().endOf('day'));

  const {
    settings,
    kz_account,
    child_account,
    brt_child_account,
    onDrawerClose,
    isOneTimeSvcDrawerVisible,
  } = props;

  const [form] = Form.useForm();
  const inputStyle = { maxWidth: '11em' };

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  useEffect(() => {
    if (kz_account.data) {
      console.log('Inside useEffect 2');
      if (child_account.data) setLedgersState();
    }
  }, [kz_account, brt_child_account, child_account]);

  function setLedgersState() {
    setLedgersBag([]);
    ledgers({
      account_id: child_account.data.id,
      created_from: dateToGregorian(createdFrom.add(3, 'hours').toDate()),
      created_to: dateToGregorian(createdTo.add(3, 'hours').toDate()),
      method: 'GET',
    })
      .then((resp) => {
        console.log('zbrtLedgersByCnt resp: ', resp);
        setLedgersBag(resp.data);
      })
      .catch(() => console.log('Oops errors!'));
  }

  const onServiceSelect = (record) => {
    setIsRatesDrawerVisible(false);
    console.log('onServiceSelect record: ', record);
    setSelectedService(record);
  };

  const onRatesDrawerClose = () => {
    setIsRatesDrawerVisible(false);
    //    setSelectedService(false);
  };

  const handleSubmit = (values) => {
    console.log('Submit values: ', values),
      ledgers({
        method: 'GET',
        account_id: child_account.data?.id,
        data: { password: 'assword' },
      }).then(() => {
        message.info(`Service successfully added.`);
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
      width: '50%',
      render: (text, record) =>
        _.get(record, 'metadata.rate_jobj.name', record.metadata.rate_path.join(' --> ')),
    },
    {
      title: formatMessage({ id: 'core.Rate', defaultMessage: 'Rate' }),
      dataIndex: 'rate',
      key: 'rate',
      align: 'center',
      render: (text, record) => record.metadata.rate_jobj.rate,
    },
    {
      title: formatMessage({ id: 'core.Quantity', defaultMessage: 'Quantity' }),
      dataIndex: 'quantity',
      key: 'quantity',
      align: 'center',
      render: (text, record) => record.usage.quantity,
    },
    {
      title: formatMessage({ id: 'core.Amount', defaultMessage: 'Amount' }),
      dataIndex: 'amount',
      key: 'amount',
      align: 'center',
      render: (text, record) => Math.abs(record.amount / 10000),
    },
  ];

  return (
    <>
      <Drawer
        title={
          <b style={{ color: settings.primaryColor }}>
            {`${formatMessage({ id: 'core.OneTimeFees', defaultMessage: 'One-time fees' })}: `}
          </b>
        }
        width={isSmallDevice ? '100%' : '70%'}
        placement="right"
        onClose={onDrawerClose}
        visible={isOneTimeSvcDrawerVisible}
      >
        {selectedService ? (
          <Card hoverable className={styles.card} {...cardProps} key="addservice">
            <Card.Meta
              description={
                <Fragment>
                  <h3>Назначить услугу:</h3>
                  <h2
                    style={{
                      color: settings.primaryColor,
                      marginTop: '1em',
                      marginBottom: '1.5em',
                    }}
                  >
                    {selectedService?.name}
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
        <Card hoverable className={styles.card} {...cardProps} key="cntoperations">
          <Card.Meta
            description={
              <Fragment>
                <Button key="btntwo" type="primary" onClick={() => setIsRatesDrawerVisible(true)}>
                  Add fee
                </Button>
              </Fragment>
            }
          />
          <RatesDrawer
            onServiceSelect={onServiceSelect}
            onRatesDrawerClose={onRatesDrawerClose}
            isRatesDrawerVisible={isRatesDrawerVisible}
          />
        </Card>
      </Drawer>
    </>
  );
};

export default connect(({ settings, kz_account, child_account, brt_child_account }) => ({
  settings,
  kz_account,
  child_account,
  brt_child_account,
}))(OneTimeSvcDrawer);
