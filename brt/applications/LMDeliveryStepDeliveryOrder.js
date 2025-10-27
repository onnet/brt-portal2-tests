import { cardProps } from '@/pages/brt-portal/utils/props';
import { App, Button, Card, Divider, Flex, Form, List, Select, Space, Typography } from 'antd';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { useEffect, useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';
import { chomboApiApplication } from '../../services/zbrt';
import styles from '../style.less';

const LMDeliveryStepDeliveryOrder = (props) => {
  console.log(props);
  const { settings, kz_account, selectedApplication, updateSelectedApplicationIdState } = props;
  const [form_delivery_service] = Form.useForm();

  const { formatMessage } = useIntl();
  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const [formDisabled, setFormDisabled] = useState(true);

  const all_data = selectedApplication?.all_data;
  const selectedContainer = selectedApplication;

  const { message } = App.useApp();

  dayjs.extend(utc);
  dayjs.extend(timezone);

  useEffect(() => {
    console.log('selectedApplication: ', selectedApplication);
    console.log(selectedContainer);
    if (selectedContainer) {
      form_delivery_service.setFieldsValue({
        delivery: selectedContainer.delivery?.name || 'chombo',
      });
    }
  }, [selectedApplication]);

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

  const sentRequest = (values) => {
    console.log('sentRequest Values:', values);
    console.log('selectedContainer: ', selectedContainer);
    console.log('selectedApplication: ', selectedApplication);
    const containers = selectedApplication.containers;
    console.log('containers: ', containers);
    //  let container = containers.find((x) => x.id === selectedApplication.id);
    let container = containers[0];
    if (container) {
      let DataBag = {
        containers: containers,
        account_id: selectedApplication.account_id,
        application_state: 'processing',
        delivery: {
          name: values.delivery,
        },
        //  delivery_data: deliveryData,
      };
      chomboApiApplication({
        method: 'PUT',
        account_id: selectedApplication.account_id,
        owner_id: kz_account?.data?.id,
        application_id: selectedApplication.id,
        data: DataBag,
      })
        .then(() => {
          message.info('Application update successfully sent.');
          updateSelectedApplicationIdState();
        })
        .catch((error) => {
          console.log('Oops zbrtLastMileDeliveryApplication errors: ', error);
          message.error('Unknown error');
        });
    } else {
      message.error('Unknown error. Container not found');
    }
  };

  const dataList = [
    {
      type: 'point1',
      type_name: formatMessage({
        id: 'core.delivery.start_point',
        defaultMessage: 'Container start point',
      }),
      name: all_data?.point1?.name,
      ll: all_data?.point1?.point?.llm,
      contactName: all_data?.point1?.contactName,
      contactPhone: all_data?.point1?.contactPhone,
      downtime: all_data?.point1?.downtime,
    },
    {
      type: 'point2',
      type_name: formatMessage({
        id: 'core.delivery.middle_point_1',
        defaultMessage: 'Unloading/loading address of cargo',
      }),
      name: all_data?.point2?.name,
      ll: all_data?.point2?.point?.llm,
      contactName: all_data?.point2?.contactName,
      contactPhone: all_data?.point2?.contactPhone,
      downtime: all_data?.point2?.downtime,
    },
    {
      type: 'point3',
      type_name: formatMessage({
        id: 'core.delivery.middle_point_2',
        defaultMessage: 'Unloading/loading address of cargo',
      }),
      name: all_data?.point3?.name,
      ll: all_data?.point3?.point?.llm,
      contactName: all_data?.point3?.contactName,
      contactPhone: all_data?.point3?.contactPhone,
      downtime: all_data?.point3?.downtime,
    },
    {
      type: 'point4',
      type_name: formatMessage({
        id: 'core.delivery.finish_point',
        defaultMessage: 'Container delivery address',
      }),
      name: all_data?.point4?.name,
      ll: all_data?.point4?.point?.llm,
      contactName: all_data?.point4?.contactName,
      contactPhone: all_data?.point4?.contactPhone,
      downtime: all_data?.point4?.downtime,
    },
  ];

  console.log(all_data);

  return (
    <Card hoverable className={styles.card} {...cardProps}>
      <Flex vertical>
        {/*  <ReactJson src={deliveryData} /> */}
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
                      {item.contactName !== ''
                        ? `${formatMessage({
                            id: 'core.Delivery_contact_name',
                            defaultMessage: 'Contact Name',
                          })}: ${item.contactName}`
                        : null}
                      {item.contactPhone !== ''
                        ? `${formatMessage({
                            id: 'core.Delivery_contact_phone',
                            defaultMessage: 'Contact phone',
                          })}: ${item.contactPhone}`
                        : null}
                      {item.downtime > 0
                        ? `${formatMessage({
                            id: 'core.Delivery_downtime',
                            defaultMessage: 'Downtime',
                          })}: ${item.downtime}`
                        : null}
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
                //   htmlType="submit"
                onClick={sentRequest}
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
    </Card>
  );
};

export default connect(({ settings, kz_account, child_account }) => ({
  settings,
  kz_account,
  child_account,
}))(LMDeliveryStepDeliveryOrder);
