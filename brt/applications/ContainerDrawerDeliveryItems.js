import styles from '@/pages/brt-portal/style.less';
import { cardProps } from '@/pages/brt-portal/utils/props';
import {
  dateToGregorian,
  gregorianToDate,
  validatePhoneNumberField,
} from '@/pages/brt-portal/utils/subroutine';
import { MinusCircleOutlined, PlusCircleOutlined } from '@ant-design/icons';
import {
  AutoComplete,
  Button,
  Card,
  Checkbox,
  Col,
  DatePicker,
  Flex,
  Form,
  Input,
  Row,
  Select,
  Space,
  Steps,
  Table,
  theme,
} from 'antd';
import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { useEffect, useState } from 'react';
import { connect, useIntl } from 'umi';
import Map from '../../utils/map1';
import LMDeliveryStepConfirmOrder from './LMDeliveryStepConfirmOrder';
import LMDeliveryStepConfirmPrice from './LMDeliveryStepConfirmPrice';
import LMDeliveryStepConfirmRoute from './LMDeliveryStepConfirmRoute';
import LMDeliveryStepConfirmWeight from './LMDeliveryStepConfirmWeight';
import LMDChomboDeliveryOrder from './LMDChomboDeliveryOrder';
import LMDeliveryStepDeliveryOrderInProgress from './LMDeliveryStepDeliveryOrderInProgress';
import ChomboDeliveryStatusCard from './ChomboDeliveryStatusCard';
import ChomboDeliveryStatusCard2 from './ChomboDeliveryStatusCard2';

const ContainerDrawerDeliveryItems = (props) => {
  console.log(props);
  const {
    formItems,
    addressChange,
    autoCompleteDisabled1,
    autoCompleteDisabled2,
    autoCompleteDisabled3,
    autoCompleteDisabled4,
    autoCompleteOptions1,
    autoCompleteOptions2,
    autoCompleteOptions3,
    autoCompleteOptions4,
    autoCompleteValue1,
    autoCompleteValue2,
    autoCompleteValue3,
    autoCompleteValue4,
    cntCardDisplay,
    cntSelectedData,
    cntTableDisplay,
    comment,
    contactNamePoint1,
    contactNamePoint2,
    contactNamePoint3,
    contactNamePoint4,
    contactPhonePoint1,
    contactPhonePoint2,
    contactPhonePoint3,
    contactPhonePoint4,
    crgCardDisplay,
    crgSelectedData,
    crgTableDisplay,
    deliveryCalc,
    deliveryMode,
    downtimePoint1,
    downtimePoint2,
    downtimePoint3,
    downtimePoint4,
    isPoint1TlcBR,
    isPoint2TlcBR,
    isPoint3TlcBR,
    isPoint4TlcBR,
    income,
    onAutoCompleteSelect,
    onApplicationSave,
    point1,
    point2,
    point3,
    point2Visible,
    point3Visible,
    point4,
    route,
    routes,
    routeShow,
    selectedApplication,
    selectedCnt,
    selectedCrg,
    setAutoCompleteDisabled1,
    setAutoCompleteDisabled2,
    setAutoCompleteDisabled3,
    setAutoCompleteDisabled4,
    setAutoCompleteValue1,
    setAutoCompleteValue2,
    setAutoCompleteValue3,
    setAutoCompleteValue4,
    setAvoidTolls,
    setComment,
    setContactNamePoint1,
    setContactNamePoint2,
    setContactNamePoint3,
    setContactNamePoint4,
    setContactPhonePoint1,
    setContactPhonePoint2,
    setContactPhonePoint3,
    setContactPhonePoint4,
    //  setDeliveryMode,
    setDowntimePoint1,
    setDowntimePoint2,
    setDowntimePoint3,
    setDowntimePoint4,
    setIncome,
    setIsBRTCargoesDrawerDeliveryVisible,
    setIsBRTContainersDrawerDeliveryVisible,
    setIsPoint1TlcBR,
    setIsPoint2TlcBR,
    setIsPoint3TlcBR,
    setIsPoint4TlcBR,
    setPoint1,
    setPoint2,
    setPoint2Visible,
    setPoint3,
    setPoint3Visible,
    setPoint4,
    setRouteShow,
    setTimeStart,
    setTruckLength,
    setTruckWeight,
    terminalBRFull,
    terminalPoint,
    terminalPointM,
    timeStart,
    truckLength,
    truckWeight,
    child_account,
    applicationState,
    calculateResultShow,
    setCalculateResultShow,
    managerConfirmedPrice,
    setManagerConfirmedPrice,
    userConfirmedPrice,
    setUserConfirmedPrice,
    stateList,
  } = props;

  const { Step } = Steps;

  const { formatMessage } = useIntl();
  const [disabled, setDisabled] = useState(false);

  const [current, setCurrent] = useState(0);
  const [maxStepEditable, setMaxStepEditable] = useState(0);
  const [isStepsEditable, setIsStepsEditable] = useState(true);

  const defineCurrentStep = () => {
    if (selectedApplication?.selected_delivery_service) {
      setCurrent(5);
      setMaxStepEditable(5);
      setIsStepsEditable(false);
      return;
    }

    console.log('defineCurrentStep current: ', current);
    console.log('defineCurrentStep applicationState: ', applicationState);
    switch (applicationState) {
      case 'weight_to_confirm':
        setCurrent(0);
        setMaxStepEditable(0);
        break;
      case 'weight_confirmed':
        setCurrent(1);
        setMaxStepEditable(1);
        break;
      case 'route_confirmed':
        setCurrent(2);
        setMaxStepEditable(2);
        break;
      case 'price_confirmed':
        setCurrent(3);
        setMaxStepEditable(3);
        break;
      case 'order_confirmed':
        setCurrent(4);
        setMaxStepEditable(4);
        break;
      case 'request_sent_to_delivery_service':
        setCurrent(5);
        setMaxStepEditable(5);
        break;
      case 'processing':
        setCurrent(5);
        setMaxStepEditable(5);
        setIsStepsEditable(false);
        break;
      case 'application_cancelled':
        setCurrent(6);
        setMaxStepEditable(6);
        setIsStepsEditable(false);
        break;
      case 'application_finished':
        setCurrent(6);
        setMaxStepEditable(6);
        setIsStepsEditable(false);
        break;
      default:
        setCurrent(0);
        setMaxStepEditable(0);
    }
    console.log('defineCurrentStep current: ', current);
    console.log('defineCurrentStep maxStepEditable: ', maxStepEditable);
  };

  const onStepClick = (index) => {
    // allow navigation only to previous steps (index < current) or to the same
    if (!isStepsEditable) return;
    if (index <= maxStepEditable) {
      setCurrent(index);
    }
  };

  const stepsEditable = () => {
    !selectedApplication?.selected_delivery_service;
  };

  const { token } = theme.useToken();

  const steps = [
    {
      title: `${formatMessage({
        id: 'core.ManagerConfirmWeightLength',
        defaultMessage: 'Confirm Weight / Length',
      })} (${truckWeight} tons / ${truckLength} ft)`,
      content: <LMDeliveryStepConfirmWeight {...props} />,
    },
    {
      title: formatMessage({
        id: 'core.transport_services.RouteCalc',
        defaultMessage: 'Route calculation',
      }),
      content: <LMDeliveryStepConfirmRoute {...props} />,
    },
    {
      title: formatMessage({
        id: 'core.ManagerConfirmPrice',
        defaultMessage: 'Confirm price',
      }),
      content: <LMDeliveryStepConfirmPrice {...props} />,
    },
    {
      title: formatMessage({
        id: 'core.UserConfirmPrice',
        defaultMessage: 'Confirm order',
      }),
      content: <LMDeliveryStepConfirmOrder {...props} />,
    },
    {
      title: formatMessage({
        id: 'core.transport_services.TTDeliveryRequest',
        defaultMessage: 'Send order',
      }),
      content: (
        <LMDChomboDeliveryOrder sesctedApplicationId={selectedApplication?.id} {...props} />
      ),
    },
    {
      title: formatMessage({
        id: 'core.transport_services.Request_in_propgress',
        defaultMessage: 'Request in propgress',
      }),
      content: (
        <LMDeliveryStepDeliveryOrderInProgress
          sesctedApplicationId={selectedApplication?.id}
          {...props}
        />
      ),
    },
    {
      title: formatMessage({
        id: 'core.transport_services.Request_finished',
        defaultMessage: 'Request is completed',
      }),
      content: ( 
        <ChomboDeliveryStatusCard2
          sesctedApplicationId={selectedApplication?.id}
          {...props}
        /> ),
  //    content: ( applicationState === 'application_cancelled' ?
  //      <ChomboDeliveryStatusCard2
  //        sesctedApplicationId={selectedApplication?.id}
  //        {...props}
  //      />
//	      :
//        <ChomboDeliveryStatusCard2
//          sesctedApplicationId={selectedApplication?.id}
//          {...props}
//        />
//      ),
    },
  ];

  const contentStyle = {
    lineHeight: '260px',
    textAlign: 'center',
    color: token.colorTextTertiary,
    backgroundColor: token.colorFillAlter,
    borderRadius: token.borderRadiusLG,
    border: `1px dashed ${token.colorBorder}`,
    marginTop: 16,
  };

  dayjs.extend(utc);
  dayjs.extend(timezone);
  dayjs.extend(duration);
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

    defineCurrentStep();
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

  useEffect(() => {
  formItems.setFieldsValue({
    deliveryMode: 'truck',
    truckWeight: truckWeight,
    truckLength: truckLength,
    timeStart:
      timeStart !== ''
        ? Number.isInteger(timeStart)
          ? dayjs(gregorianToDate(timeStart)).tz('Europe/Moscow')
          : dayjs(timeStart)
        : null,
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
}, [

  formItems,
  truckWeight,
  truckLength,
  timeStart,
  downtimePoint1,
  downtimePoint2,
  downtimePoint3,
  downtimePoint4,
  contactNamePoint1,
  contactNamePoint2,
  contactNamePoint3,
  contactNamePoint4,
  contactPhonePoint1,
  contactPhonePoint2,
  contactPhonePoint3,
  contactPhonePoint4,
  income,
  comment,
]);

  console.log('timeStart: ', timeStart);
  const date_now = dayjs();

  return (
      <Space
        direction="vertical"
        style={{
          width: '100%',
          minWidth: 200,
        }}
      >
          {selectedApplication?.id && (
        <Row gutter={24}>
            <Col span={24}>
              <Card hoverable className={styles.card} {...cardProps}>
                <Flex justify="space-around" align="center">
                  <span width="30%">
                    <Steps direction="vertical" current={current}>
                      {steps.map((s, i) => (
                        <Step
                          key={s.title}
                          title={s.title}
                          onClick={() => onStepClick(i)}
                          style={{
                            cursor: isStepsEditable
                              ? i <= maxStepEditable
                                ? 'pointer'
                                : 'default'
                              : 'default',
                          }}
                        />
                      ))}
                    </Steps>
                  </span>
                  <span width="70%">
                    <Flex wrap gap="large" align="center" justify="space-around">
                      {steps[current].content}
                    </Flex>
                  </span>
                </Flex>
              </Card>
            </Col>
	  </Row>
          )}
    <Form form={formItems}>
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
                        setIsBRTContainersDrawerDeliveryVisible(true);
                      }}
                    >
                      {
                        //    onClick={setContainersState}>
                      }
                      {formatMessage({
                        id: 'core.Delivery.add_container',
                        defaultMessage: 'Add Container',
                      })}
                    </Button>
                  </Space.Compact>
                ) : null}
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
                        setIsBRTCargoesDrawerDeliveryVisible(true);
                      }}
                    >
                      {
                        //    onClick={setContainersState}>
                      }
                      {formatMessage({
                        id: 'core.Delivery.add_cargoes',
                        defaultMessage: 'Add Cargoes',
                      })}
                    </Button>
                  </Space.Compact>
                ) : null}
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
          <Col span={24}>
            <Card hoverable className={styles.card} {...cardProps}>
              <Space
                direction="vertical"
                style={{ width: '100%', marginTop: 10, display: 'flex' }}
                size="middle"
              >
                <div>
                  {formatMessage({
                    id: 'core.delivery.start_point',
                    defaultMessage: 'Container delivery address',
                  })}
                </div>
                <Flex wrap justify="space-between" align="center">
                  <AutoComplete
                    value={autoCompleteValue1}
                    options={autoCompleteOptions1}
                    style={{
                      width: 'calc(100% - 170px)',
                      minWidth: 200,
                    }}
                    onSelect={(text, option) => {
                      onAutoCompleteSelect(text, option, 1);
                    }}
                    onSearch={(text) => addressChange(text, 1)}
                    onChange={(text) => setAutoCompleteValue1(text)}
                    placeholder={formatMessage({
                      id: 'core.delivery.start_point',
                      defaultMessage: 'Container delivery address',
                    })}
                    disabled={autoCompleteDisabled1 || (autoCompleteDisabled1 && disabled)}
                  />
                  <Checkbox
                    onChange={(e) => {
                      console.log('point1 is TLCBR: ', e.target.checked);
                      if (e.target.checked) {
                        setPoint1({
                          value: terminalBRFull,
                          ll: terminalPoint,
                          llm: terminalPointM,
                        });
                        setAutoCompleteValue1(terminalBRFull);
                        setAutoCompleteDisabled1(true);
                      } else {
                        setPoint1({ value: '', ll: '', llm: '' });
                        setAutoCompleteValue1('');
                        setAutoCompleteDisabled1(false);
                      }
                      setIsPoint1TlcBR(e.target.checked);
                    }}
                    checked={isPoint1TlcBR}
                    disabled={disabled}
                  >
                    Terminal BR
                  </Checkbox>
                  {point2Visible !== 'none' ? null : (
                    <Button
                      onClick={() => {
                        setPoint2Visible('block');
                      }}
                      icon={<PlusCircleOutlined />}
                    />
                  )}
                </Flex>
                {!isPoint1TlcBR ? (
                  <Flex wrap justify="space-between" align="center">
                    <Space direction="vertical" style={{ width: '40%' }}>
                      {formatMessage({
                        id: 'core.Delivery_contact_name',
                        defaultMessage: 'Contact Name',
                      })}
                      <Form.Item
                        name="contactNamePoint1"
                        rules={[
                          {
                            required: true,
                            message: 'Please, enter the name of the contact person!',
                          },
                        ]}
                      >
                        <Input
                          value={contactNamePoint1}
                          onChange={(e) => {
                            setContactNamePoint1(e.target.value);
                          }}
                          disabled={disabled}
                        />
                      </Form.Item>
                    </Space>
                    <Space direction="vertical" style={{ width: '40%' }}>
                      {formatMessage({
                        id: 'core.Delivery_contact_phone',
                        defaultMessage: 'Contact Phone',
                      })}
                      <Form.Item
                        name="contactPhonePoint1"
                        rules={[
                          {
                            required: true,
                            message: 'Please, enter the phone of the contact person!',
                          },
                          { validator: validatePhoneNumberField },
                        ]}
                      >
                        <Input
                          value={contactPhonePoint1}
                          onChange={(e) => {
                            setContactPhonePoint1(e.target.value);
                          }}
                          maxLength={11}
                          disabled={disabled}
                        />
                      </Form.Item>
                    </Space>
                    <Space direction="vertical" style={{ width: '20%' }}>
                      {formatMessage({
                        id: 'core.Delivery_downtime',
                        defaultMessage: 'Downtime',
                      })}
                      <Form.Item
                        name="downtimePoint1"
                        rules={[
                          {
                            required: true,
                            message: 'Please, enter waiting time!',
                          },
                        ]}
                      >
                        <Select
                          options={downtimeOptions}
                          onChange={(e) => {
                            console.log('DowntimePoint1: ', e);
                            setDowntimePoint1(e);
                          }}
                          value={downtimePoint1}
                          style={{ width: '100%' }}
                          disabled={disabled}
                        />
                      </Form.Item>
                    </Space>
                  </Flex>
                ) : null}
                <Form.Item
                  name="timeStart"
                  label={formatMessage({
                    id: 'core.Delivery_date',
                    defaultMessage: 'Date/Time',
                  })}
                  rules={[{ required: true, message: 'Please, enter Date/Time!' }]}
                  value={
                    timeStart !== ''
                      ? Number.isInteger(timeStart)
                        ? dayjs(gregorianToDate(timeStart)).tz('Europe/Moscow')
                        : dayjs(timeStart)
                      : null
                  }
                  //  getValueProps={(value) => ({ value: value ? Number.isInteger(value) ? dayjs(gregorianToDate(value)).tz('Europe/Moscow') : value : '' })}
                >
                  <DatePicker
                    // ref={refDatePicker}
                    format="YYYY-MM-DD HH:mm"
                    onChange={(date, dateString) => {
                      console.log('delivery_datetime: ', dateString);
                      console.log('delivery_date: ', dayjs.utc(date));
                      console.log('delivery_date_toDate(): ', dayjs.utc(date).toDate());
                      console.log(
                        'delivery_date_ToGregorian: ',
                        dateToGregorian(dayjs.utc(date).toDate()),
                      );
                      const time = new Date(dateString);
                      console.log(time.getTime() - Date.now());
                      if (time.getTime() - Date.now() > 43200) {
                        const offset = (new Date().getTimezoneOffset() / 60) * -1;
                        console.log('TimeStart:', timeStart);
                        console.log('Offset: ', offset);
                        if (timeStart === '') {
                          //  dayjs().add(dayjs.duration({'days' : 1}))
                          console.log(
                            'Set Offset',
                            dayjs
                              .utc(date)
                              .add(dayjs.duration({ hour: offset - 3 }))
                              .toDate(),
                          );
                          setTimeStart(
                            dateToGregorian(
                              dayjs
                                .utc(date)
                                .add(dayjs.duration({ hour: offset - 3 }))
                                .toDate(),
                            ),
                          );
                        } else {
                          console.log('No set offset');
                          setTimeStart(dateToGregorian(dayjs.utc(date).toDate()));
                        }
                      } else {
                        setTimeStart('');
                        formItems.setFieldValue('timeStart', '');
                        console.log(this);
                      }
                    }}
                    minDate={date_now.add(1, 'day')}
                    //    value={timeStart !== '' ?
                    //      Number.isInteger(timeStart) ? dayjs(gregorianToDate(timeStart)) : dayjs(timeStart) : null}
                    //    getValueProps={(value) => ({ value: value ? Number.isInteger(value) ? dayjs(gregorianToDate(value)) : value : '' })}
                    showTime={{ use12Hours: false }}
                    disabled={disabled}
                  />
                </Form.Item>
              </Space>
            </Card>
          </Col>
          <Col span={24}>
            {point2Visible === 'none' ? null : (
              <Card hoverable className={styles.card} {...cardProps}>
                <Space direction="vertical" style={{ width: '100%', marginTop: 15 }}>
                  <div>
                    {formatMessage({
                      id: 'core.delivery.middle_point_1',
                      defaultMessage: 'Unloading/loading address of cargo',
                    })}
                  </div>
                  <Flex wrap justify="space-between" align="center">
                    <AutoComplete
                      value={autoCompleteValue2}
                      options={autoCompleteOptions2}
                      style={{
                        width: 'calc(100% - 200px)',
                        minWidth: 200,
                      }}
                      onSelect={(text, option) => {
                        onAutoCompleteSelect(text, option, 2);
                      }}
                      onSearch={(text) => addressChange(text, 2)}
                      onChange={(text) => setAutoCompleteValue2(text)}
                      placeholder={formatMessage({
                        id: 'core.delivery.middle_point_1',
                        defaultMessage: 'Unloading/loading address of cargo',
                      })}
                      disabled={autoCompleteDisabled2 || (autoCompleteDisabled2 && disabled)}
                    />
                    <Checkbox
                      onChange={(e) => {
                        console.log('point1 is TLCBR: ', e.target.checked);
                        if (e.target.checked) {
                          setPoint2({
                            value: terminalBRFull,
                            ll: terminalPoint,
                            llm: terminalPointM,
                          });
                          setAutoCompleteValue2(terminalBRFull);
                          setAutoCompleteDisabled2(true);
                        } else {
                          setPoint2({ value: '', ll: '', llm: '' });
                          setAutoCompleteValue2('');
                          setAutoCompleteDisabled2(false);
                        }
                        setIsPoint2TlcBR(e.target.checked);
                      }}
                      checked={isPoint2TlcBR}
                      disabled={disabled}
                    >
                      Terminal BR
                    </Checkbox>
                    <Button
                      onClick={() => {
                        setPoint2Visible('none');
                        setAutoCompleteValue2('');
                        setIsPoint2TlcBR(false);
                        setPoint3Visible('none');
                        setAutoCompleteValue3('');
                        setIsPoint3TlcBR(false);
                      }}
                      icon={<MinusCircleOutlined />}
                      disabled={disabled}
                    />
                    {point3Visible !== 'none' ? null : (
                      <Button
                        onClick={() => {
                          setPoint3Visible('block');
                        }}
                        icon={<PlusCircleOutlined />}
                        disabled={disabled}
                      />
                    )}
                  </Flex>
                  {!isPoint2TlcBR ? (
                    <Flex wrap justify="space-between" align="center">
                      <Space direction="vertical" style={{ width: '40%' }}>
                        {formatMessage({
                          id: 'core.Delivery_contact_name',
                          defaultMessage: 'Contact Name',
                        })}
                        <Form.Item
                          name="contactNamePoint2"
                          rules={[
                            {
                              required: true,
                              message: 'Please, enter the name of the contact person!',
                            },
                          ]}
                        >
                          <Input
                            value={contactNamePoint2}
                            onChange={(e) => {
                              setContactNamePoint2(e.target.value);
                            }}
                            disabled={disabled}
                          />
                        </Form.Item>
                      </Space>
                      <Space direction="vertical" style={{ width: '40%' }}>
                        {formatMessage({
                          id: 'core.Delivery_contact_phone',
                          defaultMessage: 'Contact Phone',
                        })}
                        <Form.Item
                          name="contactPhonePoint2"
                          rules={[
                            {
                              required: true,
                              message: 'Please, enter the phone of the contact person!',
                            },
                            { validator: validatePhoneNumberField },
                          ]}
                        >
                          <Input
                            value={contactPhonePoint2}
                            onChange={(e) => {
                              setContactPhonePoint2(e.target.value);
                            }}
                            disabled={disabled}
                          />
                        </Form.Item>
                      </Space>
                      <Space direction="vertical" style={{ width: '20%' }}>
                        {formatMessage({
                          id: 'core.Delivery_downtime',
                          defaultMessage: 'Downtime',
                        })}
                        <Form.Item
                          name="downtimePoint2"
                          rules={[
                            {
                              required: true,
                              message: 'Please, enter waiting time!',
                            },
                          ]}
                        >
                          <Select
                            options={downtimeOptions}
                            onChange={(e) => {
                              console.log('DowntimePoint2: ', e);
                              setDowntimePoint2(e);
                            }}
                            value={downtimePoint2}
                            style={{ width: '100%' }}
                            disabled={disabled}
                          />
                        </Form.Item>
                      </Space>
                    </Flex>
                  ) : null}
                </Space>
              </Card>
            )}
          </Col>
          <Col span={24}>
            {point3Visible === 'none' ? null : (
              <Card hoverable className={styles.card} {...cardProps}>
                <Space direction="vertical" style={{ width: '100%', marginTop: 15 }}>
                  <div>
                    {formatMessage({
                      id: 'core.delivery.middle_point_2',
                      defaultMessage: 'Unloading/loading address of cargo',
                    })}
                  </div>
                  <Flex wrap justify="space-between" align="center">
                    <AutoComplete
                      value={autoCompleteValue3}
                      options={autoCompleteOptions3}
                      style={{
                        width: 'calc(100% - 200px)',
                        minWidth: 200,
                      }}
                      onSelect={(text, option) => {
                        onAutoCompleteSelect(text, option, 3);
                      }}
                      onSearch={(text) => addressChange(text, 3)}
                      onChange={(text) => setAutoCompleteValue3(text)}
                      placeholder={formatMessage({
                        id: 'core.delivery.middle_point_2',
                        defaultMessage: 'Unloading/loading address of cargo',
                      })}
                      disabled={autoCompleteDisabled3 || (autoCompleteDisabled3 && disabled)}
                    />
                    <Checkbox
                      onChange={(e) => {
                        console.log('point1 is TLCBR: ', e.target.checked);
                        if (e.target.checked) {
                          setPoint3({
                            value: terminalBRFull,
                            ll: terminalPoint,
                            llm: terminalPointM,
                          });
                          setAutoCompleteValue3(terminalBRFull);
                          setAutoCompleteDisabled3(true);
                        } else {
                          setPoint3({ value: '', ll: '', llm: '' });
                          setAutoCompleteValue3('');
                          setAutoCompleteDisabled3(false);
                        }
                        setIsPoint3TlcBR(e.target.checked);
                      }}
                      checked={isPoint3TlcBR}
                      disabled={disabled}
                    >
                      Terminal BR
                    </Checkbox>
                    <Button
                      onClick={() => {
                        setPoint3Visible('none');
                        setAutoCompleteValue3('');
                        setIsPoint3TlcBR(false);
                      }}
                      icon={<MinusCircleOutlined />}
                      disabled={disabled}
                    />
                  </Flex>
                  {!isPoint3TlcBR ? (
                    <Flex wrap justify="space-between" align="center">
                      <Space direction="vertical" style={{ width: '40%' }}>
                        {formatMessage({
                          id: 'core.Delivery_contact_name',
                          defaultMessage: 'Contact Name',
                        })}
                        <Form.Item
                          name="contactNamePoint3"
                          rules={[
                            {
                              required: true,
                              message: 'Please, enter the name of the contact person!',
                            },
                          ]}
                        >
                          <Input
                            value={contactNamePoint3}
                            onChange={(e) => {
                              setContactNamePoint3(e.target.value);
                            }}
                            disabled={disabled}
                          />
                        </Form.Item>
                      </Space>
                      <Space direction="vertical" style={{ width: '40%' }}>
                        {formatMessage({
                          id: 'core.Delivery_contact_phone',
                          defaultMessage: 'Contact Phone',
                        })}
                        <Form.Item
                          name="contactPhonePoint3"
                          rules={[
                            {
                              required: true,
                              message: 'Please, enter the phone of the contact person!',
                            },
                            { validator: validatePhoneNumberField },
                          ]}
                        >
                          <Input
                            value={contactPhonePoint3}
                            onChange={(e) => {
                              setContactPhonePoint3(e.target.value);
                            }}
                            disabled={disabled}
                          />
                        </Form.Item>
                      </Space>
                      <Space direction="vertical" style={{ width: '20%' }}>
                        {formatMessage({
                          id: 'core.Delivery_downtime',
                          defaultMessage: 'Downtime',
                        })}
                        <Form.Item
                          name="downtimePoint3"
                          rules={[
                            {
                              required: true,
                              message: 'Please, enter waiting time!',
                            },
                          ]}
                        >
                          <Select
                            options={downtimeOptions}
                            onChange={(e) => {
                              console.log('DowntimePoint3: ', e);
                              setDowntimePoint3(e);
                            }}
                            value={downtimePoint3}
                            style={{ width: '100%' }}
                            disabled={disabled}
                          />
                        </Form.Item>
                      </Space>
                    </Flex>
                  ) : null}
                </Space>
              </Card>
            )}
          </Col>
          <Col span={24}>
            <Card hoverable className={styles.card} {...cardProps}>
              <Space direction="vertical" style={{ width: '100%', marginTop: 15 }}>
                <div>
                  {formatMessage({
                    id: 'core.delivery.finish_point',
                    defaultMessage: 'Container delivery address',
                  })}
                </div>
                <Flex wrap justify="space-between" align="center">
                  <AutoComplete
                    value={autoCompleteValue4}
                    options={autoCompleteOptions4}
                    style={{
                      width: 'calc(100% - 170px)',
                      minWidth: 200,
                    }}
                    onSelect={(text, option) => {
                      onAutoCompleteSelect(text, option, 4);
                    }}
                    onSearch={(text) => addressChange(text, 4)}
                    onChange={(text) => setAutoCompleteValue4(text)}
                    placeholder={formatMessage({
                      id: 'core.delivery.finish_point',
                      defaultMessage: 'Container delivery address',
                    })}
                    disabled={autoCompleteDisabled4 || (autoCompleteDisabled4 && disabled)}
                  />
                  <Checkbox
                    onChange={(e) => {
                      console.log('point4 is TLCBR: ', e.target.checked);
                      if (e.target.checked) {
                        setPoint4({
                          value: terminalBRFull,
                          ll: terminalPoint,
                          llm: terminalPointM,
                        });
                        setAutoCompleteValue4(terminalBRFull);
                        setAutoCompleteDisabled4(true);
                      } else {
                        setPoint4({ value: '', ll: '', llm: '' });
                        setAutoCompleteValue4('');
                        setAutoCompleteDisabled4(false);
                      }
                      setIsPoint4TlcBR(e.target.checked);
                    }}
                    checked={isPoint4TlcBR}
                    disabled={disabled}
                  >
                    Terminal BR
                  </Checkbox>
                </Flex>
                {!isPoint4TlcBR ? (
                  <Flex wrap justify="space-between" align="center">
                    <Space direction="vertical" style={{ width: '40%' }}>
                      {formatMessage({
                        id: 'core.Delivery_contact_name',
                        defaultMessage: 'Contact Name',
                      })}
                      <Form.Item
                        name="contactNamePoint4"
                        rules={[
                          {
                            required: true,
                            message: 'Please, enter the name of the contact person!',
                          },
                        ]}
                      >
                        <Input
                          value={contactNamePoint4}
                          onChange={(e) => {
                            setContactNamePoint4(e.target.value);
                          }}
                          disabled={disabled}
                        />
                      </Form.Item>
                    </Space>
                    <Space direction="vertical" style={{ width: '40%' }}>
                      {formatMessage({
                        id: 'core.Delivery_contact_phone',
                        defaultMessage: 'Contact Phone',
                      })}
                      <Form.Item
                        name="contactPhonePoint4"
                        rules={[
                          {
                            required: true,
                            message: 'Please, enter the phone of the contact person!',
                          },
                          { validator: validatePhoneNumberField },
                        ]}
                      >
                        <Input
                          value={contactPhonePoint4}
                          onChange={(e) => {
                            setContactPhonePoint4(e.target.value);
                          }}
                          disabled={disabled}
                        />
                      </Form.Item>
                    </Space>
                    <Space direction="vertical" style={{ width: '20%' }}>
                      {formatMessage({
                        id: 'core.Delivery_downtime',
                        defaultMessage: 'Downtime',
                      })}
                      <Form.Item
                        name="downtimePoint4"
                        rules={[
                          {
                            required: true,
                            message: 'Please, enter waiting time!',
                          },
                        ]}
                      >
                        <Select
                          options={downtimeOptions}
                          onChange={(e) => {
                            console.log('DowntimePoint4: ', e);
                            setDowntimePoint4(e);
                          }}
                          value={downtimePoint4}
                          style={{ width: '100%' }}
                          disabled={disabled}
                        />
                      </Form.Item>
                    </Space>
                  </Flex>
                ) : (
                  <></>
                )}
              </Space>
            </Card>
          </Col>
          <Col span={24}>
            <Card hoverable className={styles.card} {...cardProps}>
              <Space direction="vertical" style={{ width: '100%', marginTop: 15 }}>
                <div>
                  {formatMessage({
                    id: 'core.Comment',
                    defaultMessage: 'Comment',
                  })}
                </div>
                <Form.Item name="comment">
                  <Input.TextArea
                    value={comment}
                    onChange={(e) => {
                      setComment(e.target.value);
                    }}
                    disabled={disabled}
                  />
                </Form.Item>
              </Space>
            </Card>
          </Col>
          {!selectedApplication?.id && (
            <Col span={24}>
              <Card hoverable className={styles.card} {...cardProps}>
                <Row gutter={24}>
                  <Col span={24}>
                    <Flex gap="large" align="center" justify="center">
                      <Button
                        type="primary"
                        width="30%"
                        //  htmlType="submit"
                        disabled={
                          formItems.getFieldsError().filter(({ errors }) => errors.length).length >
                            0 ||
                          formItems.getFieldValue(['timeStart']) == 0 ||
                          formItems.getFieldValue(['contactNamePoint2']) == 0 ||
                          formItems.getFieldValue(['contactPhonePoint2']) == 0
                        }
                        // onClick={() => console.log(!!formItems.getFieldsError().filter(({ errors }) => errors.length).length)}
                        onClick={onApplicationSave}
                      >
                        {formatMessage({
                          id: 'core.Send_application',
                          defaultMessage: 'Send application',
                        })}
                      </Button>
                    </Flex>
                  </Col>
                </Row>
              </Card>
            </Col>
          )}
        </Row>
        {routeShow ? (
          <Card hoverable className={styles.card} {...cardProps}>
            <Map
              terminalPoint={terminalPoint}
              point1={point1}
              point2={point2}
              point3={point3}
              point4={point4}
              routeShow={routeShow}
              setRouteShow={setRouteShow}
              route={route}
              center={routes?.center}
            />
          </Card>
        ) : null}
	  </Form>
      </Space>
  );
};

export default connect(({ settings, kz_account, child_account }) => ({
  settings,
  kz_account,
  child_account,
}))(ContainerDrawerDeliveryItems);
