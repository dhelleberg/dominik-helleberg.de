---
title: "IntelliJ / Android Studio Keybindings (german keyboard)"
source: "https://blog.dominik-helleberg.de/2014/03/19/intellij-android-studio-keybindings-german-keyboard/"
date: "2014-03-19T21:57:56Z"
tags: ["Development", "android studio", "intelliJ", "keyboard"]
---

I’m using Android Studio quite a while and I’m switching from eclipse to IntelliJ more and more.

However, the more I work with those IDEs, the more I use Hotkeys. And I found it really annoying that some of the default hotkeys, like the run or debug popup (CTRL+ALT + r / CTRL+ALT + d) don’t work on my Mac. The reason is my german keyboard, which has special characters mapped to those bindings.

Fortunately there is a nice tool called [Ukelele](http://scripts.sil.org/cms/scripts/page.php?site_id=nrsi&id=ukelele "Ukelele") which creates keylayout files for OSX. I loaded an existing file and removed the keybindings I need for IntelliJ.![Ukelele Keymap](/archive-media/3c18e8b80f58ff7bad1c.png)

Once you save the file to ~/Libraries/Keyboard Layouts/ you can select it from the system settings and from the drop down of the menu bar:

[![select keyboard layout](/archive-media/e5bb05965af1b78d9e39.png)](/archive-media/e5bb05965af1b78d9e39.png)

Et voila:

[![android studio](/archive-media/c9e2bc7a842f06af3224.png)](/archive-media/e16ce4480e95710617d2.png)

Case closed.
