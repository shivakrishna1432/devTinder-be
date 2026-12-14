const { SESClient } = require("@aws-sdk/client-ses");
const REGION = process.env.AWS_REGION;
const sesClient = new SESClient({
  region: REGION,
  credentials: {
    accessKeyId: process.env.IAM_ACCESSKEY,
    secretAccessKey: process.env.IAM_SECRETKEY,
  },
});
module.exports = { sesClient };
