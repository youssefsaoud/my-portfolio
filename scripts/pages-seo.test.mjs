import {test} from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {normalizeOrigin,decorate,pages,sitemap} from './pages-seo.mjs';
test('production origin rejects local, preview and placeholder origins',()=>{
 for(const v of ['http://localhost:4200','https://localhost','https://127.0.0.1','https://preview.project.pages.dev','https://example.invalid','https://project.pages.dev/path','https://user:pass@project.pages.dev'])assert.throws(()=>normalizeOrigin(v));
 assert.equal(normalizeOrigin('https://assigned-project.pages.dev/'),'https://assigned-project.pages.dev');assert.equal(normalizeOrigin(null),null);
});
test('each configured page gets matching canonical, social and structured URLs',()=>{
 const origin='https://assigned-project.pages.dev';for(const page of pages){const d=new JSDOM(decorate('<!doctype html><html><head></head><body><h1>Real content</h1></body></html>',page,origin)).window.document;assert.equal(d.querySelector('link[rel="canonical"]').href,origin+page.path);assert.equal(d.querySelector('meta[property="og:url"]').content,origin+page.path);assert.equal(d.querySelector('meta[name="robots"]').content,'index, follow');const graph=JSON.parse(d.querySelector('script[type="application/ld+json"]').textContent)['@graph'];assert.equal(graph.find(x=>x['@type']==='WebPage').url,origin+page.path);assert.equal(d.querySelector('h1').textContent,'Real content')}
 const xml=new JSDOM(sitemap(origin),{contentType:'text/xml'}).window.document;assert.equal(xml.querySelectorAll('url').length,pages.length);assert.deepEqual([...xml.querySelectorAll('loc')].map(x=>x.textContent),pages.map(p=>origin+p.path));
});
test('unknown origin never emits guessed canonical or structured page URLs',()=>{
 const d=new JSDOM(decorate('<html><head></head><body></body></html>',pages[0],null)).window.document;assert.equal(d.querySelector('link[rel="canonical"]'),null);assert.equal(d.querySelector('meta[property="og:url"]'),null);assert.equal(JSON.parse(d.querySelector('script[type="application/ld+json"]').textContent)['@graph'].find(x=>x['@type']==='WebPage').url,undefined);assert.equal(d.querySelector('meta[name="robots"]').content,'index, follow');
});
