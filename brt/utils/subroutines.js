import { Space, Tag } from 'antd';
import * as _ from 'lodash';
import { getDvaApp } from 'umi';

const redux_state = getDvaApp()._store.getState();

export function mk_seals(record, index, RRegEx) {
  const seals = record?.container?.seal_list?.seal;
  if (!seals) return null;
  if (_.isArray(seals)) {
    return seals.map((seal) =>
      RegExp(RRegEx).test(seal) ? (
        <Space key={`${index}spacekey${String(seal).replace(/[^A-Za-z0-9]/g, '')}`}>
          <Tag
            key={`${index}tagkey${String(seal).replace(/[^A-Za-z0-9]/g, '')}`}
            color1={redux_state.settings.primaryColor}
            style={{ marginRight: '0.5em' }}
          >
            {seal}
          </Tag>
        </Space>
      ) : null,
    );
  }
  if (seals && RegExp(RRegEx).test(seals)) {
    return (
      <Space key={`${index}spacekey${String(seals).replace(/[^A-Za-z0-9]/g, '')}`}>
        <Tag
          key={`${index}tagkey${String(seals).replace(/[^A-Za-z0-9]/g, '')}`}
          color1={redux_state.settings.primaryColor}
          style={{ marginRight: '0.5em' }}
        >
          {seals}
        </Tag>
      </Space>
    );
  }
  return null;
}

export function id_to_uuid(id_string_inbound) {
  const i = id_string_inbound.replace('zuser-', '');
  const correct_string =
    i.substr(0, 8) +
    '-' +
    i.substr(8, 4) +
    '-' +
    i.substr(12, 4) +
    '-' +
    i.substr(16, 4) +
    '-' +
    i.substr(20);
  return correct_string;
}
