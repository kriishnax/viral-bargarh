import {NextResponse} from 'next/server';
import {prisma} from '@/lib/prisma';
import {requireAdmin} from '@/lib/auth';
export async function GET(){try{return NextResponse.json({categories:await prisma.category.findMany({orderBy:{nameEn:'asc'}})})}catch{return NextResponse.json({categories:[]})}}
export async function POST(req:Request){try{await requireAdmin();const b=await req.json();return NextResponse.json(await prisma.category.create({data:{nameEn:b.nameEn,nameOr:b.nameOr,slug:b.slug,description:b.description||null}}),{status:201})}catch(e:any){return NextResponse.json({error:e.message||'Could not create'},{status:e.message==='UNAUTHORIZED'?401:400})}}
export async function PATCH(req:Request){try{await requireAdmin();const b=await req.json();return NextResponse.json(await prisma.category.update({where:{id:b.id},data:{nameEn:b.nameEn,nameOr:b.nameOr,slug:b.slug,description:b.description||null}}))}catch(e:any){return NextResponse.json({error:e.message||'Could not update'},{status:e.message==='UNAUTHORIZED'?401:400})}}
export async function DELETE(req:Request){try{await requireAdmin();const {id}=await req.json();await prisma.category.delete({where:{id}});return NextResponse.json({ok:true})}catch(e:any){return NextResponse.json({error:e.message||'Could not delete'},{status:e.message==='UNAUTHORIZED'?401:400})}}
