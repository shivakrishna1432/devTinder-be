const { SendEmailCommand } = require("@aws-sdk/client-ses");
const { sesClient } = require("./sesClient");

const createSendEmailCommand = (toAddress, fromAddress, firstName) => {
  return new SendEmailCommand({
    Destination: {
      CcAddresses: [],
      ToAddresses: [toAddress],
    },
    Message: {
      Body: {
        Html: {
          Charset: "UTF-8",
          Data: `
            <h2>Welcome to DevTinder, ${firstName}!</h2>
            <p>Your account has been created successfully.</p>
            <p>We're excited to have you in our developer community.</p>
            <p>Happy connecting!</p>
            <strong>Team DevTinder</strong>
          `,
        },
        Text: {
          Charset: "UTF-8",
          Data: `Welcome to DevTinder, ${firstName}! Your account has been created successfully. Happy connecting!`,
        },
      },
      Subject: {
        Charset: "UTF-8",
        Data: "Welcome to DevTinder!",
      },
    },
    Source: fromAddress,
    ReplyToAddresses: [],
  });
};

const run = async (toAddress, firstName) => {
  const sendEmailCommand = createSendEmailCommand(
    toAddress,
    process.env.SES_FROM_EMAIL,
    firstName,
  );

  try {
    return await sesClient.send(sendEmailCommand);
  } catch (caught) {
    if (caught instanceof Error && caught.name === "MessageRejected") {
      /** @type { import('@aws-sdk/client-ses').MessageRejected} */
      const messageRejectedError = caught;
      return messageRejectedError;
    }
    throw caught;
  }
};
module.exports = { run };
