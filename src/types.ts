export type FieldType = 'text' | 'email' | 'number' | 'date';
export type Field = { key: string; label: string; type: FieldType; required: boolean; format?: string };
export type Template = { id: string; name: string; description: string; icon: string; fields: Field[] };
export type ValidationIssue = { key: string; kind: 'missing' | 'invalid' | 'conflict'; message: string };
