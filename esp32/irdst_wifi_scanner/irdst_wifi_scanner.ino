/*
  IRDST·SIM · Escáner Wi-Fi para el tema 5 (Redes inalámbricas)
  Placa: ESP32 Dev Module (Arduino IDE con el paquete "esp32" de Espressif)

  Escanea las redes Wi-Fi cercanas cada 2 segundos y las envía por USB (115200 baudios)
  con este formato, una red por línea:
      SCAN                      <- inicio de un escaneo
      SSID,RSSI,CANAL           <- p. ej.  TALLER-TELECO,-54,6
  La página del simulador (pestaña "ESP32") lee estas líneas con Web Serial (Chrome o Edge).
  También puedes verlas en el Monitor Serie del Arduino IDE.
*/
#include <WiFi.h>

void setup() {
  Serial.begin(115200);
  WiFi.mode(WIFI_STA);   // modo estación: solo escucha, no se conecta a ninguna red
  WiFi.disconnect();
  delay(200);
}

void loop() {
  int n = WiFi.scanNetworks();      // tarda 1-3 s
  Serial.println("SCAN");
  for (int i = 0; i < n; i++) {
    String ssid = WiFi.SSID(i);
    ssid.replace(",", " ");         // la coma separa campos
    Serial.print(ssid);
    Serial.print(",");
    Serial.print(WiFi.RSSI(i));     // potencia recibida en dBm (negativa)
    Serial.print(",");
    Serial.println(WiFi.channel(i));
  }
  WiFi.scanDelete();
  delay(2000);
}
