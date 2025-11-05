import defaultSettings from '../../../../config/default-settings';
import urlsSettings from '../../../../config/urls-settings';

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
    const envMap = {
      '133': '../../../../config/urls133-settings.js',
      '134': '../../../../config/urls134-settings.js',
      brtdev: '../../../../config/urlsbrtdev-settings.js',
      vlad: '../../../../config/urlsvlad-settings.js',
      iam: '../../../../config/urlsiam-settings.js',
    };
    const mapped = envMap[REACT_APP_ENV];
    const urlsRAESettings = mapped ? require(mapped) : null;
    defaultSettings_add = {
      REACT_APP_ENV: REACT_APP_ENV,
      ...defaultSettings,
      ...(urlsRAESettings ? urlsRAESettings.default : {}),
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
