---
title: Connect to a browser
description: Drive a Chrome that runs already, such as the container image chromedp/headless-shell, over a WebSocket.
sidebar:
  order: 1
---

By default, chromedp starts Chrome itself and talks to it over a pipe. It can
also connect to a Chrome that runs already, on the same computer or on
another one, over the WebSocket of its debugging port.

## Run Chrome in a container

The image [chromedp/headless-shell](https://hub.docker.com/r/chromedp/headless-shell)
holds a small build of Chrome that listens on port 9222:

```sh
docker run -d -p 9222:9222 --rm --name headless-shell docker.io/chromedp/headless-shell
```

Podman takes the same arguments. A large page can need more shared memory
than the default of the container. Add `--shm-size 2G` for it.

To run Chrome as a user with no privileges, add `--user nobody`. To give
Chrome more flags, put them after the name of the image:

```sh
docker run -d -p 9222:9222 --rm --name headless-shell --user nobody docker.io/chromedp/headless-shell --window-size=1920,1080
```

Do not replace the entrypoint of the image, `/headless-shell/run.sh`. In the
container, Chrome listens only on `127.0.0.1`, on port 9223, and it ignores
`--remote-debugging-address`. `run.sh` starts `socat`, which accepts
connections on port 9222 over IPv6 and IPv4, and sends them to port 9223.
Without `run.sh`, the published port cannot reach Chrome.

The repository of the image takes no issues or pull requests. If you have a
problem with the image, start a discussion in the
[discussions of chromedp](https://github.com/chromedp/chromedp/discussions).
Give the tag of the image, the version of Chrome, the command that starts the
container, and the error.

## Connect

The package `github.com/chromedp/chromedp/remote` connects to the browser.
Give it the address of the debugging port. It asks the browser for the
address of its WebSocket:

```go
import "github.com/chromedp/chromedp/remote"

allocCtx, cancelAlloc := remote.NewAllocator(context.Background(), "ws://127.0.0.1:9222/")
defer cancelAlloc()

ctx, cancel := chromedp.NewContext(allocCtx)
defer cancel()
```

The rest of the program does not change. `cancel` closes the tab, and the
browser keeps running, because the program did not start it.

## The forms of the address

`remote.NewAllocator` takes the address in one of three forms:

- A bare address of the debugging port, such as `ws://127.0.0.1:9222/` or
  `http://127.0.0.1:9222/`. It has no query, and its path is `/`, `/json` or
  `/json/version`. The allocator asks `/json/version` for the address of the
  WebSocket, over `https` for `wss`. A host name, such as
  `ws://headless-shell:9222/`, works too.
- The address of the WebSocket of Chrome, such as
  `ws://127.0.0.1:9222/devtools/browser/ID`. The allocator connects to it.
- Any other address, such as the complete address of a hosted browser
  service, with a path or a query of its own. The allocator connects to it as
  it is.

A hosted service can need a header on the WebSocket request. Set it with
`remote.WithDialHTTPHeader`:

```go
allocCtx, cancelAlloc := remote.NewAllocator(context.Background(), os.Getenv("BROWSER_URL"),
	remote.WithDialHTTPHeader(http.Header{"Authorization": {"Bearer " + os.Getenv("BROWSER_TOKEN")}}),
)
```

Read a token from the environment, and do not print the address, because its
query can hold the token. Before chromedp v0.24.2, a complete address needed
the option `remote.NoModifyURL`. That option is gone, and no address needs it.

:::caution
The debugging port gives full control of the browser to anyone who reaches
it. Do not open it to a network that you do not trust.
:::

## The browser must reach the page

A browser in a container reaches the network of the container. A page on
`localhost` of your computer is not on `localhost` of the container. Serve
the page on an address that the container can reach, or run the program in
the same container network.
