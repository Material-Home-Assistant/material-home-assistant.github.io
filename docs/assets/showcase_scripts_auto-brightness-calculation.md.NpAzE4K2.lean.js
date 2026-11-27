import{C as i,o as s,c as l,a2 as r,E as o,k as t}from"./chunks/framework.C-kbcMEM.js";const c=`alias: 🔅 Automatic brightness calculation
description: |-
  Automatically calculates the ideal light brightness percentage to apply
  based on the current illuminance sensor reading and the target Lux value.

  📌 Required parameters:
  **- Illuminance sensor:** current reading in Lux
  **- Target brightness (Lux):** desired illuminance level

  🔁 Returns:
  The recommended brightness percentage (40% - 100%) to achieve
  the desired lighting level, along with the current Lux reading.
icon: m3r:brightness-auto
fields:
  brightness_sensor:
    name: Illuminance Sensor
    description: 🔅 Select the illuminance sensor
    required: true
    selector:
      entity:
        domain: sensor
        device_class: illuminance
  target_brightness:
    name: Target Brightness
    description: 🔅 Enter the target illuminance level (Lux)
    required: true
    selector:
      number:
        min: 1
        max: 2000
        unit_of_measurement: lx
sequence:
  - alias: 🔅 Compute automatic target brightness
    variables:
      illuminamento: '{{ states(brightness_sensor) | float(0) }}'
      target_illuminamento: '{{ target_brightness | float(0) }}'
      pct_raw: >
        {% set delta = target_illuminamento - illuminamento %} {% if
        target_illuminamento > 0 %}
          {{ ((delta / target_illuminamento) * 100) | round(0) | int }}
        {% else %}
          0
        {% endif %}
      brightness_final: '{{ [40, [100, pct_raw] | min] | max }}'
      result:
        brightness: '{{ brightness_final }}'
        current_lux: '{{ illuminamento }}'
  - stop: Script Completed
    response_variable: result
`,d=`alias: 🔅 Calcolo automatico luminosità
description: |-
  Calcola automaticamente la percentuale ideale di luminosità da applicare
  in base al valore rilevato dal sensore e alla luminosità target impostata.

  📌 Parametri richiesti:
  **- Sensore di luminosità:** valore attuale in Lux
  **- Luminosità target (Lux):** obiettivo da raggiungere

  🔁 Ritorna:
  La percentuale di luminosità (10% - 100%) consigliata per ottenere
  il livello di illuminazione desiderato.
icon: m3r:brightness-auto
fields:
  brightness_sensor:
    name: Sensore di Luminosità
    description: 🔅 Seleziona il sensore di luminosità
    required: true
    selector:
      entity:
        domain: sensor
        device_class: illuminance
  target_brightness:
    name: Luminosità target
    description: 🔅 Inserisci la luminosità da impostare (Lux)
    required: true
    selector:
      number:
        min: 1
        max: 2000
        unit_of_measurement: lx
sequence:
  - alias: 🔅 Calcolo automatico luminosità target
    variables:
      illuminamento: '{{ states(brightness_sensor) | float(0) }}'
      target_illuminamento: '{{ target_brightness | float(0) }}'
      pct_raw: >
        {% set delta = target_illuminamento - illuminamento %} {% if
        target_illuminamento > 0 %}
          {{ ((delta / target_illuminamento) * 100) | round(0) | int }}
        {% else %}
          0
        {% endif %}
      brightness_final: '{{ [40, [100, pct_raw] | min] | max }}'
      result:
        brightness: '{{ brightness_final }}'
        current_lux: '{{ illuminamento }}'
  - stop: Script Completato
    response_variable: result
`,n={en:c,it:d},p=JSON.parse('{"title":"Auto Brightness Calculation","description":"Home Assistant script that calculates the ideal light brightness percentage from an illuminance sensor and a target Lux value.","frontmatter":{"title":"Auto Brightness Calculation","description":"Home Assistant script that calculates the ideal light brightness percentage from an illuminance sensor and a target Lux value."},"headers":[],"relativePath":"showcase/scripts/auto-brightness-calculation.md","filePath":"showcase/scripts/auto-brightness-calculation.md"}'),u={name:"showcase/scripts/auto-brightness-calculation.md"},b=Object.assign(u,{setup(h){return(g,e)=>{const a=i("MultiLangYaml");return s(),l("div",null,[e[0]||(e[0]=r("",12)),o(a,{title:"Auto Brightness Calculation",en:t(n).en,it:t(n).it,"default-lang":"en"},null,8,["en","it"])])}}});export{p as __pageData,b as default};
