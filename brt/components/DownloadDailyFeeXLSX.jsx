import { FileExcelOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import download from 'downloadjs';
import { useState } from 'react';
import { zbrtsDailyFeeCsv } from '../../services/zbrt';
import { Excel } from 'antd-table-saveas-excel';

const DownloadCntListXLSX = (props) => {
  const [isLoading, setIsLoading] = useState(false);

  const { account_id, doc_id, registry_type, filename } = props;

  const downloadDoc = () => {
    setIsLoading(true);
    zbrtsDailyFeeCsv({
      account_id,
      doc_id,
      registry_type,
      filename,
    })
      .then((response) => {
        convertCSVtoXLSX(response);
  //      download(response, filename, 'text/csv');
        setIsLoading(false);
      })
      .catch((error) => {
        console.log(error);
        setIsLoading(false);
      });
  };

  const convertCSVtoXLSX = (response) => {
    const csv = response.split(/\r?\n/);
    let columns = []; 
    let data = [];
    if(csv.length > 1) {
      const columns_loc = csv[0].replaceAll('"','').split(",");
      for(let i=0; i<columns_loc.length; i++) {
        columns.push({
            title: columns_loc[i],
            dataIndex: columns_loc[i],
            render: (record) => record,
        })
      }
      for (let i=1;i<csv.length; i++) {
        const data_loc = csv[i].replaceAll('"','').split(",");
        let new_dataobj = { key: i };
        for(let j=0; j<data_loc.length; j++) {
          new_dataobj[columns_loc[j]] = data_loc[j];
        }
        data.push(new_dataobj);
      }
      const excel = new Excel();
      excel
        .addSheet('test')
        .addColumns(columns)
        .addDataSource(data, {
          str2Percent: true,
        })
        .saveAs(filename.slice(0, -3) + 'xlsx');
    } else {
      console.log("No CSV Data: ", response);
    }
  };

  return (
    <Button
      type="link"
      shape="circle"
      icon={<FileExcelOutlined />}
      loading={isLoading}
      onClick={() => downloadDoc()}
    />
  );
};

export default DownloadCntListXLSX;
