import React, { useState, useEffect, Fragment } from 'react';
import ReactJson from 'react-json-view';
import * as _ from 'lodash';
import { useMediaQuery } from 'react-responsive';
import numeral from 'numeral';
import { useIntl, connect } from 'umi';
import { Drawer, Collapse, Card, Button, Tabs } from 'antd';
import { SyncOutlined, UndoOutlined, SaveOutlined } from '@ant-design/icons';
import { zbrt_system_monitor } from '@/pages/brt-portal/services/zbrt';
import { reactJsonProps } from 'onnet-portal/core/utils/props';
import { cardProps } from 'onnet-portal/core/utils/props';
import styles from 'onnet-portal/core/style.less';
import { branchEndObjects } from '@/pages/onnet-portal/core/utils/subroutine';
import Nomenclature from './Nomenclature';

const { Panel } = Collapse;
const { TabPane } = Tabs;

const RatesDrawer = (props) => {
  const [rates, setRates] = useState(false);
  const [updatedRates, setUpdatedRates] = useState(false);

  const { settings, kz_account, child_account, brt_child_account } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  useEffect(() => {
    if (kz_account.data?.is_reseller) {
        getFreshCyncInfo();
    }
  }, [kz_account]);

  function getFreshCyncInfo() {
    setRates(false);
    zbrt_system_monitor({
      account_id: kz_account.data.id,
      doc_id: 'brt_dbs_sync_info',
      method: 'GET',
    })
      .then((resp) => {
        console.log('zbrt_system_monitor resp: ', resp);
        setRates(resp.data);
      })
      .catch(() => console.log('Oops errors!'));
  }

  return rates ? (
    <Fragment>
      <Card hoverable className={styles.card} {...cardProps}>
        <Card.Meta
          title={
            <Fragment>
              {formatMessage({
                id: 'core.dbsync',
                defaultMessage: 'DB sync status',
              })}
              <Button
                type="link"
                style={{ float: 'right' }}
                onClick={() => {
                  console.log('UndoOutlined clicked');
                  setUpdatedRates(false);
                  getFreshRates();
                }}
                disabled={!updatedRates}
              >
                <UndoOutlined />
              </Button>
              <Button
                type="link"
                style={{ float: 'right' }}
                onClick={() => {
                  console.log('SaveOutlined clicked updatedRates: ', updatedRates);
                  zbrts({
                    account_id: child_account.data.id,
                    doc_id: 'zbrt_rates',
                    method: 'POST',
                    data: updatedRates,
                  })
                    .then((resp) => {
                      console.log('zbrts resp: ', resp);
                      setRates(resp.data);
                      setUpdatedRates(false);
                    })
                    .catch(() => console.log('Oops errors!'));
                }}
                disabled={!updatedRates}
              >
                <SaveOutlined />
              </Button>
            </Fragment>
          }
          description={
		    <Tabs defaultActiveKey="1" centered>
    <TabPane tab="MDM - Portal" key="1">
          <ReactJson
              collapsed={1}
              src={rates?.mdm_portal}
              onEdit={(event) => {
                console.log('ReactJson onEdit event: ', event);
                setUpdatedRates(event.updated_src);
              }}
              onAdd={(event) => {
                console.log('ReactJson onAdd event: ', event);
                setUpdatedRates(event.updated_src);
              }}
              onDelete={(event) => {
                console.log('ReactJson onDelete event: ', event);
                setUpdatedRates(event.updated_src);
              }}
            />

    </TabPane>
    <TabPane tab="MDM - TOS" key="2">
          <ReactJson
              collapsed={1}
              src={rates?.mdm_tos}
              onEdit={(event) => {
                console.log('ReactJson onEdit event: ', event);
                setUpdatedRates(event.updated_src);
              }}
              onAdd={(event) => {
                console.log('ReactJson onAdd event: ', event);
                setUpdatedRates(event.updated_src);
              }}
              onDelete={(event) => {
                console.log('ReactJson onDelete event: ', event);
                setUpdatedRates(event.updated_src);
              }}
            />
    </TabPane>
  </Tabs>
          }
        />
      </Card>
    </Fragment>
  ) : null;
};

export default connect(({ settings, kz_account, child_account, brt_child_account }) => ({
  settings,
  kz_account,
  child_account,
  brt_child_account,
}))(RatesDrawer);
