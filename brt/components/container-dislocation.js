import { isugdpDislocation } from '@/pages/brt-portal/services/zbrt';
import { FrownOutlined } from '@ant-design/icons';
import { Flex, Spin } from 'antd';
import { Fragment, useEffect, useState } from 'react';
import { connect, useIntl } from 'umi';

const boxStyle = {
  width: '100%',
  height: 120,
  //borderRadius: 6,
  //border: '1px solid #40a9ff',
};

const ContainerDislocation = (props) => {
  const [dislocationObj, setDislocationObj] = useState(false);
  const [dislocationUrl, setDislocationUrl] = useState(false);

  const { settings, kz_account, child_account, selectedContainer, expDataSourceLoading } = props;

  const { formatMessage } = useIntl();

  useEffect(() => {
    if (kz_account.data) {
      //console.log('Hello cnt', selectedContainer);
      console.log('Hello cnt id', selectedContainer?.id);
      setDislocationUrl(false);
      isugdpDislocation({
        account_id: child_account?.data?.id,
        cnt_id: selectedContainer?.id,
        method: 'GET',
      })
        .then((resp) => {
          console.log('zbrts resp: ', resp);
          setDislocationObj(resp.data);
          console.log('zbrts resp.data.osm_url: ', resp.data.osm_url);
          setDislocationUrl(resp.data.osm_url);
        })
        .catch(() => {
          console.log('Oops errors!');
          setDislocationUrl('error');
        });
    }
  }, [kz_account, child_account, selectedContainer]);

  return (
    <Fragment>
      {dislocationUrl ? (
        dislocationUrl == 'error' ? (
          <div width="100%">
            <Flex gap="middle" align="start" vertical>
              <Flex style={boxStyle} justify={'center'} align={'center'}>
                <FrownOutlined style={{ fontSize: '30px', color: settings.primaryColor }} />
              </Flex>
            </Flex>
          </div>
        ) : (
          <iframe
            width="100%"
            height="500"
            frameBorder="0"
            scrolling="no"
            marginHeight="0"
            marginWidth="0"
            src={dislocationUrl}
          ></iframe>
        )
      ) : (
        <div width="100%">
          <Flex gap="middle" align="start" vertical>
            <Flex style={boxStyle} justify={'center'} align={'center'}>
              <Spin size="large" />
            </Flex>
          </Flex>
        </div>
      )}
    </Fragment>
  );
};

export default connect(({ settings, kz_account, child_account }) => ({
  settings,
  kz_account,
  child_account,
}))(ContainerDislocation);
