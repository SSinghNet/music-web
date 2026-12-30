# 7. Reuse connections to the API

## Status

Accepted, 2026-12-30.

## Context

The Apache in the container opened a new connection to the API for every call, because of `disablereuse=on`. No reason for it was recorded. In a load test on 2026-12-30, 23,148 calls opened about 23,170 connections, and thousands of closed ones were held for a while afterwards.

Reuse has two risks:

- Apache looks up the address of the API once and keeps it. The API can have another address after its container is replaced.
- The API closes a connection that is idle for 2 minutes. A call sent on it at that moment fails, and Apache cannot safely send a `POST` again.

## Decision

Apache reuses connections, with two limits in `apache/httpd.conf`:

- `ttl=60`: a connection idle for 60 seconds is not used again. This must stay well below the idle timeout of `music-central`, which is 2 minutes.
- `addressttl=5`: the address of the API is looked up again after 5 seconds.

## Consequences

- With a stub in place of the API and 20 calls at a time, about 26,000 calls opened about 40 connections instead of one each.
- When the container of the API was replaced and got another address while calls ran, calls failed for about 4 to 5 seconds, as before. No call failed when it was replaced between calls.
- No `GET` or `POST` failed after 60 or 120 seconds without calls. The failure that `ttl` prevents did not show up without it either, so it is a precaution.
- With 300 `POST` calls at a time, 1.5 to 5.9% failed, against 2.3 to 6.0% before. Apache had closed the client's connection before it read them, so none reached the API and none was sent twice. This is a limit of Apache between the client and itself: it closes kept connections when it is short of workers. With all its workers started at once, 0.1 to 0.3% failed, with or without this change, and it used almost twice the memory. With up to 100 at a time, at most 0.04% failed. The worker settings stay as they are.
- Streaming, uploads of 20 MB and the timeout of 120 seconds work as before.
- Apache closes connections that are too old only when it needs one. Until then, some that the API has closed stay in its memory, at most one for each request it can handle at once.
- `addressttl` needs Apache 2.4.60 or later, because earlier versions closed connections before that time was over. It was tested with 2.4.72.
