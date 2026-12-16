# Local Footnotes for FreshRSS

Same-article links jump within the article in FreshRSS's Normal and Reading views. This works for footnotes, tables of contents, and links to either an element ID or a legacy `<a name="…">` anchor.

Back and Forward restore your scroll position after an article jump in browsers with the Navigation API. FreshRSS still controls scroll restoration when you navigate between pages.

## Install or update

1. Copy [`xExtension-LocalFootnotes`](xExtension-LocalFootnotes) into your FreshRSS installation's `extensions/` directory. If your server sets `THIRDPARTY_EXTENSIONS_PATH`, use that directory.
2. In FreshRSS, open **Configuration → Extensions** and enable **Local Footnotes** for your account.
3. Reload the reader.

## Named anchors

The extension preserves `<a name>` destinations when FreshRSS fetches RSS or Atom feeds through its SimplePie pull hook, verified on FreshRSS 1.31.0. For an already imported article whose name was stripped, use **Reload articles** in the feed's maintenance settings while the article is still in the source feed.

FreshRSS's WebSub and built-in full-text article scraping paths bypass that hook. The reader can use any destination still present in the rendered article, including IDs in existing articles. Links whose destination is missing keep their original URLs.
