# Marco for Frappe and ERPNext

Adds one Marco button to every Desk page. It opens Marco beside the record you are working on, so "what's blocking this order?" is about that order.

Works with Frappe 15 and 16, with or without ERPNext. MIT licensed.

## Install

```sh
bench get-app <repository address>
bench --site <your site> install-app marco_desk
```

Then connect the two sides:

1. In Marco, an owner or admin opens **Settings → Work apps** and adds your site's address, for example `https://erp.example.com`.
2. In Desk, open **Marco Settings**. Paste the Marco address and workspace name from that same page, tick **Show the Marco button** and save.
3. Reload Desk. Each person connects their own Marco account the first time they open it.

Your site must use `https`. Plain `http` works only on `localhost` or `127.0.0.1` with a local development Marco.

## What this app does

- Adds the button, the panel frame, its width and its open or closed state. The last three stay in the browser.
- Tells Marco which saved record is open: the app, record type, ID, title and link. Lists and unsaved records send nothing.
- Follows Desk's light or dark theme.

## What it never does

- It holds no Marco password, token, conversation or approval. Marco's page runs in its own frame, and people sign in on Marco's own site.
- It never reads or changes your records. Marco reads ERP data only through the Connection a member or admin set up in Marco, with that Connection's permissions and approvals.

When a different person signs in to Desk in the same browser, or this app cannot tell who was here last, the panel signs the previous person out of Marco there before it opens anything.

Your site is trusted with the space around Marco. A script on it cannot read the panel or press its buttons, but it could draw over them and mislead someone into approving. Install only apps and custom scripts you trust.

## How the frame and Desk talk

Messages use `window.postMessage`. Each side checks the other's exact address and window, and ignores anything it does not recognise.

| From | Message | Meaning |
| --- | --- | --- |
| Desk | `sign-out` | Someone else uses this browser now. Always sent before anything else |
| Desk | `context` | `record` (`app`, `type`, `id`, `title`, `url`) or `null`, and `theme` |
| Desk | `shown` | Whether the panel is on screen, is enlarged, can be enlarged, and was just opened |
| Marco | `ready` | The frame loaded and waits for Desk’s first message |
| Marco | `signed-out` | The previous person’s session has ended, or the new person has connected. Not sent when Marco could not tell |
| Marco | `close`, `toggle-size` | The person pressed one of its two window controls |

Every message also carries `marco: 1`, the version of this contract.

## Troubleshooting

- **"I can't open here"**: the address in Marco's Work apps must match the one in your browser exactly, including `www` and any port.
- **No button**: check that Marco Settings is on, then reload Desk. After updating the app run `bench build --app marco_desk`.
- **Your own Content Security Policy**: if your proxy sets one, allow the Marco address in `frame-src`.
