import HeaderSearch from '@/pages/brt-portal/components/header-search';
import gh_styles from '@/pages/brt-portal/components/header-search/globhead.less';
import {
  zbrtDailyFeeBatchTo1C,
  zbrtDailyFeeBatchToDv,
  zbrtDailyFeesState,
  zbrtDailyFeeTo1C,
  zbrtDailyFeeToDv,
} from '@/pages/brt-portal/services/zbrt';
import styles from '@/pages/brt-portal/style.less';
import { cardProps } from '@/pages/brt-portal/utils/props';
import { dateToGregorian, gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import {
  CheckOutlined,
  IssuesCloseOutlined,
  SendOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-components';
import { Button, Card, DatePicker, Popconfirm, Switch, Table, Tooltip } from 'antd';
import dayjs from 'dayjs';
import quarterOfYear from 'dayjs/plugin/quarterOfYear';
import * as _ from 'lodash';
import numeral from 'numeral';
import { Fragment, useEffect, useState } from 'react';
import Moment from 'react-moment';
import { useMediaQuery } from 'react-responsive';
import { connect, getDvaApp, history, useIntl } from 'umi';
import DownloadDailyFeesStatePDF from '../components/download-daily-fees-state-pdf';
import PageContainerExtra from '../components/page-container-extra';

const NatalyDreams = (props) => {
  const { settings, kz_account, brt_account, authority } = props;

  const { formatMessage } = useIntl();
  const { RangePicker } = DatePicker;

  dayjs.extend(quarterOfYear);

  const [isPaginated, setIsPaginated] = useState({
    position: 'bottom',
    defaultPageSize: 50,
    showSizeChanger: true,
    pageSizeOptions: ['50', '100', '500'],
  });

  const [dataSource, setDataSource] = useState([]);
  const [dataSales, setDataSales] = useState([]);
  const [dataSourceLoading, setDataSourceLoading] = useState(false);
  const [isAccountDetailsDrawerIdVisible, setIsAccountDetailsDrawerIdVisible] = useState(false);
  const [selectedAccountId, setSelectedAccountId] = useState(false);
  const [createdFrom, setCreatedFrom] = useState(dayjs().subtract(7, 'days').startOf('quarter'));
  const [createdTo, setCreatedTo] = useState(dayjs().subtract(7, 'days').endOf('quarter'));
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });

  useEffect(() => {
    if (kz_account.data) SetSalesState();
  }, [kz_account, authority, createdFrom, createdTo]);

  function SetSalesState() {
    setDataSourceLoading(true);
    zbrtDailyFeesState({
      account_id: kz_account.data?.id,
      method: 'GET',
      created_from: dateToGregorian(createdFrom.add(3, 'hours').toDate()),
      created_to: dateToGregorian(createdTo.add(3, 'hours').toDate()),
    })
      .then((resp) => {
        console.log('zbrtDailyFeesState: ', resp);
        setDataSales(resp.data);
        setDataSource(resp.data);
        setDataSourceLoading(false);
      })
      .catch(() => console.log('Oops errors!'));
  }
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
      setIsPaginated({
        position: 'bottom',
        defaultPageSize: 50,
        showSizeChanger: true,
        pageSizeOptions: ['50', '100', '500'],
      });
    } else {
      setIsPaginated(false);
    }
  };

  function onRangeChange(value) {
    if (value) {
      setCreatedFrom(value[0].startOf('day'));
      setCreatedTo(value[1].endOf('day'));
    }
  }

  function onMonthChange(value) {
    if (value) {
      console.log('onMonthChange value: ', value);
      console.log('onMonthChange startOf: ', value.startOf('month'));
      console.log('onMonthChange endOf: ', value.endOf('month'));
      console.log('onMonthChange startOf: ', value.startOf('month'));
      console.log('onMonthChange endOf: ', value.endOf('month'));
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

  const btn_dv_clicked = (acc_id, df_doc_id) => {
    console.log('btn_dv_clicked Daily fee acc_id: ', acc_id);
    console.log('btn_dv_clicked Daily fee doc id: ', df_doc_id);
    zbrtDailyFeeToDv({
      account_id: acc_id,
      daily_fee_doc_id: df_doc_id,
      method: 'GET',
    })
      .then(() => {
        SetSalesState();
      })
      .catch(() => console.log('Oops zbrtDailyFeeToDv errors!'));
  };

  const btn_1c_clicked = (acc_id, df_doc_id) => {
    console.log('btn_1c_clicked Daily fee acc_id: ', acc_id);
    console.log('btn_1c_clicked Daily fee doc id: ', df_doc_id);
    zbrtDailyFeeTo1C({
      account_id: acc_id,
      daily_fee_doc_id: df_doc_id,
      method: 'GET',
    })
      .then(() => {
        SetSalesState();
      })
      .catch(() => console.log('Oops zbrtDailyFeeTo1C errors!'));
  };

  const btn_batch_dv_clicked = () => {
    console.log('btn_batch_dv_clicked docs_list to send : ', selectedRowKeys);
    zbrtDailyFeeBatchToDv({
      account_id: kz_account.data?.id,
      method: 'PUT',
      data: {
        daily_fee_doc_ids_list: selectedRowKeys,
      },
    })
      .then(() => {
        setSelectedRowKeys([]);
        SetSalesState();
      })
      .catch(() => console.log('Oops zbrtDailyFeeBatchToDv errors!'));
  };

  const btn_batch_1c_clicked = () => {
    console.log('btn_batch_1c_clicked docs_list to send : ', selectedRowKeys);
    zbrtDailyFeeBatchTo1C({
      account_id: kz_account.data?.id,
      method: 'PUT',
      data: {
        daily_fee_doc_ids_list: selectedRowKeys,
      },
    })
      .then(() => {
        setSelectedRowKeys([]);
        SetSalesState();
      })
      .catch(() => console.log('Oops zbrtDailyFeeBatchTo1C errors!'));
  };

  const stakeholder_filters = [
    ...new Map(dataSource?.map((item) => [item['stakeholder_name'], item])).values(),
  ].map((rec) => ({ text: rec.stakeholder_name, value: rec.stakeholder_name }));

  const columns = [
    {
      title: formatMessage({ id: 'core.doc_date', defaultMessage: 'Doc date' }),
      dataIndex: 'doc_date',
      key: 'doc_date',
      align: 'center',
      sorter: (a, b) => {
        if (a.doc_date && b.doc_date) {
          return a.doc_date - b.doc_date;
        }
        if (a.doc_date) {
          return 1;
        }
        if (b.doc_date) {
          return -1;
        }
        return 0;
      },
      sortDirections: ['descend', 'ascend', 'descend'],
      defaultSortOrder: 'descend',
      render: (text, record) => {
        if (record.doc_date) {
          return <Moment format="DD-MM-YYYY">{gregorianToDate(record.doc_date)}</Moment>;
        }
        return null;
      },
    },
    {
      title: formatMessage({ id: 'reseller_portal.account_name', defaultMessage: 'Account name' }),
      dataIndex: 'stakeholder_name',
      key: 'stakeholder_name',
      width: '35%',
      ellipsis: true,
      render: (text, record) => (
        <Button
          size="small"
          type="link"
          onClick={() => {
            getDvaApp()._store.dispatch({
              type: 'child_account/refresh',
              payload: { account_id: record.account_id },
            });
            getDvaApp()._store.dispatch({
              type: 'brt_child_account/refresh',
              payload: { account_id: record.account_id },
            });
            history.push('/int/brt/general-info');
            window.scrollTo({
              top: 0,
              left: 0,
              behavior: 'smooth',
            });
          }}
        >
          {text}
        </Button>
      ),

      filters: stakeholder_filters,
      //    filterMode: 'tree',
      filterSearch: true,
      onFilter: (value, record) => record.stakeholder_name.includes(value),
    },
    {
      title: formatMessage({ id: 'core.Contract', defaultMessage: 'Contract' }),
      dataIndex: 'contract_name',
      key: 'contract_name',
      render: (text, record) => <span>{record?.contract_name}</span>,
    },
    {
      title: <>{formatMessage({ id: 'core.Amount', defaultMessage: 'Amount' })}</>,
      dataIndex: 'summ_money',
      key: 'summ_money',
      align: 'right',
      render: (text, record) => (
        <Button
          size="small"
          type="link"
          onClick={() => {
            getDvaApp()._store.dispatch({
              type: 'child_account/refresh',
              payload: { account_id: record.account_id },
            });
            getDvaApp()._store.dispatch({
              type: 'brt_child_account/refresh',
              payload: { account_id: record.account_id },
            });
            history.push('/int/brt/services-provided');
            window.scrollTo({
              top: 0,
              left: 0,
              behavior: 'smooth',
            });
          }}
        >
          <span>
            {numeral(record.summ_money).format('0,0.00').replace(/,/g, ' ')}{' '}
            {formatMessage({ id: 'reseller_portal.rub_short', defaultMessage: 'rub' })}
            {record?.manually_corrected ? (
              <Tooltip
                placement="right"
                title={formatMessage({
                  id: 'core.manually_corrected',
                  defaultMessage: 'manually corrected',
                })}
                color={settings.primaryColor}
              >
                <IssuesCloseOutlined
                  style={{ color: settings.primaryColor, paddingLeft: '0.3em' }}
                />
              </Tooltip>
            ) : null}
          </span>
        </Button>
      ),
      filters: [
        {
          text: 'Ненулевые',
          value: true,
        },
        {
          text: 'Нулевые',
          value: false,
        },
        {
          text: 'Несовпадение',
          value: 'mismatch',
        },
      ],
      onFilter: (value, record) => {
        if (value === 'mismatch') {
          return record?.summ_money === 0.0 && record?.paymentwriteoff_delete_flag === 'true'
            ? false
            : record.paymentwriteoff_total
            ? record.paymentwriteoff_total !== record.summ_money
            : false;
        } else if (value) {
          return record.summ_money > 0.0;
        } else {
          return !(record.summ_money > 0.0);
        }
      },
    },
    {
      title: formatMessage({ id: 'core.Docsvision', defaultMessage: 'Docsvision' }),
      dataIndex: 'btn_dv',
      key: 'btn_dv',
      align: 'center',
      render: (text, record) => {
        if (record?.account_services_report) {
          return (
            <Fragment>
              {record?.account_services_report?.pvt_modified <
                record?.dv_account_services_report_sent_ts ||
              record?.account_services_report?.pvt_modified < record?.dv_docs_pack_sent_ts ? (
                <Tooltip
                  placement="bottom"
                  title={
                    <Moment format="YYYY-MM-DD HH:mm">
                      {gregorianToDate(
                        record?.dv_account_services_report_sent_ts
                          ? record?.dv_account_services_report_sent_ts
                          : record?.dv_docs_pack_sent_ts,
                      )}
                    </Moment>
                  }
                  arrow={{ pointAtCenter: true }}
                  color={settings.primaryColor}
                >
                  <CheckOutlined style={{ color: settings.primaryColor }} />
                </Tooltip>
              ) : null}
              {authority?.currentAuthority?.includes('send_registry_outside') ? (
                <Popconfirm
                  title={`${formatMessage({
                    id: 'core.SendToDv',
                    defaultMessage: 'Send reports to Docsvision',
                  })}?`}
                  okText={formatMessage({ id: 'core.Send_btn', defaultMessage: 'Send' })}
                  cancelText={formatMessage({ id: 'core.Cancel', defaultMessage: 'Cancel' })}
                  onConfirm={() => {
                    btn_dv_clicked(record?.account_id, record?.id);
                  }}
                >
                  <Tooltip
                    placement="left"
                    title={formatMessage({ id: 'core.send_btn', defaultMessage: 'send' })}
                    arrow={{ pointAtCenter: true }}
                    color={
                      record?.dv_account_services_report_sent_ts
                        ? settings.secondaryColor
                        : settings.primaryColor
                    }
                  >
                    <Button
                      style={{
                        marginLeft: '1em',
                      }}
                      danger
                      type="link"
                      size="small"
                      icon={
                        <SendOutlined
                          style={{
                            color:
                              record?.dv_account_services_report_sent_ts ||
                              record?.dv_docs_pack_sent_ts
                                ? settings.secondaryColor
                                : settings.primaryColor,
                          }}
                        />
                      }
                    />
                  </Tooltip>
                </Popconfirm>
              ) : null}
            </Fragment>
          );
        }
      },
    },

    {
      title: '1C',
      dataIndex: 'btn_1c',
      key: 'btn_1c',
      align: 'center',
      render: (text, record) => (
        <Fragment>
          {' '}
          {record?.account_services_report ? (
            <Fragment>
              {record?.send_fees_to_bp1c_attempt ? (
                <Tooltip
                  placement="bottom"
                  title={
                    <Moment format="YYYY-MM-DD HH:mm">
                      {gregorianToDate(record?.send_fees_to_bp1c_attempt)}
                    </Moment>
                  }
                  arrow={{ pointAtCenter: true }}
                  color={settings.primaryColor}
                >
                  <CheckOutlined style={{ color: settings.primaryColor }} />
                </Tooltip>
              ) : null}

              {authority?.currentAuthority?.includes('send_registry_outside') ? (
                <Popconfirm
                  title={`${formatMessage({
                    id: 'core.SendTo1C',
                    defaultMessage: 'Send daily services to 1C',
                  })}?`}
                  okText={formatMessage({ id: 'core.Send_btn', defaultMessage: 'Send' })}
                  cancelText={formatMessage({ id: 'core.Cancel', defaultMessage: 'Cancel' })}
                  onConfirm={() => {
                    btn_1c_clicked(record?.account_id, record?.id);
                  }}
                >
                  <Tooltip
                    placement="bottom"
                    title={formatMessage({ id: 'core.send_btn', defaultMessage: 'send' })}
                    arrow={{ pointAtCenter: true }}
                    color={
                      record?.send_fees_to_bp1c_attempt
                        ? settings.secondaryColor
                        : settings.primaryColor
                    }
                  >
                    <Button
                      style={{
                        marginLeft: '1em',
                      }}
                      danger
                      type="link"
                      size="small"
                      icon={
                        <SendOutlined
                          style={{
                            color: record?.send_fees_to_bp1c_attempt
                              ? settings.secondaryColor
                              : settings.primaryColor,
                          }}
                        />
                      }
                    />
                  </Tooltip>
                </Popconfirm>
              ) : null}
            </Fragment>
          ) : null}
          {record?.paymentwriteoff_status_msg?.paymentwriteoff_status ? (
            <Tooltip
              placement="bottom"
              title={record?.paymentwriteoff_status_msg?.paymentwriteoff_status?.error}
              arrow={{ pointAtCenter: true }}
              color={settings.primaryColor}
            >
              <WarningOutlined style={{ color: settings.primaryColor, marginLeft: '5px' }} />
            </Tooltip>
          ) : null}
          {record?.paymentwriteoff_total && record?.paymentwriteoff_delete_flag === 'false' ? (
            record.paymentwriteoff_total !== record.summ_money ? (
              <span>
                ({numeral(record.paymentwriteoff_total).format('0,0.00').replace(/,/g, ' ')}{' '}
                {formatMessage({ id: 'reseller_portal.rub_short', defaultMessage: 'rub' })})
              </span>
            ) : null
          ) : null}
        </Fragment>
      ),
      //      },
    },
    {
      title: formatMessage({ id: 'core.1c_approved', defaultMessage: '1C approved' }),
      dataIndex: 'btn_1c_approved',
      key: 'btn_1c_approved',
      align: 'center',
      render: (text, record) =>
        record?.paymentwriteoff_held === 'true' ? (
          <CheckOutlined style={{ color: settings.primaryColor }} />
        ) : null,

      filters: [
        {
          text: 'Проведен',
          value: true,
        },
        {
          text: 'Не проведен',
          value: false,
        },
      ],
      onFilter: (value, record) => {
        if (value) {
          return record?.paymentwriteoff_held === 'true';
        } else {
          return !(record?.paymentwriteoff_held === 'true');
        }
      },
    },
  ];

  const onSelectChange = (newSelectedRowKeys) => {
    console.log('selectedRowKeys changed: ', newSelectedRowKeys);
    setSelectedRowKeys(newSelectedRowKeys);
  };
  const rowSelection = {
    selectedRowKeys,
    onChange: onSelectChange,
  };
  const hasSelected = selectedRowKeys.length > 0;

  return (
    <PageContainer
      breadcrumb={false}
      title={formatMessage({ id: 'menu.dbsync.nataly_dreams', defaultMessage: 'Cheat sheet' })}
      extra={<PageContainerExtra />}
      key="pagewrapper"
    >
      <Fragment>
        <Card hoverable className={styles.card} {...cardProps}>
          <Card.Meta
            title={
              <Fragment>
                {!hasSelected ? (
                  !isSmallDevice ? (
                    <>
                      <DownloadDailyFeesStatePDF
                        style={{ cursor: 'pointer' }}
                        account_id={kz_account.data?.id}
                        created_to={dateToGregorian(createdTo.toDate())}
                        created_from={dateToGregorian(createdFrom.toDate())}
                        filename="aux_fees_report.pdf"
                      />

                      <RangePicker
                        format="DD.MM.YYYY"
                        style={{ marginLeft: '1em', display: 'inline-flex' }}
                        onChange={onRangeChange}
                        defaultValue={[createdFrom, createdTo]}
                      />
                      <DatePicker
                        style={{ marginLeft: '1em' }}
                        onChange={onQuarterChange}
                        picker="quarter"
                        //      defaultValue={createdFrom}
                      />
                      <DatePicker
                        style={{ marginLeft: '1em' }}
                        onChange={onMonthChange}
                        picker="month"
                      />
                    </>
                  ) : null
                ) : (
                  <>
                    <Popconfirm
                      title={`${formatMessage({
                        id: 'core.SendToDv',
                        defaultMessage: 'Send reports to Docsvision',
                      })}?`}
                      okText={formatMessage({ id: 'core.Send_btn', defaultMessage: 'Send' })}
                      cancelText={formatMessage({ id: 'core.Cancel', defaultMessage: 'Cancel' })}
                      onConfirm={() => {
                        console.log('Clicked Send selection to DV button: ', selectedRowKeys);
                        btn_batch_dv_clicked();
                      }}
                    >
                      <Button style={{ marginLeft: '1em' }}>
                        {`${formatMessage({
                          id: 'core.SendToDv',
                          defaultMessage: 'Send selection to Docsvision',
                        })}`}
                      </Button>
                    </Popconfirm>

                    <Popconfirm
                      title={`${formatMessage({
                        id: 'core.SendTo1C',
                        defaultMessage: 'Send daily services to 1C',
                      })}?`}
                      okText={formatMessage({ id: 'core.Send_btn', defaultMessage: 'Send' })}
                      cancelText={formatMessage({ id: 'core.Cancel', defaultMessage: 'Cancel' })}
                      onConfirm={() => {
                        console.log('Clicked Send selection to 1C button: ', selectedRowKeys);
                        btn_batch_1c_clicked();
                      }}
                    >
                      <Button style={{ marginLeft: '1em' }}>
                        {`${formatMessage({
                          id: 'core.SendTo1C',
                          defaultMessage: 'Send selection to 1C',
                        })}`}
                      </Button>
                    </Popconfirm>
                  </>
                )}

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
              <Table
                rowSelection={rowSelection}
                dataSource={dataSource}
                rowKey="id"
                showSorterTooltip={false}
                columns={columns}
                bordered
                pagination={isPaginated}
                loading={dataSourceLoading}
                size="small"
                style={{ backgroundColor: 'white' }}
                rowClassName={(record) => (record.hide_from_customers ? 'table-row-dark' : null)}
              />
            }
          />
        </Card>
      </Fragment>
    </PageContainer>
  );
};

export default connect(({ settings, kz_account, brt_account, authority }) => ({
  settings,
  kz_account,
  brt_account,
  authority,
}))(NatalyDreams);
