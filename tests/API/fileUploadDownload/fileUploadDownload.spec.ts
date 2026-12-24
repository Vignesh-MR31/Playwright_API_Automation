import { test, expect } from "@playwright/test";
import fs from "fs";

//Request Payload from JSON file
const jsonFile = "tests/test_data/test_data.json";
const fileBuffer = Buffer.from(
    fs.readFileSync("tests/test_data/test.txt")
);

const BASE_URL = "https://tempfile.org";

test(`Create the test for Upload and Download File request`, async ({
  request,
}) => {
  //Post Request - Upload File
  const postRequestResponse = await request.post(`${BASE_URL}/api/upload/local`, {
    multipart: {
      files: {
        name: "test.txt",
        mimeType: "text/plain",
        buffer: fileBuffer,
      },
    },
  });
  expect(postRequestResponse.status()).toBe(200);
  expect(postRequestResponse.statusText()).toBe("OK");
  const postResponseBody = await postRequestResponse.json();
  console.log(postResponseBody);
  const uploadId = await postResponseBody.files[0].id;
  console.log(uploadId);

  //Get Request - Download File
  const getRequestResponse = await request.get(`${BASE_URL}/${uploadId}/download`);
  expect(getRequestResponse.status()).toBe(200);
  expect(getRequestResponse.statusText()).toBe("OK");

  const response = await getRequestResponse.text();
  console.log(response);
  expect(response).toBe("File downloaded successfully");
  
});
