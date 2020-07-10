import React, { useState, useEffect } from 'react';
import ReactJson from 'react-json-view';
import Moment from 'react-moment';
import * as _ from 'lodash';
import { useMediaQuery } from 'react-responsive';
import { connect } from 'umi';
import { Drawer } from 'antd';
import { reactJsonProps } from 'onnet-portal/core/utils/props';
import { isugdpInvoice } from '../services/brt';

const InvoiceDrawer = props => {
  const [data, setData] = useState(false);

  const {
    kz_account,
    selectedInvoice,
    onDrawerClose,
    isDrawerVisible,
  } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });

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

export default connect(({ kz_account, }) => ({
  kz_account,
}))(InvoiceDrawer);
