/** How Insight CRM works. Every point was checked against its source code. */
export const insight = [
  {
    title: "Find the right businesses",
    points: [
      "Search by business type and place across Foursquare, OpenStreetMap and Overture, with results merged into one list.",
      "Read each website for contact details and what the company actually does.",
      "Score and qualify every lead, so time goes to the ones that fit.",
    ],
  },
  {
    title: "Write to each one personally",
    points: [
      "Gemini drafts every email from that lead's own facts: industry, location, website and qualification notes.",
      "The message adapts to who will read it, the service that fits them and any earlier contact.",
      "Openings vary and stock phrases are ruled out, so a campaign does not read like a mail merge.",
      "Code, not the model, sets the greeting and signature, and flags promises the company cannot make.",
    ],
  },
  {
    title: "Send in bulk with care",
    points: [
      "A queue spaces messages out, keeps to each account's daily limit and warms new accounts up gradually.",
      "Every email carries an unsubscribe option. People who opt out are blocked, and so are repeat contacts unless you allow follow-ups.",
      "A rejected address is never tried again, and repeated bounces pause the whole campaign.",
      "If a provider signals a limit, that account rests. Domain records for SPF, DKIM and DMARC can be checked first.",
    ],
  },
] as const;
