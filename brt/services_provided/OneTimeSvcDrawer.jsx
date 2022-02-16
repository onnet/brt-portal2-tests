import React, { useState, useEffect, Fragment, forwardRef } from 'react';
import * as _ from 'lodash';
import Moment from 'react-moment';
import { useMediaQuery } from 'react-responsive';
import { useIntl, connect } from 'umi';
import moment from 'moment';
import numeral from 'numeral';
import {
  DatePicker,
  Drawer,
  Card,
  Table,
  Button,
  Form,
  InputNumber,
  Switch,
  Popconfirm,
} from 'antd';
import { PlusCircleOutlined, DeleteOutlined } from '@ant-design/icons';
import { gregorianToDate, dateToGregorian } from 'onnet-portal/core/utils/subroutine';
import { ledgers_by_source, zbrtLedgersDebit, zbrtLedgers } from '@/pages/brt-portal/services/zbrt';
import { cardProps } from 'onnet-portal/core/utils/props';
import styles from 'onnet-portal/core/style.less';
import HeaderSearch from 'onnet-portal/core/components/HeaderSearch';
import gh_styles from 'onnet-portal/core/components/HeaderSearch/globhead.less';
import RatesDrawer from './RatesDrawer';

let OneTimeSvcDrawer = (props) => {
  const [isRatesDrawerVisible, setIsRatesDrawerVisible] = useState(false);
  const [selectedService, setSelectedService] = useState(false);
  const [ledgersBag, setLedgersBag] = useState([]);
  //  const [createdFrom] = useState(moment().subtract(7, 'days').startOf('day'));
  //  const [today] = useState(moment().endOf('day'));
  //  const [createdTo] = useState(moment().add(22, 'days').endOf('day'));
  ////  const [createdTo] = useState(moment().add(1, 'month').endOf('day'));

  const [isPaginated, setIsPaginated] = useState({ position: 'bottom' });
  const [dataSource, setDataSource] = useState([]);
  const [dataSourceLoading, setDataSourceLoading] = useState(false);

  const {
    settings,
    kz_account,
    child_account,
    brt_child_account,
    onDrawerClose,
    SetSalesState,
    isOneTimeSvcDrawerVisible,
    refInstance,
    createdFrom,
    createdTo,
    today,
  } = props;

  const [form] = Form.useForm();

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  useEffect(() => {
    if (kz_account.data) {
      console.log('Inside useEffect 2');
      if (child_account.data) setLedgersState();
    }
    }, [kz_account, brt_child_account, child_account, createdFrom, createdTo, today,]);
//  }, [kz_account, brt_child_account, child_account]);

  function setLedgersState(crfrom, crto) {
    console.log(`Inside setLedgersState(${crfrom}, ${crto})`);
    setLedgersBag([]);
    setSelectedService(false);
    setDataSourceLoading(true);
    ledgers_by_source({
      account_id: child_account.data.id,
      ledgers_source: 'manual_addons',
      created_from: crfrom ? crfrom : dateToGregorian(createdFrom.toDate()),
      created_to: crto ? crto : dateToGregorian(createdTo.toDate()),
   //   created_from: crfrom ? crfrom : dateToGregorian(createdFrom.add(3, 'hours').toDate()),
   //   created_to: crto ? crto : dateToGregorian(createdTo.add(3, 'hours').toDate()),
      //    created_from: dateToGregorian(createdFrom.add(3, 'hours').toDate()),
      //    created_to: dateToGregorian(createdTo.add(3, 'hours').toDate()),
      method: 'GET',
    })
      .then((resp) => {
        console.log('ledgers_by_source resp: ', resp);
        setLedgersBag(resp.data);
        setDataSource(resp.data);
        setDataSourceLoading(false);
      })
      .catch(() => {
        setDataSourceLoading(false);
        console.log('Oops errors!');
      });
  }

  refInstance.current = setLedgersState;

  const onServiceSelect = (record) => {
    form.resetFields();
    setIsRatesDrawerVisible(false);
    console.log('onServiceSelect record: ', record);
    setSelectedService(record);
  };

  const onRatesDrawerClose = () => {
    console.log('onRatesDrawerClose!!!!!');
    setIsRatesDrawerVisible(false);
    //    setSelectedService(false);
  };

  //  const onInfoDrawerClose = () => {
  //    setIsInfoDrawerVisible(false);
  //    //    setSelectedService(false);
  //  };

  const handleSubmit = (values) => {
    console.log('Submit values: ', values);
    setDataSourceLoading(true);
    zbrtLedgersDebit({
      method: 'PUT',
      account_id: child_account.data?.id,
      data: {
        amount: selectedService.rate * values.quantity,
        description: selectedService.nomenclature_key,
        metadata: {
          rate_jobj: selectedService,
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
          //        start: dateToGregorian(new Date()),
          start: dateToGregorian(values.feedate.toDate()),
        },
      },
    }).then((res) => {
      console.log('zberLedgersDebit res: ', res);
      setLedgersState();
      SetSalesState();
      setDataSourceLoading(false);
    });
    form.resetFields();
    setSelectedService(false);
  };

  const handleReset = () => {
    form.resetFields();
    setSelectedService(false);
  };

  const onSearchChange = (value) => {
    console.log('Value: ', value);
    if (value.length > 1) {
      const searchRes = _.filter(ledgersBag, (o) =>
        _.includes(
          _.toString(Object.values(o.metadata.rate_jobj)).toLowerCase(),
          value.toLowerCase(),
        ),
      );
      setDataSource(searchRes);
    } else {
      setDataSource(ledgersBag);
    }
  };

  const handlePagination = (e) => {
    if (e) {
      setIsPaginated({ position: 'bottom' });
    } else {
      setIsPaginated(false);
    }
  };

  const columns = [
    {
      title: formatMessage({ id: 'core.Date', defaultMessage: 'Date' }),
      dataIndex: 'date',
      key: 'date',
      align: 'center',
      render: (text, record) => (
        <Moment format="YYYY-MM-DD">{gregorianToDate(record?.period?.start)}</Moment>
      ),
    },
    {
      title: formatMessage({ id: 'core.Service_name', defaultMessage: 'Service' }),
      dataIndex: 'name',
      key: 'name',
      width: '50%',
      render: (text, record) => record?.metadata?.rate_jobj?.name,
    },
    {
      title: formatMessage({ id: 'core.Container', defaultMessage: 'Container' }),
      dataIndex: 'cnt_number',
      key: 'cnt_number',
      render: (text, record) =>
        record?.metadata?.cnt_jobj?.container?.cnt_number
          ? record?.metadata?.cnt_jobj?.container?.cnt_number
          : record?.metadata?.cnt_jobj?.container?.cnt_name,
    },
    {
      title: formatMessage({ id: 'core.Rate', defaultMessage: 'Rate' }),
      dataIndex: 'rate',
      key: 'rate',
      align: 'center',
      render: (text, record) =>
        numeral(record?.metadata?.rate_jobj?.rate).format('0,0.00').replace(/,/g, ' '),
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
      render: (text, record) =>
        numeral(Math.abs(record.amount)).format('0,0.00').replace(/,/g, ' '),
    },
    //    {
    //      dataIndex: 'info',
    //      key: 'info',
    //      align: 'center',
    //      render: (text, record) =>
    //            <Button
    //              type="link"
    //              onClick={() => {setSelectedLedgerInfo(record); setIsInfoDrawerVisible(true)}}
    //            >
    //              <InfoCircleOutlined />
    //            </Button>
    //    },
    {
      dataIndex: 'delete',
      key: 'delete',
      align: 'center',
      render: (text, record) => (
        //    moment(gregorianToDate(record?.period?.start)).isSame(new Date(), 'day') ? (
        <Popconfirm
          title={`${formatMessage({
            id: 'core.DeleteThisLedger',
            defaultMessage: 'Delete this ledger',
          })}?`}
          okText={formatMessage({ id: 'core.Delete', defaultMessage: 'Delete' })}
          cancelText={formatMessage({ id: 'core.Cancel', defaultMessage: 'Cancel' })}
          onConfirm={() => {
            setDataSourceLoading(true);
            zbrtLedgers({
              method: 'DELETE',
              account_id: child_account.data?.id,
              ledger_id: record.id,
            }).then((res) => {
              console.log('zbrtLedgers DELETE res: ', res);
              setLedgersState();
              SetSalesState();
              setDataSourceLoading(false);
            });
          }}
        >
          <Button type="link">
            <DeleteOutlined />
          </Button>
        </Popconfirm>
      ),
      //  ) : null,
    },
  ];

  const expandedRowRender = (record) => {
    console.log('expandedRowTable record: ', record);
    const cols = [
      {
        title: formatMessage({ id: 'core.Manager', defaultMessage: 'Manager' }),
        dataIndex: 'expfull_name',
        key: 'expfull_name',
        render: (text, rec) => rec?.audit?.agent?.full_name,
        align: 'center',
      },
      {
        title: formatMessage({ id: 'core.Time', defaultMessage: 'Time' }),
        dataIndex: 'expdate',
        key: 'expdate',
        align: 'center',
        render: (text, rec) => (
          <Moment format="YYYY-MM-DD H:m">{gregorianToDate(rec?.period?.start)}</Moment>
        ),
      },
      {
        title: formatMessage({ id: 'core.IpAddress', defaultMessage: 'IP address' }),
        dataIndex: 'expipaddress',
        key: 'expipaddress',
        render: (text, rec) => rec?.audit?.request?.client_ip,
        align: 'center',
      },
    ];
    return (
      <Table
        columns={cols}
        dataSource={[record]}
        pagination={false}
        rowKey="id"
        footer={() => <p />}
        bordered
        style={{ margin: '2em' }}
      />
    );
  };

  return (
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
                  initialValues={{ quantity: 1, feedate: today }}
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
                      disabledDate={(current) => {
                        return createdFrom >= current || createdTo <= current;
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
      <Card hoverable className={styles.card} {...cardProps} key="appliedfees">
        <Card.Meta
          title={
            <Fragment>
              {!isSmallDevice
                ? formatMessage({
                    id: 'core.AppliedOneTimeFees',
                    defaultMessage: 'Applied one-time fees',
                  })
                : null}
              <PlusCircleOutlined
                style={{
                  marginLeft: '1em',
                  display: 'inline-flex',
                  cursor: 'pointer',
                  color: settings.primaryColor,
                }}
                onClick={() => setIsRatesDrawerVisible(true)}
              />

              <HeaderSearch
                className={`${gh_styles.action} ${gh_styles.search}`}
                style={{
                  marginLeft: '1em',
                  display: 'inline-flex',
                  color: settings.primaryColor,
                }}
                onSearch={(value) => {
                  console.log('input', value);
                }}
                onChange={onSearchChange}
              />
              <p style={{ float: 'right', display: 'inline-flex' }}>
                {!isSmallDevice
                  ? `${formatMessage({
                      id: 'core.pagination',
                      defaultMessage: 'pagination',
                    })}: `
                  : null}
                <Switch
                  style={{ marginLeft: '1em', marginTop: '0.4em' }}
                  checked={!!isPaginated}
                  onChange={handlePagination}
                  size="small"
                />
              </p>
            </Fragment>
          }
          description={
            <Table
              dataSource={dataSource}
              columns={columns}
              pagination={isPaginated}
              loading={dataSourceLoading}
              size="small"
              rowKey={(record) => record.id}
              expandable={{ expandedRowRender }}
            />
          }
        />
        <RatesDrawer
          onServiceSelect={onServiceSelect}
          onRatesDrawerClose={onRatesDrawerClose}
          isRatesDrawerVisible={isRatesDrawerVisible}
        />
      </Card>
    </Drawer>
  );
};

// export default connect(({ settings, kz_account, child_account, brt_child_account }) => ({

OneTimeSvcDrawer = connect(({ settings, kz_account, child_account, brt_child_account }) => ({
  settings,
  kz_account,
  child_account,
  brt_child_account,
}))(OneTimeSvcDrawer);

export default React.forwardRef((props, ref) => <OneTimeSvcDrawer {...props} refInstance={ref} />);
