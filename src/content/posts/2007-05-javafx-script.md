---
title: "JavaFX script..."
date: "2007-05-10T08:09:00.000+01:00"
source: "https://helleberg.blogspot.com/2007/05/javafx-script.html"
tags: ["JavaOne"]
---

...is more then a pure scripting language. Looking at the examples, and listening to Christopher Oliver at the JavaOne today, JavaFX script looks like a combination of a classic scripting language like ECMA script and UI descriptive elements as known from SVG. To give an example you will find things like

> Rect {\
>  arcHeight: 30\
>  arcWidth: 30\
>  stroke: black\
>  strokeWidth: 3\
>  transform: translate(10, 0)\
>  height: 300\
>  width: 330\
>  fill: Pattern {\
>  content: picks()\
>  }\
> };\
> 

which reminds me somehow to SVG, as well as things like

operation MotoProducts.doDrop(yStart, yEnd, f(y), delay, bounce) {\
 for (b in [false, true]) (dur delay linear){\
 if (b) {\
 var d = if bounce then 1000 else 800;\
 var ys = if bounce then [[yStart..yEnd], [yEnd..yEnd -10], [yEnd-10..yEnd]] else [yStart..yEnd];\
 for (i in ys) (dur d) {\
 f(i);\
 }\
 }\
 }\
}

which reminds me to... mmmmmmm.... ECMA script?\
