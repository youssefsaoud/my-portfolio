import fs from 'node:fs';
import path from 'node:path';
import {deflateRawSync} from 'node:zlib';
const table=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0});
function crc(data){let n=0xffffffff;for(const b of data)n=table[(n^b)&255]^(n>>>8);return (n^0xffffffff)>>>0}
export function archive(root,destination){
 const files=fs.readdirSync(root,{recursive:true,withFileTypes:true}).filter(e=>e.isFile()).map(e=>path.join(e.parentPath,e.name)).sort();
 if(files.length>1000)throw new Error('Dashboard Direct Upload file-count limit exceeded');
 const local=[],central=[],names=[];let offset=0;
 for(const file of files){const name=path.relative(root,file).replaceAll('\\','/');if(name.startsWith('../')||/\.(?:ts|map)$/.test(name)||/^(?:src|server|node_modules|\.git|design-previews)\//.test(name))throw new Error('Non-deployable entry '+name);const data=fs.readFileSync(file);if(data.length>=25*1024*1024)throw new Error('Asset exceeds dashboard limit');const compressed=deflateRawSync(data,{level:9}),encoded=Buffer.from(name),checksum=crc(data);
  const h=Buffer.alloc(30);h.writeUInt32LE(0x04034b50,0);h.writeUInt16LE(20,4);h.writeUInt16LE(0x800,6);h.writeUInt16LE(8,8);h.writeUInt16LE(0x21,12);h.writeUInt32LE(checksum,14);h.writeUInt32LE(compressed.length,18);h.writeUInt32LE(data.length,22);h.writeUInt16LE(encoded.length,26);local.push(h,encoded,compressed);
  const c=Buffer.alloc(46);c.writeUInt32LE(0x02014b50,0);c.writeUInt16LE(20,4);c.writeUInt16LE(20,6);c.writeUInt16LE(0x800,8);c.writeUInt16LE(8,10);c.writeUInt16LE(0x21,14);c.writeUInt32LE(checksum,16);c.writeUInt32LE(compressed.length,20);c.writeUInt32LE(data.length,24);c.writeUInt16LE(encoded.length,28);c.writeUInt32LE(offset,42);central.push(c,encoded);offset+=h.length+encoded.length+compressed.length;names.push(name);
 }
 const directory=Buffer.concat(central),end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50,0);end.writeUInt16LE(files.length,8);end.writeUInt16LE(files.length,10);end.writeUInt32LE(directory.length,12);end.writeUInt32LE(offset,16);fs.writeFileSync(destination,Buffer.concat([...local,directory,end]));return names;
}
