import { useSelector } from 'react-redux';
import { getLocale, setLocale } from 'umi';

import { useState } from 'react';
import HeaderDropdown from '../HeaderDropdown';

const MenuSelectLang = (props) => {
  const global = useSelector((state) => state.global);

  const selectedLang = getLocale();
  const locales = ['en-US', 'ru-RU', 'zh-CN'];
  const languageLabels = {
    'ru-RU': 'Русский',
    'en-US': 'English',
    'zh-CN': 'Chinese',
  };
  const languageIcons = {
    'ru-RU': '🇷🇺',
    'en-US': '🇺🇸',
    'zh-CN': '🇨🇳',
  };

  const [currentLanguage, setCurrentLanguage] = useState(languageLabels[selectedLang]);

  const changeLang = ({ key }) => {
    setLocale(key, false);
    setCurrentLanguage(languageLabels[getLocale()]);
  };

  const langMenuItems = locales.map((locale) => ({
    key: locale,
    label: (
      <>
        <span role="img" aria-label={languageLabels[locale]}>
          {languageIcons[locale]}
        </span>{' '}
        <span>{languageLabels[locale]}</span>
      </>
    ),
  }));

  return (
    <HeaderDropdown
      menu={{ onClick: changeLang, items: langMenuItems }}
      placement="topRight"
      trigger={['click']}
    >
      <a className="ant-dropdown-link" onClick={(e) => e.preventDefault()}>
        <span>{languageIcons[selectedLang]}</span>
        {!global.collapsed ? <span style={{ marginLeft: '9px' }}>{currentLanguage}</span> : null}
      </a>
    </HeaderDropdown>
  );
};

export default MenuSelectLang;
