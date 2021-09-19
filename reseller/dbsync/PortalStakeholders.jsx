import React, { useState, useEffect, Fragment } from 'react';
import { useIntl, connect } from 'umi';
import { Card, Switch, Table } from 'antd';
import { useMediaQuery } from 'react-responsive';
import Moment from 'react-moment';
import * as _ from 'lodash';

import { zbrtNomenclature } from '@/pages/brt-portal/services/zbrt';
import { cardProps } from 'onnet-portal/core/utils/props';
import { branchEndObjects } from '@/pages/onnet-portal/core/utils/subroutine';
import styles from 'onnet-portal/core/style.less';
import HeaderSearch from 'onnet-portal/core/components/HeaderSearch';
import gh_styles from 'onnet-portal/core/components/HeaderSearch/globhead.less';

const PortalStakeholders = (props) => {
  const [isPaginated, setIsPaginated] = useState({ position: 'bottom' });
  const [dataSource, setDataSource] = useState([]);
  const [dataNomenclature, setDataNomenclature] = useState([]);
  const [dataSourceLoading, setDataSourceLoading] = useState(false);
  const [notUsedOnly, setNotUsedOnly] = useState(false);

  const { syncInfo } = props;
  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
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

  return (
    <Card hoverable className={styles.card} {...cardProps}>
      <Card.Meta
        title={formatMessage({
          id: 'core.PortalStakeholders',
          defaultMessage: 'Portal stakeholders',
        })}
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
          </Fragment>
        }
      />
    </Card>
  );
};

export default connect(
  ({ kz_login, kz_account, kz_children, child_account, brt_child_account }) => ({
    kz_login,
    kz_account,
    kz_children,
    child_account,
    brt_child_account,
  }),
)(PortalStakeholders);
