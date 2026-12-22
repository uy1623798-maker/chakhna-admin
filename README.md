# Chakhna outlet dashboard

Local restaurant POS, kitchen, recipe inventory and reporting demo. Use sample data only. Operator switching is for demonstration and does not authenticate staff.

## Local preview

Use Node.js 22.15 or later. Run `npm ci` and `npm start`, then open http://127.0.0.1:4317/. SQLite records stay on the machine in outlet.sqlite. Keep this server on localhost.

Run `npm test` with Chrome installed to test against a disposable in-memory database.

Recipes, costs, sales and opening balances are illustrative. Payments and refunds are ledger entries. The app does not move money or send automated messages.

## Public browser demo

[Open Chakhna](https://uy1623798-maker.github.io/chakhna-admin/). Sample transactions are generated in the browser. Changes stay in that browser profile. No connection to the local outlet database.
