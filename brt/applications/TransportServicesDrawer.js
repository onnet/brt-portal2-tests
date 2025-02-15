import { cardProps } from '@/pages/brt-portal/utils/props';
import { gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import {
  App,
  Button,
  Card,
  Divider,
  Drawer,
  Flex,
  Form,
  Input,
  List,
  Select,
  Space,
  Typography,
  message,
} from 'antd';
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import ReactJson from 'react-json-view';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';
import {
  zbrtLastMileDeliveryApplication,
  zbrtLastMileDeliveryApplicationDelivery,
} from '../../services/zbrt';
import styles from '../style.less';

const TransportServicesDrawerData = (props) => {
  console.log(props);
  const {
    settings,
    kz_account,
    selectedContainer,
    onDrawerDeliveryContainerClose,
    isCntDrawerDeliveryContainerVisible,
    setIsCntDrawerDeliveryContainerVisible,
    child_account,
    selectedApplicationContainer,
    drawerContainerLoading,
    setDrawerContainerLoading,
    setUpdateContainerData,
    SetAppListState,
  } = props;
  const [form_trans] = Form.useForm();
  const [form_delivery_service] = Form.useForm();

  const { formatMessage } = useIntl();
  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const [drawerLoading, setDrawerLoading] = useState(false);
  const [formDisabled, setFormDisabled] = useState(true);

  useEffect(() => {
    console.log(selectedContainer);
    console.log(selectedApplicationContainer);
    if (selectedContainer) {
      form_delivery_service.setFieldsValue({
        delivery: selectedContainer.delivery?.name || 'chombo',
      });
    }
    if (selectedApplicationContainer) {
      form_trans.setFieldsValue({
        weight: selectedApplicationContainer.weight,
        length: selectedApplicationContainer.length,
        cargo_name: selectedApplicationContainer.cargo_name,
        cargo_cost: selectedApplicationContainer.cargo_cost,
        truck_number: selectedApplicationContainer.truck_number,
        driver_fio: selectedApplicationContainer.driver_fio,
        driver_phone: selectedApplicationContainer.driver_phone,
        driver_data: selectedApplicationContainer.driver_data,
        delivery_company: selectedApplicationContainer.delivery_company,
        //        empty_load: selectedApplicationContainer.empty_load || 'not_set',
        //        load_unload: selectedApplicationContainer.load_unload || 'not_set',
        //        payment_order: selectedApplicationContainer.payment_order || '',
        //        bid: selectedApplicationContainer.bid || '',
        //        downtime_hour: selectedApplicationContainer.downtime_hour || '',
        //        downtime_summ: selectedApplicationContainer.downtime_summ || '',
        //        overload: selectedApplicationContainer.overload || '',
        //        overload_summ: selectedApplicationContainer.overload_summ || '',
        //        income: selectedApplicationContainer.income || '',
        //        consumption: selectedApplicationContainer.consumption || '',
        //        adv_address_summ: selectedApplicationContainer.adv_address_summ || '',
        //        invoice: selectedApplicationContainer.invoice || '',
        //        upd_date: selectedApplicationContainer.upd_date || '',
        //        profit: selectedApplicationContainer.profit || '',
        //    comment: selectedApplicationContainer.comment || '',
      });
    }
  }, [/*selectedApplicationContainerCount, */ selectedApplicationContainer]);

  const Container_Length_Options = [
    {
      value: 'not_set',
      label: '',
      key: 'not_set',
    },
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

  const Delivery_Services = [
    {
      value: 'chombo',
      label: formatMessage({ id: 'core.Chombo', defaultMessage: 'Chombo' }),
      key: 'chombo',
    },
  ];

  const onFinish = (values) => {
    console.log('selectedContainer: ', selectedContainer);
    console.log('selectedApplicationContainer: ', selectedApplicationContainer);
    console.log('values: ', values);
    const containers = selectedContainer.containers;
    let container = containers.find((x) => x.id === selectedApplicationContainer.id);
    if (container) {
      let DataBag = {
        containers: containers,
        account_id: selectedContainer.account_id,
        delivery_data: deliveryData,
      };
      setDrawerLoading(true);
      zbrtLastMileDeliveryApplication({
        method: 'POST',
        account_id: selectedContainer.account_id,
        owner_id: kz_account?.data?.id,
        application_id: selectedContainer.id,
        data: DataBag,
      })
        .then(() => {
          setDrawerLoading(false);
          setIsCntDrawerDeliveryContainerVisible(false);
          form_trans.resetFields();
          message.info(`Application update successfully sent.`);
          SetAppListState();
        })
        .catch((error) => {
          console.log('Oops zbrtLastMileDeliveryApplication errors: ', error);
          message.error(`Unknown error`);
        });
    } else {
      message.error(`Unknown error. Container don't found`);
    }
  };

  const sentRequest = (values) => {
    console.log('Values:', values);
    console.log('selectedContainer: ', selectedContainer);
    console.log('selectedApplicationContainer: ', selectedApplicationContainer);
    const containers = selectedContainer.containers;
    let container = containers.find((x) => x.id === selectedApplicationContainer.id);
    if (container) {
      let DataBag = {
        containers: containers,
        account_id: selectedContainer.account_id,
        application_state: 'processing',
        delivery: {
          name: values.delivery,
        },
        delivery_data: deliveryData,
      };
      setDrawerLoading(true);
      zbrtLastMileDeliveryApplicationDelivery({
        method: 'PUT',
        account_id: selectedContainer.account_id,
        owner_id: kz_account?.data?.id,
        application_id: selectedContainer.id,
        data: DataBag,
      })
        .then(() => {
          setDrawerLoading(false);
          setIsCntDrawerDeliveryContainerVisible(false);
          form_trans.resetFields();
          message.info(`Application update successfully sent.`);
          SetAppListState();
        })
        .catch((error) => {
          console.log('Oops zbrtLastMileDeliveryApplication errors: ', error);
          message.error(`Unknown error`);
        });
    } else {
      message.error(`Unknown error. Container don't found`);
    }
  };

  const dataList = [
    {
      type: 'point1',
      type_name: formatMessage({
        id: 'core.delivery.start_point',
        defaultMessage: 'Container start point',
      }),
      name: selectedContainer.all_data?.point1?.name,
      ll: selectedContainer.all_data?.point1?.point?.llm,
      contactName: selectedContainer.all_data?.point1?.contactName,
      contactPhone: selectedContainer.all_data?.point1?.contactPhone,
      downtime: selectedContainer.all_data?.point1?.downtime,
    },
    {
      type: 'point2',
      type_name: formatMessage({
        id: 'core.delivery.middle_point_1',
        defaultMessage: 'Unloading/loading address of cargo',
      }),
      name: selectedContainer.all_data?.point2?.name,
      ll: selectedContainer.all_data?.point2?.point?.llm,
      contactName: selectedContainer.all_data?.point2?.contactName,
      contactPhone: selectedContainer.all_data?.point2?.contactPhone,
      downtime: selectedContainer.all_data?.point2?.downtime,
    },
    {
      type: 'point3',
      type_name: formatMessage({
        id: 'core.delivery.middle_point_2',
        defaultMessage: 'Unloading/loading address of cargo',
      }),
      name: selectedContainer.all_data?.point3?.name,
      ll: selectedContainer.all_data?.point3?.point?.llm,
      contactName: selectedContainer.all_data?.point3?.contactName,
      contactPhone: selectedContainer.all_data?.point3?.contactPhone,
      downtime: selectedContainer.all_data?.point3?.downtime,
    },
    {
      type: 'point4',
      type_name: formatMessage({
        id: 'core.delivery.finish_point',
        defaultMessage: 'Container delivery address',
      }),
      name: selectedContainer.all_data?.point4?.name,
      ll: selectedContainer.all_data?.point4?.point?.llm,
      contactName: selectedContainer.all_data?.point4?.contactName,
      contactPhone: selectedContainer.all_data?.point4?.contactPhone,
      downtime: selectedContainer.all_data?.point4?.downtime,
    },
  ];

  let deliveryData = {
    action: 'create',
    id: selectedContainer.id ? selectedContainer.id.substr(7) : selectedContainer.id,
    order_date: selectedContainer.created
      ? dayjs(gregorianToDate(selectedContainer.created)).format('YYYY-MM-DDTHH:mm:ss')
      : '',
    common: {
      comment: '',
    },
    cargo: {
      container:
        selectedContainer.containers?.length > 0
          ? selectedContainer.containers[0].name
          : selectedContainer.cargoes?.length > 0
          ? selectedContainer.cargoes[0].name
          : '',
      weight:
        selectedContainer.containers?.length > 0
          ? parseInt(selectedContainer.containers[0].weight)
          : selectedContainer.cargoes?.length > 0
          ? parseInt(selectedContainer.cargoes[0].weight)
          : '',
      type:
        selectedContainer.containers?.length > 0
          ? selectedContainer.containers[0].length
          : selectedContainer.cargoes?.length > 0
          ? selectedContainer.cargoes[0].length
          : '',
      cost:
        selectedContainer.containers?.length > 0
          ? parseInt(selectedContainer.containers[0].cost) || 0
          : selectedContainer.cargoes?.length > 0
          ? parseInt(selectedContainer.cargoes[0].cost) || 0
          : '',
      description: 'тнп',
      seal: '',
    },
    parties: {
      consignor: {
        name: selectedContainer.stakeholder_name,
        inn: selectedContainer.stakeholder_accounting_code || '',
        contacts: '-',
        address: selectedContainer.stakeholder_registered_address || '',
      },
      consignee: {
        name: selectedContainer.stakeholder_name,
        inn: selectedContainer.stakeholder_accounting_code || '',
        contacts: '-',
        address: selectedContainer.stakeholder_registered_address || '',
      },
    },
    route: {
      loadingTerminal: {
        name: selectedContainer.all_data?.point1?.name,
        address: selectedContainer.all_data?.point1?.name,
        coordinates: {
          latitude: selectedContainer.all_data?.point1?.point?.llm
            ? selectedContainer.all_data?.point1?.point?.llm.split(',')[0]
            : 0,
          longitude: selectedContainer.all_data?.point1?.point?.llm
            ? selectedContainer.all_data?.point1?.point?.llm.split(',')[1]
            : 0,
        },
        requestedDate: `${selectedContainer.all_data?.timeStart.replace(' ', 'T')}:00`,
      },
      deliveryPoints: [
        {
          name: selectedContainer.stakeholder_name,
          address: selectedContainer.all_data?.point2?.name,
          coordinates: {
            latitude: selectedContainer.all_data?.point2?.point?.llm
              ? selectedContainer.all_data?.point2?.point?.llm.split(',')[0]
              : 0,
            longitude: selectedContainer.all_data?.point2?.point?.llm
              ? selectedContainer.all_data?.point2?.point?.llm.split(',')[1]
              : 0,
          },
          contacts: `${selectedContainer.all_data?.point2?.contactPhone} ${selectedContainer.all_data?.point2?.contactName}`,
          requestedDate: `${selectedContainer.all_data?.timeStart.replace(' ', 'T')}:00`,
        },
      ],
      terminalOfReturn: {
        name: selectedContainer.all_data?.point4?.name,
        address: selectedContainer.all_data?.point4?.name,
        contacts: '-',
        coordinates: {
          latitude: selectedContainer.all_data?.point4?.point?.llm
            ? selectedContainer.all_data?.point4?.point?.llm.split(',')[0]
            : 0,
          longitude: selectedContainer.all_data?.point4?.point?.llm
            ? selectedContainer.all_data?.point4?.point?.llm.split(',')[1]
            : 0,
        },
        stockOfReturn: selectedContainer.all_data?.point4?.name,
      },
    },
  };

  if (selectedContainer.all_data?.point3?.point?.llm !== '') {
    deliveryData.route.deliveryPoints[1] = {
      name: selectedContainer.stakeholder_name,
      address: selectedContainer.all_data?.point3?.name,
      coordinates: {
        latitude: selectedContainer.all_data?.point3?.point?.llm
          ? selectedContainer.all_data?.point3?.point?.llm.split(',')[0]
          : 0,
        longitude: selectedContainer.all_data?.point3?.point?.llm
          ? selectedContainer.all_data?.point3?.point?.llm.split(',')[1]
          : 0,
      },
      contacts: `${selectedContainer.all_data?.point3?.contactPhone} ${selectedContainer.all_data?.point3?.contactName}`,
      requestedDate: `${selectedContainer.all_data?.timeStart.replace(' ', 'T')}:00`,
    };
  }
  console.log(dataList);
  console.log(deliveryData);
  console.log(selectedContainer.all_data);

  return (
    <Drawer
      title={
        <>
          <b style={{ color: settings.primaryColor }}>
            {`${formatMessage({
              id: 'core.Container',
              defaultMessage: 'Container',
            })} ${selectedApplicationContainer.name} (${selectedApplicationContainer.id})`}
          </b>
        </>
      }
      width={isSmallDevice ? '75%' : '50%'}
      placement="right"
      onClose={onDrawerDeliveryContainerClose}
      open={isCntDrawerDeliveryContainerVisible}
      loading={drawerLoading}
    >
      <Card hoverable className={styles.card} {...cardProps}>
        {!selectedContainer.delivery?.name ? (
          <Flex vertical>
            <ReactJson src={deliveryData} />
            <Form
              form={form_delivery_service}
              name="delivery_service"
              layout1="inline"
              onFinish={sentRequest}
              initialValues={{
                delivery: selectedContainer.delivery?.name || 'chombo',
              }}
            >
              <Form.Item
                name="delivery"
                label={formatMessage({
                  id: 'core.DeliveryService',
                  defaultMessage: 'Delivery Service',
                })}
              >
                <Select options={Delivery_Services} />
              </Form.Item>
              <List
                bordered
                dataSource={dataList}
                renderItem={(item) => {
                  if (item.name !== '' && item.name !== undefined) {
                    return (
                      <Flex vertical>
                        <Typography.Text strong>{item.type_name}</Typography.Text>
                        <Space direction="vertical">
                          {item.name}
                          {`${formatMessage({
                            id: 'core.delivery.ll',
                            defaultMessage: 'Coordinate',
                          })}: ${item.ll}`}
                          {item.contactName !== '' ? (
                            `${formatMessage({
                              id: 'core.Delivery_contact_name',
                              defaultMessage: 'Contact Name',
                            })}: ${item.contactName}`
                          ) : (
                            <></>
                          )}
                          {item.contactPhone !== '' ? (
                            `${formatMessage({
                              id: 'core.Delivery_contact_phone',
                              defaultMessage: 'Contact phone',
                            })}: ${item.contactPhone}`
                          ) : (
                            <></>
                          )}
                          {item.downtime > 0 ? (
                            `${formatMessage({
                              id: 'core.Delivery_downtime',
                              defaultMessage: 'Downtime',
                            })}: ${item.downtime}`
                          ) : (
                            <></>
                          )}
                          <Divider />
                        </Space>
                      </Flex>
                    );
                  }
                }}
              />

              <Form.Item shouldUpdate>
                {() => (
                  <Button
                    type="primary"
                    htmlType="submit"
                    disabled={
                      form_trans.getFieldsError().filter(({ errors }) => errors.length).length
                    }
                  >
                    {formatMessage({
                      id: 'core.SendRequestToDeliveryService',
                      defaultMessage: 'Send Request To Delivery Service',
                    })}
                  </Button>
                )}
              </Form.Item>
            </Form>
          </Flex>
        ) : (
          <Form
            form={form_trans}
            name="container"
            layout1="inline"
            onFinish={onFinish}
            initialValues={{
              weight: selectedApplicationContainer.weight,
              length: selectedApplicationContainer.length,
              cargo_name: selectedApplicationContainer.cargo_name,
              cargo_cost: selectedApplicationContainer.cargo_cost,
              truck_number: selectedApplicationContainer.truck_number,
              driver_fio: selectedApplicationContainer.driver_fio,
              driver_phone: selectedApplicationContainer.driver_phone,
              driver_data: selectedApplicationContainer.driver_data,
              delivery_company: selectedApplicationContainer.delivery_company,
              /*            empty_load: selectedApplicationContainer.empty_load || 'not_set',
            load_unload: selectedApplicationContainer.load_unload || 'not_set',
            payment_order: selectedApplicationContainer.payment_order || '',
            bid: selectedApplicationContainer.bid || '',
            downtime_hour: selectedApplicationContainer.downtime_hour || '',
            downtime_summ: selectedApplicationContainer.downtime_summ || '',
            overload: selectedApplicationContainer.overload || '',
            overload_summ: selectedApplicationContainer.overload_summ || '',
            income: selectedApplicationContainer.income || '',
            consumption: selectedApplicationContainer.consumption || '',
            adv_address_summ: selectedApplicationContainer.adv_address_summ || '',
            invoice: selectedApplicationContainer.invoice || '',
            upd_date: selectedApplicationContainer.upd_date || '',
            profit: selectedApplicationContainer.profit || '',
//            comment: selectedApplicationContainer.comment || '',
            //  date: dayjs(requestData.values.date).tz('Europe/Moscow'),
*/
            }}
          >
            <Form.Item
              name="delivery_company"
              label={formatMessage({
                id: 'core.transport_services.DeliveryCompany',
                defaultMessage: 'Delivery Company',
              })}
            >
              <Select options={Delivery_Services} disabled={formDisabled} />
            </Form.Item>
            <Form.Item
              name="driver_fio"
              label={formatMessage({
                id: 'core.transport_services.DriverFIO',
                defaultMessage: 'Driver FIO',
              })}
            >
              <Input disabled={formDisabled} />
            </Form.Item>
            <Form.Item
              name="driver_phone"
              label={formatMessage({
                id: 'core.transport_services.DriverPhone',
                defaultMessage: 'Driver Phone',
              })}
              rules={[
                () => ({
                  validator(rule, value, callBack) {
                    if (!value) {
                      return Promise.resolve();
                    }
                    if (!/^[7]\d{10}$/.test(value)) {
                      return Promise.reject('Enter a valid phone. 11 digit only. First digit is 7');
                    }
                    return Promise.resolve();
                  },
                }),
              ]}
            >
              <Input disabled={formDisabled} />
            </Form.Item>
            <Form.Item
              name="driver_data"
              label={formatMessage({
                id: 'core.transport_services.DriverData',
                defaultMessage: 'Driver Data',
              })}
            >
              <Input disabled={formDisabled} />
            </Form.Item>
            <Form.Item
              name="truck_number"
              label={formatMessage({
                id: 'core.TruckNumber',
                defaultMessage: 'Truck #',
              })}
            >
              <Input disabled={formDisabled} />
            </Form.Item>
            <Form.Item
              name="payment_order"
              label={formatMessage({
                id: 'core.PaymentOrder',
                defaultMessage: 'Payment Order #',
              })}
            >
              <Input disabled={formDisabled} />
            </Form.Item>
            {/*          <Form.Item
            name="load_unload"
            label={formatMessage({
              id: 'core.LoadUnload',
              defaultMessage: 'Load/Unload',
            })}
          >
            <Select options={Container_Load_Options} disabled={formDisabled} />
          </Form.Item>
          <Form.Item
            name="empty_load"
            label={formatMessage({
              id: 'core.EmptyLoaded',
              defaultMessage: 'Empty/Loaded',
            })}
          >
            <Select options={Container_Empty_Options} />
          </Form.Item> */}
            <Form.Item
              name="weight"
              label={formatMessage({
                id: 'core.DWeight',
                defaultMessage: 'Weight',
              })}
              rules={[
                () => ({
                  validator(rule, value, callBack) {
                    if (!value) {
                      return Promise.resolve();
                    }
                    if (!/^[1-9][0-9]+$/.test(value)) {
                      return Promise.reject('Enter a valid weight. Digit only.');
                    }
                    return Promise.resolve();
                  },
                }),
              ]}
            >
              <Input disabled={formDisabled} />
            </Form.Item>
            <Form.Item
              name="length"
              label={formatMessage({
                id: 'core.ContainerDLength',
                defaultMessage: 'Container length',
              })}
            >
              {/* <Input
            onChange={(e) => {
              console.log('Container length: ', e.target.value);
            }}
          /> */}
              <Select options={Container_Length_Options} disabled={formDisabled} />
            </Form.Item>
            <Form.Item
              name="cargo_name"
              label={formatMessage({
                id: 'core.DeliveryCargoName',
                defaultMessage: 'Cargo Name',
              })}
            >
              <Input disabled={formDisabled} />
            </Form.Item>
            <Form.Item
              name="cargo_cost"
              label={formatMessage({
                id: 'core.DeliveryCargoCost',
                defaultMessage: 'Cargo Cost',
              })}
              rules={[
                () => ({
                  validator(rule, value, callBack) {
                    if (!value) {
                      return Promise.resolve();
                    }
                    if (value === '0') {
                      return Promise.resolve();
                    }
                    if (!/^[1-9][0-9]+$/.test(value)) {
                      return Promise.reject('Enter a valid cost. Digit only.');
                    }
                    return Promise.resolve();
                  },
                }),
              ]}
            >
              <Input disabled={formDisabled} />
            </Form.Item>
            {/*          <Form.Item
            name="bid"
            label={formatMessage({
              id: 'core.Bid',
              defaultMessage: 'Bid',
            })}
          >
            <Input />
          </Form.Item>
          <Flex justify="space-between" wrap>
            <Form.Item
              name="downtime_hour"
              label={formatMessage({
                id: 'core.DowntimeHour',
                defaultMessage: 'Hour of Downtime',
              })}
              rules={[
                () => ({
                  validator(rule, value, callBack) {
                    if (!value) {
                      return Promise.resolve();
                    }
                    if (!/^[1-9]\d{0,1}$/.test(value)) {
                      return Promise.reject('Enter digit only');
                    }
                    return Promise.resolve();
                  },
                }),
              ]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              name="downtime_summ"
              label={formatMessage({
                id: 'core.DowntimeSumm',
                defaultMessage: 'Downtime Summ',
              })}
              rules={[
                () => ({
                  validator(rule, value, callBack) {
                    if (!value) {
                      return Promise.resolve();
                    }
                    if (!/^[1-9]\d{0,10}([.,]\d{1,2})?$/.test(value)) {
                      return Promise.reject('Enter digit, "." or "," only');
                    }
                    return Promise.resolve();
                  },
                }),
              ]}
            >
              <Input />
            </Form.Item>
          </Flex>
          <Flex justify="space-between" wrap>
            <Form.Item
              name="overload"
              label={formatMessage({
                id: 'core.Overload',
                defaultMessage: 'Overload',
              })}
              rules={[
                () => ({
                  validator(rule, value, callBack) {
                    if (!value) {
                      return Promise.resolve();
                    }
                    if (!/^[1-9]\d{0,10}$/.test(value)) {
                      return Promise.reject('Enter digit only');
                    }
                    return Promise.resolve();
                  },
                }),
              ]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              name="overload_summ"
              label={formatMessage({
                id: 'core.OverloadSumm',
                defaultMessage: 'Overload Summ',
              })}
              rules={[
                () => ({
                  validator(rule, value, callBack) {
                    if (!value) {
                      return Promise.resolve();
                    }
                    if (!/^[1-9]\d{0,10}([.,]\d{1,2})?$/.test(value)) {
                      return Promise.reject('Enter digit, "." or "," only');
                    }
                    return Promise.resolve();
                  },
                }),
              ]}
            >
              <Input />
            </Form.Item>
          </Flex>
          <Form.Item
            name="income"
            label={formatMessage({
              id: 'core.Income',
              defaultMessage: 'Income',
            })}
            rules={[
              () => ({
                validator(rule, value, callBack) {
                  if (!value) {
                    return Promise.resolve();
                  }
                  if (!/^[1-9]\d{0,10}([.,]\d{1,2})?$/.test(value)) {
                    return Promise.reject('Enter digit, "." or "," only');
                  }
                  return Promise.resolve();
                },
              }),
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="consumption"
            label={formatMessage({
              id: 'core.Consumption',
              defaultMessage: 'Consumption',
            })}
            rules={[
              () => ({
                validator(rule, value, callBack) {
                  if (!value) {
                    return Promise.resolve();
                  }
                  if (!/^[1-9]\d{0,10}([.,]\d{1,2})?$/.test(value)) {
                    return Promise.reject('Enter digit, "." or "," only');
                  }
                  return Promise.resolve();
                },
              }),
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="adv_address_summ"
            label={formatMessage({
              id: 'core.AdvAddressSumm',
              defaultMessage: 'Advanced Address Summ',
            })}
            rules={[
              () => ({
                validator(rule, value, callBack) {
                  if (!value) {
                    return Promise.resolve();
                  }
                  if (!/^[1-9]\d{0,10}([.,]\d{1,2})?$/.test(value)) {
                    return Promise.reject('Enter digit, "." or "," only');
                  }
                  return Promise.resolve();
                },
              }),
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="profit"
            label={formatMessage({
              id: 'core.Profit',
              defaultMessage: 'Profit',
            })}
            rules={[
              () => ({
                validator(rule, value, callBack) {
                  if (!value) {
                    return Promise.resolve();
                  }
                  if (!/^[1-9]\d{0,10}([.,]\d{1,2})?$/.test(value)) {
                    return Promise.reject('Enter digit, "." or "," only');
                  }
                  return Promise.resolve();
                },
              }),
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="upd_date"
            label={formatMessage({
              id: 'core.UPDDate',
              defaultMessage: 'UPD, Date',
            })}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="invoice"
            label={formatMessage({
              id: 'core.Invoice',
              defaultMessage: 'Invoice #',
            })}
          >
            <Input />
          </Form.Item> */}
            {/*          <Form.Item
            name="comment"
            label={formatMessage({
              id: 'core.Comment',
              defaultMessage: 'Comment',
            })}
          >
            <Input />
          </Form.Item> */}
            <Form.Item shouldUpdate>
              {() => (
                <Button
                  type="primary"
                  htmlType="submit"
                  disabled={
                    form_trans.getFieldsError().filter(({ errors }) => errors.length).length
                  }
                >
                  {formatMessage({ id: 'core.Save', defaultMessage: 'Save' })}
                </Button>
              )}
            </Form.Item>
          </Form>
        )}
      </Card>
    </Drawer>
  );
};

const TransportServicesDrawer = (props) => {
  return (
    <App>
      <TransportServicesDrawerData {...props} />
    </App>
  );
};

export default connect(({ settings, kz_account, child_account }) => ({
  settings,
  kz_account,
  child_account,
}))(TransportServicesDrawer);
