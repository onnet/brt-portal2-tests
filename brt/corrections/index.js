import { zbrtCorrections, zbrtDailyFeesState } from '@/pages/brt-portal/services/zbrt';
import styles from '@/pages/brt-portal/style.less';
import { cardProps } from '@/pages/brt-portal/utils/props';
import { dateToGregorian, gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import { PageContainer } from '@ant-design/pro-components';
import { Button, Card, DatePicker, Switch, Table } from 'antd';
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
      doc_id: `all_accounts_cnts_corrections_${selectedYearMonth.format('YYYYMM')}`,
    })
      .then((resp) => {
        console.log('zbrtCorrections: ', resp);
        // setDataSales(resp.data);
        // setDataSource(resp.data);
        // setDataSourceLoading(false);
      })
      .catch(() => console.log('Oops errors!'));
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
            history.push('/int/brt/general_info');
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
  ];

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
		    <h3 style={{textAlign: 'center', paddingBottom: '0.5em'}}>{`Отчет о корректировках контейнеров ООО «ТЛЦ «Белый Раст» за ${selectedYearMonth.format('MMMM')} ${selectedYearMonth.format('YYYY')} от 16.04.2025 г.`}</h3>
                <>
                  <DownloadCorrectionsPDF
                    style={{ cursor: 'pointer' }}
                    account_id={kz_account.data?.id}
                    doc_id={`all_accounts_cnts_corrections_${selectedYearMonth.format('YYYYMM')}`}
                    filename={`corrections_report_${selectedYearMonth.format('YYYYMM')}.pdf`}
                  />
                  <DatePicker
                    style={{ marginLeft: '1em' }}
                    onChange={onMonthChange}
                    picker="month"
                  />
                </>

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
                dataSource={dataSource}
                rowKey="id"
                showSorterTooltip={false}
                columns={columns}
                bordered
                pagination={isPaginated}
                loading={dataSourceLoading}
                size="small"
                style={{ backgroundColor: 'white' }}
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
