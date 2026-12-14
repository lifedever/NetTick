// English copy for the website, one-to-one with zh.mjs. The app's interface is Chinese only; the FAQ says so.
const dataPath = '~/Library/Application Support/com.lifedever.NetTick/'

export default {
  lang: 'en',
  path: 'en/',
  title: 'NetTick — Network monitor for the macOS menu bar',
  description: 'NetTick shows live upload and download speeds in the menu bar and records how much data each app uses every day. Free and open source, for Macs with Apple silicon.',
  nav: { features: 'Features', faq: 'FAQ', sponsor: 'Sponsor', download: 'Download', label: 'Main', footerLabel: 'Footer', langLabel: 'Language', langCurrent: 'English' },
  hero: {
    pill: 'Free · Open source',
    h1: 'Network monitor for the <span class="nowrap">macOS menu bar</span>',
    lead: 'Live upload and download speeds in the menu bar, and a daily record of how much data each app uses.',
    download: 'Download NetTick',
    source: 'View source',
    meta: 'Apple silicon · macOS 14 or later',
    versionFormat: 'Version {v} · ',
    wechat: 'Downloads don’t work inside WeChat. Tap ··· in the top right and open this page in your browser.',
    alt: 'NetTick main window showing traffic by app: today’s download, upload and total for each app, with the selected app’s hourly usage on the right',
  },
  points: [
    ['Live speed', 'Updates every second'],
    ['Per app', 'Helpers count toward the app'],
    ['No extra permissions', 'No changes to network settings'],
    ['Data stays on your Mac', 'Only update checks go to GitHub'],
  ],
  features: [
    {
      id: 'features', image: 'popover', eyebrow: 'Menu bar and panel', h2: 'Live speed in the menu bar',
      p: 'Two lines in the menu bar: upload on top, download below. Click to open a panel with the last 60 seconds of speed, the apps using the network right now, and totals and rankings for today, since startup and all time.',
      bullets: [
        '“Active now” always shows 3 rows. Apps that stop using the network turn gray and move down.',
        'Pin the panel to keep it open when you click elsewhere.',
        'Show the menu bar speed with or without arrows.',
      ],
      alt: 'NetTick menu bar panel: current upload and download speed, a 60-second chart, apps using the network now, and today’s usage by app',
    },
    {
      image: 'rank30', eyebrow: 'Traffic by app', h2: 'How much data each app uses, every day',
      p: 'Choose today, yesterday, the last 7 or 30 days, since startup, all time, or a single day. Select an app to see its hourly or daily usage and its processes on the right.',
      bullets: [
        'Click a column header to sort by download, upload or total: largest first, then smallest first, then the default order.',
        'System processes and proxy or VPN overhead are grouped as “Other”, so the rows add up to the network interface total.',
        'Time after startup when NetTick wasn’t running gets its own row, so the “since startup” total matches the interface counters.',
      ],
      alt: 'Traffic by app for the last 30 days: download, upload and total for each app, with the selected app’s daily bars on the right',
    },
    {
      image: 'curve', eyebrow: 'Speed chart', h2: 'Speed over the last hour or 24 hours',
      p: 'One line for download and one for upload. Click a point on the chart to list the apps that were using the network at that moment, with their speeds.',
      alt: 'Speed chart for the last hour, with the apps active at the selected moment listed below',
    },
    {
      image: 'month', eyebrow: 'Monthly report', h2: 'Monthly totals and daily usage',
      p: 'The month’s total, a comparison with the same period last month, daily download and upload, and the apps that used the most data. Earlier months are available too.',
      alt: 'Monthly report: the month’s total, download and upload, daily bars, and the apps that used the most data',
    },
  ],
  more: {
    eyebrow: 'More', h2: 'Also included',
    cards: [
      ['bell', 'Notifications for new programs', 'A notification the first time a program connects to the network. Nothing is blocked. Can be turned off in Settings.'],
      ['layers', 'No double counting with proxies', 'Total speed only counts physical network interfaces, so a proxy in TUN mode isn’t counted twice.'],
      ['clock', 'Since startup and all time', '“Since startup” uses the interface counters since boot. “All time” starts from NetTick’s first run.'],
      ['power', 'Open at login', 'Turn it on in Settings. Off by default.'],
      ['refresh', 'Automatic updates', 'Checks once a day and sends a notification when a new version is out. Restarts after updating.'],
      ['trash', 'Reset statistics', 'Clear all statistics on the Data page in Settings and start again from zero.'],
    ],
  },
  faq: {
    h2: 'FAQ',
    items: [
      ['Is the interface available in English?', '<p>Not yet. The app’s interface is in Chinese.</p>'],
      ['What permissions does it need?', '<p>No extra permissions. Per-app statistics come from the system’s NetworkStatistics framework, and total speed comes from the network interface counters. If you turn on notifications for new programs, macOS asks for notification permission once.</p>'],
      ['Are the numbers accurate with a proxy or VPN?', '<p>Total speed only counts physical network interfaces, so a proxy in TUN mode isn’t counted twice. Traffic is still recorded per app; the extra traffic from proxy and VPN encryption goes into “Other”.</p>'],
      ['What is “Other”?', '<p>The interface total minus what was recorded for individual apps: mostly processes running under system accounts (such as software updates) and the extra traffic from proxy and VPN encryption. macOS doesn’t give regular apps connection details for those processes, so they can’t be broken down further.</p>'],
      ['Where is my data stored? Is anything uploaded?', `<p>Only on your Mac: <code>${dataPath}nettick.sqlite</code>.</p><p>NetTick only connects to GitHub to check for updates and never uploads any data.</p>`],
      ['Does it support Intel Macs?', '<p>Only an Apple silicon build is available. It requires macOS 14 or later.</p>'],
      ['Why can’t 0.2.6 or earlier update automatically?', '<p>Version 0.2.7 switched to a new signing certificate, and the updater in older versions doesn’t accept packages signed with it. Download and install the new version from this page once. Automatic updates work as usual after that.</p>'],
      ['How do I uninstall it?', `<p>Quit NetTick and move it from Applications to the Trash. Statistics are stored in <code>${dataPath}</code>. Delete that folder too if you no longer need them.</p>`],
      ['Is it free?', '<p>Yes. The source code is on <a href="https://github.com/lifedever/NetTick">GitHub</a> under the MIT license.</p>'],
    ],
  },
  download: {
    h2: 'Download NetTick',
    lead: 'Free and open source. For Macs with Apple silicon running macOS 14 or later. The interface is in Chinese.',
    hint: 'Open the DMG and drag NetTick to the Applications folder.',
    allVersions: 'All versions',
    sponsorText: 'If NetTick is useful to you, you can support the author.',
    sponsor: 'Sponsor',
  },
  footer: { license: '© 2026 lifedever · MIT License', github: 'GitHub', releases: 'All versions', sponsor: 'Sponsor' },
}
