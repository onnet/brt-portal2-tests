import React, { Fragment, useState, useEffect } from 'react';
import * as _ from 'lodash';
import { connect, useIntl } from 'umi';
import { Card, Switch } from 'antd';
import { zbrtVariables } from '@/pages/brt-portal/services/zbrt';
import { cardProps } from '@/pages/onnet-portal/core/utils/props';
import styles from '../style.less';

const ResellerAccountRoles = (props) => {
  const [audioCodecs, setAudioCodecs] = useState([]);
  const [videoCodecs, setVideoCodecs] = useState([]);
  const [isLoading, setIsLoading] = useState({});

  const { dispatch, selectedAccountId } = props;

  useEffect(() => {
    if (child_full_users[owner_id]) {
      setAudioCodecs(_.get(child_full_users[owner_id].data, 'media.audio.codecs', []));
    }
    setIsLoading({});
  }, [child_full_users[owner_id]]);

  const { formatMessage } = useIntl();

  if (!child_full_users[owner_id]) return null;

  const gridStyle = {
    width: '25%',
    textAlign: 'center',
  };

  const onCodecChange = (checked, media, codec) => {
    setIsLoading({ [codec]: true });
    kzUser({
      method: 'GET',
      account_id: child_account.data?.id,
      owner_id,
    }).then((resp) => {
      const codecsList = _.get(resp, `data.media.${media}.codecs`, []);
      let newCodecsList = [];
      if (_.get(resp, `data.media.${media}.codecs`, []).includes(codec)) {
        newCodecsList = _.pull(codecsList, codec);
      } else {
        newCodecsList = _.concat(codecsList, codec);
      }
      const data = {};
      _.set(data, `media.${media}.codecs`, newCodecsList);
      kzUser({
        method: 'PATCH',
        account_id: child_account.data?.id,
        owner_id,
        data,
      }).then(() =>
        dispatch({
          type: 'child_full_users/refresh',
          payload: { account_id: child_account.data?.id, owner_id },
        }),
      );
    });
  };

  return (
    <Card hoverable className={styles.card} {...cardProps}>
      <Card.Meta
        title={
          <Fragment>
            {formatMessage({
              id: 'core.Audio_codecs',
              defaultMessage: 'Audio codecs',
            })}
          </Fragment>
        }
        description={<></>}
      />
    </Card>
  );
};

export default connect(
  ({ kz_login, kz_account, kz_children, child_account, child_full_users }) => ({
    kz_login,
    kz_account,
    kz_children,
    child_account,
    child_full_users,
  }),
)(ResellerAccountRoles);
