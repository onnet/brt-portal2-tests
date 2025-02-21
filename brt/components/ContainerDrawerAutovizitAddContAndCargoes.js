import styles from '@/pages/brt-portal/style.less';
import { cardProps } from '@/pages/brt-portal/utils/props';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  MinusCircleOutlined,
  PlusCircleOutlined,
} from '@ant-design/icons';
import {
  Button,
  Card,
  Col,
  Row,
  Space,
  Table,
} from 'antd';
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { connect, useIntl } from 'umi';
import Map from '../../utils/map1';
//import { useEffect, useRef, useState } from 'react';

const AddContainerOrCargoes = (props) => {
  console.log(props);
  const {
    cntCardDisplay,
    cntSelectedData,
    cntTableDisplay,
    crgCardDisplay,
    crgSelectedData,
    crgTableDisplay,
    selectedApplication,
    selectedCnt,
    selectedCrg,
    setIsBRTCargoesDrawerAutovizitVisible,
    setIsBRTContainersDrawerAutovizitVisible,
    applicationState,
    stateList,
    child_account,
  } = props;

  const { formatMessage } = useIntl();
  const [disabled, setDisabled] = useState(false);
  /*
Запрос -клиент создает, нажимает сохранить -менеджер видит новую заявку, проверяет и подтверждает стоимость перевозки

2. В работе – заявка направлена клиенту на подтверждение стоимости перевозки.

3. Подтверждена – менеджер ищет перевозчика и вносит данные на водителя (или предлагает другую дату , меняет дату доставки и вносит данные на водителя)

4. Выполняется- данные на водителя появляются в таблице клиента, далее в ходе выполнения при необходимости менеджер дополняет данными о простое и доп. Адресе стоимость перевозки пересчитывается и направляется клиенту на согласование (в течении дня, данные водителя могут манятся после подтверждения заявки)

5. Выполнена- подтверждено клиентом факт перевозки и доп. расходы

6. Закрыта – выставлены и оплачены счета на перевозку, акты сдачи и ТН предоставлены.

7. Отменена заказчиком- если после 15 часов этого дня клиент отменяет заявку, ему прилетает 23.р(сумма условна , может быть другая)

8. На доработке
*/

  useEffect(() => {
    if (stateList.includes(applicationState)) {
      setDisabled(true);
    }
  }, [applicationState]);

  const downtimeOptions = [
    {
      value: 0,
      label: '0',
      key: '0',
    },
    {
      value: 1,
      label: '1',
      key: '1',
    },
    {
      value: 2,
      label: '2',
      key: '2',
    },
    {
      value: 3,
      label: '3',
      key: '3',
    },
    {
      value: 4,
      label: '4',
      key: '4',
    },
    {
      value: 5,
      label: '5',
      key: '5',
    },
  ];

  const carOptions = [
    {
      value: 'truck',
      label: 'Truck',
      key: 'truck',
    },
    {
      value: 'driving',
      label: 'Car',
      key: 'driving',
    },
  ];

  const carLengthOptions = [
    {
      value: '40',
      label: '40',
      key: '40',
    },
    {
      value: '20',
      label: '20',
      key: '20',
    },
  ];

/*  formItems.setFieldsValue({
    deliveryMode: 'truck',
    truckWeight: truckWeight,
    truckLength: truckLength,
    timeStart: timeStart !== '' ? dayjs(timeStart) : null,
    downtimePoint1: downtimePoint1,
    downtimePoint2: downtimePoint2,
    downtimePoint3: downtimePoint3,
    downtimePoint4: downtimePoint4,
    contactNamePoint1: contactNamePoint1,
    contactNamePoint2: contactNamePoint2,
    contactNamePoint3: contactNamePoint3,
    contactNamePoint4: contactNamePoint4,
    contactPhonePoint1: contactPhonePoint1,
    contactPhonePoint2: contactPhonePoint2,
    contactPhonePoint3: contactPhonePoint3,
    contactPhonePoint4: contactPhonePoint4,
    income: income,
    comment: comment,
  });
*/

  return (
      <Space
        direction="vertical"
        style={{
          width: '100%',
          minWidth: 200,
        }}
      >
        <Row gutter={24}>
          <Col span={24}>
            <Card
              hoverable
              className={styles.card}
              {...cardProps}
              style={{ display: cntCardDisplay }}
            >
              <Space direction="vertical">
                {child_account.data ? (
                  <Space.Compact>
                    <Button
                      type="primary"
                      style={{ height: 40 }}
                      hidden={selectedApplication?.id ? true : false}
                      onClick={() => {
                        setIsBRTContainersDrawerAutovizitVisible(true);
                      }}
                    >
                      {
                        //    onClick={setContainersState}>
                      }
                      {formatMessage({
                        id: 'core.Autovizit.add_container',
                        defaultMessage: 'Add Container',
                      })}
                    </Button>
                  </Space.Compact>
                ) : (
                  <></>
                )}
                <Table
                  style={{ display: cntTableDisplay }}
                  dataSource={cntSelectedData}
                  columns={selectedCnt}
                  pagination={false}
                  size="small"
                />
              </Space>
            </Card>
          </Col>
          <Col span={24}>
            <Card
              hoverable
              className={styles.card}
              {...cardProps}
              style={{ display: crgCardDisplay }}
            >
              <Space direction="vertical">
                {child_account.data ? (
                  <Space.Compact>
                    <Button
                      type="primary"
                      style={{ height: 40 }}
                      hidden={selectedApplication?.id ? true : false}
                      onClick={() => {
                        setIsBRTCargoesDrawerAutovizitVisible(true);
                      }}
                    >
                      {
                        //    onClick={setContainersState}>
                      }
                      {formatMessage({
                        id: 'core.Autovizit.add_cargoes',
                        defaultMessage: 'Add Cargoes',
                      })}
                    </Button>
                  </Space.Compact>
                ) : (
                  <></>
                )}
                <Table
                  style={{ display: crgTableDisplay }}
                  dataSource={crgSelectedData}
                  columns={selectedCrg}
                  pagination={false}
                  size="small"
                />
              </Space>
            </Card>
          </Col>
        </Row>
      </Space>
    //    ),
    //  };

    //  const items = [item1];

    //  return (
    //    <Tabs type="card" items={items} />
  );
};

export default connect(({ settings, kz_account, child_account }) => ({
  settings,
  kz_account,
  child_account,
}))(AddContainerOrCargoes);
