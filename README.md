# What happens when a payout goes wrong?

Take the same three cases to each vendor's sandbox. Compare the principal entries in USD cents, excluding fees, after settlement. Use synthetic records only. The scorer works offline and never connects to a payment API.

## Try it with Node.js 22 or newer

    node score.mjs example.json > scorecard.md
    node --test score.test.mjs

Open scorecard.md. The example returns $100 in full, debits $125 twice, and leaves the third case untested. These are invented observations. Running without a file makes a blank scorecard.

## Write an adapter

Read scenarios.json. In an isolated test environment, run each action and map the final principal entries for that reference to a JSON object keyed by case ID. Record all debits and credits as arrays of positive integer cents. Use an empty array when you observed none. Keep credentials, names, account data and live requests out. Omit a case if the simulator cannot run it. A supplied case with missing evidence fails.

    {
      "returned": {"reference":"test-A","currency":"USD","status":"returned","debits":[10000],"credits":[10000]},
      "duplicate": {"reference":"test-B","currency":"USD","attempts":2,"debits":[12500],"credits":[]},
      "mismatch": {"reference":"test-C","currency":"USD","debits":[20000],"credits":[],"statementAmount":19900,"exception":true,"autoClosed":false}
    }

For test-B, reuse the exact request and key. Count both attempts even if a duplicate is rejected. For test-C, compare the $200 debit with a $199 statement entry and record the actual exception and close state. Keep underlying evidence locally. Run once per vendor with a fresh sandbox.

    node score.mjs observations.json > vendor.md

Fill in the run details and review exceptions with finance. A pass checks the submitted fields only. It cannot certify a vendor. Bring an engineer and a budget owner to [replay a synthetic case with Toku](https://www.toku.com/get-started?review=api).
