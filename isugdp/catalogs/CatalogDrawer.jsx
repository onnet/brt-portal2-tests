import React, { useState, useEffect } from 'react';
import ReactJson from 'react-json-view';
import Moment from 'react-moment';
import { useMediaQuery } from 'react-responsive';
import { useIntl, connect } from 'umi';
import { Drawer } from 'antd';
import { reactJsonProps } from 'onnet-portal/core/utils/props';

const CatalogDrawer = props => {
  const [data, setData] = useState(false);
  const { formatMessage } = useIntl();

  const {
    settings,
    kz_account,
    selectedCatalog,
    onDrawerClose,
    isDrawerVisible,
  } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });

  useEffect(() => {
    if (kz_account.data && selectedCatalog) {
      setData(selectedCatalog);
    }
  }, [kz_account, selectedCatalog]);

  return (
    <Drawer
      title={
        selectedCatalog ? (
            <b style={{ color: '#2a2f49' }}>
		{selectedCatalog.etranRequestDate}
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
}))(CatalogDrawer);
