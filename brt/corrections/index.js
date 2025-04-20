import { zbrtCorrections, zbrtDailyFeesState } from '@/pages/brt-portal/services/zbrt';
import styles from '@/pages/brt-portal/style.less';
import { cardProps } from '@/pages/brt-portal/utils/props';
import { dateToGregorian, gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import { PageContainer } from '@ant-design/pro-components';
import { Button, Card, DatePicker, Switch, Table, Flex, Collapse } from 'antd';
import dayjs from 'dayjs';
import 'dayjs/locale/ru'
import quarterOfYear from 'dayjs/plugin/quarterOfYear';
import { Fragment, useEffect, useState } from 'react';
import Moment from 'react-moment';
import { useMediaQuery } from 'react-responsive';
import { connect, getDvaApp, history, useIntl } from 'umi';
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
  const [dataSource, setDataSource] = useState([]);
  const [dataSales, setDataSales] = useState([]);
  const [dataSourceLoading, setDataSourceLoading] = useState(false);
  const [isAccountDetailsDrawerIdVisible, setIsAccountDetailsDrawerIdVisible] = useState(false);
  const [selectedAccountId, setSelectedAccountId] = useState(false);
  const [selectedYearMonth, setSelectedYearMonth] = useState(dayjs().startOf('month'));
  const [createdFrom, setCreatedFrom] = useState(dayjs().startOf('month'));
  const [createdTo, setCreatedTo] = useState(dayjs().endOf('month'));
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [allCorrectionResp, setAllCorrectionResp] = useState([]);
  const [amountPerCorrection, setAmountPerCorrection] = useState([]);
  const [allAccountsCntsCorrections, setAllAccountsCntsCorrections] = useState({});
  const [allAccountsData, setAllAccountsData] = useState([]);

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

    zbrtCorrections({
      account_id: kz_account.data?.id,
      method: 'GET',
      doc_id: `all_accounts_corrections_${selectedYearMonth.format('YYYYMM')}`,
    })
      .then((resp) => {
        console.log('zbrtCorrections: ', resp);
        setAllAccountsCntsCorrections(resp.data.all_accounts_cnts_corrections);
        setAmountPerCorrection(resp.data.amount_per_correction);
        setAllCorrectionResp(resp.data);

        let allAccountsData = [{
          key: '',
          collapsible: 'disabled',
          showArrow: false,
          label: (
            <Table
              dataSource={correctionsDataHeader}
              rowKey="key"
              showHeader={false}
              columns={columns}
              bordered
              pagination={false}
              size="small"
              style={{ backgroundColor: 'white' }}
            />
          )       
        }];
        resp.data.all_accounts_cnts_corrections.map((account, index) => {
          let accountData = {
            account_name: account.account_name,
            corrections_length: account.cnts_corrections.length,
          };
          let correctionsData = [];
          account.cnts_corrections.map((correction, index_corrs) => {
            correction.cnt_corrections.map((cnt_correction, index_corr) => {
              let container = {};
              if(index_corr === 0) {
                container.rowSpan = correction.cnt_corrections.length;
                container.isFirst = true;
              } else {
                container.rowSpan = 0;
                container.isFirst = false;
              }
              container.index = index_corrs + 1;
              container.key = (index_corrs + 1).toString() + (index_corr + 1).toString();;
              container.cnt_name = correction.cnt_name;
              container.reason_text = cnt_correction.reason_text;
              container.comment = cnt_correction.req_data?.comment;
              container.last_name = cnt_correction.last_name;
              correctionsData.push(container);
            })
          })
          accountData.corrections_data = correctionsData;
          accountData.key = index;
          accountData.label = `${account.account_name} (${account.cnts_corrections.length})`;
          let isPaginatedLocal = false;
          if(correctionsData.length > 50) isPaginatedLocal = {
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
            )
          allAccountsData.push(accountData);
        });       
        setAllAccountsData(allAccountsData);
        // setDataSource(resp.data);
        // setDataSourceLoading(false);
      })
      .catch((e) => console.log('Oops errors! ', e));
  }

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
    }
  }

  const stakeholder_filters = [
    ...new Map(dataSource?.map((item) => [item['stakeholder_name'], item])).values(),
  ].map((rec) => ({ text: rec.stakeholder_name, value: rec.stakeholder_name }));

  const columns = [
    {
      title: '',
      dataIndex: 'rowSpan',
      key: 'rowSpan',
      align: 'center',
      onCell: record => ({
        rowSpan: record.rowSpan
      }),
      render: (text, record, index) => {
        return record.rowSpan;
      },
      hidden: true
    },
    {
      title: '',
      dataIndex: 'isFirst',
      key: 'isFirst',
      align: 'center',
      onCell: record => ({
        rowSpan: record.rowSpan
      }),
      render: (text, record, index) => {
        return record.isFirst ? 'true' : 'false';
      },
      hidden: true
    },
    {
      title: '',
      dataIndex: 'index',
      key: 'index',
      align: 'center',
      onCell: record => ({
        rowSpan: record.rowSpan
      }),
      render: (text, record, index) => {
        return record.index;
      },
    },
    {
      title: 'cnt_name',
      dataIndex: 'cnt_name',
      key: 'cnt_name',
      align: 'center',
      onCell: record => ({
        rowSpan: record.rowSpan
      }),
      render: (text, record, index) => {
        return record.cnt_name;
      },
    },
    {
      title: '',
      dataIndex: 'reason_text',
      key: 'reason_text',
      align: 'center',
      render: (text, record, index) => {
        return record.reason_text;
      },
    },
    {
      title: '',
      dataIndex: 'comment',
      key: 'comment',
      align: 'center',
      render: (text, record, index) => {
        return record.comment;
      },
    },
    {
      title: '',
      dataIndex: 'last_name',
      key: 'last_name',
      align: 'center',
      render: (text, record, index) => {
        return record.last_name;
      },
    }
  ];

  const correctionsDataHeader = [{
    key: 0,
    rowSpan: 1,
    isFirst: true,
    index: "№",
    cnt_name: "Контейнер",
    reason_text: "Причина",
    comment: "Комментарий",
    last_name: "Менеджер",
  }]

  return (
    <PageContainer
      breadcrumb={false}
      title={formatMessage({ id: 'menu.dbsync.corrections', defaultMessage: 'Corrections' })}
      extra={<PageContainerExtra />}
      key="pagewrapper"
    >
      <Fragment>
        <Card hoverable className={styles.card} {...cardProps}>
          <Card.Meta
            title={
              <Fragment>
                <>
                  <DownloadCorrectionsPDF
                    style={{ cursor: 'pointer' }}
                    account_id={kz_account.data?.id}
                    doc_id={`all_accounts_corrections_${selectedYearMonth.format('YYYYMM')}`}
                    filename={`all_cnts_corrections_report_${selectedYearMonth.format('YYYYMM')}.pdf`}
                  />
                  <DownloadCorrectionsPDF
                    style={{ cursor: 'pointer' }}
                    account_id={kz_account.data?.id}
                    doc_id={`all_accounts_corrections_${selectedYearMonth.format('YYYYMM')}`}
                    filename={`all_df_corrections_report_${selectedYearMonth.format('YYYYMM')}.pdf`}
                  />
                  <DatePicker
                    style={{ marginLeft: '1em' }}
                    onChange={onMonthChange}
                    picker="month"
                  />
                </>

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
              </Fragment>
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
            ""}
          />
        </Card>

        {allCorrectionResp.accounts_with_corrections_amount > 0 ?
          <Flex vertical>
            <h3 style={{textAlign: 'center', paddingBottom: '0.5em'}}>
              <Flex wrap gap='small'>
                {`Отчет о корректировках контейнеров ООО «ТЛЦ «Белый Раст» за ${selectedYearMonth.format('MMMM')}
                  ${selectedYearMonth.format('YYYY')} от `}
                {allCorrectionResp.modified ?  
                  <Moment format="DD-MM-YYYY">{gregorianToDate(allCorrectionResp.modified)}</Moment>
                  :
                  allCorrectionResp.created ?
                    <Moment format="DD-MM-YYYY">{gregorianToDate(allCorrectionResp.created)}</Moment>
                    :
                    <></>
                }
                г.
              </Flex>
            </h3>

            <p>Кол-во контрагентов: { allCorrectionResp.accounts_with_corrections_amount } шт.</p>
            <p>Кол-во контейнеров: { allCorrectionResp.cnts_corrected } шт.</p>
            <p style={{marginBottom: '10px'}}>Кол-во корректировок: { allCorrectionResp.corrections_amount } шт.</p>
            {allCorrectionResp.amount_per_correction.map((correction) => 
              <span style={{fontSize: '11pt', textAlign: 'left', paddingLeft: '2em'}}>
                <p>{ correction.correction_text }: { correction.amount } шт.</p>
              </span>
            )}
            <Collapse items={allAccountsData} defaultActiveKey={['0']} />
          </Flex>
          : <></>
        }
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
