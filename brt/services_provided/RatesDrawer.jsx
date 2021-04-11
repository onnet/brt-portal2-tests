import React, { useState, useEffect, Fragment } from 'react';
import ReactJson from 'react-json-view';
import * as _ from 'lodash';
import { useMediaQuery } from 'react-responsive';
import numeral from 'numeral';
import { useIntl, connect } from 'umi';
import { Drawer, Collapse, Card, Table } from 'antd';
import { SyncOutlined } from '@ant-design/icons';
import { zbrts } from '@/pages/brt-portal/services/zbrt';
import { reactJsonProps } from 'onnet-portal/core/utils/props';
import { cardProps } from 'onnet-portal/core/utils/props';
import styles from 'onnet-portal/core/style.less';
import { branchEndObjects } from '@/pages/onnet-portal/core/utils/subroutine';
import ServicesPackCollapse from './ServicesPackCollapse';
import StorageServicesCollapse from './StorageServicesCollapse';

const { Panel } = Collapse;

const RatesDrawer = (props) => {
  const [rates, setRates] = useState(false);
  const [craneOperations, setCraneOperations] = useState([]);
  const [customsStorageServices, setCustomsStorageServices] = useState([]);
  const [transportationServices, setTransportationServices] = useState([]);
  const [otherServices, setOtherServices] = useState([]);
  const [waggonTerminalParkingServices, setWaggonTerminalParkingServices] = useState([]);
  const [contrailersServices, setContrailersServices] = useState([]);

  const {
    settings,
    kz_account,
    child_account,
    brt_child_account,
    onRatesDrawerClose,
    onServiceSelect,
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
          doc_id: 'zbrt_rates',
          method: 'GET',
        })
          .then((resp) => {
            console.log('zbrts resp: ', resp);
            setRates(resp.data);
            setCraneOperations(branchEndObjects(resp.data?.crane_operations, []).slice());
            setCustomsStorageServices(
              branchEndObjects(resp.data?.svh_services, []).slice(),
            );
            setTransportationServices(
              branchEndObjects(resp.data?.transportation_services, []).slice(),
            );
            setOtherServices(branchEndObjects(resp.data?.other_services, []).slice());
            setWaggonTerminalParkingServices(branchEndObjects(resp.data?.waggon_terminal_parking, []).slice());
            setContrailersServices(branchEndObjects(resp.data?.contrailers, []).slice());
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
      width={isSmallDevice ? '100%' : '70%'}
      placement="right"
      onClose={onRatesDrawerClose}
      visible={isRatesDrawerVisible}
    >
      {rates ? (
        <Collapse accordion>
          <Panel
            header={`1. ${formatMessage({
              id: 'core.ServicesPack',
              defaultMessage: 'Services pack',
            })}`}
            key="1"
          >
            <Card hoverable className={styles.card} {...cardProps} key="cntoperations">
              <Card.Meta
                description={
                  <ServicesPackCollapse
                    spRates={rates?.services_pack}
                    columns={columns}
                    onServiceSelect={onServiceSelect}
                  />
                }
              />
            </Card>
          </Panel>
          <Panel
            header={`2. ${formatMessage({
              id: 'core.CraneOperations',
              defaultMessage: 'Crane operations',
            })}`}
            key="2"
          >
            <Card hoverable className={styles.card} {...cardProps} key="craneoperations">
              <Card.Meta
                description={
                  <Table
                    rowKey={(record) => record.nomenclature_key}
                    dataSource={craneOperations}
                    columns={columns}
                    pagination={false}
                    showHeader
                    size="small"
                    onRow={(record, rowIndex) => {
                      return {
                        onClick: (event) => {
                          onServiceSelect(record);
                        },
                      };
                    }}
                    rowClassName={() => styles.cursorpointer}
                  />
                }
              />
            </Card>
          </Panel>
          <Panel
            header={`3. ${formatMessage({
              id: 'core.StorageServices',
              defaultMessage: 'Storage services',
            })}`}
            key="3"
          >
            <Card hoverable className={styles.card} {...cardProps} key="cntservices">
              <Card.Meta
                description={
                  <StorageServicesCollapse
                    stRates={rates?.storage_services}
                    columns={columns}
                    onServiceSelect={onServiceSelect}
                  />
                }
              />
            </Card>
          </Panel>
          <Panel
            header={`4. ${formatMessage({
              id: 'core.CustomsStorageServices',
              defaultMessage: 'Customs storage services',
            })}`}
            key="4"
          >
            <Card hoverable className={styles.card} {...cardProps} key="customsstorageservices">
              <Card.Meta
                description={
                  <Table
                    rowKey={(record) => record.nomenclature_key}
                    dataSource={customsStorageServices}
                    columns={columns}
                    pagination={false}
                    showHeader
                    size="small"
                    onRow={(record, rowIndex) => {
                      return {
                        onClick: (event) => {
                          onServiceSelect(record);
                        },
                      };
                    }}
                    rowClassName={() => styles.cursorpointer}
                  />
                }
              />
            </Card>
          </Panel>
          <Panel
            header={`5. ${formatMessage({
              id: 'core.TransportationServices',
              defaultMessage: 'Transportation services',
            })}`}
            key="5"
          >
            <Card hoverable className={styles.card} {...cardProps} key="transportationservices">
              <Card.Meta
                description={
                  <Table
                    rowKey={(record) => record.nomenclature_key}
                    dataSource={transportationServices}
                    columns={columns}
                    pagination={false}
                    showHeader
                    size="small"
                    onRow={(record, rowIndex) => {
                      return {
                        onClick: (event) => {
                          onServiceSelect(record);
                        },
                      };
                    }}
                    rowClassName={() => styles.cursorpointer}
                  />
                }
              />
            </Card>
          </Panel>
          <Panel
            header={`6. ${formatMessage({
              id: 'core.OtherServices',
              defaultMessage: 'Other services',
            })}`}
            key="6"
          >
            <Card hoverable className={styles.card} {...cardProps} key="otherservices">
              <Card.Meta
                description={
                  <Table
                    rowKey={(record) => record.nomenclature_key}
                    dataSource={otherServices}
                    columns={columns}
                    pagination={false}
                    showHeader
                    size="small"
                    onRow={(record, rowIndex) => {
                      return {
                        onClick: (event) => {
                          onServiceSelect(record);
                        },
                      };
                    }}
                    rowClassName={() => styles.cursorpointer}
                  />
                }
              />
            </Card>
          </Panel>
          <Panel
            header={`7. ${formatMessage({
              id: 'core.WaggonTerminalParkingServices',
              defaultMessage: 'Waggon Terminal Parkin gServices',
            })}`}
            key="7"
          >
            <Card hoverable className={styles.card} {...cardProps} key="waggon_terminal_parking">
              <Card.Meta
                description={
                  <Table
                    rowKey={(record) => record.nomenclature_key}
                    dataSource={waggonTerminalParkingServices}
                    columns={columns}
                    pagination={false}
                    showHeader
                    size="small"
                    onRow={(record, rowIndex) => {
                      return {
                        onClick: (event) => {
                          onServiceSelect(record);
                        },
                      };
                    }}
                    rowClassName={() => styles.cursorpointer}
                  />
                }
              />
            </Card>
          </Panel>
          <Panel
            header={`8. ${formatMessage({
              id: 'core.ContrailersServices',
              defaultMessage: 'Contrailers',
            })}`}
            key="8"
          >
            <Card hoverable className={styles.card} {...cardProps} key="contrailers">
              <Card.Meta
                description={
                  <Table
                    rowKey={(record) => record.nomenclature_key}
                    dataSource={contrailersServices}
                    columns={columns}
                    pagination={false}
                    showHeader
                    size="small"
                    onRow={(record, rowIndex) => {
                      return {
                        onClick: (event) => {
                          onServiceSelect(record);
                        },
                      };
                    }}
                    rowClassName={() => styles.cursorpointer}
                  />
                }
              />
            </Card>
          </Panel>
        </Collapse>
      ) : null}
    </Drawer>
  );
};

export default connect(({ settings, kz_account, child_account, brt_child_account }) => ({
  settings,
  kz_account,
  child_account,
  brt_child_account,
}))(RatesDrawer);
