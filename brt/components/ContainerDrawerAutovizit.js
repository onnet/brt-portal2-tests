import {
  zbrtAutovizitApplication,
  zbrtAutovizitApplications,
} from '@/pages/brt-portal/services/zbrt';
import { dateToGregorian, gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import { DeleteOutlined } from '@ant-design/icons';
import { App, Button, Collapse, DatePicker, Drawer, Flex, Form, Select, Tooltip } from 'antd';
import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { useEffect, useState } from 'react';
import Moment from 'react-moment';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';
import BRTCargoesDrawerAutovizit from '../cargoes/BRTCargoesDrawerAutovizit';
import BRTContainersDrawerAutovizit from '../containers/BRTContainersDrawerAutovizit';
import AddContainerOrCargoes from './ContainerDrawerAutovizitAddContAndCargoes';

const ContainerDrawerAutovizitData = (props) => {
  console.log(props);
  const {
    settings,
    kz_account,
    selectedContainer,
    onDrawerAutovizitClose,
    isCntDrawerAutovizitVisible,
    child_account,
    selectedApplication,
    drawerLoading,
    setDrawerLoading,
    setUpdateData,
  } = props;
  const [cntSelectedData, setCntSelectedData] = useState([]);
  const [cntSelectedCount, setCntSelectedCount] = useState(0);
  const [cntTableDisplay, setCntTableDisplay] = useState('none');
  const [cntCardDisplay, setCntCardDisplay] = useState('block');
  const [crgSelectedData, setCrgSelectedData] = useState([]);
  const [crgSelectedCount, setCrgSelectedCount] = useState();
  const [crgTableDisplay, setCrgTableDisplay] = useState('none');
  const [crgCardDisplay, setCrgCardDisplay] = useState('block');

  const { formatMessage } = useIntl();
  const { message } = App.useApp();
  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const [comment, setComment] = useState('');
  const [allData, setAllData] = useState({});
  const [autovizit, setAutovizit] = useState({});
  const [isBRTContainersDrawerAutovizitVisible, setIsBRTContainersDrawerAutovizitVisible] =
    useState(false);
  const [isBRTCargoesDrawerAutovizitVisible, setIsBRTCargoesDrawerAutovizitVisible] =
    useState(false);
  const [isApplicationRecordSelected, setIsApplicationRecordSelected] = useState(false);
  const [applicationState, setApplicationState] = useState('');
  const [income, setIncome] = useState(0);
  const [managerConfirmedPrice, setManagerConfirmedPrice] = useState(false);
  const [userConfirmedPrice, setUserConfirmedPrice] = useState(false);
  const [timeSlotDate, setTimeSlotDate] = useState('');
  const [timeSlotSelectedStart, setTimeSlotSelectedStart] = useState('');
  const [timeSlotSelectedEnd, setTimeSlotSelectedEnd] = useState('');

  const [formAutoVizit] = Form.useForm();
  dayjs.extend(utc);
  dayjs.extend(timezone);
  dayjs.extend(duration);
  /*
1. Запрос -клиент создает, нажимает сохранить
2. Менеджер видит новую заявку, проверяет и подтверждает стоимость перевозки ('request')
3. В работе – заявка направлена клиенту на подтверждение стоимости перевозки.
4. Подтверждена – менеджер ищет перевозчика и вносит данные на водителя (или предлагает другую дату , меняет дату доставки и вносит данные на водителя)
5. Выполняется- данные на водителя появляются в таблице клиента, далее в ходе выполнения при необходимости менеджер дополняет данными о простое и доп. Адресе стоимость перевозки пересчитывается и направляется клиенту на согласование (в течении дня, данные водителя могут манятся после подтверждения заявки)
6. Выполнена- подтверждено клиентом факт перевозки и доп. расходы
7. Закрыта – выставлены и оплачены счета на перевозку, акты сдачи и ТН предоставлены.
8. Отменена заказчиком- если после 15 часов этого дня клиент отменяет заявку, ему прилетает 23.р(сумма условна , может быть другая)
9. На доработке
*/
  const stateList = ['in_work', 'commited', 'processing', 'success', 'closed', 'canceled'];

  useEffect(() => {
    console.log('useEffect cntSelectedCount: ', cntSelectedCount);
    // setContainersState();
    console.log(cntSelectedData);
    console.log(crgSelectedData);
  }, [cntSelectedCount, crgSelectedCount]);

  useEffect(() => {
    console.log('useEffect point change');
  }, [isApplicationRecordSelected]);

  useEffect(() => {
    console.log('useEffect setDrawerLoading');
  }, [drawerLoading]);

  useEffect(() => {
    console.log('useEffext selectedApplication: ', selectedApplication);
    console.log('useEffext isApplicationRecordSelected: ', isApplicationRecordSelected);
    //  setDataSourceLoading(true);
    if (
      selectedApplication?.account_id !== undefined &&
      selectedApplication?.id !== undefined &&
      !isApplicationRecordSelected
    ) {
      setDrawerLoading(true);
      zbrtAutovizitApplication({
        account_id: selectedApplication.account_id,
        method: 'GET',
        application_id: selectedApplication.id,
      })
        .then((resp) => {
          console.log('zbrtAutovizitApplication resp: ', resp);
          setComment(resp.data?.all_data?.comment);
          setCntSelectedData(resp.data?.containers);
          setCrgSelectedData(resp.data?.cargoes);
          if (resp.data?.containers.length > 0) setCntTableDisplay('block');
          if (resp.data?.cargoes.length > 0) setCrgTableDisplay('block');
          if (resp.data?.cargoes.length > 0) setCntCardDisplay('none');
          if (resp.data?.containers.length > 0) setCrgCardDisplay('none');
          //          formItems.setFieldsValue({
          //            truckWeight: resp.data?.all_data?.truckWeight,
          //          });
          setApplicationState(resp.data?.application_state);
          console.log(formAutoVizit);
          //    formItems.setFieldValue("truckWeight", "25");
          //    formItems.resetFields();
          setIsApplicationRecordSelected(true);
          console.log('setDrawerLoading');
          setDrawerLoading(false);
          if (resp.data?.containers.length > 0) setIncome(resp.data?.containers[0].income);
          else if (resp.data?.cargoes.length > 0) setIncome(resp.data?.cargoes[0].income);
          console.log(formAutoVizit);
        })
        .catch(() => console.log('Oops zbrtAutovizitApplications errors!'));
      // setContainersState();
    } else if (selectedApplication === false) {
      console.log('No selectedApplication: ', selectedApplication);
      console.log('setDrawerLoading');
      setDrawerLoading(false);
    } else if (selectedApplication === undefined) {
      console.log('selectedApplication: ', selectedApplication);
      console.log('setDrawerLoading');
      setDrawerLoading(false);
    }
  }, [selectedApplication]);

  useEffect(() => {
    if (selectedContainer?.container !== undefined) {
      onCntSelect(selectedContainer);
      setTruckWeight(selectedContainer?.container?.weight / 1000);
      setTruckLength((selectedContainer?.container?.length * 30) / 100);
    }
  }, [selectedContainer]);

  const onBRTContainersDrawerAutovizitClose = () => {
    setIsBRTContainersDrawerAutovizitVisible(false);
  };
  const onBRTCargoesDrawerAutovizitClose = () => {
    setIsBRTCargoesDrawerAutovizitVisible(false);
  };

  const drawerOnClose = () => {
    if (formAutoVizit !== null) formAutoVizit.resetFields();
    console.log('drawerOnClose', formAutoVizit);
    onDrawerAutovizitClose();
    setCntSelectedData([]);
    setCrgSelectedData([]);
    setCntTableDisplay('none');
    setCrgTableDisplay('none');
    setCrgCardDisplay('block');
    setCntCardDisplay('block');
    setIsApplicationRecordSelected(false);
    setDrawerLoading(true);
    setApplicationState('');
    console.log('drawerOnClose');
  };

  const onCntSelect = (e) => {
    const data = {
      name: e.container.cnt_name,
      id: e.id,
      key: e.id,
      weight: e.container.brutto_weight,
      length: e.container.cnt_length,
      created: e.created,
      discharge_event_timestamp: e.container.discharge_event_timestamp,
    };
    let container = cntSelectedData;
    container.push(data);
    setCntSelectedData(container);
    setCntSelectedCount(cntSelectedCount + 1);
    if (container.length > 0) {
      setCntTableDisplay('block');
      setCrgCardDisplay('none');
    }
  };

  const onCntUnSelect = (e) => {
    const filtered = cntSelectedData.filter((item) => item.id !== e.id);
    setCntSelectedData(filtered);
    setCntSelectedCount(cntSelectedCount + 1);
    if (filtered.length === 0) {
      setCntTableDisplay('none');
      setCrgTableDisplay('none');
      setCrgCardDisplay('block');
    }
  };

  const onCrgSelect = (e) => {
    console.log(e);
    const data = {
      name: e.container.cnt_name,
      id: e.id,
      key: e.id,
      weight: e.container.brutto_weight,
      length: e.container.cnt_length,
      created: e.created,
      discharge_event_timestamp: e.container.discharge_event_timestamp,
    };
    let cargo = crgSelectedData;
    cargo.push(data);
    setCrgSelectedData(cargo);
    setCrgSelectedCount(crgSelectedCount + 1);
    if (cargo.length > 0) {
      setCrgTableDisplay('block');
      setCntCardDisplay('none');
    }
  };

  const onCrgUnSelect = (e) => {
    const filtered = crgSelectedData.filter((item) => item.id !== e.id);
    setCrgSelectedData(filtered);
    setCrgSelectedCount(crgSelectedCount + 1);
    if (filtered.length === 0) {
      setCrgTableDisplay('none');
      setCntTableDisplay('none');
      setCntCardDisplay('block');
    }
  };

  const onApplicationSave = () => {
    console.log('a');
    if (timeStart === '' || truckWeight === 0 || truckLength === 0) {
      console.log(timeStart === '', truckWeight === 0, truckLength === 0);
      message.error(
        formatMessage({
          id: 'core.DeliveryFormNotEnter',
          defaultMessage: 'All fields have to be enter!',
        }) + '!',
      );
      return;
    }
    setDrawerLoading(true);
    formAutoVizit.validateFields().then((a) => {
      console.log(applicationState);
      //  if(applicationState === undefined || applicationState === 'request') deliveryCalc();
      setDrawerLoading(true);
      let allDataCheck = allData;
      if (allData.point1 === undefined) {
        allDataCheck = {
          comment: comment,
          result: allData.result,
        };
      }
      const dateAutovizit = new Date(timeStart);
      const applicationDataBag = {
        //   data: {
        all_data: allDataCheck,
        containers: cntSelectedData,
        cargoes: crgSelectedData,
        autovizit_date: dateToGregorian(dateAutovizit),
        //        },
      };
      console.log('selectedApplication: ', selectedApplication);
      if (!selectedApplication) {
        console.log('Create: ', applicationDataBag);
        createApplication(applicationDataBag);
      } else {
        console.log('Update: ', applicationDataBag);
        updateApplication(applicationDataBag);
      }
      //    formRef.current.submit();
    });
  };

  const updateApplication = (applicationDataBag) => {
    applicationDataBag.account_id = selectedApplication.account_id;
    ['in_work', 'commited', 'processing', 'success', 'closed', 'canceled'];
    if (applicationState === 'request' && managerConfirmedPrice)
      applicationDataBag.application_state = 'in_work';
    else if (applicationState === 'in_work' && userConfirmedPrice)
      applicationDataBag.application_state = 'commited';
    else if (applicationState === 'canceled' && userConfirmedPrice)
      applicationDataBag.application_state = 'request';
    else applicationDataBag.application_state = applicationState;
    applicationDataBag.all_data.container = selectedApplication.all_data.container;
    console.log('applicationDataBag: ', applicationDataBag);
    if (applicationDataBag.containers.length > 0) applicationDataBag.containers[0].income = income;
    if (applicationDataBag.cargoes.length > 0) applicationDataBag.cargoes[0].income = income;
    zbrtAutovizitApplication({
      account_id: selectedApplication.account_id,
      application_id: selectedApplication.id,
      method: 'POST',
      data: applicationDataBag,
    }).then((result) => {
      console.log('zbrtAutovizitApplication result: ', result);
      formAutoVizit.resetFields();
      drawerOnClose();
      message.success(
        formatMessage({
          id: 'core.RequestSent',
          defaultMessage: 'Request Sent',
        }) + '!',
      );
      setUpdateData(true);
      setDrawerLoading(false);
    });
  };

  const createApplication = (applicationDataBag) => {
    applicationDataBag.application_state = 'request';
    zbrtAutovizitApplications({
      account_id: child_account?.data?.id ? child_account?.data?.id : kz_account?.data?.id,
      method: 'PUT',
      data: applicationDataBag,
    }).then((result) => {
      console.log('zbrtAutovizitApplications result: ', result);
      formAutoVizit.resetFields();
      drawerOnClose();
      message.success(
        formatMessage({
          id: 'core.RequestSent',
          defaultMessage: 'Request Sent',
        }) + '!',
      );
      setUpdateData(true);
      setDrawerLoading(false);
    });
  };

  const inputStyle = { maxWidth: '100%' };
  //  const [phoneValue, setphoneValue] = useState('');

  const selectedCnt = [
    {
      title: formatMessage({
        id: 'core.ContainerAdmissionDate',
        defaultMessage: 'Container Admission Date',
      }),
      key: 'date',
      render: (text, record) => {
        return record.discharge_event_timestamp ? (
          <Moment format="DD.MM.YYYY HH:mm">
            {gregorianToDate(record.discharge_event_timestamp)}
          </Moment>
        ) : record.created ? (
          <Moment format="DD.MM.YYYY HH:mm">{gregorianToDate(record.created)}</Moment>
        ) : (
          'no_date'
        );
      },
      //  record?.customer_notification_date
    },
    {
      title: formatMessage({ id: 'core.Name', defaultMessage: 'Name' }),
      key: 'name',
      render: (text, record) => <Tooltip title={record.id}>{record.name}</Tooltip>,
    },
    {
      title: formatMessage({ id: 'core.Weight', defaultMessage: 'Weight' }),
      key: 'weight',
      render: (text, record) => record.weight,
    },
    {
      title: formatMessage({ id: 'core.Length', defaultMessage: 'Length' }),
      key: 'length',
      render: (text, record) => record.length,
    },
    {
      title: '',
      key: 'delete',
      hidden: child_account.data === undefined || selectedApplication?.id ? true : false,
      render: (text, record) => (
        <Button
          icon={
            <DeleteOutlined
              onClick={() => {
                let container = cntSelectedData;
                const filtered = container.filter((item) => item.id !== record.id);
                console.log(filtered);
                setCntSelectedData(filtered);
                setCntSelectedCount(filtered.length);
                if (filtered.length === 0) {
                  setCntTableDisplay('none');
                  setCrgTableDisplay('none');
                  setCrgCardDisplay('block');
                }
              }}
            />
          }
        />
      ),
    },
  ];

  const selectedCrg = [
    {
      title: formatMessage({ id: 'core.date', defaultMessage: 'Date' }),
      key: 'date',
      render: (text, record) => {
        return record.discharge_event_timestamp ? (
          <Moment format="DD.MM.YYYY HH:mm">
            {gregorianToDate(record.discharge_event_timestamp)}
          </Moment>
        ) : record.created ? (
          <Moment format="DD.MM.YYYY HH:mm">{gregorianToDate(record.created)}</Moment>
        ) : (
          'no_date'
        );
      },
      //  record?.customer_notification_date
    },
    {
      title: formatMessage({ id: 'core.Name', defaultMessage: 'Name' }),
      key: 'name',
      render: (text, record) => <Tooltip title={record.id}>{record.name}</Tooltip>,
    },
    {
      title: formatMessage({ id: 'core.Weight', defaultMessage: 'Weight' }),
      key: 'weight',
      render: (text, record) => record.weight,
    },
    {
      title: formatMessage({ id: 'core.Length', defaultMessage: 'Length' }),
      key: 'length',
      render: (text, record) => record.length,
    },
    {
      title: '',
      key: 'delete',
      hidden: child_account.data === undefined || selectedApplication?.id ? true : false,
      render: (text, record) => (
        <Button
          icon={
            <DeleteOutlined
              onClick={() => {
                let container = crgSelectedData;
                const filtered = container.filter((item) => item.id !== record.id);
                console.log(filtered);
                setCrgSelectedData(filtered);
                setCrgSelectedCount(filtered.length);
                if (filtered.length === 0) {
                  setCrgTableDisplay('none');
                  setCntTableDisplay('none');
                  setCntCardDisplay('block');
                }
              }}
            />
          }
        />
      ),
    },
  ];
  const date_now = dayjs();

  const TypeOfVizitOptions = [
    {
      value: 'vizit_for_containers',
      label: formatMessage({
        id: 'core.AutovizitTypeOptions0',
        defaultMessage: 'Vizit for Containers',
      }),
      key: '0',
    },
  ];

  const items = [
    {
      key: '1',
      label: 'Выберите Таймслот',
      children: (
        <Flex vertical>
          <div>
            {timeSlotSelectedStart} -- {timeSlotSelectedEnd}
          </div>
          <Form.Item
            name="timeSlotDate"
            label={formatMessage({ id: 'core.Delivery_date', defaultMessage: 'Date/Time' })}
            rules={[{ required: true, message: 'Please, enter Date/Time!' }]}
            value={
              timeSlotDate !== ''
                ? Number.isInteger(timeSlotDate)
                  ? dayjs(gregorianToDate(timeSlotDate)).tz('Europe/Moscow')
                  : dayjs(timeSlotDate)
                : null
            }
          >
            <DatePicker
              format="YYYY-MM-DD 08:00"
              picker="date"
              showTime={false}
              mode="date"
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
                  console.log('TimeSlotDate:', timeSlotDate);
                  console.log('Offset: ', offset);
                  if (timeSlotDate === '') {
                    //  dayjs().add(dayjs.duration({'days' : 1}))
                    console.log(
                      'Set Offset',
                      dayjs
                        .utc(date)
                        .add(dayjs.duration({ hour: offset - 7 }))
                        .toDate(),
                    );
                    console.log(
                      'Set Offset',
                      dayjs
                        .utc(date)
                        .add(dayjs.duration({ hour: offset + 8 - 3 }))
                        .toDate(),
                    );
                    setTimeSlotDate(
                      dateToGregorian(
                        dayjs
                          .utc(date)
                          .add(dayjs.duration({ hour: offset - 3 }))
                          .toDate(),
                      ),
                    );
                    setTimeSlotSelectedStart(
                      dayjs
                        .utc(date)
                        .add(dayjs.duration({ hour: offset + 8 - 3 }))
                        .format('DD.MM.YYYY 08:00'),
                    );
                    setTimeSlotSelectedEnd(
                      dayjs
                        .utc(date)
                        .add(dayjs.duration({ hour: offset + 8 - 3 + 24 }))
                        .format('DD.MM.YYYY 08:00'),
                    );
                  } else {
                    console.log('No set offset: ', dayjs.utc(date).toDate());
                    console.log(
                      'No set offset: ',
                      dayjs.utc(date).add(dayjs.duration({ hour: offset + 8 - 3 })),
                    );
                    console.log(
                      'No set offset: ',
                      dayjs.utc(date).add(dayjs.duration({ hour: offset + 8 - 3 + 24 })),
                    );
                    setTimeSlotDate(
                      dateToGregorian(
                        dayjs
                          .utc(date)
                          .add(dayjs.duration({ hour: offset - 3 + 8 }))
                          .toDate(),
                      ),
                    );
                    setTimeSlotSelectedStart(
                      dayjs
                        .utc(date)
                        .add(dayjs.duration({ hour: offset - 3 + 8 }))
                        .format('DD.MM.YYYY 08:00'),
                    );
                    setTimeSlotSelectedEnd(
                      dayjs
                        .utc(date)
                        .add(dayjs.duration({ hour: offset + 8 - 3 + 24 }))
                        .format('DD.MM.YYYY 08:00'),
                    );
                  }
                } else {
                  setTimeSlotDate('');
                  setTimeSlotSelectedStart('');
                  setTimeSlotSelectedEnd('');
                  formAutoVizit.setFieldValue('timeSlotDate', '');
                  console.log(this);
                }
              }}
              minDate={date_now.add(1, 'day')}
              //  showTime={{ use12Hours: false }}
              //  disabled={disabled}
            />
          </Form.Item>
          'Таймслот (DatePicker c выбором только даты. При выборе указывать временной диапазон сутки
          с 8 до 8 часов)',
        </Flex>
      ),
    },
    {
      key: '2',
      label: 'Организация',
      children: 'Указываем данные текущей организации заказчика + тип визита',
    },
    {
      key: '3',
      label: 'Транспорт',
      children:
        'Данные Автомобиля. Можно выбрать из списка (Дроуер) автомобилей.' +
        'Данные водителя. Можно выбрать из списка или забить вручную',
    },
    {
      key: '99',
      label: formatMessage({
        id: 'core.Autovizit.SelectContainers',
        defaultMessage: 'Select Containers',
      }),
      children: (
        <AddContainerOrCargoes
          cntCardDisplay={cntCardDisplay}
          cntSelectedData={cntSelectedData}
          cntTableDisplay={cntTableDisplay}
          crgCardDisplay={crgCardDisplay}
          crgSelectedData={crgSelectedData}
          crgTableDisplay={crgTableDisplay}
          selectedApplication={selectedApplication}
          selectedCnt={selectedCnt}
          selectedCrg={selectedCrg}
          setIsBRTCargoesDrawerAutovizitVisible={setIsBRTCargoesDrawerAutovizitVisible}
          setIsBRTContainersDrawerAutovizitVisible={setIsBRTContainersDrawerAutovizitVisible}
          applicationState={applicationState}
          stateList={stateList}
        />
      ),
    },
  ];

  return (
    <>
      <Drawer
        title={
          <>
            <b style={{ color: settings.primaryColor }}>
              {`${formatMessage({
                id: 'core.AutovizitApplication',
                defaultMessage: 'Autovizit application',
              })} `}
            </b>
          </>
        }
        width={isSmallDevice ? '100%' : '75%'}
        placement="right"
        loading={drawerLoading}
        onClose={() => {
          drawerOnClose();
          //        formRef.current.resetFields();
          //        const formRefPhone = React.createRef();
          // Добавить все поля которые нужно сбросить при закрытии
        }}
        open={isCntDrawerAutovizitVisible}
      >
        <Flex vertical>
          <Select options={TypeOfVizitOptions} defaultValue="vizit_for_containers" />
          <Form form={formAutoVizit}>
            <Collapse items={items} defaultActiveKey={['1']} />
          </Form>
        </Flex>
      </Drawer>
      <Drawer
        title={
          <>
            <b style={{ color: settings.primaryColor }}>
              {`${formatMessage({
                id: 'core.BRTContainersDrawerAutovizit',
                defaultMessage: 'Containers for Autovizit',
              })} `}
            </b>
          </>
        }
        width={isSmallDevice ? '75%' : '50%'}
        placement="right"
        onClose={onBRTContainersDrawerAutovizitClose}
        open={isBRTContainersDrawerAutovizitVisible}
      >
        <BRTContainersDrawerAutovizit
          onBRTContainersDrawerAutovizitClose={onBRTContainersDrawerAutovizitClose}
          isCntDrawerAutovizitVisible={isBRTContainersDrawerAutovizitVisible}
          cntSelectedData={cntSelectedData}
          setCntSelectedData={setCntSelectedData}
          cntSelectedCount={cntSelectedCount}
          setCntSelectedCount={setCntSelectedCount}
          onCntSelect={onCntSelect}
          onCntUnSelect={onCntUnSelect}
          selectedApplication={selectedApplication}
        />
      </Drawer>
      <Drawer
        title={
          <>
            <b style={{ color: settings.primaryColor }}>
              {`${formatMessage({
                id: 'core.BRTCargoesDrawerAutovizit',
                defaultMessage: 'Cargoes for Autovizit',
              })} `}
            </b>
          </>
        }
        width={isSmallDevice ? '75%' : '50%'}
        placement="right"
        onClose={onBRTCargoesDrawerAutovizitClose}
        open={isBRTCargoesDrawerAutovizitVisible}
      >
        <BRTCargoesDrawerAutovizit
          onBRTCargoesDrawerAutovizitClose={onBRTCargoesDrawerAutovizitClose}
          isCrgDrawerAutovizitVisible={isBRTCargoesDrawerAutovizitVisible}
          crgSelectedData={crgSelectedData}
          setCrgSelectedData={setCrgSelectedData}
          crgSelectedCount={crgSelectedCount}
          setCrgSelectedCount={setCrgSelectedCount}
          onCrgSelect={onCrgSelect}
          onCrgUnSelect={onCrgUnSelect}
        />
      </Drawer>
    </>
  );
};

const ContainerDrawerAutovizit = (props) => {
  return (
    <App>
      <ContainerDrawerAutovizitData {...props} />
    </App>
  );
};

export default connect(({ settings, kz_account, child_account }) => ({
  settings,
  kz_account,
  child_account,
}))(ContainerDrawerAutovizit);
