import { zbrtLedgersByCnt, zbrtLedgersPredictionsByCnt } from '@/pages/brt-portal/services/zbrt';
import styles from '@/pages/brt-portal/style.less';
import { cardProps } from '@/pages/brt-portal/utils/props';
import { dateToGregorian, gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import { Card, Collapse, DatePicker, Drawer, Timeline } from 'antd';
import dayjs from 'dayjs';
import * as _ from 'lodash';
import { Fragment, useEffect, useState } from 'react';
import Moment from 'react-moment';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';
import ContainerActionDrawer from './container-action-drawer';
import ContainerServicesCostPredictions from './container-services-cost-predictions';

const { Panel } = Collapse;

const ContainerDrawer = (props) => {
  const [isActionDrawerVisible, setIsActionDrawerVisible] = useState(false);
  const [selectedAction, setSelectedAction] = useState(false);
  const [cntLedgers, setCntLedgers] = useState([]);
  const [predictionDate, setPredictionDate] = useState(dayjs().startOf('day'));
  const [expDataSourceLoading, setExpDataSourceLoading] = useState(false);

  const {
    settings,
    kz_account,
    brt_account,
    selectedContainer,
    onDrawerClose,
    isCntDrawerVisible,
  } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  function setLedgersState() {
    setCntLedgers([]);
    zbrtLedgersByCnt({
      account_id: kz_account.data.id,
      cnt_id: selectedContainer.id,
      method: 'GET',
    })
      .then((resp) => {
        console.log('zbrtLedgersByCnt resp: ', resp);
        setCntLedgers(resp.data);
      })
      .catch(() => console.log('Oops errors!'));
  }

  useEffect(() => {
    if (kz_account.data) {
      if (kz_account.data && selectedContainer.id) setLedgersState();
    }
  }, [kz_account, brt_account, selectedContainer]);

  function checkEventName(cntDoc, eventName) {
    if (eventName === 'waggon_discharge_container' && cntDoc?.container?.is_danger === '1') {
      return 'waggon_arrival_dangerous_container';
    } else {
      return eventName;
    }
  }

  const items = _.keys(selectedContainer.events_history)
    .sort()
    .map((key) => (
      <Timeline.Item key={key}>
        <Moment format="YYYY-MM-DD HH:mm:ss">{gregorianToDate(key)}</Moment>{' '}
        <span
          style={{ cursor: 'pointer', color: settings.primaryColor }}
          onClick={() => {
            console.log('onClick key: ', key);
            setSelectedAction(selectedContainer.events_history[key]);
            setIsActionDrawerVisible(true);
          }}
        >
          {formatMessage({
            id: `brt.${checkEventName(
              selectedContainer,
              selectedContainer.events_history[key].event_name,
            )}`,
            defaultMessage: checkEventName(
              selectedContainer,
              selectedContainer.events_history[key].event_name,
            ),
          })}
        </span>
      </Timeline.Item>
    ));

  const onActionDrawerClose = () => {
    setIsActionDrawerVisible(false);
    setSelectedAction(false);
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
      title: formatMessage({ id: 'core.Date', defaultMessage: 'Date' }),
      dataIndex: 'date',
      key: 'date',
      align: 'center',
      render: (text, record) => (
        <Moment format="DD.MM.YYYY">{gregorianToDate(record.period?.start)}</Moment>
      ),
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

  const collapseItem1 = {
    key: '1',
    label: formatMessage({
      id: 'core.Container_operations',
      defaultMessage: 'Container operations',
    }),
    children: (
      <Card hoverable className={styles.card} {...cardProps} key="cntoperations">
        <Card.Meta
          description={
            <Fragment>
              <Timeline style={{ marginTop: '1em' }}>{items}</Timeline>
              <ContainerActionDrawer
                eventName={checkEventName(selectedContainer, selectedAction.event_name)}
                selectedAction={selectedAction}
                onActionDrawerClose={onActionDrawerClose}
                isActionDrawerVisible={isActionDrawerVisible}
              />
            </Fragment>
          }
        />
      </Card>
    ),
  };

  const collapseItem2 = selectedContainer?.id?.startsWith('cnt-')
    ? {
        key: '4',
        label: `${formatMessage({
          id: 'core.Container_services_cost_predictions',
          defaultMessage: 'Container services cost predictions',
        })} *`,
        children: (
          <Card hoverable className={styles.card} {...cardProps} key="cntservicespredictions">
            <Card.Meta
              description={
                <>
                  <ContainerServicesCostPredictions
                    getLedgersFun={zbrtLedgersPredictionsByCnt}
                    predictionDate={predictionDate}
                    selectedContainer={selectedContainer}
                  />
                  <span>
                    (*) Указанная стоимость услуг является ориентировочной и подлежит корректировке
                    на дату завершения оказания услуги, с учетом оказанных услуг, не отображенных в
                    Личном кабинете. За уточнением расчетов обращайтесь в Клиентский отдел.
                  </span>
                </>
              }
            />
          </Card>
        ),
        extra: (
          <span
            onClick={(e) => e.stopPropagation()}
            style={{ float: 'right', display: 'inline-flex' }}
          >
            <span style={{ marginLeft: '0.5em', display: 'inline-flex' }}>
              {formatMessage({
                id: 'core.Estimated_removal_date',
                defaultMessage: 'Estimated removal date',
              })}
            </span>{' '}
            <DatePicker
              format="DD.MM.YYYY"
              style={{ marginLeft: '1em', display: 'inline-flex' }}
              onChange={onPredictionDateChange}
              defaultValue={predictionDate}
            />
          </span>
        ),
      }
    : {
        key: '4',
        label: formatMessage({
          id: 'core.Container_services',
          defaultMessage: 'Container services',
        }),
        children: (
          <Card hoverable className={styles.card} {...cardProps} key="cntservices">
            <Card.Meta
              description={
                <ContainerServicesCostPredictions
                  selectedContainer={selectedContainer}
                  getLedgersFun={zbrtLedgersByCnt}
                  expDataSourceLoading={expDataSourceLoading}
                />
              }
            />
          </Card>
        ),
      };

  //  const collapseItem2 = {
  //    key: '2',
  //    label: formatMessage({
  //      id: 'core.Container_services',
  //      defaultMessage: 'Container services',
  //    }),
  //    children: (
  //      <Card hoverable className={styles.card} {...cardProps} key="cntservices">
  //        <Card.Meta
  //          description={
  //            <Table
  //              dataSource={cntLedgers}
  //              columns={columns}
  //              pagination={false}
  //              rowKey={(record) => record.source?.id + record.metadata?.rate_jobj?.nomenclature_key}
  //              showHeader
  //              size="small"
  //            />
  //          }
  //        />
  //      </Card>
  //    ),
  //  };

  const collapseItems = [collapseItem1, collapseItem2];

  function onPredictionDateChange(value) {
    if (value) {
      console.log('onPredictionDateChange value: ', value);
      setPredictionDate(value.clone().set({ h: 9, m: 0 }));
      console.log(
        'onPredictionDateChange dateToGregorian(value.clone().set({ h: 9, m: 0 })): ',
        dateToGregorian(value.clone().set({ h: 9, m: 0 }).toDate()),
      );
    }
  }

  return (
    <>
      <Drawer
        title={
          selectedContainer ? (
            <>
              <b style={{ color: settings.primaryColor }}>
                {`${formatMessage({ id: 'core.Container', defaultMessage: 'Container' })}: `}
                {`${selectedContainer.container.cnt_name} (${selectedContainer.container.iso_code})`}
              </b>
            </>
          ) : null
        }
        width={isSmallDevice ? '100%' : '50%'}
        placement="right"
        onClose={onDrawerClose}
        open={isCntDrawerVisible}
      >
        <Collapse defaultActiveKey={['1']} accordion items={collapseItems} />
      </Drawer>
    </>
  );
};

export default connect(({ settings, kz_account, brt_account }) => ({
  settings,
  kz_account,
  brt_account,
}))(ContainerDrawer);
