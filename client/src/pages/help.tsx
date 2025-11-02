import React from 'react';

export default function HelpPage() {
  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h2 className="text-2xl font-semibold mb-6">Help Center</h2>

      <section className="mb-8">
        <h3 className="text-lg font-semibold mb-2">Overview</h3>
        <p className="text-sm text-muted-foreground">
          This portal lets citizens submit grievances to their local panchayat and track
          progress. Grievances are recorded on a transparent ledger and can be verified
          by the community. Use the links on the left to submit a grievance, view your
          dashboard, or participate in community verification.
        </p>
      </section>

      <section className="mb-8">
        <h3 className="text-lg font-semibold mb-3">How to submit a grievance</h3>
        <ol className="list-decimal pl-6 space-y-2 text-sm">
          <li>Go to <strong>Submit Grievance</strong> and fill in the form with details and location.</li>
          <li>Attach any supporting photos or documents (optional).</li>
          <li>Provide your contact details so officials can reach you.</li>
          <li>Click <strong>Submit</strong>. You will receive a grievance ID to track the case.</li>
          <li>Track updates from the dashboard and participate in community verification when requested.</li>
        </ol>
      </section>

      <section className="mb-8">
        <h3 className="text-lg font-semibold mb-3">Community verification</h3>
        <p className="text-sm text-muted-foreground mb-2">
          Community verification allows neighbours to confirm whether a grievance is valid.
          When a grievance reaches the verification stage, eligible community members will
          see the request and can vote to <em>verify</em> or <em>dispute</em> the resolution.
        </p>
        <p className="text-sm text-muted-foreground">
          Verified grievances help the system prioritise and resolve issues faster.
        </p>
      </section>

      <section className="mb-8">
        <h3 className="text-lg font-semibold mb-3">Frequently asked questions</h3>

        <div className="space-y-4 text-sm">
          <div>
            <div className="font-medium">Who can submit a grievance?</div>
            <div className="text-muted-foreground">Any registered citizen from the village. Guest submissions are not accepted.</div>
          </div>

          <div>
            <div className="font-medium">How long does resolution take?</div>
            <div className="text-muted-foreground">Resolution times depend on the grievance type and local official availability. You will see an expected timeline in the dashboard after assignment.</div>
          </div>

          <div>
            <div className="font-medium">Can I remain anonymous?</div>
            <div className="text-muted-foreground">No. We require contact details to follow up. Your details are only used by authorised officials.</div>
          </div>
        </div>
      </section>

      <section className="mb-8">
        <h3 className="text-lg font-semibold mb-3">Contact & support</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 border rounded">
            <div className="font-medium">Local Helpline</div>
            <div className="text-muted-foreground">Call: <strong>1800-XXX-XXXX</strong></div>
            <div className="text-xs mt-2">Available Mon–Fri: 9:00 AM — 6:00 PM</div>
          </div>

          <div className="p-4 border rounded">
            <div className="font-medium">Email Support</div>
            <div className="text-muted-foreground">support@village-grievance.gov.in</div>
            <div className="text-xs mt-2">Expect response within 2 business days.</div>
          </div>
        </div>
      </section>

      <section className="mb-8">
        <h3 className="text-lg font-semibold mb-3">Useful links</h3>
        <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
          <li><a className="text-blue-600" href="/">Home</a></li>
          <li><a className="text-blue-600" href="/submit">Submit Grievance</a></li>
          <li><a className="text-blue-600" href="/dashboard">My Dashboard</a></li>
        </ul>
      </section>

      <div className="text-xs text-muted-foreground">If you need further help, contact your local panchayat office.</div>
    </div>
  );
}
