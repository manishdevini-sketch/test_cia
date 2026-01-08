import { BlobServiceClient } from '@azure/storage-blob';
import { NextRequest, NextResponse } from 'next/server';
import appConfig from '@/config';

export const dynamic = 'force-dynamic';
// eslint-disable-next-line @typescript-eslint/no-var-requires
require('dotenv').config();
// hooks

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.nextUrl);
    const fileName = url.searchParams.get('logo');
    if (!fileName) {
      return NextResponse.json({ message: 'Missing logo file name' }, { status: 400 });
    }

    // Extract the logo file name from clientInfo

    const blobServiceClient = new BlobServiceClient(`${appConfig.logoURL}?${process.env.SASTOKEN}`);
    const containerClient = blobServiceClient.getContainerClient('');

    // Fetch the block blob client (logo file)
    const blockBlobClient = containerClient.getBlockBlobClient(fileName);

    // Check if the blob exists
    const exists = await blockBlobClient.exists();
    if (!exists) {
      return NextResponse.json({ message: 'Logo not found' }, { status: 404 });
    }

    // Return the blob's URL
    return NextResponse.json({ logoUrl: blockBlobClient.url }, { status: 200 });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Error fetching logo:', error);

    return NextResponse.json(
      { message: 'Failed to fetch logo', error: error.message },
      { status: 500 }
    );
  }
}
