import { zbrts } from '@/pages/brt-portal/services/zbrt';
import styles from '@/pages/brt-portal/style.less';
import { cardProps } from '@/pages/brt-portal/utils/props';
import { branchEndObjects } from '@/pages/brt-portal/utils/subroutine';
import { Card, Collapse, Spin, Table } from 'antd';
import numeral from 'numeral';
import { useEffect, useState } from 'react';
import { connect, useIntl } from 'umi';
import ServicesPackCollapse from './ServicesPackCollapse';
import StorageServicesCollapse from './StorageServicesCollapse';

const { Panel } = Collapse;

const RatesDrawerAccordion = (props) => {
  const [rates, setRates] = useState(false);
  const [servicesPack, setServicesPack] = useState([]);
  const [craneOperations, setCraneOperations] = useState([]);
  const [loadDischargeOperations, setLoadDischargeOperations] = useState([]);
  const [terminalStorageServices, setTerminalStorageServices] = useState([]);
  const [customsStorageServices, setCustomsStorageServices] = useState([]);
  const [transportationServices, setTransportationServices] = useState([]);
  const [otherServices, setOtherServices] = useState([]);
  const [waggonTerminalParkingServices, setWaggonTerminalParkingServices] = useState([]);
  const [contrailersServices, setContrailersServices] = useState([]);
  const [repairServices, setRepairServices] = useState([]);

  const { kz_account, child_account, brt_child_account, onServiceSelect, rowCN, show_all_rates } =
    props;

  const { formatMessage } = useIntl();

  useEffect(() => {
    if (kz_account.data) {
      //   if (child_account.data) {
      setRates(false);
      zbrts({
        account_id: child_account?.data?.id ? child_account.data.id : kz_account.data.id,
        doc_id: 'zbrt_rates',
        method: 'GET',
      })
        .then((resp) => {
          console.log('zbrts ERATES resp: ', resp);
          console.log(
            'zbrts ERATES branch: ',
            branchEndObjects(resp.data?.services_pack, [])?.slice(),
          );
          setRates(resp.data);
          if (
            window.location.pathname.includes('cnts') ||
            window.location.pathname.includes('containers_lookup') ||
            show_all_rates
          ) {
            setServicesPack(branchEndObjects(resp.data?.services_pack, []).slice());
          } else {
            setServicesPack(
              branchEndObjects(resp.data?.services_pack, [])
                .slice()
                .filter((serv_obj) => serv_obj.not_ktk_service),
            );
          }
          if (
            window.location.pathname.includes('cnts') ||
            window.location.pathname.includes('containers_lookup') ||
            show_all_rates
          ) {
            setCraneOperations(branchEndObjects(resp.data?.crane_operations, []).slice());
          } else {
            setCraneOperations(
              branchEndObjects(resp.data?.crane_operations, [])
                .slice()
                .filter((serv_obj) => serv_obj.not_ktk_service),
            );
          }
          if (
            window.location.pathname.includes('cnts') ||
            window.location.pathname.includes('containers_lookup') ||
            show_all_rates
          ) {
            setLoadDischargeOperations(branchEndObjects(resp.data?.load_discharge_prr, []).slice());
          } else {
            setLoadDischargeOperations(
              branchEndObjects(resp.data?.load_discharge_prr, [])
                .slice()
                .filter((serv_obj) => serv_obj.not_ktk_service),
            );
          }
          if (
            window.location.pathname.includes('cnts') ||
            window.location.pathname.includes('containers_lookup') ||
            show_all_rates
          ) {
            setTerminalStorageServices(branchEndObjects(resp.data?.storage_services, []).slice());
          } else {
            setTerminalStorageServices(
              branchEndObjects(resp.data?.storage_services, [])
                .slice()
                .filter((serv_obj) => serv_obj.not_ktk_service),
            );
          }
          if (
            window.location.pathname.includes('cnts') ||
            window.location.pathname.includes('containers_lookup') ||
            show_all_rates
          ) {
            setCustomsStorageServices(branchEndObjects(resp.data?.svh_services, []).slice());
          } else {
            setCustomsStorageServices(
              branchEndObjects(resp.data?.svh_services, [])
                .slice()
                .filter((serv_obj) => serv_obj.not_ktk_service),
            );
          }
          if (
            window.location.pathname.includes('cnts') ||
            window.location.pathname.includes('containers_lookup') ||
            show_all_rates
          ) {
            setTransportationServices(
              branchEndObjects(resp.data?.transportation_services, []).slice(),
            );
          } else {
            setTransportationServices(
              branchEndObjects(resp.data?.transportation_services, [])
                .slice()
                .filter((serv_obj) => serv_obj.not_ktk_service),
            );
          }
          if (
            window.location.pathname.includes('cnts') ||
            window.location.pathname.includes('containers_lookup') ||
            show_all_rates
          ) {
            setOtherServices(branchEndObjects(resp.data?.other_services, []).slice());
          } else {
            setOtherServices(
              branchEndObjects(resp.data?.other_services, [])
                .slice()
                .filter((serv_obj) => serv_obj.not_ktk_service),
            );
          }
          if (
            window.location.pathname.includes('cnts') ||
            window.location.pathname.includes('containers_lookup') ||
            show_all_rates
          ) {
            setWaggonTerminalParkingServices(
              branchEndObjects(resp.data?.waggon_terminal_parking, []).slice(),
            );
          } else {
            setWaggonTerminalParkingServices(
              branchEndObjects(resp.data?.waggon_terminal_parking, [])
                .slice()
                .filter((serv_obj) => serv_obj.not_ktk_service),
            );
          }
          if (
            window.location.pathname.includes('cnts') ||
            window.location.pathname.includes('containers_lookup') ||
            show_all_rates
          ) {
            setContrailersServices(branchEndObjects(resp.data?.contrailers, []).slice());
          } else {
            setContrailersServices(
              branchEndObjects(resp.data?.contrailers, [])
                .slice()
                .filter((serv_obj) => serv_obj.not_ktk_service),
            );
          }
          if (
            window.location.pathname.includes('cnts') ||
            window.location.pathname.includes('containers_lookup') ||
            show_all_rates
          ) {
            setRepairServices(branchEndObjects(resp.data?.repair_operations_service, []).slice());
          } else {
            setRepairServices(
              branchEndObjects(resp.data?.repair_operations_service, [])
                .slice()
                .filter((serv_obj) => serv_obj.not_ktk_service),
            );
          }
        })
        .catch(() => console.log('Oops errors!'));
      //    }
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

  const items = [];
  let key = 0;
  if (servicesPack?.length > 0) {
    const item = {
      key: key + 1,
      label:
        key +
        1 +
        '. ' +
        formatMessage({
          id: 'core.ServicesPack',
          defaultMessage: 'Services pack',
        }),
      children: (
        <Card hoverable className={styles.card} {...cardProps} key="cntoperations">
          <Card.Meta
            description={
              <ServicesPackCollapse
                spRates={rates?.services_pack}
                columns={columns}
                onServiceSelect={onServiceSelect}
                rowCN={rowCN}
              />
            }
          />
        </Card>
      ),
    };
    key++;
    items.push(item);
  }

  if (craneOperations?.length > 0) {
    const item = {
      key: key + 1,
      label:
        key +
        1 +
        '. ' +
        formatMessage({
          id: 'core.CraneOperations',
          defaultMessage: 'Crane operations',
        }),
      children: (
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
                onRow={(record) => {
                  return {
                    onClick: () => {
                      onServiceSelect(record);
                    },
                  };
                }}
                rowClassName={rowCN === 'cursorpointer' ? () => styles.cursorpointer : null}
              />
            }
          />
        </Card>
      ),
    };
    key++;
    items.push(item);
  }

  if (loadDischargeOperations?.length > 0) {
    const item = {
      key: key + 1,
      label:
        key +
        1 +
        '. ' +
        formatMessage({
          id: 'core.LoadDischargeOperations',
          defaultMessage: 'Loading and unloading operations',
        }),
      children: (
        <Card hoverable className={styles.card} {...cardProps} key="loaddischargeoperations">
          <Card.Meta
            description={
              <Table
                rowKey={(record) => record.nomenclature_key}
                dataSource={loadDischargeOperations}
                columns={columns}
                pagination={false}
                showHeader
                size="small"
                onRow={(record) => {
                  return {
                    onClick: () => {
                      onServiceSelect(record);
                    },
                  };
                }}
                rowClassName={rowCN === 'cursorpointer' ? () => styles.cursorpointer : null}
              />
              //   <LoadDischargeOperationsCollapse
              //     stRates={rates?.load_discharge_prr}
              //     columns={columns}
              //     onServiceSelect={onServiceSelect}
              //     rowCN={rowCN}
              //   />
            }
          />
        </Card>
      ),
    };
    key++;
    items.push(item);
  }

  if (terminalStorageServices?.length > 0) {
    const item = {
      key: key + 1,
      label:
        key +
        1 +
        '. ' +
        formatMessage({
          id: 'core.StorageServices',
          defaultMessage: 'Storage services',
        }),
      children: (
        <Card hoverable className={styles.card} {...cardProps} key="cntstorservices">
          <Card.Meta
            description={
              <StorageServicesCollapse
                stRates={rates?.storage_services}
                columns={columns}
                onServiceSelect={onServiceSelect}
                rowCN={rowCN}
              />
            }
          />
        </Card>
      ),
    };
    key++;
    items.push(item);
  }

  if (customsStorageServices?.length > 0) {
    const item = {
      key: key + 1,
      label:
        key +
        1 +
        '. ' +
        formatMessage({
          id: 'core.CustomsStorageServices',
          defaultMessage: 'Customs storage services',
        }),
      children: (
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
                onRow={(record) => {
                  return {
                    onClick: () => {
                      onServiceSelect(record);
                    },
                  };
                }}
                rowClassName={rowCN === 'cursorpointer' ? () => styles.cursorpointer : null}
              />
            }
          />
        </Card>
      ),
    };
    key++;
    items.push(item);
  }

  if (transportationServices?.length > 0) {
    const item = {
      key: key + 1,
      label:
        key +
        1 +
        '. ' +
        formatMessage({
          id: 'core.TransportationServices',
          defaultMessage: 'Transportation services',
        }),
      children: (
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
                onRow={(record) => {
                  return {
                    onClick: () => {
                      onServiceSelect(record);
                    },
                  };
                }}
                rowClassName={rowCN === 'cursorpointer' ? () => styles.cursorpointer : null}
              />
            }
          />
        </Card>
      ),
    };
    key++;
    items.push(item);
  }

  if (otherServices?.length > 0) {
    const item = {
      key: key + 1,
      label:
        key +
        1 +
        '. ' +
        formatMessage({
          id: 'core.OtherServices',
          defaultMessage: 'Other services',
        }),
      children: (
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
                onRow={(record) => {
                  return {
                    onClick: () => {
                      onServiceSelect(record);
                    },
                  };
                }}
                rowClassName={rowCN === 'cursorpointer' ? () => styles.cursorpointer : null}
              />
            }
          />
        </Card>
      ),
    };
    key++;
    items.push(item);
  }

  if (waggonTerminalParkingServices?.length > 0) {
    const item = {
      key: key + 1,
      label:
        key +
        1 +
        '. ' +
        formatMessage({
          id: 'core.WaggonTerminalParkingServices',
          defaultMessage: 'Waggon Terminal Parking Services',
        }),
      children: (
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
                onRow={(record) => {
                  return {
                    onClick: () => {
                      onServiceSelect(record);
                    },
                  };
                }}
                rowClassName={rowCN === 'cursorpointer' ? () => styles.cursorpointer : null}
              />
            }
          />
        </Card>
      ),
    };
    key++;
    items.push(item);
  }

  if (contrailersServices?.length > 0) {
    const item = {
      key: key + 1,
      label:
        key +
        1 +
        '. ' +
        formatMessage({
          id: 'core.ContrailersServices',
          defaultMessage: 'Contrailers',
        }),
      children: (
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
                onRow={(record) => {
                  return {
                    onClick: () => {
                      onServiceSelect(record);
                    },
                  };
                }}
                rowClassName={rowCN === 'cursorpointer' ? () => styles.cursorpointer : null}
              />
            }
          />
        </Card>
      ),
    };
    key++;
    items.push(item);
  }

  if (repairServices?.length > 0) {
    const item = {
      key: key + 1,
      label:
        key +
        1 +
        '. ' +
        formatMessage({
          id: 'core.RepairServices',
          defaultMessage: 'Repair services',
        }),
      children: (
        <Card hoverable className={styles.card} {...cardProps} key="contrailers">
          <Card.Meta
            description={
              <Table
                rowKey={(record) => record.nomenclature_key}
                dataSource={repairServices}
                columns={columns}
                pagination={false}
                showHeader
                size="small"
                onRow={(record) => {
                  return {
                    onClick: () => {
                      onServiceSelect(record);
                    },
                  };
                }}
                rowClassName={rowCN === 'cursorpointer' ? () => styles.cursorpointer : null}
              />
            }
          />
        </Card>
      ),
    };
    key++;
    items.push(item);
  }

  return rates ? (
    <Collapse accordion items={items} />
  ) : (
    <div className="centerspin">
      <Spin size="large" />
    </div>
  );
};

export default connect(({ kz_account, child_account, brt_child_account }) => ({
  kz_account,
  child_account,
  brt_child_account,
}))(RatesDrawerAccordion);
