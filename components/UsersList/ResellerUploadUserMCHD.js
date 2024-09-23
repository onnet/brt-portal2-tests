import { UploadOutlined } from '@ant-design/icons';
import { Button, Form, Tabs, Upload, message } from 'antd';
import { connect } from 'dva';
import { useEffect, useState } from 'react';
import { useIntl } from 'umi';
import AccountPowerOfAttorneysTable from '../../brt/accounts/AccountPowerOfAttorneysTable';
import {
  zbrtUserUploadCPoAFileScan,
  zbrtUserUploadCPoAFileSigned,
  zbrtUserUploadMCHD64,
} from '../../services/zbrt';

const ResellerUploadUserMCHD = (props) => {
  const [, forceUpdate] = useState();
  const [uplFile, setUplFile] = useState(false);
  const [base64, setBase64] = useState();
  const [uplSigFile, setUplSigFile] = useState(false);
  const [sigBase64, setSigBase64] = useState();

  const {
    dispatch,
    owner_id,
    account,
    full_users,
    selectedUser,
    onBRTChildUserDetailsDrawerClose,
    isBRTChildUserDetailsDrawerVisible,
  } = props;
  const [formMCHD] = Form.useForm();
  const [formSigned] = Form.useForm();
  const [formScan] = Form.useForm();

  useEffect(() => {
    forceUpdate({});
  }, []);

  const { formatMessage } = useIntl();

  const onFinish = (values) => {
    console.log('values: ', values);

    let DataBag = {
      power_of_attorney_file_name: uplFile?.name,
      power_of_attorney_file_type: uplFile?.type,
      power_of_attorney_file_base64: base64,
      power_of_attorney_sig_file_name: uplSigFile?.name,
      power_of_attorney_sig_file_type: uplSigFile?.type,
      power_of_attorney_sig_file_base64: sigBase64,
      id: 'zuser-' + owner_id,
    };

    console.log('DataBag: ', DataBag);

    zbrtUserUploadMCHD64({
      method: 'PUT',
      account_id: account.data.id,
      owner_id,
      data: DataBag,
    }).then(() => {
      dispatch({
        type: 'child_full_users/refresh',
        payload: { account_id: account.data.id, owner_id },
      });
      message.info(
        `Power of attorney for ${full_users[owner_id].data.username} successfully sent.`,
      );
    });
    setUplFile(false);
    setUplSigFile(false);
    formMCHD.resetFields();
  };

  const onFinishSigned = (values) => {
    console.log('values: ', values);

    let DataBag = {
      power_of_attorney_file_name: uplFile?.name,
      power_of_attorney_file_type: uplFile?.type,
      power_of_attorney_file_base64: base64,
      power_of_attorney_sig_file_name: uplSigFile?.name,
      power_of_attorney_sig_file_type: uplSigFile?.type,
      power_of_attorney_sig_file_base64: sigBase64,
      id: 'zuser-' + owner_id,
    };

    console.log('DataBag: ', DataBag);

    zbrtUserUploadCPoAFileSigned({
      method: 'PUT',
      account_id: account.data.id,
      owner_id,
      data: DataBag,
    }).then(() => {
      dispatch({
        type: 'child_full_users/refresh',
        payload: { account_id: account.data.id, owner_id },
      });
      message.info(
        `Power of attorney for ${full_users[owner_id].data.username} successfully sent.`,
      );
    });
    setUplFile(false);
    setUplSigFile(false);
    formSigned.resetFields();
  };

  const onFinishScan = (values) => {
    console.log('values: ', values);

    let DataBag = {
      power_of_attorney_file_name: uplFile?.name,
      power_of_attorney_file_type: uplFile?.type,
      power_of_attorney_file_base64: base64,
      id: 'zuser-' + owner_id,
    };

    console.log('DataBag: ', DataBag);

    zbrtUserUploadCPoAFileScan({
      method: 'PUT',
      account_id: account.data.id,
      owner_id,
      data: DataBag,
    }).then(() => {
      dispatch({
        type: 'child_full_users/refresh',
        payload: { account_id: account.data.id, owner_id },
      });
      message.info(
        `Power of attorney for ${full_users[owner_id].data.username} successfully sent.`,
      );
    });
    setUplFile(false);
    formScan.resetFields();
  };

  const inputStyle = { maxWidth: '11em' };

  const upload_props = {
    listType: 'picture',
    maxCount: '1',
  };

  const item1 = {
    key: 'power_of_attorney_mchd',
    label: formatMessage({
      id: 'core.Upload_mchd',
      defaultMessage: 'Upload MCHD',
    }),
    children: (
      <Form form={formMCHD} name="power_of_attorney_mchd" layout1="inline" onFinish={onFinish}>
        <Form.Item
          name="power_of_attorney_file"
          rules={[
            {
              required: true,
              message: formatMessage({
                id: 'ext.power_of_attorney_file',
                defaultMessage: 'Please enter power of attorney file',
              }),
            },
          ]}
        >
          <Upload
            id="power_of_attorney_mchd_file_id"
            className={'power_of_attorney_file_class'}
            beforeUpload={(file) => {
              setUplFile(file);
              const reader = new FileReader();
              reader.onload = (e) => {
                setBase64(e.target.result.split(',')[1]);
              };
              reader.readAsDataURL(file);
              if (file.type === 'text/xml') {
                console.log('ItIS XML');
                //              parser = new DOMParser();
                //xmlDoc = parser.parseFromString(text,"text/xml");
              }
              return false;
            }}
            onRemove={(file) => {
              setUplFile(false);
              return false;
            }}
            fileList={uplFile ? [uplFile] : []}
            {...upload_props}
          >
            <Button icon={<UploadOutlined />}>
              {formatMessage({
                id: 'ext.Upload_power_of_attorney_mchd_file',
                defaultMessage: 'Upload MCHD file',
              })}
            </Button>
          </Upload>
        </Form.Item>
        <Form.Item
          name="power_of_attorney_mchd_sig_file"
          rules={[
            {
              required: true,
              message: formatMessage({
                id: 'ext.power_of_attorney_sig_file',
                defaultMessage: 'Please enter power of attorney signature file',
              }),
            },
          ]}
        >
          <Upload
            id="power_of_attorney_mchd_sig_file_id"
            className={'power_of_attorney_sig_file_class'}
            beforeUpload={(sig_file) => {
              setUplSigFile(sig_file);
              const sig_reader = new FileReader();
              sig_reader.onload = (e) => {
                setSigBase64(e.target.result.split(',')[1]);
              };
              sig_reader.readAsDataURL(sig_file);
              return false;
            }}
            onRemove={(file) => {
              setUplSigFile(false);
              return false;
            }}
            fileList={uplSigFile ? [uplSigFile] : []}
            {...upload_props}
          >
            <Button icon={<UploadOutlined />}>
              {formatMessage({
                id: 'ext.Upload_power_of_attorney_mchd_sig_file',
                defaultMessage: 'Upload MCHD Sign file',
              })}
            </Button>
          </Upload>
        </Form.Item>
        <Form.Item shouldUpdate>
          {() => (
            <Button
              type="primary"
              htmlType="submit"
              disabled={
                !formMCHD.isFieldsTouched(true) ||
                !uplSigFile ||
                !uplFile ||
                formMCHD.getFieldsError().filter(({ errors }) => errors.length).length
              }
            >
              {formatMessage({ id: 'core.Upload', defaultMessage: 'Upload' })}
            </Button>
          )}
        </Form.Item>
      </Form>
    ),
  };

  const item2 = {
    key: 'upload_sign_dov',
    label: formatMessage({
      id: 'core.Upload_sign_dov',
      defaultMessage: 'Upload Power of attorney with signature',
    }),
    children: (
      <Form form={formSigned} name="upload_sign_dov" layout1="inline" onFinish={onFinishSigned}>
        <Form.Item
          name="power_of_attorney_file"
          rules={[
            {
              required: true,
              message: formatMessage({
                id: 'ext.power_of_attorney_file',
                defaultMessage: 'Please enter power of attorney file',
              }),
            },
          ]}
        >
          <Upload
            id="power_of_attorney_sign_file_id"
            className={'power_of_attorney_file_class'}
            beforeUpload={(file) => {
              setUplFile(file);
              const reader = new FileReader();
              reader.onload = (e) => {
                setBase64(e.target.result.split(',')[1]);
              };
              reader.readAsDataURL(file);
              if (file.type === 'text/xml') {
                console.log('ItIS XML');
                //              parser = new DOMParser();
                //xmlDoc = parser.parseFromString(text,"text/xml");
              }
              return false;
            }}
            onRemove={(file) => {
              setUplFile(false);
              return false;
            }}
            fileList={uplFile ? [uplFile] : []}
            {...upload_props}
          >
            <Button icon={<UploadOutlined />}>
              {formatMessage({
                id: 'ext.Upload_power_of_attorney_sign_file',
                defaultMessage: 'Upload signed file',
              })}
            </Button>
          </Upload>
        </Form.Item>
        <Form.Item
          name="power_of_attorney_sign_sig_file"
          rules={[
            {
              required: true,
              message: formatMessage({
                id: 'ext.power_of_attorney_sig_file',
                defaultMessage: 'Please enter power of attorney signature file',
              }),
            },
          ]}
        >
          <Upload
            id="power_of_attorney_sign_sig_file_id"
            className={'power_of_attorney_sig_file_class'}
            beforeUpload={(sig_file) => {
              setUplSigFile(sig_file);
              const sig_reader = new FileReader();
              sig_reader.onload = (e) => {
                setSigBase64(e.target.result.split(',')[1]);
              };
              sig_reader.readAsDataURL(sig_file);
              return false;
            }}
            onRemove={(file) => {
              setUplSigFile(false);
              return false;
            }}
            fileList={uplSigFile ? [uplSigFile] : []}
            {...upload_props}
          >
            <Button icon={<UploadOutlined />}>
              {formatMessage({
                id: 'ext.Upload_power_of_attorney_sign_sig_file',
                defaultMessage: 'Upload Signed file Sign',
              })}
            </Button>
          </Upload>
        </Form.Item>
        <Form.Item shouldUpdate>
          {() => (
            <Button
              type="primary"
              htmlType="submit"
              disabled={
                !formSigned.isFieldsTouched(true) ||
                !uplSigFile ||
                !uplFile ||
                formSigned.getFieldsError().filter(({ errors }) => errors.length).length
              }
            >
              {formatMessage({ id: 'core.Upload', defaultMessage: 'Upload' })}
            </Button>
          )}
        </Form.Item>
      </Form>
    ),
  };

  const item3 = {
    key: 'upload_scan_dov',
    label: formatMessage({
      id: 'core.Upload_scan_dov',
      defaultMessage: 'Upload Scanned power of attorney',
    }),
    children: (
      <Form form={formScan} name="upload_scan_dov" layout1="inline" onFinish={onFinishScan}>
        <Form.Item
          name="power_of_attorney_file"
          rules={[
            {
              required: true,
              message: formatMessage({
                id: 'ext.power_of_attorney_file',
                defaultMessage: 'Please enter power of attorney file',
              }),
            },
          ]}
        >
          <Upload
            id="power_of_attorney_scan_file_id"
            className={'power_of_attorney_file_class'}
            beforeUpload={(file) => {
              setUplFile(file);
              const reader = new FileReader();
              reader.onload = (e) => {
                setBase64(e.target.result.split(',')[1]);
              };
              reader.readAsDataURL(file);
              if (file.type === 'text/xml') {
                console.log('ItIS XML');
                //              parser = new DOMParser();
                //xmlDoc = parser.parseFromString(text,"text/xml");
              }
              return false;
            }}
            onRemove={(file) => {
              setUplFile(false);
              return false;
            }}
            fileList={uplFile ? [uplFile] : []}
            {...upload_props}
          >
            <Button icon={<UploadOutlined />}>
              {formatMessage({
                id: 'ext.Upload_power_of_attorney_scan_file',
                defaultMessage: 'Upload scaned file',
              })}
            </Button>
          </Upload>
        </Form.Item>
        <Form.Item shouldUpdate>
          {() => (
            <Button
              type="primary"
              htmlType="submit"
              disabled={
                !formScan.isFieldsTouched(true) ||
                !uplFile ||
                formScan.getFieldsError().filter(({ errors }) => errors.length).length
              }
            >
              {formatMessage({ id: 'core.Upload', defaultMessage: 'Upload' })}
            </Button>
          )}
        </Form.Item>
      </Form>
    ),
  };

  const item4 = {
    key: '4',
    label: formatMessage({
      id: 'core.Requests',
      defaultMessage: 'Requests',
    }),
    children: (
      <AccountPowerOfAttorneysTable
        key="AccountPowerOfAttorneysTable"
        isCreateDrawerVisible={isBRTChildUserDetailsDrawerVisible}
        isFilter={() => (user) => {
          return user.req_data.id === selectedUser.id && user.type.includes('power_of_attorney');
        }}
      />
    ),
  };

  const items = [item1, item2, item3, item4];
  return <Tabs type="card" items={items} />;
};

export default connect(({ child_account, child_full_users }) => ({
  account: child_account,
  full_users: child_full_users,
}))(ResellerUploadUserMCHD);
