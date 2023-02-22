import React, { useState, useEffect, Fragment, forwardRef } from 'react';
import * as _ from 'lodash';
import Moment from 'react-moment';
import { useMediaQuery } from 'react-responsive';
import { useIntl, connect } from 'umi';
import moment from 'moment';
import numeral from 'numeral';
import { DatePicker, Drawer, Card, Table, Button, InputNumber, Switch, Popconfirm } from 'antd';
import { PlusCircleOutlined, DeleteOutlined } from '@ant-design/icons';
import { gregorianToDate, dateToGregorian } from 'onnet-portal/core/utils/subroutine';
import {
  ledgers_by_source,
  zbrtLedgersDebit,
  zbrtLedgers,
  zbrtDailyFeeManualService,
} from '@/pages/brt-portal/services/zbrt';
import { cardProps } from 'onnet-portal/core/utils/props';
import styles from 'onnet-portal/core/style.less';
import HeaderSearch from 'onnet-portal/core/components/HeaderSearch';
import gh_styles from 'onnet-portal/core/components/HeaderSearch/globhead.less';
import RatesDrawer from './RatesDrawer';
import OneTimeSvcDrawerAddFeeForm from './OneTimeSvcDrawerAddFeeForm';

let OneTimeSvcDrawer = (props) => {
  const [isRatesDrawerVisible, setIsRatesDrawerVisible] = useState(false);
  const [selectedService, setSelectedService] = useState(false);
  const [ledgersBag, setLedgersBag] = useState([]);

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
    dailyFeeDocId,
    dailyFeeDocDate,
  } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  useEffect(() => {
    if (kz_account.data) {
      console.log('Inside useEffect 2');
      if (child_account.data) setLedgersState();
    }
  }, [kz_account, brt_child_account, child_account, createdFrom, createdTo, today]);

  function setLedgersState(crfrom, crto) {
    setLedgersBag([]);
    setSelectedService(false);
    setDataSourceLoading(true);
    ledgers_by_source({
      account_id: child_account.data.id,
      ledgers_source: 'manual_addons',
      created_from: crfrom ? crfrom : dateToGregorian(createdFrom.toDate()),
      created_to: crto ? crto : dateToGregorian(createdTo.toDate()),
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
    setIsRatesDrawerVisible(false);
    console.log('onServiceSelect record: ', record);
    setSelectedService(record);
  };

  const onRatesDrawerClose = () => {
    console.log('onRatesDrawerClose!!!!!');
    setIsRatesDrawerVisible(false);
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
         if (record?.id?.includes("dailyfee")) {
            zbrtDailyFeeManualService({
              method: 'DELETE',
              account_id: child_account.data?.id,
              daily_fee_doc_id: dailyFeeDocId,
              nomenclature_key: record.metadata.rate_jobj.nomenclature_key,
            })
              .then((res) => {
                console.log('zbrtLedgers DELETE res: ', res);
                setLedgersState();
                SetSalesState();
                setDataSourceLoading(false);
              });
            } else {

                      zbrtLedgers({
                       method: 'DELETE',
                        account_id: child_account.data?.id,
                        ledger_id: record.id,
                      })
              .then((res) => {
                console.log('zbrtLedgers DELETE res: ', res);
                setLedgersState();
                SetSalesState();
                setDataSourceLoading(false);
              });

}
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
        render: (text, rec) => {
          var firstName = rec?.metadata?.request_log?.first_name
            ? rec?.metadata?.request_log?.first_name + ' '
            : '';
          var lastName = rec?.metadata?.request_log?.last_name
            ? rec?.metadata?.request_log?.last_name
            : '';
          console.log('firstName: ', firstName);
          console.log('lastName: ', lastName);
          return firstName + lastName;
        },
        align: 'center',
      },
      {
        title: formatMessage({ id: 'core.Time', defaultMessage: 'Time' }),
        dataIndex: 'expdate',
        key: 'expdate',
        align: 'center',
        render: (text, rec) =>
          rec?.metadata?.request_log?.receive_ts ? (
            <Moment format="YYYY-MM-DD HH:mm">
              {gregorianToDate(rec?.metadata?.request_log?.receive_ts)}
            </Moment>
          ) : (
            ''
          ),
      },
      {
        title: formatMessage({ id: 'core.IpAddress', defaultMessage: 'IP address' }),
        dataIndex: 'expipaddress',
        key: 'expipaddress',
        render: (text, rec) => rec?.metadata?.request_log?.client_ip,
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

  const dailyFeeDateNotice = dailyFeeDocDate ? (
    <span>
      Начислить услугу за <Moment format="DD MMMM YYYY">{gregorianToDate(dailyFeeDocDate)}</Moment>:
    </span>
  ) : (
    'Назначить услугу:'
  );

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
                <h3>{dailyFeeDateNotice}</h3>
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
                <OneTimeSvcDrawerAddFeeForm
                  today={today}
                  setDataSourceLoading={setDataSourceLoading}
                  selectedService={selectedService}
                  setLedgersState={setLedgersState}
                  SetSalesState={SetSalesState}
                  setSelectedService={setSelectedService}
                  createdFrom={createdFrom}
                  createdTo={createdTo}
                  dailyFeeDocId={dailyFeeDocId}
                  dailyFeeDocDate={dailyFeeDocDate}
                />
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

OneTimeSvcDrawer = connect(({ settings, kz_account, child_account, brt_child_account }) => ({
  settings,
  kz_account,
  child_account,
  brt_child_account,
}))(OneTimeSvcDrawer);

export default React.forwardRef((props, ref) => <OneTimeSvcDrawer {...props} refInstance={ref} />);
