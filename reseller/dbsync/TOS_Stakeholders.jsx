import React, { useState, useEffect, Fragment } from 'react';
import { useIntl, connect } from 'umi';
import { Card, Switch, Table } from 'antd';
import { useMediaQuery } from 'react-responsive';
import Moment from 'react-moment';
import * as _ from 'lodash';
import { CheckOutlined, CloseOutlined } from '@ant-design/icons';

import { zbrtNomenclature } from '@/pages/brt-portal/services/zbrt';
import { cardProps } from 'onnet-portal/core/utils/props';
import { branchEndObjects } from '@/pages/onnet-portal/core/utils/subroutine';
import styles from 'onnet-portal/core/style.less';
import HeaderSearch from 'onnet-portal/core/components/HeaderSearch';
import gh_styles from 'onnet-portal/core/components/HeaderSearch/globhead.less';
import { gregorianToDate } from 'onnet-portal/core/utils/subroutine';

const TOS_Stakeholders = (props) => {
  const [isPaginated, setIsPaginated] = useState({ position: 'bottom' });
  const [dataSource, setDataSource] = useState([]);
  const [dataNomenclature, setDataNomenclature] = useState([]);
  const [dataSourceLoading, setDataSourceLoading] = useState(false);
  const [notUsedOnly, setNotUsedOnly] = useState(false);

  const { syncInfo, settings } = props;
  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  const uniq_in_mdm_columns = [
    {
      title: formatMessage({ id: 'reseller_portal.Counterparty', defaultMessage: 'Counterparty' }),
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

  const uniq_in_tos_columns = [
    {
      title: formatMessage({ id: 'reseller_portal.Counterparty', defaultMessage: 'Counterparty' }),
      dataIndex: 'name',
      key: 'name',
      width: '7em',
      render: (text, record) => record.stakeholder_short_name,
      defaultSortOrder: 'ascend',
      sorter: (a, b) => a.stakeholder_short_name?.localeCompare(b.stakeholder_short_name),
    },
    {
      title: (
        <span>{`${formatMessage({ id: 'brt.INN', defaultMessage: 'INN' })} / ${formatMessage({
          id: 'brt.KPP',
          defaultMessage: 'KPP',
        })}`}</span>
      ),
      dataIndex: 'inn',
      key: 'inn',
      align: 'center',
      width: '8em',
      render: (text, record) => (
        <span>
          {record.inn} / {record.kpp}
        </span>
      ),
    },
    {
      title: formatMessage({ id: 'core.MDMkey', defaultMessage: 'MDM key' }),
      dataIndex: 'stakeholder_syncid',
      key: 'stakeholder_syncid',
      align: 'center',
      width: '8em',
      render: (text, record) => record.stakeholder_syncid,
    },
  ];

  const uniq_in_mdm_header = (
    <p style={{ color: 'green' }}>
      {formatMessage({
        id: 'core.AbsentInTOS',
        defaultMessage: 'Absent in TOS',
      })}
    </p>
  );

  const uniq_in_tos_header = (
    <p style={{ color: 'green' }}>
      {formatMessage({
        id: 'core.AbsentInMDM',
        defaultMessage: 'Absent in MDM',
      })}
    </p>
  );

  const uniq_tos_contracts_stakeholders_header = (
    <p style={{ color: 'green' }}>
      {formatMessage({
        id: 'core.TOS_ContractsDesyncronyzation',
        defaultMessage: 'TOS contracts desyncronization',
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
    const exp_data = [...exp_record.uniq_in_mdm, ...exp_record.uniq_in_tos];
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
        render: (text, rec) => (rec.MDM_Key ? rec.MDM_Key : rec.contract_syncid),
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
          rec.contract_syncid ? (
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
    <Card hoverable className={styles.card} {...cardProps} key="tos_uniq_in_mdm_card">
      <Card.Meta
        key="tos_uniq_in_mdm_card_meta"
        title={
          <Fragment>
            <span>
              {formatMessage({
                id: 'core.TOS_Stakeholders',
                defaultMessage: 'TOS stakeholders',
              })}
            </span>{' '}
            <small>
              (
              <Moment format="YYYY-MM-DD HH:mm:ss">
                {gregorianToDate(syncInfo.mdm_tos?.modified)}
              </Moment>
              )
            </small>
          </Fragment>
        }
        description={
          <Fragment>
            <Table
              key="tos_uniq_in_mdm"
              dataSource={syncInfo.mdm_tos?.stakeholder?.uniq_in_mdm}
              columns={uniq_in_mdm_columns}
              pagination={isPaginated}
              loading={dataSourceLoading}
              size="small"
              rowKey={(record) => record.MDM_Key}
              bordered
              title={() => uniq_in_mdm_header}
            />
            <Table
              key="tos_uniq_in_tos"
              style={{ marginTop: '1.3rem' }}
              dataSource={syncInfo.mdm_tos?.stakeholder?.uniq_in_tos}
              columns={uniq_in_tos_columns}
              pagination={isPaginated}
              loading={dataSourceLoading}
              size="small"
              rowKey={(record) => record.stakeholder_syncid}
              bordered
              title={() => uniq_in_tos_header}
            />
            {syncInfo.mdm_tos?.uniq_contracts && syncInfo.mdm_tos?.uniq_contracts?.length > 0 ? (
              <Table
                dataSource={syncInfo.mdm_tos?.uniq_contracts}
                columns={uniq_contracts_stakeholders}
                expandable={{ expandedRowRender }}
                pagination={isPaginated}
                loading={dataSourceLoading}
                size="small"
                rowKey={(record) => record.mdm_stakeholder.MDM_Key}
                bordered
                title={() => uniq_tos_contracts_stakeholders_header}
              />
            ) : null}
          </Fragment>
        }
      />
    </Card>
  );
};

export default connect(({ kz_login, kz_account, kz_children, child_account, settings }) => ({
  kz_login,
  kz_account,
  kz_children,
  child_account,
  settings,
}))(TOS_Stakeholders);
