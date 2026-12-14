const welcomeEmailTemplate = (firstName) => ({
  subject: "Welcome to DevTinder!",
  html: `
    <h2>Welcome to DevTinder, ${firstName}!</h2>
    <p>Your account has been created successfully.</p>
    <p>We're excited to have you in our developer community.</p>
    <p>Happy connecting!</p>
    <strong>Team DevTinder</strong>
  `,
  text: `Welcome to DevTinder, ${firstName}! Your account has been created successfully. Happy connecting!`,
});

const connectionSummaryTemplate = (firstName, count) => ({
  subject: "Your DevTinder connection summary",
  html: `
    <h2>Hey ${firstName}!</h2>
    <p>You received <strong>${count}</strong> pending connection requests yesterday.</p>
    <p>Please log in to DevTinder and review your pending connections.</p>
    <strong>Team DevTinder</strong>
  `,
  text: `Hey ${firstName}, you received ${count} pending connection requests yesterday. Please log in to DevTinder and review them.`,
});

module.exports = {
  welcomeEmailTemplate,
  connectionSummaryTemplate,
};
