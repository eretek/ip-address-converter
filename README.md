# IP Address Converter

Convert IPv4 and IPv6 addresses to integer (decimal), hex, binary, octal, IPv4-mapped IPv6 and reverse DNS (in-addr.arpa / ip6.arpa); see whether the address is private, CGNAT or public.

## Try it live

- [Türkçe](https://network.eretek.com/araclar/ip-adres-donusturucu)
- [English](https://network.eretek.com/en/tools/ip-address-converter)
- [Deutsch](https://network.eretek.com/de/werkzeuge/ip-adressen-umrechner)
- Demo on GitHub Pages: <https://eretek.github.io/ip-address-converter/>

![IP Address Converter: the worked example in the English interface](docs/screenshot.png)

## What it does

Converts an IP address to every common notation in one step and tells you which range it belongs to.

Log files, databases and some security products store IP addresses as integers or hex, while ACL and subnet work requires thinking in binary. The tool automatically recognises dotted IPv4, IPv6, integers (decimal), 0x-prefixed hex and 32-bit binary and converts them to all other notations.

The result also includes the reverse DNS (PTR) name, the IPv4-mapped IPv6 form, the legacy class and the address type (RFC 1918 private, RFC 6598 CGNAT, loopback, link-local, documentation, multicast or public). Everything runs in your browser; the address is not sent anywhere.

## Where it helps

Use it to read integer addresses in firewall or SIEM logs, build PTR record names, verify ACL and subnet maths in binary, or check whether an address is behind CGNAT.

## How to use it

1. Enter the address in any notation: `192.168.10.25`, `3232238105`, `0xC0A80A19`, `11000000.10101000.00001010.00011001` or `2001:db8::1`.
2. Press Run; the format is detected automatically.
3. Copy the notation you need; Copy takes all lines at once.

### Fields

| Field | Description |
|---|---|
| IP address or number | IPv4, IPv6, decimal, 0x hex or binary. |

## Example input

Press **Fill in example** in the tool to load this input.

| Input | Value |
|---|---|
| IP address or number | `192.168.10.25` |

**Expected result:** 192.168.10.25 = 3232238105 (decimal) = 0xC0A80A19 = 11000000.10101000.00001010.00011001; PTR name 25.10.168.192.in-addr.arpa; RFC 1918 private address.

## Method and assumptions

An IPv4 address is a 32-bit number: decimal = octet1 × 16,777,216 + octet2 × 65,536 + octet3 × 256 + octet4. Hex and binary are the same number written in base 16 and base 2.

IPv6 is a 128-bit number shown per RFC 5952: lower case, leading zeros removed and the longest run of zero groups compressed to ::. Calculations use BigInt for full precision.

The address type is taken from the IANA special-purpose address registries (RFC 1918, 6598, 5737, 3849, 4193, 4291).

## Limits and common mistakes

- Octets with leading zeros (e.g. 010) are rejected because some systems read them as octal. Eight-character values containing letters are read as hex IPv4; write integers without a 0x prefix.

## FAQ

### How do I convert an IP address to decimal?

Multiply the octets by 16,777,216, 65,536, 256 and 1 and add them up. For 192.168.10.25: 192×16,777,216 + 168×65,536 + 10×256 + 25 = 3,232,238,105.

### How do I convert a decimal number back to an IP address?

Divide repeatedly by 256; the remainders give the octets from last to first. The tool does this automatically and treats numbers above 4,294,967,295 as IPv6.

### What is the in-addr.arpa name used for?

Reverse DNS (PTR) records map an IP back to a name. The octets are written in reverse order followed by in-addr.arpa; for IPv6 every hex digit (nibble) is reversed and ip6.arpa is appended. Mail servers need a valid PTR record for good deliverability.

### Why does a 100.64.x.x address behave like a private one?

100.64.0.0/10 is the shared address space carriers use for CGNAT (RFC 6598). If your router's WAN address is in this range you have no public IP and inbound port forwarding will not work.

### What is an IPv4-mapped IPv6 address?

An address like ::ffff:192.0.2.1 represents an IPv4 connection accepted on an IPv6 socket. It is common in application and web server logs.

## Related tools

- [Wildcard Mask Calculator](https://network.eretek.com/en/tools/wildcard-mask-calculator)
- [All 109 Eretek IT tools](https://eretek.com/en/tools)

## Run it locally

The tool is plain HTML, CSS and JavaScript with no build step and no dependencies.

```bash
git clone https://github.com/eretek/ip-address-converter.git
cd ip-address-converter
node scripts/serve.js        # or: python3 -m http.server 8080
```

Open <http://127.0.0.1:8080/>. Add `?lang=tr` or `?lang=de` for Turkish or German; without it the page follows the browser language and falls back to English. You can also open `index.html` directly from disk.

Run the tests (Node.js 18 or later):

```bash
node test/run.js    # or: npm test
```

The tests run the tool's own fixtures and the worked examples in all three languages without a browser.

## How it works

All processing happens in your browser. The tool makes no network requests, uses no cookies or browser storage, and does not upload anything you paste.

No server-side component is needed. The version on the Eretek website renders the same page through a private WordPress plugin; that plugin only produces the page markup and is not part of this repository.

| Path | Purpose |
|---|---|
| `index.html` | Page shell |
| `src/app.js` | Builds the page in Turkish, English or German from `src/data.js` |
| `src/data.js` | Field definitions, examples and all texts in three languages |
| `src/core.js` | Shared runtime: validation, number formats, result rendering, CSV/ICS export |
| `src/tool.js` | The calculation or analysis for this tool |
| `docs/screenshot.png` | Screenshot used in this README |
| `src/lib/ip.js` | IPv4/IPv6 library (BigInt) |
| `src/tools.css`, `src/page.css` | Styles |
| `test/run.js`, `test/cases.json` | Headless tests |

## License and attribution

This tool is released under the [Eretek Website Attribution License](LICENSE). You may use, modify and redistribute it, including commercially. If you make it available on a website or web application, show a visible, clickable credit linking to https://eretek.com/ on every page where the tool is available, for example:

```html
<a href="https://eretek.com/">Powered by Eretek</a>
```

You may add `rel="nofollow"` to the link. Keep the copyright notice and license text in copies and redistributions.
