import { Select } from 'antd';
import * as _ from 'lodash';
import { useState } from 'react';
import { connect, getDvaApp, useIntl } from 'umi';

const { Option } = Select;

let timeout;

function fetch(value, callback) {
  if (timeout) {
    clearTimeout(timeout);
    timeout = null;
  }

  function fake() {
    const redux_state = getDvaApp()._store.getState();
    const data = [];
    if (!redux_state.brt_children.data) return callback(data);
    redux_state.brt_children.data.forEach((d) => {
      if (_.toString(Object.values(d)).toLowerCase().includes(value.toLowerCase())) {
        data.push(d);
      }
    });
    return callback(data);
  }

  timeout = setTimeout(fake, 300);
}

const BRTChildSearch = (props) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  const { dispatch } = props;

  const { formatMessage } = useIntl();

  const handleSearch = (val) => {
    console.log('handleSearch val: ', val);
    setLoading(true);
    if (val) {
      fetch(val, (dat) => {
        setData(dat);
        setLoading(false);
      });
    } else {
      setData([]);
      setLoading(false);
    }
  };

  const handleChange = (val) => {
    console.log('handleChange val: ', val);
  };

  const handleSelect = (val) => {
    dispatch({
      type: 'child_account/refresh',
      payload: { account_id: val },
    });
    dispatch({
      type: 'brt_child_account/refresh',
      payload: { account_id: val },
    });
    setData([]);
    setLoading(false);
  };

  const options = data.map((d) => <Option key={d.id}>{d.name}</Option>);
  return (
    <Select
      key="reseller-child-searchKey"
      showSearch
      loading={loading}
      value={false}
      placeholder={formatMessage({
        id: 'reseller_portal.account_lookup',
        defaultMessage: 'Account Lookup',
      })}
      style={{ width: 200 }}
      defaultActiveFirstOption={false}
      suffixIcon={null}
      filterOption={false}
      onSearch={handleSearch}
      onChange={handleChange}
      onSelect={handleSelect}
      notFoundContent={null}
    >
      {options}
    </Select>
  );
};

export default connect(({ kz_children, brt_children, brt_child_account }) => ({
  kz_children,
  brt_children,
  brt_child_account,
}))(BRTChildSearch);
