import { Drawer } from 'antd';
import { reactJsonProps } from '@/pages/onnet-portal/core/utils/props';
import { useEffect, useState } from 'react';
import ReactJson from 'react-json-view';
import { useMediaQuery } from 'react-responsive';
import { connect } from 'umi';

const CatalogDrawer = (props) => {
  const [data, setData] = useState({});

  const { kz_account, selectedCatalog, onDrawerClose, isDrawerVisible } = props;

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
          <b style={{ color: '#2a2f49' }}>{selectedCatalog.etranRequestDate}</b>
        ) : null
      }
      width={isSmallDevice ? '100%' : '50%'}
      placement="right"
      onClose={onDrawerClose}
      open={isDrawerVisible}
    >
      <ReactJson src={data} {...reactJsonProps} />
    </Drawer>
  );
};

export default connect(({ kz_account }) => ({
  kz_account,
}))(CatalogDrawer);
