import { PlusCircleOutlined, DownloadOutlined } from '@ant-design/icons';
import { AutoComplete, Input } from 'antd';
import useMergeValue from 'use-merge-value';
import { AutoCompleteProps } from 'antd/es/auto-complete';
import React, { useRef } from 'react';

import classNames from 'classnames';
import styles from './index.less';

const AddInvoice = (props) => {
  const {
    className,
  } = props;

  const inputRef = useRef<Input | null>(null);

  const [value, setValue] = useMergeValue<string | undefined>('', {
    value: props.value,
  });

  const [searchMode, setSearchMode] = useMergeValue('', {
    value: props.open,
  });

  const inputClass = classNames(styles.input, {
    [styles.show]: searchMode,
  });

  return (
    <div
      className={styles.headerSearch}
      style={props.style}
      onClick={() => {
        setSearchMode(true);
        if (inputRef.current) {
          inputRef.current.focus();
        }
      }}
    >
      {value ? 
      <DownloadOutlined
        key="Icon"
        style={{
          cursor: 'pointer',
        }}
      /> 
      :
      <PlusCircleOutlined
        key="Icon"
        style={{
          cursor: 'pointer',
        }}
      />} 
      <AutoComplete
        key="AutoComplete"
        className={inputClass}
        value={value}
        style={{
          height: 26,
          marginTop: -6,
        }}
        onChange={setValue}
      >
        <Input
          ref={inputRef}
          placeholder="Input amount"
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              console.log('onKeyDown Enter', value);
            }
          }}
          onBlur={() => {
            console.log('onBlur', value);
            if (value) console.log('onBlur value.length', value.length);
            if (!value || value.length === 0) setSearchMode(false);
          }}
        />
      </AutoComplete>
    </div>
  );
};

export default AddInvoice;
