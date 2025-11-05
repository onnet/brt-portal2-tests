import { UploadOutlined } from '@ant-design/icons';
import { Button, Col, Form, Input, Row, Upload } from 'antd';
import { connect, useIntl } from 'umi';

const CreateUserDrawer = (props) => {
  const { formRef, onFinish, uplFile, setUplFile, uplFileSig, setUplFileSig } = props;
  const { formatMessage } = useIntl();
  //  const [uplFile, setUplFile] = useState(false);
  //  const [uplFileSig, setUplFileSig] = useState(false);

  const onFinishFailed = (errorInfo) => {
    console.log('Failed:', errorInfo);
  };

  const inputStyle = { maxWidth: '100%' };

  const upload_props = {
    listType: 'picture',
    maxCount: '1',
    beforeUpload: (file) => {
      console.log('beforeUpload clicked file: ', file);
      console.log('beforeUpload clicked file.name: ', file.name);
      console.log('beforeUpload clicked file3');
      setUplFile(file);
      return false;
    },
    onRemove: (file) => {
      console.log('onRemove clicked file: ', file);
      console.log('onRemove clicked file.name: ', file.name);
      console.log('onRemove clicked file3');
      setUplFile(false);
      return false;
    },
    fileList: uplFile ? [uplFile] : [],
  };

  const upload_sig_props = {
    listType: 'picture',
    maxCount: '1',
    beforeUpload: (file) => {
      console.log('beforeUpload clicked file_sig: ', file);
      console.log('beforeUpload clicked file_sig.name: ', file.name);
      console.log('beforeUpload clicked file3_sig');
      setUplFileSig(file);
      return false;
    },
    onRemove: (file) => {
      console.log('onRemove clicked file_sig: ', file);
      console.log('onRemove clicked file_sig.name: ', file.name);
      console.log('onRemove clicked file3_sig');
      setUplFileSig(false);
      return false;
    },
    fileList: uplFileSig ? [uplFileSig] : [],
  };

  return (
    <Form
      layout="vertical"
      hideRequiredMark
      onFinish={onFinish}
      onFinishFailed={onFinishFailed}
      ref={formRef}
    >
      <Row gutter={24}>
        <Col span={12}>
          <Form.Item
            name="first_name"
            label={formatMessage({ id: 'core.First_name', defaultMessage: 'First name' })}
            rules={[
              {
                required: true,
                message: 'Please input your Name!',
              },
            ]}
            hasFeedback
          >
            <Input
              style={inputStyle}
              placeholder={formatMessage({ id: 'Name', defaultMessage: 'Name' })}
            />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="last_name"
            label={formatMessage({ id: 'core.Last_name', defaultMessage: 'Last name' })}
            rules={[
              {
                required: true,
                message: 'Please input your Surname!',
              },
            ]}
            hasFeedback
          >
            <Input
              style={inputStyle}
              placeholder={formatMessage({ id: 'Surname', defaultMessage: 'Surname' })}
            />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="email"
            label={formatMessage({ id: 'core.Email', defaultMessage: 'Email' })}
            rules={[
              {
                type: 'email',
                message: 'The input is not valid E-mail!',
              },
              {
                required: true,
                message: 'Please input your email!',
              },
            ]}
            hasFeedback
          >
            <Input
              style={inputStyle}
              placeholder={formatMessage({
                id: 'core.email_address',
                defaultMessage: 'Email address',
              })}
            />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="confirm_email"
            label={formatMessage({
              id: 'core.confirm_email_address',
              defaultMessage: 'Confirm email',
            })}
            dependencies={['email']}
            hasFeedback
            rules={[
              {
                type: 'email',
                message: 'The input is not valid E-mail!',
              },
              {
                required: true,
                message: 'Please confirm your E-mail!',
              },
              ({ getFieldValue }) => ({
                validator(rule, value) {
                  if (!value || getFieldValue('email') === value) {
                    return Promise.resolve();
                  }

                  return Promise.reject(new Error('No match!'));
                },
              }),
            ]}
          >
            <Input
              style={inputStyle}
              placeholder={formatMessage({
                id: 'core.confirm_email_address',
                defaultMessage: 'Confirm email',
              })}
            />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="password"
            label={formatMessage({ id: 'core.Password', defaultMessage: 'Password' })}
            rules={[
              {
                required: true,
                message: 'Please input your password!',
              },
            ]}
            hasFeedback
          >
            <Input.Password
              style={inputStyle}
              placeholder={formatMessage({ id: 'Password', defaultMessage: 'Password' })}
            />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="confirm"
            label={formatMessage({
              id: 'core.Confirm_password',
              defaultMessage: 'Confirm password',
            })}
            dependencies={['password']}
            hasFeedback
            rules={[
              {
                required: true,
                message: 'Please confirm your password!',
              },
              ({ getFieldValue }) => ({
                validator(rule, value) {
                  if (!value || getFieldValue('password') === value) {
                    return Promise.resolve();
                  }

                  return Promise.reject(new Error('No match!'));
                },
              }),
            ]}
          >
            <Input.Password
              style={inputStyle}
              placeholder={formatMessage({
                id: 'Confirm_password',
                defaultMessage: 'Confirm password',
              })}
            />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="power_file_form_item"
            label={formatMessage({
              id: 'core.Confirm_password',
              defaultMessage: 'Confirm password',
            })}
          >
            <Upload {...upload_props} id="power_of_attorney_file_id" style={{ width: '100%' }}>
              <Button
                //  hidden={!!uplFile}
                icon={<UploadOutlined />}
                style={{
                  marginBottom: 0,
                  width: '100%',
                  paddingBottom: '41px',
                  paddingTop: '17px',
                  fontSize: '18px',
                  display: 'inline-block',
                  textTransform: 'inherit',
                  background: '#7c82a2',
                  textAlign: 'left',
                }}
              >
                Загрузить доверенность
              </Button>
            </Upload>
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="power_file_sig_form_item"
            label={formatMessage({
              id: 'core.Confirm_password',
              defaultMessage: 'Confirm password',
            })}
          >
            <Upload
              {...upload_sig_props}
              id="power_of_attorney_sig_file_id"
              style={{ width: '100%' }}
            >
              <Button
                icon={<UploadOutlined />}
                style={{
                  marginBottom: 0,
                  width: '100%',
                  paddingBottom: '41px',
                  paddingTop: '17px',
                  fontSize: '18px',
                  display: 'inline-block',
                  textTransform: 'inherit',
                  background: '#7c82a2',
                  textAlign: 'left',
                }}
              >
                Загрузить подпись доверенности
              </Button>
            </Upload>
          </Form.Item>
        </Col>
      </Row>
    </Form>
  );
};

export default connect(({ kz_full_devices }) => ({
  full_devices: kz_full_devices,
}))(CreateUserDrawer);
