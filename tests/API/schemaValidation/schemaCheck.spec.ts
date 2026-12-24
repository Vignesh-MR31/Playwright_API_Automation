/*
Prerequisites:
Install the required packages:

npm install ajv

AJV is used for JSON Schema Validation
AJV stands for "Another Json Schema Validator".

ajv.compile(schema) returns a validator function
validate(data) checks if the response matches the schema
*/

import { test, expect } from "@playwright/test";
import fs from "fs";
import AJV from 'ajv';

//Request Payload from JSON file
const jsonFile = "tests/test_data/test_data.json";
const requestPayload = JSON.parse(fs.readFileSync(jsonFile, "utf-8"));
const BASE_URL = "https://restful-booker.herokuapp.com";

test(`Create the test for Post, Get, Patch, Put, Delete Request`, async ({
  request,
}) => {
  //Post Request - Create Booking
  const postRequestResponse = await request.post(`${BASE_URL}/booking`, {
    data: requestPayload.data,
  });
  expect(postRequestResponse.status()).toBe(200);
  expect(postRequestResponse.statusText()).toBe("OK");
  const postResponseBody = await postRequestResponse.json();
  console.log(`Create Booking Body:`, postResponseBody);
  const bookingId = await postResponseBody.bookingid;

  //Get Request - Get Booking
  const getRequestResponse = await request.get(
    `${BASE_URL}/booking/${bookingId}`,
  );
  const gettResponseBody = await getRequestResponse.json();
  expect(getRequestResponse.status()).toBe(200);
  expect(getRequestResponse.statusText()).toBe("OK");
  console.log(`Get Booking Body Before Update:`, gettResponseBody);

  //Define the schema
  const schema = requestPayload.schema;

  //Verify the schema of the response
  const ajv = new AJV();
  const validateFunction = ajv.compile(schema);
  const isValid = validateFunction(gettResponseBody);
  expect(isValid).toBeTruthy();
});
