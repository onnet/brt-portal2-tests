import { zbrtNewStakeholderApplications } from '@/pages/brt-portal/services/zbrt';
import DetailsDrawer from '@/pages/onnet-portal/core/components/DetailsDrawer';
import HeaderSearch from '@/pages/onnet-portal/core/components/HeaderSearch';
import gh_styles from '@/pages/onnet-portal/core/components/HeaderSearch/globhead.less';
import styles from '@/pages/onnet-portal/core/style.less';
import { cardProps } from '@/pages/onnet-portal/core/utils/props';
import { dateToGregorian, gregorianToDate } from '@/pages/onnet-portal/core/utils/subroutine';
import { InfoCircleOutlined } from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-components';
import { Card, Switch, Table } from 'antd';
import dayjs from 'dayjs';
import * as _ from 'lodash';
import { Fragment, useEffect, useState } from 'react';
import Moment from 'react-moment';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';
import table_styles from '../../brt/components/BRTChildrenTable.less';
import DownloadNewExtApp from '../../brt/components/DownloadNewExtApp';
import PageContainerExtra from '../../brt/components/PageContainerExtra';

const NewStakeholdersApplications = (props) => {
  const { settings, kz_account, brt_children, brt_account, authority } = props;
  const { formatMessage } = useIntl();

  const paginationJObj = {
    position: 'bottom',
    defaultPageSize: 15,
    showSizeChanger: true,
    pageSizeOptions: ['15', '30', '60'],
  };

  const [isPaginated, setIsPaginated] = useState(paginationJObj);

  const [dataSource, setDataSource] = useState([]);
  const [dataSales, setDataSales] = useState([]);
  const [dataSourceLoading, setDataSourceLoading] = useState(true);
  const [isDetailsDrawerVisible, setIsDetailsDrawerVisible] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(false);

  const [createdFrom, setCreatedFrom] = useState(dayjs().subtract(3, 'months').startOf('day'));
  const [createdTo, setCreatedTo] = useState(dayjs().endOf('month'));

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });

  const [rebuilds, setRebuilds] = useState(false);

  useEffect(() => {
    if (kz_account.data?.is_reseller) {
      getFreshRebuilds();
    }
  }, [kz_account, authority]);

  function getFreshRebuilds() {
    setRebuilds(false);
    setDataSourceLoading(true);
    zbrtNewStakeholderApplications({
      account_id: kz_account.data?.id,
      method: 'GET',
      created_from: dateToGregorian(createdFrom.add(3, 'hours').toDate()),
      created_to: dateToGregorian(createdTo.add(3, 'hours').toDate()),
    })
      .then((resp) => {
        console.log('zbrtNewStakeholderApplications resp: ', resp);
        setRebuilds(resp.data);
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
        _.includes(_.toString(Object.values(o?.request_data)).toLowerCase(), value.toLowerCase()),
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

  const tags_filters = brt_account.data?.available_tags.map((tag) => ({ text: tag, value: tag }));

  //  const cols_base = [
  const columns = [
    {
      title: formatMessage({ id: 'brt.application_date', defaultMessage: 'Application date' }),
      dataIndex: 'created',
      key: 'created',
      align: 'center',
      defaultSortOrder: 'descend',
      sorter: (a, b) => {
        if (a.created && b.created) {
          return a.created - b.created;
        }
        if (a.created) {
          return 1;
        }
        if (b.created) {
          return -1;
        }
        return 0;
      },
      render: (text, record) => {
        if (record.created) {
          return <Moment format="DD-MM-YYYY HH:mm">{gregorianToDate(record.created)}</Moment>;
        }
        return null;
      },
      responsive: ['lg'],
    },
    {
      title: formatMessage({ id: 'brt.request_type', defaultMessage: 'Request type' }),
      dataIndex: 'request_type',
      key: 'request_type',
      align: 'center',
      render: (text, record) =>
        formatMessage({ id: 'brt.' + record.request_type, defaultMessage: 'Unknown' }),
      responsive: ['lg'],
    },
    {
      title: formatMessage({ id: 'brt.INN', defaultMessage: 'INN' }),
      dataIndex: 'inn',
      key: 'inn',
      align: 'center',
      render: (text, record) => record.request_data?.inn,
      responsive: ['lg'],
    },
    {
      title: formatMessage({ id: 'reseller_portal.account_name', defaultMessage: 'Company name' }),
      dataIndex: 'company_name',
      key: 'company_name',
      align: 'left',
      render: (text, record) => (
        <>
          {record.request_data?.short_companyname
            ? record.request_data?.short_companyname
            : record.request_data?.email}
        </>
      ),
      responsive: ['lg'],
    },
    {
      title: formatMessage({ id: 'core.Comment', defaultMessage: 'Comment' }),
      dataIndex: 'comments',
      width: '30%',
      key: 'comments',
      align: 'left',
      ellipsis: true,
      render: (text, record) => record.request_data?.comments,
      responsive: ['lg'],
    },
    {
      dataIndex: 'maybe_download',
      width: '3%',
      key: 'maybe_download',
      align: 'center',
      render: (text, record) => (
        <>
          <DownloadNewExtApp
            style={{ color: settings.primaryColor }}
            account_id={kz_account?.data?.id}
            doc_id={record.id}
            filename={record?.request_data?.power_of_attorney_file?.filename}
            attachment_id="power_of_attorney_file"
            content_type={record?.request_data?.power_of_attorney_file?.content_type}
          />
          <DownloadNewExtApp
            style={{ color: settings.primaryColor }}
            account_id={kz_account?.data?.id}
            doc_id={record.id}
            filename={record?.request_data?.file?.filename}
            attachment_id="file"
            content_type={record?.request_data?.file?.content_type}
          />
          <DownloadNewExtApp
            style={{ color: settings.primaryColor }}
            account_id={kz_account?.data?.id}
            doc_id={record.id}
            filename={record?.request_data?.mchd_file?.filename}
            attachment_id="mchd_file"
            content_type={record?.request_data?.mchd_file?.content_type}
          />
        </>
      ),
    },
    {
      dataIndex: 'maybe_download2',
      width: '3%',
      key: 'maybe_download2',
      align: 'center',
      render: (text, record) => (
        <>
          <DownloadNewExtApp
            style={{ color: settings.primaryColor }}
            account_id={kz_account?.data?.id}
            doc_id={record.id}
            filename={record?.request_data?.power_of_attorney_sig_file?.filename}
            attachment_id="power_of_attorney_sig_file"
            content_type={record?.request_data?.power_of_attorney_sig_file?.content_type}
          />
          <DownloadNewExtApp
            style={{ color: settings.primaryColor }}
            account_id={kz_account?.data?.id}
            doc_id={record.id}
            filename={record?.request_data?.mchd_sig_file?.filename}
            attachment_id="mchd_sig_file"
            content_type={record?.request_data?.mchd_sig_file?.content_type}
          />
        </>
      ),
    },
    {
      dataIndex: 'id',
      width: '3%',
      key: 'id',
      align: 'center',
      render: (text, record) => (
        <InfoCircleOutlined
          style={{ color: settings.primaryColor }}
          onClick={(event) => {
            console.log('event', event);
            console.log('record.id: ', record.id);
            setSelectedRecord(record);
            setIsDetailsDrawerVisible(true);
          }}
        />
      ),
    },
  ];

  const onDetailsDrawerClose = () => {
    setIsDetailsDrawerVisible(false);
  };

  return (
    <PageContainer
      breadcrumb={false}
      title={formatMessage({
        id: 'core.new_applications',
        defaultMessage: 'Applications',
      })}
      extra={<PageContainerExtra />}
      key="pagewrapperaappp"
    >
      <Fragment>
        <Card hoverable className={styles.card} {...cardProps}>
          <Card.Meta
            title={
              <Fragment>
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
                dataSource={dataSource}
                rowKey="id"
                columns={columns}
                bordered
                pagination={isPaginated}
                loading={dataSourceLoading}
                size="small"
                style={{ backgroundColor: 'white' }}
                rowClassName={(record) =>
                  record.roles && !record.roles?.includes('consumer_services_provided')
                    ? table_styles.no_csprole
                    : null
                }
              />
            }
          />
        </Card>
        <DetailsDrawer
          isDetailsDrawerVisible={isDetailsDrawerVisible}
          onDetailsDrawerClose={onDetailsDrawerClose}
          details={selectedRecord}
        />
      </Fragment>
    </PageContainer>
  );
};

export default connect(({ settings, kz_account, brt_children, brt_account, authority }) => ({
  settings,
  kz_account,
  brt_children,
  brt_account,
  authority,
}))(NewStakeholdersApplications);
