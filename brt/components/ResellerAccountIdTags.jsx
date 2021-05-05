import React, { Fragment, useState, useEffect } from 'react';
import * as _ from 'lodash';
import { connect, useIntl } from 'umi';
import { Card, Switch } from 'antd';
import { zbrtVariables } from '@/pages/brt-portal/services/zbrt';
import { cardProps } from '@/pages/onnet-portal/core/utils/props';
import styles from '../style.less';

const ResellerAccountIdTags = (props) => {
  const [isLoading, setIsLoading] = useState({});
  const [tags, setTags] = useState([]);

  const { dispatch, kz_account, brt_account, selectedAccountId } = props;

  useEffect(() => {
    if (kz_account.data) {
      RefreshState();
    }
  }, [kz_account, selectedAccountId]);

  const { formatMessage } = useIntl();

  function RefreshState() {
    if (selectedAccountId) {
      zbrtVariables({
        account_id: selectedAccountId,
        method: 'GET',
      })
        .then((resp) => {
          setTags(_.get(resp.data, 'tags', []));
          setIsLoading({});
        })
        .catch(() => console.log('zbrtVariables errors!'));
    }
  }

  const gridStyle = {
    width: '50%',
    textAlign: 'center',
  };

  const onTagChange = (checked, tag) => {
    setIsLoading({ [{ tag }]: true });
    zbrtVariables({
      method: 'GET',
      account_id: selectedAccountId,
    }).then((resp) => {
      const tagsList = _.get(resp, `data.tags`, []);
      let newTagsList = [];
      if (_.get(resp, `data.tags`, []).includes(tag)) {
        newTagsList = _.pull(tagsList, tag);
      } else {
        newTagsList = _.concat(tagsList, tag);
      }
      const data = {};
      _.set(data, `tags`, newTagsList);
      zbrtVariables({
        method: 'PATCH',
        account_id: selectedAccountId,
        data,
      }).then(() => {
        RefreshState();
        dispatch({
          type: 'brt_children/refresh',
          payload: { account_id: kz_account?.data?.id, method: 'GET' },
        });
      });
    });
  };

  return (
    <>
      {brt_account.data?.available_tags.map((tag) => (
        <Card.Grid style={gridStyle} key={`cardgrid${tag}`}>
          <Switch
            key={`switch${tag}`}
            checkedChildren={tag}
            unCheckedChildren={tag}
            checked={tags.includes(tag)}
            onChange={(checked) => onTagChange(checked, tag)}
            loading={isLoading[{ tag }]}
          />
        </Card.Grid>
      ))}
    </>
  );
};

export default connect(({ kz_account, brt_account }) => ({
  kz_account,
  brt_account,
}))(ResellerAccountIdTags);
