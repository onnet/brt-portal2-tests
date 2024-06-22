import styles from '@/pages/brt-portal/style.less';
import { cardProps } from '@/pages/brt-portal/utils/props';
import { branchEndObjects } from '@/pages/brt-portal/utils/subroutine';
import { Card, Collapse, Table } from 'antd';
import { useEffect, useState } from 'react';
import { useIntl } from 'umi';

const { Panel } = Collapse;

const LoadDischargeOperationsCollapse = (props) => {
  const { stRates, columns, onServiceSelect, rowCN } = props;

  const [onWeightCalculation, setOnWeightCalculation] = useState([]);
  const [onVolumetricCalculation, setOnVolumetricCalculation] = useState([]);
  const [onSharePercentageCalculation, setOnSharePercentageCalculation] = useState([]);

  const { formatMessage } = useIntl();

  useEffect(() => {
    setOnWeightCalculation(branchEndObjects(stRates?.weight_calculation, []).slice());
    setOnVolumetricCalculation(branchEndObjects(stRates?.volume_calculation, []).slice());
    setOnSharePercentageCalculation(
      branchEndObjects(stRates?.share_percentage_calculation, []).slice(),
    );
  }, [stRates]);
  
  const item1 = {
    key: "331",
    label: formatMessage({
      id: 'core.WeightCalculationMethod',
      defaultMessage: 'Weight calculation method',
    }),
    children: (
      <Card hoverable className={styles.card} {...cardProps} key="weightcalculation">
        <Card.Meta
          description={
            <Table
              rowKey={(record) => record.nomenclature_key}
              dataSource={onWeightCalculation}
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
    )
  };

  const item2 = {
    key: "332",
    label: formatMessage({
      id: 'core.VolumeCalculationMethod',
      defaultMessage: 'Volume calculation method',
    }),
    children: (
      <Card hoverable className={styles.card} {...cardProps} key="volume_calculation">
        <Card.Meta
          description={
            <Table
              rowKey={(record) => record.nomenclature_key}
              dataSource={onVolumetricCalculation}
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
    )
  };

  const item3 = {
    key: "333",
    label: formatMessage({
      id: 'core.SharePercentageCalculation',
      defaultMessage: 'Share percentage calculation method',
    }),
    children: (
      <Card hoverable className={styles.card} {...cardProps} key="share_percentage_calculation">
        <Card.Meta
          description={
            <Table
              rowKey={(record) => record.nomenclature_key}
              dataSource={onSharePercentageCalculation}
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
    )
  };
  
  const items=[item1, item2, item3];
  return (
    <Collapse accordion items={items} />
  );
};

export default LoadDischargeOperationsCollapse;
