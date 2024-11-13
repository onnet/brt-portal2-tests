import {
  UploadOutlined,
  SaveOutlined,
} from '@ant-design/icons';
import {
  Button,
  message,
  Select,
  Upload,
  Space
} from 'antd';
import { useState, useEffect } from 'react';
import { useIntl } from 'umi';

import ccpa from "crypto-pro-cadesplugin";

const FileSignatureCryptoPro = (props) => {
  const { uplFile, setUplFile, base64, sigBase64, setBase64, setSigBase64 } = props;
  const [listSert, setListSert] = useState([{value: "подпись", label: "подпись"}]);
  const [thumbprint, setThumbprint] = useState();
  const [certselect, setCertSelect] = useState('none');
  const [certMake, setCertMake] = useState('none');
  const [saveShow, setSaveShow] = useState('none');
  const [browserPluginOn, setBrowserPluginOn] = useState(false);
  const { formatMessage } = useIntl();

  const upload_props = {
    listType: 'picture',
    maxCount: '1',
  };

  const aboutPlugin = async () => {
    try {
      const certsApi = await ccpa();
      const certsList = await certsApi.about();
      setBrowserPluginOn(true)
    } catch (e) {
      console.log(e);
      setBrowserPluginOn(false)
    }
  }

  useEffect(() => {
    console.log(sigBase64);
    if(!sigBase64) {
      setSaveShow('none');
    }
  },[sigBase64])

  aboutPlugin();

  useEffect(() => {
    console.log(browserPluginOn);
  }, [browserPluginOn]);
    
  const setSertificate = async () => {
    try {
      setSaveShow('none');
      const certsApi = await ccpa();
      const certsList = await certsApi.getCertsList();

      const list = certsList.map(({subjectInfo, thumbprint}, index) => ({
        value: thumbprint,
        label: subjectInfo,
        key: index
      }));
      setListSert(list);
      setCertMake("block");
    } catch (e) {
      console.log(e);
      message.info(e);
    }
  }

  const Sign = async () => {
    const certsApi = await ccpa();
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
    setCertSelect('none');
    setSaveShow('block');
  }
  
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
}

    return (
      <>
      { !browserPluginOn ?
        <Button
          style={{margin: 20, padding: 10 }}
          onClick={() => {
            console.log("link")
            window.open("https://www.cryptopro.ru/products/cades/plugin/get_2_0");
          }}
        >
          Установите CryptoPro Browser Plugin
        </Button>
      :
      <Space direction="vertical">
        <Upload
          id="file"
          className={'file'}
          beforeUpload={(file) => {
                        if (file.type === 'text/xml' || 1===1) {
                    //    if (file.type !== 'text/xml') {
                          console.log('ItIS XML');
                          setUplFile(file);
                          const reader = new FileReader();
                          reader.onload = (e) => {
                            setBase64(e.target.result.split(',')[1]);
                            setCertSelect("block");
                            setSaveShow('none');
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
                        setSaveShow('none');
                        return false;
                      }}
          fileList={uplFile ? [uplFile] : []}
          {...upload_props}
        >
          <Button icon={<UploadOutlined />}>
            {formatMessage({
                          id: 'core.cryptopro.File',
                          defaultMessage: 'Upload File',
            })}
          </Button>
        </Upload>
        <Select name="thumbprint"
          onSelect={(e) => {
            console.log(e);
            setThumbprint(e);
            setSaveShow('none');
          }}
          onClick={setSertificate}
          options={listSert}
          style={{minWidth: 200, display: certselect }}
          placeholder={formatMessage({
            id: 'core.cryptopro.Placeholder',
            defaultMessage: 'Sign',
          })}
        />
        <Button icon={<UploadOutlined />}
          onClick={Sign}
          style={{display: certMake}}
        >
          {formatMessage({
                        id: 'core.cryptopro.Sign',
                        defaultMessage: 'Sign',
          })}
        </Button>
        <Button icon={<SaveOutlined />}
          onClick={() => {
            base64ToFile(sigBase64, "", uplFile.name + ".sig");
          }}
          style={{display: saveShow}}
        >
          {formatMessage({
                        id: 'core.cryptopro.Save',
                        defaultMessage: 'Save',
          })}
        </Button>
      </Space>
      }
      </>
    );
};

export default FileSignatureCryptoPro;