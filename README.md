# Following Only for Instagram

A small Chrome extension that opens Instagram on your Following feed and hides
Reels, Explore and suggestions.

<img src="docs/screenshot.png" alt="Popup with a switch for each feature" width="300">

## Features

Each one can be switched off in the popup:

- Always open the Following feed
- Block the Reels tab
- Hide the posts on the Explore page (search stays)
- Hide Reels in the feed
- Hide "Suggested for you"

Search, Stories, messages and direct links to single Reels keep working.
The popup is available in English and German.

## Install

1. Download the ZIP from the [latest release](../../releases/latest) and unzip it.
2. Open `chrome://extensions` and enable **Developer mode**.
3. Click **Load unpacked** and select the unzipped folder.
4. Reload Instagram.

Requires Chrome 123 or newer.

## Privacy

No tracking, no data collection, no external requests. The extension runs only
on `www.instagram.com`. Its only permission is `storage`, which keeps your
settings in your browser.

## Limitations

- Works on the desktop website, not in the mobile app.
- Does not block ads.
- Instagram changes its site often. If something stops working, please open an
  issue with your browser version and a screenshot.

## Development

There is no build step. Load the `extension/` folder via **Load unpacked** and
reload the extension on `chrome://extensions` after each change.

To create the ZIP for a release:

```sh
cd extension && zip -r ../following-only.zip . -x '*.DS_Store'
```

## License

[MIT](LICENSE). Not affiliated with or endorsed by Instagram or Meta.
