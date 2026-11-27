import{C as a,o as c,c as d,a2 as i,E as n,k as o}from"./chunks/framework.C-kbcMEM.js";const m=`alias: Home Alarm
description: >
  ## 🚨 Home Alarm Automation (Alarmo + Camera Auto-Discovery)

  Manages home intrusion alerts integrated with **Alarmo**, tracking every
  movement across rooms and dynamically discovering the relevant camera (and
  optional smart power switch) for the breached area.

  ### 🔍 What it does

  - 🛡️ Respects Alarmo entry delays to prevent false alarms when returning home

  - 👣 Tracks every triggered sensor in real time while the alarm is active

  - 🧠 Dynamically discovers the camera for the breached room (or mapped
  open-space area) without code changes when adding new cameras

  - ⚡ Turns on the camera's smart switch if powered off, waits for the stream
  to come online, and triggers snapshot, video, and LLM Vision analysis
mode: parallel
max: 10
triggers:
  - alias: 🚨 Alarmo detected an intrusion (Triggered state)
    note: >-
      🛡️ Initial official alarm activation after any entry delay expires
    trigger: state
    entity_id: alarm_control_panel.alarmo
    to: triggered
    id: alarmo_triggered
  - alias: 🚪 Front Door Opened
    note: 🚪 Detects opening of the main entrance door
    trigger: state
    entity_id:
      - binary_sensor.front_door_contact
    to: 'on'
    id: sensore_violato
  - alias: 🛠️ Front Door Tampered
    note: ⚠️ Detects tampering on the front door sensor
    trigger: state
    entity_id:
      - binary_sensor.front_door_tamper
    to: 'on'
    id: sensore_violato
  - alias: 🚪 Back Door Opened
    note: 🚪 Detects opening of the external/back door
    trigger: state
    entity_id:
      - binary_sensor.back_door_contact
    to: 'on'
    id: sensore_violato
  - alias: 🛠️ Back Door Tampered
    note: ⚠️ Detects tampering on the external/back door sensor
    trigger: state
    entity_id:
      - binary_sensor.back_door_tamper
    to: 'on'
    id: sensore_violato
  - alias: 👤 Motion Detected in Entrance
    note: 🚶‍♂️ Tracks movement in the entrance area
    trigger: state
    entity_id:
      - binary_sensor.entrance_presence
    to: 'on'
    id: sensore_violato
  - alias: 👤 Motion Detected in Living Room
    note: 🚶‍♂️ Tracks movement in the living room
    trigger: state
    entity_id:
      - binary_sensor.living_room_motion
    to: 'on'
    id: sensore_violato
  - alias: 👤 Motion Detected in Bathroom
    note: 🚶‍♂️ Tracks movement in the bathroom
    trigger: state
    entity_id:
      - binary_sensor.bathroom_motion
    to: 'on'
    id: sensore_violato
  - alias: 👤 Motion Detected in Office
    note: 🚶‍♂️ Tracks movement in the office
    trigger: state
    entity_id:
      - binary_sensor.office_motion
    to: 'on'
    id: sensore_violato
  - alias: 👤 Motion Detected in Bedroom
    note: 🚶‍♂️ Tracks movement in the bedroom
    trigger: state
    entity_id:
      - binary_sensor.bedroom_motion
    to: 'on'
    id: sensore_violato
  - alias: 👤 Motion Detected in Hallway
    note: 🚶‍♂️ Tracks movement in the hallway
    trigger: state
    entity_id:
      - binary_sensor.hallway_motion
    to: 'on'
    id: sensore_violato
conditions:
  - alias: 👥 Verify nobody is home or forgotten phone override is enabled
    note: >-
      🏠 Allows execution only when the house is empty or when a phone was left
      inside
    condition: or
    conditions:
      - alias: 📱 Forgotten Phone override active
        note: 📲 Keeps the alarm active even if a phone was left at home
        condition: state
        entity_id: input_boolean.forgotten_phone
        state: 'on'
      - alias: 👥 Verify nobody is home
        note: 🚪 Checks that the global home occupancy sensor is off
        condition: state
        entity_id: binary_sensor.home_occupied
        state: 'off'
  - alias: >-
      🛡️ Verify active Alarmo breach (initial trigger or ongoing tracking)
    note: >-
      ⚖️ Blocks individual sensors during entry delay (pending), while allowing
      every sensor to report once Alarmo is triggered
    condition: or
    conditions:
      - alias: 🚨 Triggered directly by Alarmo
        note: 🔔 Initial official alarm activation
        condition: trigger
        id:
          - alarmo_triggered
      - alias: 📍 Alarmo already triggered (movement tracking)
        note: >-
          👣 Lets subsequent sensors report where the intruder is moving
        condition: state
        entity_id: alarm_control_panel.alarmo
        state: triggered
actions:
  - alias: >-
      🧩 Identify sensor, area, and dynamically discover the relevant camera
    note: >-
      🧠 Finds a camera in the breached sensor's area (or mapped open-space
      area) and locates its optional power switch
    variables:
      aree_condivise:
        Kitchen: Living Room
        Entrance: Living Room
      raw_open: '{{ state_attr(''alarm_control_panel.alarmo'', ''open_sensors'') }}'
      open_list: |-
        {% if raw_open is mapping %}
          {{ raw_open.keys() | list }}
        {% elif raw_open is iterable and raw_open is not string %}
          {{ raw_open | list }}
        {% else %}
          {{ [] }}
        {% endif %}
      triggering_sensor: |-
        {% if trigger.id == 'alarmo_triggered' and (open_list | length > 0) %}
          {{ open_list | first }}
        {% else %}
          {{ trigger.entity_id | default('alarm_control_panel.alarmo') }}
        {% endif %}
      name: >-
        {{ state_attr(triggering_sensor, 'friendly_name') or
        states[triggering_sensor].name | default('Alarm Sensor') }}
      device_class: '{{ state_attr(triggering_sensor, ''device_class'') | default('''') }}'
      area: |-
        {% set a = area_name(triggering_sensor) %} {% if not a %}
          {% set dev = device_id(triggering_sensor) %}
          {% set a = area_name(dev) if dev else none %}
        {% endif %} {{ a if a else 'Triggered' }}
      area_camera: >-
        {% if area in ['Triggered', ''] %}
          {{ '' }}
        {% elif (area_entities(area) | select('match', '^camera\\.') | list |
        count) > 0 %}
          {{ area }}
        {% else %}
          {% set ns = namespace(mapped='') %}
          {% for k, v in aree_condivise.items() %}
            {% if k | lower == area | lower %}
              {% set ns.mapped = v %}
            {% endif %}
          {% endfor %}
          {{ ns.mapped }}
        {% endif %}
      telecamera_target: |-
        {% if area_camera == '' %}
          {{ '' }}
        {% else %}
          {% set all_cams = area_entities(area_camera) | select('match', '^camera\\.') | list %}
          {% set labeled_cams = all_cams | select('in', label_entities('telecamera')) | list %}
          {% set main_cams = all_cams | select('search', '(main|hd)') | list %}
          {% if labeled_cams | count > 0 %}
            {{ labeled_cams | first }}
          {% elif main_cams | count > 0 %}
            {{ main_cams | first }}
          {% elif all_cams | count > 0 %}
            {{ all_cams | first }}
          {% else %}
            {{ '' }}
          {% endif %}
        {% endif %}
      switch_target: |-
        {% if area_camera == '' or telecamera_target == '' %}
          {{ '' }}
        {% else %}
          {% set all_switches = area_entities(area_camera) | select('match', '^switch\\.') | list %}
          {% set labeled_switches = all_switches | select('in', label_entities('telecamera')) | list %}
          {% set named_switches = namespace(found=[]) %}
          {% for sw in all_switches %}
            {% set fn = state_attr(sw, 'friendly_name') | default('') | lower %}
            {% if 'telecamera' in sw or 'camera' in sw or 'telecamera' in fn or 'camera' in fn %}
              {% set named_switches.found = named_switches.found + [sw] %}
            {% endif %}
          {% endfor %}
          {% if labeled_switches | count > 0 %}
            {{ labeled_switches | first }}
          {% elif named_switches.found | count > 0 %}
            {{ named_switches.found | first }}
          {% else %}
            {{ '' }}
          {% endif %}
        {% endif %}
      ha_copertura_video: '{{ telecamera_target != '''' }}'
      time: '{{ now().strftime(''%H:%M:%S'') }}'
      emoji: >-
        {% if device_class in ['motion', 'occupancy', 'presence'] %}
          👤
        {% elif device_class in ['door', 'window', 'opening'] %}
          🚪
        {% elif device_class == 'tamper' %}
          🛠️
        {% elif device_class == 'person' %}
          🕵️
        {% elif 'motion' in triggering_sensor and 'camera' in triggering_sensor
        %}
          🎯
        {% else %}
          ⚠️
        {% endif %}
      event: >-
        {% if device_class in ['motion', 'occupancy', 'presence'] %}
          At {{ time }}, {{ emoji }} {{ name }} detected motion in {{ area }}
        {% elif device_class in ['door', 'window', 'opening'] %}
          At {{ time }}, {{ emoji }} {{ name }} detected an opening in {{ area }}
        {% elif device_class == 'tamper' %}
          At {{ time }}, {{ emoji }} {{ name }} detected tampering in {{ area }}
        {% elif device_class == 'person' %}
          At {{ time }}, {{ emoji }} {{ name }} detected a Person in {{ area }}
        {% elif 'motion' in triggering_sensor and 'camera' in triggering_sensor
        %}
          At {{ time }}, {{ emoji }} {{ name }} detected Motion in {{ area }}
        {% else %}
          At {{ time }}, {{ emoji }} {{ name }} detected an event in {{ area }}
        {% endif %}
      message: ⚠️ {{ event }}
      title: 🚨 Alarm {{ area }}
  - alias: 📷 Power on area camera (if equipped with a smart switch)
    note: >-
      ⚡ If a powered-off switch was found for the breached area, turns it on
      and waits for the camera stream
    if:
      - alias: 🔌 Area has a camera with a powered-off switch
        note: 🔍 Checks that switch_target is set and currently off
        condition: template
        value_template: >-
          {{ ha_copertura_video and switch_target != '' and
          is_state(switch_target, 'off') }}
    then:
      - alias: ⚡ Turn on camera power switch
        note: 📹 Powers on the smart plug linked to the camera area
        action: switch.turn_on
        target:
          entity_id: '{{ switch_target }}'
        data: {}
      - alias: ⏳ Wait for camera stream to come online
        note: >-
          📡 Waits for camera boot before capturing snapshots, video, and AI
          analysis
        wait_template: '{{ states(telecamera_target) not in [''unavailable'', ''unknown''] }}'
        timeout:
          hours: 0
          minutes: 0
          seconds: 25
          milliseconds: 0
        continue_on_timeout: true
  - alias: 🧱 Create persistent notification in Home Assistant
    note: 📌 Creates an alert in the Home Assistant sidebar
    action: persistent_notification.create
    data:
      title: '{{ title }}'
      message: '{{ message }}'
  - alias: 📱 Send multimedia camera report or text-only tracking alert
    note: >-
      🎥 Captures snapshot, video, and AI analysis when a camera covers the
      area; otherwise sends a text-only tracking alert
    if:
      - alias: 📹 Check if a camera covers the breached area
        note: 🎯 Verifies auto-discovery found a target camera
        condition: template
        value_template: '{{ ha_copertura_video }}'
    then:
      - delay:
          hours: 0
          minutes: 0
          seconds: 3
          milliseconds: 0
        alias: ⏳ Wait for framing stabilization
      - alias: >-
          📷 Capture snapshot, record video, analyze with AI, and notify from
          area camera
        note: >-
          🤖 Passes telecamera_target and switch_target dynamically to the
          Home Security Report script
        action: script.rapporto_sicurezza_casa
        data:
          camera_entity: '{{ telecamera_target }}'
          camera_switch: '{{ switch_target }}'
          take_photo: true
          take_video: true
          send_notification: true
          enable_llm_vision: true
          custom_title: '{{ title }}'
          custom_message: '{{ message }}'
    else:
      - alias: 📱 Send text-only room tracking notification
        note: >-
          💬 Reports movement in areas without a camera (e.g., Bathroom,
          Hallway, Bedroom)
        action: script.rapporto_sicurezza_casa
        data:
          take_photo: false
          send_notification: true
          custom_title: '{{ title }}'
          custom_message: '{{ message }}'
`,_=`alias: Allarme
description: >
  ## 🚨 Automazione Allarme Casa (Alarmo + Auto-Discovery Telecamere)

  Gestisce l’allarme domestico integrato con **Alarmo**, tracciando ogni
  spostamento dell'intruso e individuando automaticamente la telecamera (e
  l'eventuale presa smart) competente per l'area violata.

  ### 🔍 Cosa fa

  - 🛡️ Rispetta i ritardi d'ingresso di Alarmo evitando falsi allarmi al
  rientro

  - 👣 Traccia in tempo reale ogni singolo sensore violato mentre l'allarme è
  attivo

  - 🧠 Scopre dinamicamente la telecamera dell'area (o dell'area open-space
  collegata) senza richiedere modifiche al codice per future telecamere

  - ⚡ Accende lo switch della telecamera se presente e spento, attendendo
  l'avvio dello stream prima di acquisire foto, video e analisi LLM Vision
mode: parallel
max: 10
triggers:
  - alias: 🚨 Alarmo ha rilevato un'intrusione (Stato Triggered)
    note: >-
      🛡️ Prima attivazione effettiva dell'allarme al termine di eventuali
      ritardi d'ingresso
    trigger: state
    entity_id: alarm_control_panel.allarme
    to: triggered
    id: alarmo_triggered
  - alias: 🚪 Apertura Porta Ingresso
    note: 🚪 Rileva l'apertura della porta d'ingresso principale
    trigger: state
    entity_id:
      - binary_sensor.porta_ingresso
    to: 'on'
    id: sensore_violato
  - alias: 🛠️ Manomissione Porta Ingresso
    note: ⚠️ Rileva il tentativo di sabotaggio del sensore porta ingresso
    trigger: state
    entity_id:
      - binary_sensor.porta_ingresso_tamper
    to: 'on'
    id: sensore_violato
  - alias: 🚪 Apertura Porta Esterno
    note: 🚪 Rileva l'apertura della porta esterna
    trigger: state
    entity_id:
      - binary_sensor.porta_esterno
    to: 'on'
    id: sensore_violato
  - alias: 🛠️ Manomissione Porta Esterno
    note: ⚠️ Rileva il tentativo di sabotaggio del sensore porta esterna
    trigger: state
    entity_id:
      - binary_sensor.porta_esterno_tamper
    to: 'on'
    id: sensore_violato
  - alias: 👤 Rilevato Movimento all'ingresso (Sensore)
    note: 🚶‍♂️ Traccia spostamenti nell'area ingresso
    trigger: state
    entity_id:
      - binary_sensor.presence_ingresso
    to: 'on'
    id: sensore_violato
  - alias: 👤 Rilevato Movimento in Salotto (Sensore)
    note: 🚶‍♂️ Traccia spostamenti nel salotto
    trigger: state
    entity_id:
      - binary_sensor.movimento_salotto
    to: 'on'
    id: sensore_violato
  - alias: 👤 Rilevato Movimento in Bagno
    note: 🚶‍♂️ Traccia spostamenti nel bagno
    trigger: state
    entity_id:
      - binary_sensor.movimento_bagno
    to: 'on'
    id: sensore_violato
  - alias: 👤 Rilevato Movimento in Ufficio
    note: 🚶‍♂️ Traccia spostamenti nell'ufficio
    trigger: state
    entity_id:
      - binary_sensor.movimento_ufficio
    to: 'on'
    id: sensore_violato
  - alias: 👤 Movimento Rilevato in Camera
    note: 🚶‍♂️ Traccia spostamenti nella camera da letto
    trigger: state
    entity_id:
      - binary_sensor.movimento_camera
    to: 'on'
    id: sensore_violato
  - alias: 👤 Movimento Rilevato in Corridoio
    note: 🚶‍♂️ Traccia spostamenti nel corridoio
    trigger: state
    entity_id:
      - binary_sensor.movimento_corridoio
    to: 'on'
    id: sensore_violato
conditions:
  - alias: 👥 Verifica assenza in casa o telefono dimenticato
    note: >-
      🏠 Consente l'esecuzione solo se la casa è vuota o se un telefono è stato
      lasciato in casa
    condition: or
    conditions:
      - alias: 📱 Telefono Dimenticato attivo
        note: 📲 Abilita l'allarme anche in presenza del telefono lasciato a casa
        condition: state
        entity_id: input_boolean.telefono_dimenticato
        state: 'on'
      - alias: 👥 Verifica che nessuno sia in casa
        note: 🚪 Controlla che il sensore globale di presenza sia su assente
        condition: state
        entity_id: binary_sensor.qualcuno_in_casa
        state: 'off'
  - alias: >-
      🛡️ Verifica attivazione effettiva Alarmo (Prima violazione o tracciamento
      attivo)
    note: >-
      ⚖️ Blocca i sensori durante il ritardo d'ingresso (pending), ma permette a
      ogni sensore di notificare una volta che Alarmo è triggered
    condition: or
    conditions:
      - alias: 🚨 Trigger proveniente da Alarmo appena scattato
        note: 🔔 Prima attivazione ufficiale dell'allarme
        condition: trigger
        id:
          - alarmo_triggered
      - alias: 📍 Alarmo già in stato triggered (Tracciamento spostamenti)
        note: >-
          👣 Permette ai sensori successivi di notificare dove si sta spostando
          l'intruso
        condition: state
        entity_id: alarm_control_panel.allarme
        state: triggered
actions:
  - alias: >-
      🧩 Identifica sensore, area e scopri dinamicamente la telecamera
      competente
    note: >-
      🧠 Cerca una telecamera nell'area del sensore violato (o nell'area
      open-space associata) e individua l'eventuale switch di alimentazione
    variables:
      aree_condivise:
        Cucina: Soggiorno
        Ingresso: Soggiorno
      raw_open: '{{ state_attr(''alarm_control_panel.allarme'', ''open_sensors'') }}'
      open_list: |-
        {% if raw_open is mapping %}
          {{ raw_open.keys() | list }}
        {% elif raw_open is iterable and raw_open is not string %}
          {{ raw_open | list }}
        {% else %}
          {{ [] }}
        {% endif %}
      triggering_sensor: |-
        {% if trigger.id == 'alarmo_triggered' and (open_list | length > 0) %}
          {{ open_list | first }}
        {% else %}
          {{ trigger.entity_id | default('alarm_control_panel.allarme') }}
        {% endif %}
      name: >-
        {{ state_attr(triggering_sensor, 'friendly_name') or
        states[triggering_sensor].name | default('Sensore Allarme') }}
      device_class: '{{ state_attr(triggering_sensor, ''device_class'') | default('''') }}'
      area: |-
        {% set a = area_name(triggering_sensor) %} {% if not a %}
          {% set dev = device_id(triggering_sensor) %}
          {% set a = area_name(dev) if dev else none %}
        {% endif %} {{ a if a else 'Scattato' }}
      area_camera: >-
        {% if area in ['Scattato', ''] %}
          {{ '' }}
        {% elif (area_entities(area) | select('match', '^camera\\.') | list |
        count) > 0 %}
          {{ area }}
        {% else %}
          {% set ns = namespace(mapped='') %}
          {% for k, v in aree_condivise.items() %}
            {% if k | lower == area | lower %}
              {% set ns.mapped = v %}
            {% endif %}
          {% endfor %}
          {{ ns.mapped }}
        {% endif %}
      telecamera_target: |-
        {% if area_camera == '' %}
          {{ '' }}
        {% else %}
          {% set all_cams = area_entities(area_camera) | select('match', '^camera\\.') | list %}
          {% set labeled_cams = all_cams | select('in', label_entities('telecamera')) | list %}
          {% set main_cams = all_cams | select('search', '(main|hd)') | list %}
          {% if labeled_cams | count > 0 %}
            {{ labeled_cams | first }}
          {% elif main_cams | count > 0 %}
            {{ main_cams | first }}
          {% elif all_cams | count > 0 %}
            {{ all_cams | first }}
          {% else %}
            {{ '' }}
          {% endif %}
        {% endif %}
      switch_target: |-
        {% if area_camera == '' or telecamera_target == '' %}
          {{ '' }}
        {% else %}
          {% set all_switches = area_entities(area_camera) | select('match', '^switch\\.') | list %}
          {% set labeled_switches = all_switches | select('in', label_entities('telecamera')) | list %}
          {% set named_switches = namespace(found=[]) %}
          {% for sw in all_switches %}
            {% set fn = state_attr(sw, 'friendly_name') | default('') | lower %}
            {% if 'telecamera' in sw or 'camera' in sw or 'telecamera' in fn or 'camera' in fn %}
              {% set named_switches.found = named_switches.found + [sw] %}
            {% endif %}
          {% endfor %}
          {% if labeled_switches | count > 0 %}
            {{ labeled_switches | first }}
          {% elif named_switches.found | count > 0 %}
            {{ named_switches.found | first }}
          {% else %}
            {{ '' }}
          {% endif %}
        {% endif %}
      ha_copertura_video: '{{ telecamera_target != '''' }}'
      time: '{{ now().strftime(''%H:%M:%S'') }}'
      emoji: >-
        {% if device_class in ['motion', 'occupancy', 'presence'] %}
          👤
        {% elif device_class in ['door', 'window', 'opening'] %}
          🚪
        {% elif device_class == 'tamper' %}
          🛠️
        {% elif device_class == 'person' %}
          🕵️
        {% elif 'motion' in triggering_sensor and 'camera' in triggering_sensor
        %}
          🎯
        {% else %}
          ⚠️
        {% endif %}
      event: >-
        {% if device_class in ['motion', 'occupancy', 'presence'] %}
          Alle {{ time }}, {{ emoji }} {{ name }} ha rilevato un movimento in {{ area }}
        {% elif device_class in ['door', 'window', 'opening'] %}
          Alle {{ time }}, {{ emoji }} {{ name }} ha rilevato un'apertura in {{ area }}
        {% elif device_class == 'tamper' %}
          Alle {{ time }}, {{ emoji }} {{ name }} ha rilevato un tentativo di manomissione in {{ area }}
        {% elif device_class == 'person' %}
          Alle {{ time }}, {{ emoji }} {{ name }} ha rilevato una Persona in {{ area }}
        {% elif 'motion' in triggering_sensor and 'camera' in triggering_sensor
        %}
          Alle {{ time }}, {{ emoji }} {{ name }} ha rilevato un Movimento in {{ area }}
        {% else %}
          Alle {{ time }}, {{ emoji }} {{ name }} ha rilevato un evento in {{ area }}
        {% endif %}
      message: ⚠️ {{ event }}
      title: 🚨 Allarme {{ area }}
  - alias: 📷 Controllo accensione Telecamera competente (se dotata di switch)
    note: >-
      ⚡ Se per l'area violata è stato individuato uno switch spento, lo accende
      e attende lo stream video
    if:
      - alias: 🔌 Area coperta da telecamera con switch di alimentazione spento
        note: 🔍 Verifica che switch_target sia valorizzato e nello stato off
        condition: template
        value_template: >-
          {{ ha_copertura_video and switch_target != '' and
          is_state(switch_target, 'off') }}
    then:
      - alias: ⚡ Accendi alimentazione della telecamera competente
        note: 📹 Attiva lo switch associato all'area della telecamera
        action: switch.turn_on
        target:
          entity_id: '{{ switch_target }}'
        data: {}
      - alias: ⏳ Attendi disponibilità stream telecamera
        note: >-
          📡 Aspetta il boot della telecamera prima di acquisire foto, video e
          analisi AI
        wait_template: '{{ states(telecamera_target) not in [''unavailable'', ''unknown''] }}'
        timeout:
          hours: 0
          minutes: 0
          seconds: 25
          milliseconds: 0
        continue_on_timeout: true
  - alias: 🧱 Notifica persistente in Home Assistant
    note: 📌 Crea o aggiorna la notifica persistente nella barra laterale di HA
    action: persistent_notification.create
    data:
      title: '{{ title }}'
      message: '{{ message }}'
  - alias: 📱 Invio rapporto multimediale dalla telecamera competente o solo testo
    note: >-
      🎥 Se esiste una telecamera per l'area acquisisce foto, video e analisi AI
      da quella camera; altrimenti invia solo notifica testuale
    if:
      - alias: 📹 Verifica presenza telecamera per l'area violata
        note: 🎯 Controlla se l'auto-discovery ha individuato una telecamera
        condition: template
        value_template: '{{ ha_copertura_video }}'
    then:
      - delay:
          hours: 0
          minutes: 0
          seconds: 3
          milliseconds: 0
        alias: ⏳ Attendi inquadratura
      - alias: >-
          📷 Scatta foto, registra video, analizza con AI e invia notifica dalla
          telecamera dell'area
        note: >-
          🤖 Passa dinamicamente telecamera_target e switch_target allo script
          di sicurezza
        action: script.rapporto_sicurezza_casa
        data:
          camera_entity: '{{ telecamera_target }}'
          camera_switch: '{{ switch_target }}'
          take_photo: true
          take_video: true
          send_notification: true
          enable_llm_vision: true
          custom_title: '{{ title }}'
          custom_message: '{{ message }}'
    else:
      - alias: 📱 Invia solo notifica di tracciamento stanza
        note: >-
          💬 Segnala lo spostamento in un'area priva di telecamera (es. Bagno,
          Corridoio, Camera)
        action: script.rapporto_sicurezza_casa
        data:
          take_photo: false
          send_notification: true
          custom_title: '{{ title }}'
          custom_message: '{{ message }}'
`,r={en:m,it:_},h=JSON.parse('{"title":"Home Alarm & Intrusion Tracking","description":"Alarmo-integrated Home Assistant automation with real-time room tracking, dynamic camera & smart-plug auto-discovery, and multimedia alerts via the Home Security Report script.","frontmatter":{"title":"Home Alarm & Intrusion Tracking","description":"Alarmo-integrated Home Assistant automation with real-time room tracking, dynamic camera & smart-plug auto-discovery, and multimedia alerts via the Home Security Report script."},"headers":[],"relativePath":"showcase/automations/alarm-intrusion-tracking.md","filePath":"showcase/automations/alarm-intrusion-tracking.md"}'),g={name:"showcase/automations/alarm-intrusion-tracking.md"},v=Object.assign(g,{setup(p){return(u,e)=>{const s=a("RelatedGuides"),t=a("LinkCard"),l=a("MultiLangYaml");return c(),d("div",null,[e[0]||(e[0]=i('<h1 id="🚨-home-alarm-intrusion-tracking" tabindex="-1">🚨 Home Alarm &amp; Intrusion Tracking <a class="header-anchor" href="#🚨-home-alarm-intrusion-tracking" aria-label="Permalink to &quot;🚨 Home Alarm &amp; Intrusion Tracking&quot;">​</a></h1><div class="note custom-block github-alert"><p class="custom-block-title">NOTE</p><p><em><strong>Last Updated:</strong> 27 November 2026</em></p></div><p>Integrates with <strong>Alarmo</strong> (<code>mode: parallel</code>, <code>max: 10</code>) to handle home intrusion alerts without false positives during entry delays, track an intruder&#39;s movement room by room once triggered, power on the breached room&#39;s camera if needed, and delegate snapshots, 30s video clips, and AI analysis to the companion <strong><a href="/docs/showcase/scripts/home-security-report">Home Security Report</a></strong> script.</p><h2 id="🔗-connected-script-integrations" tabindex="-1">🔗 Connected Script &amp; Integrations <a class="header-anchor" href="#🔗-connected-script-integrations" aria-label="Permalink to &quot;🔗 Connected Script &amp; Integrations&quot;">​</a></h2>',4)),n(s,{items:[{icon:"🔎",tag:"Connected Script",title:"Home Security Report",description:"Called automatically in Single-Camera Alarm Mode or text-only tracking mode.",link:"/showcase/scripts/home-security-report"}]}),n(t,{url:"https://github.com/nielsfaber/alarmo",title:"🚨 Alarmo",description:"Easy-to-use alarm system integration for Home Assistant."}),n(t,{url:"https://github.com/valentinfrlch/llmvision-card",title:"🧠 LLM Vision",description:"Optional AI image analysis integration and card for Home Assistant cameras."}),e[1]||(e[1]=i('<h2 id="🔍-how-it-works" tabindex="-1">🔍 How It Works <a class="header-anchor" href="#🔍-how-it-works" aria-label="Permalink to &quot;🔍 How It Works&quot;">​</a></h2><ol><li><strong>Triggers (Alarmo + Security Sensors)</strong>: <ul><li>Listens to <code>alarm_control_panel.allarme</code> (or <code>alarm_control_panel.alarmo</code>) entering <code>triggered</code> (<code>id: alarmo_triggered</code>) after any entry delay expires.</li><li>Listens to door/window contact, tamper, and room motion/presence sensors (<code>id: sensore_violato</code>) for continuous movement tracking.</li></ul></li><li><strong>Double Guard Conditions</strong>: <ul><li><strong>Occupancy check</strong>: runs only when nobody is home (<code>binary_sensor.qualcuno_in_casa</code> / <code>home_occupied</code> is <code>off</code>) or when the <code>input_boolean</code> forgotten-phone override is <code>on</code>.</li><li><strong>Delay-safe trigger check</strong>: blocks individual sensors while Alarmo is <code>pending</code> (entry delay), allowing alerts only on <code>alarmo_triggered</code> or while Alarmo is already <code>triggered</code>.</li></ul></li><li><strong>Dynamic Camera &amp; Power Switch Auto-Discovery</strong>: <ul><li>Identifies the breached sensor (reading Alarmo&#39;s <code>open_sensors</code> attribute on initial trigger) and resolves its Home Assistant area.</li><li>Maps open-space rooms (e.g., <code>Kitchen</code> / <code>Entrance</code> → <code>Living Room</code>) via <code>aree_condivise</code> when an area has no camera of its own.</li><li>Automatically picks the room&#39;s camera (prioritizing the <code>telecamera</code> label, then <code>main</code>/<code>hd</code> streams) and its smart power switch.</li></ul></li><li><strong>Smart Plug Wake-Up &amp; Multimedia Dispatch</strong>: <ul><li>If the discovered camera switch is <code>off</code>, turns it on and waits for the stream to leave <code>unavailable</code>/<code>unknown</code>.</li><li>Creates a persistent notification in Home Assistant.</li><li>Calls <strong><a href="/docs/showcase/scripts/home-security-report">Home Security Report</a></strong> with <code>camera_entity</code>, <code>camera_switch</code>, <code>take_photo: true</code>, <code>take_video: true</code>, <code>send_notification: true</code>, and <code>enable_llm_vision: true</code> (or <code>take_photo: false</code> if the room has no camera).</li></ul></li></ol><div class="warning custom-block"><p class="custom-block-title">Customization Required Before Saving</p><p>All personal device UUIDs have been replaced with clean, readable state triggers. Before saving in Home Assistant:</p><ul><li>Replace the <code>binary_sensor.*</code>, <code>alarm_control_panel.*</code>, and <code>input_boolean.*</code> entity IDs with your own entities.</li><li>Adjust the <code>aree_condivise</code> dictionary if you have open-space rooms sharing a single camera.</li><li>Verify that the action <code>script.rapporto_sicurezza_casa</code> matches the entity ID of your <strong><a href="/docs/showcase/scripts/home-security-report">Home Security Report</a></strong> script.</li></ul></div><h2 id="📜-full-automation-yaml" tabindex="-1">📜 Full Automation YAML <a class="header-anchor" href="#📜-full-automation-yaml" aria-label="Permalink to &quot;📜 Full Automation YAML&quot;">​</a></h2><div class="info custom-block"><p class="custom-block-title">Import in Home Assistant</p><p>Go to <strong>Settings -&gt; Automations &amp; Scenes -&gt; Create Automation -&gt; Edit in YAML</strong> and paste the configuration below. Use the language selector to switch between English and Italian.</p></div>',5)),n(l,{title:"Home Alarm & Intrusion Tracking",en:o(r).en,it:o(r).it,"default-lang":"en"},null,8,["en","it"])])}}});export{h as __pageData,v as default};
