const { SendEmailCommand } = require("@aws-sdk/client-ses");
const { sesClient } = require("./sesClient");

const createSendEmailCommand = (toAddress, template) => {
  return new SendEmailCommand({
    Destination: {
      ToAddresses: [toAddress],
    },

    Message: {
      Subject: {
        Charset: "UTF-8",
        Data: template.subject,
      },

      Body: {
        Html: {
          Charset: "UTF-8",
          Data: template.html,
        },

        Text: {
          Charset: "UTF-8",
          Data: template.text,
        },
      },
    },

    Source: process.env.SES_FROM_EMAIL,
  });
};

const run = async (toAddress, template) => {
  try {
    const command = createSendEmailCommand(toAddress, template);

    const response = await sesClient.send(command);

    console.log("Email sent successfully:", response.MessageId);

    return response;
  } catch (error) {
    console.error("SES email failed:", error.name, error.message);
    throw error;
  }
};

module.exports = { run };
