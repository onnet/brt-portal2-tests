import { useEffect } from 'react';
import { reactJsonProps } from '@/pages/brt-portal/utils/props';
import { Drawer, Spin } from 'antd';
import ReactJson from 'react-json-view';
import { useMediaQuery } from 'react-responsive';
import { connect } from 'umi';

const DetailsDrawer = (props) => {
  const { settings, details, title, onDetailsDrawerClose, isDetailsDrawerVisible } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });

  return (
    <Drawer
      title={
        details ? (
          <>
            <b style={{ color: settings.primaryColor }}>{title}</b>
          </>
        ) : null
      }
      width={isSmallDevice ? '100%' : '70%'}
      placement="right"
      onClose={onDetailsDrawerClose}
      open={isDetailsDrawerVisible}
    >
	  {details ? <ReactJson src={details} {...reactJsonProps} /> : <Spin size="large" />}
    </Drawer>
  );
};

export default connect(({ settings }) => ({
  settings,
}))(DetailsDrawer);
