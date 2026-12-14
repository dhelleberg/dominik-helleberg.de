---
title: "Reading the ebus…"
source: "https://blog.dominik-helleberg.de/2014/04/22/reading-the-ebus/"
date: "2014-04-22T20:41:56Z"
tags: ["Smarthome", "ebus", "ebusd", "vaillant"]
---

As mentioned [before](/2014/02/09/compile-ebusd-on-qnap/ "compile ebusd on qnap") I want to connect my qnap with my Vaillant Calormatic heating system. I’m using [this device](http://www.eservice-online.de/eBus/eBus-Koppler-USB.html "ebus-koppler") in order to read the ebus traffic via USB.

I had to get a new cable from my basement office to the heating room, which was more complicated than I expected (I guess that is always true when it comes to cables at home…) but the good news is that everything is now connected and running.

The [ebusd](https://github.com/yuhu-/ebusd "ebusd") is able to read the ebus. Now I’m struggling with the vendor specific commands which are -of course- undocumented. I called Vaillant and their official reply was: We decided to keep our commands as a secret. Well, at least it was an honest answer. I hope they’ll learn that this is not the right direction, but in the meantime I need to get this up + running.

So I’m still trying to decode the specific calormatic commands in case of any progress (or resignation) I’ll let you know 😉
