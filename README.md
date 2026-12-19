# IRDST·SIM — Simulador de infraestructuras de redes de datos y sistemas de telefonía

**▶ Abrir el simulador: https://nutshell-electronica.github.io/irdst-sim/**

> 🌐 [English version → README_EN.md](README_EN.md)

Simulador visual y manipulativo para aprender **redes de datos y telefonía tocando, probando y equivocándose**. Sigue el módulo **0361 Infraestructuras de Redes de Datos y Sistemas de Telefonía** (1.º de Grado Medio de Instalaciones de Telecomunicaciones): diez temas, dieciséis simulaciones y 76 misiones que trabajan los resultados de aprendizaje (RA) del módulo.

Funciona en el navegador, sin instalar nada y sin cuentas. El progreso (misiones y puntos) se guarda en el propio navegador.

![Pantalla de inicio](img/capturas/inicio.png)

## Cómo está organizado

- **Diez temas**, cada uno con una o dos simulaciones. Cada tema muestra qué RA y qué criterios de evaluación se trabajan y en qué simulación se practica cada uno.
- **Cada simulación** tiene la misma estructura: *Qué vas a entender*, *Cómo se usa*, una lista de **misiones** (+10 XP cada una) y *La clave para el examen*.
- **Mapa de RA** (tecla R): los 9 RA del módulo, su peso en la nota y enlaces directos a las simulaciones que los cubren.
- **Siglas y fórmulas** (tecla G): glosario con las siglas del módulo; al pasar por encima de una sigla en cualquier texto se ve su significado.
- **Ayuda** (tecla ?).

![Página de un tema con sus RA y criterios](img/capturas/tema.png)

![Mapa de resultados de aprendizaje](img/capturas/ra.png)

## Los temas y sus simulaciones

| Tema | Simulaciones |
|---|---|
| 1 · Redes de datos de área local | Laboratorio de topologías · Hub, switch y router: ¿quién recibe qué? · Medios de transmisión: ¿cable, fibra o aire? |
| 2 · Canalizaciones y cableado | Crimpa el RJ-45 y pásalo por el tester · Canaleta, tendido y etiquetado |
| 3 · Infraestructuras de red: el armario | Monta el armario de comunicaciones |
| 4 · Equipos en la red | Direcciones IP, máscara y ping |
| 5 · Redes inalámbricas | Coloca los puntos de acceso · Presupuesto de un enlace radio |
| 6 · Prevención de riesgos y medio ambiente | Trabaja seguro: EPI, reglas de oro y residuos |
| 7 · Redes de telefonía | La línea analógica por dentro · Voz sobre IP: cuánto ocupa una llamada |
| 8 · Centralitas telefónicas | Por dentro de la centralita |
| 9 · Proyecto e instalación de PBX | Proyecto: la centralita de una asesoría |
| 10 · Programación y mantenimiento | Programa la centralita según el cliente · Caza la avería: mantenimiento con método |

### Redes y topologías (Tema 1)

Se envían mensajes en bus, estrella o malla, se cortan cables o se avería el switch para ver qué equipos se quedan sin comunicación, y se compara cuántos cables necesita cada forma. En el mismo tema: hub, switch (tabla MAC) y router frente a frente, y la elección del medio de transmisión según la distancia.

![Laboratorio de topologías](img/capturas/topologias.png)

### Cableado estructurado (Temas 2 y 3)

- **Crimpado del RJ-45**: se colocan los ocho hilos según T568A o T568B en cada extremo y se prueba el cable con un tester de luces. Se ven cable directo y cruzado; en la pestaña *Averías* el tester muestra un cable estropeado y hay que diagnosticar qué le pasa.
- **Canaleta, tendido y etiquetado**: ocupación de la canaleta, radio mínimo de curvatura, longitud máxima de 90 m y etiqueta de cada toma.
- **Armario de comunicaciones**: se distribuye el rack (bandejas, paneles de parcheo, switch, router, regleta, SAI…), se cumplen las reglas de distribución, se baja la temperatura estimada y se parchea según la hoja de trabajo.

![Crimpado del RJ-45 y tester](img/capturas/crimpado.png)

![Montaje del armario de comunicaciones](img/capturas/armario.png)

### Direccionamiento IP (Tema 4)

Por qué dos equipos se comunican o no: misma red, IP sin repetir, máscara y puerta de enlace. Se arreglan equipos mal configurados (otra red, IP duplicada, sin salida a Internet) con `ipconfig` y `ping`, se prueba DHCP y una calculadora binaria ayuda con las máscaras.

![Direcciones IP, máscara y ping](img/capturas/ip.png)

### Wi-Fi y radioenlaces (Tema 5)

- **Puntos de acceso sobre un plano**: mapa de cobertura en dBm según paredes de hormigón, ladrillo, tabique o cristal; bandas de 2,4 y 5 GHz, canales, potencia e interferencias entre AP.
- **Presupuesto de un enlace radio**: ganancias, pérdidas en dB, sensibilidad del receptor, margen y orientación de las antenas.
- **Opcional, con hardware real**: con un ESP32 y el programa de la carpeta `esp32/`, la pestaña *ESP32* lista las redes Wi-Fi reales con su señal (Web Serial, en Chrome o Edge). Sin placa hay un modo de demostración.

![Cobertura Wi-Fi sobre el plano](img/capturas/wifi.png)

### Prevención de riesgos (Tema 6)

Elegir los EPI adecuados para cada tarea, aplicar las cinco reglas de oro, encontrar los seis peligros de un taller y separar bien los residuos (RAEE, baterías…).

![EPI, reglas de oro y residuos](img/capturas/prl.png)

### Telefonía y centralitas (Temas 7 a 10)

- **La línea analógica por dentro**: tensión en reposo, al descolgar y con el timbre, tonos de la central y las dos frecuencias de cada tecla (DTMF).
- **Voz sobre IP**: cuánto ocupa una llamada según el códec y el tiempo de paquete, y cuántas caben en una conexión.
- **Por dentro de la centralita**: sus siete bloques funcionales, cuatro tipos de llamada simulados, interfaces FXS, FXO, LAN y WAN, y tipos de centralita.
- **Proyecto de una asesoría**: tráfico en Erlang, número de líneas para perder como mucho el 1 % de las llamadas, elección de la centralita con un catálogo y presupuesto.
- **Programación y mantenimiento**: programar una centralita IP según la hoja del cliente (extensiones, contraseñas, grupos, rutas entrantes, música en espera, copia de seguridad) y localizar averías de cableado, configuración o telefonía con el método de seis pasos, acabando en un informe.

![La línea analógica por dentro](img/capturas/linea.png)

![Por dentro de la centralita](img/capturas/centralita.png)

![Proyecto: la centralita de una asesoría](img/capturas/proyecto.png)

![Caza la avería](img/capturas/averias.png)

## Uso en el aula

- Se abre desde la dirección de arriba en cualquier ordenador, tableta o pizarra digital; no hace falta instalar nada ni crear cuentas.
- Cada alumno avanza a su ritmo: las misiones le dicen qué tiene que conseguir y la barra de progreso muestra cuántas lleva.
- Las simulaciones sirven tanto para explicar en la pizarra como para practicar antes del taller (crimpar, montar un rack, colocar AP…) y repasar antes del examen.

## Archivos

- `index.html`, `css/`, `js/`: la aplicación (HTML, CSS y JavaScript sin dependencias ni compilación).
- `js/data.js`: temas, RA, criterios de evaluación y glosario.
- `js/sims/tNN_*.js`: las simulaciones de cada tema.
- `esp32/irdst_wifi_scanner/`: programa opcional para el ESP32 (escáner Wi-Fi del Tema 5).
- `img/capturas/`: las capturas de este documento.

Para probarlo en local basta con servir la carpeta, por ejemplo con `python3 -m http.server`, y abrir `http://localhost:8000`.

## Limitaciones

- Es un simulador didáctico: la propagación Wi-Fi, las señales de la línea telefónica y el comportamiento de la centralita están simplificados para que se vea la idea, no para calcular una instalación real.
- La interfaz está en español.
- El escáner con ESP32 necesita un navegador con Web Serial (Chrome o Edge de escritorio).

---

Autoría: José Luis Guerrero Marín.
