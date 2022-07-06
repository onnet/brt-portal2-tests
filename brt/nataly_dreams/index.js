import React, { useState, useEffect, Fragment } from 'react';
import Masonry from 'react-masonry-css';
import { PageHeaderWrapper } from '@ant-design/pro-layout';
import { zbrtDailyFeesState } from '@/pages/brt-portal/services/zbrt';
import { masonryBreakpointCols } from 'onnet-portal/core/utils/props';
import Moment from 'react-moment';
import * as _ from 'lodash';
import numeral from 'numeral';
import { useIntl, connect, getDvaApp, history } from 'umi';
import { InfoCircleOutlined, EditOutlined, SendOutlined, CheckOutlined } from '@ant-design/icons';
import { Card, Button, Table, Switch, Tooltip, Tag, Popconfirm } from 'antd';
import { useMediaQuery } from 'react-responsive';
import { gregorianToDate, dateToGregorian } from 'onnet-portal/core/utils/subroutine';
import gh_styles from 'onnet-portal/core/components/HeaderSearch/globhead.less';
import styles from 'onnet-portal/core/style.less';
import { cardProps } from 'onnet-portal/core/utils/props';
import HeaderSearch from 'onnet-portal/core/components/HeaderSearch';

const NatalyDreams = (props) => {
  const { settings, kz_account, brt_account, authority } = props;

  const { formatMessage } = useIntl();

  const [isPaginated, setIsPaginated] = useState({ position: 'bottom' });
  const [dataSource, setDataSource] = useState([]);
  const [dataSales, setDataSales] = useState([]);
  const [dataSourceLoading, setDataSourceLoading] = useState(false);
  const [isAccountDetailsDrawerIdVisible, setIsAccountDetailsDrawerIdVisible] = useState(false);
  const [selectedAccountId, setSelectedAccountId] = useState(false);

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });

  useEffect(() => {
    if (kz_account.data) {
      setDataSourceLoading(true);
      zbrtDailyFeesState({ account_id: kz_account.data?.id, method: 'GET' })
        .then((resp) => {
          console.log('zbrtDailyFeesState: ', resp);
          setDataSales(resp.data);
          setDataSource(resp.data);
        })
        .catch(() => console.log('Oops errors!'));
      setDataSourceLoading(false);
    }
  }, [kz_account, authority]);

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
      setIsPaginated({ position: 'bottom' });
    } else {
      setIsPaginated(false);
    }
  };

  const tags_filters = brt_account.data?.available_tags.map((tag) => ({ text: tag, value: tag }));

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
              payload: { account_id: record.id },
            });
            getDvaApp()._store.dispatch({
              type: 'brt_child_account/refresh',
              payload: { account_id: record.id },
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
      filters: tags_filters,
      onFilter: (value, record) => {
        const result = record.tags?.includes(value);
        return result;
      },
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
        <span>
          {numeral(record.summ_money).format('0,0.00').replace(/,/g, ' ')}
          {formatMessage({ id: 'reseller_portal.rub_short', defaultMessage: 'rub' })}
        </span>
      ),
    },
    {
      title: formatMessage({ id: 'core.Docsvision', defaultMessage: 'Docsvision' }),
      dataIndex: 'btn_dv',
      key: 'btn_dv',
      align: 'center',
      render: (text, record) =>
        record?.account_services_report ? (
          record?.account_services_report?.pvt_modified <
            record?.dv_account_services_report_sent_ts ||
          record?.account_services_report?.pvt_modified < record?.dv_docs_pack_sent_ts ? (
            <Tooltip
              placement="bottom"
              title=<Moment format="YYYY-MM-DD HH:mm">
                {gregorianToDate(
                  record?.dv_account_services_report_sent_ts
                    ? record?.dv_account_services_report_sent_ts
                    : record?.dv_docs_pack_sent_ts,
                )}
              </Moment>
              arrowPointAtCenter
              color={settings.primaryColor}
            >
              <CheckOutlined style={{ color: settings.primaryColor }} />
            </Tooltip>
          ) : authority?.currentAuthority?.includes('send_registry_outside') ? (
            <Popconfirm
              title={`${formatMessage({
                id: 'core.SendToDv',
                defaultMessage: 'Send reports to Docsvision',
              })}?`}
              okText={formatMessage({ id: 'core.Send_btn', defaultMessage: 'Send' })}
              cancelText={formatMessage({ id: 'core.Cancel', defaultMessage: 'Cancel' })}
              onConfirm={() => {
                btn_dv_clicked(record?.id);
              }}
            >
              <Tooltip
                placement="left"
                title={formatMessage({ id: 'core.send_btn', defaultMessage: 'send' })}
                arrowPointAtCenter
                color={
                  record?.dv_account_services_report_sent_ts
                    ? settings.secondaryColor
                    : settings.primaryColor
                }
              >
                <Button
                  danger
                  type="link"
                  size="small"
                  icon={
                    <SendOutlined
                      style={{
                        color:
                          record?.dv_account_services_report_sent_ts || record?.dv_docs_pack_sent_ts
                            ? settings.secondaryColor
                            : settings.primaryColor,
                      }}
                    />
                  }
                />
              </Tooltip>
            </Popconfirm>
          ) : null
        ) : null,
    },

    {
      title: '1C',
      dataIndex: 'btn_1c',
      key: 'btn_1c',
      align: 'center',
      render: (text, record) =>
        record?.account_services_report ? (
          record?.account_services_report?.pvt_modified < record?.send_fees_to_bp1c_attempt ? (
            <Tooltip
              placement="bottom"
              title=<Moment format="YYYY-MM-DD HH:mm">
                {gregorianToDate(record?.send_fees_to_bp1c_attempt)}
              </Moment>
              arrowPointAtCenter
              color={settings.primaryColor}
            >
              <CheckOutlined style={{ color: settings.primaryColor }} />
            </Tooltip>
          ) : authority?.currentAuthority?.includes('send_registry_outside') ? (
            <Popconfirm
              title={`${formatMessage({
                id: 'core.SendTo1C',
                defaultMessage: 'Send daily services to 1C',
              })}?`}
              okText={formatMessage({ id: 'core.Send_btn', defaultMessage: 'Send' })}
              cancelText={formatMessage({ id: 'core.Cancel', defaultMessage: 'Cancel' })}
              onConfirm={() => {
                btn_1c_clicked(record?.id);
              }}
            >
              <Tooltip
                placement="bottom"
                title={formatMessage({ id: 'core.send_btn', defaultMessage: 'send' })}
                arrowPointAtCenter
                color={
                  record?.send_fees_to_bp1c_attempt
                    ? settings.secondaryColor
                    : settings.primaryColor
                }
              >
                <Button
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
          ) : null
        ) : null,
    },
    {
      title: formatMessage({ id: 'core.1c_approved', defaultMessage: '1C approved' }),
      dataIndex: 'btn_1c_approved',
      key: 'btn_1c_approved',
      align: 'center',
      render: (text, record) =>
        record?.paymentwriteoff_held === 'true' ||
        record?.paymentwriteoff_doc_status === 'Подписан' ? (
          <CheckOutlined style={{ color: settings.primaryColor }} />
        ) : null,
    },
  ];

  return (
    <PageHeaderWrapper
      breadcrumb={false}
      title={formatMessage({ id: 'menu.dbsync.nataly_dreams', defaultMessage: 'Cheat sheet' })}
      key="pagewrapper"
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
              />
            }
          />
        </Card>
      </Fragment>
    </PageHeaderWrapper>
  );
};

export default connect(({ settings, kz_account, brt_account, authority }) => ({
  settings,
  kz_account,
  brt_account,
  authority,
}))(NatalyDreams);
