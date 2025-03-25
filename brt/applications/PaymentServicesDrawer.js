import { cardProps } from '@/pages/brt-portal/utils/props';
import { App, Button, Card, Drawer, Flex, Form, Input, Select, message } from 'antd';
import { useEffect, useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';
import { zbrtLastMileDeliveryApplication } from '../../services/zbrt';
import styles from '../style.less';

const PaymentServicesDrawerData = (props) => {
  console.log(props);
  const {
    settings,
    kz_account,
    selectedContainer,
    onDrawerPaymentDeliveryContainerClose,
    isCntPaymentDrawerDeliveryContainerVisible,
    setIsCntPaymentDrawerDeliveryContainerVisible,
    child_account,
    selectedApplicationContainer,
    drawerContainerLoading,
    setDrawerContainerLoading,
    setUpdateContainerData,
    SetAppListState,
  } = props;
  const [form_pay] = Form.useForm();

  const { formatMessage } = useIntl();
  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const [drawerLoading, setDrawerLoading] = useState(false);

  useEffect(() => {
    //  console.log(selectedApplicationContainerCount);
    console.log(selectedApplicationContainer);
    if (selectedApplicationContainer) {
      form_pay.setFieldsValue({
        brutto_weight: selectedApplicationContainer.brutto_weight,
        cnt_length: selectedApplicationContainer.cnt_length,
        cargo_weight: selectedApplicationContainer.cargo_weight,
        cargo_name: selectedApplicationContainer.cargo_name,
        cargo_cost: selectedApplicationContainer.cargo_cost,
        /*        truck_number: selectedApplicationContainer.truck_number,
        driver_fio: selectedApplicationContainer.driver_fio,
        driver_phone: selectedApplicationContainer.driver_phone,
        driver_data: selectedApplicationContainer.driver_data,
        delivery_company: selectedApplicationContainer.delivery_company,
*/ empty_load: selectedApplicationContainer.empty_load || 'not_set',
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
        //    comment: selectedApplicationContainer.comment || '',
      });
    }
  }, [/*selectedApplicationContainerCount, */ selectedApplicationContainer]);

  const Container_Empty_Options = [
    {
      value: 'not_set',
      label: '',
      key: 'not_set',
    },
    {
      value: 'empty',
      label: formatMessage({
        id: 'core.Empty',
        defaultMessage: 'Empty',
      }),
      key: 'empty',
    },
    {
      value: 'loaded',
      label: formatMessage({
        id: 'core.Loaded',
        defaultMessage: 'Loaded',
      }),
      key: 'loaded',
    },
  ];

  const Container_Load_Options = [
    {
      value: 'not_set',
      label: '',
      key: 'not_set',
    },
    {
      value: 'load',
      label: formatMessage({
        id: 'core.Load',
        defaultMessage: 'Load',
      }),
      key: 'load',
    },
    {
      value: 'unload',
      label: formatMessage({
        id: 'core.Unload',
        defaultMessage: 'Unload',
      }),
      key: 'unload',
    },
    {
      value: 'transfer',
      label: formatMessage({
        id: 'core.Transfer',
        defaultMessage: 'Transfer',
      }),
      key: 'transfer',
    },
  ];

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

  const onFinish = (values) => {
    console.log('selectedContainer: ', selectedContainer);
    console.log('selectedApplicationContainer: ', selectedApplicationContainer);
    console.log('values: ', values);
    let containers = selectedContainer.containers;
    let container = containers.find((x) => x.id === selectedApplicationContainer.id);
    if (container) {
      const keys = Object.keys(values);
      for (let i = 0; i < keys.length; i++) {
        if (
          keys[i] === 'downtime_summ' ||
          keys[i] === 'overload_summ' ||
          keys[i] === 'income' ||
          keys[i] === 'consumption' ||
          keys[i] === 'profit' ||
          keys[i] === 'adv_address_summ'
        ) {
          if (Number.isInteger(values[keys[i]]).isNaN)
            console.log(values[keys[i]].replace(',', '.'));
            container[keys[i]] = values[keys[i]].replace(',', '.');
        } else container[keys[i]] = values[keys[i]];
      }
      console.log('New Containers: ', containers);
      let DataBag = {
        containers: containers,
        account_id: selectedContainer.account_id,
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
          setIsCntPaymentDrawerDeliveryContainerVisible(false);
          form_pay.resetFields();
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

  return (
    <Drawer
      title={
        <>
          <b style={{ color: settings.primaryColor }}>
            {`${formatMessage({
              id: 'core.Container',
              defaultMessage: 'Container',
            })} ${selectedApplicationContainer?.name} (${selectedApplicationContainer?.id})`}
          </b>
        </>
      }
      width={isSmallDevice ? '75%' : '50%'}
      placement="right"
      onClose={onDrawerPaymentDeliveryContainerClose}
      open={isCntPaymentDrawerDeliveryContainerVisible}
      loading={drawerLoading}
    >
      <Card hoverable className={styles.card} {...cardProps}>
        <Form
          form={form_pay}
          name="container_payment"
          layout1="inline"
          onFinish={onFinish}
          initialValues={{
            brutto_weight: selectedApplicationContainer?.brutto_weight,
            cnt_length: selectedApplicationContainer?.cnt_length,
            cargo_weight: selectedApplicationContainer?.cargo_weight,
            cargo_name: selectedApplicationContainer?.cargo_name,
            cargo_cost: selectedApplicationContainer?.cargo_cost,
            /*            truck_number: selectedApplicationContainer.truck_number,
            driver_fio: selectedApplicationContainer.driver_fio,
            driver_phone: selectedApplicationContainer.driver_phone,
            driver_data: selectedApplicationContainer.driver_data,
            delivery_company: selectedApplicationContainer.delivery_company,
*/ empty_load: selectedApplicationContainer?.empty_load || 'not_set',
            load_unload: selectedApplicationContainer?.load_unload || 'not_set',
            payment_order: selectedApplicationContainer?.payment_order || '',
            bid: selectedApplicationContainer?.bid || '',
            downtime_hour: selectedApplicationContainer?.downtime_hour || '',
            downtime_summ: selectedApplicationContainer?.downtime_summ || '',
            overload: selectedApplicationContainer?.overload || '',
            overload_summ: selectedApplicationContainer?.overload_summ || '',
            income: selectedApplicationContainer?.income || '',
            consumption: selectedApplicationContainer?.consumption || '',
            adv_address_summ: selectedApplicationContainer?.adv_address_summ || '',
            invoice: selectedApplicationContainer?.invoice || '',
            upd_date: selectedApplicationContainer?.upd_date || '',
            profit: selectedApplicationContainer?.profit || '',
            //            comment: selectedApplicationContainer.comment || '',
            //  date: dayjs(requestData.values.date).tz('Europe/Moscow'),
          }}
        >
          {/*          <Form.Item
            name="delivery_company"
            label={formatMessage({
              id: 'core.transport_services.DeliveryCompany',
              defaultMessage: 'Delivery Company',
            })}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="driver_fio"
            label={formatMessage({
              id: 'core.transport_services.DriverFIO',
              defaultMessage: 'Driver FIO',
            })}
          >
            <Input />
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
            <Input />
          </Form.Item>
          <Form.Item
            name="driver_data"
            label={formatMessage({
              id: 'core.transport_services.DriverData',
              defaultMessage: 'Driver Data',
            })}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="truck_number"
            label={formatMessage({
              id: 'core.TruckNumber',
              defaultMessage: 'Truck #',
            })}
          >
            <Input />
          </Form.Item>
*/}{' '}
          <Form.Item
            name="payment_order"
            label={formatMessage({
              id: 'core.PaymentOrder',
              defaultMessage: 'Payment Order #',
            })}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="load_unload"
            label={formatMessage({
              id: 'core.LoadUnload',
              defaultMessage: 'Load/Unload',
            })}
          >
            <Select options={Container_Load_Options} />
          </Form.Item>
          <Form.Item
            name="empty_load"
            label={formatMessage({
              id: 'core.EmptyLoaded',
              defaultMessage: 'Empty/Loaded',
            })}
          >
            <Select options={Container_Empty_Options} />
          </Form.Item>
          {/*          <Form.Item
            name="brutto_weight"
            label={formatMessage({
              id: 'core.ContainerDWeight',
              defaultMessage: 'Container weight',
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
            <Input />
          </Form.Item> /*}
          <Form.Item
            name="cnt_length"
            label={formatMessage({
              id: 'core.ContainerDLength',
              defaultMessage: 'Container length',
            })}
          >
            {/* <Input
            onChange={(e) => {
              console.log('Container length: ', e.target.value);
            }}
          /> 
            <Select options={Container_Length_Options} />
          </Form.Item>*/}
          <Form.Item
            name="cargo_weight"
            label={formatMessage({
              id: 'core.CargoWeight',
              defaultMessage: 'Cargo weight',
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
                    return Promise.reject('Enter a valid weight. Digit only.');
                  }
                  return Promise.resolve();
                },
              }),
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="cargo_name"
            label={formatMessage({
              id: 'core.DeliveryCargoName',
              defaultMessage: 'Cargo Name',
            })}
          >
            <Input />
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
            <Input />
          </Form.Item>
          <Form.Item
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
          </Form.Item>
          {/*          <Form.Item
            name="comment"
            label={formatMessage({
              id: 'core.Comment',
              defaultMessage: 'Comment',
            })}
          >
            <Input />
          </Form.Item> */}
          {selectedContainer.application_state !== 'closed' ? (
            <Form.Item shouldUpdate>
              {() => (
                <Button
                  type="primary"
                  htmlType="submit"
                  disabled={form_pay.getFieldsError().filter(({ errors }) => errors.length).length}
                >
                  {formatMessage({ id: 'core.Save', defaultMessage: 'Save' })}
                </Button>
              )}
            </Form.Item>
          ) : (
            <></>
          )}
        </Form>
      </Card>
    </Drawer>
  );
};

const PaymentServicesDrawer = (props) => {
  return (
    <App>
      <PaymentServicesDrawerData {...props} />
    </App>
  );
};

export default connect(({ settings, kz_account, child_account }) => ({
  settings,
  kz_account,
  child_account,
}))(PaymentServicesDrawer);
