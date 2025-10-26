import { CheckCircleOutlined, CloseCircleOutlined, UploadOutlined } from '@ant-design/icons';
import { Button, Checkbox, Flex, Form, message, Radio, Spin, Upload } from 'antd';
import { useEffect, useState } from 'react';
import { connect, useIntl } from 'umi';
//import { zbrtCustomsWarehouseCrypto } from '../../services/zbrt';
//import FileSignatureCryptoPro from './cryptopro_sign';
import DownloadMsgAtt from './DownloadMsgAtt';

const PdfUploadBtn = ({
  uplPDFFile,
  setUplPDFFile,
  setBase64PDF,
  selectedApplication,
  kz_account,
  child_account,
  btnName,
}) => {
  const [browserPluginOn, setBrowserPluginOn] = useState(false);
  const [fileSelected, setFileSelected] = useState('none');
  const [spinShow, setSpinShow] = useState('none');

  const upload_props = {
    listType: 'picture',
    maxCount: '1',
  };

  const { formatMessage } = useIntl();

  return (
    <Flex wrap justify="space-between" align="center" gap="small">
      {!(selectedApplication && selectedApplication.id) ? (
        <Flex vertical>
          <Form.Item
            name="declaration_pdf"
            rules={[
              {
                required: true,
                message: formatMessage({
                  id: `core.customs_warehouse.declaration_pdf_${btnName}`,
                  defaultMessage: `Please enter PDF declaration ${btnName} file`,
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
                  id: `core.customs_warehouse.declaration_pdf_${btnName}`,
                  defaultMessage: `Upload PDF declaration ${btnName}`,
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
                          defaultMessage: 'You must confirm that the data provided is accurate.',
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
        <Flex vertical justify="flex-start" style={{ marginBottom: 20 }}>
          <DownloadMsgAtt
            account_id={child_account?.data?.id || kz_account?.data?.id}
            doc_id={selectedApplication.id}
            filename={selectedApplication.declaration_pdf_file_name}
            file="declaration_pdf_file_base64"
            content_type={selectedApplication.declaration_pdf_file_type}
            showFile={false}
            setBase64={setBase64PDF}
            checkDocument={false}
            //    filebase64={selectedApplication.declaration_pdf_file_base64}
          />
        </Flex>
      )}

    </Flex>
  );
};

export default connect(({ kz_account, child_account }) => ({
  kz_account,
  child_account,
}))(PdfUploadBtn);
