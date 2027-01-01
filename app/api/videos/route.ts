import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';

export async function GET(){
  try { await requireAdmin(); return NextResponse.json({videos:await prisma.video.findMany({orderBy:{publishedAt:'desc'}})},{headers:{'Cache-Control':'no-store'}}); }
  catch(e:any) { return NextResponse.json({error:e.message||'Failed'},{status:e.message==='UNAUTHORIZED'?401:500,headers:{'Cache-Control':'no-store'}}); }
}

export async function POST(req:Request){
  try {
    await requireAdmin(); const b=await req.json();
    return NextResponse.json(await prisma.video.create({data:{titleEn:b.titleEn,titleOr:b.titleOr,description:b.description||null,videoUrl:b.videoUrl,thumbnailUrl:b.thumbnailUrl||null,publishedAt:b.publishedAt?new Date(b.publishedAt):new Date(),isFeatured:!!b.isFeatured}}),{status:201});
  } catch(e:any){return NextResponse.json({error:e.message||'Could not create video'},{status:e.message==='UNAUTHORIZED'?401:400});}
}

export async function PATCH(req:Request){
  try {
    await requireAdmin(); const b=await req.json();
    if(!b.id) return NextResponse.json({error:'Missing id'},{status:400});
    return NextResponse.json(await prisma.video.update({where:{id:b.id},data:{titleEn:b.titleEn,titleOr:b.titleOr,description:b.description||null,videoUrl:b.videoUrl,thumbnailUrl:b.thumbnailUrl||null,publishedAt:b.publishedAt?new Date(b.publishedAt):null,isFeatured:!!b.isFeatured}}));
  } catch(e:any){return NextResponse.json({error:e.message||'Could not update video'},{status:e.message==='UNAUTHORIZED'?401:400});}
}

export async function DELETE(req:Request){
  try { await requireAdmin(); const {id}=await req.json(); await prisma.video.delete({where:{id}}); return NextResponse.json({ok:true}); }
  catch(e:any){return NextResponse.json({error:e.message||'Could not delete video'},{status:e.message==='UNAUTHORIZED'?401:400});}
}
