import { UploadOutlined } from '@ant-design/icons';
import { Button, Form, message, Upload } from 'antd';
import { connect } from 'dva';
import { useEffect, useState } from 'react';
import { useIntl } from 'umi';
import { zbrtUserUploadMCHD } from '../../services/kazoo';

const UploadUserMCHD = (props) => {
  const [, forceUpdate] = useState();
  const [uplFile, setUplFile] = useState(false);
  const [uplSigFile, setUplSigFile] = useState(false);

  const { dispatch, owner_id, account, full_users } = props;
  const [form] = Form.useForm();

  // To disable submit button at the beginning.
  useEffect(() => {
    forceUpdate({});
  }, []);

  const { formatMessage } = useIntl();

  const onFinish = (values) => {
    const formData = new FormData();
    if (uplFile) formData.append('power_of_attorney_file', uplFile);
    if (uplSigFile) formData.append('power_of_attorney_sig_file', uplSigFile);
    console.log('FORMDATA: ', formData);
    formData.append(
      'data',
      JSON.stringify({
        data: {
          power_of_attorney_filename: uplFile?.name,
          power_of_attorney_sig_filename: uplSigFile?.name,
          ...values,
        },
      }),
    );
    console.log('FORMDATA2: ', formData);

    zbrtUserUploadMCHD({
//      method: 'PUT',
//      content_type: 'multipart/formdata',
//      accept: 'application/json',
      account_id: account.data.id,
      owner_id,
      data: formData,
    }).then(() => {
      dispatch({
        type: 'kz_full_users/refresh',
        payload: { account_id: account.data.id, owner_id },
      });
      message.info(`Password for ${full_users[owner_id].data.username} successfully updated.`);
    });
    form.resetFields();
  };

  const inputStyle = { maxWidth: '11em' };

  const upload_props = {
    listType: 'picture',
    maxCount: '1',
  };

  return (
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
	  className={"power_of_attorney_file_class"}
          // style={{ width: '100%' }}
          beforeUpload={(file) => {
            setUplFile(file);
            console.log('file: ', file);
            console.log('file.type: ', file.type);
            if (file.type === 'text/xml') {
              console.log('ItIS XML');
              console.log('file.result: ', file.ReadAll());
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
          <Button
            icon={<UploadOutlined />}
            //      style={{
            //        marginBottom: 0,
            //        width: '100%',
            //        paddingBottom: '41px',
            //        paddingTop: '17px',
            //        fontSize: '18px',
            //        display: 'inline-block',
            //        textTransform: 'inherit',
            //        background: '#7c82a2',
            //        textAlign: 'left',
            //      }}
          >
            Загрузить доверенность
          </Button>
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
      //    style={{ width: '100%' }}
	  className={"power_of_attorney_sig_file_class"}
          beforeUpload={(sig_file) => {
            setUplSigFile(sig_file);
            console.log('sig_file: ', sig_file);
            console.log('sig_file.type: ', sig_file.type);

            return false;
          }}
          onRemove={(file) => {
            setUplSigFile(false);
            return false;
          }}
          fileList={uplSigFile ? [uplSigFile] : []}
          {...upload_props}
        >
          <Button
            icon={<UploadOutlined />}
            //            style={{
            //              marginBottom: 0,
            //              width: '100%',
            //              paddingBottom: '41px',
            //              paddingTop: '17px',
            //              fontSize: '18px',
            //              display: 'inline-block',
            //              textTransform: 'inherit',
            //              background: '#7c82a2',
            //              textAlign: 'left',
            //            }}
          >
            Загрузить подпись
          </Button>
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
  );
};

export default connect(({ kz_account, kz_full_users }) => ({
  account: kz_account,
  full_users: kz_full_users,
}))(UploadUserMCHD);
