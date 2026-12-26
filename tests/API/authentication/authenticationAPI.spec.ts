import { test, expect } from "@playwright/test";
import dotenv from "dotenv"; //Import the dotenv package
dotenv.config(); //Load environment variables from .env file
import { Buffer } from "buffer";

const URL = "https://restful-booker.herokuapp.com";
const URL2 = "https://postman-echo.com/basic-auth";
//Static request Payload
const requestPayload = {
  firstname: "Jim",
  lastname: "Brown",
  totalprice: 111,
  depositpaid: true,
  bookingdates: {
    checkin: "2018-01-01",
    checkout: "2019-01-01",
  },
  additionalneeds: "Breakfast",
};

test.describe(`Authentication types`, async () => {
  test("1.No Authentication", async ({ request }) => {
    const response = await request.post(`${URL}/booking`, {
      data: requestPayload,
    });
    //console.log(response);

    //For getting the response body we can use .json
    const responseBody = await response.json();
    console.log(responseBody);

    //Verify the status code
    const statusCode = await response.status();
    expect(statusCode).toBe(200);

    //Verify the status message
    const statusMessage = await response.statusText();
    expect(statusMessage).toBe("OK");

    //Verify the bookingid is present in response and bookingid data type
    await expect(responseBody).toHaveProperty("bookingid");
    await expect(responseBody.bookingid).toEqual(expect.any(Number));

    //Verify the bookingdates Object
    const bookingDates = await responseBody.booking.bookingdates;
    await expect(bookingDates).toMatchObject(requestPayload.bookingdates);
  });

  test(`2.Basic Authentication`, async ({ request }) => {
    const username = process.env.BASIC_AUTH_USERNAME;
    const password = process.env.BASIC_AUTH_PASSWORD;

    //Convert the data into encoded string
    const base64EncodedString = Buffer.from(`${username}:${password}`).toString(
      "base64",
    );
    console.log(`Encoded String - ${base64EncodedString}`);

    const response = await request.get(URL2, {
      headers: {
        Authorization: `Basic ${base64EncodedString}`,
      },
    });

    expect(response.status()).toBe(200);
    const responseBody = await response.json();
    console.log(responseBody);
  });
  test(`3.API Key Authentication`, async ({ request }) => {
    //https://api.openweathermap.org/data/2.5/weather?q={city name}&appid={API key}
    const apiKey = process.env.OPENWEATHER_API_KEY;
    const cityName = "Chennai";
    const response = await request.get(`https://api.openweathermap.org/data/2.5/weather`,{
        params:{
            q:cityName,
            appid:apiKey!
        }
    })
    expect(response.status()).toBe(200);
    const responseBody = await response.json();
    console.log(responseBody);
  });
  test(`4.Bearer Token Authentication`, async ({ request }) => {
    //https://api.github.com/user/repos
    const token = process.env.BEARER_TOKEN;
    const response = await request.get('https://api.github.com/user/repos',{
      headers:{
        Authorization: `Bearer ${token}`
      }
    });
    expect(response.status()).toBe(200);
    const responseBody = await response.json();
    console.log(responseBody);
  });
});
