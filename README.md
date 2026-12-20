# NimbusLab

A clickable prototype of a mini cloud infrastructure console.

## Live demo

https://nimbus-lab-eight.vercel.app/demo.html

## What it demonstrates

- Four simulated physical hosts
- Creating a simulated virtual machine
- Starting and stopping a VM
- Host CPU and RAM usage
- Estimated hourly cost

## Important limitations

This is a prototype. The demo runs in the browser, so changes disappear
when the page is refreshed. No real VMs are created and no money is charged.
The displayed cost is an hourly estimate, not a bill based on usage history.

## Technology

- HTML, CSS and JavaScript for the demo
- Node.js and Express for the backend
- Vercel for deployment
- Supabase Postgres for the backend database

The clickable demo currently does not save its VM data to the database.