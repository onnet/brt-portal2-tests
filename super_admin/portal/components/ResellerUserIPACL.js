import { zbrtUser, zbrtUserAddRole, zbrtUserRemoveRole } from '@/pages/brt-portal/services/zbrt';
import { Button, Form, Popconfirm, Table } from 'antd';
import * as _ from 'lodash';
import React, { useContext, useEffect, useRef, useState } from 'react';
import { connect } from 'umi';

const EditableContext = React.createContext(null);
const EditableRow = ({ index, ...props }) => {
  const [form] = Form.useForm();
  return (
    <Form form={form} component={false}>
      <EditableContext.Provider value={form}>
        <tr {...props} />
      </EditableContext.Provider>
    </Form>
  );
};

const EditableCell = ({
  title,
  editable,
  children,
  dataIndex,
  record,
  handleSave,
  ...restProps
}) => {
  const [editing, setEditing] = useState(false);
  const inputRef = useRef(null);
  const form = useContext(EditableContext);
  useEffect(() => {
    if (editing) {
      inputRef.current.focus();
    }
  }, [editing]);
  const toggleEdit = () => {
    setEditing(!editing);
    form.setFieldsValue({
      [dataIndex]: record[dataIndex],
    });
  };
  const save = async () => {
    try {
      const values = await form.validateFields();
      toggleEdit();
      handleSave({
        ...record,
        ...values,
      });
    } catch (errInfo) {
      console.log('Save failed:', errInfo);
    }
  };
  let childNode = children;
  if (editable) {
    childNode = editing ? (
      <Form.Item
        style={{
          margin: 0,
        }}
        name={dataIndex}
        rules={[
          {
            required: true,
            message: `${title} is required.`,
          },
        ]}
      >
        <Input ref={inputRef} onPressEnter={save} onBlur={save} />
      </Form.Item>
    ) : (
      <div
        className="editable-cell-value-wrap"
        style={{
          paddingRight: 24,
        }}
        onClick={toggleEdit}
      >
        {children}
      </div>
    );
  }
  return <td {...restProps}>{childNode}</td>;
};

const ResellerUserIdRoles = (props) => {
  const [isLoading, setIsLoading] = useState({});
  const [roles, setRoles] = useState([]);
  const [availableRoles, setAvailableRoles] = useState([]);
  const [ipWhitelist, setIpWhitelist] = useState([]);

  const { dispatch, kz_account, brt_account, child_account, selectedUserId } = props;

  useEffect(() => {
    if (kz_account.data && child_account.data) {
      RefreshState();
    }
  }, [kz_account, child_account, selectedUserId]);

  function RefreshState() {
    if (selectedUserId) {
      zbrtUser({
        account_id: child_account.data?.id,
        owner_id: selectedUserId,
        method: 'GET',
      })
        .then((resp) => {
          setRoles(_.get(resp.data, 'roles', []));
          setIpWhitelist(_.get(resp.data, 'ip_whitelist', []));
          setAvailableRoles(_.get(resp.data, 'available_roles', []));
          setIsLoading({});
        })
        .catch(() => console.log('zbrtUser errors!'));
    }
  }

  const gridStyle = {
    width: '50%',
    textAlign: 'center',
  };

  const onRoleChange = (checked, role) => {
    setIsLoading({ [{ role }]: true });
    if (checked) {
      zbrtUserAddRole({
        method: 'PUT',
        account_id: child_account.data?.id,
        user_id: selectedUserId,
        role,
        data: {},
      }).then(() => {
        RefreshState();
      });
    } else {
      zbrtUserRemoveRole({
        method: 'DELETE',
        account_id: child_account.data?.id,
        user_id: selectedUserId,
        role,
      }).then(() => {
        RefreshState();
      });
    }
  };

  //  ipWhitelist.map((role) => (

  const [dataSource, setDataSource] = useState([
    {
      key: '0',
      name: 'Edward King 0',
    },
    {
      key: '1',
      name: 'Edward King 1',
    },
  ]);

  const [count, setCount] = useState(availableRoles.length);

  const handleDelete = (key) => {
    const newData = dataSource.filter((item) => item.key !== key);
    setDataSource(newData);
  };

  const handleAdd = () => {
    const newData = {
      key: count,
      name: `Edward King ${count}`,
      age: '32',
      address: `London, Park Lane no. ${count}`,
    };
    setDataSource([...dataSource, newData]);
    setCount(count + 1);
  };
  const handleSave = (row) => {
    const newData = [...dataSource];
    const index = newData.findIndex((item) => row.key === item.key);
    const item = newData[index];
    newData.splice(index, 1, {
      ...item,
      ...row,
    });
    setDataSource(newData);
  };

  const components = {
    body: {
      row: EditableRow,
      cell: EditableCell,
    },
  };

  const defaultColumns = [
    {
      title: 'IP address/network',
      dataIndex: 'ip_addr_network',
      width: '70%',
      editable: true,
      render: (_, record) => record,
    },
    {
      title: 'operation',
      dataIndex: 'operation',
      render: (_, record) =>
        dataSource.length >= 1 ? (
          <Popconfirm title="Sure to delete?" onConfirm={() => handleDelete(record.key)}>
            <a>Delete</a>
          </Popconfirm>
        ) : null,
    },
  ];

  const columns = defaultColumns.map((col) => {
    if (!col.editable) {
      return col;
    }
    return {
      ...col,
      onCell: (record) => ({
        record,
        editable: col.editable,
        dataIndex: col.dataIndex,
        title: col.title,
        handleSave,
      }),
    };
  });

  return (
    <div>
      <Button
        onClick={handleAdd}
        type="primary"
        style={{
          marginBottom: 16,
        }}
      >
        Add a row
      </Button>
      <Table
        components={components}
        rowClassName={() => 'editable-row'}
        bordered
        dataSource={dataSource}
        columns={columns}
      />
    </div>
  );
};

export default connect(({ kz_account, brt_account, child_account }) => ({
  kz_account,
  brt_account,
  child_account,
}))(ResellerUserIdRoles);
