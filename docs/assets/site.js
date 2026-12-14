// NetTick 官网交互（中英文两页共用）：记住选的语言、语言下拉、微信提示、下载按钮换成最新版的安装包。
// 要在旧版微信内置浏览器里能用：不用可选链等较新的语法。
(function () {
  // 语言：手动切换过就记下，中文页不再按系统语言自动跳转（跳转在 head 里）
  document.querySelectorAll('[data-lang-switch]').forEach(function (a) {
    a.addEventListener('click', function () { try { localStorage.setItem('nettick-lang', a.getAttribute('data-lang-switch')); } catch (e) {} });
  });
  try { if (!localStorage.getItem('nettick-lang')) localStorage.setItem('nettick-lang', document.documentElement.lang); } catch (e) {}

  // 语言下拉：按钮 + popover，按钮的 aria-expanded 跟着开关。不支持锚点定位时按按钮的位置摆（右边对齐，下面放不下翻到上面，
  // 滚动、改窗口大小时跟着挪）；不支持 popover 时（html.no-popover，head 里标的）自己开关：点按钮、点外面、Esc
  var button = document.querySelector('.nav-lang');
  var menu = document.getElementById('lang-menu');
  if (button && menu) {
    var root = button.parentNode;
    if (document.documentElement.classList.contains('no-popover')) {
      var set = function (open) {
        menu.classList.toggle('is-open', open);
        button.setAttribute('aria-expanded', String(open));
      };
      button.addEventListener('click', function () { set(!menu.classList.contains('is-open')); });
      document.addEventListener('click', function (e) { if (!root.contains(e.target)) set(false); });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && menu.classList.contains('is-open')) { set(false); button.focus(); }
      });
    } else {
      var anchored = !!(window.CSS && CSS.supports && CSS.supports('position-area: block-end'));
      var place = function () {
        var r = button.getBoundingClientRect();
        var h = menu.offsetHeight;
        var below = r.bottom + 8 + h <= innerHeight || r.top - 8 - h < 0;
        menu.style.top = (below ? r.bottom + 8 : r.top - 8 - h) + 'px';
        menu.style.right = Math.max(8, document.documentElement.clientWidth - r.right) + 'px';
      };
      menu.addEventListener('toggle', function (e) {
        var open = e.newState === 'open';
        button.setAttribute('aria-expanded', String(open));
        if (open && !anchored) place();
      });
      if (!anchored) {
        var follow = function () { if (menu.matches(':popover-open')) place(); };
        addEventListener('resize', follow);
        addEventListener('scroll', follow, { passive: true });
      }
    }
  }

  // 微信内置浏览器不能下载安装包：显示提示
  if (/MicroMessenger/i.test(navigator.userAgent)) {
    document.querySelectorAll('.wechat-tip').forEach(function (tip) { tip.hidden = false; });
  }

  // 下载按钮默认指向 Releases 最新版的页面；能从 GitHub 查到最新版时，直接指向安装包并写上版本号。
  // 查不到（每个 IP 每小时 60 次的额度用完、网络不通）就保持默认链接
  if (!window.fetch) return;
  var controller = window.AbortController ? new AbortController() : null;
  var timer = controller && setTimeout(function () { controller.abort(); }, 8000);
  fetch('https://api.github.com/repos/lifedever/NetTick/releases/latest', {
    headers: { Accept: 'application/vnd.github+json' },
    signal: controller ? controller.signal : undefined
  }).then(function (r) {
    if (!r.ok) throw new Error(String(r.status));
    return r.json();
  }).then(function (release) {
    var asset = (release.assets || []).filter(function (a) { return /-arm64\.dmg$/.test(a.name); })[0];
    if (!asset) return;
    var version = String(release.tag_name || '').replace(/^v/, '');
    document.querySelectorAll('[data-download]').forEach(function (a) { a.href = asset.browser_download_url; });
    if (version) {
      document.querySelectorAll('[data-version]').forEach(function (s) {
        s.textContent = s.getAttribute('data-version').replace('{v}', version);
      });
    }
  }).catch(function () {}).then(function () { if (timer) clearTimeout(timer); });
})();
