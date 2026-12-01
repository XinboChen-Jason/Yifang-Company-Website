// Public copy edited solely from the owner-supplied company/scenario PDF, pp. 1–19.
export const site = {
  brand:'易方 / MODUS',title:'易方 MODUS — 把复杂，做成可运行的系统。',
  slogan:'把复杂，做成可运行的系统。',englishSlogan:'COMPLEXITY, DONE RIGHT.',
  description:'易方 Modus 是面向企业的数字化与 AI 交付服务商，连接流程、软件、数据与智能体，交付可运行、可验收、可演进的系统。',
  positioning:'企业 AI 与智能体 · 定制软件与平台 · 数据与系统集成',
  navigation:[{label:'首页',path:'',id:'home'},{label:'业务能力',path:'capabilities/',id:'capabilities'},{label:'场景案例',path:'cases/',id:'cases'},{label:'合作方式',path:'approach/',id:'approach'},{label:'关于易方',path:'about/',id:'about'}],
  hero:{label:'企业 AI 与智能体 · 定制软件与平台',heading:['把复杂，','做成可运行的系统。'],intro:'从业务现场出发，为每一家企业重新梳理流程，再把流程建成可持续运行、可验收、可演进的系统。'},
  about:'易方 Modus 是面向企业的数字化与 AI 交付服务商。立足深圳 / 大湾区，围绕企业真实的工作方式，连接流程、软件、数据与智能体，交付能进生产、能验收、能交接的系统。',
  philosophy:'MODUS，拉丁语中的「方法 / 方式」。我们相信，复杂问题的答案是一套可复用的方法。',
  contactPlaceholder:'联系方式即将更新',
  commitments:[
    {title:'交付闭环，而非软件堆砌',description:'交付真正跑起来的结果，覆盖梳理、建设、上线与运行。'},
    {title:'先数据化，后智能化',description:'流程先跑通，口径先统一，数据先沉淀，再叠加 AI。'},
    {title:'轻量切入，不绑架客户',description:'先打通一个真实卡点，见效后再扩展。客户始终掌握主动权。'},
  ],
  team:{heading:['研发 × 交付，','两条主线协同。'],intro:'软硬件能力与工程化落地互补，构成把数字化与智能化方案推向产业现场的能力基础。',members:[
    {name:'陈欣博',position:'创始人',role:'软件与 AI 研发负责人',english:'SOFTWARE & AI',biography:['曾于爱立信（Ericsson）担任云无线接入网（Cloud RAN）5G 基带调度算法研发项目负责人，参与下一代云原生基带调度方案及 AI 原生基带调度方案架构设计。','在大规模、高可靠工业级 AI 系统研发方面积累深厚，具备连续创业与商业化落地经验。']},
    {name:'王晨晖',position:'联合创始人',role:'硬件与交付负责人',english:'HARDWARE & DELIVERY',biography:['曾任职神州高铁，负责智能监测设备工程交付，主导系统从方案设计到现场运行。','具备硬件与电气设备研发背景，经历横跨教育、互联网平台运营与智能制造，擅长将现场问题转化为可实施的交付方案。']},
  ]},
};
export const capabilities=[
  {title:'业务流程与规划',english:'STRATEGY',points:['业务访谈与流程梳理','需求拆解与优先级','原型范围与实施路线','验收口径与交付边界']},
  {title:'产品与体验设计',english:'EXPERIENCE',points:['信息架构与任务流程','界面与交互体验','原型验证与可用性优化','组件规范与设计系统']},
  {title:'定制软件与平台',english:'SOFTWARE',points:['企业网站与 Web 应用','业务管理与协作系统','权限与审批流程','现有系统升级与改造']},
  {title:'AI 与业务自动化',english:'AI & AGENT',points:['企业知识库与智能检索','AI 助手与业务智能体','文档处理与流程编排','人工复核与权限边界']},
  {title:'数据与系统连接',english:'DATA',points:['数据结构与质量规则','接口整合与系统连接','数据清洗与迁移','业务指标与可视化']},
  {title:'工程交付与演进',english:'DELIVERY',points:['技术架构与实现规划','测试验证与验收支持','部署、文档与操作交接','持续迭代与性能优化']},
];
export const stack=[
  {level:'L5',title:'场景与岗位应用',english:'SCENARIO',items:['订单转排产与齐套','工业知识资产沉淀','设备运维与维修闭环','园区安全与应急协同','经营决策与指标联查','跨部门事项协同督办','质量追溯与缺陷分析','能耗与低碳策略管理']},
  {level:'L4',title:'智能体编排与协同',english:'AGENT',items:['任务编排','多智能体协同','人机复核节点','异常兜底与回滚','工具调用']},
  {level:'L3',title:'模型与知识能力',english:'MODEL',items:['模型接入与评测','RAG 知识库','业务规则与本体','提示与技能包','评测集']},
  {level:'L2',title:'数据与系统集成',english:'DATA',items:['数据治理与口径','接口 / MCP 连接','ERP · CRM · OA · MES','权限与字段级管控']},
  {level:'L1',title:'基础设施与部署',english:'INFRA',items:['私有化 / 混合云','本地机房与离线运行','模型网关','日志与备份','信创适配']},
];
export const governance=['安全合规','统一运营','质量审计','全链路可观测','持续迭代'];
export const criteria=[{title:'高频',text:'每天或每周重复发生，不是一次性任务。'},{title:'有标准',text:'输出质量可以被比较、检查和验收。'},{title:'有资料',text:'有产品、流程、话术、历史案例或数据可接入。'},{title:'可衡量',text:'效率、成本、准确率、响应时长能被量化。'},{title:'可嵌入',text:'能进入业务流程，而不是停在单次演示。'},{title:'可复用',text:'跑通后能复制到相似岗位、门店或部门。'}];
export const delivery=[
  {title:'业务诊断',description:'进入真实业务现场，访谈岗位角色，梳理流程、输入、输出与卡点。',output:'现状流程图 · 痛点清单 · 数据与环境盘点',gate:'场景是否值得做'},
  {title:'场景定义',description:'选定切口，明确边界、例外与人工复核点，建立 ROI 假设与验收口径。',output:'场景卡 · 指标字典 · 评测集草案',gate:'数据与系统是否可接'},
  {title:'方案与原型',description:'确定数据模型、系统边界、软件与人的分工，做出可点击、可讨论的原型。',output:'方案与架构图 · 原型 · 权限设计',gate:'口径与分工是否确认'},
  {title:'建设与集成',description:'开发软件、智能体与连接器，接入存量系统，完成单元测试与回归用例。',output:'可运行版本 · 测试记录 · 部署脚本',gate:'功能与异常是否覆盖'},
  {title:'上线验证',description:'灰度切流，与原有方式做对照，核对指标、异常兜底与审计链路。',output:'验收报告 · 运行基线 · 问题闭环表',gate:'指标是否达标'},
  {title:'运营与演进',description:'监控运行、知识回流、定期迭代，并把运维与迭代能力移交给客户。',output:'运维手册 · 迭代机制 · 资产移交清单',gate:'能否独立运行与交接'},
];
export const engagement=[
  {title:'场景试点',english:'PILOT',points:['选定一个高频卡点','短周期验证价值','输出可核对的指标','见效后再决定是否扩展'],fit:'首次尝试 AI 落地'},
  {title:'场景包',english:'SCENE PACK',points:['复用成熟组件与模板','按客户口径做配置','复制到相似岗位 / 部门','统一评测与运维标准'],fit:'多部门规模复制'},
  {title:'企业专属系统',english:'ENTERPRISE',points:['端到端定制与集成','私有化 / 本地部署','权限、审计与安全基线','与存量系统深度打通'],fit:'核心业务流程重构'},
  {title:'长期陪跑',english:'PARTNERSHIP',points:['运行监控与持续迭代','知识资产定期更新','新场景滚动评估','能力逐步移交客户'],fit:'已上线、要持续演进'},
];
export const disciplines=[{title:'指标先于开发',text:'立项即确定验收口径与对照基线，避免用功能上线替代业务结果。'},{title:'评测集与回归',text:'模型、提示词与知识库变更都过回归用例，效果退化可发现、可回滚。'},{title:'人工复核与权限边界',text:'关键业务判定保留人工终审，按角色做字段级授权。'},{title:'全链路留痕',text:'输入、检索来源、生成结果、写回动作与复核记录全部可审计、可追溯。'},{title:'数据主权',text:'支持私有化、本地机房与离线运行，核心业务数据不出域、不用于无关用途。'},{title:'诚实的能力边界',text:'明确说明模型不知道什么、做不到什么，用真实业务反馈修正方案。'}];
