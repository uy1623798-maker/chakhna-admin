# Chakhna outlet dashboard

Local restaurant POS, kitchen, recipe inventory and reporting demo. Use sample data only. Operator switching is for demonstration and does not authenticate staff.

## Local preview

Use Node.js 22.15 or later. Run `npm ci` and `npm start`, then open http://127.0.0.1:4317/. SQLite records stay on the machine in outlet.sqlite. Keep this server on localhost.

Run `npm test` with Chrome installed to test against a disposable in-memory database.

Recipes, costs, sales and opening balances are illustrative. Payments and refunds are ledger entries. The app does not move money or send automated messages.

## Public browser demo

[Open Chakhna](https://uy1623798-maker.github.io/chakhna-admin/). Sample transactions are generated in the browser. Changes stay in that browser profile. No connection to the local outlet database.

## React frontend

Edit the React components in src/admin.jsx and src/pickup.jsx. Run `npm run build` to regenerate the browser bundles in public/. The admin uses the existing business logic and report and form templates alongside React. The customer page uses React state for checkout and tracking. The local admin is bound to loopback on 4317. Customer pickup is served separately on 4318 on private network interfaces.
