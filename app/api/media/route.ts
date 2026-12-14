import {NextResponse} from 'next/server';
import {prisma} from '@/lib/prisma';
import {requireAdmin} from '@/lib/auth';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

export async function GET(){try{return NextResponse.json({media:await prisma.media.findMany({orderBy:{createdAt:'desc'},take:100})})}catch{return NextResponse.json({media:[]})}}

export async function POST(req:Request){
  try{
    const s=await requireAdmin();
    const form=await req.formData();
    const file=form.get('file');
    const alt=String(form.get('alt')||'');
    const suppliedUrl=String(form.get('url')||'');
    if(file instanceof File && file.size>0){
      if(!file.type.startsWith('image/')) return NextResponse.json({error:'Only image files are allowed'},{status:400});
      if(file.size>10*1024*1024) return NextResponse.json({error:'Maximum image size is 10MB'},{status:400});
      const ext=(file.name.split('.').pop()||'jpg').replace(/[^a-z0-9]/gi,'').toLowerCase()||'jpg';
      const filename=`${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
      const dir=path.join(process.cwd(),'public','uploads','media');
      await fs.mkdir(dir,{recursive:true});
      await fs.writeFile(path.join(dir,filename),Buffer.from(await file.arrayBuffer()));
      const url=`/uploads/media/${filename}`;
      const item=await prisma.media.create({data:{name:file.name,url,alt:alt||null,type:'IMAGE',size:file.size,uploadedById:s.sub}});
      return NextResponse.json(item,{status:201});
    }
    if(suppliedUrl){
      const name=String(form.get('name')||suppliedUrl.split('/').pop()||'Media');
      return NextResponse.json(await prisma.media.create({data:{name,url:suppliedUrl,alt:alt||null,type:'IMAGE',uploadedById:s.sub}}),{status:201});
    }
    return NextResponse.json({error:'Choose an image file'},{status:400});
  }catch(e:any){return NextResponse.json({error:e.message||'Could not upload media'},{status:e.message==='UNAUTHORIZED'?401:400})}
}

export async function PATCH(req:Request){try{await requireAdmin();const b=await req.json();return NextResponse.json(await prisma.media.update({where:{id:b.id},data:{name:b.name,url:b.url,alt:b.alt||null}}))}catch(e:any){return NextResponse.json({error:e.message||'Could not update media'},{status:e.message==='UNAUTHORIZED'?401:400})}}
export async function DELETE(req:Request){try{await requireAdmin();const {id}=await req.json();const item=await prisma.media.delete({where:{id}});if(item.url.startsWith('/uploads/media/')){try{await fs.unlink(path.join(process.cwd(),'public',item.url))}catch{}}return NextResponse.json({ok:true})}catch(e:any){return NextResponse.json({error:e.message||'Could not delete media'},{status:e.message==='UNAUTHORIZED'?401:400})}}
