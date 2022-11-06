import { IApi } from 'umi';

export default (api: IApi) => {
  api.modifyHTML(($) => {
    return $;
  });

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
    </style>
    <style>
      .ql-container {
        min-height: 10em;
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

  api.addHTMLHeadScripts(() => [`console.log('hello world from head')`]);
  api.addHTMLScripts(() => [`console.log('hello world')`]);
  api.addEntryCodeAhead(() => [`console.log('entry code ahead')`]);
  api.addEntryCode(() => [`console.log('entry code')`]);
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
