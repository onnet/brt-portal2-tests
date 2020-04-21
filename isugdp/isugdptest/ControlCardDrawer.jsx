import React, { useState, useEffect } from 'react';
import ReactJson from 'react-json-view';
import { useMediaQuery } from 'react-responsive';
import { formatMessage, connect } from 'umi';
import { Drawer } from 'antd';
import { isugdpCalculationControlCard } from '../services/brt';
import { reactJsonProps } from 'onnet-portal/core/utils/props';

const ControlCardDrawer = props => {
  const [data, setData] = useState(false);

  const {
    settings,
    kz_account,
    selectedCard,
    onDrawerClose,
    isDrawerVisible,
  } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });

  useEffect(() => {
    if (kz_account.data) {
      isugdpCalculationControlCard(
	{ account_id: kz_account.data.id,
          card_id: selectedCard,
	}
      ).then(
        respCCC => {
          setData(_.get(respCCC, 'data', {}));
        },
      );
    }
  }, [kz_account, selectedCard]);

  return (
    <Drawer
      title={
        data ? (
            <b style={{ color: settings.primaryColor }}>
		Card
            </b>
        ) : null
      }
      width={isSmallDevice ? '100%' : '50%'}
      placement="right"
      onClose={onDrawerClose}
      visible={isDrawerVisible}
    >
      <ReactJson src={data} {...reactJsonProps} />
    </Drawer>
  );
};

export default connect(({ settings, kz_account, }) => ({
  settings,
  kz_account,
}))(ControlCardDrawer);
