import { BlobServiceClient } from '@azure/storage-blob';
import { NextRequest, NextResponse } from 'next/server';
import appConfig from '@/config';

export const dynamic = 'force-dynamic';
// eslint-disable-next-line @typescript-eslint/no-var-requires
require('dotenv').config();

async function streamToBuffer(readableStream) {
  return new Promise<Buffer>((resolve, reject) => {
    const chunks: Buffer[] = [];
    readableStream.on('data', (data) =>
      chunks.push(data instanceof Buffer ? data : Buffer.from(data))
    );
    readableStream.on('end', () => {
      resolve(Buffer.concat(chunks));
    });
    readableStream.on('error', reject);
  });
}

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.nextUrl);
    const fileName = url.searchParams.get('file');
    if (!fileName) {
      return NextResponse.json({ message: 'Missing file name' }, { status: 400 });
    }

    const blobServiceClient = new BlobServiceClient(
      `${appConfig.bulkuploadCompleted}?${process.env.SASTOKEN}`
    );
    const containerClient = blobServiceClient.getContainerClient('');

    const blockBlobClient = containerClient.getBlockBlobClient(fileName);

    const exists = await blockBlobClient.exists();
    if (!exists) {
      return NextResponse.json({ message: 'File not found' }, { status: 404 });
    }

    const downloadBlockBlobResponse = await blockBlobClient.download(0);
    const downloaded = await streamToBuffer(downloadBlockBlobResponse.readableStreamBody);

    return new NextResponse(downloaded as Buffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/octet-stream',
        'Content-Disposition': `attachment; filename=${fileName}`,
      },
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Error downloading file:', error);

    return NextResponse.json(
      { message: 'Failed to download file', error: error.message },
      { status: 500 }
    );
  }
}
