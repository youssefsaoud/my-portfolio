import {JSDOM} from 'jsdom';
export const pages=[
 {path:'/',file:'index.html',image:{src:'/assets/og-image-home-v2.png',width:2400,height:1254,alt:'Youssef Saoud, Java Full Stack Developer: Spring Boot, Angular'},title:'Youssef Saoud: Java Full Stack Developer | Spring Boot, Angular',description:'Java full stack developer working with Spring Boot, Angular and PostgreSQL. Projects and engineering notes by Youssef Saoud.'},
// Case-study titles and descriptions: keep in step with src/app/case-study-seo.ts.
 {path:'/work/orqestra/',file:'work/orqestra/index.html',type:'article',title:'Orqestra case study: role-scoped B2B workflows | Youssef Saoud',description:'How Orqestra coordinates projects, vendors and quotations with Spring Boot, Angular and PostgreSQL, and how invitation acceptance stays safe under concurrent requests.'},
 {path:'/work/ecommerce-checkout/',file:'work/ecommerce-checkout/index.html',type:'article',title:'E-Commerce checkout case study: no overselling | Youssef Saoud',description:'A Spring Boot and PostgreSQL checkout that locks cart and product rows in a fixed order, so two buyers can never both buy the last unit.'},
 {path:'/work/dev-job-radar/',file:'work/dev-job-radar/index.html',type:'article',title:'Dev Job Radar case study: deduplicated job alerts | Youssef Saoud',description:'A Python CLI that scrapes job boards, normalizes listings, removes duplicates by source ID and content, and scores them with clear rules.'},
];
export function normalizeOrigin(value){
 if(!value)return null;
 const u=new URL(value);
 if(u.protocol!=='https:'||u.username||u.password||u.port||u.pathname!=='/'||u.search||u.hash||u.hostname==='localhost'||u.hostname.endsWith('.localhost')||u.hostname.endsWith('.invalid')||u.hostname.endsWith('.example')||!u.hostname.includes('.')||/^\d+\.\d+\.\d+\.\d+$/.test(u.hostname))throw new Error('Use the actual assigned public HTTPS production origin, with no path or placeholder domain.');
 if(u.hostname.endsWith('.pages.dev')&&u.hostname.split('.').length!==3)throw new Error('Use the permanent Pages production host, not a preview deployment host.');
 return u.origin;
}
// Pages without their own card share the Orqestra dashboard image.
const defaultImage={src:'/assets/og-image.jpg',width:1200,height:630,alt:'Orqestra dashboard, a Spring Boot and Angular project by Youssef Saoud'};
export function decorate(html,page,origin){
 const dom=new JSDOM(html),d=dom.window.document;
 d.title=page.title;
 const meta=(key,value,property=false)=>{let m=d.querySelector(`meta[${property?'property':'name'}="${key}"]`);if(!m){m=d.createElement('meta');m.setAttribute(property?'property':'name',key);d.head.append(m)}m.content=value};
 meta('description',page.description);meta('robots','index, follow');
 meta('og:type',page.type??'website',true);meta('og:site_name','Youssef Saoud',true);meta('og:title',page.title,true);meta('og:description',page.description,true);meta('twitter:card','summary_large_image');meta('twitter:title',page.title);meta('twitter:description',page.description);
 for(const el of d.querySelectorAll('link[rel="canonical"],meta[name="production-origin"],meta[property="og:url"],meta[property^="og:image"],meta[name^="twitter:image"],#portfolio-structured-data'))el.remove();
 const person={'@type':'Person',name:'Youssef Saoud',jobTitle:'Java Full Stack Developer',sameAs:['https://github.com/youssefsaoud','https://www.linkedin.com/in/youssefsaoud/']};
 const website={'@type':'WebSite',name:'Youssef Saoud'};
 const webpage={'@type':'WebPage',name:page.title,description:page.description,inLanguage:'en'};
 if(origin){const url=origin+page.path;meta('production-origin',origin);meta('og:url',url,true);const img=page.image??defaultImage;meta('og:image',origin+img.src,true);meta('og:image:width',String(img.width),true);meta('og:image:height',String(img.height),true);meta('og:image:alt',img.alt,true);meta('twitter:image',origin+img.src);meta('twitter:image:alt',img.alt);const c=d.createElement('link');c.rel='canonical';c.href=url;d.head.append(c);Object.assign(person,{'@id':origin+'/#person',url:origin+'/'});Object.assign(website,{'@id':origin+'/#website',url:origin+'/',publisher:{'@id':origin+'/#person'}});Object.assign(webpage,{'@id':url+'#page',url,isPartOf:{'@id':origin+'/#website'},about:{'@id':origin+'/#person'}})}
 const script=d.createElement('script');script.type='application/ld+json';script.id='portfolio-structured-data';script.textContent=JSON.stringify({'@context':'https://schema.org','@graph':[person,website,webpage]}).replaceAll('<','\\u003c');d.head.append(script);
 return dom.serialize();
}
export function sitemap(origin){return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+pages.map(p=>'  <url><loc>'+origin+p.path+'</loc></url>').join('\n')+'\n</urlset>\n'}
