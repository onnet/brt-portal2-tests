import defaultSettings from '../../../../config/defaultSettings';
import urlsSettings from '../../../../config/urlsSettings';

const updateColorWeak = (colorWeak) => {
  const root = document.getElementById('root');
  if (root) {
    root.className = colorWeak ? 'colorWeak' : '';
  }
};

let defaultSettings_add = {};

if (REACT_APP_ENV === '') {
  defaultSettings_add = { REACT_APP_ENV: REACT_APP_ENV, ...defaultSettings, ...urlsSettings };
} else {
  try {
    const urlsRAESettings = require('../../../../config/urls' + REACT_APP_ENV + 'Settings.js');
    defaultSettings_add = {
      REACT_APP_ENV: REACT_APP_ENV,
      ...defaultSettings,
      ...urlsRAESettings.default,
    };
  } catch (err) {
    defaultSettings_add = { REACT_APP_ENV: REACT_APP_ENV, ...defaultSettings, ...urlsSettings };
  }
}

const SettingModel = {
  namespace: 'settings',
  state: defaultSettings_add,
  reducers: {
    changeSetting(state = defaultSettings_add, { payload }) {
      const { colorWeak, contentWidth } = payload;

      if (state.contentWidth !== contentWidth && window.dispatchEvent) {
        window.dispatchEvent(new Event('resize'));
      }
      updateColorWeak(!!colorWeak);
      return {
        ...state,
        ...payload,
      };
    },
  },
};
export default SettingModel;
