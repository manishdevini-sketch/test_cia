/* eslint-disable no-restricted-syntax */
// @azure-storage
import { BlobServiceClient } from '@azure/storage-blob';

// next
import { NextRequest, NextResponse } from 'next/server';

// config
import appConfig from '@/config';

// eslint-disable-next-line @typescript-eslint/no-var-requires
require('dotenv').config();

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const csvMaker = (data: any[]) => {
  // Empty array for storing the values
  const csvRows: string[] = [];

  // Headers is basically a keys of an object which
  // is id, name, and profession
  const headers = Object.keys(data[0]);

  // As for making csv format, headers must be
  // separated by comma and pushing it into array
  csvRows.push(headers.join(','));

  // Loop through each row of data and make
  // sure to align values with respect to headers
  for (const row of data) {
    const values: string[] = [];
    // Loop through each header to ensure proper order of values
    for (const header of headers) {
      // Retrieve the value for the current header
      let value = row[header];
      // If the value contains a comma or double quote, escape it by surrounding with double quotes
      if (/,|"|\n/.test(value)) {
        value = `"${value.replace(/"/g, '""')}"`;
      }
      // Push the value to the values array
      values.push(value);
    }
    // Join the values with commas and push to csvRows array
    csvRows.push(values.join(','));
  }

  // Join all rows with newline characters and return as CSV string
  return csvRows.join('\n');
};

export async function POST(request: NextRequest) {
  try {
    const req = await request.json();
    const author = req.author;
    const fileName = req.fileName;
    const containerName = '';
    const dataFile = req.fileData;
    const csvdata = csvMaker(dataFile);

    const blobServiceClient = new BlobServiceClient(`${appConfig.blobUrl}?${process.env.SASTOKEN}`);

    const containerDownloadClient = blobServiceClient.getContainerClient(containerName);

    const blockBlobClient = containerDownloadClient.getBlockBlobClient(fileName);

    const uploadBlobResponse = await blockBlobClient.upload(csvdata, csvdata.length, {
      blobHTTPHeaders: { blobContentType: 'text/csv' },
      metadata: { author },
    });

    const jsonResponse = {
      message: 'File uploaded successfully',
      status: 200,
      data: uploadBlobResponse,
    };

    return NextResponse.json(jsonResponse, {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (e) {
    // eslint-disable-next-line no-console
    console.log(e);
    return NextResponse.json(
      { error: e },
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}
