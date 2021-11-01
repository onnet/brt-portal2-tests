import React, { useState, Fragment } from 'react';
import { useIntl, connect } from 'umi';
import { Card, Table } from 'antd';
import Moment from 'react-moment';

import { cardProps } from 'onnet-portal/core/utils/props';
import styles from 'onnet-portal/core/style.less';
import { gregorianToDate } from 'onnet-portal/core/utils/subroutine';
import { id_to_uuid } from '@/pages/brt-portal/brt/utils/subroutines.jsx';
import { CheckOutlined, CloseOutlined } from '@ant-design/icons';

const PortalContacts = (props) => {
  const [isPaginated] = useState({ position: 'bottom' });
  const [dataSourceLoading] = useState(false);

  const { settings, syncInfo } = props;
  const { formatMessage } = useIntl();

  const uniq_contacts_portal_stakeholders_header = (
    <p style={{ color: 'green' }}>
      {formatMessage({
        id: 'core.PortalContactsDesyncronyzation',
        defaultMessage: 'Portal contacts desyncronization',
      })}
    </p>
  );

  const uniq_contacts_stakeholders = [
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
        title: formatMessage({ id: 'core.Full_name', defaultMessage: 'Full name' }),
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
        title: formatMessage({ id: 'core.WebAccess', defaultMessage: 'Web access' }),
        children: [
          {
            title: 'Portal',
            dataIndex: 'brt_www',
            key: 'brt_www',
            render: (text, rec) =>
              rec.brt_www === 'true' ? (
                <CheckOutlined style={{ color: settings.primaryColor }} />
              ) : (
                <CloseOutlined style={{ color: settings.primaryColor }} />
              ),
          },
          {
            title: 'TOS',
            dataIndex: 'tos_www',
            key: 'tos_www',
            render: (text, rec) =>
              rec.tos_www === 'true' ? (
                <CheckOutlined style={{ color: settings.primaryColor }} />
              ) : (
                <CloseOutlined style={{ color: settings.primaryColor }} />
              ),
          },
        ],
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

  return (
    <Table
      dataSource={syncInfo.mdm_portal?.uniq_contacts}
      columns={uniq_contacts_stakeholders}
      expandable={{ expandedRowRender }}
      pagination={isPaginated}
      loading={dataSourceLoading}
      size="small"
      rowKey={(record) => record.mdm_stakeholder.MDM_Key}
      bordered
      title={() => uniq_contacts_portal_stakeholders_header}
    />
  );
};

export default PortalContacts;
