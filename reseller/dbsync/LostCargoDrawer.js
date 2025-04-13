import { zbrtCargo } from '@/pages/brt-portal/services/zbrt';
import styles from '@/pages/brt-portal/style.less';
import { cardProps, reactJsonProps } from '@/pages/brt-portal/utils/props';
import { gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import { Card, Collapse, Drawer, Timeline } from 'antd';
import * as _ from 'lodash';
import { Fragment, useEffect, useState } from 'react';
import ReactJson from 'react-json-view';
import Moment from 'react-moment';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';
import CargoActionDrawer from './LostCargoActionDrawer';

const { Panel } = Collapse;

const LostCargoDrawer = (props) => {
  const [isActionDrawerVisible, setIsActionDrawerVisible] = useState(false);
  const [selectedAction, setSelectedAction] = useState(false);
  const [selectedCargo, setSelectedCargo] = useState({});

  const { settings, kz_account, selectedCargoId, onDrawerClose, isCntDrawerVisible } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  useEffect(() => {
    console.log('Inside useEffect selectedCargo', selectedCargo);
    if (kz_account.data && selectedCargoId) {
      console.log('Inside useEffect 2');

      zbrtCargo({
        account_id: kz_account.data.id,
        cnt_id: selectedCargoId,
        method: 'GET',
      })
        .then((resp) => {
          console.log('zbrtCargo resp: ', resp);
          setSelectedCargo(resp.data);
        })
        .catch(() => console.log('Oops errors!'));
    }
  }, [kz_account, selectedCargoId]);

  const items = _.keys(selectedCargo?.events_history)
    .sort()
    .map((key) => (
      <Timeline.Item key={key}>
        <Moment format="YYYY-MM-DD HH:mm:ss">{gregorianToDate(key)}</Moment>{' '}
        <span
          style={{ cursor: 'pointer', color: settings.primaryColor }}
          onClick={() => {
            console.log('onClick key: ', key);
            setSelectedAction(selectedCargo?.events_history[key]);
            setIsActionDrawerVisible(true);
          }}
        >
          {formatMessage({
            id: `brt.${selectedCargo?.events_history[key].event_name}`,
            defaultMessage: selectedCargo?.events_history[key].event_name,
          })}
          {selectedCargo?.events_history[key].from_wh
            ? ` (${selectedCargo?.events_history[key].from_wh} -> ${selectedCargo?.events_history[key].to_wh})`
            : null}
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
      render: (text, record) => record.metadata.rate_jobj.name,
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
      id: 'core.Cargo_operations',
      defaultMessage: 'Cargo operations',
    }),
    children: (
      <Card hoverable className={styles.card} {...cardProps} key="cntoperations">
        <Card.Meta
          description={
            <Fragment>
              <Timeline style={{ marginTop: '1em' }}>{items}</Timeline>
              <CargoActionDrawer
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

  const collapseItem2 = {
    key: '2',
    label: formatMessage({
      id: 'core.Details',
      defaultMessage: 'Details',
    }),
    children: (
      <Card hoverable className={styles.card} {...cardProps} key="cntservices">
        <Card.Meta description={<ReactJson src={selectedCargo} {...reactJsonProps} />} />
      </Card>
    ),
  };

  const collapseItems = [collapseItem1, collapseItem2];

  return (
    <>
      <Drawer
        title={
          selectedCargo ? (
            <>
              <b style={{ color: settings.primaryColor }}>
                {`${formatMessage({ id: 'core.Cargo', defaultMessage: 'Cargo' })}: `}
                {`${selectedCargo?.cargo?.cnt_name} (${selectedCargo?.cargo?.iso_code})`}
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

export default connect(({ settings, kz_account }) => ({
  settings,
  kz_account,
}))(LostCargoDrawer);
