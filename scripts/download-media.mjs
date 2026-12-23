import { mkdir, readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const root = new URL('../public/', import.meta.url);
await mkdir(new URL('media/',root), {recursive:true});
const entries = JSON.parse(await readFile(new URL('../src/prompts.json',import.meta.url),'utf8'));
for (const {cover} of entries) {
  if (!/^\/media\/[\w-]+\.jpg$/.test(cover)) continue;
  const file = new URL(cover.slice(1),root);
  try {
    const local = await readFile(file).catch(e => {
      if (e.code !== 'ENOENT') throw e;
    });
    let bytes = local;
    if (!bytes) {
      const response = await fetch('https://pbs.twimg.com'+cover+'?name=large', {signal:AbortSignal.timeout(30000)});
      if (!response.ok) throw new Error(String(response.status));
      bytes = Buffer.from(await response.arrayBuffer());
    }
    const image = sharp(bytes);
    const {format,width,height} = await image.metadata();
    if (format !== 'jpeg') throw new Error('文件不是 JPEG');
    await image.stats();
    if (!local) await writeFile(file,bytes,{flag:'wx'});
    console.log(cover,width,height);
  } catch (error) {
    console.error(cover,error.cause?.code ?? error.message);
    process.exitCode = 1;
  }
}
