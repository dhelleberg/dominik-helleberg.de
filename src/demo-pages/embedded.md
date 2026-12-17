A few of my projects with ESP32 boards, sensors and LEDs.

## A candle made of LEDs

An ESP32 drives a ring of NeoPixels to mimic a flickering flame. I can trigger other lighting effects over MQTT or let the controller run them on a timer.

[View the candle simulator on GitHub](https://github.com/dhelleberg/esp32-candle-sim)

## Indoor air quality

A Bosch BME680 sensor feeds measurements to a Heltec ESP32 board. The onboard OLED shows the current air quality, and the controller sends the data to an MQTT broker.

[View the air quality monitor on GitHub](https://github.com/dhelleberg/ESP32-IAQ-BME680)

## A hands-free timer

The MausWaschUhr starts when an ultrasonic sensor detects a hand nearby. A ring of LEDs and a short tune count out 20 seconds at the sink.

[View the timer, photos and schematic on GitHub](https://github.com/dhelleberg/MausWaschUhr)
