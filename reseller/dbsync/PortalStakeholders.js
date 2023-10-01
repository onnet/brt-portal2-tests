import { Card, message, Popconfirm, Table } from 'antd';
import { Fragment, useState } from 'react';
import Moment from 'react-moment';
import { connect, useIntl } from 'umi';

import { id_to_uuid } from '@/pages/brt-portal/brt/utils/subroutines';
import { zbrtContract, zbrts } from '@/pages/brt-portal/services/zbrt';
import styles from '@/pages/onnet-portal/core/style.less';
import { cardProps } from '@/pages/onnet-portal/core/utils/props';
import { gregorianToDate } from '@/pages/onnet-portal/core/utils/subroutine';
import { CheckOutlined, CloseOutlined, DeleteOutlined } from '@ant-design/icons';
import PortalContacts from './PortalContacts';

const PortalStakeholders = (props) => {
  const [isPaginated] = useState({ position: 'bottom' });
  const [dataSourceLoading] = useState(false);

  const { settings, syncInfo, kz_login } = props;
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
      render: (text, record) => (
        <>
          <>{record.mdm_stakeholder.MDM_Key}</>
          {kz_login?.data?.is_master_account ? (
            <Popconfirm
              title={`${formatMessage({
                id: 'core.Delete_account',
                defaultMessage: 'Delete account',
              })}?`}
              okText={formatMessage({ id: 'core.Delete', defaultMessage: 'Delete' })}
              cancelText={formatMessage({ id: 'core.Cancel', defaultMessage: 'Cancel' })}
              onConfirm={() => {
                console.log(
                  'Delete account clicked: ',
                  record.mdm_stakeholder?.MDM_Key?.replaceAll('-', ''),
                );
                zbrts({
                  method: 'DELETE',
                  account_id: record.mdm_stakeholder?.MDM_Key?.replaceAll('-', ''),
                  doc_id: record.mdm_stakeholder?.MDM_Key?.replaceAll('-', ''),
                })
                  .then((delRes) => {
                    console.log(delRes);
                  })
                  .catch(() => console.log('Oops errors!'));
              }}
            >
              <DeleteOutlined
                style={{ color: settings.primaryColor, paddingLeft: '1em' }}
                onClick={() => console.log('clicked record', record)}
              />
            </Popconfirm>
          ) : null}
        </>
      ),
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
            <>
              <CheckOutlined style={{ color: settings.primaryColor }} />
              {kz_login?.data?.is_master_account ? (
                <Popconfirm
                  title={`${formatMessage({
                    id: 'core.Delete_contract',
                    defaultMessage: 'Delete contract',
                  })}?`}
                  okText={formatMessage({ id: 'core.Delete', defaultMessage: 'Delete' })}
                  cancelText={formatMessage({ id: 'core.Cancel', defaultMessage: 'Cancel' })}
                  onConfirm={() => {
                    console.log('Delete contract clicked: ', rec.id);
                    btn_delete_contract_clicked(rec, exp_record?.mdm_stakeholder);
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

  const btn_delete_contract_clicked = (value, stakeholder) => {
    console.log('Contract to be deleted: ', value);
    console.log('Contract to be deleted stakeholder: ', stakeholder);
    console.log('Contract to be deleted id: ', value.id);
    console.log('Contract to be deleted stakeholder.MDM_Key: ', stakeholder?.MDM_Key);
    console.log(
      'Contract to be deleted stakeholder.MDM_Key id: ',
      stakeholder?.MDM_Key?.replaceAll('-', ''),
    );
    zbrtContract({
      account_id: stakeholder?.MDM_Key?.replaceAll('-', ''),
      contract_id: value.id,
      method: 'DELETE',
    })
      .then((resp) => {
        console.log('btn_delete_contact_clicked_clicked resp: ', resp);
        resp.status === 'success'
          ? message.success('deleted successfully.')
          : message.error('something went wrong.');
      })
      .catch(() => {
        console.log('Oops zbrtContract errors!');
        message.error('rebuild failed.');
      });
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
            <PortalContacts syncInfo={syncInfo} settings={settings} kz_login={kz_login} />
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
