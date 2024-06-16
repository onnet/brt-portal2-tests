import styles from '@/pages/brt-portal/style.less';
import { cardProps } from '@/pages/brt-portal/utils/props';
import { branchEndObjects } from '@/pages/brt-portal/utils/subroutine';
import { Card, Collapse, Table } from 'antd';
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
  
  const item11 = {
    key: "11",
    label: formatMessage({
      id: 'core.General-purposeCnts',
      defaultMessage: 'General-purpose containers',
    }),
    children: (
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
    )
  }

  const item12 = {
    key: "12",
    label: formatMessage({
      id: 'core.SpecializedCnts',
      defaultMessage: 'Specialized containers',
    }),
    children: (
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
    )
  }
    const items1 = [item11, item12]


  const item1 = {
    key: "1",
    label: formatMessage({
      id: 'core.OnArrival',
      defaultMessage: 'On arrival',
    }),
    children: (
      <Card hoverable className={styles.card} {...cardProps} key="arrivalcntset">
          <Card.Meta
            description={
              <Collapse accordion items={items1} />
            }
          />
        </Card>
    )
  };

  const item21 = {
    key: "21",
    label: formatMessage({
      id: 'core.General-purposeCnts',
      defaultMessage: 'General-purpose containers',
    }),
    children: (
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
    )
  }

  const item22 = {
    key: "22",
    label: formatMessage({
      id: 'core.SpecializedCnts',
      defaultMessage: 'Specialized containers',
    }),
    children: (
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
    )
  }
    const items2 = [item21, item22]

  const item2 = {
    key: "2",
    label: formatMessage({
      id: 'core.OnDeparture',
      defaultMessage: 'On departure',
    }),
    children: (
      <Card hoverable className={styles.card} {...cardProps} key="arrivalcntset">
        <Card.Meta
          description={
            <Collapse accordion items={items2} />
          }
        />
      </Card>
    )
  };

  const item333 = {
    key: "333",
    label: formatMessage({
      id: 'core.AutoOnly',
      defaultMessage: 'Auto only',
    }),
    children: (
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
    )
  };
     
  const item444 = {
    key: "444",
    label: formatMessage({
      id: 'core.AnyDirection',
      defaultMessage: 'Any Direction',
    }),
    children: (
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
    )
  };

  const items = [item1, item2, item333, item444]

  return (
    <Collapse accordion items={items}>
      
    </Collapse>
  );
};

export default StorageServicesCollapse;
