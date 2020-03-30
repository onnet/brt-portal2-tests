import React, { useState, useEffect, Fragment } from 'react';
import { connect } from 'dva';
import { formatMessage } from 'umi-plugin-react/locale';
import { List, Card, Switch, Table } from 'antd';
import { useMediaQuery } from 'react-responsive';
import * as _ from 'lodash';
import * as subr from '@/pages/onnet-portal/core/utils/subroutine';

import {
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons';
import { PageHeaderWrapper } from '@ant-design/pro-layout';
import BRTChildFlush from '../components/BRTChildFlush';
import BRTChildSearch from '../components/BRTChildSearch';
import BRTChildrenTable from '../components/BRTChildrenTable';
import BRTMaskDropDown from '../components/BRTMaskDropDown';
import { zbrtContainers } from '@/pages/brt-portal/services/zbrt';
import { cardProps } from '@/pages/onnet-portal/core/utils/props';
import styles from '@/pages/onnet-portal/core/style.less'
import HeaderSearch from '@/pages/onnet-portal/core/components/HeaderSearch';
import gh_styles from '@/pages/onnet-portal/core/components/HeaderSearch/globhead.less';

const BRTPortal = props => {
  const [isPaginated, setIsPaginated] = useState({ position: 'bottom' });
  const [dataSource, setDataSource] = useState([]);
  const [dataCnts, setDataCnts] = useState([]);

  const { dispatch, settings, kz_account, child_account, brt_child_account } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });

  useEffect(() => {
    if (kz_account.data) {
      if (dataCnts === []) setContainersState();
      dispatch({
        type: 'kz_children/refresh',
        payload: { account_id: kz_account.data.id, method: 'GET' },
      });
      dispatch({
        type: 'brt_children/refresh',
        payload: { account_id: kz_account.data.id, method: 'GET' },
      });
    }
  }, [kz_account]);

  function setContainersState() {
    zbrtContainers({account_id: kz_account.data.id, method: 'GET'})
      .then(resp => {
	console.log('zbrtContainers resp: ', resp);
        setDataCnts(resp.data);
        setDataSource(resp.data);
      })
      .catch(() => console.log('Oops errors!'));
  }

  const onSearchChange = value => {
    console.log('Value: ', value);
    if (value.length > 1) {
      const searchRes = _.filter(dataCnts, o =>
        _.includes(_.toString(Object.values(o)).toLowerCase(), value.toLowerCase()),
      );
      setDataSource(searchRes);
    } else {
      setDataSource(dataCnts);
    }
  };

  const handlePagination = e => {
    if (e) {
      setIsPaginated({ position: 'bottom' });
    } else {
      setIsPaginated(false);
    }
  };

  const columns = [
    {
      title: formatMessage({ id: 'core.ContainerId', defaultMessage: 'Container ID' }),
      dataIndex: 'id',
      key: 'id',
    },
    {
      title: formatMessage({ id: 'core.Container', defaultMessage: 'Container' }),
      dataIndex: 'cnt_name',
      key: 'cnt_name',
    },
    {
      title: formatMessage({ id: 'core.ArrivalDate', defaultMessage: 'Arrival date' }),
      dataIndex: 'created',
      key: 'created',
      render: (text, record) => (
	    text ? gregorianToDate(text) : null
      ),
    },
    {
      title: formatMessage({ id: 'core.LastOperation', defaultMessage: 'Last operation' }),
      dataIndex: 'modified',
      key: 'modified',
      render: (text, record) => (
	    text ? gregorianToDate(text) : null
      ),
    },
    {
      title: formatMessage({ id: 'core.ContainerType', defaultMessage: 'Container type' }),
      dataIndex: 'cnt_type',
      key: 'cnt_type',
    },
  ];

  return (
    <PageHeaderWrapper
      title={
        brt_child_account.data
          ? brt_child_account.data.mdm_stakeholder.name
          : formatMessage({ id: 'menu.billing.accounts', defaultMessage: 'Accounts' })
      }
      key="pagewrapper"
      extra={[
        <BRTChildFlush key="extraFlush" />,
        <BRTChildSearch key="extraSearch" />,
        <BRTMaskDropDown key="extraMask" />,
      ]}
    >
      {brt_child_account.data ? (

      <Card hoverable className={styles.card} {...cardProps}>
        <Card.Meta
          title={
            <Fragment>
              {!isSmallDevice
                ? formatMessage({
                    id: 'reseller_portal.accounts_devices',
                    defaultMessage: "Account's Devices",
                  })
                : null}
              <HeaderSearch
                className={`${gh_styles.action} ${gh_styles.search}`}
                style={{ marginLeft: '1em', display: 'inline-flex' }}
                onSearch={value => {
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
            </Fragment>
          }
          description={
            <Table
              dataSource={dataSource}
              columns={columns}
              pagination={isPaginated}
              size="small"
              rowKey={record => record.id}
            />
          }
        />
      </Card>


      ) : (
        <BRTChildrenTable />
      )}
    </PageHeaderWrapper>
  );
};

export default connect(({ settings, kz_login, kz_account, kz_children, child_account, brt_child_account }) => ({
  settings,
  kz_login,
  kz_account,
  kz_children,
  child_account,
  brt_child_account,
}))(BRTPortal);
