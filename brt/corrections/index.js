import { zbrtCorrections, zbrtDailyFeesState } from '@/pages/brt-portal/services/zbrt';
import styles from '@/pages/brt-portal/style.less';
import { cardProps } from '@/pages/brt-portal/utils/props';
import { dateToGregorian, gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import { DownOutlined, RightOutlined } from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-components';
import { Card, Checkbox, Collapse, DatePicker, Flex, Radio, Spin, Table, Tooltip } from 'antd';
import dayjs from 'dayjs';
import 'dayjs/locale/ru';
import quarterOfYear from 'dayjs/plugin/quarterOfYear';
import { Fragment, useEffect, useState } from 'react';
import Moment from 'react-moment';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';
import PageContainerExtra from '../components/PageContainerExtra';
import DownloadCorrectionsPDF from './DownloadCorrectionsPDF';

const NatalyDreams = (props) => {
  const { settings, kz_account, brt_account, authority } = props;

  const { formatMessage } = useIntl();
  const { RangePicker } = DatePicker;

  dayjs.extend(quarterOfYear);
  dayjs.locale('ru');

  const [isPaginated, setIsPaginated] = useState({
    position: 'bottom',
    defaultPageSize: 50,
    showSizeChanger: true,
    pageSizeOptions: ['50', '100', '500'],
  });

  const [corrections, setCorrections] = useState([]);
//  const [dataSource, setDataSource] = useState([]);
//  const [dataSales, setDataSales] = useState([]);
  const [isAccountDetailsDrawerIdVisible, setIsAccountDetailsDrawerIdVisible] = useState(false);
  const [selectedAccountId, setSelectedAccountId] = useState(false);
  const [dataSourceLoading, setDataSourceLoading] = useState(true);
  const [selectedYearMonth, setSelectedYearMonth] = useState(dayjs().startOf('month'));
  const [createdFrom, setCreatedFrom] = useState(dayjs().startOf('month'));
  const [createdTo, setCreatedTo] = useState(dayjs().endOf('month'));
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [allCorrectionResp, setAllCorrectionResp] = useState({});
  const [allCntsAccountsData, setAllCntsAccountsData] = useState([]);
  const [allDfAccountsData, setAllDfAccountsData] = useState([]);
  const [valueCntsDf, setValueCntsDf] = useState('cnts');
  const [getData, setGetData] = useState(0);
  const [tableHeader, setTableHeader] = useState([]);
  const [defaultActiveKey, setDefaultActiveKey] = useState([]);
  const isSmallDevice = useMediaQuery({ maxWidth: 991 });

  useEffect(() => {
    if (kz_account.data) SetSalesState();
  }, [kz_account, authority, createdFrom, createdTo]);

  useEffect(() => {
    makeAllData(allCorrectionResp);
  }, [defaultActiveKey]);

  useEffect(() => {}, [dataSourceLoading]);

  useEffect(() => {
    console.log(valueCntsDf, getData);
    const LineName =
      valueCntsDf === 'cnts'
        ? formatMessage({
            id: 'core.Container',
            defaultMessage: 'Container',
          })
        : formatMessage({
            id: 'core.Contract',
            defaultMessage: 'Contract',
          });
    makeAllData(allCorrectionResp);
    setTableHeader([
      {
        key: '',
        collapsible: 'disabled',
        showArrow: false,
        label: (
          <Flex gap="small">
            <Tooltip
              title={formatMessage({
                id: 'core.Corrections.ExpandAll',
                defaultMessage: 'Expand / Unexpand All',
              })}
            >
              <Checkbox onClick={(e) => {
                calcDefaultActiveKey(e.target.checked)
              }} />
            </Tooltip>
            <Table
              dataSource={correctionsDataHeader(LineName)}
              rowKey="key"
              showHeader={false}
              columns={columns}
              bordered
              pagination={false}
              size="small"
              style={{ backgroundColor: 'white', width: '100%' }}
            />
          </Flex>
        ),
      },
    ]);
  }, [valueCntsDf, getData]);

  const SetSalesState = () => {
    setDataSourceLoading(true);
    console.log('dataSourceLoading: ', dataSourceLoading);
    setAllCorrectionResp({});
    makeAllData({});
/*    setDataSales([]);
    setDataSource([]);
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
      })
      .catch(() => console.log('Oops errors!'));
*/
    zbrtCorrections({
      account_id: kz_account.data?.id,
      method: 'GET',
      doc_id: `all_accounts_corrections_${selectedYearMonth.format('YYYYMM')}`,
    })
      .then((resp) => {
        console.log('zbrtCorrections: ', resp);
        if (resp.data) {
          setAllCorrectionResp(resp.data);
          makeAllData(resp.data);
          setGetData(getData + 1);
        } else {
          setAllCorrectionResp({});
          makeAllData({});
          setGetData(getData + 1);
        }
        // setDataSource(resp.data);
        setDataSourceLoading(false);
      })
      .catch((e) => console.log('Oops errors! ', e));
    setDataSourceLoading(false);
  };

  const calcDefaultActiveKey = (value) => {
    setGetData(getData + 1);
    let active = [];
    if (!value) {
    //  active.push(0);
      setDefaultActiveKey([]);
    } else if (valueCntsDf === 'cnts') {
      for (let i = 0; i < allCntsAccountsData.length; i++) {
        active.push(i);
      }
      setDefaultActiveKey(active);
    } else {
      for (let i = 0; i < allDfAccountsData.length; i++) {
        active.push(i);
      }
      setDefaultActiveKey(active);
    }
  };

  const makeAllData = (RespData) => {
    if (RespData.cnts_corrections) {
      setDataSourceLoading(true);
      let allCntsAccountsDataLocal = [];
      let allDfAccountsDataLocal = [];
      RespData.cnts_corrections.corrs_list.map((account, index) => {
        let accountData = {
          account_name: account.account_name,
          corrections_length: account.corrections.length,
        };
        let correctionsData = [];
        account.corrections.map((correction, index_corrs) => {
          correction.line_corrections.map((cnt_correction, index_corr) => {
            let container = {};
            if (index_corr === 0) {
              container.rowSpan = correction.line_corrections.length;
              container.isFirst = true;
            } else {
              container.rowSpan = 0;
              container.isFirst = false;
            }
            container.index = index_corrs + 1;
            container.key = (index_corrs + 1).toString() + (index_corr + 1).toString();
            container.line_name = correction.line_name;
            container.fees_date = correction.line_date;
            container.reason_text = cnt_correction.reason_text;
            container.comment = cnt_correction.req_data?.comment;
            container.last_name = cnt_correction.last_name;
            correctionsData.push(container);
          });
        });
        accountData.corrections_data = correctionsData;
        accountData.key = index;
        accountData.label = (
          <div
            style={{ width: '100%', padding: '10px', margin: '-10px' }}
            onClick={() => {
              console.log('click-click', accountData.key);
              console.log('click-defaultActiveKey', defaultActiveKey);
              if (defaultActiveKey.includes(accountData.key))
                setDefaultActiveKey(defaultActiveKey.filter((key) => accountData.key !== key));
              else setDefaultActiveKey([...defaultActiveKey, ...[accountData.key]]);
            }}
          >
            {account.account_name} ({account.corrected})
          </div>
        );
        let isPaginatedLocal = false;
        if (correctionsData.length > 50)
          isPaginatedLocal = {
            position: 'bottom',
            defaultPageSize: 50,
            showSizeChanger: true,
            pageSizeOptions: ['50', '100', '500'],
          };
        accountData.children = (
          <Table
            dataSource={correctionsData}
            rowKey="key"
            showHeader={false}
            columns={columns}
            bordered
            pagination={isPaginatedLocal}
            //      loading={dataSourceLoading}
            size="small"
            style={{ backgroundColor: 'white' }}
          />
        );
        allCntsAccountsDataLocal.push(accountData);
      });
      setAllCntsAccountsData(allCntsAccountsDataLocal);

      // ---------------------------------------------------------

      RespData.df_corrections.corrs_list.map((account, index) => {
        let accountData = {
          account_name: account.account_name,
          corrections_length: account.corrections.length,
        };
        let correctionsData = [];
        account.corrections.map((correction, index_corrs) => {
          correction.line_corrections.map((cnt_correction, index_corr) => {
            let container = {};
            if (index_corr === 0) {
              container.rowSpan = correction.line_corrections.length;
              container.isFirst = true;
            } else {
              container.rowSpan = 0;
              container.isFirst = false;
            }
            container.index = index_corrs + 1;
            container.key = (index_corrs + 1).toString() + (index_corr + 1).toString();
            container.line_name = correction.line_name;
            container.fees_date = correction.line_date;
            container.reason_text = cnt_correction.reason_text;
            container.comment = cnt_correction.req_data?.comment;
            container.last_name = cnt_correction.last_name;
            correctionsData.push(container);
          });
        });
        accountData.corrections_data = correctionsData;
        accountData.key = index;
        accountData.label = (
          <div
            style={{ width: '100%', padding: '10px', margin: '-10px' }}
            onClick={() => {
              console.log('click-click', accountData.key);
              console.log('click-defaultActiveKey', defaultActiveKey);
              if (defaultActiveKey.includes(accountData.key))
                setDefaultActiveKey(defaultActiveKey.filter((key) => accountData.key !== key));
              else setDefaultActiveKey([...defaultActiveKey, ...[accountData.key]]);
            }}
          >
            {account.account_name} ({account.corrected})
          </div>
        );
        let isPaginatedLocal = false;
        if (correctionsData.length > 50)
          isPaginatedLocal = {
            position: 'bottom',
            defaultPageSize: 50,
            showSizeChanger: true,
            pageSizeOptions: ['50', '100', '500'],
          };
        accountData.children = (
          <Table
            dataSource={correctionsData}
            rowKey="key"
            showHeader={false}
            columns={columns}
            bordered
            pagination={isPaginatedLocal}
            //      loading={dataSourceLoading}
            size="small"
            style={{ backgroundColor: 'white' }}
          />
        );
        allDfAccountsDataLocal.push(accountData);
      });
      setAllDfAccountsData(allDfAccountsDataLocal);
      setDataSourceLoading(false);
    }
  };

  const cnts_df_change = (e) => {
    if (e === 'df') {
      setValueCntsDf(e.target.value);
    } else {
      setValueCntsDf(e.target.value);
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

  function onMonthChange(value) {
    if (value) {
      console.log('onMonthChange value: ', value);
      console.log('onMonthChange startOf: ', value.startOf('month'));
      console.log('onMonthChange endOf: ', value.endOf('month'));
      console.log('onMonthChange startOf: ', value.startOf('month'));
      console.log('onMonthChange endOf: ', value.endOf('month'));
      setCreatedFrom(value.clone().startOf('month'));
      setCreatedTo(value.clone().endOf('month'));
      setSelectedYearMonth(value.clone().startOf('month'));
      setDataSourceLoading(true);
    }
  }

//  const stakeholder_filters = [
//    ...new Map(dataSource?.map((item) => [item['stakeholder_name'], item])).values(),
//  ].map((rec) => ({ text: rec.stakeholder_name, value: rec.stakeholder_name }));

  const columns = [
    {
      title: '',
      dataIndex: 'rowSpan',
      key: 'rowSpan',
      align: 'center',
      onCell: (record) => ({
        rowSpan: record.rowSpan,
      }),
      render: (text, record, index) => {
        return record.rowSpan;
      },
      hidden: true,
    },
    {
      title: '',
      dataIndex: 'isFirst',
      key: 'isFirst',
      align: 'center',
      onCell: (record) => ({
        rowSpan: record.rowSpan,
      }),
      render: (text, record, index) => {
        return record.isFirst ? 'true' : 'false';
      },
      hidden: true,
    },
    {
      title: '',
      dataIndex: 'index',
      key: 'index',
      align: 'center',
      onCell: (record) => ({
        rowSpan: record.rowSpan,
      }),
      render: (text, record, index) => {
        return record.index;
      },
      width: '3%',
    },
    {
      title: 'line_name',
      dataIndex: 'line_name',
      key: 'line_name',
      align: 'center',
      onCell: (record) => ({
        rowSpan: record.rowSpan,
      }),
      render: (text, record, index) => {
        return record.line_name;
      },
      width: '11%',
    },
    {
      title: 'fees_date',
      dataIndex: 'fees_date',
      key: 'fees_date',
      align: 'center',
      onCell: (record) => ({
        rowSpan: record.rowSpan,
      }),
      render: (text, record, index) =>
        Number.isInteger(record.fees_date) ? (
          <Moment format="DD-MM-YYYY">{gregorianToDate(record.fees_date)}</Moment>
        ) : (
          record.fees_date
        ),
      hidden: valueCntsDf === 'cnts',
    },
    {
      title: '',
      dataIndex: 'reason_text',
      key: 'reason_text',
      align: 'center',
      render: (text, record, index) => {
        return record.reason_text;
      },
      width: '25%',
    },
    {
      title: '',
      dataIndex: 'comment',
      key: 'comment',
      align: 'center',
      render: (text, record, index) => {
        return record.comment;
      },
      width: '25%',
    },
    {
      title: '',
      dataIndex: 'last_name',
      key: 'last_name',
      align: 'center',
      render: (text, record, index) => {
        return record.last_name;
      },
      width: '11%',
    },
  ];

  const correctionsDataHeader = (LineName) => {
    return [
      {
        key: 0,
        rowSpan: 1,
        isFirst: true,
        index: formatMessage({
          id: 'core.number_sign',
          defaultMessage: '#',
        }),
        line_name: LineName,
        fees_date: formatMessage({
          id: 'core.Corrections.Accrual',
          defaultMessage: 'Accrual',
        }),
        reason_text: formatMessage({
          id: 'core.Corrections.Cause',
          defaultMessage: 'Cause',
        }),
        comment: formatMessage({
          id: 'core.Comment',
          defaultMessage: 'Comment',
        }),
        last_name: formatMessage({
          id: 'core.Manager',
          defaultMessage: 'Manager',
        }),
      },
    ];
  };

  return (
    <PageContainer
      breadcrumb={false}
      title={
        valueCntsDf === 'cnts'
          ? `${formatMessage({ id: 'menu.dbsync.corrections', defaultMessage: 'Corrections' })}
        ${formatMessage({
          id: 'core.Corrections.AboutCorrections',
          defaultMessage: ' of containers at',
        })} ${selectedYearMonth.format('MMMM')}
        ${selectedYearMonth.format('YYYY')}`
          : `${formatMessage({ id: 'menu.dbsync.corrections', defaultMessage: 'Corrections' })}
        ${formatMessage({
          id: 'core.Corrections.AboutDfCorrections',
          defaultMessage: ' of daily fees at',
        })} ${selectedYearMonth.format('MMMM')}
        ${selectedYearMonth.format('YYYY')}`
      }
      //  title={formatMessage({ id: 'menu.dbsync.corrections', defaultMessage: 'Corrections' })}
      extra={<PageContainerExtra />}
      key="pagewrapper"
    >
      <Fragment>
        <Card hoverable className={styles.card} {...cardProps}>
          <Card.Meta
            title={
              <Flex gap="large" justify="space-between">
                <Flex gap="small">
                  <DatePicker
                    style={{ marginLeft: '1em' }}
                    onChange={onMonthChange}
                    picker="month"
                    value={selectedYearMonth}
                  />
                  {valueCntsDf === 'cnts' ? (
                    allCorrectionResp?.cnts_corrections?.corrected > 0 ? (
                      <DownloadCorrectionsPDF
                        style={{ cursor: 'pointer' }}
                        account_id={kz_account.data?.id}
                        doc_id={`all_accounts_corrections_${selectedYearMonth.format('YYYYMM')}`}
                        filename={`all_cnts_corrections_report_${selectedYearMonth.format(
                          'YYYYMM',
                        )}.pdf`}
                        type={formatMessage({
                          id: 'core.Corrections.Conts_Corrections',
                          defaultMessage: 'Containers Corrections',
                        })}
                      />
                    ) : (
                      <></>
                    )
                  ) : allCorrectionResp?.df_corrections?.corrected > 0 ? (
                    <DownloadCorrectionsPDF
                      style={{ cursor: 'pointer' }}
                      account_id={kz_account.data?.id}
                      doc_id={`all_accounts_corrections_${selectedYearMonth.format('YYYYMM')}`}
                      filename={`all_df_corrections_report_${selectedYearMonth.format(
                        'YYYYMM',
                      )}.pdf`}
                      type={formatMessage({
                        id: 'core.Corrections.DF_Corrections',
                        defaultMessage: 'DF Corrections',
                      })}
                    />
                  ) : (
                    <></>
                  )}
                </Flex>
                <Flex gap="large">
                  <Radio.Group
                    value={valueCntsDf}
                    options={[
                      { value: 'cnts', label: 'Containers' },
                      { value: 'df', label: 'Daily Fees' },
                    ]}
                    onChange={cnts_df_change}
                  />
                </Flex>

                {/*    <p style={{ float: 'right', display: 'inline-flex' }}>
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
                </p> */}
              </Flex>
            }
            description={
              //                <Table
              //                  dataSource={allAccountsData}
              //                  rowKey="id"
              //                  showSorterTooltip={false}
              //                  columns={columns}
              //                  bordered
              //                  pagination={isPaginated}
              //                  loading={dataSourceLoading}
              //                  size="small"
              //                  style={{ backgroundColor: 'white' }}
              //                />
              ''
            }
          />
        </Card>
        {dataSourceLoading ? (
          <Flex vertical style={{ width: '100%' }}>
            <Spin />
          </Flex>
        ) : allCorrectionResp?.cnts_corrections?.corrected > 0 ? (
          <Flex vertical style={{ width: '100%' }}>
            <h3 style={{ textAlign: 'center', paddingBottom: '0.5em', width: '100%' }}>
              <Flex wrap gap="small">
                {`${formatMessage({
                  id: 'core.Corrections.ReportAboutCorrections',
                  defaultMessage: 'The report was complited on',
                })}`}
                {allCorrectionResp.modified ? (
                  <Moment format="YYYY-MM-DD HH:mm">
                    {gregorianToDate(allCorrectionResp.modified)}
                  </Moment>
                ) : allCorrectionResp.created ? (
                  <Moment format="YYYY-MM-DD HH:mm">
                    {gregorianToDate(allCorrectionResp.created)}
                  </Moment>
                ) : (
                  <></>
                )}
              </Flex>
            </h3>

            <p>
              {formatMessage({
                id: 'core.Corrections.Counterparties',
                defaultMessage: 'Number of counterparties',
              })}
              {valueCntsDf === 'cnts'
                ? allCorrectionResp.cnts_corrections.accounts_with_corrections_amount
                : allCorrectionResp.df_corrections.accounts_with_corrections_amount}{' '}
              шт.
            </p>
            <p>
              {valueCntsDf === 'cnts'
                ? formatMessage({
                    id: 'core.Corrections.CounterContainers',
                    defaultMessage: 'Number of Containers',
                  })
                : formatMessage({
                    id: 'core.Corrections.CounterDocuments',
                    defaultMessage: 'Number of Documents',
                  })}
              {valueCntsDf === 'cnts'
                ? allCorrectionResp.cnts_corrections.corrected
                : allCorrectionResp.df_corrections.corrected}{' '}
              шт.
            </p>
            <p style={{ marginBottom: '10px' }}>
              {formatMessage({
                id: 'core.Corrections.CounterCorrections',
                defaultMessage: 'Number of Corrections',
              })}
              {valueCntsDf === 'cnts'
                ? allCorrectionResp.cnts_corrections.corrections_amount
                : allCorrectionResp.df_corrections.corrections_amount}{' '}
              шт.
            </p>
            {valueCntsDf === 'cnts'
              ? allCorrectionResp.cnts_corrections.amount_per_correction.map((correction) => (
                  <span style={{ fontSize: '11pt', textAlign: 'left', paddingLeft: '2em' }}>
                    <p>
                      {correction.correction_text}: {correction.amount} шт.
                    </p>
                  </span>
                ))
              : allCorrectionResp.df_corrections.amount_per_correction.map((correction) => (
                  <span style={{ fontSize: '11pt', textAlign: 'left', paddingLeft: '2em' }}>
                    <p>
                      {correction.correction_text}: {correction.amount} шт.
                    </p>
                  </span>
                ))}
            <Collapse items={tableHeader} defaultActiveKey={[]} />
            {/*      {defaultActiveKey.length > 1 ? */}
            <Collapse
              items={valueCntsDf === 'cnts' ? allCntsAccountsData : allDfAccountsData}
              defaultActiveKey={[]}
              //  collapsible={'icon'}
              activeKey={defaultActiveKey}
              expandIcon={(e) => {
                if (e.isActive) {
                  return (
                    <DownOutlined
                      onClick={() => {
                        setDefaultActiveKey(
                          defaultActiveKey.filter((key) => Number.parseInt(e.panelKey) !== key),
                        );
                      }}
                    />
                  );
                } else
                  return (
                    <RightOutlined
                      onClick={() => {
                        setDefaultActiveKey([
                          ...defaultActiveKey,
                          ...[Number.parseInt(e.panelKey)],
                        ]);
                      }}
                    />
                  );
              }}
            />
            {/*        :
              <Collapse
                items={valueCntsDf === 'cnts' ? allCntsAccountsData : allDfAccountsData}
                defaultActiveKey={[0]}
                activeKey={defaultActiveKey}/>
            } */}
          </Flex>
        ) : (
          <></>
        )}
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
