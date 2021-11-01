import React, { useState, Fragment } from 'react';
import { useIntl, connect } from 'umi';
import { Card, Table } from 'antd';
import Moment from 'react-moment';

import { cardProps } from 'onnet-portal/core/utils/props';
import styles from 'onnet-portal/core/style.less';
import { gregorianToDate } from 'onnet-portal/core/utils/subroutine';
import { id_to_uuid } from '@/pages/brt-portal/brt/utils/subroutines.jsx';
import { CheckOutlined, CloseOutlined } from '@ant-design/icons';
import PortalContacts from './PortalContacts';

const PortalStakeholders = (props) => {
  const [isPaginated] = useState({ position: 'bottom' });
  const [dataSourceLoading] = useState(false);

  const { settings, syncInfo } = props;
  const { formatMessage } = useIntl();

  const uniq_in_mdm_columns = [
    {
      title: formatMessage({ id: 'reseller_portal.Counterparty', defaultMessage: 'Name' }),
      dataIndex: 'name',
      key: 'name',
      width: '7em',
      render: (text) => text,
      defaultSortOrder: 'ascend',
      sorter: (a, b) => a.name?.localeCompare(b.name),
    },
    {
      title: (
        <span>{`${formatMessage({ id: 'brt.INN', defaultMessage: 'INN' })} / ${formatMessage({
          id: 'brt.KPP',
          defaultMessage: 'KPP',
        })}`}</span>
      ),
      dataIndex: 'accounting_code',
      key: 'accounting_code',
      align: 'center',
      width: '8em',
      render: (text, record) => (
        <span>
          {record.accounting_code} / {record.kpp}
        </span>
      ),
    },
    {
      title: formatMessage({ id: 'core.MDMkey', defaultMessage: 'MDM key' }),
      dataIndex: 'MDM_Key',
      key: 'MDM_Key',
      align: 'center',
      width: '8em',
    },
  ];

  const uniq_in_portal_columns = [
    {
      title: formatMessage({ id: 'reseller_portal.Counterparty', defaultMessage: 'Counterparty' }),
      dataIndex: 'name',
      key: 'name',
      width: '7em',
      render: (text, record) => record.mdm_stakeholder.name,
      defaultSortOrder: 'ascend',
      sorter: (a, b) => a.mdm_stakeholder.name?.localeCompare(b.mdm_stakeholder.name),
    },
    {
      title: (
        <span>{`${formatMessage({ id: 'brt.INN', defaultMessage: 'INN' })} / ${formatMessage({
          id: 'brt.KPP',
          defaultMessage: 'KPP',
        })}`}</span>
      ),
      dataIndex: 'accounting_code',
      key: 'accounting_code',
      align: 'center',
      width: '8em',
      render: (text, record) => (
        <span>
          {record.mdm_stakeholder.accounting_code} / {record.mdm_stakeholder.kpp}
        </span>
      ),
    },
    {
      title: formatMessage({ id: 'core.MDMkey', defaultMessage: 'MDM key' }),
      dataIndex: 'MDM_Key',
      key: 'MDM_Key',
      align: 'center',
      width: '8em',
      render: (text, record) => record.mdm_stakeholder.MDM_Key,
    },
  ];

  const uniq_in_mdm_header = (
    <p style={{ color: 'green' }}>
      {formatMessage({
        id: 'core.AbsentInPortal',
        defaultMessage: 'Absent in Portal',
      })}
    </p>
  );

  const uniq_in_portal_header = (
    <p style={{ color: 'green' }}>
      {formatMessage({
        id: 'core.AbsentInMDM',
        defaultMessage: 'Absent in MDM',
      })}
    </p>
  );

  const uniq_contracts_portal_stakeholders_header = (
    <p style={{ color: 'green' }}>
      {formatMessage({
        id: 'core.PortalContractsDesyncronyzation',
        defaultMessage: 'Portal contracts desyncronization',
      })}
    </p>
  );

  const uniq_contacts_portal_stakeholders_header = (
    <p style={{ color: 'green' }}>
      {formatMessage({
        id: 'core.PortalContactsDesyncronyzation',
        defaultMessage: 'Portal contacts desyncronization',
      })}
    </p>
  );

  const uniq_contracts_stakeholders = [
    {
      title: formatMessage({ id: 'reseller_portal.Counterparty', defaultMessage: 'Counterparty' }),
      dataIndex: 'name',
      key: 'name',
      width: '7em',
      render: (text, record) => record.mdm_stakeholder.name,
      defaultSortOrder: 'ascend',
      sorter: (a, b) => a.mdm_stakeholder.name?.localeCompare(b.mdm_stakeholder.name),
    },
    {
      title: (
        <span>{`${formatMessage({ id: 'brt.INN', defaultMessage: 'INN' })} / ${formatMessage({
          id: 'brt.KPP',
          defaultMessage: 'KPP',
        })}`}</span>
      ),
      dataIndex: 'accounting_code',
      key: 'accounting_code',
      align: 'center',
      width: '8em',
      render: (text, record) => (
        <span>
          {record.mdm_stakeholder.accounting_code} / {record.mdm_stakeholder.kpp}
        </span>
      ),
    },
    {
      title: formatMessage({ id: 'core.MDMkey', defaultMessage: 'MDM key' }),
      dataIndex: 'MDM_Key',
      key: 'MDM_Key',
      align: 'center',
      width: '8em',
      render: (text, record) => record.mdm_stakeholder.MDM_Key,
    },
  ];

  const expandedRowRender = (exp_record) => {
    const exp_data = [...exp_record.uniq_in_mdm, ...exp_record.uniq_in_portal];
    const cols = [
      {
        title: formatMessage({ id: 'core.Number', defaultMessage: 'Number' }),
        dataIndex: 'number',
        key: 'number',
        render: (text, rec) => (rec.number ? rec.number : rec.name),
      },
      {
        title: formatMessage({ id: 'core.Date', defaultMessage: 'Date' }),
        dataIndex: 'date',
        key: 'date',
        render: (text, rec) => (rec.date ? rec.date : rec.date_begin),
      },
      {
        title: formatMessage({ id: 'core.MDMkey', defaultMessage: 'MDM key' }),
        dataIndex: 'MDM_Key',
        key: 'MDM_Key',
        align: 'center',
        render: (text, rec) => (rec.MDM_Key ? rec.MDM_Key : id_to_uuid(rec.id)),
      },
      {
        title: formatMessage({ id: 'core.MDM', defaultMessage: 'MDM' }),
        key: 'mdm',
        align: 'center',
        render: (text, rec) =>
          rec.MDM_Key ? (
            <CheckOutlined style={{ color: settings.primaryColor }} />
          ) : (
            <CloseOutlined style={{ color: settings.primaryColor }} />
          ),
      },
      {
        title: formatMessage({ id: 'core.Portal', defaultMessage: 'Portal' }),
        key: 'portal',
        align: 'center',
        render: (text, rec) =>
          rec.id ? (
            <CheckOutlined style={{ color: settings.primaryColor }} />
          ) : (
            <CloseOutlined style={{ color: settings.primaryColor }} />
          ),
      },
    ];
    return (
      <Table
        columns={cols}
        dataSource={exp_data}
        pagination={false}
        footer={() => <p />}
        bordered
        style={{ margin: '2em' }}
        rowKey={(rec) => (rec.MDM_Key ? `exp_${rec.MDM_Key}` : `exp_${rec.id}`)}
      />
    );
  };

  const expandedRowRender2 = (exp_record2) => {
    const exp_data2 = [...exp_record2.uniq_in_mdm, ...exp_record2.uniq_in_portal];
    const cols2 = [
      {
        title: formatMessage({ id: 'core.Number', defaultMessage: 'Number' }),
        dataIndex: 'number',
        key: 'number',
        render: (text, rec2) => (rec2.number ? rec2.number : rec2.name),
      },
      {
        title: formatMessage({ id: 'core.MDMkey', defaultMessage: 'MDM key' }),
        dataIndex: 'MDM_Key',
        key: 'MDM_Key',
        align: 'center',
        render: (text, rec2) => (rec2.MDM_Key ? rec2.MDM_Key : id_to_uuid(rec2.id)),
      },
      {
        title: formatMessage({ id: 'core.MDM', defaultMessage: 'MDM' }),
        key: 'mdm',
        align: 'center',
        render: (text, rec2) =>
          rec2.MDM_Key ? (
            <CheckOutlined style={{ color: settings.primaryColor }} />
          ) : (
            <CloseOutlined style={{ color: settings.primaryColor }} />
          ),
      },
      {
        title: formatMessage({ id: 'core.Portal', defaultMessage: 'Portal' }),
        key: 'portal',
        align: 'center',
        render: (text, rec2) =>
          rec2.id ? (
            <CheckOutlined style={{ color: settings.primaryColor }} />
          ) : (
            <CloseOutlined style={{ color: settings.primaryColor }} />
          ),
      },
    ];
    return (
      <Table
        columns={cols2}
        dataSource={exp_data2}
        pagination={false}
        footer={() => <p />}
        bordered
        style={{ margin: '2em' }}
        rowKey={(rec2) => (rec2.MDM_Key ? `exp2_${rec2.MDM_Key}` : `exp2_${rec2.id}`)}
      />
    );
  };

  const expandedContactRowRender = (exp_contact_record) => {
    console.log('expandedContactRowRender exp_contact_record: ', exp_contact_record);
    const exp_contact_data = [
      ...exp_contact_record.uniq_in_mdm,
      ...exp_contact_record.uniq_in_portal,
    ];
    const contact_cols = [
      {
        title: formatMessage({ id: 'core.Full_name', defaultMessage: 'Full_name' }),
        dataIndex: 'name',
        key: 'name',
        render: (text, rec) => rec.name,
      },
      {
        title: formatMessage({ id: 'core.Email', defaultMessage: 'Email' }),
        dataIndex: 'email',
        key: 'email',
        render: (text, rec) => rec.email,
      },
      {
        title: formatMessage({ id: 'core.MDMkey', defaultMessage: 'MDM key' }),
        dataIndex: 'MDM_Key',
        key: 'MDM_Key',
        align: 'center',
        render: (text, rec) => (rec.MDM_Key ? rec.MDM_Key : id_to_uuid(rec.id)),
      },
      {
        title: formatMessage({ id: 'core.MDM', defaultMessage: 'MDM' }),
        key: 'mdm',
        align: 'center',
        render: (text, rec) =>
          rec.MDM_Key ? (
            <CheckOutlined style={{ color: settings.primaryColor }} />
          ) : (
            <CloseOutlined style={{ color: settings.primaryColor }} />
          ),
      },
      {
        title: formatMessage({ id: 'core.Portal', defaultMessage: 'Portal' }),
        key: 'portal',
        align: 'center',
        render: (text, rec) =>
          rec.id ? (
            <CheckOutlined style={{ color: settings.primaryColor }} />
          ) : (
            <CloseOutlined style={{ color: settings.primaryColor }} />
          ),
      },
    ];
    return (
      <Table
        columns={contact_cols}
        dataSource={exp_contact_data}
        pagination={false}
        footer={() => <p />}
        bordered
        style={{ margin: '2em' }}
        rowKey={(rec) => (rec.MDM_Key ? `exp_${rec.MDM_Key}` : `exp_${rec.id}`)}
      />
    );
  };

  return (
    <Card hoverable className={styles.card} {...cardProps}>
      <Card.Meta
        title={
          <Fragment>
            <span>
              {formatMessage({
                id: 'core.PortalStakeholders',
                defaultMessage: 'Portal stakeholders',
              })}
            </span>{' '}
            <small>
              (
              <Moment format="YYYY-MM-DD HH:mm:ss">
                {gregorianToDate(syncInfo.mdm_portal?.modified)}
              </Moment>
              )
            </small>
          </Fragment>
        }
        description={
          <Fragment>
            <Table
              dataSource={syncInfo.mdm_portal?.uniq_stakeholders?.uniq_in_mdm}
              columns={uniq_in_mdm_columns}
              pagination={isPaginated}
              loading={dataSourceLoading}
              size="small"
              rowKey={(record) => record.MDM_Key}
              bordered
              title={() => uniq_in_mdm_header}
            />
            <Table
              style={{ marginTop: '1.3rem' }}
              dataSource={syncInfo.mdm_portal?.uniq_stakeholders?.uniq_in_portal}
              columns={uniq_in_portal_columns}
              pagination={isPaginated}
              loading={dataSourceLoading}
              size="small"
              rowKey={(record) => record.mdm_stakeholder?.MDM_Key}
              bordered
              title={() => uniq_in_portal_header}
            />
            {/*syncInfo.mdm_portal?.uniq_contracts &&
            syncInfo.mdm_portal?.uniq_contracts?.length > 0 ? ( */}
            <Table
              dataSource={syncInfo.mdm_portal?.uniq_contracts}
              columns={uniq_contracts_stakeholders}
              expandable={{ expandedRowRender }}
              pagination={isPaginated}
              loading={dataSourceLoading}
              size="small"
              rowKey={(record) => record.mdm_stakeholder.MDM_Key}
              bordered
              title={() => uniq_contracts_portal_stakeholders_header}
            />
            {/*      ) : null} */}
            <PortalContacts syncInfo={syncInfo} settings={settings} />
          </Fragment>
        }
      />
    </Card>
  );
};

export default connect(
  ({ settings, kz_login, kz_account, kz_children, child_account, brt_child_account }) => ({
    settings,
    kz_login,
    kz_account,
    kz_children,
    child_account,
    brt_child_account,
  }),
)(PortalStakeholders);
