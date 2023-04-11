import styles from '@/pages/onnet-portal/core/style.less';
import { cardProps } from '@/pages/onnet-portal/core/utils/props';
import { branchEndObjects } from '@/pages/onnet-portal/core/utils/subroutine';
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

  return (
    <Collapse accordion>
      <Panel
        header={formatMessage({
          id: 'core.WeightCalculationMethod',
          defaultMessage: 'Weight calculation method',
        })}
        key="331"
      >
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
      </Panel>

      <Panel
        header={formatMessage({
          id: 'core.VolumeCalculationMethod',
          defaultMessage: 'Volume calculation method',
        })}
        key="332"
      >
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
      </Panel>

      <Panel
        header={formatMessage({
          id: 'core.SharePercentageCalculation',
          defaultMessage: 'Share percentage calculation method',
        })}
        key="333"
      >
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
      </Panel>
    </Collapse>
  );
};

export default LoadDischargeOperationsCollapse;
