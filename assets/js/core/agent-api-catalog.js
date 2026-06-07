export const AGENT_API_CATALOG = [
  {
    provider: "OpenAI",
    models: [
      { name: "o3-mini", shortName: "o3-mini", releasedAt: "2025-01-31", api: "", aliases: ["o3-mini · High Reasoning", "o3-mini - High Reasoning"] },
      { name: "o1-pro", shortName: "o1-pro", releasedAt: "2024-12-05", api: "" },
      { name: "GPT-4o-mini", shortName: "GPT-4o-mini", releasedAt: "2024-07-18", api: "" },
      { name: "GPT-4o", shortName: "GPT-4o", releasedAt: "2024-05-13", api: "" }
    ]
  },
  {
    provider: "Anthropic",
    models: [
      { name: "Claude 3.5 Haiku", shortName: "Claude Haiku", releasedAt: "2024-10-22", api: "" },
      { name: "Claude 3.5 Sonnet", shortName: "Claude 3.5", releasedAt: "2024-06-20", api: "" },
      { name: "Claude", shortName: "Claude", releasedAt: "2023-03-14", api: "" }
    ]
  },
  {
    provider: "Google",
    models: [
      { name: "Gemini 1.5 Pro", shortName: "Gemini 1.5 Pro", releasedAt: "2024-02-15", api: "" },
      { name: "Gemini", shortName: "Gemini", releasedAt: "2023-12-06", api: "" }
    ]
  },
  {
    provider: "DeepSeek",
    models: [
      { name: "DeepSeek", shortName: "DeepSeek", releasedAt: "2024-12-26", api: "" }
    ]
  },
  {
    provider: "Moonshot AI",
    models: [
      { name: "Kimi", shortName: "Kimi", releasedAt: "2023-10-09", api: "" }
    ]
  },
  {
    provider: "Perplexity",
    models: [
      { name: "Perplexity", shortName: "Perplexity", releasedAt: "2024-01-04", api: "" }
    ]
  },
  {
    provider: "Meta",
    models: [
      { name: "Llama-3.3-70B", shortName: "Llama 3.3", releasedAt: "2024-12-06", api: "" },
      { name: "Llama-3.1-8B", shortName: "Llama 3.1 8B", releasedAt: "2024-07-23", api: "" },
      { name: "Llama 3", shortName: "Llama 3", releasedAt: "2024-04-18", api: "" }
    ]
  },
  {
    provider: "Mistral AI",
    models: [
      { name: "Mixtral-8x22B", shortName: "Mixtral 8x22B", releasedAt: "2024-04-17", api: "" }
    ]
  },
  {
    provider: "Microsoft",
    models: [
      { name: "Phi-4", shortName: "Phi-4", releasedAt: "2024-12-12", api: "" }
    ]
  },
  {
    provider: "Alibaba Cloud",
    models: [
      { name: "Qwen-2.5-Coder-32B", shortName: "Qwen Coder 32B", releasedAt: "2024-11-12", api: "" },
      { name: "Qwen-2.5-72B", shortName: "Qwen 2.5 72B", releasedAt: "2024-09-19", api: "" }
    ]
  },
  {
    provider: "GitHub",
    models: [
      { name: "GitHub Copilot", shortName: "Copilot", releasedAt: "2023-03-22", api: "" }
    ]
  },
  {
    provider: "Unassigned",
    models: [
      { name: "Unassigned", shortName: "未分配", releasedAt: "0000-00-00", api: "" }
    ]
  }
];
