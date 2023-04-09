import { Drawer } from 'antd';
import * as _ from 'lodash';
import { reactJsonProps } from '@/pages/onnet-portal/core/utils/props';
import { useEffect, useState } from 'react';
import ReactJson from 'react-json-view';
import Moment from 'react-moment';
import { useMediaQuery } from 'react-responsive';
import { connect } from 'umi';
import { isugdpCalculationControlCard } from '../services/brt';

const ControlCardDrawer = (props) => {
  const [data, setData] = useState({});

  const { kz_account, selectedCard, onDrawerClose, isDrawerVisible } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });

  useEffect(() => {
    if (kz_account.data && selectedCard) {
      isugdpCalculationControlCard({
        account_id: kz_account.data.id,
        card_id: selectedCard.id,
      }).then((respCCC) => {
        setData(_.get(respCCC, 'data', {}));
      });
    }
  }, [kz_account, selectedCard]);

  return (
    <Drawer
      title={
        selectedCard ? (
          <b style={{ color: '#2a2f49' }}>
            <Moment format="YYYY-MM-DD HH:mm:ss">{selectedCard.etranRequestDate}</Moment>
          </b>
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
}))(ControlCardDrawer);
