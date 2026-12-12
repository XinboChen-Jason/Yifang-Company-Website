const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');

export const projects = [
  {
    slug: 'order-scheduling',
    industry: '离散制造',
    title: '排产与订单协同',
    headline: ['从销售到车间，', '订单只录一次。'],
    description: '东莞一家连接器与线束制造商，把销售订单、物料齐套、排产与车间回执串在一起。计划员打开同一张单，就知道哪条线能开工、哪批料还要等。',
    teaser: '12 条产线共用一份订单记录。每单转排产从 150 分钟缩短到 10 分钟。',
    alt: '蓝色机械臂在输送线上夹取工业连接器',
    subject: '东莞 · 工业连接器与线束组件',
    duration: '23 周',
    result: ['订单转排产', '150 分钟', '10 分钟 / 单'],
  },
  {
    slug: 'custom-packaging',
    industry: '定制包装',
    title: '定制包装全域销售协同与智能决策中枢',
    headline: ['100 件起订，', '小单怎么接得划算？'],
    description: '广东一家集设计与生产于一体的包装企业，把核价、设计和转稿中反复做的工作变成可复用的规则。业务员报出价格时，也能告诉客户预计哪天完工。',
    teaser: '从礼盒设计到发货通知，四项人工耗时从每单 140 分钟缩短到 27 分钟。',
    alt: '蓝色礼盒的盒盖、内托和展开的刀版逐层分离',
    subject: '广东 · 纸制包装与礼品盒',
    duration: '19 周',
    result: ['四项人工耗时', '140 分钟', '27 分钟 / 单'],
  },
  {
    slug: 'chain-operations',
    industry: '连锁餐饮',
    title: '连锁经营全域协同与智能决策中枢',
    headline: ['百余家门店，', '哪一家需要先去？'],
    description: '广东一家中式快餐连锁企业，把收银、平台、库存和排班记录放到一起看。发现营业额下滑时，督导带着具体线索到店，处理结果回到总部看板。',
    teaser: '100 多家门店统一经营指标。从触发告警到干预完成，平均用时从 4.2 天缩短到 0.5 天。',
    alt: '三家蓝白雨棚的餐饮门店通过蓝色线路相连',
    subject: '广东 · 中式快餐直营与加盟',
    duration: '20 周',
    result: ['异常干预用时', '4.2 天', '0.5 天'],
  },
] as const;

export type Project = typeof projects[number];
export const projectUrl = (project: Project) => base + 'cases/projects/' + project.slug + '/';
