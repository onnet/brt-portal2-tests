import { UploadOutlined, CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';
import { Button, Form, Tabs, Upload, message, Spin, Flex, Radio } from 'antd';
import { connect } from 'dva';
import { useEffect, useState } from 'react';
import { useIntl } from 'umi';
import AccountPowerOfAttorneysTable from '../../brt/accounts/AccountPowerOfAttorneysTable';
import {
  zbrtUserUploadCPoAFileScan,
  zbrtUserUploadCPoAFileSigned,
  zbrtUserUploadMCHD64,
  zbrtCustomsWarehouseCrypto,
} from '../../services/zbrt';
import FileSignatureCryptoPro from '@/pages/brt-portal/brt/applications/cryptopro_sign';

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
  const [certCheckShow, setCertCheckShow] = useState('none');
  const [spinShow, setSpinShow] = useState('none');
  const [certCheckResult, setCertCheckResult] = useState(false);
  const [methodSelected, setMethodSelected] = useState('block');
  const [signSelected, setSignSelected] = useState(false);
  const [uploadSelected, setUploadSelected] = useState(false);
  const [fileSelected, setFileSelected] = useState('block');
  const [browserPluginOn, setBrowserPluginOn] = useState(false);
  const [signatoryType, setSignatoryType] = useState('file');

  useEffect(() => {
    forceUpdate({});
  }, []);

  const cryptoRequests = async () => {
    let DataBag = {
      declaration_xml_file_name: uplFile?.name,
      declaration_xml_file_type: uplFile?.type,
      declaration_xml_file_base64: base64,
      declaration_xml_sig_file_name: uplSigFile?.name,
      declaration_xml_sig_file_type: uplSigFile?.type,
      declaration_xml_sig_file_base64: sigBase64,
    };
    setSpinShow("block");
    zbrtCustomsWarehouseCrypto({
      method: 'POST',
      account_id: account?.data?.id,
//      owner_id: kz_account?.data?.id,
      data: DataBag,
    }).then((response) => {
      console.log(response);
      if(response?.data) {
        setCertCheckResult(response.data.Results[0].VerificationResults[0].Result);
        setCertCheckShow('block');
        setSpinShow("none");
      } else {
        message.error(`Somethink went wrong!`);
        setCertCheckResult(false);
        setSpinShow("none");
      }
      //  message.info(`Sing with declaration XML I70 successfully check.`);
    }).catch((e) => {
      console.log(e);
      setCertCheckResult(false);
      message.error(`Somethink went wrong!`);
    });
  };

  useEffect(() => {
    console.log('UseEffect1', uplFile, uplSigFile, base64, sigBase64);
    if (
      uplFile !== false &&
      uplSigFile !== false &&
      base64 !== undefined &&
      sigBase64 !== undefined
    ) {
      console.log('UseEffect2');
      cryptoRequests();
    } else {
      console.log('UseEffect3');
      setCertCheckShow('none');
      setCertCheckResult(false);
    }
  }, [uplFile, uplSigFile, base64, sigBase64]);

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
        <Flex wrap justify="space-between" align="center" gap="small">
          <Flex vertical>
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
                setCertCheckResult(false);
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
                setCertCheckShow('none');
                setCertCheckResult(false);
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
          <div style={{ display: fileSelected }}>
            <Flex wrap gap="middle" justify="space-left" align="flex-start">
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
                    setCertCheckResult(false);
                    const sig_reader = new FileReader();
                    sig_reader.onload = (e) => {
                      setSigBase64(e.target.result.split(',')[1]);
                    };
                    sig_reader.readAsDataURL(sig_file);
                    return false;
                  }}
                  onRemove={(file) => {
                    setUplSigFile(false);
                    setCertCheckShow('none');
                    setCertCheckResult(false);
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
              </Flex>
            </div>
          </Flex>
          {certCheckResult === true ? (
            <CheckCircleOutlined
              style={{ fontSize: 48, color: 'green', display: certCheckShow }}
            />
            ) : (
              certCheckShow === "none" ?
                <Spin style={{display: spinShow }}/>
                :
                <CloseCircleOutlined
                  style={{ fontSize: 48, color: 'red', display: certCheckShow }}
                />
            )}
        </Flex>
        <Form.Item shouldUpdate>
          {() => (
            <Button
              type="primary"
              htmlType="submit"
              disabled={
                !certCheckResult ||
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

  const onChangeSignType = (e) => {
    console.log('radio checked', e.target.value);
    setSignatoryType(e.target.value);
    signReset();
    setUplSigFile(false);
    setSigBase64();
    setUplFile(false);
    setBase64();
  };

  const signReset = () => {
    setCertCheckShow('none');
    setCertCheckResult(false);
    setMethodSelected("block");
    setSignSelected(false);
    setUploadSelected(false);
  };

  const item2 = {
    key: 'upload_sign_dov',
    label: formatMessage({
      id: 'core.Upload_sign_dov',
      defaultMessage: 'Upload Power of attorney with signature',
    }),
    children: (
      <Form
        form={formSigned}
        name="upload_sign_dov"
        layout1="inline"
        onFinish={onFinishSigned}
        initialValues={{
          "radio": "file"
        }}
      >
        <Form.Item
          name="radio"
        >
          <Radio.Group onChange={onChangeSignType} value={signatoryType}>
            <Radio value='file'>{
              formatMessage({
                id: 'core.Upload_sign_dov_file',
                defaultMessage: 'Upload signature file',
              })}
            </Radio>
            <Radio value='sign'>{
              formatMessage({
                id: 'core.Upload_sign_dov_sign',
                defaultMessage: 'Sign with CryptoPro',
              })}
            </Radio>
          </Radio.Group>
        </Form.Item>
        <Flex wrap justify="space-between" align="center" gap="small">
          <Flex vertical>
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
                  setCertCheckResult(false);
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
                  setCertCheckShow('none');
                  setCertCheckResult(false);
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
            <div style={{ display: fileSelected }}>
              <Flex wrap gap="middle" justify="space-left" align="flex-start">
                <Form.Item
                  name="power_of_attorney_sig_file"
                  hidden={signatoryType === 'sign'
                  }
                >
                  <Upload
                    id="power_of_attorney_sig_file_id"
                    style={{ width: '100%' }}
                    beforeUpload={(sig_file) => {
                      setUplSigFile(sig_file);
                      setCertCheckResult(false);
                      const sig_reader = new FileReader();
                      sig_reader.onload = (e) => {
                        setSigBase64(e.target.result.split(',')[1]);
                      };
                      sig_reader.readAsDataURL(sig_file);
                      return false;
                    }}
                    onRemove={(file) => {
                      setUplSigFile(false);
                      setCertCheckShow('none');
                      setCertCheckResult(false);
                      return false;
                    }}
                    fileList={uplSigFile ? [uplSigFile] : []}
                    {...upload_props}
                  >
                    <Button
                      //  hidden={!!uplFile}
                      icon={<UploadOutlined />}
                      style={{}}
                      >
                      {formatMessage({
                        id: 'ext.Upload_power_of_attorney_sign_sig_file',
                        defaultMessage: 'Upload Signed file Sign',
                      })}
                    </Button>
                  </Upload>
                </Form.Item>
                <Form.Item
                  name="sing_button"
                  hidden={signatoryType === "file" }
                  onClick={() => {
                            setMethodSelected('none');
                            if (browserPluginOn) {
                              setSignSelected(true);
                              setUploadSelected(false);
                            }
                          }}
                          >
                  <FileSignatureCryptoPro
                    base64={base64}
                    sigBase64={sigBase64}
                    setBase64={setBase64}
                    setSigBase64={setSigBase64}
                    uplFile={uplFile}
                    setUplFile={setUplFile}
                    showUploadButton={false}
                    fileType={['application/pdf', 'text/xml', 'application/rtf', 'any']}
                    browserPluginOn={browserPluginOn}
                    setBrowserPluginOn={setBrowserPluginOn}
                    signReset={signReset}
                    style={{}}
                    />
                </Form.Item>
              </Flex>
            </div>
          </Flex>
          {certCheckResult === true ? (
            <CheckCircleOutlined
            style={{ fontSize: 48, color: 'green', display: certCheckShow }}
            />
          ) : (
            certCheckShow === "none" ?
            <Spin style={{display: spinShow }}/>
            :
            <CloseCircleOutlined
            style={{ fontSize: 48, color: 'red', display: certCheckShow }}
            />
          )}
        </Flex>
        <Form.Item shouldUpdate>
          {() => {
            console.log(certCheckResult);
            console.log(signatoryType);
            console.log((certCheckResult && signatoryType === 'file'));
            console.log(formSigned.isFieldsTouched(true));
            console.log(uplSigFile);
            console.log(uplFile);
            console.log(formSigned.getFieldsError().filter(({ errors }) => errors.length).length);
            return (
            <Button
              type="primary"
              htmlType="submit"
              disabled={
                !((certCheckResult && signatoryType === 'file') || (!certCheckResult && signatoryType === 'sign')) ||
              //  !formSigned.isFieldsTouched(true) ||
                !((uplSigFile && signatoryType === 'file') || (!uplSigFile && signatoryType === 'sign')) ||
                !uplFile ||
                formSigned.getFieldsError().filter(({ errors }) => errors.length).length > 0
              }
            >
              {formatMessage({ id: 'core.Upload', defaultMessage: 'Upload' })}
            </Button>
          )}}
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
    ) 
};

export default connect(({ child_account, child_full_users }) => ({
  account: child_account,
  full_users: child_full_users,
}))(ResellerUploadUserMCHD);
