import { test, expect } from "@playwright/test";
import dotenv from "dotenv"; //Import the dotenv package
dotenv.config(); //Load environment variables from .env file
const gitHubConfig = {
  clientId: process.env.GITHUB_CLIENT_ID!,
  clientSecret: process.env.GITHUB_CLIENT_SECRET!,
  authCode: process.env.GITHUB_AUTHORIZATION_CODE!,
  url: process.env.GITHUB_TOKEN_URL!,
  baseUrl: process.env.GITHUB_API_BASE_URL!,
  username: process.env.GITHUB_USERNAME!,
};
let accessToken = "";

//https://github.com/login/oauth/authorize?client_id=clientId&scope=repo,user&redirect_uri=http://localhost:3000/callback --> To get the auth code

test.describe(`OAuth Authentication`, async () => {
  test(`Get bearer token`, async ({ request }) => {
    const response = await request.post(gitHubConfig.url, {
      headers: {
        Accept: "application/json",
      },
      form: {
        client_id: gitHubConfig.clientId,
        client_secret: gitHubConfig.clientSecret,
        code: gitHubConfig.authCode,
      },
    });
    expect(response.status()).toBe(200);
    const body = await response.json();
    console.log(body);
    accessToken = body.access_token;
    console.log(accessToken);
  });
  test(`Get the repository`, async ({ request }) => {
    const response = await request.get(
      `${gitHubConfig.baseUrl}/repos/${gitHubConfig.username}/Playwright_API_Automation`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );
    expect(response.status()).toBe(200);
    const body = await response.json();
    console.log(body);
  });
});
