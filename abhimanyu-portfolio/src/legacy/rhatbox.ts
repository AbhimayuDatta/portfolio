// @ts-nocheck
/* Ported from the original index.html with logic unchanged.
   The React components render the same element ids and classes these functions expect. */
const $ = (i) => document.getElementById(i);
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
function esc(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function initRhatBox() {
        /* Rhat-Box demo: a browser-only model of the Rust chat server.
   Messages go through one "channel" and are shown to every connected client, then expire.
   ferris/pico/nano are scripted bots. Other tabs of this same page join through BroadcastChannel,
   so two tabs can really chat. Nothing leaves the browser. */
        (function () {
          var panel = $("rb");
          if (!panel) return;
          var logEl = $("rblog"),
            box = $("rbmsgs"),
            form = $("rbform"),
            inp = $("rbin"),
            send = $("rbsend"),
            who = $("rbwho");
          var TTL = 20000,
            MAX_LEN = 100,
            me = "guest-" + (1000 + Math.floor(Math.random() * 9000)),
            uid = Math.random().toString(36).slice(2);
          var online = {},
            booted = false,
            last = 0,
            ch = null;
          function count() {
            return Object.keys(online).length;
          }
          function log(tag, text) {
            var d = document.createElement("div"),
              b = document.createElement("b");
            b.textContent = "[" + tag + "] ";
            d.appendChild(b);
            d.appendChild(document.createTextNode(text));
            logEl.appendChild(d);
            while (logEl.children.length > 60)
              logEl.removeChild(logEl.firstChild);
            logEl.scrollTop = logEl.scrollHeight;
          }
          function addMsg(name, text, mine) {
            var li = document.createElement("li"),
              b = document.createElement("b");
            if (mine) li.className = "me";
            b.textContent = name;
            li.appendChild(b);
            li.appendChild(document.createTextNode(text));
            li.style.setProperty("--ttl", TTL + "ms");
            box.appendChild(li);
            while (box.children.length > 8) box.removeChild(box.firstChild);
            box.scrollTop = box.scrollHeight;
            setTimeout(function () {
              li.classList.add("gone");
              setTimeout(
                function () {
                  if (li.parentNode) li.parentNode.removeChild(li);
                  log("drop", name + "’s message expired and was deleted");
                },
                calm ? 0 : 400,
              );
            }, TTL);
          }
          /* what the server does with every message: receive, move into the channel, broadcast */
          function route(name, text, mine) {
            log("recv", name + ": " + text.length + " bytes");
            setTimeout(function () {
              log("chan", "tx.send(msg): message moved into the channel");
            }, 120);
            setTimeout(function () {
              addMsg(name, text, mine);
              log("send", "broadcast to " + count() + " clients");
            }, 260);
          }
          function reply(text) {
            var t = text.toLowerCase(),
              b,
              r;
            if (/rust|crab|ferris|own/.test(t)) {
              b = "ferris";
              r =
                "Ownership: once the message moves into the channel, nobody else can change it.";
            } else if (/robot|pico|sensor|maze|line/.test(t)) {
              b = "pico";
              r = "I read 14 sensors and turn them into one number.";
            } else if (/\bhi\b|hello|hey|namaste/.test(t)) {
              b = "nano";
              r = "Hello! Welcome to the server.";
            } else if (/how|why|what/.test(t)) {
              b = "ferris";
              r =
                "Each client gets its own async task, so one slow client never blocks the others.";
            } else {
              var d = [
                  ["nano", "Got it."],
                  ["pico", "Message received."],
                  ["ferris", "Passing it on."],
                ],
                x = d[Math.floor(Math.random() * 3)];
              b = x[0];
              r = x[1];
            }
            setTimeout(
              function () {
                route(b, r, false);
              },
              900 + Math.random() * 600,
            );
          }
          form.addEventListener("submit", function (e) {
            e.preventDefault();
            var t = inp.value.replace(/\s+/g, " ").trim().slice(0, MAX_LEN),
              now = Date.now();
            if (!t) return;
            if (now - last < 1000) {
              log("reject", "rate limit: one message per second");
              return;
            }
            last = now;
            inp.value = "";
            route(me, t, true);
            reply(t);
            if (ch) ch.postMessage({ t: "msg", id: uid, name: me, text: t });
          });
          /* other tabs of this page */
          try {
            ch = new BroadcastChannel("rhat-box-demo");
            ch.onmessage = function (e) {
              var d = e.data;
              if (
                !d ||
                d.id === uid ||
                typeof d.name !== "string" ||
                !/^guest-\d{4}$/.test(d.name)
              )
                return;
              if (d.t === "bye") {
                if (online[d.name]) {
                  delete online[d.name];
                  log(
                    "close",
                    "client " +
                      d.name +
                      " disconnected (" +
                      count() +
                      " online)",
                  );
                }
                return;
              }
              if (!online[d.name]) {
                online[d.name] = 1;
                log(
                  "accept",
                  "client " + d.name + " connected (" + count() + " online)",
                );
                if (booted) ch.postMessage({ t: "hi", id: uid, name: me });
              }
              if (d.t === "msg" && typeof d.text === "string")
                route(d.name, d.text.slice(0, MAX_LEN), false);
            };
            addEventListener("pagehide", function () {
              ch.postMessage({ t: "bye", id: uid, name: me });
              ch.close();
            });
          } catch (err) {
            ch = null;
          }
          /* start the "server" the first time the panel is visible */
          function boot() {
            if (booted) return;
            booted = true;
            var steps = [
              function () {
                log("boot", "rhat-box listening on 127.0.0.1:8080 (simulated)");
              },
            ];
            ["ferris", "pico", "nano", me].forEach(function (n) {
              steps.push(function () {
                online[n] = 1;
                log(
                  "accept",
                  "client " + n + " connected (" + count() + " online)",
                );
              });
            });
            steps.push(function () {
              inp.disabled = false;
              send.disabled = false;
              who.textContent = "you are " + me;
              log("ready", "type a message on the right");
              if (ch) ch.postMessage({ t: "hi", id: uid, name: me });
            });
            steps.forEach(function (f, i) {
              setTimeout(f, calm ? 0 : i * 420);
            });
          }
          if ("IntersectionObserver" in window) {
            var io = new IntersectionObserver(
              function (es) {
                if (es[0].isIntersecting) {
                  io.disconnect();
                  boot();
                }
              },
              { threshold: 0.25 },
            );
            io.observe(panel);
          } else boot();
        })();
}
