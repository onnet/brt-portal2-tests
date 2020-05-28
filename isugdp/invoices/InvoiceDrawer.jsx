import React, { useState, useEffect } from 'react';
import ReactJson from 'react-json-view';
import Moment from 'react-moment';
import { useMediaQuery } from 'react-responsive';
import { useIntl, connect } from 'umi';
import { Drawer } from 'antd';
import { isugdpInvoice } from '../services/brt';
import { reactJsonProps } from 'onnet-portal/core/utils/props';

const InvoiceDrawer = props => {
  const [data, setData] = useState(false);

  const {
    settings,
    kz_account,
    selectedInvoice,
    onDrawerClose,
    isDrawerVisible,
  } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  useEffect(() => {
    if (kz_account.data && selectedInvoice) {
      isugdpInvoice(
	{ account_id: kz_account.data.id,
          invoice_id: selectedInvoice.id,
	}
      ).then(
        respCCC => {
          setData(_.get(respCCC, 'data', {}));
        },
      );
    }
  }, [kz_account, selectedInvoice]);

  return (
    <Drawer
      title={
        selectedInvoice ? (
            <b style={{ color: '#2a2f49' }}>
		<Moment format="YYYY-MM-DD HH:mm:ss">{selectedInvoice.etranRequestDate}</Moment>
            </b>
        ) : null
      }
      width={isSmallDevice ? '100%' : '50%'}
      placement="right"
      onClose={onDrawerClose}
      visible={isDrawerVisible}
    >
      <ReactJson src={data ? data : {}} {...reactJsonProps} />
    </Drawer>
  );
};

export default connect(({ settings, kz_account, }) => ({
  settings,
  kz_account,
}))(InvoiceDrawer);
