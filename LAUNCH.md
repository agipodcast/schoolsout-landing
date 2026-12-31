# Launch day: agipodcast.ai

The redesign can go live before the canonical host cutover, with the current apex-to-schoolsout edge redirect intact. Leave `AGI_APEX_CANONICAL_2027` unset or false in Pages until the later, separate cutover. Do not enable the reverse redirect unless the apex already serves Pages directly; the two redirects would make a loop. The address-bar switch is independent of deploying the design. Do not change nameservers. Do not change MX, SPF, DMARC, or the Google site-verification TXT. Email routing stays as it is.

Observed December 10, 2026: the zone is already on Cloudflare (`adele.ns.cloudflare.com`, `stanley.ns.cloudflare.com`). The apex is proxied (A `104.21.22.79` and `172.67.203.118`, plus the matching AAAA records). `https://agipodcast.ai/<path>` and `https://www.agipodcast.ai/<path>` 301 to `https://schoolsout.agipodcast.ai/<path>`. GitHub Pages is not enabled on `agipodcast/schoolsout-landing`, so this repo does not use a `CNAME` file. The site files (`_redirects`, `_headers`, `functions/_middleware.js`) are the Cloudflare Pages shape. A `CNAME` file would be for GitHub Pages and would fight this setup. Do not add one.

## 1. Remove the redirect that points the wrong way

In the Cloudflare dashboard for the `agipodcast.ai` zone:

1. Open **Rules** → **Redirect Rules**. Also check **Bulk Redirects** and **Rules** → **Page Rules**.
2. Find the rule that sends `agipodcast.ai` and `www.agipodcast.ai` to `schoolsout.agipodcast.ai`. It keeps the path. Every apex path 301s that way today, including `/does-not-exist`.
3. Keep the rule until the apex Pages custom domain and TLS are ready. Leave the reverse-redirect flag off throughout the setup.

## 2. Put all three hostnames on this project

Workers & Pages → the project that deploys this repo (the GitHub repo is `agipodcast/schoolsout-landing`).

1. **Custom domains** → set `agipodcast.ai` as the production domain.
2. Add `www.agipodcast.ai`.
3. Add `schoolsout.agipodcast.ai`.
4. Add `www.schoolsout.agipodcast.ai` only if that name already resolves. It did not have its own DNS record on December 10, 2026.
5. If Cloudflare offers DNS records, use the ones it shows and keep them proxied (orange cloud). If the apex is already proxied to Cloudflare, update the records to the Pages targets instead of inventing new ones. Do not change the nameservers.

After apex TLS is ready, disable the old forward rule while the flag is still off. Verify the apex and legacy host serve the intended content without a loop. Only then set production `AGI_APEX_CANONICAL_2027=true` and redeploy. With that flag, `functions/_middleware.js` 301s any request whose hostname is `schoolsout.agipodcast.ai`, `www.agipodcast.ai`, or `www.schoolsout.agipodcast.ai` to the same path and query on `https://agipodcast.ai`. Leave the flag off if any apex or legacy URL fails preflight. If validation fails after enabling it, turn the flag off before restoring the old edge redirect.

## 3. SSL

SSL/TLS → **Overview** → **Full (strict)**.

Edge Certificates:

- Always Use HTTPS: On
- Automatic HTTPS Rewrites: On

## 4. Confirm

Wait until the relaunch deployment is the production deployment, then:

```bash
curl -sI https://agipodcast.ai/ | head -n 15
curl -sI https://schoolsout.agipodcast.ai/network | head -n 15
curl -sI https://schoolsout.agipodcast.ai/field-notes | head -n 15
curl -sI https://www.agipodcast.ai/episodes/ | head -n 15
curl -sI https://agipodcast.ai/resources/notebooklm-guide.html | head -n 15
```

Expect:

- `https://agipodcast.ai/` → `200`, and the HTML title is `AGI Podcast`.
- The `schoolsout` and `www` calls → `301` to the same path on `https://agipodcast.ai`.
- `/resources/notebooklm-guide.html` → `301` to `/resources/notebooklm-guide`.

The full path list is `REDIRECTS.md`.

## 5. Heartland teaser, separate from DNS

The homepage section "The Vibe Coder's Guide to the Hoosier Heartland" is public. `index.html` sets `data-heartland="on"` on the `<html>` tag, which is the only switch that reveals `#heartland`. The section links to `https://vibecoder.agipodcast.ai/`. No DNS change.
