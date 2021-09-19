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

const TOS_Stakeholders = (props) => {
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

  return (
    <Card hoverable className={styles.card} {...cardProps} key="tos_uniq_in_mdm_card">
      <Card.Meta
        key="tos_uniq_in_mdm_card_meta"
        title={formatMessage({
          id: 'core.TOS_Stakeholders',
          defaultMessage: 'TOS stakeholders',
        })}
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
)(TOS_Stakeholders);
