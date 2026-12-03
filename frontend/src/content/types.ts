// Study material is plain data. Text accepts `code` and **bold**.
export type Block =
  | { p: string }
  | { h: string }
  | { list: string[] }
  | { key: string }
  | { trap: string }
  | { tip: string }
  | { note: string }
  | { code: string; title: string }
  | { table: string[][] }
  | { flow: string[]; title: string; loop?: string }
  | { hub: { center: string; spokes: [string, string][] }; title: string }
  | { layers: [string, string][]; title: string }
  | { tree: [string, string][]; title: string }
  | { versus: { bad: string[]; good: string[] } }
  | { example: { situation: string; answer: string; why: string } };
export type Topic = { id: string; title: string; priority: 'high' | 'medium' | 'low'; summary: string; blocks: Block[] };
export type DomainContent = { domain: number; intro: string; mantra: string; topics: Topic[] };
