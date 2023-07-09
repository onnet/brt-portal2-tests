import { AccountSMTPLogById } from '@/pages/onnet-portal/core/services/kazoo';
import styles from '@/pages/onnet-portal/core/style.less';
import { cardProps, reactJsonProps } from '@/pages/onnet-portal/core/utils/props';
import { Card, Collapse, Spin } from 'antd';
import DOMPurify from 'dompurify';
import { useEffect, useState } from 'react';
import ReactJson from 'react-json-view';
import { connect, useIntl } from 'umi';

const { Panel } = Collapse;

const SMTPLogByIdCard = (props) => {
  const [log, setLog] = useState(false);
  const [cleanHTML, setCleanHTML] = useState(<span></span>);

  const { settings, kz_account, child_account, brt_child_account, smtp_log_id } = props;

  const { formatMessage } = useIntl();

  useEffect(() => {
    if (kz_account.data) {
      setLog(false);
      AccountSMTPLogById({
        account_id: child_account?.data?.id ? child_account.data.id : kz_account.data.id,
        smtp_log_id,
        method: 'GET',
      })
        .then((resp) => {
          console.log('AccountSMTPLogById resp: ', resp);
          setLog(resp.data);
          const cleanH = DOMPurify.sanitize(resp.data?.rendered_templates['text/html'], {
            USE_PROFILES: { html: true },
          });
          setCleanHTML(cleanH);
        })
        .catch(() => console.log('Oops errors!'));
    }
  }, [kz_account, brt_child_account, child_account]);

  return log ? (
    <>
      <Card
        hoverable
        className={styles.card}
        {...cardProps}
        key={`card_message_${log?.created}_${log?.template_id}`}
      >
        <Card.Meta description={<div dangerouslySetInnerHTML={{ __html: cleanHTML }} />} />
      </Card>
      <Card
        hoverable
        className={styles.card}
        {...cardProps}
        key={`card_${log?.created}_${log?.template_id}`}
      >
        <Card.Meta description={<ReactJson src={log} {...reactJsonProps} collapsed />} />
      </Card>
    </>
  ) : (
    <div className="centerspin">
      <Spin size="large" />
    </div>
  );
};

export default connect(({ settings, kz_account, child_account, brt_child_account }) => ({
  settings,
  kz_account,
  child_account,
  brt_child_account,
}))(SMTPLogByIdCard);
