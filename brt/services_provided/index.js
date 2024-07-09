import {
  CheckOutlined,
  ClearOutlined,
  DeleteOutlined,
  EditOutlined,
  EyeInvisibleOutlined,
  EyeOutlined,
  ReloadOutlined,
  SendOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import {
  Button,
  Card,
  DatePicker,
  Flex,
  Input,
  Popconfirm,
  Popover,
  Select,
  Space,
  Switch,
  Table,
  Tooltip,
  message,
} from 'antd';
import dayjs from 'dayjs';
import quarterOfYear from 'dayjs/plugin/quarterOfYear';
import * as _ from 'lodash';
import numeral from 'numeral';
import { Fragment, useEffect, useRef, useState } from 'react';
import Moment from 'react-moment';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';
import PageContainerExtra from '../components/PageContainerExtra';
import PageContainerSubTitle from '../components/PageContainerSubTitle';
import DataTableRender from './dataTableRender';

import HeaderSearch from '@/pages/brt-portal/components/HeaderSearch';
import gh_styles from '@/pages/brt-portal/components/HeaderSearch/globhead.less';
import {
  zbrtsDailyFee,
} from '@/pages/brt-portal/services/zbrt';
import styles from '@/pages/brt-portal/style.less';
import { cardProps } from '@/pages/brt-portal/utils/props';
import { dateToGregorian, gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import { PageContainer } from '@ant-design/pro-components';
import BRTChildrenTable from '../components/BRTChildrenTable';
import OneTimeSvcDrawer from './OneTimeSvcDrawer';

const { RangePicker } = DatePicker;
dayjs.extend(quarterOfYear);

const ServicesProvided = (props) => {
  const paginationJObj = {
    position: 'bottom',
    defaultPageSize: 31,
    showSizeChanger: true,
    pageSizeOptions: ['31', '62', '100'],
  };
  const [isPaginated, setIsPaginated] = useState(paginationJObj);
  const [dataSource, setDataSource] = useState([]);
  const [dataSales, setDataSales] = useState([]);
  const [dataSourceLoading, setDataSourceLoading] = useState(false);
  const [expDataSourceLoading, setExpDataSourceLoading] = useState(false);
  const [createdFrom, setCreatedFrom] = useState(dayjs().subtract(7, 'days').startOf('quarter'));
  const [createdTo, setCreatedTo] = useState(dayjs().subtract(7, 'days').endOf('quarter'));
  //  const [createdFrom, setCreatedFrom] = useState(dayjs().subtract(1, 'months').startOf('day'));
  //  const [createdTo, setCreatedTo] = useState(dayjs().endOf('day'));
  const [isOneTimeSvcDrawerVisible, setIsOneTimeSvcDrawerVisible] = useState(false);
  const [dailyFeeDocId, setDailyFeeDocId] = useState(false);
  const [dailyFeeDocDate, setDailyFeeDocDate] = useState(false);

  const [otsdCreatedFrom, setOtsdCreatedFrom] = useState(
    dayjs().subtract(2, 'days').startOf('day'),
  );
  const [otsdCreatedTo, setOtsdCreatedTo] = useState(dayjs().add(27, 'days').endOf('day'));
  const [otsdToday, setOtsdToday] = useState(dayjs().endOf('day'));

  const { dispatch, settings, kz_account, child_account, brt_child_account, authority } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  const childFnRef = useRef();

  useEffect(() => {
    if (kz_account.data) {
      if (child_account.data && brt_child_account.data) SetSalesState();
      dispatch({
        type: 'kz_children/refresh',
        payload: { account_id: kz_account?.data?.id, method: 'GET' },
      });
      dispatch({
        type: 'brt_children/refresh',
        payload: { account_id: kz_account?.data?.id, method: 'GET' },
      });
    }
  }, [kz_account, brt_child_account, child_account, createdTo, createdFrom, authority]);

  function SetSalesState() {
    setDataSourceLoading(true);
    //    setDataSales([]);
    //    setDataSource([]);
    console.log('SetSalesState createdFrom: ', createdFrom);
    console.log("SetSalesState createdFrom.add(3, 'hours'): ", createdFrom.add(3, 'hours'));
    console.log('SetSalesState createdTo: ', createdTo);
    console.log("SetSalesState createdTo.add(3, 'hours'): ", createdTo.add(3, 'hours'));
    zbrtsDailyFee({
      account_id: child_account?.data?.id,
      created_from: dateToGregorian(createdFrom.add(3, 'hours').toDate()),
      created_to: dateToGregorian(createdTo.add(3, 'hours').toDate()),
      method: 'GET',
    })
      .then((resp) => {
        console.log('zbrtsDailyFee resp: ', resp);
        setDataSales(resp.data);
        setDataSource(resp.data);
        setDataSourceLoading(false);
        setExpDataSourceLoading(false);
        setOneTimeSvcDrawerLedgersState();
      })
      .catch(() => console.log('Oops zbrtsDailyFee errors!'));
  }

  const setOneTimeSvcDrawerLedgersState = (crfrom, crto) => {
    if (childFnRef?.current) {
      childFnRef.current(crfrom, crto);
    }
  };

  const onSearchChange = (value) => {
    console.log('Value: ', value);
    if (value.length > 1) {
      const searchRes = _.filter(dataSales, (o) =>
        _.includes(_.toString(Object.values(o)).toLowerCase(), value.toLowerCase()),
      );
      setDataSource(searchRes);
    } else {
      setDataSource(dataSales);
    }
  };

  const handlePagination = (e) => {
    if (e) {
      setIsPaginated(paginationJObj);
    } else {
      setIsPaginated(false);
    }
  };

  function onMonthChange(value) {
    if (value) {
      console.log('onMonthChange value: ~p', value);
      console.log('onMonthChange startOf: ~p', value.startOf('month'));
      console.log('onMonthChange endOf: ~p', value.endOf('month'));
      console.log('onMonthChange startOf: ~p', value.startOf('month'));
      console.log('onMonthChange endOf: ~p', value.endOf('month'));
      setCreatedFrom(value.clone().startOf('month'));
      setCreatedTo(value.clone().endOf('month'));
    }
  }

  function onQuarterChange(value) {
    if (value) {
      console.log('onQuarterChange value: ~p', value);
      console.log('onQuarterChange startOf: ~p', value.startOf('quarter'));
      console.log('onQuarterChange endOf: ~p', value.endOf('quarter'));
      setCreatedFrom(value.clone().startOf('quarter'));
      setCreatedTo(value.clone().endOf('quarter'));
    }
  }

  const onDrawerClose = () => {
    setIsOneTimeSvcDrawerVisible(false);
  };

  if (!brt_child_account) return null;

  return (
    <PageContainer
      breadcrumb={false}
      title={
        brt_child_account.data
          ? brt_child_account?.data?.mdm_stakeholder.name
          : formatMessage({ id: 'core.Services_provided', defaultMessage: 'Services provided' })
      }
      subTitle={<PageContainerSubTitle />}
      extra={<PageContainerExtra />}
      key="pagewrapper"
    >
      {brt_child_account.data ? (
        <Fragment>
          <Card hoverable className={styles.card} {...cardProps}>
            <Card.Meta
              title={
                <Fragment>
                  {!isSmallDevice
                    ? formatMessage({
                        id: 'core.Daily_services',
                        defaultMessage: 'Daily services',
                      })
                    : null}
                  <Tooltip
                    placement="bottom"
                    title={formatMessage({
                      id: 'core.edit_services_btn',
                      defaultMessage: 'edit services',
                    })}
                    arrow={{ pointAtCenter: true }}
                    color={settings.primaryColor}
                  >
                    <EditOutlined
                      style={{
                        marginLeft: '1em',
                        display: 'inline-flex',
                        cursor: 'pointer',
                        color: settings.primaryColor,
                      }}
                      onClick={() => {
                        setDailyFeeDocId(false);
                        setDailyFeeDocDate(false);
                        const crfrom = dayjs().clone().subtract(2, 'days').startOf('day');
                        const crto = dayjs().clone().add(27, 'days').endOf('day');
                        setOtsdCreatedFrom(crfrom);
                        setOtsdCreatedTo(crto);
                        //    setOtsdCreatedFrom(createdFrom);
                        //    setOtsdCreatedTo(createdTo);
                        setOtsdToday(dayjs().endOf('day'));
                        //   setOneTimeSvcDrawerLedgersState(
                        //     dateToGregorian(createdFrom.toDate()),
                        //     dateToGregorian(createdTo.toDate()),
                        //   );
                        setIsOneTimeSvcDrawerVisible(true);
                      }}
                    />
                  </Tooltip>
                  {!isSmallDevice ? (
                    <>
                      <DatePicker
                        style={{ marginLeft: '1em' }}
                        onChange={onQuarterChange}
                        picker="quarter"
                        //          defaultValue={createdFrom}
                      />
                      <DatePicker
                        style={{ marginLeft: '1em' }}
                        onChange={onMonthChange}
                        picker="month"
                        //            defaultValue={createdTo}
                      />
                    </>
                  ) : null}

                  <HeaderSearch
                    className={`${gh_styles.action} ${gh_styles.search}`}
                    style={{ marginLeft: '1em', display: 'inline-flex' }}
                    onSearch={(value) => {
                      console.log('input', value);
                    }}
                    onChange={onSearchChange}
                  />
                  <p style={{ float: 'right', display: 'inline-flex' }}>
                    {!isSmallDevice
                      ? `${formatMessage({
                          id: 'core.pagination',
                          defaultMessage: 'pagination',
                        })}: `
                      : null}
                    <Switch
                      style={{ marginLeft: '1em', marginTop: '0.4em' }}
                      checked={!!isPaginated}
                      onChange={handlePagination}
                      size="small"
                    />
                  </p>
                </Fragment>
              }
              description={
                <DataTableRender
                  dataSource={dataSource}
                  isPaginated={isPaginated}
                  dataSourceLoading={dataSourceLoading}
                  expDataSourceLoading={expDataSourceLoading}
                  SetSalesState={SetSalesState}
                  setExpDataSourceLoading={setExpDataSourceLoading}
                  setDailyFeeDocId={setDailyFeeDocId}
                  setDailyFeeDocDate={setDailyFeeDocDate}
                  setOtsdCreatedFrom={setOtsdCreatedFrom}
                  setOtsdCreatedTo={setOtsdCreatedTo}
                  setOtsdToday={setOtsdToday}
                  setIsOneTimeSvcDrawerVisible={setIsOneTimeSvcDrawerVisible}
                />
              }
            />
          </Card>
          <OneTimeSvcDrawer
            isOneTimeSvcDrawerVisible={isOneTimeSvcDrawerVisible}
            onDrawerClose={onDrawerClose}
            SetSalesState={SetSalesState}
            ref={childFnRef}
            createdFrom={otsdCreatedFrom}
            createdTo={otsdCreatedTo}
            today={otsdToday}
            dailyFeeDocId={dailyFeeDocId}
            dailyFeeDocDate={dailyFeeDocDate}
          />
        </Fragment>
      ) : (
        <BRTChildrenTable />
      )}
    </PageContainer>
  );
};

export default connect(
  ({
    settings,
    kz_login,
    kz_account,
    kz_children,
    child_account,
    brt_child_account,
    authority,
  }) => ({
    settings,
    kz_login,
    kz_account,
    kz_children,
    child_account,
    brt_child_account,
    authority,
  }),
)(ServicesProvided);
