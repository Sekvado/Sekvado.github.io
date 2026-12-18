# Sekvado.github.io

Sekvado's website, served by GitHub Pages at <https://www.sekvado.com>. Static
HTML, CSS and JavaScript, written by hand: no build step, no framework, no
template. Push to `master` and GitHub Pages deploys it.

What the pages say and how they look is decided in Sekvado/Apps
(`docs/architecture/`: the design system §5 and the language policy, both
"sekvado.com's new pages (todo 168)", "sekvado.com's tool cards (todo 171)" and
"Try it free on sekvado.com (todo 176)").

## Layout

| Path | What it is |
| --- | --- |
| `index.html`, `da/`, `de/` | The front page in English, Danish and German. Change all three |
| `nyhedsbreve/` | The newsletter archive, in Danish: the list, and one newsletter at `vis/?id=…`. `newsletters.js` reads them from the backend |
| `nyhedsbreve/config.js` | The API's address, for the newsletters, the contact form and "Try it free" |
| `404.html` | The not-found page, in the three languages. Sends a follow link, `/f/<code>`, on to Public (Sekvado/Apps, todo 173) |
| `.well-known/apple-app-site-association` | Tells an iPhone that Sekvado Club opens `/f/<code>` (Sekvado/Apps, todo 173). `.nojekyll` beside it: without it GitHub Pages leaves out folders that begin with a dot |
| `assets/css/site-3.css` | The one stylesheet. `site-2.css` is its former name, kept for pages a browser still has from before todo 176; delete it with the next change |
| `assets/js/contact.js` | The contact form |
| `assets/js/trial.js` | Shows "Try it free" on the front pages while self-service is open in Platform |
| `images/`, `favicon.*`, `site.webmanifest` | Brand assets, photos and screenshots |
| `assets/fonts/` | Outfit for the headings, Atkinson Hyperlegible Next for the text and Atkinson Hyperlegible Mono for amounts, as variable woff2, self-hosted (SIL OFL 1.1); the Atkinson files are Sekvado/Apps' `packages/design-system/assets/fonts/` |

Every link, stylesheet, script, font and photo is named from `/`, so `/da/` and
a 404 at a deep address work.

GitHub Pages lets a browser keep a file for 10 minutes. When a stylesheet or a
script changes together with the markup, give it a new file name, and keep the
old file until the next change: a page the browser still has asks for it.

## The contact form

The form sends its message to the backend (`PublicService.submitContact`,
Sekvado/Backend `docs/current/CONTACT_FORM_V1_2026-12-16.md`), which mails it to
info@sekvado.com and stores nothing. The texts and the fields stand in a
`<template>` in each front page; `contact.js` puts the form in place. The
backend takes the call from `https://sekvado.com` and `https://www.sekvado.com`
only, so the form cannot send from a local copy.

The privacy policy is on Public, <https://public.sekvado.com/privatlivspolitik>,
and has a section about the form. The pages set no cookies and have no
analytics.

## Requests to others

Fonts, icons and photos come from this repository. The only other address the
pages call is Sekvado's API: the newsletter pages when they open, and the front
page when it opens (is self-service open?) and when the visitor enters a field
in the form. A newsletter's photos come from Sekvado's file server.

## Photos

From Unsplash, whose licence allows free commercial use without a credit.

| File | Photographer |
| --- | --- |
| `images/tessa-rampersad_1920x.jpg` | Tessa Rampersad (Unsplash 493843) |
| `images/jannes-glas_1920x.jpg` | Jannes Glas, <https://unsplash.com/photos/0NaQQsLWLkA> |
| `images/dylan-gillis_1920x.jpg` | Dylan Gillis, <https://unsplash.com/photos/KdeqA3aTnBY> |

The screenshots of Club and Admin show test data.

## Domain

`CNAME` holds exactly one domain (`www.sekvado.com`) — GitHub Pages supports one
per repository, and a second line breaks TLS certificate provisioning.
`sekvado.dk` / `www.sekvado.dk` should be redirected to `.com` at the registrar.
