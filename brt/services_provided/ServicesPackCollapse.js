import styles from '@/pages/brt-portal/style.less';
import { cardProps } from '@/pages/brt-portal/utils/props';
import { branchEndObjects } from '@/pages/brt-portal/utils/subroutine';
import { Card, Collapse, Table } from 'antd';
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

  const item11 = {
    key: '11',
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
    ),
  };

  const item12 = {
    key: '12',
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
    ),
  };

  const items1 = [item11, item12];

  const item1 = {
    key: '1',
    label: formatMessage({
      id: 'core.OnContainerTrainArrival',
      defaultMessage: 'On container train arrival',
    }),
    children: (
      <Card hoverable className={styles.card} {...cardProps} key="arrivalcntset">
        <Card.Meta
          description={
            <Collapse accordion items={items1} />
          }
        />
      </Card>
    ),
  };

  const item21 = {
    key: '21',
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
    ),
  };

  const item22 = {
    key: '22',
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
    ),
  };

  const items2 = [item21, item22];

  const item2 = {
    key: '2',
    label: formatMessage({
      id: 'core.OnContainerTrainDeparture',
      defaultMessage: 'On container train departure',
    }),
    children: (
      <Card hoverable className={styles.card} {...cardProps} key="departuresetservices">
        <Card.Meta
          description={
            <Collapse accordion items={items2} />
          }
        />
      </Card>
    ),
  };

  const item31 = {
    key: '31',
    label: formatMessage({
      id: 'core.General-purposeCnts',
      defaultMessage: 'General-purpose containers',
    }),
    children: (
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
    ),
  };

  const item32 = {
    key: '32',
    label: formatMessage({
      id: 'core.SpecializedCnts',
      defaultMessage: 'Specialized containers',
    }),
    children: (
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
    ),
  };

  const items3 = [item31, item32];

  const item3 = {
    key: '3',
    label: formatMessage({
      id: 'core.OnWagonGroupArrival',
      defaultMessage: 'On wagon group arrival',
    }),
    children: (
      <Card hoverable className={styles.card} {...cardProps} key="wagonarrivalcntset">
        <Card.Meta
          description={
            <Collapse accordion items={items3} />
          }
        />
      </Card>
    ),
  };

  const item41 = {
    key: '41',
    label: formatMessage({
      id: 'core.General-purposeCnts',
      defaultMessage: 'General-purpose containers',
    }),
    children: (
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
    ),
  };

  const item42 = {
    key: '42',
    label: formatMessage({
      id: 'core.SpecializedCnts',
      defaultMessage: 'Specialized containers',
    }),
    children: (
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
    ),
  };

  const items4 = [item41, item42];

  const item4 = {
    key: '4',
    label: formatMessage({
      id: 'core.OnWagonGroupDeparture',
      defaultMessage: 'On wagon group departure',
    }),
    children: (
      <Card hoverable className={styles.card} {...cardProps} key="wagondeparturesetservices">
        <Card.Meta
          description={
            <Collapse accordion items={items4} />              
          }
        />
      </Card>
    ),
  };

  const item51 = {
    key: '51',
    label: formatMessage({
      id: 'core.General-purposeCnts',
      defaultMessage: 'General-purpose containers',
    }),
    children: (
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
    ),
  };

  const item52 = {
    key: '52',
    label: formatMessage({
      id: 'core.SpecializedCnts',
      defaultMessage: 'Specialized containers',
    }),
    children: (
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
    ),
  };

  const items5 = [item51, item52];

  const item5 = {
    key: '5',
    label: formatMessage({
      id: 'core.OnlyAutomobileServicePack',
      defaultMessage: 'Only automobile service pack',
    }),
    children: (
      <Card hoverable className={styles.card} {...cardProps} key="onlyautosetservices">
        <Card.Meta
          description={
            <Collapse accordion items={items5} />
          }
        />
      </Card>
    ),
  };

  const item61 = {
    key: '61',
    label: formatMessage({
      id: 'core.General-purposeCnts',
      defaultMessage: 'General-purpose containers',
    }),
    children: (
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
    ),
  };

  const item62 = {
    key: '62',
    label: formatMessage({
      id: 'core.SpecializedCnts',
      defaultMessage: 'Specialized containers',
    }),
    children: (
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
    ),
  };

  const items6 = [item61, item62];

  const item6 = {
    key: '6',
    label: formatMessage({
      id: 'core.WagonExportDepartureServicePack',
      defaultMessage: 'По отправлению в составе контейнерного поезда на экспорт/реэкспорт',
    }),
    children: (
      <Card hoverable className={styles.card} {...cardProps} key="wagonexportdeparture">
        <Card.Meta
          description={
            <Collapse accordion items={items6} />
          }
        />
      </Card>
    ),
  };
  
  const item71 = {
    key: '71',
    label: formatMessage({
      id: 'core.General-purposeCnts',
      defaultMessage: 'General-purpose containers',
    }),
    children: (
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
    ),
  };

  const item72 = {
    key: '72',
    label: formatMessage({
      id: 'core.SpecializedCnts',
      defaultMessage: 'Specialized containers',
    }),
    children: (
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
    ),
  };

  const items7 = [item71, item72];

  const item7 = {
    key: '7',
    label: formatMessage({
      id: 'core.WagonPreAgreedArrival',
      defaultMessage: 'По прибытию, по предварительно согласованной заявке',
    }),
    children: (
      <Card hoverable className={styles.card} {...cardProps} key="wagonpreagreedarrivalservices">
        <Card.Meta
          description={
            <Collapse accordion items={items7} />
          }
        />
      </Card>
    ),
  };

  const items = [item1, item2, item3, item4, item5, item6, item7];

  return (
    <Collapse accordion items={items}/>
  );
};

export default ServicesPackSubCollapse;
