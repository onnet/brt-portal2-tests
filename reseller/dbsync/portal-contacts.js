import { message, Popconfirm, Table } from 'antd';
import { useState } from 'react';
import { useIntl } from 'umi';

import { id_to_uuid } from '@/pages/brt-portal/brt/utils/subroutines';
import { zbrtUser } from '@/pages/brt-portal/services/zbrt';
import { CheckOutlined, CloseOutlined, DeleteOutlined } from '@ant-design/icons';

const PortalContacts = (props) => {
  const [isPaginated] = useState({ position: 'bottom' });
  const [dataSourceLoading] = useState(false);

  const { settings, syncInfo, kz_login } = props;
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
        render: (text, rec) =>
          rec.MDM_Key ? (
            rec.MDM_Key
          ) : (
            <span>
              {rec.id}
              <br />( {id_to_uuid(rec.id)} )
            </span>
          ),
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
            <>
              <CheckOutlined style={{ color: settings.primaryColor }} />
              {kz_login?.data?.is_master_account ? (
                <Popconfirm
                  title={`${formatMessage({
                    id: 'core.Delete_contact',
                    defaultMessage: 'Delete contact',
                  })}?`}
                  okText={formatMessage({ id: 'core.Delete', defaultMessage: 'Delete' })}
                  cancelText={formatMessage({ id: 'core.Cancel', defaultMessage: 'Cancel' })}
                  onConfirm={() => {
                    console.log('Delete contact clicked: ', rec.id);
                    btn_delete_contact_clicked(rec);
                  }}
                >
                  <DeleteOutlined
                    style={{ color: settings.primaryColor, paddingLeft: '1em' }}
                    onClick={() => console.log('clicked rec', rec)}
                  />
                </Popconfirm>
              ) : null}
            </>
          ) : (
            <CloseOutlined style={{ color: settings.primaryColor }} />
          ),
      },
    ];

    const btn_delete_contact_clicked = (value) => {
      console.log('Contact to be deleted: ', value);
      console.log('Contact to be deleted id: ', value.id);
      console.log('Contact to be deleted contact.MDM_Key: ', value?.contact?.MDM_Key);
      console.log(
        'Contact to be deleted contact.stakeholder.MDM_Key: ',
        value?.contact?.stakeholder?.MDM_Key,
      );
      console.log(
        'Contact to be deleted contact.stakeholder.MDM_Key id: ',
        value?.contact?.stakeholder?.MDM_Key?.replaceAll('-', ''),
      );
      zbrtUser({
        account_id: value?.contact?.stakeholder?.MDM_Key?.replaceAll('-', ''),
        owner_id: value.id,
        method: 'DELETE',
      })
        .then((resp) => {
          console.log('btn_delete_contact_clicked_clicked resp: ', resp);
          if (resp.status === 'success') {
            message.success('deleted successfully.');
          } else {
            message.error('something went wrong.');
          }
        })
        .catch(() => {
          console.log('Oops zbrtUser errors!');
          message.error('rebuild failed.');
        });
    };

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
