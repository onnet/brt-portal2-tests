import { useIntl } from '@umijs/max';
import { useEffect } from 'react';
import { connect } from 'umi';

const PageContainerSubTitle = (props) => {
  const { settings, brt_child_account } = props;

  const { formatMessage } = useIntl();

  useEffect(() => {
    console.log('brt_child_account: ', brt_child_account);
  }, [brt_child_account]);

  return brt_child_account?.data && brt_child_account?.data?.roles?.includes('no_billing_calc') ? (
    <span style={{ color: settings.primaryColor }}>
      {formatMessage({ id: 'core.no_billing_calc', defaultMessage: 'Billing disabled' })}
    </span>
  ) : null;
};

export default connect(({ settings, brt_child_account }) => ({
  settings,
  brt_child_account,
}))(PageContainerSubTitle);
