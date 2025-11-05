import HeaderSearch from '@/pages/brt-portal/components/header-search';
import gh_styles from '@/pages/brt-portal/components/header-search/globhead.less';
import styles from '@/pages/brt-portal/style.less';
import { cardProps } from '@/pages/brt-portal/utils/props';
import { PageContainer } from '@ant-design/pro-components';
import { Button, Card, Switch, Table } from 'antd';
import * as _ from 'lodash';
import { Fragment, useEffect, useState } from 'react';
import Moment from 'react-moment';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';
import { isugdpInvoiceList } from '../services/brt';
import InvoiceDrawer from './invoice-drawer';

const InvoiceList = (props) => {
  const { kz_account } = props;
  const [isPaginated, setIsPaginated] = useState({ position: 'bottom' });
  const [dataSource, setDataSource] = useState([]);
  const [dataOrig, setDataOrig] = useState([]);
  const [dataSourceLoading, setDataSourceLoading] = useState(true);
  const [isDrawerVisible, setIsDrawerVisible] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(false);

  const reqData = {
    skip: 0,
    limit: 3000,
    filter: [
      {
        predicate: 8,
        searchType: 0,
        fieldsPredicateType: 1,
        fields: ['documentStateName'],
        value: [
          'Работа с документом окончена',
          'В пути',
          'Груз прибыл',
          'Получатель уведомлен',
          'Раскредитован',
        ],
      },
      {
        predicate: 9,
        searchType: 0,
        fieldsPredicateType: 1,
        fields: ['lastOperationDate'],
        value: { from: '2024-10-07 12:36:57', to: '2024-10-08 16:25:03' },
      },
    ],
  };

  useEffect(() => {
    if (kz_account.data) {
      setDataSourceLoading(true);
      isugdpInvoiceList({ account_id: kz_account.data.id, data: reqData }).then(
        (respInvoiceList) => {
          console.log('respInvoiceList: ', respInvoiceList);
          console.log('respInvoiceList.data: ', respInvoiceList?.data);
          console.log('respInvoiceList.data.data: ', respInvoiceList?.data?.data);
          setDataOrig(_.get(respInvoiceList, 'data.data', []));
          setDataSource(_.get(respInvoiceList, 'data.data', []));
          setDataSourceLoading(false);
        },
      );
    }
  }, [kz_account]);

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  const columns = [
    {
      title: formatMessage({
        id: 'isugdp.invoice.Date',
        defaultMessage: 'Date',
      }),
      dataIndex: 'createDate',
      key: 'createDate',
      render: (text, record) => (
        <Button
          type="link"
          onClick={() => {
            setSelectedInvoice(record);
            setIsDrawerVisible(true);
          }}
        >
          <Moment format="YYYY-MM-DD HH:mm:ss">{text}</Moment>
        </Button>
      ),
    },
    {
      title: formatMessage({
        id: 'isugdp.invoice.Number',
        defaultMessage: 'Number',
      }),
      dataIndex: 'number',
      key: 'number',
      align: 'center',
    },
    {
      title: formatMessage({
        id: 'isugdp.invoice.dispatchType',
        defaultMessage: 'dispatchType',
      }),
      dataIndex: 'dispatchType',
      key: 'dispatchType',
      align: 'center',
    },
    {
      title: formatMessage({
        id: 'isugdp.invoice.containers',
        defaultMessage: 'containers',
      }),
      dataIndex: 'containers',
      key: 'containers',
      align: 'center',
    },
    {
      title: formatMessage({
        id: 'isugdp.invoice.departureStation',
        defaultMessage: 'departureStation',
      }),
      dataIndex: 'departureStation',
      key: 'departureStation',
      align: 'center',
    },
    {
      title: formatMessage({
        id: 'isugdp.invoice.bruttoMass',
        defaultMessage: 'bruttoMass',
      }),
      dataIndex: 'bruttoMass',
      key: 'bruttoMass',
      align: 'center',
    },
    {
      title: formatMessage({
        id: 'isugdp.invoice.destinationStation',
        defaultMessage: 'destinationStation',
      }),
      dataIndex: 'destinationStation',
      key: 'destinationStation',
      align: 'center',
    },
    {
      title: formatMessage({
        id: 'isugdp.invoice.netMass',
        defaultMessage: 'netMass',
      }),
      dataIndex: 'netMass',
      key: 'netMass',
      align: 'center',
    },
  ];

  const onSearchChange = (value) => {
    console.log('Value: ', value);
    if (value.length > 1) {
      const searchRes = _.filter(dataOrig, (o) =>
        _.includes(_.toString(Object.values(o)).toLowerCase(), value.toLowerCase()),
      );
      setDataSource(searchRes);
    } else {
      setDataSource(dataOrig);
    }
  };

  const handlePagination = (e) => {
    if (e) {
      setIsPaginated({ position: 'bottom' });
    } else {
      setIsPaginated(false);
    }
  };

  const onDrawerClose = () => {
    setIsDrawerVisible(false);
    setSelectedInvoice(false);
  };

  return (
    <PageContainer
      title={formatMessage({
        id: 'core.calculation-control',
        defaultMessage: 'Calculation control',
      })}
      key="pagewrapper88"
      extra={[]}
    >
      <Fragment>
        <Card hoverable className={styles.card} {...cardProps}>
          <Card.Meta
            title={
              <Fragment>
                <HeaderSearch
                  className={`${gh_styles.action} ${gh_styles.search}`}
                  style={{ display: 'inline-flex' }}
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
              </Fragment>
            }
            description={
              <Table
                dataSource={dataSource}
                rowKey="id"
                columns={columns}
                pagination={isPaginated}
                loading={dataSourceLoading}
                size="small"
              />
            }
          />
        </Card>
        <InvoiceDrawer
          selectedInvoice={selectedInvoice}
          onDrawerClose={onDrawerClose}
          isDrawerVisible={isDrawerVisible}
        />
      </Fragment>
    </PageContainer>
  );
};

export default connect(({ kz_account }) => ({
  kz_account,
}))(InvoiceList);
