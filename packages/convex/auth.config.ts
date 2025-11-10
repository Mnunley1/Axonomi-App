export default {
  providers: [
    {
      domain: process.env.CLERK_JWT_ISSUER_DOMAIN || "https://clerk.clerk.dev",
      applicationID: "clerk",
    },
  ],
};

