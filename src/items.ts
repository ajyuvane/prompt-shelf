import { existsSync } from 'node:fs';
import data from './prompts.json';


type Entry = {
  title?:string; type:string; prompt:string; author:string; time:string; url:string;
  cover?:string; video?:string; needsGeneration?:boolean;
};
const available = (path?:string) => path?.startsWith('/media/') && existsSync('public'+path);
const counts = new Map<string,number>();
export const items = (data as Entry[])
  .map(entry => {
    const id = entry.url.match(/\/status\/(\d+)/)?.[1];
    if (!id) throw new Error("Missing tweet ID in " + entry.url);
    const count = (counts.get(id) ?? 0) + 1;
    counts.set(id, count);
    return {...entry, slug: count === 1 ? id : id + '-' + count};
  })
  .filter(p => !p.needsGeneration && (p.type==='text' || (available(p.cover) && (p.type==='image' || available(p.video)))))
  .sort((a,b) => Date.parse(b.time) - Date.parse(a.time));
