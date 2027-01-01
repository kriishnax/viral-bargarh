
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import crypto from 'node:crypto';

export const runtime = 'nodejs';

const endpoint = process.env.AWS_ENDPOINT_URL_S3!;
const bucket = process.env.S3_BUCKET_NAME!;

const s3 = new S3Client({
  region: process.env.AWS_REGION!,
  endpoint,
  forcePathStyle: true,
});

function getStorageKey(publicUrl: string): string | null {
  try {
    const parsed = new URL(publicUrl);
    const endpointUrl = new URL(endpoint);

    const prefix = `${endpointUrl.pathname.replace(/\/$/, '')}/${bucket}/`;

    if (
      parsed.origin !== endpointUrl.origin ||
      !parsed.pathname.startsWith(prefix)
    ) {
      return null;
    }

    return decodeURIComponent(parsed.pathname.slice(prefix.length));
  } catch {
    return null;
  }
}

// GET: Fetch media library
export async function GET() {
  try {
    await requireAdmin();
    const media = await prisma.media.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    return NextResponse.json({ media }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('Media fetch error:', error);
    return NextResponse.json({ error: 'Unable to fetch media' }, { status: error instanceof Error && error.message === 'UNAUTHORIZED' ? 401 : 500, headers: { 'Cache-Control': 'no-store' } });
  }
}

// POST: Upload image or add external URL
export async function POST(req: Request) {
  try {
    const session = await requireAdmin();
    const form = await req.formData();

    const file = form.get('file');
    const alt = String(form.get('alt') || '');
    const suppliedUrl = String(form.get('url') || '');

    if (file instanceof File && file.size > 0) {
      if (!file.type.startsWith('image/')) {
        return NextResponse.json(
          { error: 'Only image files are allowed' },
          { status: 400 }
        );
      }

      if (file.size > 10 * 1024 * 1024) {
        return NextResponse.json(
          { error: 'Maximum image size is 10MB' },
          { status: 400 }
        );
      }

      const ext =
        (file.name.split('.').pop() || 'jpg')
          .replace(/[^a-z0-9]/gi, '')
          .toLowerCase() || 'jpg';

      const filename = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;

      // Upload image to Neon Object Storage
      await s3.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: filename,
          Body: Buffer.from(await file.arrayBuffer()),
          ContentType: file.type,
          CacheControl: 'public, max-age=31536000, immutable',
        })
      );

      const url = `${endpoint.replace(/\/$/, '')}/${bucket}/${encodeURIComponent(filename)}`;

      // Save media metadata in PostgreSQL
      const item = await prisma.media.create({
        data: {
          name: file.name,
          url,
          alt: alt || null,
          type: 'IMAGE',
          size: file.size,
          uploadedById: session.sub,
        },
      });

      return NextResponse.json(item, { status: 201 });
    }

    // Support externally hosted image URLs
    if (suppliedUrl) {
      let parsedUrl: URL;
      try { parsedUrl = new URL(suppliedUrl); } catch {
        return NextResponse.json({ error: 'Enter a valid image URL' }, { status: 400 });
      }
      if (parsedUrl.protocol !== 'https:') {
        return NextResponse.json({ error: 'External media URLs must use HTTPS' }, { status: 400 });
      }
      const name = String(
        form.get('name') || parsedUrl.pathname.split('/').pop() || 'Media'
      ).slice(0, 180);

      const item = await prisma.media.create({
        data: {
          name,
          url: suppliedUrl,
          alt: alt || null,
          type: 'IMAGE',
          uploadedById: session.sub,
        },
      });

      return NextResponse.json(item, { status: 201 });
    }

    return NextResponse.json(
      { error: 'Choose an image file' },
      { status: 400 }
    );
  } catch (error: any) {
    console.error('Media upload error:', error);

    return NextResponse.json(
      { error: error.message || 'Could not upload media' },
      { status: error.message === 'UNAUTHORIZED' ? 401 : 500 }
    );
  }
}

// PATCH: Update media metadata
export async function PATCH(req: Request) {
  try {
    await requireAdmin();

    const body = await req.json();

    const item = await prisma.media.update({
      where: { id: body.id },
      data: {
        name: body.name,
        url: body.url,
        alt: body.alt || null,
      },
    });

    return NextResponse.json(item);
  } catch (error: any) {
    console.error('Media update error:', error);

    return NextResponse.json(
      { error: error.message || 'Could not update media' },
      { status: error.message === 'UNAUTHORIZED' ? 401 : 500 }
    );
  }
}

// DELETE: Delete object from Neon Storage and its database record
export async function DELETE(req: Request) {
  try {
    await requireAdmin();

    const { id } = await req.json();

    const item = await prisma.media.findUnique({
      where: { id },
    });

    if (!item) {
      return NextResponse.json(
        { error: 'Media not found' },
        { status: 404 }
      );
    }

    const key = getStorageKey(item.url);

    if (key) {
      await s3.send(
        new DeleteObjectCommand({
          Bucket: bucket,
          Key: key,
        })
      );
    }

    await prisma.media.delete({
      where: { id },
    });

    return NextResponse.json({ ok: true });
  } catch (error: any) {
    console.error('Media delete error:', error);

    return NextResponse.json(
      { error: error.message || 'Could not delete media' },
      { status: error.message === 'UNAUTHORIZED' ? 401 : 500 }
    );
  }
}
