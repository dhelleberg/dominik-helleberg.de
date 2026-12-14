---
title: "bye Qnap, welcome RaspberryPi"
source: "https://blog.dominik-helleberg.de/2015/01/31/bye-qnap-welcome-raspberrypi/"
date: "2015-01-31T12:21:07Z"
tags: ["Smarthome", "ebus", "ebusd", "openHAB", "raspberrypi"]
---

I just migrated my OpenHab / EbusD setup from the qnap to a raspberry pi.

Now, why did I do that?

I had a of issues running the EbusD on the Qnap. After running firmware updates, the USB driver had changed and EbusD refused to read data from the Ebus. It was also nearly impossible to compile the new version of EbusD on the Qnap, due to the lack of libs and a proper package management.

Well I have to admit: The Qnap is not designed to compile and develop custom software on it. Therefore I bought a raspberry pi and migrated OpenHab to it. Since then I’m running the new version of EbusD and I’m getting even more data out of the Ebus.

![OpenHab and EbusD](/archive-media/d8e32825e422478bf635.png)
