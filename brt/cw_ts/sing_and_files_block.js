import FileSignatureCryptoPro from './cryptopro_sign';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import {
  Button,
  Checkbox,
  Flex,
  Form,
  message,
  Radio,
  Spin,
  Upload,
} from 'antd';
import {
  zbrtCustomsWarehouseCrypto,
} from '../../services/zbrt';
import { useEffect, useState } from 'react';
import { connect, useIntl } from 'umi';

const SingAndFilesBlock = ({
  setIsSigned,
  certCheckResult,
  setCertCheckResult,
  uplFile,
  setUplFile,
  uplSigFile,
  setUplSigFile,
  uplPDFFile,
  setUplPDFFile,
  base64,
  setBase64,
  setBase64PDF,
  sigBase64,
  setSigBase64,
  selectedApplication,
  kz_account,
  child_account,
}) => {
  const [browserPluginOn, setBrowserPluginOn] = useState(false);
  const [fileSelected, setFileSelected] = useState('none');
  const [spinShow, setSpinShow] = useState('none');
  const [certCheckShow, setCertCheckShow] = useState('none');
  const [signTypeChoose, setSignTypeChoose] = useState();

  useEffect(() => {
      if (
        uplFile !== false &&
        uplSigFile !== false &&
        base64 !== undefined &&
        sigBase64 !== undefined
      ) {
        console.log("cryptoRequests");
        cryptoRequests();
      } else {
        console.log("Not cryptoRequests");
        setCertCheckShow('none');
        setCertCheckResult(false);
      }
    }, [uplFile, uplSigFile, base64, sigBase64]);

  useEffect(() => {
      if (
        selectedApplication &&
        selectedApplication.cert_check_result
      ) {
        console.log("useEffect selectedApplication");
        setCertCheckShow('block');
      }
    }, [selectedApplication]);

  const signReset = () => {
    if (!selectedApplication.id) {
      setCertCheckShow('none');
      setCertCheckResult(false);
      setSignTypeChoose();
    }
//    setCertCheckResult(record.cert_check_result);
//    setCertCheckShow('block');
  };

  const upload_props = {
    listType: 'picture',
    maxCount: '1',
  };

  const { formatMessage } = useIntl();

  const onRadioSignatoryTypeChange = (e) => {
    console.log(e);
    setSignTypeChoose(e.target.value);
  };

  const cryptoRequests = async () => {
    let DataBag = {
      declaration_xml_file_name: uplFile?.name,
      declaration_xml_file_type: uplFile?.type,
      declaration_xml_file_base64: base64,
      declaration_xml_sig_file_name: uplSigFile?.name,
      declaration_xml_sig_file_type: uplSigFile?.type,
      declaration_xml_sig_file_base64: sigBase64,
    };
    setSpinShow('block');
    zbrtCustomsWarehouseCrypto({
      method: 'POST',
      account_id: child_account?.data?.id || kz_account?.data?.id,
      owner_id: kz_account?.data?.id,
      data: DataBag,
    }).then((response) => {
      console.log(response);
      if (response?.data) {
        setCertCheckResult(response.data.Results[0].VerificationResults[0].Result);
        setCertCheckShow('block');
        setSpinShow('none');
      } else {
        message.error(`Somethink went wrong!`);
        setCertCheckResult(false);
        setSpinShow('none');
      }
      //  message.info(`Sing with declaration XML I70 successfully check.`);
    });
  };

  return (
    <Flex wrap justify="space-between" align="center" gap="small">
      {!(selectedApplication && selectedApplication.cert_check_result) ? (
                    <Flex vertical>
                      <Form.Item
                        name="declaration_xml"
                        rules={[
                          {
                            required: true,
                            message: formatMessage({
                              id: 'core.customs_warehouse.declaration_xml',
                              defaultMessage: 'Please enter XML declaration I70 file',
                            }),
                          },
                        ]}
                      >
                        <Upload
                          id="declaration_xml_id"
                          style={{ maxWidth: 400 }}
                          beforeUpload={(file) => {
                            if (file.type === 'text/xml') {
                              //    if (file.type !== 'text/xml') {
                              console.log('ItIS XML');
                              setUplFile(file);
                              const reader = new FileReader();
                              reader.onload = (e) => {
                                setFileSelected('block');
                                setBase64(e.target.result.split(',')[1]);
                              };
                              reader.readAsDataURL(file);
                              return false;
                              //              parser = new DOMParser();
                              //xmlDoc = parser.parseFromString(text,"text/xml");
                            } else {
                              message.error(`${file.name} is not a XML file`);
                              return Upload.LIST_IGNORE;
                            }
                          }}
                          onRemove={(file) => {
                            setUplFile(false);
                            setBase64();
                            setSigBase64();
                            setCertCheckShow('none');
                            setCertCheckResult(false);
                            setFileSelected('none');
                            return false;
                          }}
                          fileList={uplFile ? [uplFile] : []}
                          {...upload_props}
                        >
                          <Button icon={<UploadOutlined />}>
                            {formatMessage({
                              id: 'core.customs_warehouse.declaration_xml',
                              defaultMessage: 'Upload XML declaration I70',
                            })}
                          </Button>
                        </Upload>
                      </Form.Item>
                      <div style={{ display: fileSelected }}>
                        <Form.Item name={'sign_type_choose'}>
                          <Radio.Group onChange={onRadioSignatoryTypeChange}>
                            <Radio value={'power_of_attorney_with_sign'}>
                              {formatMessage({
                                id: 'ext.power_of_attorney_with_sign',
                                defaultMessage: 'Electronically signed power of attorney',
                              })}
                            </Radio>
                            <Radio value={'power_of_attorney_signing'}>
                              {formatMessage({
                                id: 'ext.power_of_attorney_signing',
                                defaultMessage: 'Power of attorney (sign in browser)',
                              })}
                            </Radio>
                          </Radio.Group>
                        </Form.Item>
                        <Flex wrap gap="middle" justify="space-left" align="flex-start">
                          {signTypeChoose === 'power_of_attorney_with_sign' ? (
                            <Form.Item
                              name="declaration_sig_file"
                              rules={[
                                {
                                  required: true,
                                  message: formatMessage({
                                    id: 'core.customs_warehouse.declaration_sig',
                                    defaultMessage: 'Please enter signature file',
                                  }),
                                },
                              ]}
                            >
                              <Upload
                                id="declaration_sig_file_id"
                                className={'declaration_sig_file_class'}
                                beforeUpload={(sig_file) => {
                                  const type = sig_file.name.split('.');
                                  if (
                                    sig_file.type === 'text/sig' ||
                                    type[type.length - 1] === 'sig'
                                  ) {
                                    setUplSigFile(sig_file);
                                    const sig_reader = new FileReader();
                                    sig_reader.onload = (e) => {
                                      //    setMethodSelected('none');
                                      //    setSignSelected(false);
                                      //    setUploadSelected(true);
                                      setSigBase64(e.target.result.split(',')[1]);
                                    };
                                    sig_reader.readAsDataURL(sig_file);
                                    return false;
                                  } else {
                                    message.error(`${sig_file.name} is not a Signature file`);
                                    return Upload.LIST_IGNORE;
                                  }
                                }}
                                onRemove={(file) => {
                                  setUplSigFile(false);
                                  setSigBase64();
                                  setCertCheckShow('none');
                                  setCertCheckResult(false);
                                  //    setMethodSelected('block');
                                  //    setSignSelected(false);
                                  //    setUploadSelected(false);
                                  setFileSelected('block');
                                  return false;
                                }}
                                fileList={uplSigFile ? [uplSigFile] : []}
                                {...upload_props}
                              >
                                <Button icon={<UploadOutlined />}>
                                  {formatMessage({
                                    id: 'core.customs_warehouse.declaration_sig',
                                    defaultMessage: 'Upload signature file',
                                  })}
                                </Button>
                              </Upload>
                            </Form.Item>
                          ) : (
                            <></>
                          )}
                          {signTypeChoose === 'power_of_attorney_signing' ? (
                            <Form.Item
                              name="sing_button"
                              onClick={() => {
                                //    setMethodSelected('none');
                                if (browserPluginOn) {
                                  //      setSignSelected(true);
                                  //      setUploadSelected(false);
                                }
                              }}
                            >
                              <FileSignatureCryptoPro
                                base64={base64}
                                setBase64={setBase64}
                                sigBase64={sigBase64}
                                setSigBase64={setSigBase64}
                                uplFile={uplFile}
                                setUplFile={setUplFile}
                                showUploadButton={false}
                                fileType={['application/pdf', 'text/xml', 'application/rtf', 'any']}
                                browserPluginOn={browserPluginOn}
                                setBrowserPluginOn={setBrowserPluginOn}
                                signReset={signReset}
                                setIsSigned={setIsSigned}
                                style={{}}
                              />
                            </Form.Item>
                          ) : (
                            <></>
                          )}
                        </Flex>
                      </div>
                      <Form.Item
                        name="declaration_pdf"
                        rules={[
                          {
                            required: true,
                            message: formatMessage({
                              id: 'core.customs_warehouse.declaration_pdf',
                              defaultMessage: 'Please enter PDF declaration I70 file',
                            }),
                          },
                        ]}
                      >
                        <Upload
                          id="declaration_pdf_id"
                          style={{ maxWidth: 400 }}
                          beforeUpload={(file) => {
                            if (file.type === 'application/pdf') {
                              console.log('ItIS PDF');
                              setUplPDFFile(file);
                              const reader = new FileReader();
                              reader.onload = (e) => {
                                setBase64PDF(e.target.result.split(',')[1]);
                              };
                              reader.readAsDataURL(file);
                              return false;
                            } else {
                              console.log('ItIS not PDF', file.type);
                              message.error(`${file.name} is not a PDF file`);
                              return Upload.LIST_IGNORE;
                            }
                          }}
                          onRemove={(file) => {
                            setUplPDFFile(false);
                            setBase64PDF();
                            return false;
                          }}
                          fileList={uplPDFFile ? [uplPDFFile] : []}
                          {...upload_props}
                        >
                          <Button icon={<UploadOutlined />}>
                            {formatMessage({
                              id: 'core.customs_warehouse.declaration_pdf',
                              defaultMessage: 'Upload PDF declaration I70',
                            })}
                          </Button>
                        </Upload>
                      </Form.Item>
                      <Form.Item
                        name="data_confirm"
                        valuePropName="checked"
                        rules={[
                          {
                            validator: async (_, checked) => {
                              if (!checked) {
                                return Promise.reject(
                                  new Error(
                                    formatMessage({
                                      id: 'core.customs_warehouse.confirm_error',
                                      defaultMessage:
                                        'You must confirm that the data provided is accurate.',
                                    }),
                                  ),
                                );
                              }
                            },
                          },
                        ]}
                      >
                        <Checkbox>
                          {formatMessage({
                            id: 'core.customs_warehouse.data_confirm',
                            defaultMessage: 'I confirm the provided data',
                          })}
                        </Checkbox>
                      </Form.Item>
                    </Flex>
                  ) : (
                    <Flex vertical justify='flex-start'>
                      <Button
                        type='link'
                        style={{textAlign: 'left', display: 'block'}}
                      //  href={`data:${selectedApplication.declaration_xml_file_type};
                      //    base64,${selectedApplication.declaration_xml_file_base64}`}
                        onClick={() => {
                          var a = document.createElement("a"); //Create <a>
                          a.href = `data:${selectedApplication.declaration_xml_file_type};
                            base64,${selectedApplication.declaration_xml_file_base64}`; //Image Base64 Goes here
                          a.download = selectedApplication.declaration_xml_file_name; //File name Here
                          a.click();
                        }}
                      >
                        {selectedApplication.declaration_xml_file_name}
                      </Button>
                      <Button
                        type='link'
                        style={{textAlign: 'left', display: 'block'}}
                        onClick={() => {
                          var a = document.createElement("a"); //Create <a>
                          a.href = `data:${selectedApplication.declaration_pdf_file_type};
                            base64,${selectedApplication.declaration_pdf_file_base64}`; //Image Base64 Goes here
                          a.download = selectedApplication.declaration_pdf_file_name; //File name Here
                          a.click();
                        }}
                      >
                        {selectedApplication.declaration_pdf_file_name}
                      </Button>
                    </Flex>
                  )}

                  {certCheckResult === true || (selectedApplication && selectedApplication.cert_check_result === true) ? (
                    <CheckCircleOutlined
                      style={{ fontSize: 48, color: 'green', display: certCheckShow, marginBottom: 20 }}
                    />
                  ) : certCheckShow === 'none' ? (
                    <Spin style={{ display: spinShow }} />
                  ) : (
                    <CloseCircleOutlined
                      style={{ fontSize: 48, color: 'red', display: certCheckShow }}
                    />
                  )}
                </Flex>
    )
}

export default connect(
  ({ kz_account, child_account }) => ({
    kz_account, child_account,
  }),
)(SingAndFilesBlock);