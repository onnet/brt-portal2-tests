import { branchEndObjects } from '@/pages/onnet-portal/core/utils/subroutine';
import { Card, Collapse, Table } from 'antd';
import styles from '@/pages/onnet-portal/core/style.less';
import { cardProps } from '@/pages/onnet-portal/core/utils/props';
import { useEffect, useState } from 'react';
import { useIntl } from 'umi';

const { Panel } = Collapse;

const StorageServicesCollapse = (props) => {
  const { stRates, columns, onServiceSelect, rowCN } = props;

  const [onArrivalGeneral, setOnArrivalGeneral] = useState([]);
  const [onArrivalSpecial, setOnArrivalSpecial] = useState([]);
  const [onDepartureGeneral, setOnDepartureGeneral] = useState([]);
  const [onDepartureSpecial, setOnDepartureSpecial] = useState([]);
  const [onAutoOnly, setOnAutoOnly] = useState([]);
  const [onAnyDirection, setOnAnyDirection] = useState([]);

  const { formatMessage } = useIntl();

  useEffect(() => {
    setOnArrivalGeneral(branchEndObjects(stRates?.arrival?.general_cnt, []).slice());
    setOnArrivalSpecial(branchEndObjects(stRates?.arrival?.special_cnt, []).slice());
    setOnDepartureGeneral(branchEndObjects(stRates?.departure?.general_cnt, []).slice());
    setOnDepartureSpecial(branchEndObjects(stRates?.departure?.special_cnt, []).slice());
    setOnAutoOnly(branchEndObjects(stRates?.only_automobile, []).slice());
    setOnAnyDirection(branchEndObjects(stRates?.any_direction, []).slice());
  }, [stRates]);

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
                          onRow={(record) => {
                            return {
                              onClick: () => {
                                if (typeof onServiceSelect === 'function') {
                                  onServiceSelect(record);
                                }
                              },
                            };
                          }}
                          rowClassName={
                            rowCN === 'cursorpointer' ? () => styles.cursorpointer : null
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
                          onRow={(record) => {
                            return {
                              onClick: () => {
                                if (typeof onServiceSelect === 'function') {
                                  onServiceSelect(record);
                                }
                              },
                            };
                          }}
                          rowClassName={
                            rowCN === 'cursorpointer' ? () => styles.cursorpointer : null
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
                          onRow={(record) => {
                            return {
                              onClick: () => {
                                if (typeof onServiceSelect === 'function') {
                                  onServiceSelect(record);
                                }
                              },
                            };
                          }}
                          rowClassName={
                            rowCN === 'cursorpointer' ? () => styles.cursorpointer : null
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
                          onRow={(record) => {
                            return {
                              onClick: () => {
                                if (typeof onServiceSelect === 'function') {
                                  onServiceSelect(record);
                                }
                              },
                            };
                          }}
                          rowClassName={
                            rowCN === 'cursorpointer' ? () => styles.cursorpointer : null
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
          id: 'core.AutoOnly',
          defaultMessage: 'Auto only',
        })}
        key="333"
      >
        <Card hoverable className={styles.card} {...cardProps} key="autoonlypanel">
          <Card.Meta
            description={
              <Table
                rowKey={(record) => record.nomenclature_key}
                dataSource={onAutoOnly}
                columns={columns}
                pagination={false}
                showHeader
                size="small"
                onRow={(record) => {
                  return {
                    onClick: () => {
                      if (typeof onServiceSelect === 'function') {
                        onServiceSelect(record);
                      }
                    },
                  };
                }}
                rowClassName={rowCN === 'cursorpointer' ? () => styles.cursorpointer : null}
              />
            }
          />
        </Card>
      </Panel>
      <Panel
        header={formatMessage({
          id: 'core.AnyDirection',
          defaultMessage: 'Any Direction',
        })}
        key="444"
      >
        <Card hoverable className={styles.card} {...cardProps} key="anydirectionpanel">
          <Card.Meta
            description={
              <Table
                rowKey={(record) => record.nomenclature_key}
                dataSource={onAnyDirection}
                columns={columns}
                pagination={false}
                showHeader
                size="small"
                onRow={(record) => {
                  return {
                    onClick: () => {
                      if (typeof onServiceSelect === 'function') {
                        onServiceSelect(record);
                      }
                    },
                  };
                }}
                rowClassName={rowCN === 'cursorpointer' ? () => styles.cursorpointer : null}
              />
            }
          />
        </Card>
      </Panel>
    </Collapse>
  );
};

export default StorageServicesCollapse;
