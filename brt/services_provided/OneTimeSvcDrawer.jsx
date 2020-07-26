import React, { useState, useEffect, Fragment } from 'react';
import * as _ from 'lodash';
import Moment from 'react-moment';
import { useMediaQuery } from 'react-responsive';
import { useIntl, connect } from 'umi';
import moment from 'moment';
import { Drawer, Timeline, Collapse, Card, Table, Button } from 'antd';
import { gregorianToDate, dateToGregorian } from 'onnet-portal/core/utils/subroutine';
import { ledgers } from '@/pages/brt-portal/services/zbrt';
import { cardProps } from 'onnet-portal/core/utils/props';
import styles from 'onnet-portal/core/style.less';
import RatesDrawer from './RatesDrawer';

const { Panel } = Collapse;

const ContainerDrawer = (props) => {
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

  const onRatesDrawerClose = () => {
    setIsRatesDrawerVisible(false);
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
        <Collapse defaultActiveKey={['1']} accordion>
          <Panel
            header={formatMessage({
              id: 'core.Container_operations',
              defaultMessage: 'Container operations',
            })}
            key="1"
          >
            <Card hoverable className={styles.card} {...cardProps} key="cntoperations">
              <Card.Meta
                description={
                  <Fragment>
                    <Button
                      key="btntwo"
                      type="primary"
                      onClick={() => setIsRatesDrawerVisible(true)}
                    >
                      Add fee
                    </Button>
                    <RatesDrawer
                      selectedService={selectedService}
                      onRatesDrawerClose={onRatesDrawerClose}
                      isRatesDrawerVisible={isRatesDrawerVisible}
                    />
                  </Fragment>
                }
              />
            </Card>
          </Panel>
          {ledgersBag && ledgersBag.length > 0 ? (
            <Panel
              header={formatMessage({
                id: 'core.Container_services',
                defaultMessage: 'Container services',
              })}
              key="2"
            >
              <Card hoverable className={styles.card} {...cardProps} key="cntservices">
                <Card.Meta
                  description={
                    <Table
                      rowKey={(record) => record.source.id}
                      dataSource={ledgersBag}
                      columns={columns}
                      pagination={false}
                      showHeader
                      size="small"
                    />
                  }
                />
              </Card>
            </Panel>
          ) : null}
        </Collapse>
      </Drawer>
    </>
  );
};

export default connect(({ settings, kz_account, child_account, brt_child_account }) => ({
  settings,
  kz_account,
  child_account,
  brt_child_account,
}))(ContainerDrawer);
