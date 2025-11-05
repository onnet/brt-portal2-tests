import { Collapse, Drawer } from 'antd';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';
import RatesDrawerAccordion from '../../services_provided/RatesDrawerAccordion';

const { Panel } = Collapse;

const AccountRatesDrawer = (props) => {
  const { settings, kz_account, onAccountRatesDrawerClose, isAccountRatesDrawerVisible, rowCN } =
    props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  return (
    <Drawer
      title={
        <b style={{ color: settings.primaryColor }}>
          {formatMessage({
            id: 'core.Rates',
            defaultMessage: 'Rates',
          })}
        </b>
      }
      width={isSmallDevice ? '100%' : '70%'}
      placement="right"
      onClose={onAccountRatesDrawerClose}
      open={isAccountRatesDrawerVisible}
    >
      <RatesDrawerAccordion
        onServiceSelect={() => console.log('RatesDrawerAccordion onServiceSelect')}
        show_all_rates
      />
    </Drawer>
  );
};

export default connect(({ settings, kz_account }) => ({
  settings,
  kz_account,
}))(AccountRatesDrawer);
