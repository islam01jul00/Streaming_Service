# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Solo streamers. They create a stream, paste its credentials into OBS (or any RTMP software), check that the broadcast is live, and share the link. Their viewers open that link without an account.

## Product Purpose

أثير (Atheer) takes a live video broadcast from the streamer's own software and gives viewers a page to watch it on. Success is a streamer getting from "new stream" to a confirmed live broadcast and a shared link without confusion.

## Positioning

The streamer keeps their own broadcasting software. Atheer supplies the key, the live signal's status, and a watch link that needs no account.

## Operating Context

- The streamer has OBS or similar open beside the app, and moves credentials from one to the other.
- While live, the page is something they glance at to confirm the broadcast is still up.
- Viewers arrive from a shared link, often on a phone.

## Capabilities and Constraints

- Sign up, sign in, and set an avatar by URL. Username and email cannot be changed.
- Create, list (paginated), view and delete streams. A live stream cannot be deleted.
- A stream has exactly two statuses: idle and live.
- A stream has a private stream key and a separate public playback key. The stream key is only ever returned to the owner and must never appear on viewer pages or in socket events.
- Playback is HLS. The transcoder can take up to about 60 seconds to produce video after a stream is marked live, so a "live, video not ready yet" state is normal.
- Status changes arrive over Socket.io.
- Approved additions: rename a stream, reset the stream key, live viewer count, and live-since time.
- Not present, and not to be implied: recording, chat, analytics, scheduling, discovery of other people's streams, pricing.

## Brand Commitments

- The name is أثير, romanised Atheer: "ether", the classic Arabic word for the airwaves. It replaces both "Aliens" and "StreamHub".
- The interface is Arabic first (right-to-left) with a full English (left-to-right) version. Both are designed, neither is a fallback.

## Evidence on Hand

None. There are no testimonials, usage numbers or customers, and none may be invented. The name has not been checked for trademark or domain availability.

## Product Principles

1. The state of the broadcast is always the clearest thing on the screen.
2. Credentials are for moving into other software: easy to copy, hard to leak.
3. A viewer needs nothing but the link.
4. Arabic and English are equals; codes and URLs stay left-to-right in both.
