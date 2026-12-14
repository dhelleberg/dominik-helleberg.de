---
title: "The machines have taken over!"
source: "https://blog.dominik-helleberg.de/2015/03/05/the-machines-haven-taken-over/"
date: "2015-03-05T20:30:40Z"
tags: ["misc", "Smarthome"]
---

Well. At least the first heating circuit in my house. It is now controlled via homematic. And because I have an in-floor heating system, it wasn’t that simple. Here’s how it works:

I’m running a [homematic thermostat](http://www.elv.de/homematic-funk-wandthermostat-1.html) and a [simple actor](http://www.elv.de/homematic-hm-lc-sw1-fm-unterputzschalter-1fach.html).\
Using the [CCU](http://www.elv.de/homematic-zentrale-ccu-2.html) I coupled the actor directly to the thermostat. I also programmed the time-slices for the thermostat via the CCU.

But since I want to control everything from openHAB, I coupled my openHAB installation with the CCU and configured basic parameters to be configurable via openHAB. This solutions works great so far and has the beauty that openHAB only controls the relevant parameters while the complex (and mostly not needed) items are only cluttering the CCU interface.

Since some people raised concerns regarding the control of a slow in-floor heating system via homematic, I did not switched on the control from day one. Instead, I used OpenHAB to monitor the temperature of the room by still having the original control in place. The idea is to gather comparable data in order to find out whether homematic does a good job here. So far, everything works as expected.

[![OpenHAB Heating Curcuit](/archive-media/c99b65b8054adc1837ad.png)](/archive-media/c99b65b8054adc1837ad.png)
