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
import { id_to_uuid } from 'onnet-portal/core/utils/subroutine';
import HeaderSearch from 'onnet-portal/core/components/HeaderSearch';
import gh_styles from 'onnet-portal/core/components/HeaderSearch/globhead.less';

const UniqInMDM = (props) => {
  const [isPaginated, setIsPaginated] = useState({ position: 'bottom' });
  const [dataSource, setDataSource] = useState([]);
  const [dataNomenclature, setDataNomenclature] = useState([]);
  const [dataSourceLoading, setDataSourceLoading] = useState(false);
  const [notUsedOnly, setNotUsedOnly] = useState(false);

  const { settings, syncInfo } = props;
  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  const uniq_contracts_stakeholders2 = [
    {
      title: formatMessage({ id: 'core.Name', defaultMessage: 'Name' }),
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

  const uniq_contracts_stakeholders = [
    {
      title: formatMessage({ id: 'core.Name', defaultMessage: 'Name' }),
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
    console.log('expandedRowTable exp_record: ', exp_record);
    const exp_data = [...exp_record.uniq_in_mdm, ...exp_record.uniq_in_portal];
    console.log('expandedRowTable exp_data: ', exp_data);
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
        render: (text, rec) => {
          console.log(rec.id);
          rec.id && console.log(id_to_uuid(rec.id));
          return rec.MDM_Key ? rec.MDM_Key : id_to_uuid(rec.id);
        },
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
      />
    );
  };

  return (
    <Card hoverable className={styles.card} {...cardProps}>
      <Card.Meta
        title={formatMessage({
          id: 'core.PortalContractsDesyncronyzation',
          defaultMessage: 'Portal contracts desyncronization',
        })}
        description={
          <Fragment>
            <Table
              dataSource={syncInfo.mdm_portal?.uniq_contracts}
              columns={uniq_contracts_stakeholders}
              expandable={{ expandedRowRender }}
              pagination={isPaginated}
              loading={dataSourceLoading}
              size="small"
              rowKey={(record) => record.MDM_Key}
              bordered
            />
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
)(UniqInMDM);
