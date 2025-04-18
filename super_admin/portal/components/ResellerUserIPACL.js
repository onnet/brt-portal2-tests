import {
  zbrtUser,
  zbrtUserAddIPNet,
  zbrtUserAddRole,
  zbrtUserRemoveIPNet,
  zbrtUserRemoveRole,
} from '@/pages/brt-portal/services/zbrt';
import { DeleteOutlined, PlusCircleOutlined } from '@ant-design/icons';
import { Form, Input, Popconfirm, Table } from 'antd';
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
  const [dataSource, setDataSource] = useState([]);
  const [count, setCount] = useState(dataSource.length);

  const { dispatch, settings, kz_account, brt_account, child_account, selectedUserId } = props;

  useEffect(() => {
    console.log('Inside useEffect');
    if (kz_account.data && child_account.data) {
      RefreshState();
    }
  }, [kz_account, child_account, selectedUserId]);

  function RefreshState() {
    console.log('Inside RefreshState');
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
          setDataSource(
            _.get(resp.data, 'ip_whitelist', []).map((value, index) => {
              return {
                key: index,
                ip_addr_network: value,
              };
            }),
          );
          setCount(_.get(resp.data, 'ip_whitelist', []).length);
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

  const handleDelete = (ip_addr_network) => {
    console.log('!!!!!!! handleDelete ip_addr_network: ', ip_addr_network);
    zbrtUserRemoveIPNet({
      method: 'DELETE',
      account_id: child_account.data?.id,
      user_id: selectedUserId,
      ip_addr_network,
    }).then(() => {
      RefreshState();
    });
  };

  const handleAdd = () => {
    const newData = {
      key: count,
      ip_addr_network: `Please add IP address/network ${count}`,
    };
    setDataSource([...dataSource, newData]);
    setCount(count + 1);
  };

  //  const handleAdd = (ip_addr_network) => {
  //	  console.log("!!!!!!! handleAdd ip_addr_network: ", ip_addr_network);
  //      zbrtUserAddIPNet({
  //        method: 'PUT',
  //        account_id: child_account.data?.id,
  //        user_id: selectedUserId,
  //        ip_addr_network,
  //      }).then(() => {
  //        RefreshState();
  //      });
  //  };

  const handleSave = (row) => {
    console.log('handleSave row: ', row);
    const newData = [...dataSource];
    const index = newData.findIndex((item) => row.key === item.key);
    const item = newData[index];
    newData.splice(index, 1, {
      ...item,
      ...row,
    });
    setDataSource(newData);
    zbrtUserAddIPNet({
      method: 'PUT',
      account_id: child_account.data?.id,
      user_id: selectedUserId,
      ip_addr_network: row?.ip_addr_network,
      data: {},
    }).then(() => {
      RefreshState();
    });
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
      render: (_, record) => record.ip_addr_network,
    },
    {
      title: 'operation',
      dataIndex: 'operation',
      render: (_, record) =>
        dataSource.length >= 1 ? (
          <Popconfirm
            title="Sure to delete?"
            onConfirm={() => handleDelete(record.ip_addr_network)}
          >
            <DeleteOutlined
              style={{
                marginLeft: '1em',
                display: 'inline-flex',
                cursor: 'pointer',
                color: settings.primaryColor,
              }}
            />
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
      <PlusCircleOutlined
        style={{
          marginLeft: '1em',
          marginBottom: '1em',
          display: 'inline-flex',
          cursor: 'pointer',
          color: settings.primaryColor,
        }}
        onClick={handleAdd}
      />
      <Table
        components={components}
        rowClassName={() => 'editable-row'}
        bordered
        dataSource={dataSource}
        columns={columns}
        pagination={false}
      />
    </div>
  );
};

export default connect(({ settings, kz_account, brt_account, child_account }) => ({
  settings,
  kz_account,
  brt_account,
  child_account,
}))(ResellerUserIdRoles);
