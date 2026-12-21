<!-- written: Claude (an AI), from the OCR H446 specification -->

# Networks

## Purpose and protocols
A network connects computers so they can share data and resources. A **protocol** is an agreed set of rules for communication, and a **standard** is an agreed specification, so that devices from different makers work together.

## The TCP/IP stack
Layering splits communication into layers, each with a job. It makes protocols easier to develop, lets a layer change without affecting the others, and helps with troubleshooting.
| Layer | Purpose |
|---|---|
| **Application** | Protocols the user's software uses, such as HTTP/HTTPS, FTP, SMTP, IMAP |
| **Transport (TCP/UDP)** | Splits data into packets, numbers them, checks delivery and reorders. Uses port numbers |
| **Internet (IP)** | Adds **IP addresses** and routes packets between networks |
| **Link (network access)** | Sends frames across the local physical link (MAC addresses) |

## DNS
The **Domain Name System** converts a domain name (www.example.com) into an IP address. A request goes to a DNS server, which looks it up (or asks another server) and returns the IP.

## LAN and WAN
- **LAN:** covers a small area (a building) and is usually owned by one organisation.
- **WAN:** covers a large area, often using leased lines or public carriers. The Internet is a WAN of networks.

## Packet and circuit switching
| | Packet switching | Circuit switching |
|---|---|---|
| Method | Data split into packets that may take **different routes** and are reassembled | A dedicated path is set up for the whole communication |
| Efficiency | Shares links well | Reserved capacity is wasted when idle |
| Quality | Delays and out-of-order packets possible | Constant, reliable connection |
| Use | The Internet, email, web | Traditional phone calls |

## Security and threats
Threats: hackers, viruses and other malware, spyware, unauthorised access, **denial of service (DoS)**, **SQL injection**, **phishing** (fake emails/sites) and **pharming** (redirecting a site's traffic to a fake one).
Protection:
- **Firewall:** filters traffic according to rules.
- **Proxy server:** sits between users and the Internet, can filter and cache.
- **Encryption.**
- Strong passwords, anti-virus/anti-spyware, updates, access levels, user training, input validation.

## Network hardware
**NIC** (connects a device), **hub** (sends data to all ports), **switch** (sends data only to the right device), **router** (connects networks and forwards packets by IP address), **modem** (converts signals for a line), **wireless access point**, cables.

## Client-server and peer-to-peer
- **Client-server:** a central server stores files and handles requests. Easier to manage, back up and secure, but costly, and a server failure affects everyone.
- **Peer-to-peer:** each computer is equal and shares directly. Cheap and simple, no single point of failure, but harder to manage, back up and secure.
