const sections = [
  { key: 'frameworks', title: '框架选型', desc: '按项目场景选起步框架，再比较 API、工作流、存储、权限与检索方案。' },
  { key: 'ui', title: 'UI 样例', desc: '看界面效果，打开原作。' },
  { key: 'motion', title: '交互动效', desc: '播放动效原作，查看触发方式和交互过程。' },
  { key: 'charts', title: '图表库', desc: '试一试跨领域引用、技术布局和任务流向的画法。' },
  { key: 'cases', title: '项目案例', desc: '看看完整项目如何解决一个问题，挑出你的项目可以借用的设计。' }
];

const { frameworks: starterScenarios, ui: uiSamples, motion: motionSamples, charts: chartSamples } = playbookContent;
const architectureDecisions = playbookContent.architecture || [];
const visualReferences = playbookContent.references || [];
const featuredCases = [...(globalThis.playbookPrivateCases || []), ...playbookContent.cases];

// Older detail links are still usable from bookmarks.
const basicChartSamples = [
  { key: 'bar', name: '柱状图', group: 'compare', goal: '比较不同技术方向的项目数量', fields: ['技术方向', '项目数量'], scale: [0, 10, 20, 30], rows: [['检索', 28], ['分析', 21], ['数据', 14], ['协作', 9]], option: 'bar' },
  { key: 'line', name: '折线图', group: 'trend', goal: '观察每月提交量如何变化', fields: ['月份', '提交量'], scale: [0, 10, 20, 30], rows: [['1 月', 8], ['2 月', 13], ['3 月', 11], ['4 月', 20], ['5 月', 19], ['6 月', 27]], option: 'line' },
  { key: 'histogram', name: '直方图', group: 'distribution', goal: '查看请求耗时集中在哪个区间', fields: ['耗时区间（秒）', '请求数'], scale: [0, 10, 20, 30], rows: [['0–2', 8], ['2–4', 19], ['4–6', 28], ['6–8', 17], ['8–10', 7]], option: 'bar' },
  { key: 'scatter', name: '散点图', group: 'relation', goal: '观察文档数与核稿耗时的关系', fields: ['文档数', '耗时（分钟）'], scale: [0, 10, 20, 30], rows: [[3, 6], [6, 13], [8, 9], [11, 15], [13, 24], [16, 21], [19, 27]], option: 'scatter' },
];
