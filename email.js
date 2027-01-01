// Forwards an incoming email to every inbox in the FORWARD_TO secret, a
// comma-separated list. A routing rule can only name one destination, so the
// Worker does the fan-out. Never log an address: see infra/README.md.
export async function forwardEmail(message, env) {
  const inboxes = (env.FORWARD_TO ?? "").split(",").map((inbox) => inbox.trim()).filter(Boolean);
  if (inboxes.length === 0) throw new Error("FORWARD_TO is not set");

  // async so that a forward() that throws straight away is also collected
  const results = await Promise.allSettled(inboxes.map(async (inbox) => message.forward(inbox)));
  const failed = results.filter(({ status }) => status === "rejected").length;
  if (failed === 0) return;

  // Throwing asks the sender to try again. Only do that when nobody got the
  // email, or the inbox that did would receive a copy on every retry.
  if (failed === inboxes.length) throw new Error("Could not forward to any inbox");
  console.error(`Could not forward to ${failed} of ${inboxes.length} inboxes`);
}
