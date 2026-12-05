//Create Booking - Post
//Get Booking ID - Get
//Create Token - Post
//Partial Update Booking - Patch
//Update Booking - Put
//Delete Booking - Delete

import { test, expect } from "@playwright/test";
import fs from "fs";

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

  //Create Token - Post Request
  const tokenPostResponse = await request.post(`${BASE_URL}/auth`, {
    data: requestPayload.tokenCredential,
  });
  expect(postRequestResponse.status()).toBe(200);
  expect(postRequestResponse.statusText()).toBe("OK");
  const tokenResponseBody = await tokenPostResponse.json();
  const token = tokenResponseBody.token;
  console.log("Token:", token);

  //Partial Update Booking - Patch Request
  const partialUpdateResponse = await request.patch(
    `${BASE_URL}/booking/${bookingId}`,
    {
      data: requestPayload.partialUpdate,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Cookie: `token=${token}`,
      },
    },
  );
  expect(partialUpdateResponse.status()).toBe(200);
  expect(partialUpdateResponse.statusText()).toBe("OK");
  const partialUpdateResponseBody = await partialUpdateResponse.json();
  console.log(`Body after Partial Update:`, partialUpdateResponseBody);
  expect(partialUpdateResponseBody).toMatchObject(requestPayload.partialUpdate);
  expect(partialUpdateResponseBody.firstname).toBe(
    requestPayload.partialUpdate.firstname,
  );
  expect(partialUpdateResponseBody.lastname).toBe(
    requestPayload.partialUpdate.lastname,
  );

  //Update Booking - Put Request
  const putResponse = await request.put(`${BASE_URL}/booking/${bookingId}`, {
    data: requestPayload.updateData,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Cookie: `token=${token}`,
    },
  });
  expect(putResponse.status()).toBe(200);
  expect(putResponse.statusText()).toBe("OK");
  const putResponseBody = await putResponse.json();
  console.log(`Body after Update:`, putResponseBody);
  expect(putResponseBody).toMatchObject(requestPayload.updateData);
  expect(putResponseBody.firstname).toBe(requestPayload.updateData.firstname);
  expect(putResponseBody.lastname).toBe(requestPayload.updateData.lastname);
  expect(putResponseBody.totalprice).toBe(requestPayload.updateData.totalprice);
  expect(putResponseBody.depositpaid).toBe(
    requestPayload.updateData.depositpaid,
  );
  expect(putResponseBody.bookingdates.checkin).toBe(
    requestPayload.updateData.bookingdates.checkin,
  );
  expect(putResponseBody.bookingdates.checkout).toBe(
    requestPayload.updateData.bookingdates.checkout,
  );
  expect(putResponseBody.additionalneeds).toBe(
    requestPayload.updateData.additionalneeds,
  );

  //Delete Booking - Delete Request
  const deleteRequestResponse = await request.delete(
    `${BASE_URL}/booking/${bookingId}`,
    {
      headers: {
        "Content-Type": "application/json",
        Cookie: `token=${token}`,
      },
    },
  );
  expect(deleteRequestResponse.status()).toBe(201);
  expect(deleteRequestResponse.statusText()).toBe("Created");
  console.log(
    `Body After Delete:`,
    (await deleteRequestResponse.body()).toString("utf-8"),
  );

  //After Deleting - Get Request
  const getRequestResponseDelete = await request.get(
    `${BASE_URL}/booking/${bookingId}`,
  );
  expect(getRequestResponseDelete.status()).toBe(404);
  expect(getRequestResponseDelete.statusText()).toBe("Not Found");
  console.log(
    `Get Booking after Delete:`,
    (await getRequestResponseDelete.body()).toString("utf-8"),
  );
});
