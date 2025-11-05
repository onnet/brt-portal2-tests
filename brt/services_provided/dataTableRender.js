import {
  CheckOutlined,
  IssuesCloseOutlined,
  SendOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import { Button, Popconfirm, Table, Tooltip } from 'antd';

import { zbrtDailyFeeTo1C, zbrtDailyFeeToDv } from '@/pages/brt-portal/services/zbrt';
import { gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import numeral from 'numeral';
import { Fragment } from 'react';
import Moment from 'react-moment';
import { connect, useIntl } from 'umi';
import DownloadDailyFeeCSV from '../components/download-daily-fee-csv';
import DownloadDailyFeeDoc from '../components/download-daily-fee-doc';
import DownloadDailyFeeXLSX from '../components/download-daily-fee-xlsx';
import ExpandedRowRender from './expandedRowRender';

const DataTableRender = (props) => {
  const {
    settings,
    authority,
    child_account,
    dataSource,
    isPaginated,
    dataSourceLoading,
    expDataSourceLoading,
    SetSalesState,
    setExpDataSourceLoading,
    setDailyFeeDocId,
    setDailyFeeDocDate,
    setOtsdCreatedFrom,
    setOtsdCreatedTo,
    setOtsdToday,
    setIsOneTimeSvcDrawerVisible,
  } = props;

  const { formatMessage } = useIntl();

  const btn_dv_clicked = (value) => {
    console.log('Daily fee doc id: ', value);
    zbrtDailyFeeToDv({
      account_id: child_account?.data?.id,
      daily_fee_doc_id: value,
      method: 'GET',
    })
      .then(() => {
        SetSalesState();
      })
      .catch(() => console.log('Oops zbrtDailyFeeToDv errors!'));
  };

  const btn_1c_clicked = (value) => {
    console.log('Daily fee doc id: ', value);
    zbrtDailyFeeTo1C({
      account_id: child_account?.data?.id,
      daily_fee_doc_id: value,
      method: 'GET',
    })
      .then(() => {
        SetSalesState();
      })
      .catch(() => console.log('Oops zbrtDailyFeeTo1C errors!'));
  };

  const columns = [
    {
      title: formatMessage({ id: 'core.Date', defaultMessage: 'Date' }),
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
      render: (text, record) =>
        record?.doc_date_iso ? (
          <Moment format="YYYY-MM-DD">{record?.doc_date_iso}</Moment>
        ) : (
          <Moment format="YYYY-MM-DD">{gregorianToDate(record?.date)}</Moment>
        ),
    },
    {
      title: formatMessage({ id: 'core.Contract', defaultMessage: 'Contract' }),
      dataIndex: 'doc_contract',
      key: 'doc_contract',
      render: (text, record) =>
        record?.doc_contract ? <span>{record?.doc_contract.name}</span> : null,
    },
    {
      title: formatMessage({ id: 'core.Amount', defaultMessage: 'Amount' }),
      dataIndex: 'summ_money',
      key: 'summ_money',
      align: 'center',
      render: (text) => numeral(text).format('0,0.00').replace(/,/g, ' '),
    },
    /*   {
      title: formatMessage({ id: 'core.ProformaInvoice', defaultMessage: 'Proforma invoice' }),
      dataIndex: 'proforma_invoice',
      key: 'proforma_invoice',
      align: 'center',
      render: (text, record) =>
        record?.docs_attached?.proforma_invoice ? (
          <DownloadDailyFeeDoc
            account_id={child_account?.data?.id}
            doc_id={record?.id}
            filename={record?.docs_attached?.proforma_invoice.doc_id}
          />
        ) : null,
    }, */
    {
      title: formatMessage({ id: 'core.ServicesReport', defaultMessage: 'Services report' }),
      dataIndex: 'account_services_report',
      key: 'account_services_report',
      align: 'center',
      render: (text, record) =>
        record?.docs_attached?.account_services_report ? (
          <span>
            {record?.manually_corrected ? (
              <Tooltip
                placement="top"
                title={formatMessage({
                  id: 'core.manually_corrected',
                  defaultMessage: 'manually corrected',
                })}
                color={settings.primaryColor}
              >
                <IssuesCloseOutlined
                  style={{ color: settings.primaryColor, paddingRight: '0.5em' }}
                />
              </Tooltip>
            ) : null}
            {formatMessage({ id: 'core.number_sign', defaultMessage: '#' })}{' '}
            {record?.docs_attached?.account_services_report?.doc_number}
            <DownloadDailyFeeDoc
              account_id={child_account?.data?.id}
              doc_id={record?.id}
              filename={record?.docs_attached?.account_services_report.doc_id}
            />
          </span>
        ) : null,
    },
    {
      title: formatMessage({
        id: 'core.ComprehensiveServiceRegistry',
        defaultMessage: 'Comprehensive services registry',
      }),
      dataIndex: 'departure_registry',
      key: 'departure_registry',
      align: 'center',
      render: (text, record) => (
        <>
          {record?.docs_attached?.cnts_departure_registry ? (
            <span>
              {record?.docs_attached?.cnts_departure_registry?.csv_ledgers ? (
                <DownloadDailyFeeCSV
                  account_id={child_account?.data?.id}
                  doc_id={record?.id}
                  registry_type="cnts_departure_registry"
                  filename="cnts_departure_registry.csv"
                />
              ) : null}
              {record?.docs_attached?.cnts_departure_registry?.csv_ledgers ? (
                <DownloadDailyFeeXLSX
                  account_id={child_account?.data?.id}
                  doc_id={record?.id}
                  registry_type="cnts_departure_registry"
                  filename="cnts_departure_registry.csv"
                />
              ) : null}
              {formatMessage({ id: 'core.number_sign', defaultMessage: '#' })}{' '}
              {record?.docs_attached?.cnts_departure_registry?.doc_number}
              <DownloadDailyFeeDoc
                account_id={child_account?.data?.id}
                doc_id={record?.id}
                filename={record?.docs_attached?.cnts_departure_registry.doc_id}
              />
            </span>
          ) : null}
          {record?.docs_attached?.cnts_arrival_registry ? (
            <span>
              {record?.docs_attached?.cnts_arrival_registry?.csv_ledgers ? (
                <DownloadDailyFeeCSV
                  account_id={child_account?.data?.id}
                  doc_id={record?.id}
                  registry_type="cnts_arrival_registry"
                  filename="cnts_arrival_registry.csv"
                />
              ) : null}
              {record?.docs_attached?.cnts_arrival_registry?.csv_ledgers ? (
                <DownloadDailyFeeXLSX
                  account_id={child_account?.data?.id}
                  doc_id={record?.id}
                  registry_type="cnts_arrival_registry"
                  filename="cnts_arrival_registry.csv"
                />
              ) : null}
              {formatMessage({ id: 'core.number_sign', defaultMessage: '#' })}{' '}
              {record?.docs_attached?.cnts_arrival_registry?.doc_number}
              <DownloadDailyFeeDoc
                account_id={child_account?.data?.id}
                doc_id={record?.id}
                filename={record?.docs_attached?.cnts_arrival_registry.doc_id}
              />
            </span>
          ) : null}
        </>
      ),
    },
    {
      title: formatMessage({ id: 'core.StorageRegistry', defaultMessage: 'Storage registry' }),
      dataIndex: 'storage_registry',
      key: 'storage_registry',
      align: 'center',
      render: (text, record) => (
        <>
          {record?.docs_attached?.cnts_storage_registry ? (
            <span>
              {record?.docs_attached?.cnts_storage_registry?.csv_ledgers ? (
                <DownloadDailyFeeCSV
                  account_id={child_account?.data?.id}
                  doc_id={record?.id}
                  registry_type="cnts_storage_registry"
                  filename="cnts_storage_registry.csv"
                />
              ) : null}
              {record?.docs_attached?.cnts_storage_registry?.csv_ledgers ? (
                <DownloadDailyFeeXLSX
                  account_id={child_account?.data?.id}
                  doc_id={record?.id}
                  registry_type="cnts_storage_registry"
                  filename="cnts_storage_registry.csv"
                />
              ) : null}
              {formatMessage({ id: 'core.number_sign', defaultMessage: '#' })}{' '}
              {record?.docs_attached?.cnts_storage_registry?.doc_number}
              <DownloadDailyFeeDoc
                account_id={child_account?.data?.id}
                doc_id={record?.id}
                filename={record?.docs_attached?.cnts_storage_registry?.doc_id}
              />
            </span>
          ) : null}
          {record?.docs_attached?.cargoes_storage_registry ? (
            <span>
              {record?.docs_attached?.cargoes_storage_registry?.csv_ledgers ? (
                <DownloadDailyFeeCSV
                  account_id={child_account?.data?.id}
                  doc_id={record?.id}
                  registry_type="cargoes_storage_registry"
                  filename="cargoes_storage_registry.csv"
                />
              ) : null}
              {record?.docs_attached?.cargoes_storage_registry?.csv_ledgers ? (
                <DownloadDailyFeeXLSX
                  account_id={child_account?.data?.id}
                  doc_id={record?.id}
                  registry_type="cargoes_storage_registry"
                  filename="cargoes_storage_registry.csv"
                />
              ) : null}
              {formatMessage({ id: 'core.number_sign', defaultMessage: '#' })}{' '}
              {record?.docs_attached?.cargoes_storage_registry?.doc_number}
              <DownloadDailyFeeDoc
                account_id={child_account?.data?.id}
                doc_id={record?.id}
                filename={record?.docs_attached?.cargoes_storage_registry?.doc_id}
              />
            </span>
          ) : null}
        </>
      ),
    },
    {
      title: formatMessage({
        id: 'core.OtherServicesRegistry',
        defaultMessage: 'Other services registry',
      }),
      dataIndex: 'other_services_registry',
      key: 'other_services_registry',
      align: 'center',
      render: (text, record) => (
        <>
          {record?.docs_attached?.other_services_registry ? (
            <span>
              {record?.docs_attached?.other_services_registry?.csv_ledgers ? (
                <DownloadDailyFeeCSV
                  account_id={child_account?.data?.id}
                  doc_id={record?.id}
                  registry_type="other_services_registry"
                  filename="other_services_registry.csv"
                />
              ) : null}
              {record?.docs_attached?.other_services_registry?.csv_ledgers ? (
                <DownloadDailyFeeXLSX
                  account_id={child_account?.data?.id}
                  doc_id={record?.id}
                  registry_type="other_services_registry"
                  filename="other_services_registry.csv"
                />
              ) : null}
              {formatMessage({ id: 'core.number_sign', defaultMessage: '#' })}{' '}
              {record?.docs_attached?.other_services_registry?.doc_number}
              <DownloadDailyFeeDoc
                account_id={child_account?.data?.id}
                doc_id={record?.id}
                filename={record?.docs_attached?.other_services_registry?.doc_id}
              />
            </span>
          ) : null}
          {record?.docs_attached?.cargoes_other_services_registry ? (
            <span>
              {record?.docs_attached?.cargoes_other_services_registry?.csv_ledgers ? (
                <DownloadDailyFeeCSV
                  account_id={child_account?.data?.id}
                  doc_id={record?.id}
                  registry_type="cargoes_other_services_registry"
                  filename="cargoes_other_services_registry.csv"
                />
              ) : null}
              {record?.docs_attached?.cargoes_other_services_registry?.csv_ledgers ? (
                <DownloadDailyFeeXLSX
                  account_id={child_account?.data?.id}
                  doc_id={record?.id}
                  registry_type="cargoes_other_services_registry"
                  filename="cargoes_other_services_registry.csv"
                />
              ) : null}
              {formatMessage({ id: 'core.number_sign', defaultMessage: '#' })}{' '}
              {record?.docs_attached?.cargoes_other_services_registry?.doc_number}
              <DownloadDailyFeeDoc
                account_id={child_account?.data?.id}
                doc_id={record?.id}
                filename={record?.docs_attached?.cargoes_other_services_registry?.doc_id}
              />
            </span>
          ) : null}
        </>
      ),
    },
    {
      title: formatMessage({ id: 'core.Docsvision', defaultMessage: 'Docsvision' }),
      dataIndex: 'btn_dv',
      key: 'btn_dv',
      align: 'center',
      render: (text, record) =>
        record?.docs_attached?.account_services_report ? (
          record?.docs_attached?.account_services_report?.pvt_modified <
            record?.dv_account_services_report_sent_ts ||
          record?.docs_attached?.account_services_report?.pvt_modified <
            record?.dv_docs_pack_sent_ts ? (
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
                arrow={{ pointAtCenter: true }}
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
      render: (text, record) => (
        <Fragment>
          {record?.docs_attached?.account_services_report ? (
            record?.docs_attached?.account_services_report?.pvt_modified <
            record?.send_fees_to_bp1c_attempt ? (
              <Fragment>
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
                {record?.paymentwriteoff_total &&
                record?.paymentwriteoff_delete_flag === 'false' ? (
                  record.paymentwriteoff_total !== record.summ_money ? (
                    <span>
                      ({numeral(record.paymentwriteoff_total).format('0,0.00').replace(/,/g, ' ')}{' '}
                      {formatMessage({ id: 'reseller_portal.rub_short', defaultMessage: 'rub' })})
                    </span>
                  ) : null
                ) : null}
              </Fragment>
            ) : authority?.currentAuthority?.includes('send_registry_outside') ? (
              <Fragment>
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
                    arrow={{ pointAtCenter: true }}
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
                {record?.paymentwriteoff_total &&
                record?.paymentwriteoff_delete_flag === 'false' ? (
                  record.paymentwriteoff_total !== record.summ_money ? (
                    <span>
                      ({numeral(record.paymentwriteoff_total).format('0,0.00').replace(/,/g, ' ')}{' '}
                      {formatMessage({ id: 'reseller_portal.rub_short', defaultMessage: 'rub' })})
                    </span>
                  ) : null
                ) : null}
              </Fragment>
            ) : null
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
        </Fragment>
      ),
    },
    {
      title: formatMessage({ id: 'core.1c_approved', defaultMessage: '1C approved' }),
      dataIndex: 'btn_1c_approved',
      key: 'btn_1c_approved',
      align: 'center',
      render: (text, record) =>
        record?.held?.toString() === 'true' ? (
          <CheckOutlined style={{ color: settings.primaryColor }} />
        ) : null,

      //      filters: [
      //        {
      //          text: 'Проведен',
      //          value: true,
      //        },
      //        {
      //          text: 'Не проведен',
      //          value: false,
      //        },
      //      ],
      //      onFilter: (value, record) => {
      //        if (value) {
      //          return (
      //            record?.held === 'true' ||
      //            record?.paymentwriteoff_doc_status === 'Подписан'
      //          );
      //        } else {
      //          return !(
      //            record?.held === 'true' ||
      //            record?.paymentwriteoff_doc_status === 'Подписан'
      //          );
      //        }
      //      },
    },
  ];

  return (
    <Table
      dataSource={dataSource}
      columns={columns}
      pagination={isPaginated}
      loading={dataSourceLoading}
      size="small"
      rowKey={(record) => record?.id}
      rowClassName={(record, index) => (record.hide_from_customers ? 'table-row-dark' : null)}
      expandable={{
        expandedRowRender: (record) => (
          <ExpandedRowRender
            record={record}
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
        ),
        //  rowExpandable: true
      }}
      scroll={{ x: true }}
    />
  );
};

export default connect(({ settings, authority, child_account }) => ({
  settings,
  authority,
  child_account,
}))(DataTableRender);
