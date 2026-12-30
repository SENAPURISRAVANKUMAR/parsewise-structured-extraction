import type { Field, ValidationIssue } from './types';
const clean = (s:string) => s.trim().replace(/[.\s]+$/,'');
function labeled(text:string, patterns:RegExp[]):string {
 for(const pattern of patterns){ const m=text.match(pattern); if(m?.[1]) return clean(m[1]); }
 return '';
}
function infer(field:Field,text:string,templateId:string):string {
 const t=text;
 const label=field.label.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const byLabel=labeled(t,[new RegExp(`(?:^|\\n)\\s*${label}\\s*[:—-]\\s*([^\\n]+)`,'i'),new RegExp(`\\b${label}\\s+is\\s+([^\\n.]+)`,'i')]);
 if(byLabel)return byLabel;
 const key=field.key;
 if(key==='email') return t.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0]||'';
 if(key==='phone') return t.match(/(?:\+?\d[\d ().-]{7,}\d)/)?.[0]||'';
 if(key.includes('date')||field.type==='date') return t.match(/\b(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+\d{1,2},?\s+\d{4}\b|\b\d{4}-\d{2}-\d{2}\b/i)?.[0]||'';
 if(key==='total') return t.match(/(?:total|amount due)\s*[:$]?\s*\$?([\d,]+(?:\.\d{2})?)/i)?.[1]||'';
 if(key==='invoice_number') return t.match(/(?:invoice\s*(?:number|#|no\.?)?)\s*[:#-]?\s*([A-Z0-9-]+)/i)?.[1]||'';
 if(key==='ticket_id') return t.match(/(?:ticket\s*(?:id|#|number))\s*[:#-]?\s*([A-Z0-9-]+)/i)?.[1]||'';
 if(key==='full_name'||key==='customer_name') return labeled(t,[/(?:name|customer)\s*[:—-]\s*([^\n]+)/i]);
 if(key==='company') return labeled(t,[/(?:company|organization)\s*[:—-]\s*([^\n]+)/i]);
 if(key==='meeting_title') return clean(t.split(/\r?\n/)[0]||'');
 if(key==='attendees') return labeled(t,[/(?:attendees|participants)\s*[:—-]\s*([^\n]+)/i]);
 if(key==='decisions') return labeled(t,[/(?:decisions?|agreed|decided)\s*[:—-]?\s*([^\n]+)/i]);
 if(key==='action_items') return labeled(t,[/(?:action items?|next steps?)\s*[:—-]\s*([^\n]+)/i]);
 if(key==='issue') return labeled(t,[/(?:issue|problem|summary)\s*[:—-]\s*([^\n]+)/i]);
 if(key==='priority') return labeled(t,[/(?:priority)\s*[:—-]\s*([^\n]+)/i]);
 if(templateId==='contact'&&field.type==='text') return '';
 return '';
}
export function extract(text:string,fields:Field[],templateId:string):Record<string,string>{return Object.fromEntries(fields.map(f=>[f.key,infer(f,text,templateId)]));}
export function validate(values:Record<string,string>,fields:Field[],source:string):ValidationIssue[]{
 const issues:ValidationIssue[]=[];
 for(const f of fields){const value=(values[f.key]||'').trim(); if(f.required&&!value)issues.push({key:f.key,kind:'missing',message:'Required value was not found in the source.'});
  if(value&&f.type==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))issues.push({key:f.key,kind:'invalid',message:'This value does not match the email format.'});
  if(value&&f.type==='number'&&!/^[-+]?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(value))issues.push({key:f.key,kind:'invalid',message:'This value does not match the number format.'});
  if(value&&f.type==='date'&&!(/\b\d{4}-\d{2}-\d{2}\b|\b(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+\d{1,2},?\s+\d{4}\b/i.test(value)))issues.push({key:f.key,kind:'invalid',message:'Use a date found in the source, such as Apr 18, 2025.'});
  if(value){const escaped=f.label.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');const matches=[...source.matchAll(new RegExp(`(?:^|\\n)\\s*${escaped}\\s*[:—-]\\s*([^\\n]+)`,'ig'))].map(m=>m[1].trim());if(matches.length>1&&new Set(matches).size>1)issues.push({key:f.key,kind:'conflict',message:`The source contains conflicting ${f.label.toLowerCase()} values.`});}
 }
 return issues;
}
