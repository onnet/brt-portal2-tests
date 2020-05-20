import React, { useState, useEffect, Fragment } from 'react';
import { formatMessage, connect } from 'umi';
import { Card, Switch, Table, Space } from 'antd';
import { useMediaQuery } from 'react-responsive';
import Moment from 'react-moment';
import * as _ from 'lodash';
import { gregorianToDate } from 'onnet-portal/core/utils/subroutine';

import { EditOutlined } from '@ant-design/icons';
import { PageHeaderWrapper } from '@ant-design/pro-layout';
import BRTChildFlush from '../components/BRTChildFlush';
import BRTChildSearch from '../components/BRTChildSearch';
import BRTChildrenTable from '../components/BRTChildrenTable';
import BRTMaskDropDown from '../components/BRTMaskDropDown';
import { zbrtContainers } from '@/pages/brt-portal/services/zbrt';
import { cardProps } from 'onnet-portal/core/utils/props';
import styles from 'onnet-portal/core/style.less';
import HeaderSearch from 'onnet-portal/core/components/HeaderSearch';
import gh_styles from 'onnet-portal/core/components/HeaderSearch/globhead.less';
import ContainerDrawer from '../components/ContainerDrawer';

const { Column, ColumnGroup } = Table;

const BRTContainers = props => {
  const [isPaginated, setIsPaginated] = useState({ position: 'bottom' });
  const [dataSource, setDataSource] = useState([]);
  const [dataCnts, setDataCnts] = useState([]);
  const [dataCntsQty, setDataCntsQty] = useState(0);
  const [isCntDrawerVisible, setIsCntDrawerVisible] = useState(false);
  const [selectedContainer, setSelectedContainer] = useState(false);
  const [dataSourceLoading, setDataSourceLoading] = useState(false);

  const { dispatch, settings, kz_account, child_account, brt_child_account } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });

  useEffect(() => {
    if (kz_account.data) {
      if (child_account.data && brt_child_account.data) setContainersState();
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

  function setContainersState() {
    setDataSourceLoading(true);
    setDataCnts([]);
    setDataCntsQty(0);
    setDataSource([]);
    zbrtContainers({
      account_id: child_account.data.id,
      cnt_lookup_key: "at_terminal",
      method: 'GET',
    })
      .then(resp => {
        console.log('zbrtContainers resp: ', resp);
        setDataCnts(resp.data);
        setDataCntsQty(resp.page_size);
        setDataSource(resp.data);
        setDataSourceLoading(false);
      })
      .catch(() => console.log('Oops errors!'));
  }

  const onSearchChange = value => {
    if (value.length > 1) {
      const searchRes = _.filter(dataCnts, o =>
        _.includes(_.toString(Object.values(o.container)).toLowerCase(), value.toLowerCase()),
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

  const onDrawerClose = () => {
    setIsCntDrawerVisible(false);
    setSelectedContainer(false);
  };

  if (!brt_child_account) return null;

  return (
    <PageHeaderWrapper
      title={
        brt_child_account.data
          ? brt_child_account.data.mdm_stakeholder.name
          : formatMessage({ id: 'menu.billing.accounts', defaultMessage: 'Accounts' })
      }
      subTitle={
        brt_child_account.data
          ? <>{formatMessage({
                        id: 'brt.Containers_at_terminal',
                        defaultMessage: "Containers at terminal",
              })}
              {' '}
              ({dataCntsQty})
            </>
          : null
      }
      key="pagewrapper"
      extra={[<BRTChildFlush key="extraFlush" />,]}
    >
      {brt_child_account.data ? (
        <Fragment>
          <Card hoverable className={styles.card} {...cardProps}>
            <Card.Meta
              title={
                <Fragment>
                  <HeaderSearch
                    className={`${gh_styles.action} ${gh_styles.search}`}
                    style={{ marginLeft: '0.5em', display: 'inline-flex' }}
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
                  pagination={isPaginated}
                  loading={dataSourceLoading}
                  size="small"
		  bordered
                  rowClassName={() => styles.cursorpointer}
                  rowKey={record => record.id}
                  onRow={(record, rowIndex) => {
                      return {
                              onClick: event => {
                                      setSelectedContainer(record);
                                      setIsCntDrawerVisible(true);
                              },
                      };
                  }}
                >
                  <Column
                    title={formatMessage({ id: 'core.Container', defaultMessage: 'Container' })}
                    key="cnt_name"
                    render={(text, record) => (
                      <div style={{ color: settings.primaryColor }}>{record.container.cnt_name}</div>
                    )}
                  />
                  <Column
                    title={formatMessage({ id: 'core.ContainerSize', defaultMessage: 'Container size' })}
                    key="cnt_size"
                    align="center"
                    render={(text, record) => (`${record.container.cnt_length}"\n
                                               ${record.container.cnt_type} /\n
                                               ${record.container.iso_code}`
              		      )}
                  />
                  <Column
                    title={formatMessage({ id: 'core.AdmissionDate', defaultMessage: 'Admission date' })}
                    key="created"
                    dataIndex="created"
                    align="center"
                    render={text => (
                      <Moment format="YYYY-MM-DD HH:mm">{gregorianToDate(text)}</Moment>
                    )}
                  />


                  <ColumnGroup
                    title={formatMessage({ id: 'core.Weight', defaultMessage: 'Weight' })}
                  >
                    <Column
		      title={formatMessage({ id: 'core.ContainerWeight', defaultMessage: 'Container' })}
		      key="tare_weight"
                      align="center"
                      render={(text, record) => (
                        record.container.tare_weight
                      )}
		    />
                    <Column
		      title={formatMessage({ id: 'core.NetWeight', defaultMessage: 'Net' })}
		      key="net_weight"
                      align="center"
                      render={(text, record) => (
                        record.container.netto_weight
                      )}
		    />
                    <Column
		      title={formatMessage({ id: 'core.GrossWeight', defaultMessage: 'Gross' })}
		      key="gross_weight"
                      align="center"
                      render={(text, record) => (
                        record.container.brutto_weight
                      )}
		    />
                  </ColumnGroup>
                  <Column
                    title={formatMessage({ id: 'core.WaggonNumber', defaultMessage: 'Car #' })}
                    key="car_number"
                    align="center"
                      render={(text, record) => ( record.container.waggon_number
                    )}
                  />
                  <Column
                    title={formatMessage({ id: 'core.TruckNumber', defaultMessage: 'Truck #' })}
                    key="truck_number"
                    align="center"
                      render={(text, record) => ( record.container.car_number
                    )}
                  />
                  <Column
                    title={formatMessage({ id: 'core.Driver', defaultMessage: 'Driver' })}
                    key="dirver"
                    align="center"
                      render={(text, record) => ( record.container.truck_driver
                    )}
                  />
                  <Column
                    title={formatMessage({ id: 'core.CargoName', defaultMessage: 'Cargo name' })}
                    key="cargo_name"
                    align="center"
                      render={(text, record) => ( record.container.cargo_name
                    )}
                  />
                  <ColumnGroup
                    title={formatMessage({ id: 'core.Seals', defaultMessage: 'Seals' })}
                  >
                    <Column
		      title={formatMessage({ id: 'core.CustomerSeal', defaultMessage: 'Customer' })}
		      key="customer_seal"
                      align="center"
                      render={(text, record) => (
                        record.container.seal_list ? record.container.seal_list.seal : null
                      )}
		    />
                    <Column
		      title={formatMessage({ id: 'core.TerminalSeal', defaultMessage: 'Terminal' })}
		      key="terminal_seal"
                      align="center"
                      render={(text, record) => record.container.seal_list}
		    />
                  </ColumnGroup>
                  <Column
		    title={formatMessage({ id: 'core.EmptyLoaded', defaultMessage: 'Empty/Loaded' })}
		    key="empty_loaded"
                    align="center"
                    render={(text, record) => (
                      (record.container.cnt_cargo_type == "E") ?
                         formatMessage({ id: 'core.Empty', defaultMessage: 'Empty' })
                       : formatMessage({ id: 'core.Loaded', defaultMessage: 'Loaded' })
                    )}
		  />
                  <Column
                    title={formatMessage({ id: 'core.Destination', defaultMessage: 'Destination' })}
                    key="destination"
                    align="center"
                      render={(text, record) => record.container.destination}
                  />
                </Table>
              }
            />
          </Card>
          <ContainerDrawer
            selectedContainer={selectedContainer}
            onDrawerClose={onDrawerClose}
            isCntDrawerVisible={isCntDrawerVisible}
          />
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
)(BRTContainers);
