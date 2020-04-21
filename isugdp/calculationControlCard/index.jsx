import React, { useEffect, useState, Fragment } from 'react';
import { useIntl, connect } from 'umi';
import { useMediaQuery } from 'react-responsive';
import { InfoCircleOutlined } from '@ant-design/icons';
import { Table, Card, Switch, Button } from 'antd';
import { PageHeaderWrapper } from '@ant-design/pro-layout';
import Moment from 'react-moment';
import moment from 'moment';
import { isugdpCalculationControlCardList } from '../services/brt';
import { bp1cReconciliation } from '@/pages/brt-portal/services/zbrt';
import { cardProps } from 'onnet-portal/core/utils/props';
import styles from 'onnet-portal/core/style.less';
import HeaderSearch from 'onnet-portal/core/components/HeaderSearch';
import gh_styles from 'onnet-portal/core/components/HeaderSearch/globhead.less';
import ControlCardDrawer from './ControlCardDrawer';

import info_details_fun from 'onnet-portal/core/components/info_details';

const calculationControlCardList = props => {

  const { settings, kz_account } = props;
  const [isPaginated, setIsPaginated] = useState({ position: 'bottom' });
  const [dataSource, setDataSource] = useState([]);
  const [dataOrig, setDataOrig] = useState([]);
  const [dataSourceLoading, setDataSourceLoading] = useState(true);
  const [isDrawerVisible, setIsDrawerVisible] = useState(false);
  const [selectedCard, setSelectedCard] = useState(false);

  useEffect(() => {
    if (kz_account.data) {
      setDataSourceLoading(true);
      isugdpCalculationControlCardList({ account_id: kz_account.data.id, }).then(
        respCCCL => {
          setDataOrig(_.get(respCCCL, 'data', []));
          setDataSource(_.get(respCCCL, 'data', []));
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
        id: 'isugdp.calculation-control-card.etranRequestDate',
        defaultMessage: 'Eetran Request Date',
      }),
      dataIndex: 'etranRequestDate',
      key: 'etranRequestDate',
      render: (text, record) =>
	<Button type="link" onClick={() => {setSelectedCard(record); setIsDrawerVisible(true);}}>
	  <Moment format="YYYY-MM-DD HH:mm:ss">{text}</Moment>
	</Button>,
      width: '13em',
    },
    {
      title: formatMessage({
        id: 'isugdp.calculation-control-card.state',
        defaultMessage: 'State',
      }),
      dataIndex: 'state',
      key: 'state',
      width: '13em',
      align: 'center',
    },
    {
      title: formatMessage({
        id: 'isugdp.calculation-control-card.requestErrorMessage',
        defaultMessage: 'Error Message',
      }),
      dataIndex: 'requestErrorMessage',
      key: 'requestErrorMessage',
      align: 'center',
    },
  ];

  const onSearchChange = value => {
    console.log('Value: ', value);
    if (value.length > 1) {
      const searchRes = _.filter(dataOrig, o =>
        _.includes(_.toString(Object.values(o)).toLowerCase(), value.toLowerCase()),
      );
      setDataSource(searchRes);
    } else {
      setDataSource(dataOrig);
    }
  };

  const handlePagination = e => {
    if (e) {
      setIsPaginated({ position: 'bottom' });
    } else {
      setIsPaginated(false);
    }
  };

  const onDrawerClose = () => {
    setIsDrawerVisible(false);
    setSelectedCard(false);
  };

  return (

    <PageHeaderWrapper
      title={
          formatMessage({ id: 'core.calculation-control', defaultMessage: 'Calculation control' })
      }
      key="pagewrapper88"
      extra={[
      ]}
    >
      <Fragment>
          <Card hoverable className={styles.card} {...cardProps}>
            <Card.Meta
              title={
                <Fragment>
                  <HeaderSearch
                    className={`${gh_styles.action} ${gh_styles.search}`}
                    style={{ display: 'inline-flex' }}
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
                  rowKey="id"
                  columns={columns}
                  pagination={isPaginated}
                  loading={dataSourceLoading}
                  size="small"
                  rowKey={record => record.id}
                />
              }
            />
          </Card>
          <ControlCardDrawer
            selectedCard={selectedCard}
            onDrawerClose={onDrawerClose}
            isDrawerVisible={isDrawerVisible}
          />
      </Fragment>
    </PageHeaderWrapper>
  );
};

export default connect(({ settings, kz_account }) => ({
  settings,
  kz_account,
}))(calculationControlCardList);
