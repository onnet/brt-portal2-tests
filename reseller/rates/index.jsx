import React, { useState, useEffect, Fragment } from 'react';
import ReactJson from 'react-json-view';
import * as _ from 'lodash';
import { useMediaQuery } from 'react-responsive';
import numeral from 'numeral';
import { useIntl, connect } from 'umi';
import { Drawer, Collapse, Card, Table } from 'antd';
import { SyncOutlined } from '@ant-design/icons';
import { zbrts } from '@/pages/brt-portal/services/zbrt';
import { reactJsonProps } from 'onnet-portal/core/utils/props';
import { cardProps } from 'onnet-portal/core/utils/props';
import styles from 'onnet-portal/core/style.less';
import { branchEndObjects } from '@/pages/onnet-portal/core/utils/subroutine';

const { Panel } = Collapse;

const RatesDrawer = (props) => {
  const [rates, setRates] = useState(false);

  const { settings, kz_account, child_account, brt_child_account } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  useEffect(() => {
    if (kz_account.data) {
      if (child_account.data) {
        setRates(false);
        zbrts({
          account_id: child_account.data.id,
          doc_id: 'zbrt_rates',
          method: 'GET',
        })
          .then((resp) => {
            console.log('zbrts resp: ', resp);
            setRates(resp.data);
          })
          .catch(() => console.log('Oops errors!'));
      }
    }
  }, [kz_account, brt_child_account, child_account]);

  return rates ? (
    <Card hoverable className={styles.card} {...cardProps}>
      <Card.Meta
        title={
          <Fragment>
            {formatMessage({
              id: 'reseller_portal.account_details',
              defaultMessage: 'Account details',
            })}
            <Button
              type="link"
              onClick={() => funReactJson(_.omit(brt_child_account, 'auth_token'))}
            >
              <InfoCircleOutlined />
            </Button>
          </Fragment>
        }
        description={
          <ReactJson
            src={rates}
            onEdit={(event) => {
              console.log('ReactJson onEdit event: ', event);
            }}
            onAdd={(event) => {
              console.log('ReactJson onAdd event: ', event);
            }}
            onDelete={(event) => {
              console.log('ReactJson onDelete event: ', event);
            }}
          />
        }
      />
    </Card>
  ) : null;
};

export default connect(({ settings, kz_account, child_account, brt_child_account }) => ({
  settings,
  kz_account,
  child_account,
  brt_child_account,
}))(RatesDrawer);
