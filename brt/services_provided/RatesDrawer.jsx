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

const RatesDrawer = (props) => {
  const [rates, setRates] = useState(false);
  const [servicesPack, setServicesPack] = useState([]);
  const [storageServices, setStorageServices] = useState([]);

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


    setRates(false);
    zbrts({
      account_id: child_account.data.id,
      doc_id: "zbrt_rates",
      method: 'GET',
    })
      .then((resp) => {
        console.log('zbrts resp: ', resp);
        setRates(resp.data);
        console.log('zbrts printValues(resp.data?.services_pack): ', printValues(resp.data?.services_pack, []));
	setServicesPack(printValues(resp.data?.services_pack, []).slice());
        console.log('zbrts printValues(resp.data?.services_pack): ', printValues(resp.data?.storage_services, []));
	setStorageServices(printValues(resp.data?.storage_services, []).slice());
      })
      .catch(() => console.log('Oops errors!'));
      }
    }
  }, [kz_account, brt_child_account, child_account]);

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
      render: (text, record) => record.rate,
    },
  ];

function printValues(obj, acc) {
    for(var k in obj) {
        if(depthOf(obj[k]) > 1) {
          printValues(obj[k], acc);
        } else {
          if (obj[k].nomenclature_key) acc.push(obj[k]);
        };
    }
    return acc;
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
      width={isSmallDevice ? '100%' : '70%'}
      placement="right"
      onClose={onRatesDrawerClose}
      visible={isRatesDrawerVisible}
    >

	  <Fragment>

      {rates ?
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
                  <Table
                    rowKey={(record) => record.nomenclature_key}
                    dataSource={servicesPack}
                    columns={columns}
                    pagination={false}
                    showHeader
                    size="small"
                  />
                }
              />
            </Card>
          </Panel>
          <Panel
            header={formatMessage({
              id: 'core.StorageServices',
              defaultMessage: 'Storage services',
            })}
            key="2"
          >
            <Card hoverable className={styles.card} {...cardProps} key="cntservices">
              <Card.Meta
                description={
                  <Table
                    rowKey={(record) => record.nomenclature_key}
                    dataSource={storageServices}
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


      {rates ?
      <ReactJson src={servicesPack} {...reactJsonProps} />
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
}))(RatesDrawer);
