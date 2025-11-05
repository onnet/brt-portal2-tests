import { zbrts } from '@/pages/brt-portal/services/zbrt';
import styles from '@/pages/brt-portal/style.less';
import { cardProps, reactJsonProps } from '@/pages/brt-portal/utils/props';
import { Card, Collapse, Drawer } from 'antd';
import * as _ from 'lodash';
import { useEffect, useState } from 'react';
import ReactJson from 'react-json-view';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';
import RatesDrawerAccordion from '../services_provided/RatesDrawerAccordion';
import SMTPLogsDrawerAccordion from '../services_provided/SMTPLogsDrawerAccordion';
import ResellerAccountIdRoles from './ResellerAccountIdRoles';
import ResellerAccountIdTags from './ResellerAccountIdTags';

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

  const items = [];

  const item1 = {
    key: '1',
    label: formatMessage({
      id: 'core.AccountsRates',
      defaultMessage: "Account's rates",
    }),
    children: (
      <Card hoverable className={styles.card} {...cardProps} key="cntoperations">
        <Card.Meta
          description={
            <RatesDrawerAccordion
              onServiceSelect={() => console.log('RatesDrawerAccordion onServiceSelect')}
              show_all_rates
            />
          }
        />
      </Card>
    ),
  };
  items.push(item1);

  if (authority?.currentAuthority?.includes('show_tech_details')) {
    const item2 = {
      key: '2',
      label: formatMessage({
        id: 'core.Roles',
        defaultMessage: 'Roles',
      }),
      children: (
        <Card hoverable className={styles.card} {...cardProps} key="rolescardkey">
          <Card.Meta
            description={<ResellerAccountIdRoles selectedAccountId={child_account?.data?.id} />}
          />
        </Card>
      ),
    };
    items.push(item2);
  }

  const item3 = {
    key: '3',
    label: formatMessage({
      id: 'core.Tags',
      defaultMessage: 'Tags',
    }),
    children: (
      <Card hoverable className={styles.card} {...cardProps} key="tagscardkey">
        <Card.Meta
          description={<ResellerAccountIdTags selectedAccountId={child_account?.data?.id} />}
        />
      </Card>
    ),
  };
  items.push(item3);

  if (authority?.currentAuthority?.includes('show_tech_details')) {
    const item4 = {
      key: '4',
      label: formatMessage({
        id: 'core.Details',
        defaultMessage: 'Details',
      }),
      children: (
        <Card hoverable className={styles.card} {...cardProps} key="craneoperations">
          <Card.Meta
            description={
              <ReactJson src={_.omit(brt_child_account, 'auth_token')} {...reactJsonProps} />
            }
          />
        </Card>
      ),
    };
    items.push(item4);
  }

  const item5 = {
    key: '5',
    label: formatMessage({
      id: 'core.SMTPLogs',
      defaultMessage: 'SMTP logs',
    }),
    children: (
      <Card hoverable className={styles.card} {...cardProps} key="cntoperations">
        <Card.Meta
          description={
            <SMTPLogsDrawerAccordion
              onServiceSelect={() => console.log('SMTPLogsDrawerAccordion onServiceSelect')}
              show_all_rates
            />
          }
        />
      </Card>
    ),
  };
  items.push(item5);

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
      open={isAccountDetailsDrawerVisible}
    >
      {rates ? <Collapse accordion items={items} /> : null}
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
