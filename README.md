# X Mate for Safari

An unofficial Safari port of [X Mate](https://github.com/alixaprodev/x_mate), the open-source X/Twitter ad blocker created by [alixaprodev](https://github.com/alixaprodev).

> **Attribution:** The ad-detection logic, popup UI, icons, and original browser-extension code come from X Mate by alixaprodev. The original project is licensed under the MIT License. This repository adds the Safari Web Extension packaging and Safari compatibility work by Tianyi Hu.

## What it does

- Hides promoted posts in the X timeline.
- Hides X sidebar ad slots and common Google ad iframes on X.
- Stores only an on/off preference and a local blocked-ad counter.
- Runs only on `x.com` and `twitter.com`.
- Makes no network requests and includes no analytics.

For the home timeline, the extension filters explicitly marked promotions from
the responses X already requests. It also hides ad cards rendered by the new
X web app and retains the original rules for the older layout. If you turn
blocking off, refresh X to restore posts removed from a response.

## Requirements

- macOS 15.4 or later.
- Safari 18.4 or later.
- Xcode. Version 1.1 was built with Xcode 27.2 and tested on Apple Silicon.

## Build and install

GitHub releases include the source. Build with your own development signing
team to install and use the extension on your Mac.

1. Clone this repository.
2. Open `X Mate Safari.xcodeproj` in Xcode.
3. Select both the `X Mate Safari` and `X Mate Safari Extension` targets.
4. In **Signing & Capabilities**, select your own development team. Change the bundle identifiers if Xcode reports that they are unavailable.
5. Select the `X Mate Safari` scheme and run it on **My Mac**.
6. Open **Safari > Settings > Extensions** and enable **X Mate for Safari — Ad Blocker for X**.
7. Allow website access only for `x.com` and `twitter.com`, then refresh X.

The containing macOS app only installs the Safari extension; it does not need to remain open.

## Project structure

- `X Mate Safari Extension/Resources/` — the original web-extension resources plus Safari manifest compatibility settings.
- `X Mate Safari Extension/` — the Safari Web Extension handler.
- `X Mate Safari/` — the containing macOS app generated with Apple's Safari Web Extension packager.

## Changes from the original project

- Packaged the Manifest V3 extension as a macOS Safari Web Extension.
- Added explicit Safari host permissions for `x.com` and `twitter.com`.
- Added Safari version compatibility metadata.
- Added and aligned the macOS app and extension bundle identifiers.
- Added an Xcode host project and Safari installation flow.

See [NOTICE.md](NOTICE.md) for detailed attribution.

## 中文说明

这是 [alixaprodev/x_mate](https://github.com/alixaprodev/x_mate) 的非官方 Safari 移植版。原项目的广告识别逻辑、弹窗界面、图标和浏览器扩展代码由 alixaprodev 创作，并采用 MIT 许可证。本仓库由 Tianyi Hu 完成 Safari Web Extension 转换与兼容性修改。

## License

MIT. The original copyright and permission notice are preserved in [LICENSE](LICENSE).

This project is not affiliated with or endorsed by X Corp., Apple, or the original X Mate author.
