import { SaveOutlined, UploadOutlined } from '@ant-design/icons';
import { Button, message, Select, Space, Upload } from 'antd';
import { useEffect, useState } from 'react';
import { useIntl } from 'umi';

import ccpa from 'crypto-pro-cadesplugin';

const FileSignatureCryptoPro = (props) => {
  const {
    uplFile,
    setUplFile,
    base64,
    sigBase64,
    setBase64,
    setSigBase64,
    showUploadButton,
    fileType,
    browserPluginOn,
    setBrowserPluginOn,
    signReset,
    style,
  } = props;
  const [listSert, setListSert] = useState([{ value: 'подпись', label: 'подпись' }]);
  const [thumbprint, setThumbprint] = useState();
  const [certselect, setCertSelect] = useState(false);
  const [certMake, setCertMake] = useState('none');
  const [saveShow, setSaveShow] = useState('none');
  const [showSignButton, setShowSignButton] = useState(true);
  const { formatMessage } = useIntl();

  console.log('base64: ', base64);
  console.log('sigBase64: ', sigBase64);
  const upload_props = {
    listType: 'picture',
    maxCount: '1',
  };

  useEffect(() => {
    if (base64 === undefined) {
      setCertSelect(false);
      setCertMake('none');
      setSaveShow('none');
      setThumbprint();
      setListSert([{ value: 'подпись', label: 'подпись' }]);
      setShowSignButton(true);
    }
  }, [base64]);
  
  const aboutPlugin = async () => {
    try {
      const certsApi = await ccpa();
      const certsList = await certsApi.about();
      setBrowserPluginOn(true);
    } catch (e) {
      console.log(e);
      setBrowserPluginOn(false);
    }
  };

  useEffect(() => {
    console.log(sigBase64);
    if (!sigBase64) {
      setSaveShow('none');
    }
  }, [sigBase64]);

  aboutPlugin();

  useEffect(() => {
    console.log(browserPluginOn);
  }, [browserPluginOn]);

  const setSertificate = async () => {
    try {
      setSaveShow('none');
      
      const certsApi = await ccpa();
      const certsList = await certsApi.getCertsList();

      const list = certsList.map(({ subjectInfo, thumbprint }, index) => ({
        value: thumbprint,
        label: subjectInfo,
        key: index,
      }));
      setListSert(list);
      setCertMake('block');
    } catch (e) {
      console.log(e);
      message.info(e);
    }
  };

  const Sign = async () => {
    try {
      const certsApi = await ccpa();
      console.log("Sign 1");
      //  const certsList = await certsApi.getCertsList();

      //  const list = certsList.map(({subjectInfo, thumbprint}, index) => ({
      //    value: thumbprint,
      //    label: subjectInfo,
      //    key: index
      //  }));
      //  setListSert(list);
      //  console.log(list);

      const sign = await certsApi.signBase64(thumbprint, base64);
      console.log(sign);
      setSigBase64(sign);
      setCertMake('none');
      setCertSelect(false);
      setSaveShow('block');
    } catch (e) {
      console.log(e);
      message.info("Error");
      signReset();
      setCertSelect(false)
      setCertMake('none')
      setSaveShow('none')
      setThumbprint()
      setListSert([{ value: 'подпись', label: 'подпись' }])
      setShowSignButton(true)
    }
  };

  const base64ToFile = (base64String, mimeType, fileName) => {
    // Remove data URL scheme if present
    const base64Data = base64String.replace(/^data:.+;base64,/, '');
    const byteCharacters = atob(base64Data); // Decode Base64 string
    const byteNumbers = new Array(byteCharacters.length);

    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }

    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: mimeType });
    const url = URL.createObjectURL(blob);

    // Create a link element to download the file
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();

    // Cleanup
    URL.revokeObjectURL(url);
  };

  return (
    <>
      {!browserPluginOn ? (
        <Button
          onClick={() => {
            console.log('link');
            window.open('https://www.cryptopro.ru/products/cades/plugin/get_2_0');
          }}
          style={style}
        >
          {formatMessage({
            id: 'core.cryptopro.CryptoProPlugIn',
            defaultMessage: 'Install CryptoPro Plugin',
          })}
        </Button>
      ) : (
        <Space direction="vertical">
          {showUploadButton ? (
            <Upload
              id="file"
              className={'file'}
              beforeUpload={(file) => {
                if (fileType.includes(file.type) || fileType.includes('any')) {
                  //    if (file.type !== 'text/xml') {
                  console.log('ItIS XML');
                  setUplFile(file);
                  const reader = new FileReader();
                  reader.onload = (e) => {
                    setBase64(e.target.result.split(',')[1]);
                    setCertSelect(true);
                    setSaveShow('none');
                  };
                  reader.readAsDataURL(file);
                  return false;
                  //              parser = new DOMParser();
                  //xmlDoc = parser.parseFromString(text,"text/xml");
                } else {
                  message.error(`${file.name} is not a permit type of file`);
                  return Upload.LIST_IGNORE;
                }
              }}
              onRemove={(file) => {
                setUplFile(false);
                setSaveShow('none');
                return false;
              }}
              fileList={uplFile ? [uplFile] : []}
              {...upload_props}
            >
              <Button icon={<UploadOutlined />}
                style={style}
              >
                {formatMessage({
                  id: 'core.cryptopro.File',
                  defaultMessage: 'Upload File',
                })}
              </Button>
            </Upload>
          ) : showSignButton ? (
            <Button
              onClick={() => {
                setShowSignButton(false);
                setCertSelect(true);
              }}
              style={style}
            >
              {formatMessage({
                id: 'core.cryptopro.SignFile',
                defaultMessage: 'Sign File',
              })}
            </Button>
          ) : null}
          {certselect ? (
            <Select
              name="thumbprint"
              onSelect={(e) => {
                console.log(e);
                setThumbprint(e);
                setSaveShow('none');
              }}
              onClick={setSertificate}
              options={listSert}
              style={{ minWidth: 200, maxWidth: 400, marginBottom: 20 }}
              placeholder={formatMessage({
                id: 'core.cryptopro.Placeholder',
                defaultMessage: 'Sign',
              })}
            />
          ) : (
            <></>
          )}
          {sigBase64 === undefined ?
            certMake === "block" ? (
              <Button onClick={Sign}
                style={style}
              >
                <UploadOutlined style={{ padding: '2px 5px' }} />
                {formatMessage({
                  id: 'core.cryptopro.Sign',
                  defaultMessage: 'Sign',
                })}
              </Button> )
              : <></>
            :
            saveShow === "block" ? (
              <Button
                onClick={() => {
                  base64ToFile(sigBase64, '', uplFile.name + '.sig');
                }}
                style={style}
              >
                <SaveOutlined style={{ padding: '2px 5px' }} />
                {formatMessage({
                  id: 'core.cryptopro.Save',
                  defaultMessage: 'Save',
                })}
              </Button>
              )
              : <></>
          }
        </Space>
      )}
    </>
  );
};

export default FileSignatureCryptoPro;
