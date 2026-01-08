import { BlobServiceClient } from '@azure/storage-blob';
import { NextRequest, NextResponse } from 'next/server';
import appConfig from '@/config';

// eslint-disable-next-line @typescript-eslint/no-var-requires
require('dotenv').config();

export async function POST(request: NextRequest) {
  try {
    const req = await request.json();

    const { file, fileData } = req;

    if (!file) {
      return NextResponse.json(
        { message: 'Missing required fields: file or containerName' },
        { status: 400 }
      );
    }

    const fileName = file || 'logo image.png'; // Use a fallback name if `file.name` is unavailable

    const blobServiceClient = new BlobServiceClient(`${appConfig.logoURL}?${process.env.SASTOKEN}`);

    const containerClient = blobServiceClient.getContainerClient('');

    // Ensure the container exists
    const containerExists = await containerClient.exists();
    if (!containerExists) {
      await containerClient.create();
    }

    const blockBlobClient = containerClient.getBlockBlobClient(fileName);

    const fileDataBuffer = Buffer.from(fileData, 'base64');
    const uploadBlobResponse = await blockBlobClient.uploadData(fileDataBuffer, {
      blobHTTPHeaders: { blobContentType: file.type },
    });

    const jsonResponse = {
      message: 'File uploaded successfully',
      uploadResponse: uploadBlobResponse,
    };

    return NextResponse.json(jsonResponse, {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Error uploading file:', error);

    return NextResponse.json(
      { message: 'File upload failed', error: error.message },
      { status: 500 }
    );
  }
}
