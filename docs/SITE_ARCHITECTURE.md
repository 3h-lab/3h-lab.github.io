# 信息架构
## 研究图渐进增强
静态页面以 a[data-figure] 链接原图。app.js 在有入口的页面按需加载 pages/figure-viewer.js，共用原生对话框。四语内容取自 figures；首页换图同步替换目标，技术转移图注由静态生成和运行时共用同一语言数据。

更新语言、研究记录或模板后，按顺序执行 node scripts/first-screen.mjs --write、node scripts/static-pages.mjs --write 和 node --test tests/*.test.mjs。脚本仅在维护时运行，发布仍为 GitHub Pages 静态文件。static-pages.mjs 读取 CNAME，生成站点地图、公开页分享信息和结构化数据；access、dashboard、404、search 明确排除。新增工具页先确定是否需要排除。保留 data-render 和对应结束标记，生成区不得手改。
14 个内页的标题和目录由 scripts/first-screen.mjs 读取四语资源生成。修改相关文案后执行 node scripts/first-screen.mjs --write，然后运行 node --test tests/*.test.mjs。正文仍由原有页面模块负责。
首页静态英文首屏兼作无脚本回退。index.html 中仅预置另外三种语言的标题、方法、栏目和第一张案例，语言参数优先于本地偏好。更改 locales 的 home.focus 或 home.hero 时同步首屏，运行 tests/home.test.mjs。正文不以脚本观察滚动位置作为显示条件。
方向的主链接及延伸阅读由 tracks.json 提供，保留原始 id 与顺序。实验条目直接指向 transfer-water 和 transfer-imaging 等案例。研究笔记以 revised 表示修订时间，不能在工作台中当成原始事件日期。
共用页脚在 core/framework.js，每个入口只保留一个 data-site-footer。山形背景仅在 961px 以上使用。pages/search.js 按需构建检索索引，和出版目录共用 core/search-text.js。全站搜索使用 q 和 type 公开查询参数；工作台独立保留私有检索词，不同步到地址栏。
活动和演讲复用 renderEditorialList，reference 指向主办方资料或正式摘要，href 指向站内阅读。活动类别用稳定的 group 参数，支持 data、industry、policy；直达条目优先于分类。首页、工作台、研究路径和搜索共用原始标识。
页头结构由 app.js 生成，core/navigation.js 统一处理主导航与语言菜单的开合、键盘和焦点。栏目菜单顺序由各语种 nav 的键顺序决定，需与正文一致。History 的路径归入创始人入口。更新公共资源引用后运行 node --test tests/*.test.mjs。
Team 和搜索按需加载 assets/js/pages/team-models.js 及 locales/team/{语言}.json。team.js 只在 Team 页面负责布局、模型选择、键盘与定位。#team-tab-文明标识、#team-org-panel-文明标识和 #role-岗位标识可直接访问。岗位标识不得随翻译改变。
History 的研究经历由 pages/research-path.js 提供统一顺序、年份、链接及标志，语言文件提供文字。搜索结果指向 #path-节点名，#history-path 与 #history-tech 为原有章节入口。
现有 17 个根页面与 17 个 SDG 文件。路径保持不变，以下为目标阅读关系，不代表链接已全部上线。

- index → history → publications / library：从实验到证据。
- index → hedge → tracks → experiments → notes：从应用条件到分析方法。
- index → horizon → sdg/1…17 → 相关研究：从情景到可检验的问题。
- about → team：平台边界与人的责任；news → talks：事件与演讲材料。
- search、404 提供找回路径；access → dashboard 为公开阅读工作台，非身份验证。资料直接链接站内来源，标签页会话存储只存收藏标识，退出清除。检索词保留在页面历史状态，不加入网址。

## 专题
四份 locales 中的 sdg.questions 维护研究设计；pages/goals.js 定义 17 项标题、编号、对照文件和路径，首页、专题与搜索按需加载。只有专题读取 pages/sdg.js 和 locales/sdg/{语言}.json 的范围与指标简述，补充数据不可用时仍显示基础设计、目标链接和目录。搜索支持完整指标编号。

## 当前实现
HTML 的 data-page 交给 assets/js/app.js；公共框架在 core/framework.js，首页、论文与工作台按需加载 pages 模块。首页案例由 home.hero 与 pages/home.js 配对，第一项同步维护 index.html 的英文静态内容。首页时间线与 History 共用 researchPath。搜索依赖八类集合，未包含全部页面。History 的专利文献取自 heritage-library；水传输精选复用 publications 中 collection 为 fuel-cell-water 的条目。搜索直达 publications.html#pub-XXX，保持编号稳定。专利记录通过 ?records=patent#公开号 定位，荣誉使用独立的 honors 参数。
