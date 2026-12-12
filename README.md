# X Mate for Safari

Hide promoted posts and ad cards on X (formerly Twitter) in macOS Safari. This is an unofficial Safari port of the MIT-licensed [X Mate by alixaprodev](https://github.com/alixaprodev/x_mate).

[Source release](https://github.com/hutianyi/x-mate-safari/releases/latest) · [Changelog](CHANGELOG.md) · [Privacy](PRIVACY.md) · [Attribution](NOTICE.md) · [中文说明](#中文说明)

## What it blocks

- Promoted posts and display or video ad cards on the X home timeline.
- X sidebar ad slots and common Google ad iframes on X.
- Explicitly marked promotions in home-timeline responses that X already requests. Local page rules also hide ad cards that have already rendered and cover the older X layout.

The extension runs on `x.com` and `twitter.com`. It stores an on/off preference and a blocked-ad counter locally. It makes no network requests of its own and includes no analytics. See the [privacy policy](PRIVACY.md).

## Build and install

You need **macOS 15.4+**, **Safari 18.4+**, and **Xcode**. The v1.1 source was built with Xcode 27.2 on Apple Silicon.

1. Download and unzip the source from [GitHub Releases](https://github.com/hutianyi/x-mate-safari/releases/latest), or clone the repository.
2. Open [X Mate Safari.xcodeproj](X%20Mate%20Safari.xcodeproj/). Under **Signing & Capabilities**, select your development team for both `X Mate Safari` and `X Mate Safari Extension`. Change the bundle identifiers if Xcode reports a conflict.
3. Choose the **X Mate Safari** scheme and **My Mac**, then run the containing app.
4. In **Safari → Settings → Extensions**, enable **X Mate for Safari — Ad Blocker for X**. Allow access to `x.com` and `twitter.com`, then refresh X.

After Safari enables the extension, you can close the containing app. The release provides source for a local build.

## Use and limitations

Use the extension popup to toggle blocking and view the counter. After turning blocking off, refresh X to reload posts that were filtered out of the timeline response. Detection depends on X's promotion markers and layout, so changes to X can affect coverage.

## Source and credits

- [Extension resources](X%20Mate%20Safari%20Extension/Resources/) contain the upstream extension code and the Safari adaptations.
- [Safari host app](X%20Mate%20Safari/) contains the macOS app used to register the extension.
- [NOTICE](NOTICE.md) describes the Safari port, the upstream code, and the XPilot reference.

The ad-detection logic, popup UI, icons, and original browser-extension code come from X Mate by alixaprodev. Tianyi Hu created the Safari packaging and compatibility changes. The [MIT license](LICENSE) preserves the original copyright and permission notice. This is an independent project with no affiliation with or endorsement from X Corp., Apple, or the original author.

[YouTube Subtitle Extraction](https://github.com/hutianyi/YouTube-Subtitle-Extraction-Safari-Extension) is a separate Safari extension for copying YouTube transcripts.

## 中文说明

这是 alixaprodev 的 X Mate 广告拦截扩展的非官方 Safari 移植版，可隐藏 X 时间轴中的推广帖和广告卡片。需要 macOS 15.4、Safari 18.4 或更高版本。请下载源码，用自己的开发团队在 Xcode 中签名运行，再到 Safari 设置启用并允许访问 X。关闭拦截后刷新 X，即可重新加载被过滤的帖子。原项目和移植署名见 [NOTICE](NOTICE.md)。
