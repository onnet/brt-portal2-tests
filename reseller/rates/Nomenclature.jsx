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

const Nomenclature = (props) => {
  const [isPaginated, setIsPaginated] = useState({ position: 'bottom' });
  const [dataSource, setDataSource] = useState([]);
  const [dataNomenclature, setDataNomenclature] = useState([]);
  const [dataSourceLoading, setDataSourceLoading] = useState(false);
  const [notUsedOnly, setNotUsedOnly] = useState(false);

  const { rates, updatedRates, dispatch, kz_account, child_account, brt_child_account } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  useEffect(() => {
    if (kz_account.data) {
      if (child_account.data) {
        setNomenclature();
      }
    }
  }, [kz_account, brt_child_account, child_account, rates, notUsedOnly]);

  function setNomenclature() {
    setDataSourceLoading(true);
    setDataNomenclature([]);
    setDataSource([]);
    zbrtNomenclature({
      account_id: child_account.data.id,
      method: 'GET',
    })
      .then((resp) => {
        if (notUsedOnly) {
          const nomKeys = _.uniq(_.map(branchEndObjects(rates, []), 'nomenclature_key'));
          const filteredNomenclature = _.filter(
            resp.data,
            (o) => !_.includes(nomKeys, o.nomenclature_key),
          );
          setDataNomenclature(filteredNomenclature);
          setDataSource(filteredNomenclature);
        } else {
          setDataNomenclature(resp.data);
          setDataSource(resp.data);
        }
        setDataSourceLoading(false);
      })
      .catch(() => console.log('Oops zbrtNomenclature errors!'));
  }

  const onSearchChange = (value) => {
    console.log('Value: ', value);
    if (value.length > 1) {
      const searchRes = _.filter(dataNomenclature, (o) =>
        _.includes(_.toString(Object.values(o)).toLowerCase(), value.toLowerCase()),
      );
      setDataSource(searchRes);
    } else {
      setDataSource(dataNomenclature);
    }
  };

  const handlePagination = (e) => {
    if (e) {
      setIsPaginated({ position: 'bottom' });
    } else {
      setIsPaginated(false);
    }
  };

  const handleNotUsedOnly = (e) => {
    if (e) {
      setNotUsedOnly(true);
    } else {
      setNotUsedOnly(false);
    }
  };

  const columns = [
    {
      title: formatMessage({ id: 'core.Nomenclature', defaultMessage: 'Nomenclature' }),
      dataIndex: 'nomenclature_name',
      key: 'nomenclature_name',
      width: '7em',
      render: (text) => text,
      defaultSortOrder: 'ascend',
      sorter: (a, b) => a.nomenclature_name.localeCompare(b.nomenclature_name),
    },
    {
      title: formatMessage({ id: 'core.MDMkey', defaultMessage: 'MDM key' }),
      dataIndex: 'nomenclature_key',
      key: 'nomenclature_key',
      align: 'center',
      width: '8em',
    },
    {
      title: formatMessage({ id: 'core.Rate', defaultMessage: 'Rate' }),
      dataIndex: 'nomenclature_rate',
      key: 'nomenclature_rate',
      align: 'center',
      width: '8em',
    },
  ];

  return (
    <Card hoverable className={styles.card} {...cardProps}>
      <Card.Meta
        title={
          <Fragment>
            {!isSmallDevice
              ? formatMessage({
                  id: 'core.Nomenclature',
                  defaultMessage: 'Nomenclature',
                })
              : null}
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
            <p style={{ float: 'right', display: 'inline-flex' }}>
              {!isSmallDevice
                ? `${formatMessage({
                    id: 'core.notUsedOnly',
                    defaultMessage: 'notUsedOnly',
                  })}: `
                : null}
              <Switch
                style={{ marginLeft: '1em', marginRight: '2em', marginTop: '0.4em' }}
                checked={!!notUsedOnly}
                onChange={handleNotUsedOnly}
                size="small"
              />
            </p>
          </Fragment>
        }
        description={
          <Table
            dataSource={dataSource}
            columns={columns}
            pagination={isPaginated}
            loading={dataSourceLoading}
            size="small"
            rowKey={(record) => record.id}
          />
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
)(Nomenclature);
