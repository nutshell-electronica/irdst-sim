# IRDST·SIM — Data network infrastructure and telephony systems simulator

**▶ Open the simulator: https://nutshell-electronica.github.io/irdst-sim/**

> 🌐 [Versión en español → README.md](README.md)

> Note: the simulator interface itself is in Spanish; this document describes it in English.

A visual, hands-on simulator to learn **data networks and telephony by touching, trying and making mistakes**. It follows the Spanish vocational training module **0361 Data Network Infrastructure and Telephony Systems** (1st year, intermediate-level Telecommunications Installations): ten units, sixteen simulations and 76 missions covering the module's learning outcomes (RA, *resultados de aprendizaje*).

It runs in the browser, with nothing to install and no accounts. Progress (missions and points) is saved in the browser itself.

![Home screen](img/capturas/inicio.png)

## How it is organised

- **Ten units**, each with one or two simulations. Every unit shows which learning outcomes and assessment criteria it covers and which simulation practises each one.
- **Every simulation** has the same structure: *What you will understand*, *How to use it*, a list of **missions** (+10 XP each) and *The key point for the exam*.
- **Learning outcomes map** (R key): the module's 9 learning outcomes, their weight in the final mark and direct links to the simulations that cover them.
- **Acronyms and formulas** (G key): glossary of the module's acronyms; hovering over an acronym anywhere shows its meaning.
- **Help** (? key).

![Unit page with its learning outcomes and criteria](img/capturas/tema.png)

![Learning outcomes map](img/capturas/ra.png)

## Units and simulations

| Unit | Simulations |
|---|---|
| 1 · Local area data networks | Topology lab · Hub, switch and router: who gets what? · Transmission media: cable, fibre or air? |
| 2 · Conduits and cabling | Crimp the RJ-45 and test it · Trunking, cable runs and labelling |
| 3 · Network infrastructure: the cabinet | Build the communications cabinet |
| 4 · Network devices | IP addresses, subnet mask and ping |
| 5 · Wireless networks | Place the access points · Radio link budget |
| 6 · Risk prevention and environment | Work safely: PPE, golden rules and waste |
| 7 · Telephone networks | Inside the analogue line · Voice over IP: how much a call takes |
| 8 · PBX systems | Inside the PBX |
| 9 · PBX project and installation | Project: the PBX for an advisory firm |
| 10 · Programming and maintenance | Program the PBX to the customer's needs · Hunt the fault: maintenance with method |

### Networks and topologies (Unit 1)

Send messages over bus, star or mesh, cut cables or break the switch to see which devices lose communication, and compare how many cables each layout needs. In the same unit: hub, switch (MAC table) and router side by side, and choosing a transmission medium according to distance.

![Topology lab](img/capturas/topologias.png)

### Structured cabling (Units 2 and 3)

- **RJ-45 crimping**: place the eight wires according to T568A or T568B at each end and check the cable with an LED tester. Straight-through and crossover cables; in the *Faults* tab the tester shows a damaged cable and you have to diagnose what is wrong.
- **Trunking, cable runs and labelling**: trunking fill ratio, minimum bend radius, the 90 m maximum length and the label for each outlet.
- **Communications cabinet**: lay out the rack (shelves, patch panels, switch, router, power strip, UPS…), meet the layout rules, bring the estimated temperature down and patch according to the work sheet.

![RJ-45 crimping and tester](img/capturas/crimpado.png)

![Building the communications cabinet](img/capturas/armario.png)

### IP addressing (Unit 4)

Why two devices can talk to each other or not: same network, no duplicate IP, correct mask and default gateway. Fix misconfigured PCs (wrong network, duplicate IP, no Internet access) with `ipconfig` and `ping`, try DHCP, and use a binary calculator to understand subnet masks.

![IP addresses, mask and ping](img/capturas/ip.png)

### Wi-Fi and radio links (Unit 5)

- **Access points on a floor plan**: coverage map in dBm through concrete, brick, partition or glass walls; 2.4 and 5 GHz bands, channels, power and interference between APs.
- **Radio link budget**: gains, losses in dB, receiver sensitivity, margin and antenna alignment.
- **Optional, with real hardware**: with an ESP32 and the sketch in the `esp32/` folder, the *ESP32* tab lists real Wi-Fi networks and their signal (Web Serial, in Chrome or Edge). Without a board there is a demo mode.

![Wi-Fi coverage on the floor plan](img/capturas/wifi.png)

### Risk prevention (Unit 6)

Pick the right PPE for each task, apply the five golden rules of electrical safety, find the six hazards in a workshop and sort waste correctly (WEEE, batteries…).

![PPE, golden rules and waste](img/capturas/prl.png)

### Telephony and PBX (Units 7 to 10)

- **Inside the analogue line**: voltage on-hook, off-hook and while ringing, exchange tones and the two frequencies behind each key (DTMF).
- **Voice over IP**: bandwidth per call depending on codec and packet time, and how many calls fit in a connection.
- **Inside the PBX**: its seven functional blocks, four simulated call types, FXS, FXO, LAN and WAN interfaces, and types of PBX.
- **Advisory firm project**: traffic in Erlangs, number of lines for at most 1 % lost calls, choosing the PBX from a catalogue and the quote.
- **Programming and maintenance**: program an IP PBX from the customer's spec sheet (extensions, passwords, ring groups, inbound routes, music on hold, backup) and track down cabling, configuration or telephony faults with the six-step method, ending in a report.

![Inside the analogue line](img/capturas/linea.png)

![Inside the PBX](img/capturas/centralita.png)

![Project: the PBX for an advisory firm](img/capturas/proyecto.png)

![Hunt the fault](img/capturas/averias.png)

## Classroom use

- Open it from the address above on any computer, tablet or interactive whiteboard; no installation or accounts needed.
- Each student works at their own pace: the missions tell them what to achieve and the progress bar shows how many they have done.
- The simulations work both for explaining on the board and for practising before the workshop (crimping, building a rack, placing APs…) and revising before the exam.

## Files

- `index.html`, `css/`, `js/`: the application (plain HTML, CSS and JavaScript, no dependencies and no build step).
- `js/data.js`: units, learning outcomes, assessment criteria and glossary.
- `js/sims/tNN_*.js`: the simulations for each unit.
- `esp32/irdst_wifi_scanner/`: optional ESP32 sketch (Wi-Fi scanner for Unit 5).
- `img/capturas/`: the screenshots in this document.

To try it locally, just serve the folder, for example with `python3 -m http.server`, and open `http://localhost:8000`.

## Limitations

- It is a teaching simulator: Wi-Fi propagation, telephone line signals and PBX behaviour are simplified to show the idea, not to design a real installation.
- The interface is in Spanish.
- The ESP32 scanner needs a browser with Web Serial (desktop Chrome or Edge).

---

Author: José Luis Guerrero Marín.
