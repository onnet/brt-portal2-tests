import { zbrtMessages } from '@/pages/brt-portal/services/zbrt';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router';

import { PageContainer } from '@ant-design/pro-components';
import PageContainerExtra from '../components/page-container-extra';
import PageContainerSubTitle from '../components/PageContainerSubTitle';

import { connect, useIntl } from 'umi';
import AllMessagesTable from './AllMessagesTable';

const BRTPortal = (props) => {
  const { dispatch, brt_children, brt_child_account, kz_account } = props;
  const { formatMessage } = useIntl();
  const { messageId } = useParams();

  console.log('TTTT messageId: ', messageId);
  console.log('TTTT useParams: ', useParams());

  const [counterpartAccountId, setCounterpartAccountId] = useState(false);
  const [msgLookupRespStatus, setMsgLookupRespStatus] = useState(false);
  const [paramsMsgData, setParamsMsgData] = useState(false);

  useEffect(() => {
    if (kz_account.data) {
      console.log('useEffect kz_account.data: ', kz_account.data);
      //      RefreshState();
      if (messageId) {
        zbrtMessages({
          account_id: kz_account?.data?.id,
          doc_id: messageId,
          method: 'GET',
        })
          .then((resp) => {
            console.log('zbrtMessages resp: ', resp);
            console.log('zbrtMessages resp.status: ', resp.status);
            setParamsMsgData(resp?.data);
            setMsgLookupRespStatus(resp?.status);
            if (resp?.data?.counterpart_account_id) {
              setCounterpartAccountId(resp?.data?.counterpart_account_id);
              dispatch({
                type: 'child_account/refresh',
                payload: { account_id: resp?.data?.counterpart_account_id },
              });
              dispatch({
                type: 'brt_child_account/refresh',
                payload: { account_id: resp?.data?.counterpart_account_id },
              });
              console.log(
                'zbrtMessages resp.data.counterpart_account_id: ',
                resp?.data?.counterpart_account_id,
              );
            }
            if (resp?.data?.maybe_counterpart_account_id) {
              setCounterpartAccountId(resp?.data?.maybe_counterpart_account_id);
              dispatch({
                type: 'child_account/refresh',
                payload: { account_id: resp?.data?.maybe_counterpart_account_id },
              });
              dispatch({
                type: 'brt_child_account/refresh',
                payload: { account_id: resp?.data?.maybe_counterpart_account_id },
              });
              console.log(
                'zbrtMessages resp.data.maybe_counterpart_account_id: ',
                resp?.data?.maybe_counterpart_account_id,
              );
            }
            history.push('/int/brt/messages');
          })
          .catch(() => console.log('zbrtMessages errors!'));
      }
    }
  }, [kz_account]);

  if (!brt_child_account) return null;

  return (
    <PageContainer
      breadcrumb={false}
      title={
        brt_child_account.data
          ? brt_child_account.data?.mdm_stakeholder?.name
          : formatMessage({ id: 'core.Messages', defaultMessage: 'Messages' })
      }
      subTitle={<PageContainerSubTitle />}
      extra={<PageContainerExtra />}
      key="pagewrapper"
    >
      <AllMessagesTable
        messageId={messageId}
        counterpartAccountId={counterpartAccountId}
        msgLookupRespStatus={msgLookupRespStatus}
        paramsMsgData={paramsMsgData}
        setParamsMsgData={setParamsMsgData}
      />
    </PageContainer>
  );
};

export default connect(
  ({ kz_login, kz_children, brt_children, brt_child_account, kz_account }) => ({
    kz_login,
    kz_children,
    brt_children,
    brt_child_account,
    kz_account,
  }),
)(BRTPortal);
