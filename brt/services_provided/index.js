import React, { useState, useEffect, Fragment } from 'react';
import { connect } from 'dva';
import { formatMessage } from 'umi-plugin-react/locale';
import { Card, Switch, Table } from 'antd';
import { useMediaQuery } from 'react-responsive';
import Moment from 'react-moment';
import * as _ from 'lodash';
import { gregorianToDate } from '@/pages/onnet-portal/core/utils/subroutine';

import { EditOutlined } from '@ant-design/icons';
import { PageHeaderWrapper } from '@ant-design/pro-layout';
import BRTChildFlush from '../components/BRTChildFlush';
import BRTChildSearch from '../components/BRTChildSearch';
import BRTChildrenTable from '../components/BRTChildrenTable';
import BRTMaskDropDown from '../components/BRTMaskDropDown';
import { bp1cServicesProvided } from '@/pages/brt-portal/services/zbrt';
import { cardProps } from '@/pages/onnet-portal/core/utils/props';
import styles from '@/pages/onnet-portal/core/style.less';
import HeaderSearch from '@/pages/onnet-portal/core/components/HeaderSearch';
import gh_styles from '@/pages/onnet-portal/core/components/HeaderSearch/globhead.less';

const ServicesProvided = props => {
  const [isPaginated, setIsPaginated] = useState({ position: 'bottom' });
  const [dataSource, setDataSource] = useState([]);
  const [dataSales, setDataSales] = useState([]);
  const [dataSourceLoading, setDataSourceLoading] = useState(false);

  const { dispatch, settings, kz_account, child_account, brt_child_account } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });

  useEffect(() => {
    if (kz_account.data) {
      if (child_account.data && brt_child_account.data) setSalesState();
      dispatch({
        type: 'kz_children/refresh',
        payload: { account_id: kz_account.data.id, method: 'GET' },
      });
      dispatch({
        type: 'brt_children/refresh',
        payload: { account_id: kz_account.data.id, method: 'GET' },
      });
    }
  }, [kz_account, brt_child_account, child_account]);

  function setSalesState() {
    setDataSourceLoading(true);
    setDataSales([]);
    setDataSource([]);
    bp1cServicesProvided({
      account_id: child_account.data.id,
      method: 'GET',
    })
      .then(resp => {
        console.log('bp1cServicesProvided resp: ', resp);
        setDataSales(resp.data);
        setDataSource(resp.data);
        setDataSourceLoading(false);
      })
      .catch(() => console.log('Oops bp1cServicesProvided errors!'));
  }

  const onSearchChange = value => {
    console.log('Value: ', value);
    if (value.length > 1) {
      const searchRes = _.filter(dataSales, o =>
        _.includes(_.toString(Object.values(o)).toLowerCase(), value.toLowerCase()),
      );
      setDataSource(searchRes);
    } else {
      setDataSource(dataSales);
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
      title: formatMessage({ id: 'core.Date', defaultMessage: 'Date' }),
      dataIndex: 'date',
      key: 'date',
      render: (text, record) => <Moment format="YYYY-MM-DD">{text}</Moment>,
    },
    {
      title: formatMessage({ id: 'core.Number', defaultMessage: 'Number' }),
      dataIndex: 'number',
      key: 'number',
      align: 'center',
    },
    {
      title: formatMessage({ id: 'core.Document_status', defaultMessage: 'Document status' }),
      dataIndex: 'doc_status',
      key: 'doc_status',
      align: 'center',
    },
  ];

  const expandedRowRender = (record) => {
    console.log('expandedRowTable record: ', record.services_description);
    const cols = [
      { title: formatMessage({ id: 'core.Reason', defaultMessage: 'Reason' }),
        dataIndex: 'nomenclature',
        key: 'nomenclature',
        align: 'left',
      },
      { title: formatMessage({ id: 'core.Price', defaultMessage: 'Price' }),
        dataIndex: 'price',
        key: 'price',
        align: 'center',
      },
      { title: formatMessage({ id: 'core.Quantity', defaultMessage: 'Quantity' }),
        dataIndex: 'quantity',
        key: 'quantity',
        align: 'center',
      },
      { title: formatMessage({ id: 'core.Amount', defaultMessage: 'Amount' }),
        dataIndex: 'amount',
        key: 'amount',
        align: 'center',
      },
      { title: formatMessage({ id: 'core.VAT', defaultMessage: 'VAT' }),
        dataIndex: 'tax_amount',
        key: 'tax_amount',
        align: 'center',
      },
    ];
    return <Table
             columns={cols}
             dataSource={record.services_description}
             pagination={false}
             footer={() => <p/>}
             bordered
             style={{margin: '2em'}}
           />;
  };


  return (
    <PageHeaderWrapper
      title={
        brt_child_account.data
          ? brt_child_account.data.mdm_stakeholder.name
          : formatMessage({ id: 'core.Services_provided', defaultMessage: 'Services provided' })
      }
      key="pagewrapper"
      extra={[
        <BRTChildFlush key="extraFlush" />,
        <BRTChildSearch key="extraSearch" />,
        <BRTMaskDropDown key="extraMask" />,
      ]}
    >
      {brt_child_account.data ? (
        <Fragment>
          <Card hoverable className={styles.card} {...cardProps}>
            <Card.Meta
              title={
                <Fragment>
                  {!isSmallDevice
                    ? formatMessage({
                        id: 'core.Daily_services',
                        defaultMessage: 'Daily services',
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
                  loading={dataSourceLoading}
                  size="small"
                  rowKey={record => record.id}
                  expandable={{ expandedRowRender }}
                />
              }
            />
          </Card>
        </Fragment>
      ) : (
        <BRTChildrenTable />
      )}
    </PageHeaderWrapper>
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
)(ServicesProvided);
