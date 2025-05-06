import {
  zbrtContactApplications,
  zbrtTgbot,
  zbrtUser,
  zbrtUserBRT,
  zbrtUserVariables,
} from '@/pages/brt-portal/services/zbrt';
import styles from '@/pages/brt-portal/style.less';
import { cardProps, reactJsonProps } from '@/pages/brt-portal/utils/props';
import {
  DeleteOutlined,
  EditOutlined,
  RedoOutlined,
  SendOutlined,
  StopOutlined,
} from '@ant-design/icons';
import { Button, Card, Collapse, Drawer, Popconfirm, Space, Switch, Tooltip, message } from 'antd';
import * as _ from 'lodash';
import { useEffect, useState } from 'react';
import ReactJson from 'react-json-view';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';
import ResellerUploadUserMCHD from '../../components/UsersList/ResellerUploadUserMCHD';
import EditUserDrawer from './EditAccountContactApplication';

const { Panel } = Collapse;

const BRTChildUserDetailsDrawer = (props) => {
  const [roles, setRoles] = useState([]);
  const [zbrtUserVars, setZbrtUserVars] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [telegramChatLink, setTelegramChatLink] = useState(false);
  const [telegramBotLink, setTelegramBotLink] = useState(false);

  const {
    settings,
    kz_account,
    kz_login,
    child_account,
    brt_child_account,
    authority,
    selectedUser,
    onBRTChildUserDetailsDrawerClose,
    isBRTChildUserDetailsDrawerVisible,
    setDataSourceState,
    brt_user,
    edited,
    setEdited,
  } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  useEffect(() => {
    if (kz_account.data) {
      RefreshState();
    }
    setIsLoading({});
    getTelegramChat();
  }, [kz_account, selectedUser?.id]);

  function RefreshState() {
    if (selectedUser?.id) {
      console.log('useEffect selectedUser: ', selectedUser);
      zbrtUserVariables({
        account_id: child_account?.data?.id,
        zuser_id: selectedUser?.id,
        method: 'GET',
      })
        .then((resp) => {
          console.log('zbrtUserVariables resp: ', resp);
          setRoles(_.get(resp.data, 'roles', []));
          setZbrtUserVars(resp.data);
        })
        .catch(() => console.log('zbrtUserVariables errors!'));
    }
  }

  const getTelegramChat = () => {
    const account_id = child_account.data?.id ? child_account.data?.id : kz_account.data?.id;
    console.log('getTelegramChat: ', account_id);
    if (account_id) {
      zbrtTgbot({
        account_id: account_id,
        method: 'GET',
      })
        .then((resp) => {
          if (resp.data?.chat_invite_link) {
            setTelegramChatLink(resp.data?.chat_invite_link);
            setTelegramBotLink(resp.data?.chat_bot_link);
          } else {
            setTelegramChatLink(false);
            setTelegramBotLink(false);
          }
        })
        .catch((e) => console.log('getTelegramChat errors: ', e));
    }
  };

  const gridStyle = {
    width: '50%',
    textAlign: 'center',
  };

  function deleteAccountUser(id) {
    let isSubscribed = true;
    if (typeof id !== 'undefined') {
      onBRTChildUserDetailsDrawerClose();
      zbrtContactApplications({
        account_id: child_account.data.id,
        //  account_id: kz_account.data.id,
        method: 'DELETE',
        data: {
          user_id: id,
          type: 'delete',
        },
      })
        .then((resp) => {
          console.log(
            `zbrtContactApplications kz_account.data.id: ${kz_account.data.id} resp: `,
            resp,
          );
          message.success(
            formatMessage({
              id: 'core.RequestOnDeleteSent',
              defaultMessage: 'Request on Delete sent',
            }) + '!',
          );
        })
        .catch(() => console.log('Oops errors!'));
    }
  }

  function blockAccountUser(id) {
    let isSubscribed = true;
    if (typeof id !== 'undefined') {
      onBRTChildUserDetailsDrawerClose();
      zbrtContactApplications({
        account_id: child_account.data.id,
        //  account_id: kz_account.data.id,
        method: 'DELETE',
        data: {
          user_id: id,
          type: 'block',
        },
      })
        .then((resp) => {
          console.log(
            `zbrtContactApplications kz_account.data.id: ${kz_account.data.id} resp: `,
            resp,
          );
          message.success(
            formatMessage({
              id: 'core.RequestOnBlockSent',
              defaultMessage: 'Request on Block sent',
            }) + '!',
          );
        })
        .catch((e) => console.log('Oops errors!', e));
    }
  }

  const onRoleChange = (checked, role) => {
    setIsLoading({ [role]: true });
    zbrtUserVariables({
      method: 'GET',
      account_id: child_account?.data?.id,
      zuser_id: selectedUser?.id,
    }).then((resp) => {
      const rolesList = _.get(resp, `data.roles`, []);
      let newRolesList = [];
      if (_.get(resp, `data.roles`, []).includes(role)) {
        newRolesList = _.pull(rolesList, role);
      } else {
        newRolesList = _.concat(rolesList, role);
      }
      const data = {};
      _.set(data, `roles`, newRolesList);
      zbrtUserVariables({
        method: 'PATCH',
        account_id: child_account?.data?.id,
        zuser_id: selectedUser?.id,
        data,
      }).then(() => RefreshState());
    });
  };

  const btn_rebuild_web_portal_user_clicked = (value) => {
    console.log('Web portal user to id to rebuild: ', value);
    zbrtUserBRT({
      account_id: child_account?.data?.id,
      user_id: value,
      method: 'PUT',
      data: {},
    })
      .then((resp) => {
        console.log('btn_rebuild_web_portal_user_clicked resp: ', resp);
        message.success('rebuild successfully.');
      })
      .catch(() => {
        console.log('Oops zbrtUserBRT errors!');
        message.error('rebuild failed.');
      });
  };

  const btn_delete_contact_clicked = (value) => {
    console.log('Contact to be deleted: ', value);
    zbrtUser({
      account_id: child_account?.data?.id,
      owner_id: value,
      method: 'DELETE',
    })
      .then((resp) => {
        console.log('btn_delete_contact_clicked_clicked resp: ', resp);
        onBRTChildUserDetailsDrawerClose();
        setDataSourceState();
        message.success('deleted successfully.');
      })
      .catch(() => {
        console.log('Oops zbrtUser errors!');
        message.error('rebuild failed.');
      });
  };

  let items = [];
  if (kz_account?.data?.is_reseller && selectedUser.contact?.brt_www === 'true') {
    const item1 = {
      key: '1',
      label: formatMessage({
        id: 'core.WebAccess',
        defaultMessage: 'Web access',
      }),
      children: (
        <Card hoverable className={styles.card} {...cardProps} key="redouser">
          <Card.Meta
            description={
              <>
                <span>{`${formatMessage({
                  id: 'core.Rebuild_webuser',
                  defaultMessage: 'Rebuild webuser',
                })}: `}</span>
                <Popconfirm
                  title={`${formatMessage({
                    id: 'core.Rebuild_webuser',
                    defaultMessage: 'Rebuild webuser',
                  })}?`}
                  okText={formatMessage({ id: 'core.Rebuild_btn', defaultMessage: 'Rebuild' })}
                  cancelText={formatMessage({ id: 'core.Cancel', defaultMessage: 'Cancel' })}
                  onConfirm={() => {
                    console.log('Rebuild webuser clicked: ', selectedUser.id);
                    btn_rebuild_web_portal_user_clicked(selectedUser.id);
                  }}
                >
                  <Button
                    type="primary"
                    icon={<RedoOutlined />}
                    onClick={() => console.log('clicked')}
                  />
                </Popconfirm>
              </>
            }
          />
        </Card>
      ),
    };
    //  items.push(item1);
  }

  if (selectedUser.contact?.brt_www === 'true111') {
    const item2 = {
      key: '2',
      label: formatMessage({
        id: 'core.Roles',
        defaultMessage: 'Roles',
      }),
      children: (
        <Card hoverable className={styles.card} {...cardProps} key="cntoperations">
          <Card.Meta
            description={
              <>
                {brt_child_account.data?.available_roles.map((role) => (
                  <Card.Grid style={gridStyle} key={`cardgrid${role}`}>
                    <Switch
                      key={`switch${role}`}
                      checkedChildren={role}
                      unCheckedChildren={role}
                      checked={roles.includes(role)}
                      onChange={(checked) => onRoleChange(checked, role)}
                      loading={isLoading[{ role }]}
                    />
                  </Card.Grid>
                ))}
              </>
            }
          />
        </Card>
      ),
    };
    items.push(item2);
  }

  const item_upload_dov = {
    key: 'upload_dov',
    label: formatMessage({
      id: 'core.Power_of_attorney',
      defaultMessage: 'Power of attorney',
    }),
    children: (
      <ResellerUploadUserMCHD
        owner_id={
          typeof selectedUser.id !== 'undefined'
            ? selectedUser.id.replace('zuser-', '')
            : selectedUser.id
        }
        selectedUser={selectedUser}
        onBRTChildUserDetailsDrawerClose={onBRTChildUserDetailsDrawerClose}
        isBRTChildUserDetailsDrawerVisible={isBRTChildUserDetailsDrawerVisible}
      />
    ),
  };
  items.push(item_upload_dov);

  const item_edit_contact = {
    key: 'edit_contact',
    label: formatMessage({
      id: 'core.User',
      defaultMessage: 'User',
    }),
    extra:
      (kz_account?.data?.is_reseller && selectedUser.contact?.brt_www === 'true') ||
      (brt_user && brt_user.contact?.operator === 'true') ? (
        <Space onClick={(e) => e.stopPropagation()}>
          <Tooltip
            title={formatMessage({
              id: 'core.BlockUser',
              defaultMessage: 'Block User',
            })}
          >
            <Popconfirm
              title={formatMessage({
                id: 'core.BlockUserAsk',
                defaultMessage: 'Do you want to block this user?',
              })}
              okText={formatMessage({ id: 'core.Block', defaultMessage: 'Block' })}
              cancelText={formatMessage({ id: 'core.Cancel', defaultMessage: 'Cancel' })}
              onConfirm={(e) => {
                console.log('Confirmed block selectedUser: ', selectedUser);
                console.log('Confirmed block user selectedUser.id: ', selectedUser.id);
                e.stopPropagation();
                blockAccountUser(selectedUser.id);
              }}
            >
              <Button
                danger
                type="link"
                size="small"
                icon={<StopOutlined style={{ color: settings.primaryColor }} />}
                onClick={(e) => e.stopPropagation()}
                hidden={!edited}
              />
            </Popconfirm>
          </Tooltip>
          <Tooltip
            title={formatMessage({
              id: 'core.DeleteUser',
              defaultMessage: 'Delete User',
            })}
          >
            <Popconfirm
              title={formatMessage({
                id: 'core.DeleteUserAsk',
                defaultMessage: 'Do you want to delete this user?',
              })}
              okText={formatMessage({ id: 'core.Delete', defaultMessage: 'Delete' })}
              cancelText={formatMessage({ id: 'core.Cancel', defaultMessage: 'Cancel' })}
              onConfirm={(e) => {
                e.stopPropagation();
                deleteAccountUser(selectedUser.id);
              }}
            >
              <Button
                danger
                type="link"
                size="small"
                icon={<DeleteOutlined style={{ color: settings.primaryColor }} />}
                onClick={(e) => e.stopPropagation()}
                hidden={!edited}
              />
            </Popconfirm>
          </Tooltip>
          <Tooltip
            title={formatMessage({
              id: 'core.Rebuild_webuser',
              defaultMessage: 'Rebuild webuser',
            })}
          >
            <Popconfirm
              title={`${formatMessage({
                id: 'core.Rebuild_webuser',
                defaultMessage: 'Rebuild webuser',
              })}?`}
              okText={formatMessage({ id: 'core.Rebuild_btn', defaultMessage: 'Rebuild' })}
              cancelText={formatMessage({ id: 'core.Cancel', defaultMessage: 'Cancel' })}
              onConfirm={() => {
                console.log('Rebuild webuser clicked: ', selectedUser.id);
                btn_rebuild_web_portal_user_clicked(selectedUser.id);
              }}
            >
              <Button
                type="primary"
                icon={<RedoOutlined />}
                onClick={() => console.log('clicked')}
                hidden={!edited}
              />
            </Popconfirm>
          </Tooltip>
          <Tooltip
            title={formatMessage({
              id: 'core.Edit_user',
              defaultMessage: 'Edit User',
            })}
          >
            <Button
              danger
              type="link"
              size="small"
              icon={<EditOutlined style={{ color: settings.primaryColor }} />}
              onClick={() => setEdited(true)}
              hidden={edited}
            />
          </Tooltip>
          {kz_account?.data?.is_reseller && telegramChatLink !== false ? (
            <Tooltip
              placement="bottom"
              title={formatMessage({
                id: 'core.add_telegram_btn',
                defaultMessage: 'add Telegram',
              })}
              arrow={{ pointAtCenter: true }}
              color={settings.primaryColor}
            >
              <Button
                danger
                type="link"
                size="small"
                icon={<SendOutlined rotate={-45} style={{ color: settings.primaryColor }} />}
                onClick={() => {
                  window.open(
                    telegramBotLink +
                      '?start=' +
                      child_account.data.id +
                      selectedUser?.id.replace('zuser-', ''),
                  ); //eg.history.push('/login');
                }}
              />
            </Tooltip>
          ) : (
            <></>
          )}
        </Space>
      ) : (
        <></>
      ),
    children: (
      <EditUserDrawer
        selectedUser={selectedUser}
        onBRTChildUserDetailsDrawerClose={onBRTChildUserDetailsDrawerClose}
        isBRTChildUserDetailsDrawerVisible={isBRTChildUserDetailsDrawerVisible}
        edited={edited}
        setEdited={setEdited}
      />
    ),
  };
  items.push(item_edit_contact);

  if (authority?.currentAuthority?.includes('show_tech_details')) {
    const item3 = {
      key: '3',
      label: formatMessage({
        id: 'core.Details',
        defaultMessage: 'Details',
      }),
      children: (
        <>
          <Card hoverable className={styles.card} {...cardProps} key="zbrtjsonvars">
            <Card.Meta description={<ReactJson src={zbrtUserVars} {...reactJsonProps} />} />
          </Card>
          {kz_login?.data?.is_master_account ? (
            <Popconfirm
              title={`${formatMessage({
                id: 'core.Delete_contact',
                defaultMessage: 'Delete contact',
              })}?`}
              okText={formatMessage({ id: 'core.Delete', defaultMessage: 'Delete' })}
              cancelText={formatMessage({ id: 'core.Cancel', defaultMessage: 'Cancel' })}
              onConfirm={() => {
                console.log('Delete contact clicked: ', selectedUser.id);
                btn_delete_contact_clicked(selectedUser.id);
              }}
            >
              <Button
                style={{
                  backgroundColor: settings.primaryColor,
                  width: '-webkit-fill-available',
                  width: '-moz-available',
                  width: 'fill-available',
                  width: '100%',
                }}
                onClick={() => console.log('clicked')}
              >
                <b style={{ color: 'white' }}>
                  Delete contact {selectedUser?.contact?.name} ({selectedUser?.contact?.email})
                </b>
              </Button>
            </Popconfirm>
          ) : null}
        </>
      ),
    };
    items.push(item3);
  }

  return (
    <Drawer
      title={
        <b style={{ color: settings.primaryColor }}>
          {selectedUser?.contact?.name}
          {selectedUser?.contact?.email && selectedUser?.contact?.email !== ''
            ? ' (' + selectedUser?.contact?.email + ')'
            : ''}
        </b>
      }
      width={isSmallDevice ? '100%' : '75%'}
      placement="right"
      onClose={onBRTChildUserDetailsDrawerClose}
      open={isBRTChildUserDetailsDrawerVisible}
    >
      <Collapse accordion items={items} />
    </Drawer>
  );
};

export default connect(
  ({ settings, kz_account, kz_login, child_account, brt_child_account, authority, brt_user }) => ({
    settings,
    kz_account,
    kz_login,
    child_account,
    brt_child_account,
    authority,
    brt_user,
  }),
)(BRTChildUserDetailsDrawer);
