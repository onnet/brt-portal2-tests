import React, { useState, useEffect, Fragment } from 'react';
import ReactJson from 'react-json-view';
import * as _ from 'lodash';
import { useMediaQuery } from 'react-responsive';
import { useIntl, connect } from 'umi';
import { Drawer, Collapse, Card, Table } from 'antd';
import { SyncOutlined } from '@ant-design/icons';
import { zbrts } from '@/pages/brt-portal/services/zbrt';
import { reactJsonProps } from 'onnet-portal/core/utils/props';
import { cardProps } from 'onnet-portal/core/utils/props';
import styles from 'onnet-portal/core/style.less';

const { Panel } = Collapse;

const ContainerActionDrawer = (props) => {
  const [actionData, setActionData] = useState(false);

  const {
    settings,
    kz_account,
    child_account,
    brt_child_account,
    onRatesDrawerClose,
    isRatesDrawerVisible,
  } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  useEffect(() => {
    if (kz_account.data) {
      if (child_account.data) {


    setActionData(false);
    zbrts({
      account_id: child_account.data.id,
      doc_id: "zbrt_rates",
      method: 'GET',
    })
      .then((resp) => {
        console.log('zbrts resp: ', resp);
        setActionData(resp.data);
	      printValues(resp.data);
      })
      .catch(() => console.log('Oops errors!'));



      }
    }
  }, [kz_account, brt_child_account, child_account]);

  function setActionState() {
    setActionData(false);
    zbrts({
      account_id: child_account.data.id,
      doc_id: "zbrt_rates",
      method: 'GET',
    })
      .then((resp) => {
        console.log('zbrts resp: ', resp);
        setActionData(resp.data);
      })
      .catch(() => console.log('Oops errors!'));
  }


  const columns = [
    {
      title: formatMessage({ id: 'core.Service_name', defaultMessage: 'Service' }),
      dataIndex: 'name',
      key: 'name',
      width: '50%',
    },
    {
      title: formatMessage({ id: 'core.Rate', defaultMessage: 'Rate' }),
      dataIndex: 'rate',
      key: 'rate',
      align: 'center',
      render: (text, record) => record.metadata.rate_jobj?.rate,
    },
    {
      title: formatMessage({ id: 'core.Quantity', defaultMessage: 'Quantity' }),
      dataIndex: 'quantity',
      key: 'quantity',
      align: 'center',
      render: (text, record) => record.usage?.quantity,
    },
    {
      title: formatMessage({ id: 'core.Amount', defaultMessage: 'Amount' }),
      dataIndex: 'amount',
      key: 'amount',
      align: 'center',
    },
  ];

function printValues(obj) {
    for(var k in obj) {
        if(depthOf(obj[k]) > 1) {
    //        console.log("obj[k]: ", obj[k]);
    //        console.log("Depth: ", depthOf(obj[k]));
            printValues(obj[k]);
        } else {
            console.log(obj[k]);
        };
    }
};

function depthOf(object) {
    var level = 1;
    for(var key in object) {
        if (!object.hasOwnProperty(key)) continue;

        if(typeof object[key] == 'object'){
            var depth = depthOf(object[key]) + 1;
            level = Math.max(depth, level);
        }
    }
    return level;
}

  return (
    <Drawer
      title={
            <b style={{ color: settings.primaryColor }}>
              {formatMessage({
                id: 'core.Rates',
                defaultMessage: 'Rates',
              })}
            </b>
      }
      width={isSmallDevice ? '100%' : '50%'}
      placement="right"
      onClose={onRatesDrawerClose}
      visible={isRatesDrawerVisible}
    >

	  <Fragment>

      {actionData ?
	          <Collapse defaultActiveKey={['1']} accordion>
          <Panel
            header={formatMessage({
              id: 'core.ServicesPack',
              defaultMessage: 'Services pack',
            })}
            key="1"
          >
            <Card hoverable className={styles.card} {...cardProps} key="cntoperations">
              <Card.Meta
                description={
			'Hello1'
                }
              />
            </Card>
          </Panel>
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
                    dataSource={[]}
                    columns={columns}
                    pagination={false}
                    showHeader
                    size="small"
                  />
                }
              />
            </Card>
          </Panel>
        </Collapse>

      : null}


      {actionData ?
      <ReactJson src={actionData} {...reactJsonProps} />
      : <SyncOutlined spin />}

	  </Fragment>
    </Drawer>
  );
};

export default connect(({ settings, kz_account, child_account, brt_child_account }) => ({
  settings,
  kz_account,
  child_account,
  brt_child_account,
}))(ContainerActionDrawer);
