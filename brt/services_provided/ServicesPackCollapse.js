import { branchEndObjects } from '@/pages/onnet-portal/core/utils/subroutine';
import { Card, Collapse, Table } from 'antd';
import styles from '@/pages/onnet-portal/core/style.less';
import { cardProps } from '@/pages/onnet-portal/core/utils/props';
import { useEffect, useState } from 'react';
import { useIntl } from 'umi';

const { Panel } = Collapse;

const ServicesPackSubCollapse = (props) => {
  const { spRates, columns, onServiceSelect, rowCN } = props;

  const [onArrivalGeneral, setOnArrivalGeneral] = useState([]);
  const [onArrivalSpecial, setOnArrivalSpecial] = useState([]);
  const [onDepartureGeneral, setOnDepartureGeneral] = useState([]);
  const [onDepartureSpecial, setOnDepartureSpecial] = useState([]);

  const [onGroupArrivalGeneral, setOnGroupArrivalGeneral] = useState([]);
  const [onGroupArrivalSpecial, setOnGroupArrivalSpecial] = useState([]);
  const [onGroupDepartureGeneral, setOnGroupDepartureGeneral] = useState([]);
  const [onGroupDepartureSpecial, setOnGroupDepartureSpecial] = useState([]);

  const [onlyAutoGeneral, setOnlyAutoGeneral] = useState([]);
  const [onlyAutoSpecial, setOnlyAutoSpecial] = useState([]);

  const [wagonExportDdepartureGeneral, setWagonExportDdepartureGeneral] = useState([]);
  const [wagonExportDdepartureSpecial, setWagonExportDdepartureSpecial] = useState([]);

  const [wagonPreAgreedArrivalGeneral, setWagonPreAgreedArrivalGeneral] = useState([]);
  const [wagonPreAgreedArrivalSpecial, setWagonPreAgreedArrivalSpecial] = useState([]);

  const [wagonNonAgreedArrivalGeneral, setWagonNonAgreedArrivalGeneral] = useState([]);
  const [wagonNonAgreedArrivalSpecial, setWagonNonAgreedArrivalSpecial] = useState([]);

  const [other, setOther] = useState([]);

  const { formatMessage } = useIntl();

  useEffect(() => {
    setOnArrivalGeneral(branchEndObjects(spRates?.arrival?.general_cnt, []).slice());
    setOnArrivalSpecial(branchEndObjects(spRates?.arrival?.special_cnt, []).slice());
    setOnDepartureGeneral(branchEndObjects(spRates?.departure?.general_cnt, []).slice());
    setOnDepartureSpecial(branchEndObjects(spRates?.departure?.special_cnt, []).slice());

    setOnGroupArrivalGeneral(
      branchEndObjects(spRates?.wagon_group_arrival?.general_cnt, []).slice(),
    );
    setOnGroupArrivalSpecial(
      branchEndObjects(spRates?.wagon_group_arrival?.special_cnt, []).slice(),
    );
    setOnGroupDepartureGeneral(
      branchEndObjects(spRates?.wagon_group_departure?.general_cnt, []).slice(),
    );
    setOnGroupDepartureSpecial(
      branchEndObjects(spRates?.wagon_group_departure?.special_cnt, []).slice(),
    );

    setOnlyAutoGeneral(branchEndObjects(spRates?.only_automobile?.general_cnt, []).slice());
    setOnlyAutoSpecial(branchEndObjects(spRates?.only_automobile?.special_cnt, []).slice());

    setWagonExportDdepartureGeneral(
      branchEndObjects(spRates?.wagon_export_departure?.general_cnt, []).slice(),
    );
    setWagonExportDdepartureSpecial(
      branchEndObjects(spRates?.wagon_export_departure?.special_cnt, []).slice(),
    );

    setWagonPreAgreedArrivalGeneral(
      branchEndObjects(spRates?.wagon_pre_agreed_arrival?.general_cnt, []).slice(),
    );
    setWagonPreAgreedArrivalSpecial(
      branchEndObjects(spRates?.wagon_pre_agreed_arrival?.special_cnt, []).slice(),
    );

    setWagonNonAgreedArrivalGeneral(
      branchEndObjects(spRates?.wagon_non_agreed_arrival?.general_cnt, []).slice(),
    );
    setWagonNonAgreedArrivalSpecial(
      branchEndObjects(spRates?.wagon_non_agreed_arrival?.special_cnt, []).slice(),
    );

    setOther(branchEndObjects(spRates.other, []).slice());
  }, [spRates]);

  return (
    <Collapse accordion>
      <Panel
        header={formatMessage({
          id: 'core.OnContainerTrainArrival',
          defaultMessage: 'On container train arrival',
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
          id: 'core.OnContainerTrainDeparture',
          defaultMessage: 'On container train departure',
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
          id: 'core.OnWagonGroupArrival',
          defaultMessage: 'On wagon group arrival',
        })}
        key="3"
      >
        <Card hoverable className={styles.card} {...cardProps} key="wagonarrivalcntset">
          <Card.Meta
            description={
              <Collapse accordion>
                <Panel
                  header={formatMessage({
                    id: 'core.General-purposeCnts',
                    defaultMessage: 'General-purpose containers',
                  })}
                  key="31"
                >
                  <Card
                    hoverable
                    className={styles.card}
                    {...cardProps}
                    key="wagonarrivalcntsetgeneral"
                  >
                    <Card.Meta
                      description={
                        <Table
                          rowKey={(record) => record.nomenclature_key}
                          dataSource={onGroupArrivalGeneral}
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
                  key="32"
                >
                  <Card
                    hoverable
                    className={styles.card}
                    {...cardProps}
                    key="wagonarrivalcntsetspecial"
                  >
                    <Card.Meta
                      description={
                        <Table
                          rowKey={(record) => record.nomenclature_key}
                          dataSource={onGroupArrivalSpecial}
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
          id: 'core.OnWagonGroupDeparture',
          defaultMessage: 'On wagon group departure',
        })}
        key="4"
      >
        <Card hoverable className={styles.card} {...cardProps} key="wagondeparturesetservices">
          <Card.Meta
            description={
              <Collapse accordion>
                <Panel
                  header={formatMessage({
                    id: 'core.General-purposeCnts',
                    defaultMessage: 'General-purpose containers',
                  })}
                  key="41"
                >
                  <Card
                    hoverable
                    className={styles.card}
                    {...cardProps}
                    key="wagondeparturecntsetgeneral"
                  >
                    <Card.Meta
                      description={
                        <Table
                          rowKey={(record) => record.nomenclature_key}
                          dataSource={onGroupDepartureGeneral}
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
                  key="42"
                >
                  <Card
                    hoverable
                    className={styles.card}
                    {...cardProps}
                    key="wagondeparturecntsetspecial"
                  >
                    <Card.Meta
                      description={
                        <Table
                          rowKey={(record) => record.nomenclature_key}
                          dataSource={onGroupDepartureSpecial}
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
          id: 'core.OnlyAutomobileServicePack',
          defaultMessage: 'Only automobile service pack',
        })}
        key="5"
      >
        <Card hoverable className={styles.card} {...cardProps} key="onlyautosetservices">
          <Card.Meta
            description={
              <Collapse accordion>
                <Panel
                  header={formatMessage({
                    id: 'core.General-purposeCnts',
                    defaultMessage: 'General-purpose containers',
                  })}
                  key="51"
                >
                  <Card hoverable className={styles.card} {...cardProps} key="onlyautogeneralcnt">
                    <Card.Meta
                      description={
                        <Table
                          rowKey={(record) => record.nomenclature_key}
                          dataSource={onlyAutoGeneral}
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
                  key="52"
                >
                  <Card hoverable className={styles.card} {...cardProps} key="onlyautospecialcnt">
                    <Card.Meta
                      description={
                        <Table
                          rowKey={(record) => record.nomenclature_key}
                          dataSource={onlyAutoSpecial}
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
          id: 'core.WagonExportDepartureServicePack',
          defaultMessage: 'По отправлению в составе контейнерного поезда на экспорт/реэкспорт',
        })}
        key="6"
      >
        <Card hoverable className={styles.card} {...cardProps} key="wagonexportdeparture">
          <Card.Meta
            description={
              <Collapse accordion>
                <Panel
                  header={formatMessage({
                    id: 'core.General-purposeCnts',
                    defaultMessage: 'General-purpose containers',
                  })}
                  key="61"
                >
                  <Card
                    hoverable
                    className={styles.card}
                    {...cardProps}
                    key="wagonexportdeparturegeneralcnt"
                  >
                    <Card.Meta
                      description={
                        <Table
                          rowKey={(record) => record.nomenclature_key}
                          dataSource={wagonExportDdepartureGeneral}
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
                  key="62"
                >
                  <Card
                    hoverable
                    className={styles.card}
                    {...cardProps}
                    key="wagonexportdeparturespecialcnt"
                  >
                    <Card.Meta
                      description={
                        <Table
                          rowKey={(record) => record.nomenclature_key}
                          dataSource={wagonExportDdepartureSpecial}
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
          id: 'core.WagonPreAgreedArrival',
          defaultMessage: 'По прибытию, по предварительно согласованной заявке',
        })}
        key="7"
      >
        <Card hoverable className={styles.card} {...cardProps} key="wagonpreagreedarrivalservices">
          <Card.Meta
            description={
              <Collapse accordion>
                <Panel
                  header={formatMessage({
                    id: 'core.General-purposeCnts',
                    defaultMessage: 'General-purpose containers',
                  })}
                  key="71"
                >
                  <Card
                    hoverable
                    className={styles.card}
                    {...cardProps}
                    key="wagonpreagreedarrivalservicesgeneralcnt"
                  >
                    <Card.Meta
                      description={
                        <Table
                          rowKey={(record) => record.nomenclature_key}
                          dataSource={wagonPreAgreedArrivalGeneral}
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
                  key="72"
                >
                  <Card
                    hoverable
                    className={styles.card}
                    {...cardProps}
                    key="wagonpreagreedarrivalservicesspecialcnt"
                  >
                    <Card.Meta
                      description={
                        <Table
                          rowKey={(record) => record.nomenclature_key}
                          dataSource={wagonPreAgreedArrivalSpecial}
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
    </Collapse>
  );
};

export default ServicesPackSubCollapse;
