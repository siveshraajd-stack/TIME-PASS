<div align="center">

# 🕹️ NoNet Arena

### No signal. Game on.

**One laptop. One hotspot. Everyone plays in the browser.**

![Node.js](https://img.shields.io/badge/Node.js-server-339933?logo=node.js&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?logo=javascript&logoColor=black)
![WebSocket](https://img.shields.io/badge/WebSocket-realtime-4de1ff)
![Internet](https://img.shields.io/badge/internet-not_needed_to_play-ff5da2)

</div>

---

## 💡 Why?
College internet drops, but free periods don't. NoNet Arena turns a local hotspot into a multiplayer game room, with no accounts and nothing for your friends to install.

## ⚔️ Play with friends
| Mode | The twist |
|---|---|
| **Type Battle** | Every 20 clean keys blurs or flips your rivals' text |
| **Boss Raid** | The team types to damage one boss, and typos heal it |
| **Tug of War** | Pink vs Cyan, where every correct key pulls the rope |

## 🎯 Play solo
| Mode | The twist |
|---|---|
| **Word Invaders** | Blast falling words and charge a screen-clearing nova |
| **Solo Sprint** | Chase the ghost of your best run |
| **Daily Challenge** | The date picks the text, so matching device dates get the same one |
| **Code Sprint** | Type real C++, symbols and all |

**Also included:** 🐞 Bug Hunt (pass and play) and 🟦 Dots and Boxes (two players, one screen).

## 🚀 Quick start
Install [Node.js](https://nodejs.org), then do this once while online:

```bash
git clone https://github.com/siveshraajd-stack/TIME-PASS.git
cd TIME-PASS
npm install
```

Then play, offline:

```bash
node server.js
```

Open `http://localhost:3000`. For solo games only, open `public/index.html`.

## 📡 Play with friends
1. Connect the laptop and phones to the same hotspot.
2. Run `node server.js`.
3. Friends open the network address printed in the terminal.

## 🧠 How it works

```mermaid
flowchart LR
    A[📱 Friend] <-->|WebSocket| S[💻 Laptop: Node.js server]
    B[📱 Friend] <-->|WebSocket| S
    C[💻 Host browser] <-->|WebSocket| S
```

The server runs the live matches. Solo best scores stay in your browser.

## 🗺️ Roadmap
- [ ] QR code joining
- [ ] Shareable ghost races
- [ ] Installable offline app (PWA)
- [ ] Saved leaderboards

## 👨‍💻 Author
**Sivesh Raaj D**, CSE student, Chennai Institute of Technology
[GitHub](https://github.com/siveshraajd-stack) · [LinkedIn](https://www.linkedin.com/in/sivesh-raaj-d-b0b80934a)
