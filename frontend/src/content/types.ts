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
  | { example: { situation: string; answer: string; why: string } }
  /** Same example in several languages; the chosen tab is remembered. */
  | { tabs: { label: string; code: string }[]; title: string }
  /** Before (bad) and after (good), optionally in several languages. */
  | { diff: { variants: { label: string; bad: string; good: string }[]; note?: string }; title: string }
  /** Numbered transcript of messages or events, with a note on each critical step. */
  | { trace: { who: string; body: string; note?: string }[]; title: string }
  /** Exam-style question: the student picks an option and then sees why each one is right or wrong. */
  | { scenario: { setup: string; question: string; answer: number; options: { text: string; why: string }[] } }
  /** Reflection question with a hidden answer. */
  | { check: { q: string; a: string } }
  /** Related topic ids, such as '1.4'. */
  | { see: string[] };
export type Topic = { id: string; title: string; priority: 'high' | 'medium' | 'low'; summary: string; blocks: Block[] };
export type DomainContent = { domain: number; intro: string; mantra: string; topics: Topic[] };
