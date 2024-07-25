import { dateToGregorian } from '@/pages/brt-portal/utils/subroutine';
import { Button, Card, DatePicker, Form, Input, Table } from 'antd';
import dayjs from 'dayjs';
import * as _ from 'lodash';
import { Fragment, useEffect, useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';

import { zbrtCargoLookupByName, zbrtCargoes } from '@/pages/brt-portal/services/zbrt';
import styles from '@/pages/brt-portal/style.less';
import { cardProps } from '@/pages/brt-portal/utils/props';
import { PageContainer } from '@ant-design/pro-components';
import CargoDrawer from './CargoDrawer';
import PageContainerExtra from '../components/PageContainerExtra';
import { columns } from './cargo_columns_lookup';

const { RangePicker } = DatePicker;

const BRTCargoes = (props) => {
  const { dispatch, kz_account, child_account, brt_child_account } = props;
  const { formatMessage } = useIntl();

  const [isPaginated, setIsPaginated] = useState({ position: 'bottom' });
  const [cargoesList, setCargoesList] = useState([]);
  const [dataSource, setDataSource] = useState([]);
  const [dataCargos, setDataCargos] = useState([]);
  const [dataCargosQty, setDataCargosQty] = useState(0);
  const [createdFrom, setCreatedFrom] = useState(dayjs().subtract(1, 'weeks').startOf('day'));
  const [createdTo, setCreatedTo] = useState(dayjs().endOf('day'));
  const [isCargoDrawerVisible, setIsCargoDrawerVisible] = useState(false);
  const [selectedCargo, setSelectedCargo] = useState(false);
  const [dataSourceLoading, setDataSourceLoading] = useState(false);

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });

  useEffect(() => {
    if (kz_account.data) {
      if (child_account.data && brt_child_account.data) setCargoesState();
      dispatch({
        type: 'kz_children/refresh',
        payload: { account_id: kz_account.data.id, method: 'GET' },
      });
      dispatch({
        type: 'brt_children/refresh',
        payload: { account_id: kz_account.data.id, method: 'GET' },
      });
    }
  }, [kz_account, brt_child_account, child_account, createdTo, createdFrom]);

  function SetCargoesList(cargo_name) {
    if(typeof cargo_name !== "undefined" && cargo_name !== "") {
      setDataSourceLoading(true);
      zbrtCargoLookupByName({
        account_id: kz_account.data?.id,
        cargo_name,
        method: 'GET',
      })
        .then((resp) => {
          console.log('zbrtCargoLookupByName: ', resp);
          setCargoesList(resp.data);
          setDataSourceLoading(false);
        })
        .catch(() => console.log('Oops errors!'));
    }
  }

  function setCargoesState() {
    setDataSourceLoading(true);
    setDataCargos([]);
    setDataCargosQty(0);
    setDataSource([]);
    zbrtCargoes({
      account_id: child_account.data.id,
      cargo_lookup_key: 'modb',
      lookup_field: 'latest_event',
      created_to: dateToGregorian(createdTo.toDate()),
      created_from: dateToGregorian(createdFrom.toDate()),
      method: 'GET',
    })
      .then((resp) => {
        console.log('zbrtCargoes resp: ', resp);
        setDataCargos(resp.data);
        setDataCargosQty(resp.page_size);
        setDataSource(resp.data);
        setDataSourceLoading(false);
      })
      .catch(() => console.log('Oops errors!'));
  }

  const onSearchChange = (value) => {
    if (value.length > 1) {
      const searchRes = _.filter(dataCargos, (o) =>
        _.includes(_.toString(Object.values(o.load)).toLowerCase(), value.toLowerCase()),
      );
      setDataSource(searchRes);
    } else {
      setDataSource(dataCargos);
    }
  };

  const handlePagination = (e) => {
    if (e) {
      setIsPaginated({ position: 'bottom' });
    } else {
      setIsPaginated(false);
    }
  };

  const onDrawerOpen = (record) => {
    setSelectedCargo(record);
    setIsCargoDrawerVisible(true);
  };

  const onDrawerClose = () => {
    setIsCargoDrawerVisible(false);
    setSelectedCargo(false);
  };

  function onRangeChange(value, dateString) {
    if (value) {
      console.log('onRangeChange value: ~p', value);
      console.log('onRangeChange dateString: ~p', dateString);
      setCreatedFrom(value[0]);
      setCreatedTo(value[1].endOf('day'));
    }
  }

  if (!brt_child_account) return null;

// title={formatMessage({
//  id: 'menu.cargoes_lookup',
//  defaultMessage: 'Lookup',
//})}

  return (
    <Fragment>
        <Card
          title={formatMessage({
              id: 'menu.cargoes_lookup',
              defaultMessage: 'Cargoes Lookup',
            })}
          hoverable className={styles.card} {...cardProps}
        >
          <Card.Meta
            title={
              <Fragment>
                {!isSmallDevice ? (
                  <>
                    <Form
                      name="cargo_name_form"
                      layout="inline"
                      onFinish={(value) => {
                        console.log('onFinish: ', value);
                        SetCargoesList(value.cargo_name);
                      }}
                    >
                      <Form.Item
                        name="cargo_name"
                        label={formatMessage({ id: 'core.Cargo', defaultMessage: 'Cargo' })}
                      >
                        <Input />
                      </Form.Item>
                      <Form.Item>
                        <Button type="primary" htmlType="submit">
                          Submit
                        </Button>
                      </Form.Item>
                    </Form>
                  </>
                ) : null}
              </Fragment>
            }
            description={
              <Table
                dataSource={cargoesList}
                columns={columns(onDrawerOpen, formatMessage)}
                pagination={isPaginated}
                loading={dataSourceLoading}
                size="small"
                rowKey={(record) => record.id}
              />
            }
          />
        </Card>
        <CargoDrawer
          selectedCargoId={selectedCargo.id}
          maybe_account_id={selectedCargo.account_id}
          onDrawerClose={onDrawerClose}
          isCargoDrawerVisible={isCargoDrawerVisible}
        />
      </Fragment>
  );
};

export default connect(
  ({ kz_login, kz_account, kz_children, child_account, brt_child_account }) => ({
    kz_login,
    kz_account,
    kz_children,
    child_account,
    brt_child_account,
  }),
)(BRTCargoes);
