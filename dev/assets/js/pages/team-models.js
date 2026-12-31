export async function loadTeamModels(lang) {
  const response = await fetch(`/dev/locales/team/${lang}.json`, { cache: "no-cache" });
  if (!response.ok) throw new Error(`团队语言文件加载失败：${response.status}`);
  const copy = await response.json();
  return { copy, models: buildModels(copy) };
}

export function buildModels(copy) {
  const post = (key, agent, weight, options) => ({
    ...copy.roles[key], id: `role-${key}`, agent, weight, ...options
  });
  const stage = (key, tone, posts) => ({
    title: copy[key], subtitle: copy[key + "Sub"], tone, posts
  });
  const models = [
    {
      key: "china", accent: "#3145f4", metrics: ["86.4%", "4.8", "92.1%", "2m 46s"],
      stages: [
        stage("draft", "blue", [
          post("chancellor", "Claude 3.5 Sonnet", 16),
          post("drafter", "GPT-4o-mini", 8)
        ]),
        stage("review", "green", [
          post("reviewer", "o1-pro", 16),
          post("examiner", "o3-mini", 10)
        ]),
        stage("execute", "purple", [
          post("director", "GPT-4o", 18, { wide: true }),
          post("left", "Llama-3.3-70B", 10, { governs: "left" }),
          post("right", "Qwen-2.5-72B", 10, { governs: "right" })
        ])
      ],
      ministryGroups: [
        { key: "left", label: copy.left, items: [
          post("personnel", "Gemini", 2, { icon: "group", tone: "slate" }),
          post("finance", "GPT-4o", 2, { icon: "home", tone: "teal" }),
          post("rites", "Kimi", 2, { icon: "leaf", tone: "violet" })
        ] },
        { key: "right", label: copy.right, items: [
          post("defense", "Claude 3.5 Sonnet", 2, { icon: "shield", tone: "red" }),
          post("justice", "Unassigned", 2, { icon: "scale", tone: "brown" }),
          post("works", "Qwen-2.5-Coder-32B", 2, { icon: "hammer", tone: "amber" })
        ] }
      ]
    },
    {
      key: "rome", accent: "#8a61e8", metrics: ["78.2%", "6.8", "96.4%", "4m 18s"],
      stages: [
        stage("consuls", "blue", [
          post("consul-a", "Claude 3.5 Sonnet", 23),
          post("consul-b", "GPT-4o", 23)
        ]),
        stage("senate", "amber", [
          post("speaker", "Gemini 1.5 Pro", 16),
          post("senate", "Mixtral-8x22B", 10)
        ]),
        stage("tribune", "red", [
          post("tribune", "o3-mini", 28, { wide: true }),
          post("praetors", "Unassigned", 5),
          post("quaestors", "Unassigned", 5),
          post("aediles", "Unassigned", 5)
        ])
      ]
    },
    {
      key: "greece", accent: "#159c82", metrics: ["74.8%", "7.6", "88.7%", "3m 34s"],
      stages: [
        stage("citizens", "green", [
          post("quant", "Qwen-2.5-72B", 10),
          post("geopolitics", "Llama-3.3-70B", 10),
          post("design", "Claude 3.5 Haiku", 8),
          post("industry", "Gemini 1.5 Pro", 8)
        ]),
        stage("council", "green", [
          post("chair", "GPT-4o", 24)
        ]),
        stage("oversight", "blue", [
          post("archon", "o3-mini", 16),
          post("jury", "Phi-4", 12),
          post("generals", "Unassigned", 6)
        ])
      ]
    },
    {
      key: "egypt", accent: "#df8a22", metrics: ["91.6%", "3.2", "83.5%", "1m 52s"],
      stages: [
        stage("tier1", "amber", [
          post("pharaoh", "o1-pro", 30)
        ]),
        stage("tier2", "amber", [
          post("vizier", "Claude 3.5 Sonnet", 20),
          post("priest", "Gemini 1.5 Pro", 18)
        ]),
        stage("tier3", "amber", [
          post("scribe", "Llama-3.1-8B", 8),
          post("deputy", "GPT-4o-mini", 8),
          post("governors", "Claude 3.5 Haiku", 6)
        ]),
        stage("tier4", "amber", [
          post("tax", "Gemini", 4),
          post("temple", "GPT-4o-mini", 4),
          post("guard", "Llama 3", 4),
          post("artisan", "Qwen-2.5-Coder-32B", 4)
        ])
      ]
    }
  ];
  return models.map(model => {
    const { key, stages, ministryGroups = [] } = model;
    const posts = [...stages.flatMap(stage => stage.posts), ...ministryGroups.flatMap(group => group.items)];
    return {
      ...model, posts,
      stages: stages.map((stage, i) => ({ ...stage, index: i + 1 })),
      logo: `/dev/assets/img/civilization/${key}.png`,
      label: copy[key], subtitle: copy[key + "Title"],
      summaryEra: copy[key + "Era"], summaryDoctrine: copy[key + "Motto"], summaryBody: copy[key + "Body"]
    };
  });
}

// 只分配已启用岗位的模拟权重，按小数余数补齐到 100%。
export function decisionShares(weights) {
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  if (!total) return weights.map(() => 0);
  const shares = weights.map(weight => Math.floor(weight * 100 / total));
  const order = weights.map((weight, i) => ({ i, remainder: weight * 100 % total }))
    .sort((a, b) => b.remainder - a.remainder);
  const remaining = 100 - shares.reduce((sum, share) => sum + share, 0);
  for (const { i } of order.slice(0, remaining)) shares[i]++;
  return shares;
}
