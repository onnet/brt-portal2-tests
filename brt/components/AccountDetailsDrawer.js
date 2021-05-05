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
import ResellerAccountIdRoles from './ResellerAccountIdRoles';
import ResellerAccountIdTags from './ResellerAccountIdTags';
import RatesDrawerAccordion from '../services_provided/RatesDrawerAccordion';

const { Panel } = Collapse;

const AccountDetailsDrawer = (props) => {
  const [rates, setRates] = useState(false);

  const {
    settings,
    kz_account,
    child_account,
    brt_child_account,
    authority,
    onAccountDetailsDrawerClose,
    isAccountDetailsDrawerVisible,
  } = props;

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

  return (
    <Drawer
      title={
        <b style={{ color: settings.primaryColor }}>
          {brt_child_account?.data?.mdm_stakeholder?.name}
        </b>
      }
      width={isSmallDevice ? '100%' : '70%'}
      placement="right"
      onClose={onAccountDetailsDrawerClose}
      visible={isAccountDetailsDrawerVisible}
    >
      {rates ? (
        <Collapse accordion>
          <Panel
            header={`${formatMessage({
              id: 'core.AccountsRates',
              defaultMessage: "Account's rates",
            })}`}
            key="1"
          >
            <Card hoverable className={styles.card} {...cardProps} key="cntoperations">
              <Card.Meta
                description={
                  <RatesDrawerAccordion
                    onServiceSelect={() => console.log('RatesDrawerAccordion onServiceSelect')}
                  />
                }
              />
            </Card>
          </Panel>
          <Panel
            header={`${formatMessage({
              id: 'core.Roles',
              defaultMessage: 'Roles',
            })}`}
            key="2"
          >
            <Card hoverable className={styles.card} {...cardProps} key="rolescardkey">
              <Card.Meta
                description={<ResellerAccountIdRoles selectedAccountId={child_account?.data?.id} />}
              />
            </Card>
          </Panel>
          <Panel
            header={`${formatMessage({
              id: 'core.Tags',
              defaultMessage: 'Tags',
            })}`}
            key="3"
          >
            <Card hoverable className={styles.card} {...cardProps} key="tagscardkey">
              <Card.Meta
                description={<ResellerAccountIdTags selectedAccountId={child_account?.data?.id} />}
              />
            </Card>
          </Panel>
          {authority?.currentAuthority?.includes('show_tech_details') ? (
            <Panel
              header={`${formatMessage({
                id: 'core.Details',
                defaultMessage: 'Details',
              })}`}
              key="4"
            >
              <Card hoverable className={styles.card} {...cardProps} key="craneoperations">
                <Card.Meta
                  description={
                    <ReactJson src={_.omit(brt_child_account, 'auth_token')} {...reactJsonProps} />
                  }
                />
              </Card>
            </Panel>
          ) : null}
        </Collapse>
      ) : null}
    </Drawer>
  );
};

export default connect(({ settings, kz_account, child_account, brt_child_account, authority }) => ({
  settings,
  kz_account,
  child_account,
  brt_child_account,
  authority,
}))(AccountDetailsDrawer);
