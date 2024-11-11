import { cardProps } from '@/pages/brt-portal/utils/props';
import {
  DeleteOutlined,
  EditOutlined,
  InfoCircleOutlined,
  PlusCircleOutlined,
  StopOutlined,
  UploadOutlined,
  UserAddOutlined,
} from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-components';
import {
  App,
  Button,
  Card,
  DatePicker,
  Drawer,
  Form,
  Input,
  message,
  Select,
  Table,
  Upload,
  Space
} from 'antd';
import { Fragment, useEffect, useMemo, useState } from 'react';
import Moment from 'react-moment';
import { connect, useIntl } from 'umi';

//import ContainerDrawer from './components/ContainerDrawer';
//import BRTCargoes from './cargoes/cargoes_lookup';
//import { columns } from './containers/columns_lookup';
//import { getUserCertificates, Certificate } from 'crypto-pro';
/* import FileSignature from 'file-signature-in-react';

const FileSignatureCryptoPro = () => {
  const [filesForSignature, setFilesForSignature] = useState(null);
  const [clear, setClear] = useState(false);

  const fileInputHandler = ({ target: { files = [] } }) => {
    setFilesForSignature(files);
  };

  const onChange = (e) => {
    console.log(e[0]);
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    const file = reader.readAsDataURL(e[0]);
    console.log(file);
  }
  const callbackError = (e) => console.error(e);

  return (
    <div>
      <h2>Подписываем файл или файлы</h2>

      <input
        type="file"
        onChange={fileInputHandler}
        multiple // если хотим подписать много файлов скопом
      />

    { //  <button onClick={() => setClear(true)}> Удалить подпись</button> 
    }

      <FileSignature
        {...{
          onChange, // функция вызовится когда файл подпишится
          files: filesForSignature, // самм файлы для подписи
          clear, // флаг очищения подписи
          callbackError, // функция вызовится когда будет ошибка
        }}
        />
    </div>
  );
};

*/

import ccpa from "crypto-pro-cadesplugin";

const FileSignatureCryptoPro = (props) => {
  const { base64, setBase64, setSigBase64 } = props;
  const [listSert, setListSert] = useState([{value: "подпись", label: "подпись"}]);
  const [thumbprint, setThumbprint] = useState();
  const [uplFile, setUplFile] = useState(false);
  const [certselect, setCertSelect] = useState('none');
  const [certMake, setCertMake] = useState('none');
  const { formatMessage } = useIntl();

  const upload_props = {
    listType: 'picture',
    maxCount: '1',
  };

  const setSertificate = async () => {
    try {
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
  }
  
    return (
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
      </Space>
    );
};

export default FileSignatureCryptoPro;