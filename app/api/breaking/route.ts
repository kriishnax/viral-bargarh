import {NextResponse} from 'next/server';
import {prisma} from '@/lib/prisma';
import {requireAdmin} from '@/lib/auth';
export async function GET(){try{return NextResponse.json({items:await prisma.liveUpdate.findMany({orderBy:{createdAt:'desc'},take:50})})}catch{return NextResponse.json({items:[]})}}
export async function POST(req:Request){try{await requireAdmin();const b=await req.json();return NextResponse.json(await prisma.liveUpdate.create({data:{textEn:b.textEn,textOr:b.textOr,isActive:b.isActive!==false}}),{status:201})}catch(e:any){return NextResponse.json({error:e.message||'Could not create'},{status:e.message==='UNAUTHORIZED'?401:400})}}
export async function PATCH(req:Request){try{await requireAdmin();const b=await req.json();return NextResponse.json(await prisma.liveUpdate.update({where:{id:b.id},data:{textEn:b.textEn,textOr:b.textOr,isActive:!!b.isActive}}))}catch(e:any){return NextResponse.json({error:e.message||'Could not update'},{status:e.message==='UNAUTHORIZED'?401:400})}}
export async function DELETE(req:Request){try{await requireAdmin();const {id}=await req.json();await prisma.liveUpdate.delete({where:{id}});return NextResponse.json({ok:true})}catch(e:any){return NextResponse.json({error:e.message||'Could not delete'},{status:e.message==='UNAUTHORIZED'?401:400})}}
