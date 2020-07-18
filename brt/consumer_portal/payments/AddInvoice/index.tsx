import { PlusCircleOutlined, DownloadOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import { AutoComplete, Input, Popconfirm, message, Modal } from 'antd';
import useMergeValue from 'use-merge-value';
import { AutoCompleteProps } from 'antd/es/auto-complete';
import React, { useRef } from 'react';

import classNames from 'classnames';
import styles from './index.less';

const AddInvoice = (props) => {
  const {
    className,
  } = props;

  const inputRef = useRef(null);

  const [value, setValue] = useMergeValue('', {
    value: props.value,
  });

  const [searchMode, setSearchMode] = useMergeValue('', {
    value: props.open,
  });

  const inputClass = classNames(styles.input, {
    [styles.show]: searchMode,
  });

  const { confirm } = Modal;

  const onInputChange = val => {
    const reg = /^-?\d*(\.\d*)?$/;
    if ((!isNaN(val) && reg.test(val)) || val === '' || val === '-') {
      setValue(val);
    } else {
      message.error(`${val} is not a number`);
    }
  };

  const MaybeInvoice = () => {
    confirm({
      title: 'Do you Want to create Invoice?',
      icon: <ExclamationCircleOutlined />,
      content: `Amount: ${value}`,
      onOk() {
        console.log('OK');
      },
      onCancel() {
        console.log('Cancel');
      },
    });
  }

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
        onClick={MaybeInvoice}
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
        onChange={onInputChange}
      >
        <Input
          ref={inputRef}
          placeholder="Input amount"
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              console.log('onKeyDown Enter', value);
              MaybeInvoice();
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
