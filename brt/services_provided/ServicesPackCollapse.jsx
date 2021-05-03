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
    rowCN,
  } = props;

  const [onArrivalGeneral, setOnArrivalGeneral] = useState([]);
  const [onArrivalSpecial, setOnArrivalSpecial] = useState([]);
  const [onDepartureGeneral, setOnDepartureGeneral] = useState([]);
  const [onDepartureSpecial, setOnDepartureSpecial] = useState([]);
  const [other, setOther] = useState([]);

  const { formatMessage } = useIntl();

  useEffect(() => {
    setOnArrivalGeneral(branchEndObjects(spRates?.arrival?.general_cnt, []).slice());
    setOnArrivalSpecial(branchEndObjects(spRates?.arrival?.special_cnt, []).slice());
    setOnDepartureGeneral(branchEndObjects(spRates?.departure?.general_cnt, []).slice());
    setOnDepartureSpecial(branchEndObjects(spRates?.departure?.special_cnt, []).slice());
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
        <Card hoverable className={styles.card} {...cardProps} key="arrivalcntset">
          <Card.Meta
            description={
              <Collapse accordion>
                <Panel
                  header={formatMessage({
                    id: 'core.General-purposeCnts',
                    defaultMessage: 'General-purpose containers',
                  })}
                  key="11"
                >
                  <Card hoverable className={styles.card} {...cardProps} key="arrivalcntsetgeneral">
                    <Card.Meta
                      description={
                        <Table
                          rowKey={(record) => record.nomenclature_key}
                          dataSource={onArrivalGeneral}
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
                          rowClassName={
                            rowCN == 'cursorpointer' ? () => styles.cursorpointer : null
                          }
                        />
                      }
                    />
                  </Card>
                </Panel>
                <Panel
                  header={formatMessage({
                    id: 'core.SpecializedCnts',
                    defaultMessage: 'Specialized containers',
                  })}
                  key="12"
                >
                  <Card hoverable className={styles.card} {...cardProps} key="arrivalcntsetspecial">
                    <Card.Meta
                      description={
                        <Table
                          rowKey={(record) => record.nomenclature_key}
                          dataSource={onArrivalSpecial}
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
                          rowClassName={
                            rowCN == 'cursorpointer' ? () => styles.cursorpointer : null
                          }
                        />
                      }
                    />
                  </Card>
                </Panel>
              </Collapse>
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
        <Card hoverable className={styles.card} {...cardProps} key="departuresetservices">
          <Card.Meta
            description={
              <Collapse accordion>
                <Panel
                  header={formatMessage({
                    id: 'core.General-purposeCnts',
                    defaultMessage: 'General-purpose containers',
                  })}
                  key="21"
                >
                  <Card
                    hoverable
                    className={styles.card}
                    {...cardProps}
                    key="departurecntsetgeneral"
                  >
                    <Card.Meta
                      description={
                        <Table
                          rowKey={(record) => record.nomenclature_key}
                          dataSource={onDepartureGeneral}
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
                          rowClassName={
                            rowCN == 'cursorpointer' ? () => styles.cursorpointer : null
                          }
                        />
                      }
                    />
                  </Card>
                </Panel>
                <Panel
                  header={formatMessage({
                    id: 'core.SpecializedCnts',
                    defaultMessage: 'Specialized containers',
                  })}
                  key="22"
                >
                  <Card
                    hoverable
                    className={styles.card}
                    {...cardProps}
                    key="departurecntsetspecial"
                  >
                    <Card.Meta
                      description={
                        <Table
                          rowKey={(record) => record.nomenclature_key}
                          dataSource={onDepartureSpecial}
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
                          rowClassName={
                            rowCN == 'cursorpointer' ? () => styles.cursorpointer : null
                          }
                        />
                      }
                    />
                  </Card>
                </Panel>
              </Collapse>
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
                rowClassName={rowCN == 'cursorpointer' ? () => styles.cursorpointer : null}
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
