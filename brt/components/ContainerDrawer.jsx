import React, { useState, useEffect, Fragment } from 'react';
import * as _ from 'lodash';
import Moment from 'react-moment';
import { useMediaQuery } from 'react-responsive';
import { useIntl, connect } from 'umi';
import { Drawer, Timeline, Collapse, Card, Table, Tooltip, Button } from 'antd';
import {
  PlusCircleOutlined,
} from '@ant-design/icons';

import { gregorianToDate } from 'onnet-portal/core/utils/subroutine';
import { zbrtLedgersByCnt } from '@/pages/brt-portal/services/zbrt';
import { cardProps } from 'onnet-portal/core/utils/props';
import styles from 'onnet-portal/core/style.less';
import ContainerActionDrawer from './ContainerActionDrawer';

const { Panel } = Collapse;

const ContainerDrawer = (props) => {
  const [isActionDrawerVisible, setIsActionDrawerVisible] = useState(false);
  const [isRatesDrawerEditContainerServices, setIsRatesDrawerEditContainerServices] = useState(false);
  const [selectedAction, setSelectedAction] = useState(false);
  const [cntLedgers, setCntLedgers] = useState([]);

  const {
    settings,
    kz_account,
    child_account,
    brt_child_account,
    selectedContainer,
    onDrawerClose,
    isCntDrawerVisible,
  } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  useEffect(() => {
    console.log('Inside useEffect selectedContainer', selectedContainer);
    if (kz_account.data) {
      console.log('Inside useEffect 2');
      if (child_account.data && selectedContainer.id) setLedgersState();
    }
  }, [kz_account, brt_child_account, child_account, selectedContainer]);

  function setLedgersState() {
    setCntLedgers([]);
    zbrtLedgersByCnt({
      account_id: child_account.data.id,
      cnt_id: selectedContainer.id,
      method: 'GET',
    })
      .then((resp) => {
        console.log('zbrtLedgersByCnt resp: ', resp);
        setCntLedgers(resp.data);
      })
      .catch(() => console.log('Oops errors!'));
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
            id: `brt.${selectedContainer.events_history[key].event_name}`,
            defaultMessage: selectedContainer.events_history[key].event_name,
          })}
          {selectedContainer.events_history[key].from_wh
            ? ` (${selectedContainer.events_history[key].from_wh} -> ${selectedContainer.events_history[key].to_wh})`
            : null}
        </span>
      </Timeline.Item>
    ));

  const onActionDrawerClose = () => {
    setIsActionDrawerVisible(false);
    setSelectedAction(false);
  };
 
  const onRatesDrawerClose = () => {
    setIsRatesDrawerEditContainerServices(false);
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
        visible={isCntDrawerVisible}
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
                    <Timeline style={{ marginTop: '1em' }}>{items}</Timeline>
                    <ContainerActionDrawer
                      selectedAction={selectedAction}
                      onActionDrawerClose={onActionDrawerClose}
                      isActionDrawerVisible={isActionDrawerVisible}
                    />
                  </Fragment>
                }
              />
            </Card>
          </Panel>
          {!cntLedgers && selectedContainer?.id?.startsWith("cnt-")  ? (
            <Panel
              header=<Fragment>
                       {formatMessage({
                         id: 'core.Manually_added_services',
                         defaultMessage: 'Manually added services',
                       })}
                <Tooltip
                  placement="bottom"
                  title={formatMessage({
                    id: 'core.add_service_btn',
                    defaultMessage: 'add service',
                  })}
                  arrowPointAtCenter
                  color={settings.primaryColor}
                >
                  <Button
                    danger
                    type="link"
                    size="small"
                    icon={<PlusCircleOutlined style={{ color: settings.primaryColor }} />}
                    onClick={() => {
                      setIsRatesDrawerEditContainerServices(true);
                      console.log('Add service clicked: ', selectedContainer);
                    }}
                  />
                </Tooltip>
             </Fragment>


              key="2"
            >
              <Card hoverable className={styles.card} {...cardProps} key="cntservices">
                <Card.Meta
                  description={
                    <Table
                      rowKey={(record) =>
                        record.source?.id + record.metadata?.rate_jobj?.nomenclature_key
                      }
                      dataSource={cntLedgers}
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
          {cntLedgers && cntLedgers.length > 0 ? (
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
                      rowKey={(record) =>
                        record.source?.id + record.metadata?.rate_jobj?.nomenclature_key
                      }
                      dataSource={cntLedgers}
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
