# Marco for Frappe and ERPNext

Adds one Marco button to every Desk page. It opens Marco beside the record you are working on, so "what's blocking this order?" is about that order.

Targets Frappe 15 and 16. Tested on ERPNext 16.61.0 with Frappe 16.62.0. MIT licensed.

## Install on a site

Choose one installation method. The app starts disabled. The repository is public. No GitHub login or access token is required to download the app. Installation still requires permission to manage apps on the target bench and site.

### Hosting dashboard

On a [Frappe Cloud private bench group](https://docs.frappe.io/cloud/installing-an-app), open **Apps → Add App** and select the custom GitHub app source `pyrotank41/marco_desk`, branch `main`. Deploy the updated bench to the intended site. Then open that site's **Apps → Install App** and select **Marco Desk**. On a managed deployment, give the operator the [release](https://github.com/pyrotank41/marco_desk/releases/tag/v0.1.0) and the exact site name.

### Self-managed Bench

Run from the bench directory with your site's name in place of `desk.example.com`. Skip get-app if this bench already contains Marco Desk.

```sh
bench get-app --branch main https://github.com/pyrotank41/marco_desk.git
bench --site desk.example.com install-app marco_desk
bench --site desk.example.com list-apps
```

Confirm that `marco_desk` appears. For container deployments, include the app and built assets in the persistent image so they survive replacement.

## Connect the site

1. In Marco, an owner or admin opens **Settings → Work apps** and adds your site's address, for example `https://erp.example.com`.
2. In Desk, open **Marco Settings**. Paste the Marco address and workspace name from that same page, tick **Show the Marco button** and save.
3. Reload Desk. Each person connects their own Marco account the first time they open it.

Your site must use `https`. Plain `http` works only on `localhost` or `127.0.0.1` with a local development Marco.

## Verify and switch over

Open Desktop in a new tab before opening any record. Look for the Marco button at bottom right, or press Ctrl+Shift+K (⌘⇧K on Mac). Open a saved order and then a list. Confirm the panel reflects the order and clears it on the list. Reload the list directly and check that only one button appears. A phone shows the orange icon. Public website pages and separate apps outside Desk are out of scope.

If replacing a form-specific pilot, keep its configuration until the native button is verified. Disable the old Client Script and reload. To roll back, clear **Show the Marco button**, save, and reload Desk. Re-enable the old script only if you want that pilot back. To revoke panel sessions, remove the site from **Work apps** in Marco.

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
