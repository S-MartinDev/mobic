<!-- written: Claude (an AI), from the OCR H446 specification -->

# Web technologies

## HTML, CSS and JavaScript
- **HTML** defines the **structure and content** of a page (headings, paragraphs, links, images, forms, tables).
- **CSS** defines the **appearance** (colours, fonts, layout), and keeping it separate means one stylesheet can style many pages.
- **JavaScript** adds **behaviour and interaction** (validating a form, updating the page without reloading).
You should be able to read, write and amend simple code in all three.
```
<h1 id="title">Hello</h1>
<style> #title { color: blue; } </style>
<script> document.getElementById("title").innerHTML = "Hi"; </script>
```

## Search engine indexing
A **web crawler** follows links from page to page and records the content. The data is stored in an **index** (keywords linked to pages) so that a search can be answered quickly without scanning the web. Page content, titles, keywords and links all feed into it.

## PageRank
PageRank ranks pages by importance, based on the **links pointing to them**. A link from a page is a "vote", and a vote from an *important* page counts for more. Pages with many links from highly ranked pages rank higher. You do not need to code it.

## Server-side and client-side processing
| | Client-side | Server-side |
|---|---|---|
| Where it runs | In the user's browser (for example JavaScript) | On the web server (for example PHP) |
| Benefits | Quick response, less server load, works without reloading | Code hidden from users, can access databases, same result on any browser, secure |
| Drawbacks | Visible and can be altered, depends on the browser and the user's device | Uses server resources, slower round trip |

Typical split: client-side for form checks and interface effects, server-side for logging in, database queries and payments. Good practice is to do **both**: validate in the browser for speed *and* on the server for security.
