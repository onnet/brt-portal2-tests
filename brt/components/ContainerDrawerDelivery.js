import styles from '@/pages/brt-portal/style.less';
import { cardProps } from '@/pages/brt-portal/utils/props';
import { DeleteOutlined, MinusCircleOutlined, PlusCircleOutlined } from '@ant-design/icons';
import {
  App,
  Button,
  Card,
  Checkbox,
  Col,
  Flex,
  Form,
  Input,
  Popover,
  Row,
  Drawer,
  Select,
  Space,
  Table,
  Tabs,
  Tooltip,
  AutoComplete,
  Divider,
  DatePicker,
} from 'antd';
import React, { useEffect, useState } from 'react';
import { connect, useIntl } from 'umi';
import { zbrtContactApplications } from '../../services/zbrt';
import AccountContactApplicationsTable from '../accounts/AccountContactApplicationsTable';
import { useMediaQuery } from 'react-responsive';
import Map from '../../utils/map';
import { calc } from 'antd/es/theme/internal';
<<<<<<< HEAD
//import reactify from '../../utils/ymap';
=======
import { ydxSuggestMaps } from '@/pages/brt-portal/services/zbrt';
>>>>>>> 018831521fc7a5528db06b9963155fd95aca7cbf

const ContainerDrawerDeliveryData = (props) => {
  console.log(props);
  const {
    dispatch,
    settings,
    child_account,
    selectedContainer,
    onDrawerDeliveryClose,
    isCntDrawerDeliveryVisible
  } = props;
  const { formatMessage } = useIntl();
  const formRef = React.createRef();
  const { message } = App.useApp();
  const [autoCompleteValue1, setAutoCompleteValue1] = useState('');
  const [autoCompleteOptions1, setAutoCompleteOptions1] = useState([]);
  const [autoCompleteValue2, setAutoCompleteValue2] = useState('');
  const [autoCompleteOptions2, setAutoCompleteOptions2] = useState([]);
  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const [delivery_mode, setDelivery_mode] = useState('truck');
  const [avoid_tolls, setAvoid_tolls] = useState(false);
  const [time_start, setTime_start] = useState('');
  const [truck_weight, setTruck_weight] = useState('');
  const [point1, setPoint1] = useState('');
  const [point2, setPoint2] = useState('');
  const [point2Visible, setPoint2Visible] = useState('none');
  const terminal_point="37.43916542550045,56.13354803584569";

  const addressChange = (searchText, num) => {
    console.log(searchText);
    const options = []; //Давать ли пользователю вводить ненайденный адрес?
    if (searchText.length >= 5) {
      console.log('value: ', searchText);
      const query_string =
        'll=37.620941%2C55.753575&spn=0.1,0.1&attrs=uri' +
        '&results=100&text=' + encodeURIComponent(searchText) +
	'&apikey=4a8a3aba-0ff8-4e64-bafa-a7601b7404b6';
	    ydxSuggestMaps({
            account_id: child_account.data?.id,
            method: 'GET',
            query_string,
          })
        .then((json) => {
          console.log('Response: ', json);
          if (json.results && json.results?.length > 0) {
            if (json.results?.length < 30) {
              for (let i = 0; i < json.results?.length; i++) {
                const value = json.results[i].subtitle?.text
                  ? json.results[i].subtitle.text +
                    ', ' +
                    json.results[i].title?.text
                  : json.results[i].title.text;
                if(json.results[i].distance.value < 3000000) {
                  options.push({
                    key: json.results[i].uri,
                //    url: json.results[i].uri,
                    value,
                  });
                }
                //    console.log();
                //     options.push(value);
              }
              console.log('Options', options);
              if (num === 2) {
                setAutoCompleteOptions2(options);
              } else {
                setAutoCompleteOptions1(options);
              }
            } else {
              if (num === 2) {
                setAutoCompleteOptions2([]);
              } else {
                setAutoCompleteOptions1([]);
              }
            }
          }
        })
        .catch((error) => {
          console.error(error);
          if (num === 2) {
            setAutoCompleteOptions2([]);
          } else {
            setAutoCompleteOptions1([]);
          }
        });
    } else {
      if (num === 2) {
        setAutoCompleteOptions2([]);
      } else {
        setAutoCompleteOptions1([]);
      }
    }
    //return !searchText ? [] : [{value: "test"}, mockVal(searchText, 2), mockVal(searchText, 3)];
    //  setOptions(options);
  };

  const onAutoCompleteSelect = (data, option, num) => {
    console.log('onSelect', data, option.key);
    const url =
        'https://geocode-maps.yandex.ru/1.x/' +
        '?sco=latlong&format=json' +
        '&apikey=1015371d-ef54-46df-884d-cb707b7cb9c0&uri=' +
        option.key;
    !option?.key || typeof(option?.key) === "undefined" ?
      console.log("don't have uri")
      :
      fetch(url)
        .then((response) => response.json())
        .then((json) => {
          console.log('Response: ', json);
        //  json.response.GeoObjectCollection?.featureMember[0]?.GeoObject?.metaDataProperty?.Point
          if (json.response && json.response?.GeoObjectCollection?.featureMember.length > 0) {
            let point = json.response.GeoObjectCollection?.featureMember[0]?.GeoObject?.Point ?
              json.response.GeoObjectCollection?.featureMember[0]?.GeoObject?.Point?.pos
              :
              ''
            console.log(point);
            if (num === 2) {
              setPoint2(point.replace(" ",","));
            } else {
              setPoint1(point.replace(" ",","));
            }
          }
        })
        .catch((error) => {
          console.error(error);
          if (num === 2) {
            setPoint2('');
          } else {
            setPoint1('');
          }
        });
  };

  const deliveryCalc = () => {
    if (point1 !== "" && typeof(point1) !== "undefined" ) {
      let point = point1;
      if (point2 !== "" && typeof(point2) !== "undefined" ) {
        point += "|" + point2;
      }
      console.log(point);
    //  https://api.routing.yandex.net/v2/route?waypoints=54.55854415584025%2C36.12372269794301%7C56.31112%2C38.130492%7C54.41112%2C39.230492&apikey=79140fc9-4dd1-44f8-bc71-a2d91e56d631&mode=driving
      let route_url =
        'https://api.routing.yandex.net/v2/distancematrix?origins=' +
        terminal_point +
        '&destinations=' +
        point + // "25.225335,55.254270|25.230278,55.261586"
        "&apikey=2773d2c7-ed62-4f19-a901-991ccfd0a93b" +
        "&mode="
        + delivery_mode;
      if (time_start !== "") {
        const departure_time_unix = Math.floor(Date.now(time_start) / 1000) + 30 * 60;
        console.log("departure_time_unix: ", departure_time_unix);
        route_url += "&departure_time=" + departure_time_unix;
      }
      if (avoid_tolls) {
        route_url += "&avoid_tolls=true";
      }
      if (delivery_mode === "truck" && truck_weight !== "") {
        route_url += "&weight=" + truck_weight;
      }
      fetch(route_url)
        .then((response) => response.json())
        .then((json) => {
          console.log('Response: ', json);
          







          
        })
        .catch((error) => {
          console.error(error);
        });
    }
  }

  const onAutoCompleteChange = (data, num) => {
    if (num === 2) {
      setAutoCompleteValue2(data);
    } else {
      setAutoCompleteValue1(data);
    }
  };

  const onFinishFailed = (errorInfo) => {
    console.log('Failed:', errorInfo);
  };

  const onCloseSubmit = () => {
    formRef.current.submit();
  };

  const onFinish = (values) => {
    console.log(values);
    //  formRef.current.resetFields();
  };

  const inputStyle = { maxWidth: '100%' };
  //  const [phoneValue, setphoneValue] = useState('');

  const item1 = {
    key: '1',
    label: formatMessage({
      id: 'core.Edit',
      defaultMessage: 'Edit',
    }),
    children: (
      <Card hoverable className={styles.card} {...cardProps}>
        <Space
          direction="vertical"
          style={{
            width: '100%',
            minWidth: 200,
          }}
        >
          <Form
            layout="vertical"
            requiredMark="false"
            onFinish={onFinish}
            onFinishFailed={onFinishFailed}
            ref={formRef}
            initialValues={{
              delivery_mode: "truck",
            }}
          >
            <Row gutter={24}>
              <Col span={24}>
                <Form.Item
                  name="point1"
                  label={formatMessage({ id: 'core.Address_delivery', defaultMessage: 'Address for delivery' })}
                  rules={[
                    {
                      required: true,
                      message: 'Please input address for delivery!',
                    },
                  ]}
                  hasFeedback
                >
                  <Flex wrap>
                    <AutoComplete
                      value={autoCompleteValue1}
                      options={autoCompleteOptions1}
                      style={{
                        width: 'calc(100% - 40px)',
                        minWidth: 200,
                      }}
                      onSelect={(text, option) => {
                        onAutoCompleteSelect(text, option, 1);
                      }}
                      onSearch={(text) => addressChange(text, 1)}
                      onChange={(text) => onAutoCompleteChange(text, 1)}
                      placeholder="Enter address for delivery"
                    />
                    {point2Visible !== 'none' ?
                      <></>
                      :
                      <Button
                        onClick={() => {
                          setPoint2Visible('block')
                        }}
                        icon={<PlusCircleOutlined />}
                      />
                    }
                  </Flex>
                </Form.Item>
              </Col>
              <Col span={24}>
                {point2Visible === 'none' ?
                  <></>
                  :
                  <Form.Item
                    name="point2"
                    label=""
                    hasFeedback
                  >
                    <Flex wrap >
                      <AutoComplete
                        value={autoCompleteValue2}
                        options={autoCompleteOptions2}
                        style={{
                          width: 'calc(100% - 40px)',
                          minWidth: 200,
                          display: {point2Visible}
                        }}
                        onSelect={(text, option) => {
                          onAutoCompleteSelect(text, option, 2);
                        }}
                        onSearch={(text) => addressChange(text, 2)}
                        onChange={(text) => onAutoCompleteChange(text, 2)}
                        placeholder="Enter address for delivery"
                      />
                      <Button
                        onClick={() => {
                          setPoint2Visible('none');
                          setAutoCompleteValue2('');
                        }}
                        icon={<MinusCircleOutlined />}
                      />
                    </Flex>
                  </Form.Item>
                }
              </Col>
              <Col span={12}>
                <Form.Item
                  name="delivery_datetime"
                  label={formatMessage({ id: 'core.Delivery_date', defaultMessage: 'Date/Time' })}
                >
                  <DatePicker
      //              ref={refDatePicker}
                    format="YYYY-MM-DD hh:mm:ss"
                    onChange={(date, dateString) => {
                      console.log("delivery_datetime: ", dateString);
                      setTime_start(dateString)
                    }}
                    showTime={{ use12Hours: false }}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="avoid_tolls"
                  label={formatMessage({ id: 'core.Delivery_avoid_tolls', defaultMessage: "Don't use Toll roads?" })}
                >
                  <Checkbox
                    onChange={(e) => {
                      console.log("avoid_tolls: ", e.target.checked);
                      setAvoid_tolls(e.target.checked)
                    }}
                    checked={avoid_tolls}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="delivery_mode"
                  label={formatMessage({ id: 'core.Delivery_mode', defaultMessage: 'Car type' })}
                >
                  <Select options={[
                    {
                      value: "truck",
                      label: "truck",
                      key: "truck"
                    },
                    {
                      value: "driving",
                      label: "driving",
                      key: "driving"
                    },
                  ]}
                    onChange={(e) => {
                      console.log("delivery_mode: ", e);
                      setDelivery_mode(e)
                    }}
                    value={delivery_mode}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                { delivery_mode === "truck" ?
                  <Form.Item
                    name="truck_weight"
                    label={formatMessage({ id: 'core.Delivery_truck_weight', defaultMessage: 'Truck Weight (Tonns)' })}
                    rules={[
                      {
                        pattern: '^([1-9]([0-9]+)?(\.[0-9]+)?)$',
                        message: 'Please input digit only and dot!',
                      },
                    ]}
                  >
                    <Input
                      onChange={(e) => {
                        console.log("truck_weight: ", e.target.value.replace(",","."));
                        setTruck_weight(e.target.value)
                      }}
                    />
                  </Form.Item>
                  :
                  <></>
                }
              </Col>
              <Col span={24}>
                <Button
                  onClick={deliveryCalc}
                >
                  Calculate
                </Button>
              </Col>
              <Divider />
              <Col span={12}>
                <Form.Item
                  name="first_name"
                  label={formatMessage({ id: 'core.First_name', defaultMessage: 'First name' })}
                  rules={[
                    {
                      required: true,
                      message: 'Please input your Name!',
                    },
                  ]}
                  hasFeedback
                >
                  <Input
                    style={inputStyle}
                    placeholder={formatMessage({ id: 'Name', defaultMessage: 'Name' })}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="middle_name"
                  label={formatMessage({ id: 'core.Middle_name', defaultMessage: 'Middle name' })}
                  rules={[
                    {
                      required: false,
                      message: 'Please input your Middle name!',
                    },
                  ]}
                  hasFeedback
                >
                  <Input
                    style={inputStyle}
                    placeholder={formatMessage({
                      id: 'core.Middle_name',
                      defaultMessage: 'Middle name',
                    })}
                  />
                </Form.Item>
              </Col>
            </Row>
          </Form>
          <div
            style={{
              textAlign: 'right',
            }}
          >
            <Button onClick={onCloseSubmit} type="primary">
              {formatMessage({
                id: 'core.Save',
                defaultMessage: 'Save',
              })}
            </Button>
          </div>
        </Space>
        <Map
          terminal_point={terminal_point}
          point1={point1}
          point2={point2}
        />
      </Card>
    ),
  };

  const item2 = {
    key: '2',
    label: formatMessage({
      id: 'core.Requests',
      defaultMessage: 'Requests',
    }),
    children: (
      <AccountContactApplicationsTable
        key="AccountContactApplicationsTable"
        isCreateDrawerVisible={isCntDrawerDeliveryVisible}
        isFilter={() => (user) => {
          return user.req_data.id === selectedContainer.id && !user.type.includes("power_of_attorney");
        }
        }
      />
    ),
  };

  const items = [item1, item2];

  return (
    <Drawer
      title={
        selectedContainer ? (
          <>
            <b style={{ color: settings.primaryColor }}>
              {`${formatMessage({ id: 'core.Container', defaultMessage: 'Container' })}: `}
              {`${selectedContainer?.container?.cnt_name} (${selectedContainer?.container?.iso_code})`}
            </b>
          </>
        ) : (
          <span>null</span>
        )
      }
      width={isSmallDevice ? '100%' : '50%'}
      placement="right"
      onClose={onDrawerDeliveryClose}
      open={isCntDrawerDeliveryVisible}
    >
      <Tabs type="card" items={items} />
    </Drawer>
  )
};

const ContainerDrawerDelivery = (props) => {
  return (
    <App>
      <ContainerDrawerDeliveryData {...props} />
    </App>
  );
};

export default connect(({ settings, child_account }) => ({ settings, child_account }))(
    ContainerDrawerDelivery,
);
