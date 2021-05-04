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
import { zbrtVariables } from '@/pages/brt-portal/services/zbrt';

const { Panel } = Collapse;

const AccountDetailsDrawerId = (props) => {
  const [brtChild, setBRTChild] = useState(false);

  const {
    settings,
    selectedAccountId,
    kz_account,
    authority,
    onAccountDetailsDrawerIdClose,
    isAccountDetailsDrawerIdVisible,
  } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  useEffect(() => {
    console.log('useEffect');
    if (kz_account.data) {
      RefreshState();
      console.log('useEffect2');
    }
  }, [kz_account, selectedAccountId]);

  function RefreshState() {
    if (selectedAccountId) {
      console.log('useEffect selectedAccountId: ', selectedAccountId);
      zbrtVariables({
        account_id: selectedAccountId,
        method: 'GET',
      })
        .then((resp) => {
          console.log('setBRTChild resp: ', resp);
          setBRTChild(resp.data);
        })
        .catch(() => console.log('zbrtVariables errors!'));
    }
  }

  return (
    <Drawer
      title={<b style={{ color: settings.primaryColor }}>{brtChild?.mdm_stakeholder?.name}</b>}
      width={isSmallDevice ? '100%' : '70%'}
      placement="right"
      onClose={onAccountDetailsDrawerIdClose}
      visible={isAccountDetailsDrawerIdVisible}
    >
      <Collapse accordion>
        <Panel
          header={`${formatMessage({
            id: 'core.Roles',
            defaultMessage: 'Roles',
          })}`}
          key="1"
        >
          <Card hoverable className={styles.card} {...cardProps} key="cntoperations">
            <Card.Meta
              description={<ResellerAccountIdRoles selectedAccountId={selectedAccountId} />}
            />
          </Card>
        </Panel>
        <Panel
          header={`${formatMessage({
            id: 'core.Tags',
            defaultMessage: 'Tags',
          })}`}
          key="2"
        >
          <Card hoverable className={styles.card} {...cardProps} key="cntoperations">
            <Card.Meta
              description={<ResellerAccountIdTags selectedAccountId={selectedAccountId} />}
            />
          </Card>
        </Panel>
        {authority?.currentAuthority?.includes('show_tech_details') ? (
          <Panel
            header={`${formatMessage({
              id: 'core.Details',
              defaultMessage: 'Details',
            })}`}
            key="3"
          >
            <Card hoverable className={styles.card} {...cardProps} key="craneoperations">
              <Card.Meta
                description={<ReactJson src={_.omit(brtChild, 'auth_token')} {...reactJsonProps} />}
              />
            </Card>
          </Panel>
        ) : null}
      </Collapse>
    </Drawer>
  );
};

export default connect(({ settings, kz_account, authority }) => ({
  settings,
  kz_account,
  authority,
}))(AccountDetailsDrawerId);
