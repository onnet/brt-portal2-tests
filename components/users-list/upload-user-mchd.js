import { UploadOutlined } from '@ant-design/icons';
import { Button, Form, message, Tabs, Upload } from 'antd';
import { connect } from 'dva';
import { useEffect, useState } from 'react';
import { useIntl } from 'umi';
import { zbrtUserUploadMCHD64 } from '../../services/zbrt';
import AccountPowerOfAttorneysTable from './AccountPowerOfAttorneysTable';

const UploadUserMCHD = (props) => {
  const [, forceUpdate] = useState();
  const [uplFile, setUplFile] = useState(false);
  const [base64, setBase64] = useState();
  const [uplSigFile, setUplSigFile] = useState(false);
  const [sigBase64, setSigBase64] = useState();

  const { dispatch, owner_id, account, full_users } = props;
  const [form] = Form.useForm();

  // To disable submit button at the beginning.
  useEffect(() => {
    forceUpdate({});
  }, []);

  const { formatMessage } = useIntl();

  const onFinish = (values) => {
    console.log('values: ', values);

    const DataBag = {
      power_of_attorney_file_name: uplFile?.name,
      power_of_attorney_file_type: uplFile?.type,
      power_of_attorney_file_base64: base64,
      power_of_attorney_sig_file_name: uplSigFile?.name,
      power_of_attorney_sig_file_type: uplSigFile?.type,
      power_of_attorney_sig_file_base64: sigBase64,
    };

    console.log('DataBag: ', DataBag);

    zbrtUserUploadMCHD64({
      method: 'PUT',
      account_id: account.data.id,
      owner_id,
      data: DataBag,
    }).then(() => {
      dispatch({
        type: 'kz_full_users/refresh',
        payload: { account_id: account.data.id, owner_id },
      });
      message.info(
        `Power of attorney for ${full_users[owner_id].data.username} successfully sent.`,
      );
    });
    form.resetFields();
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
      <Form form={form} name="horizontal_login" layout1="inline" onFinish={onFinish}>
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
            id="power_of_attorney_file_id"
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
            <Button icon={<UploadOutlined />}>Загрузить доверенность</Button>
          </Upload>
        </Form.Item>

        <Form.Item
          name="power_of_attorney_sig_file"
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
            id="power_of_attorney_sig_file_id"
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
            <Button icon={<UploadOutlined />}>Загрузить подпись</Button>
          </Upload>
        </Form.Item>

        <Form.Item shouldUpdate>
          {() => (
            <Button
              type="primary"
              htmlType="submit"
              disabled={
                !form.isFieldsTouched(true) ||
                !uplSigFile ||
                !uplFile ||
                form.getFieldsError().filter(({ errors }) => errors.length).length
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
        //  isCreateDrawerVisible={isBRTChildUserDetailsDrawerVisible}
        isFilter={() => (user) => {
          if (user.type && user.req_data)
            return (
              user.req_data.user_id === 'zuser-' + owner_id &&
              user.type.includes('power_of_attorney_mchd')
            );
          else return false;
        }}
        owner_id={owner_id}
        load_type={'power_of_attorney'}
        selectedUserId={'zuser-' + owner_id}
      />
    ),
  };

  const items = [item1, item4];
  return (
    <Tabs
      type="card"
      items={items}
      onChange={() => {
        setUplFile(false);
        setBase64();
        setUplSigFile(false);
        setSigBase64();
      }}
    />
  );
};

export default connect(({ kz_account, kz_full_users }) => ({
  account: kz_account,
  full_users: kz_full_users,
}))(UploadUserMCHD);
