# ChatEcht

**[Try ChatEcht](https://chatecht.de/)**

ChatEcht helps you check suspicious messages that appear to come from friends and family (Freunde und Familie).

- **Quick check** accepts pasted message text from SMS, WhatsApp, Signal, and Telegram.
- **Full-chat fingerprint comparison** uses a WhatsApp chat export without media, in `.txt` or `.zip` format.

ChatEcht flags patterns. If a message asks for money or codes, contact the person using a number you already know.

## Privacy

Checks run locally in your browser. Chat text and exports stay on your device. The site's Content Security Policy uses `connect-src 'none'` to block outbound connections such as fetch requests. ChatEcht has no third-party tracking. After the site assets are cached, checks can run offline.

## Source and release checks

The baseline for the public site source is `b062c32` (`chatecht-v9`). Release verification requires byte-identical `public/engine.js` and matching scores for all 144 scored benchmark scenarios and both demo cases. Run `node tests/benchmark.js` from the repository root. Set `SCORES_OUT` to a JSON output path to compare individual scores.

When an inline script changes, regenerate CSP hashes using `scripts/build_headers.py`. Bump the cache version in `public/sw.js` when cached files change. Verify that `/karte/` prints on two A4 pages.

## License

ChatEcht is licensed under the MIT license. See [LICENSE](LICENSE). Bundled JSZip and pako retain their upstream notices in [public/vendor](public/vendor).
