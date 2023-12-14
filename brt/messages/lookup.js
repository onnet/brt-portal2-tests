import { useEffect } from 'react';

import { zbrtMessages } from '@/pages/brt-portal/services/zbrt';

import { PageContainer } from '@ant-design/pro-components';
import { useParams } from 'react-router';
import PageContainerExtra from '../components/PageContainerExtra';
import PageContainerSubTitle from '../components/PageContainerSubTitle';

import { connect, getDvaApp, useIntl } from 'umi';

const BRTPortal = (props) => {
  const { messageId } = useParams();

  const { kz_account, brt_children, brt_child_account } = props;
  const { formatMessage } = useIntl();

  useEffect(() => {
    if (kz_account.data) {
      console.log('useEffect kz_account.data: ', kz_account.data);
      //      RefreshState();

      zbrtMessages({
        account_id: kz_account?.data?.id,
        doc_id: messageId,
        method: 'GET',
      })
        .then((resp) => {
          console.log('zbrtMessages resp: ', resp);
          console.log(
            'zbrtMessages resp.data.counterpart_account_id: ',
            resp?.data?.counterpart_account_id,
          );

          getDvaApp()._store.dispatch({
            type: 'child_account/refresh',
            payload: { account_id: resp?.data?.counterpart_account_id },
          });
          getDvaApp()._store.dispatch({
            type: 'brt_child_account/refresh',
            payload: { account_id: resp?.data?.counterpart_account_id },
          });

          //      setMessage(resp.data);
          //      if (selectedMessageWasNotRead) {
          //        console.log('About to start messagesRefresh because of selectedMessageWasNotRead.');
          //        messagesRefresh();
          //        dispatch({ type: 'brt_unread_messages/debouncedRefresh', payload: {} });
          //      }
        })
        .catch(() => console.log('zbrtMessages errors!'));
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
      Test {messageId}
    </PageContainer>
  );
};

export default connect(
  ({ kz_login, kz_account, kz_children, brt_children, brt_child_account }) => ({
    kz_login,
    kz_account,
    kz_children,
    brt_children,
    brt_child_account,
  }),
)(BRTPortal);
