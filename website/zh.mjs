// 官网中文文案（和 en.mjs 一一对应）。不用「您」「请」「即可」，陈述句，按钮不带句号。
// 带 HTML 的字段（answer、nowrap 标题）是信任的固定内容，生成时不转义。
const dataPath = '~/Library/Application Support/com.lifedever.NetTick/'

export default {
  lang: 'zh-CN',
  path: '',
  title: 'NetTick — macOS 菜单栏流量监控',
  description: 'NetTick 在菜单栏显示实时的上传、下载速率，并按 App 记录每天的流量。免费、开源，适用于 Apple 芯片的 Mac。',
  nav: { features: '功能', faq: '常见问题', sponsor: '赞助', download: '下载', label: '主导航', footerLabel: '页脚', langLabel: '语言', langCurrent: '简体中文' },
  hero: {
    pill: '免费 · 开源',
    h1: 'macOS <span class="nowrap">菜单栏流量监控</span>',
    lead: '在菜单栏显示实时的上传、下载速率，并按 App 记录每天的流量。',
    download: '下载 NetTick',
    source: '查看源码',
    meta: 'Apple 芯片 · macOS 14 及以上',
    versionFormat: '版本 {v} · ',
    wechat: '微信里无法下载安装包，轻点右上角「…」，在浏览器中打开这个页面。',
    alt: 'NetTick 主窗口的流量排行：今天各 App 的下载、上传和合计，右侧是选中 App 每小时的流量',
  },
  points: [
    ['实时速率', '每秒刷新'],
    ['按 App 统计', 'Helper 进程计入所属 App'],
    ['不需要额外权限', '不修改网络设置'],
    ['数据只在本机', '只在检查更新时访问 GitHub'],
  ],
  features: [
    {
      id: 'features', image: 'popover', eyebrow: '菜单栏和面板', h2: '菜单栏上的实时速率',
      p: '菜单栏分两行，上面是上传，下面是下载。点击打开面板，可以看到最近 60 秒的速率、正在用网的 App，以及今天、开机以来、全部的合计和排行。',
      bullets: [
        '「正在用网」固定显示 3 行，停止用网的 App 变灰并移到下方。',
        '面板可以固定，点击别处时不收起。',
        '菜单栏的速率可以显示或隐藏箭头。',
      ],
      alt: 'NetTick 的菜单栏面板：当前的上传和下载速率、最近 60 秒的曲线、正在用网的 App、今天各 App 的流量',
    },
    {
      image: 'rank30', eyebrow: '流量排行', h2: '每个 App 每天用了多少流量',
      p: '时间段可选今天、昨天、近 7 天、近 30 天、开机以来、全部，也可以选某一天。选中一个 App，右侧显示它每小时或每天的流量和各个进程。',
      bullets: [
        '点击表头按下载、上传或合计排序，依次切换为从大到小、从小到大、默认顺序。',
        '系统进程、代理和 VPN 的开销合并为「其他」，各行相加等于网卡的总量。',
        '开机后 NetTick 未运行的时段单独列为一行，「开机以来」的合计与网卡计数一致。',
      ],
      alt: '流量排行选了近 30 天：各 App 的下载、上传、合计，右侧是选中 App 每天的柱状图',
    },
    {
      image: 'curve', eyebrow: '速率曲线', h2: '最近 1 小时、24 小时的速率',
      p: '下载、上传各一条曲线。点击曲线上的某一刻，下方列出那一刻在用网的 App 及各自的速率。',
      alt: '速率曲线：最近 1 小时的下载和上传曲线，选中的一刻下方列出各 App 的速率',
    },
    {
      image: 'month', eyebrow: '月报', h2: '每月的合计和每天的流量',
      p: '包括本月合计、与上月同期的对比、每天的下载和上传，以及用量最多的 App，也可以查看之前的月份。',
      alt: '月报：本月合计、下载和上传，每天的柱状图，以及用量最多的 App',
    },
  ],
  more: {
    eyebrow: '其他功能', h2: '还有这些',
    cards: [
      ['bell', '新程序第一次联网时通知', '只通知，不拦截，可在设置中关闭。'],
      ['layers', '使用代理时不重复计数', '总速率只统计物理网卡，开启 TUN 模式的代理时不会重复计数。'],
      ['clock', '开机以来和全部', '「开机以来」取网卡从开机起的计数，「全部」从第一次运行算起。'],
      ['power', '开机时启动', '可在设置中开启，默认关闭。'],
      ['refresh', '自动更新', '每天检查一次，有新版本时发送通知，更新后自动重启。'],
      ['trash', '清除统计', '在设置的「数据」页清除全部统计，从零开始重新统计。'],
    ],
  },
  faq: {
    h2: '常见问题',
    items: [
      ['需要什么权限？', '<p>不需要额外权限。按 App 的统计来自系统的 NetworkStatistics 框架，总速率来自网卡计数。开启「新程序第一次联网时通知」后，系统会请求一次通知权限。</p>'],
      ['使用代理或 VPN 时，统计准确吗？', '<p>总速率只统计物理网卡，开启 TUN 模式的代理时不会重复计数。各 App 的流量照常按 App 记录，代理和 VPN 加密产生的额外流量计入「其他」。</p>'],
      ['「其他」是什么？', '<p>网卡总量减去各 App 记录到的量，主要是以系统账户运行的进程（如系统更新），以及代理和 VPN 加密产生的额外流量。macOS 不向普通 App 提供这些进程的连接信息，因此无法细分到具体进程。</p>'],
      ['数据存在哪里？会上传吗？', `<p>只存在本机：<code>${dataPath}nettick.sqlite</code>。</p><p>NetTick 只在检查更新时访问 GitHub，不上传任何数据。</p>`],
      ['支持 Intel 芯片的 Mac 吗？', '<p>目前只提供 Apple 芯片的安装包，需要 macOS 14 及以上。</p>'],
      ['0.2.6 及以前的版本为什么不能自动更新？', '<p>从 0.2.7 起更换了签名证书，旧版本的更新器不接受新证书签名的安装包。从本页下载并安装一次新版本，之后照常自动更新。</p>'],
      ['怎么卸载？', `<p>退出 NetTick，把它从「应用程序」移到废纸篓。统计数据在 <code>${dataPath}</code>，不再需要时一并删除。</p>`],
      ['收费吗？', '<p>免费，源码在 <a href="https://github.com/lifedever/NetTick">GitHub</a>，采用 MIT 许可。</p>'],
    ],
  },
  download: {
    h2: '下载 NetTick',
    lead: '免费、开源。适用于 Apple 芯片的 Mac，需要 macOS 14 及以上。',
    hint: '打开 DMG，把 NetTick 拖到「应用程序」文件夹。',
    allVersions: '所有版本',
    sponsorText: '如果 NetTick 对你有用，可以赞助支持作者。',
    sponsor: '赞助支持',
  },
  footer: { license: '© 2026 lifedever · MIT 许可', github: 'GitHub', releases: '所有版本', sponsor: '赞助支持' },
}
