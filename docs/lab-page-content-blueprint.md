# lab.h-xu.com 页面内容蓝图

## 1. 首页 Home 内容蓝图

### Hero

第一屏必须在 5 秒内回答三个问题：

- 谁：3H Lab 是由 Hong Xu 发起的个人虚拟实验室，而不是泛泛的个人主页或公司官网
- 做什么：把能源材料、工业转化、政策治理与 AI 知识系统连接成可执行的研究框架
- 为什么值得看：它同时提供研究证据、跨机构路径、实验项目和可持续更新的知识基础设施

推荐首屏信息层级：

- 主标语：`3H Lab`
- 副标题：`A virtual lab for clean energy systems, industrial translation, and AI-native sustainability knowledge.`
- 中文表达：`一个连接清洁能源系统、产业转化与 AI 可持续知识基础设施的个人虚拟实验室。`
- 主按钮：进入 Tracks，帮助访问者理解研究主线
- 次按钮：查看 Experiments，帮助访问者看到可验证的项目与案例
- 第三入口：Access 只作为轻量入口，不在第一屏过度强调后台属性
- 辅助标识：`PEK → CDG → HAM → MUC → ZRH → Global Transition`

首屏避免事项：

- 不把 Hero 写成简历摘要
- 不把第一屏做成纯图片轮播而缺少明确主张
- 不过早强调登录、私密文件或 dashboard
- 不堆叠太多研究关键词，最多保留 3 个方向标签

### Current Focus

- 当前重点研究主题 1
- 当前重点研究主题 2
- 当前重点研究主题 3

### Research Tracks

- 6 条主线标题
- 每条主线一句解释

### Spotlight Experiments

- 代表性项目 3 项
- 每项包含缩略图、标题、摘要、标签

### Global Path

- 城市节点
- 机构节点
- 成果节点

### Latest Notes / Talks

- 最新 3 篇研究笔记
- 最近 3 个演讲或活动

### Final CTA

- 合作入口
- 私密访问入口

---

## 2. About 页面内容蓝图

### Intro

- 一段 60 到 100 词的短引言

### Biography 分段

- Academic Foundations
- Industrial Translation
- Global Policy Engagement
- Digital Sustainability Vision

### Key Facts

- 15 papers
- 5 patents
- 48h research campaigns
- invited talks

### Timeline

- 学习经历
- 研究机构
- 企业合作
- 国际组织

---

## 3. Tracks 页面内容蓝图

每个 Track 建议配置字段：

```json
{
  "id": "clean-energy-systems",
  "order": 1,
  "title": "Clean Energy Systems",
  "subtitle": "从材料、器件到系统效率与转型路径",
  "summary": "聚焦氢能、燃料电池、能源系统效率与低碳工业转型。",
  "keywords": ["Hydrogen", "Fuel Cells", "Efficiency"],
  "relatedExperiments": [],
  "relatedNotes": [],
  "relatedResources": []
}
```

---

## 4. Access 页面内容蓝图

### 左侧说明区

- 访问用途说明
- 数据保护说明
- 如无账号的联系方法

### 右侧表单区

- username label
- password label
- sign in button
- request access link

---

## 5. Dashboard 页面内容蓝图

### 顶部

- welcome title
- role label
- last sync

### 信息块

- selected KPIs
- latest updates
- accessible resources
- downloads
- account scope

### 文件区字段

- file title
- type
- updated at
- permission
- action
