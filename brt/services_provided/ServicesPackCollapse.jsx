import React, { useState, useEffect, Fragment } from 'react';
import * as _ from 'lodash';
import { useIntl, connect } from 'umi';
import { Collapse, Card, Table } from 'antd';
import { cardProps } from 'onnet-portal/core/utils/props';
import styles from 'onnet-portal/core/style.less';
import { branchEndObjects } from '@/pages/onnet-portal/core/utils/subroutine';

const { Panel } = Collapse;

const ServicesPackSubCollapse = (props) => {
  const {
    settings,
    kz_account,
    child_account,
    brt_child_account,
    spRates,
    columns,
    onServiceSelect,
  } = props;

  const [onArrival, setOnArrival] = useState([]);
  const [onDeparture, setOnDeparture] = useState([]);
  const [other, setOther] = useState([]);

  const { formatMessage } = useIntl();

  useEffect(() => {
    setOnArrival(branchEndObjects(spRates.arrival, []).slice());
    setOnDeparture(branchEndObjects(spRates.departure, []).slice());
    setOther(branchEndObjects(spRates.other, []).slice());
  }, [spRates]);

  return (
    <Collapse accordion>
      <Panel
        header={formatMessage({
          id: 'core.OnArrival',
          defaultMessage: 'On arrival',
        })}
        key="1"
      >
        <Card hoverable className={styles.card} {...cardProps} key="cntoperations">
          <Card.Meta
            description={
              <Table
                rowKey={(record) => record.nomenclature_key}
                dataSource={onArrival}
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
        header={formatMessage({
          id: 'core.OnDeparture',
          defaultMessage: 'On departure',
        })}
        key="2"
      >
        <Card hoverable className={styles.card} {...cardProps} key="cntservices">
          <Card.Meta
            description={
              <Table
                rowKey={(record) => record.nomenclature_key}
                dataSource={onDeparture}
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
        header={formatMessage({
          id: 'core.OtherServices',
          defaultMessage: 'Other services',
        })}
        key="3"
      >
        <Card hoverable className={styles.card} {...cardProps} key="sp_other_services">
          <Card.Meta
            description={
              <Table
                rowKey={(record) => record.nomenclature_key}
                dataSource={other}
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
  );
};

export default connect(({ settings, kz_account, child_account, brt_child_account }) => ({
  settings,
  kz_account,
  child_account,
  brt_child_account,
}))(ServicesPackSubCollapse);
