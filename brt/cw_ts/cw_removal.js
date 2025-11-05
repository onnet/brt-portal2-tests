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

import CWRemovalDrawer from './components/cw-removal-drawer';

const { RangePicker } = DatePicker;

const CWRemoval = (props) => {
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
      application_type: 'removal',
    })
      .then((resp) => {
        console.log('zbrtCustomsWarehouseApplications resp: ', resp);
        setRequestData(false);
        setDataSourceAppAll(resp.data);
        const dataFiltered = resp.data.filter(
          (app) => app.application_type === 'removal' || app.type === 'removal',
        );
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

  const statuses = [
    {
      value: 'created',
      label: formatMessage({
        id: 'zts.created',
        defaultMessage: 'Created',
      }),
      key: 'created',
      color: 'lightyellow',
    },
    {
      value: 'New',
      label: formatMessage({
        id: 'zts.New',
        defaultMessage: 'New',
      }),
      key: 'New',
      color: 'lightyellow',
    },
    {
      value: 'For_execution',
      label: formatMessage({
        id: 'zts.For_execution',
        defaultMessage: 'For_execution',
      }),
      key: 'For_execution',
      color: 'lightgray',
    },
    {
      value: 'Planned_in_part',
      label: formatMessage({
        id: 'zts.Planned_in_part',
        defaultMessage: 'Planned in part',
      }),
      key: 'Planned_in_part',
      color: 'lightgray',
    },
    {
      value: 'Planned',
      label: formatMessage({
        id: 'zts.Planned',
        defaultMessage: 'Planned',
      }),
      key: 'Planned',
      color: 'lightgray',
    },
    {
      value: 'Ready_for_picking',
      label: formatMessage({
        id: 'zts.Ready_for_picking',
        defaultMessage: 'Ready for picking',
      }),
      key: 'Ready_for_picking',
      color: 'lightgreen',
    },
    {
      value: 'Picking_available',
      label: formatMessage({
        id: 'zts.Picking_available',
        defaultMessage: 'Picking available',
      }),
      key: 'Picking_available',
      color: 'lightgreen',
    },
    {
      value: 'Picking_in_progress',
      label: formatMessage({
        id: 'zts.Picking_in_progress',
        defaultMessage: 'Picking in progress',
      }),
      key: 'Picking_in_progress',
      color: 'lightgreen',
    },
    {
      value: 'Ready_for_shipping',
      label: formatMessage({
        id: 'zts.Ready_for_shipping',
        defaultMessage: 'Ready for shipping',
      }),
      key: 'Ready_for_shipping',
      color: 'green',
    },
    {
      value: 'Shipped',
      label: formatMessage({
        id: 'zts.Shipped',
        defaultMessage: 'Shipped',
      }),
      key: 'Shipped',
      color: 'darkgreen',
    },
    {
      value: 'Locked',
      label: formatMessage({
        id: 'zts.Locked',
        defaultMessage: 'Locked',
      }),
      key: 'Locked',
      color: 'red',
    },
    {
      value: 'Canceled',
      label: formatMessage({
        id: 'zts.Canceled',
        defaultMessage: 'Canceled',
      }),
      key: 'Canceled',
      color: 'red',
    },
    {
      value: 'Deleted',
      label: formatMessage({
        id: 'zts.AttemptToDeleteSent',
        defaultMessage: 'Deleted',
      }),
      key: 'attempt_to_delete_sent',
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
      ellipsis: true,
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
            history.push('/int/brt/cw_ts/cw_removal');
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
      title: formatMessage({ id: 'core.Containers', defaultMessage: 'Containers' }),
      key: 'containers',
      render: (text, record) => {
        if (record.lots) {
          const pallets = new Set();
          Object.keys(record.lots).map((lot) => {
            Object.keys(record.lots[lot]).map((pallet) => {
              if (pallet !== 'lotInfo') {
                pallets.add(record.lots[lot][pallet].Pallet);
              }
            });
          });
          return pallets.join(', ');
        } else {
          return <></>;
        }
      },
      align: 'center',
      ellipsis: true,
    },
    {
      title: formatMessage({ id: 'zts.DeclarationLots', defaultMessage: 'Declaration/Lots' }),
      key: 'declaration',
      render: (text, record) => {
        if (record.declaration && record.lots) {
          let out = '';
          const declar = record.declaration.split('/');
          Object.keys(record.lots).map((lot, index) => {
            const lotSplit = lot.split('-');
            if (lotSplit.length === 3) {
              const decl = lotSplit[1];
              out += index === 0 ? lotSplit[2] : `, ${lotSplit[2]}`;
            } else {
              out += index === 0 ? lot : `, ${lot}`;
            }
          });
          return (
            <Tooltip
              title={`${declar[2] ? declar[2] : record.declaration} / ${out}`}
              placement="topLeft"
            >
              {declar[2] ? declar[2] : record.declaration}
              <br />
              {out}
            </Tooltip>
          );
        }
      },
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
      key: 'info',
      render: (text, record) => (
        <ZoomInOutlined
          style={{ color: settings.primaryColor, marginLeft: '1em' }}
          onClick={() => {
            setRequestData(record);
            setIsCWDrawerVisible(true);
          }}
        />
      ),
      ellipsis: true,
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
      ellipsis: true,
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
                id: 'core.CustomsWarehouseRemoval',
                defaultMessage: 'Сustoms Warehouse Removal',
              })
        }
        subTitle={
          brt_child_account.data ? (
            <>
              <span style={{ paddingRight: '0.7em' }}>
                {formatMessage({
                  id: 'core.CustomsWarehouseRemoval',
                  defaultMessage: 'Сustoms Warehouse Removal',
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
                  tableLayout={'fixed'}
                />
              }
            />
          </Card>
          {isCWDrawerVisible ? (
            <CWRemovalDrawer
              requestData={requestData}
              isCWDrawerVisible={isCWDrawerVisible}
              setIsCWDrawerVisible={setIsCWDrawerVisible}
              onisCWDrawerVisible={onisCWDrawerVisible}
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
)(CWRemoval);
