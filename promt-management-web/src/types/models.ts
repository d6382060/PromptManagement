export interface ModelInfo {
  id: string;
  name: string;
  vendor: string;
  color: string;
  icon: string;
}

export const MODEL_REGISTRY: ModelInfo[] = [
  {
    id: 'claude-opus-4',
    name: 'Claude Opus 4',
    vendor: 'Anthropic',
    color: '#D97706',
    icon: 'brain',
  },
  {
    id: 'claude-sonnet-4',
    name: 'Claude Sonnet 4',
    vendor: 'Anthropic',
    color: '#F59E0B',
    icon: 'brain',
  },
  {
    id: 'claude-fable-5',
    name: 'Claude Fable 5',
    vendor: 'Anthropic',
    color: '#EA580C',
    icon: 'sparkles',
  },
  {
    id: 'gpt-4o',
    name: 'GPT-4o',
    vendor: 'OpenAI',
    color: '#10A37F',
    icon: 'cpu',
  },
  {
    id: 'gpt-4-turbo',
    name: 'GPT-4 Turbo',
    vendor: 'OpenAI',
    color: '#059669',
    icon: 'cpu',
  },
  {
    id: 'gemini-2.5-pro',
    name: 'Gemini 2.5 Pro',
    vendor: 'Google',
    color: '#4285F4',
    icon: 'zap',
  },
  {
    id: 'gemini-2.5-flash',
    name: 'Gemini 2.5 Flash',
    vendor: 'Google',
    color: '#34A853',
    icon: 'zap',
  },
  {
    id: 'deepseek-v3',
    name: 'DeepSeek V3',
    vendor: 'DeepSeek',
    color: '#6366F1',
    icon: 'code',
  },
  {
    id: 'deepseek-r1',
    name: 'DeepSeek R1',
    vendor: 'DeepSeek',
    color: '#8B5CF6',
    icon: 'code',
  },
  {
    id: 'qwen-max',
    name: 'Qwen Max',
    vendor: 'Alibaba',
    color: '#EC4899',
    icon: 'cloud',
  },
  {
    id: 'llama-4',
    name: 'Llama 4',
    vendor: 'Meta',
    color: '#0668E1',
    icon: 'layers',
  },
  {
    id: 'mistral-large',
    name: 'Mistral Large',
    vendor: 'Mistral AI',
    color: '#F97316',
    icon: 'wind',
  },
];
