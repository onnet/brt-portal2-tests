import { IApi } from 'umi';

export default (api: IApi) => {
  api.modifyHTML(($) => {
    return $;
  });

  api.addHTMLHeadScripts(() => [
    `
    console.error('hello1 world from head');
    window.addEventListener('error', e => {
      console.error('api.addHTMLHeadScripts error catch:', e.message);
      console.error('api.addHTMLHeadScripts error test:', /Loading chunk [\d]+ failed/.test(e.message));
      if (/Loading chunk [\d]+ failed/.test(e.message)) {
        if (!sessionStorage.getItem('chunkErrorPageReloaded')) {
            sessionStorage.setItem('chunkErrorPageReloaded', true)
            console.error('api.addHTMLHeadScripts EventListener - about to reload window');
            window.location.reload(true);
          }
      }
     });
     console.error('hello2 world from head');
     `
  ]);

  api.addHTMLMetas(() => [
    {
      name: 'viewport',
      content: 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=0',
    },
  ]);
  api.addHTMLMetas(() => [
    {
      name: 'keywords',
      content:
        'Комплекс терминальных услуг,Крановые операции,Хранение контейнеров,Услуги склада временного хранения (СВХ),Транспортные услуги',
    },
  ]);
  api.addHTMLMetas(() => [
    {
      name: 'description',
      content:
        'ТЛЦ Белый Раст – современный железнодорожный терминал с таможенной инфраструктурой.',
    },
  ]);
  api.addHTMLLinks(() => [{ rel: 'foo', content: 'bar' }]);
  api.addHTMLLinks(() => [{ rel: 'stylesheet', type: 'text/css', href: '/brtp/css/fonts.css' }]);
  api.addHTMLLinks(() => [{ rel: 'stylesheet', type: 'text/css', href: '/brtp/css/base.css?3' }]);
  api.addHTMLLinks(() => [{ rel: 'stylesheet', type: 'text/css', href: '/brtp/css/adaptive.css' }]);
  api.addHTMLLinks(() => [{ rel: 'icon', type: 'image/x-icon', href: '/brtp/favicon.png' }]);

  api.addHTMLLinks(() => [
    {
      rel: 'stylesheet',
      type: 'text/css',
      href: 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',
      integrity: 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=',
      crossorigin: '',
    },
  ]);

  api.modifyHTML(($, { path }) => {
    $('#root').addClass('root-maybe-short-page');
    return $;
  });

  api.addHTMLStyles(() => [
    `
      .my-masonry-grid {
        display: -webkit-box;
        display: -ms-flexbox;
        display: flex;
        width: auto;
        margin-left: -30px;
      }
      .my-masonry-grid_column {
        padding-left: 30px;
        background-clip: padding-box;
      }
      .my-masonry-grid_column > div {
        margin-bottom: 30px;
        background: white;
      }
 `,
  ]);

  api.addHTMLStyles(() => [
    `
       .root-maybe-short-page {
        display: flex;
        flex-direction: column;
        height: 100vh;
      }

      .maybe-short-page {
        display: flex;
        flex: 1;
        flex-direction: column;
      }
 `,
  ]);

  api.addHTMLStyles(() => [
    `
      .leaflet-container {
        height: 50vh;
        width: 50wh;
      }
 `,
  ]);

  api.addHTMLStyles(() => [
    `
      .ql-container {
        min-height: 10em;
      }
 `,
  ]);

  api.addHTMLStyles(() => [
    `
      .power_of_attorney_file_class .ant-upload-list-item-container,
      .power_of_attorney_sig_file_class .ant-upload-list-item-container {
	width: fit-content;
      }
 `,
  ]);

  api.addHTMLStyles(() => [
    `
.ant-layout-sider-children {
  padding-inline: 0!important;
}
.ant-pro-sider {
  background-color: #e30613!important;
}
.ant-btn-link, .ant-btn-link:hover {
  color: #e30613!important;
}

.ant-menu-submenu-popup .ant-menu-item-selected,
.ant-menu-submenu-popup .ant-menu-item-selected .ant-pro-base-menu-item-title-collapsed,
.ant-menu-submenu-popup .ant-menu-item-selected .ant-pro-base-menu-item-title-collapsed > .ant-pro-base-menu-item-text,
.ant-menu-item-selected {
  background-color: #e30613!important;
}

.ant-menu-submenu-popup :not(.ant-menu-item-selected),
.ant-menu-inline.ant-menu-sub {
  color: #fff!important;
  background-color: #2a2f49!important;
}

.ant-menu,
.ant-menu-item-active,
.ant-menu-item:hover,
.ant-menu-submenu-active,
.ant-menu-submenu-open,
.ant-menu-submenu-selected,
.ant-menu-submenu-title,
.ant-menu-submenu-title:hover {
  color: #fff!important;
  background-color: #e30613!important;
  border-radius: 0px!important;
}

.ant-menu-item,
.ant-menu-item-group-title,
.ant-menu-item > a,
.ant-menu-item > span > a {
  color: #fff!important;
  border-radius: 0px!important;
}

.ant-card-meta-title,
.ant-table-thead > tr > th,
.ant-table-thead > tr > td {
  font-weight: 500!important;
}

.ant-pro-sider-logo {
  display: initial!important;
}

.ant-pro-sider-logo > a > img {
  height: 32px!important;
}

 `,
  ]);

  //  api.addHTMLHeadScripts(() => [`console.log('hello world from head')`]);
  //  api.addHTMLScripts(() => [`console.log('hello world')`]);
  //  api.addEntryCodeAhead(() => [`console.log('entry code ahead')`]);
  //  api.addEntryCode(() => [`console.log('entry code')`]);

  api.onDevCompileDone((opts) => {
    opts;
    // console.log('> onDevCompileDone', opts.isFirstCompile);
  });
  api.onBuildComplete((opts) => {
    opts;
    // console.log('> onBuildComplete', opts.isFirstCompile);
  });
  api.chainWebpack((memo) => {
    memo;
  });
  api.onStart(() => {});
  api.onCheckCode((args) => {
    args;
    // console.log('> onCheckCode', args);
  });
};
