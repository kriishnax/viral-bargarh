import {NextResponse} from 'next/server';
import {prisma} from '@/lib/prisma';
import {requireAdmin} from '@/lib/auth';
export async function GET(){try{return NextResponse.json({authors:await prisma.author.findMany({orderBy:{name:'asc'}})})}catch{return NextResponse.json({authors:[]})}}
export async function POST(req:Request){try{await requireAdmin();const b=await req.json();return NextResponse.json(await prisma.author.create({data:{name:b.name,bio:b.bio||null,photoUrl:b.photoUrl||null}}),{status:201})}catch(e:any){return NextResponse.json({error:e.message||'Could not create'},{status:e.message==='UNAUTHORIZED'?401:400})}}
export async function PATCH(req:Request){try{await requireAdmin();const b=await req.json();return NextResponse.json(await prisma.author.update({where:{id:b.id},data:{name:b.name,bio:b.bio||null,photoUrl:b.photoUrl||null}}))}catch(e:any){return NextResponse.json({error:e.message||'Could not update'},{status:e.message==='UNAUTHORIZED'?401:400})}}
export async function DELETE(req:Request){try{await requireAdmin();const {id}=await req.json();await prisma.author.delete({where:{id}});return NextResponse.json({ok:true})}catch(e:any){return NextResponse.json({error:e.message||'Could not delete'},{status:e.message==='UNAUTHORIZED'?401:400})}}
