import PageContainerExtra from '@/pages/brt-portal/brt/components/page-container-extra';
import PageContainerSubTitle from '@/pages/brt-portal/brt/components/PageContainerSubTitle';
import styles from '@/pages/brt-portal/brt/style.less';
import { ztsCustomsWarehouseApplications } from '@/pages/brt-portal/services/zts';
import { cardProps } from '@/pages/brt-portal/utils/props';
import { dateToGregorian, gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import { InfoCircleOutlined, PlusCircleOutlined, ZoomInOutlined } from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-components';
import { App, Button, Card, DatePicker, Radio, Table, Tooltip } from 'antd';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { Fragment, useEffect, useState } from 'react';
import Moment from 'react-moment';
import { useMediaQuery } from 'react-responsive';
import { connect, history, useIntl } from 'umi';
import CWLogDrawer from './components/cw-log-drawer';

import CWPlacementDrawer from './components/cw-placement-drawer';

const { RangePicker } = DatePicker;

const CWPlacement = (props) => {
  const { dispatch, settings, kz_account, child_account, brt_child_account } = props;
  const { formatMessage } = useIntl();
  const isSmallDevice = useMediaQuery({ maxWidth: 991 });

  //  const [, forceUpdate] = useState();
  const [dataSourceApp, setDataSourceApp] = useState([]);
  const [dataSourceAppAll, setDataSourceAppAll] = useState([]);
  const [dataSourceLoading, setDataSourceLoading] = useState(false);
  const [createdFrom, setCreatedFrom] = useState(dayjs().subtract(3, 'month').startOf('day'));
  const [createdTo, setCreatedTo] = useState(dayjs().endOf('day'));
  const [clientShow, setClientShow] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [requestData, setRequestData] = useState(false);
  const [isCWLogDrawerVisible, setIsCWLogDrawerVisible] = useState(false);

  const [isCWDrawerVisible, setIsCWDrawerVisible] = useState(false);
  //  const [isRequestDetailsDrawerVisible, setIsRequestDetailsDrawerVisible] = useState(false);

  useEffect(() => {
    if (kz_account.data) SetAppListState();
    if (child_account.data !== undefined) {
      setClientShow(true);
    } else {
      setClientShow(false);
    }
  }, [kz_account, child_account, createdTo, createdFrom]);

  useEffect(() => {
    if (showAll) setDataSourceApp(dataSourceAppAll);
    else
      setDataSourceApp(
        dataSourceAppAll.filter(
          (x) => !['deleted', 'canceled', 'error', 'closed'].includes(x.application_state),
        ),
      );
  }, [showAll]);

  const inputStyle = { maxWidth: '11em' };

  const onisCWDrawerVisible = () => {
    //  setIsRequestDetailsDrawerVisible(false);
    setIsCWDrawerVisible(false);
    setRequestData(false);
  };

  const onisCWLogDrawerVisible = () => {
    //  setIsRequestDetailsDrawerVisible(false);
    setIsCWLogDrawerVisible(false);
    setRequestData(false);
  };

  function SetAppListState() {
    setDataSourceLoading(true);
    ztsCustomsWarehouseApplications({
      account_id: child_account?.data?.id || kz_account?.data?.id,
      method: 'GET',
      created_to: dateToGregorian(createdTo.toDate()),
      created_from: dateToGregorian(createdFrom.toDate()),
      application_type: 'placement',
    })
      .then((resp) => {
        console.log('zbrtCustomsWarehouseApplications resp: ', resp);
        setRequestData(false);
        const dataFiltered = resp.data.filter(
          (app) => app.application_type === 'placement' || app.type === 'placement',
        );
        setDataSourceAppAll(dataFiltered);
        setDataSourceApp(
          dataFiltered.filter(
            (x) => !['deleted', 'canceled', 'error', 'closed'].includes(x.application_state),
          ),
        );
        setDataSourceLoading(false);
      })
      .catch(() => console.log('Oops zbrtCustomsWarehouseApplications errors!'));
  }

  function onRangeChange(value, dateString) {
    if (value) {
      setCreatedFrom(value[0]);
      setCreatedTo(value[1].endOf('day'));
    }
  }

  dayjs.extend(utc);
  dayjs.extend(timezone);

  const ATWTargetOptions = [
    {
      value: 'long_storage',
      label: formatMessage({
        id: 'core.customs_warehouse.long_storage',
        defaultMessage: 'Long-term storage',
      }),
      key: 'long_storage',
    },
    {
      value: 'operations',
      label: formatMessage({
        id: 'core.customs_warehouse.operations',
        defaultMessage: 'Conducting warehouse operations',
      }),
      key: 'operations',
    },
    {
      value: 'preparing_goods',
      label: formatMessage({
        id: 'core.customs_warehouse.preparing_goods',
        defaultMessage: 'Preparing goods for further procedure',
      }),
      key: 'preparing_goods',
    },
    {
      value: 'change_of_owner',
      label: formatMessage({
        id: 'core.customs_warehouse.Change_of_owner',
        defaultMessage: 'Change of ownership',
      }),
      key: 'change_of_owner',
    },
  ];

  const ATWIncomeOptions = [
    {
      value: 'moving_from_covw_tsw',
      label: formatMessage({
        id: 'core.customs_warehouse.moving_from_covw_tsw',
        defaultMessage: 'Moving from a covered warehouse TSW',
      }),
      key: 'moving_from_covw_tsw',
    },
    {
      value: 'unloading',
      label: formatMessage({
        id: 'core.customs_warehouse.unloading',
        defaultMessage: 'Unloading from a container TSW',
      }),
      key: 'unloading',
    },
    {
      value: 'moving_container_from_tsw',
      label: formatMessage({
        id: 'core.customs_warehouse.moving_container_from_tsw',
        defaultMessage: 'Moving a container from a TSW',
      }),
      key: 'moving_container_from_tsw',
    },
    {
      value: 'by_container_ship',
      label: formatMessage({
        id: 'core.customs_warehouse.by_container_ship',
        defaultMessage: 'Arrival by container ship (auto visit)',
      }),
      key: 'by_container_ship',
    },
    {
      value: 'by_truck',
      label: formatMessage({
        id: 'core.customs_warehouse.by_truck',
        defaultMessage: 'Arrival by truck (auto visit)',
      }),
      key: 'by_truck',
    },
  ];

  const statuses = [
    {
      value: 'created',
      label: formatMessage({
        id: 'core.customs_warehouse.created',
        defaultMessage: 'Created',
      }),
      key: 'created',
      color: 'lightyellow',
    },
    {
      value: 'sended',
      label: formatMessage({
        id: 'core.customs_warehouse.sended',
        defaultMessage: 'Sended',
      }),
      key: 'sended',
      color: 'lightping',
    },
    {
      value: 'confirmed',
      label: formatMessage({
        id: 'core.customs_warehouse.confirmed',
        defaultMessage: 'Confirmed',
      }),
      key: 'confirmed',
      color: 'lightgray',
    },
    {
      value: 'waiting',
      label: formatMessage({
        id: 'core.customs_warehouse.waiting',
        defaultMessage: 'Waiting',
      }),
      key: 'waiting',
      color: 'lightgreen',
    },
    {
      value: 'ready',
      label: formatMessage({
        id: 'core.customs_warehouse.ready',
        defaultMessage: 'Ready',
      }),
      key: 'ready',
      color: 'green',
    },
    {
      value: 'finished',
      label: formatMessage({
        id: 'core.customs_warehouse.on_wirehouse',
        defaultMessage: 'On Wirehouse',
      }),
      key: 'finished',
      color: 'darkgreen',
    },
    {
      value: 'deleted',
      label: formatMessage({
        id: 'core.customs_warehouse.deleted',
        defaultMessage: 'Deleted',
      }),
      key: 'deleted',
      color: 'red',
    },
  ];

  const DateNow = new Date();
  const [filteredInfo, setFilteredInfo] = useState({
    application_state: ['filter'],
    created: null,
  });

  const columns_applications = [
    {
      title: formatMessage({ id: 'core.Number', defaultMessage: 'Number' }),
      dataIndex: 'application_number',
      key: 'application_number',
      render: (text, record) => {
        return record.application_number;
      },
      align: 'center',
    },
    {
      title: formatMessage({
        id: 'core.customs_warehouse.Delivery_date',
        defaultMessage: 'Arrival Time',
      }),
      key: 'date',
      render: (text, record) =>
        record?.values.date
          ? //  record?.values.date
            //      dayjs(record?.values.date).tz('Europe/Moscow').format('YYYY-MM-DD HH:mm')
            dayjs(record?.values.date).format('YYYY-MM-DD HH:mm')
          : //    : dayjs(record?.values.date).tz('Europe/Moscow').format('YYYY-MM-DD HH:mm'),
            dayjs(record?.values.date).format('YYYY-MM-DD HH:mm'),
      sorter: (a, b) => {
        if (new Date(a.values.date) < new Date(b.values.date)) return -1;
        if (new Date(a.values.date) > new Date(b.values.date)) return 1;
        return 0;
      },
      ellipsis: true,
    },
    {
      title: formatMessage({
        id: 'zts.Client',
        defaultMessage: 'Client',
      }),
      key: 'stakeholder_name',
      render: (text, record) => (
        <Button
          size="small"
          type="link"
          onClick={() => {
            dispatch({
              type: 'child_account/refresh',
              payload: { account_id: record.account_id },
            });
            dispatch({
              type: 'brt_child_account/refresh',
              payload: { account_id: record.account_id },
            });
            history.push('/int/brt/cw-ts/cw-placement');
            window.scrollTo({
              top: 0,
              left: 0,
              behavior: 'smooth',
            });
          }}
        >
          {record?.stakeholder_name}
        </Button>
      ),
      sorter: (a, b) => a.stakeholder_name - b.stakeholder_name,
      hidden: clientShow,
      ellipsis: true,
    },
    {
      title: formatMessage({ id: 'core.CreatedDate', defaultMessage: 'Created' }),
      key: 'created',
      render: (text, record) => {
        return <Moment format="YYYY-MM-DD HH:mm">{gregorianToDate(record?.created)}</Moment>;
      },
      sorter: (a, b) => a.created - b.created,
      defaultSortOrder: ['descend'],
      filteredValue: filteredInfo.created || null,
      onFilter: (value, record) => {
        if (record?.created < value) {
          return false;
        } else {
          return true;
        }
      },
      align: 'center',
      ellipsis: true,
    },
    {
      title: formatMessage({ id: 'core.LastEditDate', defaultMessage: 'Edited Date' }),
      key: 'modified',
      render: (text, record) =>
        record?.modified ? (
          <Moment format="YYYY-MM-DD HH:mm">{gregorianToDate(record?.modified)}</Moment>
        ) : (
          <Moment format="YYYY-MM-DD HH:mm">{gregorianToDate(record?.created)}</Moment>
        ),
      sorter: (a, b) => a.modified - b.modified,
      align: 'center',
      ellipsis: true,
    },
    {
      title: formatMessage({
        id: 'core.customs_warehouse.income_type',
        defaultMessage: 'Type of cargo arrival',
      }),
      key: 'income_type',
      align: 'center',
      render: (text, record) => {
        const localATWIncomeOptions = ATWIncomeOptions.filter(
          (val) => val.key === record.values.income_type,
        );
        if (localATWIncomeOptions.length > 0) return localATWIncomeOptions[0].label;
        else return record.values.income_type;
      },
      ellipsis: true,
    },
    {
      title: formatMessage({
        id: 'core.customs_warehouse.purpose',
        defaultMessage: 'Purpose of placing goods on a CW',
      }),
      key: 'purpose',
      align: 'center',
      render: (text, record) => {
        const localATWTargetOptions = ATWTargetOptions.filter(
          (val) => val.key === record.values.purpose,
        );
        if (localATWTargetOptions.length > 0) return localATWTargetOptions[0].label;
        else return record.values.purpose;
      },
      ellipsis: true,
    },
    {
      title: formatMessage({ id: 'core.Containers', defaultMessage: 'Containers' }),
      key: 'containers',
      render: (text, record) =>
        record.declaration_data?.DeclarationCntsString || record.im70Containers,
      align: 'center',
      ellipsis: true,
    },
    {
      title: formatMessage({ id: 'core.Comment', defaultMessage: 'Comment' }),
      key: 'comment',
      render: (text, record) => {
        return record.values.comment;
      },
      align: 'center',
      ellipsis: true,
    },
    {
      title: formatMessage({ id: 'core.Application_state', defaultMessage: 'State' }),
      key: 'application_state',
      render: (text, record) => {
        const localStatuses = statuses.filter((val) => val.key === record.application_state);
        if (localStatuses.length > 0) return localStatuses[0].label;
        else return record.application_state;
      },
      onCell: (record) => {
        const localStatuses = statuses.filter((val) => val.key === record.application_state);
        if (localStatuses.length > 0)
          return {
            style: { background: localStatuses[0].color },
          };
        else return {};
      },
      //  filteredValue: filteredInfo.application_state || null,
      //  onFilter: (value, record) => {
      //    return !(
      //      record.application_state.includes('success') ||
      //      record.application_state.includes('reject')
      //    );
      //  },
      align: 'center',
      style: (text, record) => {
        const localStatuses = statuses.filter((val) => val.key === record.application_state);
        if (localStatuses.length > 0) return { backgroundColor: localStatuses[0].color };
        else return { backgroundColor: 'white' };
      },
      ellipsis: true,
    },
    {
      title: '',
      key: 'show',
      render: (text, record) => (
        <ZoomInOutlined
          style={{ color: settings.primaryColor, marginLeft: '1em' }}
          onClick={() => {
            setRequestData(record);
            setIsCWDrawerVisible(true);
          }}
        />
      ),
    },
    {
      title: '',
      key: 'info',
      render: (text, record) => (
        <Tooltip
          title={formatMessage({
            id: 'core.Details',
            defaultMessage: 'Details',
          })}
        >
          <InfoCircleOutlined
            style={{ color: settings.primaryColor, marginLeft: '1em' }}
            onClick={() => {
              setRequestData(record);
              setIsCWLogDrawerVisible(true);
            }}
          />
        </Tooltip>
      ),
    },
  ];

  return (
    <App>
      <PageContainer
        breadcrumb={false}
        title={
          brt_child_account.data
            ? brt_child_account.data.mdm_stakeholder.name
            : formatMessage({
                id: 'core.CustomsWarehousePlacement',
                defaultMessage: 'Сustoms Warehouse Placement',
              })
        }
        subTitle={
          brt_child_account.data ? (
            <>
              <span style={{ paddingRight: '0.7em' }}>
                {formatMessage({
                  id: 'core.CustomsWarehousePlacement',
                  defaultMessage: 'Сustoms Warehouse Placement',
                })}
              </span>
              <PageContainerSubTitle />
            </>
          ) : null
        }
        extra={<PageContainerExtra />}
        key="pagewrapper"
      >
        <Fragment>
          <Card
            hoverable
            className={styles.card}
            {...cardProps}
            title={
              <Fragment>
                {!isSmallDevice ? (
                  <>
                    <span style={{ marginLeft: '0.5em', display: 'inline-flex' }}>
                      {`${formatMessage({
                        id: 'core.CreateDate',
                        defaultMessage: 'Create Date',
                      })}:`}
                    </span>{' '}
                    <RangePicker
                      format="DD.MM.YYYY"
                      style={{ marginLeft: '1em', display: 'inline-flex' }}
                      onChange={onRangeChange}
                      defaultValue={[createdFrom, createdTo]}
                    />
                  </>
                ) : null}
                <Radio.Group
                  style={{ marginLeft: 10 }}
                  value={showAll}
                  //  buttonStyle="solid"
                  onChange={(e) => setShowAll(e.target.value)}
                  options={[
                    {
                      value: false,
                      label: formatMessage({
                        id: 'core.Autovizit.Active',
                        defaultMessage: 'Active',
                      }),
                    },
                    {
                      value: true,
                      label: formatMessage({
                        id: 'core.Autovizit.All',
                        defaultMessage: 'All',
                      }),
                    },
                  ]}
                />
                {child_account?.data !== undefined ? (
                  <PlusCircleOutlined
                    style={{ color: settings.primaryColor, marginLeft: '1em' }}
                    onClick={() => {
                      setIsCWDrawerVisible(true);
                    }}
                  />
                ) : (
                  <></>
                )}
              </Fragment>
            }
          >
            <Card.Meta
              key="customs_warehouse_card_meta"
              description={
                <Table
                  key="customs_warehouse_table"
                  rowKey={(record) => `request_${record.id}`}
                  dataSource={dataSourceApp}
                  //  dataSource={dataSourceApp?.data?.filter(isFilter())}
                  columns={columns_applications}
                  loading={dataSourceLoading}
                  pagination={false}
                  showHeader
                  size="small"
                  scroll={{ x: false }}
                />
              }
            />
          </Card>
          {isCWDrawerVisible ? (
            <CWPlacementDrawer
              requestData={requestData}
              isCWDrawerVisible={isCWDrawerVisible}
              setIsCWDrawerVisible={setIsCWDrawerVisible}
              onisCWDrawerVisible={onisCWDrawerVisible}
              ATWTargetOptions={ATWTargetOptions}
              ATWIncomeOptions={ATWIncomeOptions}
              SetAppListState={SetAppListState}
              isCWLogDrawerVisible={isCWLogDrawerVisible}
              setIsCWLogDrawerVisible={setIsCWLogDrawerVisible}
              onisCWLogDrawerVisible={onisCWLogDrawerVisible}
              //              setIsRequestDetailsDrawerVisible={setIsRequestDetailsDrawerVisible}
            />
          ) : (
            <></>
          )}
          {isCWLogDrawerVisible ? (
            <CWLogDrawer
              requestData={requestData}
              isCWLogDrawerVisible={isCWLogDrawerVisible}
              setIsCWLogDrawerVisible={setIsCWLogDrawerVisible}
              onisCWLogDrawerVisible={onisCWLogDrawerVisible}
            />
          ) : (
            <></>
          )}
        </Fragment>
      </PageContainer>
    </App>
  );
};

export default connect(
  ({ kz_login, kz_account, kz_children, child_account, brt_child_account, settings }) => ({
    kz_login,
    kz_account,
    kz_children,
    child_account,
    brt_child_account,
    settings,
  }),
)(CWPlacement);
