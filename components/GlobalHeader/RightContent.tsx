import React from 'react';
import { connect } from 'umi';

import Avatar from './AvatarDropdown';
import RsDemaskBtn from 'onnet-portal/reseller/portal/components/RsDemaskBtn';
import SelectLang from '../SelectLang';
import styles from './index.less';

const GlobalHeaderRight = props => {
  const { settings, kz_account = {}, kz_login = {} } = props;
  let className = styles.right;

  if (settings.navTheme === 'dark' && settings.layout === 'topmenu') {
    className = `${styles.right}  ${styles.dark}`;
  }

  return (
    <div className={className}>
      {kz_account.data ? (
        kz_account.data.id !== kz_login.data.account_id ? (
          <RsDemaskBtn />
        ) : null
      ) : null}
      <Avatar />
      <SelectLang className={styles.action} />
    </div>
  );
};

export default connect(({ settings, kz_account, kz_login }) => ({
  settings,
  kz_account,
  kz_login,
}))(GlobalHeaderRight);
