import{C as s,o as d,c as _,a2 as i,E as n,j as o,a as p,k as a}from"./chunks/framework.C-kbcMEM.js";const m=`alias: 🏠 Home Presence (MQTT)
description: >-
  Updates home presence status via MQTT Auto-Discovery.

  Determines who is home using resident device trackers and Wi-Fi SSID sensors.

  Publishes MQTT sensors for:

  - Someone Home

  - Person 1 Home

  - Person 2 Home

  - Everyone Home

  - Present People (list)

  - Guests & Present Guests list
mode: single
triggers:
  - entity_id:
      - device_tracker.person_1_phone
      - sensor.person_1_phone_wifi_connection
      - device_tracker.person_2_phone
      - sensor.person_2_phone_ssid
    trigger: state
    alias: 📱 Resident devices change state
  - alias: 📱 Guest devices change state (optional manual list)
    entity_id:
      - device_tracker.guest_1_phone
      - device_tracker.guest_2_phone
    trigger: state
    enabled: false
  - alias: 📱 Guest devices change state (dynamic via 'guest' label)
    event_type: state_changed
    event_data:
      old_state:
        state:
          - home
          - not_home
      new_state:
        state:
          - home
          - not_home
    trigger: event
  - event: start
    trigger: homeassistant
conditions:
  - condition: template
    alias: 👨‍👩‍👧‍👦 If event-triggered, allow only entities labeled 'guest'
    value_template: |
      {% if trigger.platform != 'event' %}
        true
      {% else %}
        {% set eid = trigger.event.data.entity_id %}
        {% set guest = label_entities('guest') %}
        {{ guest is iterable and eid in guest }}
      {% endif %}
actions:
  - alias: 🛜 Define valid home Wi-Fi SSIDs
    variables:
      valid_wifi:
        - Home_WiFi_5G
        - Home_WiFi_2.4G
        - Home_WiFi_IoT
  - alias: 👥 Define resident entity variables
    variables:
      person1_device: device_tracker.person_1_phone
      person1_wifi: sensor.person_1_phone_wifi_connection
      person2_device: device_tracker.person_2_phone
      person2_wifi: sensor.person_2_phone_ssid
  - alias: 👥 Define guest entity variables
    variables:
      guest_devices: []
      guest_label: >
        {% set guests = label_entities('guest') %}
        {% set ns = namespace(valid=[]) %}
        {% for e in guests %}
          {% if e.startswith('device_tracker.')
             and states(e) not in ['unknown', 'unavailable'] %}
            {% set ns.valid = ns.valid + [e] %}
          {% endif %}
        {% endfor %}
        {{ ns.valid }}
      all_guests: >
        {% set combined = guest_devices + guest_label %}
        {{ combined | unique | list }}
      present_guest: |
        [
          {% for dev in all_guests if is_state(dev, 'home') %}
            "{{ dev.split('.')[-1] | replace('_', ' ') | title }}"{% if not loop.last %},{% endif %}
          {% endfor %}
        ]
  - alias: 📱 Define MQTT sensor entity variables
    variables:
      someone_home: binary_sensor.someone_home
      person1_home: binary_sensor.person_1_home
      person2_home: binary_sensor.person_2_home
      everyone_home: binary_sensor.everyone_home
      guest_home: binary_sensor.guests
  - alias: 🟢 Configure 'Someone Home' MQTT sensor
    action: mqtt.publish
    data:
      topic: homeassistant/binary_sensor/home_presence/config
      retain: true
      payload: |-
        {
          "name": "Someone Home",
          "unique_id": "home_presence_mqtt",
          "state_topic": "homeassistant/binary_sensor/home_presence/state",
          "json_attributes_topic": "homeassistant/binary_sensor/home_presence/attributes",
          "device_class": "presence",
          "icon": "{% if is_state(someone_home, 'on') %}m3rf:location-home{% else %}m3rf:location-away{% endif %}",
          "device": {
            "identifiers": ["home_presence_system"],
            "name": "Home Presence System",
            "model": "Advanced Presence v1.0",
            "manufacturer": "Home Assistant Custom"
          }
        }
  - alias: 📶 Publish 'Someone Home' state
    action: mqtt.publish
    data:
      topic: homeassistant/binary_sensor/home_presence/state
      retain: true
      payload: >-
        {% set p1 = is_state(person1_device, 'home')
           or states(person1_wifi) in valid_wifi %}
        {% set p2 = is_state(person2_device, 'home')
           or states(person2_wifi) in valid_wifi %}
        {% if p1 or p2 or present_guest | length > 0 %}ON{% else %}OFF{% endif %}
  - alias: 📱 Publish 'Someone Home' attributes
    action: mqtt.publish
    data:
      topic: homeassistant/binary_sensor/home_presence/attributes
      retain: true
      payload: |-
        {%- set p1 = is_state(person1_device, 'home')
           or states(person1_wifi) in valid_wifi -%}
        {%- set p2 = is_state(person2_device, 'home')
           or states(person2_wifi) in valid_wifi -%}
        {%- set present = [] -%}
        {%- if p1 -%}
          {%- set present = present + ['Person 1'] -%}
        {%- endif -%}
        {%- if p2 -%}
          {%- set present = present + ['Person 2'] -%}
        {%- endif -%}
        {
          "person_1_home": {{ p1 | tojson }},
          "person_2_home": {{ p2 | tojson }},
          "present_people": {{ present | tojson }},
          "everyone_home": {{ (p1 and p2) | tojson }}
        }
  - alias: 🟢 Configure 'Person 1 Home' MQTT sensor
    action: mqtt.publish
    data:
      topic: homeassistant/binary_sensor/person_1_home/config
      retain: true
      payload: |-
        {
          "name": "Person 1 Home",
          "unique_id": "person_1_home_mqtt",
          "state_topic": "homeassistant/binary_sensor/person_1_home/state",
          "device_class": "presence",
          "icon": "{% if is_state(person1_home, 'on') %}mdi:account{% else %}mdi:account-outline{% endif %}",
          "device": {"identifiers": ["home_presence_system"]}
        }
  - alias: 📶 Publish 'Person 1 Home' state
    action: mqtt.publish
    data:
      topic: homeassistant/binary_sensor/person_1_home/state
      retain: true
      payload: |-
        {% if is_state(person1_device, 'home')
           or states(person1_wifi) in valid_wifi %}ON{% else %}OFF{% endif %}
  - alias: 🟢 Configure 'Person 2 Home' MQTT sensor
    action: mqtt.publish
    data:
      topic: homeassistant/binary_sensor/person_2_home/config
      retain: true
      payload: |-
        {
          "name": "Person 2 Home",
          "unique_id": "person_2_home_mqtt",
          "state_topic": "homeassistant/binary_sensor/person_2_home/state",
          "device_class": "presence",
          "icon": "{% if is_state(person2_home, 'on') %}mdi:account{% else %}mdi:account-outline{% endif %}",
          "device": {"identifiers": ["home_presence_system"]}
        }
  - alias: 📶 Publish 'Person 2 Home' state
    action: mqtt.publish
    data:
      topic: homeassistant/binary_sensor/person_2_home/state
      retain: true
      payload: |-
        {% if is_state(person2_device, 'home')
           or states(person2_wifi) in valid_wifi %}ON{% else %}OFF{% endif %}
  - alias: 🟢 Configure 'Everyone Home' MQTT sensor
    action: mqtt.publish
    data:
      topic: homeassistant/binary_sensor/everyone_home/config
      retain: true
      payload: |-
        {
          "name": "Everyone Home",
          "unique_id": "everyone_home_mqtt",
          "state_topic": "homeassistant/binary_sensor/everyone_home/state",
          "device_class": "presence",
          "icon": "{% if is_state(everyone_home, 'on') %}mdi:account-multiple{% else %}mdi:account-multiple-outline{% endif %}",
          "device": {"identifiers": ["home_presence_system"]}
        }
  - alias: 📶 Publish 'Everyone Home' state
    action: mqtt.publish
    data:
      topic: homeassistant/binary_sensor/everyone_home/state
      retain: true
      payload: |-
        {% set p1_home =
           is_state(person1_device, 'home')
           or states(person1_wifi) in valid_wifi
        %}
        {% set p2_home =
           is_state(person2_device, 'home')
           or states(person2_wifi) in valid_wifi
        %}
        {% set total_guests = all_guests | length %}
        {% set present_guests = present_guest | length %}
        {% if p1_home
           and p2_home
           and (total_guests == 0 or present_guests == total_guests)
        %}
        ON
        {% else %}
        OFF
        {% endif %}
  - alias: 🟢 Configure 'Present People' MQTT sensor
    action: mqtt.publish
    data:
      topic: homeassistant/sensor/present_people/config
      retain: true
      payload: |-
        {
          "name": "Present People",
          "unique_id": "present_people_mqtt",
          "state_topic": "homeassistant/sensor/present_people/state",
          "icon": "mdi:format-list-bulleted",
          "device": {"identifiers": ["home_presence_system"]}
        }
  - alias: 📋 Publish 'Present People' state
    action: mqtt.publish
    data:
      topic: homeassistant/sensor/present_people/state
      retain: true
      payload: |-
        {% set present = [] %}
        {% if is_state(person1_device, 'home')
           or states(person1_wifi) in valid_wifi %}
          {% set present = present + ['Person 1'] %}
        {% endif %}
        {% if is_state(person2_device, 'home')
           or states(person2_wifi) in valid_wifi %}
          {% set present = present + ['Person 2'] %}
        {% endif %}
        {{ present | join(', ') if present | length > 0 else 'Nobody' }}
  - alias: 🟢 Configure 'Guests' MQTT binary sensor
    action: mqtt.publish
    data:
      topic: homeassistant/binary_sensor/guest_devices/config
      retain: true
      payload: |-
        {
          "name": "Guests",
          "unique_id": "guest_devices_mqtt",
          "state_topic": "homeassistant/binary_sensor/guest_devices/state",
          "device_class": "presence",
          "json_attributes_topic": "homeassistant/binary_sensor/guest_devices/attributes",
          "icon": "{% if is_state(guest_home, 'on') %}mdi:account-group{% else %}mdi:account-group-outline{% endif %}",
          "device": {"identifiers": ["home_presence_system"]}
        }
    enabled: true
  - alias: 📤 Publish 'Guests' state
    action: mqtt.publish
    data:
      topic: homeassistant/binary_sensor/guest_devices/state
      retain: true
      payload: |
        {% if present_guest | length > 0 %}
          ON
        {% else %}
          OFF
        {% endif %}
  - alias: 📤 Publish 'Guests' attributes
    action: mqtt.publish
    data:
      topic: homeassistant/binary_sensor/guest_devices/attributes
      retain: true
      payload: |-
        {
          "manual_list": {{ guest_devices | tojson }},
          "guest_label": {{ guest_label | tojson }},
          "all_guests": {{ all_guests | tojson }},
          "present_guest": {{ present_guest | tojson }}
        }
  - alias: 🟢 Configure 'Present Guests' MQTT sensor
    action: mqtt.publish
    data:
      topic: homeassistant/sensor/present_guest_people/config
      retain: true
      payload: |-
        {
          "name": "Present Guests",
          "unique_id": "present_guest_people_mqtt",
          "state_topic": "homeassistant/sensor/present_guest_people/state",
          "icon": "mdi:format-list-bulleted",
          "device": {"identifiers": ["home_presence_system"]}
        }
  - alias: 📋 Publish 'Present Guests' state
    action: mqtt.publish
    data:
      topic: homeassistant/sensor/present_guest_people/state
      retain: true
      payload: |-
        {% set present = [] %}
        {% if present_guest | length > 0 %}
          {% set present = present + present_guest %}
        {% endif %}
        {{ present | join(', ') if present | length > 0 else 'Nobody' }}
`,u=`alias: 🏠 Presenza Casa (MQTT)
description: >-
  Aggiorna lo stato di presenza in casa tramite MQTT.

  Determina chi è presente basandosi sui device tracker dei residenti e sulla
  connessione Wi-Fi.

  Crea sensori MQTT per:

  - Qualcuno in casa

  - Persona 1

  - Persona 2

  - Tutti in casa

  - Persone presenti (lista)

  - Ospiti e lista ospiti presenti
mode: single
triggers:
  - entity_id:
      - device_tracker.persona_1_phone
      - sensor.persona_1_phone_wifi_connection
      - device_tracker.persona_2_phone
      - sensor.persona_2_phone_ssid
    trigger: state
    alias: 📱 Dispositivi cambiano stato
  - alias: 📱 Dispositivi ospiti cambiano stato (lista manuale opzionale)
    entity_id:
      - device_tracker.ospite_1_phone
      - device_tracker.ospite_2_phone
    trigger: state
    enabled: false
  - alias: 📱 Ospiti cambiano stato (dinamico via label 'guest')
    event_type: state_changed
    event_data:
      old_state:
        state:
          - home
          - not_home
      new_state:
        state:
          - home
          - not_home
    trigger: event
  - event: start
    trigger: homeassistant
conditions:
  - condition: template
    alias: 👨‍👩‍👧‍👦 Se il trigger è quello degli ospiti, filtra solo entità guest
    value_template: |
      {% if trigger.platform != 'event' %}
        true
      {% else %}
        {% set eid = trigger.event.data.entity_id %}
        {% set guest = label_entities('guest') %}
        {{ guest is iterable and eid in guest }}
      {% endif %}
actions:
  - alias: 🛜 Definizione variabili WiFi
    variables:
      valid_wifi:
        - Home_WiFi_5G
        - Home_WiFi_2.4G
        - Home_WiFi_IoT
  - alias: 👥 Definizione variabili Persone
    variables:
      person1_device: device_tracker.persona_1_phone
      person1_wifi: sensor.persona_1_phone_wifi_connection
      person2_device: device_tracker.persona_2_phone
      person2_wifi: sensor.persona_2_phone_ssid
  - alias: 👥 Definizione variabili Ospiti
    variables:
      guest_devices: []
      guest_label: >
        {% set guests = label_entities('guest') %}
        {% set ns = namespace(valid=[]) %}
        {% for e in guests %}
          {% if e.startswith('device_tracker.')
             and states(e) not in ['unknown', 'unavailable'] %}
            {% set ns.valid = ns.valid + [e] %}
          {% endif %}
        {% endfor %}
        {{ ns.valid }}
      all_guests: >
        {% set combined = guest_devices + guest_label %}
        {{ combined | unique | list }}
      present_guest: |
        [
          {% for dev in all_guests if is_state(dev, 'home') %}
            "{{ dev.split('.')[-1] | replace('_', ' ') | title }}"{% if not loop.last %},{% endif %}
          {% endfor %}
        ]
  - alias: 📱 Definizione variabili Sensori
    variables:
      someone_home: binary_sensor.qualcuno_in_casa
      person1_home: binary_sensor.persona_1_in_casa
      person2_home: binary_sensor.persona_2_in_casa
      everyone_home: binary_sensor.tutti_in_casa
      guest_home: binary_sensor.ospiti
  - alias: 🟢 Configurazione sensore 'Qualcuno in casa'
    action: mqtt.publish
    data:
      topic: homeassistant/binary_sensor/presenza_casa/config
      retain: true
      payload: |-
        {
          "name": "Qualcuno in casa",
          "unique_id": "presenza_casa_mqtt",
          "state_topic": "homeassistant/binary_sensor/presenza_casa/state",
          "json_attributes_topic": "homeassistant/binary_sensor/presenza_casa/attributes",
          "device_class": "presence",
          "icon": "{% if is_state(someone_home, 'on') %}m3rf:location-home{% else %}m3rf:location-away{% endif %}",
          "device": {
            "identifiers": ["home_presence_system"],
            "name": "Sistema Presenza Casa",
            "model": "Presenza Avanzata v1.0",
            "manufacturer": "Home Assistant Custom"
          }
        }
  - alias: 📶 Stato 'Qualcuno in casa'
    action: mqtt.publish
    data:
      topic: homeassistant/binary_sensor/presenza_casa/state
      retain: true
      payload: >-
        {% set p1 = is_state(person1_device, 'home')
           or states(person1_wifi) in valid_wifi %}
        {% set p2 = is_state(person2_device, 'home')
           or states(person2_wifi) in valid_wifi %}
        {% if p1 or p2 or present_guest | length > 0 %}ON{% else %}OFF{% endif %}
  - alias: 📱 Attributi 'Qualcuno in casa'
    action: mqtt.publish
    data:
      topic: homeassistant/binary_sensor/presenza_casa/attributes
      retain: true
      payload: |-
        {%- set p1 = is_state(person1_device, 'home')
           or states(person1_wifi) in valid_wifi -%}
        {%- set p2 = is_state(person2_device, 'home')
           or states(person2_wifi) in valid_wifi -%}
        {%- set present = [] -%}
        {%- if p1 -%}
          {%- set present = present + ['Persona 1'] -%}
        {%- endif -%}
        {%- if p2 -%}
          {%- set present = present + ['Persona 2'] -%}
        {%- endif -%}
        {
          "person_1_home": {{ p1 | tojson }},
          "person_2_home": {{ p2 | tojson }},
          "present_people": {{ present | tojson }},
          "everyone_home": {{ (p1 and p2) | tojson }}
        }
  - alias: 🟢 Configurazione sensore 'Persona 1 in casa'
    action: mqtt.publish
    data:
      topic: homeassistant/binary_sensor/person_1_home/config
      retain: true
      payload: |-
        {
          "name": "Persona 1 in casa",
          "unique_id": "person_1_home_mqtt",
          "state_topic": "homeassistant/binary_sensor/person_1_home/state",
          "device_class": "presence",
          "icon": "{% if is_state(person1_home, 'on') %}mdi:account{% else %}mdi:account-outline{% endif %}",
          "device": {"identifiers": ["home_presence_system"]}
        }
  - alias: 📶 Stato 'Persona 1 in casa'
    action: mqtt.publish
    data:
      topic: homeassistant/binary_sensor/person_1_home/state
      retain: true
      payload: |-
        {% if is_state(person1_device, 'home')
           or states(person1_wifi) in valid_wifi %}ON{% else %}OFF{% endif %}
  - alias: 🟢 Configurazione sensore 'Persona 2 in casa'
    action: mqtt.publish
    data:
      topic: homeassistant/binary_sensor/person_2_home/config
      retain: true
      payload: |-
        {
          "name": "Persona 2 in casa",
          "unique_id": "person_2_home_mqtt",
          "state_topic": "homeassistant/binary_sensor/person_2_home/state",
          "device_class": "presence",
          "icon": "{% if is_state(person2_home, 'on') %}mdi:account{% else %}mdi:account-outline{% endif %}",
          "device": {"identifiers": ["home_presence_system"]}
        }
  - alias: 📶 Stato 'Persona 2 in casa'
    action: mqtt.publish
    data:
      topic: homeassistant/binary_sensor/person_2_home/state
      retain: true
      payload: |-
        {% if is_state(person2_device, 'home')
           or states(person2_wifi) in valid_wifi %}ON{% else %}OFF{% endif %}
  - alias: 🟢 Configurazione sensore 'Tutti in casa'
    action: mqtt.publish
    data:
      topic: homeassistant/binary_sensor/everyone_home/config
      retain: true
      payload: |-
        {
          "name": "Tutti in casa",
          "unique_id": "everyone_home_mqtt",
          "state_topic": "homeassistant/binary_sensor/everyone_home/state",
          "device_class": "presence",
          "icon": "{% if is_state(everyone_home, 'on') %}mdi:account-multiple{% else %}mdi:account-multiple-outline{% endif %}",
          "device": {"identifiers": ["home_presence_system"]}
        }
  - alias: 📶 Stato 'Tutti in casa'
    action: mqtt.publish
    data:
      topic: homeassistant/binary_sensor/everyone_home/state
      retain: true
      payload: |-
        {% set p1_home =
           is_state(person1_device, 'home')
           or states(person1_wifi) in valid_wifi
        %}
        {% set p2_home =
           is_state(person2_device, 'home')
           or states(person2_wifi) in valid_wifi
        %}
        {% set total_guests = all_guests | length %}
        {% set present_guests = present_guest | length %}
        {% if p1_home
           and p2_home
           and (total_guests == 0 or present_guests == total_guests)
        %}
        ON
        {% else %}
        OFF
        {% endif %}
  - alias: 🟢 Configurazione sensore 'Persone presenti'
    action: mqtt.publish
    data:
      topic: homeassistant/sensor/present_people/config
      retain: true
      payload: |-
        {
          "name": "Persone presenti",
          "unique_id": "present_people_mqtt",
          "state_topic": "homeassistant/sensor/present_people/state",
          "icon": "mdi:format-list-bulleted",
          "device": {"identifiers": ["home_presence_system"]}
        }
  - alias: 📋 Stato 'Persone presenti'
    action: mqtt.publish
    data:
      topic: homeassistant/sensor/present_people/state
      retain: true
      payload: |-
        {% set present = [] %}
        {% if is_state(person1_device, 'home')
           or states(person1_wifi) in valid_wifi %}
          {% set present = present + ['Persona 1'] %}
        {% endif %}
        {% if is_state(person2_device, 'home')
           or states(person2_wifi) in valid_wifi %}
          {% set present = present + ['Persona 2'] %}
        {% endif %}
        {{ present | join(', ') if present | length > 0 else 'Nessuno' }}
  - alias: 🟢 Configurazione sensore MQTT 'Dispositivi Ospiti'
    action: mqtt.publish
    data:
      topic: homeassistant/binary_sensor/guest_devices/config
      retain: true
      payload: |-
        {
          "name": "Ospiti",
          "unique_id": "guest_devices_mqtt",
          "state_topic": "homeassistant/binary_sensor/guest_devices/state",
          "device_class": "presence",
          "json_attributes_topic": "homeassistant/binary_sensor/guest_devices/attributes",
          "icon": "{% if is_state(guest_home, 'on') %}mdi:account-group{% else %}mdi:account-group-outline{% endif %}",
          "device": {"identifiers": ["home_presence_system"]}
        }
    enabled: true
  - alias: 📤 Stato 'Dispositivi Ospiti'
    action: mqtt.publish
    data:
      topic: homeassistant/binary_sensor/guest_devices/state
      retain: true
      payload: |
        {% if present_guest | length > 0 %}
          ON
        {% else %}
          OFF
        {% endif %}
  - alias: 📤 Attributi 'Dispositivi Ospiti'
    action: mqtt.publish
    data:
      topic: homeassistant/binary_sensor/guest_devices/attributes
      retain: true
      payload: |-
        {
          "manual_list": {{ guest_devices | tojson }},
          "guest_label": {{ guest_label | tojson }},
          "all_guests": {{ all_guests | tojson }},
          "present_guest": {{ present_guest | tojson }}
        }
  - alias: 🟢 Configurazione sensore 'Ospiti presenti'
    action: mqtt.publish
    data:
      topic: homeassistant/sensor/present_guest_people/config
      retain: true
      payload: |-
        {
          "name": "Ospiti presenti",
          "unique_id": "present_guest_people_mqtt",
          "state_topic": "homeassistant/sensor/present_guest_people/state",
          "icon": "mdi:format-list-bulleted",
          "device": {"identifiers": ["home_presence_system"]}
        }
  - alias: 📋 Stato 'Ospiti presenti'
    action: mqtt.publish
    data:
      topic: homeassistant/sensor/present_guest_people/state
      retain: true
      payload: |-
        {% set present = [] %}
        {% if present_guest | length > 0 %}
          {% set present = present + present_guest %}
        {% endif %}
        {{ present | join(', ') if present | length > 0 else 'Nessuno' }}
`,r={en:m,it:u},b=JSON.parse('{"title":"Home Presence (MQTT)","description":"Home Assistant automation that combines device trackers, Wi-Fi SSIDs, and dynamically labeled guest trackers to publish a complete virtual presence device via MQTT Auto-Discovery.","frontmatter":{"title":"Home Presence (MQTT)","description":"Home Assistant automation that combines device trackers, Wi-Fi SSIDs, and dynamically labeled guest trackers to publish a complete virtual presence device via MQTT Auto-Discovery."},"headers":[],"relativePath":"showcase/automations/home-presence-mqtt.md","filePath":"showcase/automations/home-presence-mqtt.md"}'),h={name:"showcase/automations/home-presence-mqtt.md"},y=Object.assign(h,{setup(g){return(f,e)=>{const t=s("LinkCard"),l=s("RelatedGuides"),c=s("MultiLangYaml");return d(),_("div",null,[e[0]||(e[0]=i('<h1 id="🏠-home-presence-mqtt" tabindex="-1">🏠 Home Presence (MQTT) <a class="header-anchor" href="#🏠-home-presence-mqtt" aria-label="Permalink to &quot;🏠 Home Presence (MQTT)&quot;">​</a></h1><div class="note custom-block github-alert"><p class="custom-block-title">NOTE</p><p><em><strong>Last Updated:</strong> 27 November 2026</em></p></div><p>Combines mobile <strong>device trackers</strong>, <strong>Wi-Fi SSID sensors</strong>, and dynamically discovered <strong>guest trackers</strong> to publish a unified <strong>Home Presence System</strong> virtual device via <strong>MQTT Auto-Discovery</strong> (<code>retain: true</code>), keeping presence state accurate even across Home Assistant restarts.</p><h2 id="🧩-requirements-integrations" tabindex="-1">🧩 Requirements &amp; Integrations <a class="header-anchor" href="#🧩-requirements-integrations" aria-label="Permalink to &quot;🧩 Requirements &amp; Integrations&quot;">​</a></h2><p>To use this automation, make sure the following requirements are configured in your Home Assistant instance:</p><ol><li><strong>MQTT Broker &amp; Integration</strong>: an active MQTT broker (such as Mosquitto) connected to Home Assistant with <strong>MQTT Discovery</strong> enabled (default prefix <code>homeassistant/</code>).</li><li><strong>Home Assistant Companion App</strong>: mobile <code>device_tracker.*</code> entities plus the Wi-Fi SSID sensors (<code>sensor.*_wifi_connection</code> on Android or <code>sensor.*_ssid</code> on iOS) enabled in the app&#39;s sensor settings.</li><li><strong>Guest Label (Optional)</strong>: create a <code>guest</code> label in <strong>Settings → Labels</strong> and assign it to any guest <code>device_tracker.*</code> entities for automatic guest detection without editing the automation.</li><li><strong>Material Symbols (Optional)</strong>: the <code>Someone Home</code> sensor uses <code>m3rf:location-home</code> / <code>m3rf:location-away</code> icons from the Material Symbols icon pack.</li></ol>',6)),n(t,{url:"https://www.home-assistant.io/integrations/mqtt/",title:"📡 MQTT Integration",description:"Official Home Assistant MQTT integration with Auto-Discovery support."}),n(t,{url:"https://companion.home-assistant.io/",title:"📱 Home Assistant Companion App",description:"Provides mobile device trackers and Wi-Fi SSID sensors for Android and iOS."}),n(t,{url:"https://github.com/beecho01/material-symbols",title:"🎨 Material Symbols",description:"Optional icon pack providing m3rf:location-home and m3rf:location-away icons."}),e[1]||(e[1]=o("h2",{id:"🔗-connected-automations",tabindex:"-1"},[p("🔗 Connected Automations "),o("a",{class:"header-anchor",href:"#🔗-connected-automations","aria-label":'Permalink to "🔗 Connected Automations"'},"​")],-1)),n(l,{items:[{icon:"🚨",tag:"Connected Automation",title:"Home Alarm & Intrusion Tracking",description:"Uses the global Someone Home binary sensor generated by this automation to guard alarm alerts.",link:"/showcase/automations/alarm-intrusion-tracking"}]}),e[2]||(e[2]=i('<h2 id="📡-generated-mqtt-entities" tabindex="-1">📡 Generated MQTT Entities <a class="header-anchor" href="#📡-generated-mqtt-entities" aria-label="Permalink to &quot;📡 Generated MQTT Entities&quot;">​</a></h2><p>All entities are automatically grouped under a single <strong>Home Presence System</strong> device via MQTT Discovery:</p><table tabindex="0"><thead><tr><th style="text-align:left;">Entity Type</th><th style="text-align:left;">Name (EN / IT)</th><th style="text-align:left;">Description</th></tr></thead><tbody><tr><td style="text-align:left;"><code>binary_sensor</code></td><td style="text-align:left;"><strong>Someone Home</strong> / <em>Qualcuno in casa</em></td><td style="text-align:left;"><code>ON</code> when at least one resident or guest is home; exposes per-person JSON attributes.</td></tr><tr><td style="text-align:left;"><code>binary_sensor</code></td><td style="text-align:left;"><strong>Person 1 Home</strong> / <em>Persona 1 in casa</em></td><td style="text-align:left;"><code>ON</code> when Person 1&#39;s tracker is <code>home</code> or connected to a valid home Wi-Fi SSID.</td></tr><tr><td style="text-align:left;"><code>binary_sensor</code></td><td style="text-align:left;"><strong>Person 2 Home</strong> / <em>Persona 2 in casa</em></td><td style="text-align:left;"><code>ON</code> when Person 2&#39;s tracker is <code>home</code> or connected to a valid home Wi-Fi SSID.</td></tr><tr><td style="text-align:left;"><code>binary_sensor</code></td><td style="text-align:left;"><strong>Everyone Home</strong> / <em>Tutti in casa</em></td><td style="text-align:left;"><code>ON</code> when all residents (and all tracked guests, if any) are home.</td></tr><tr><td style="text-align:left;"><code>sensor</code></td><td style="text-align:left;"><strong>Present People</strong> / <em>Persone presenti</em></td><td style="text-align:left;">Comma-separated list of currently present residents (or <code>Nobody</code> / <code>Nessuno</code>).</td></tr><tr><td style="text-align:left;"><code>binary_sensor</code></td><td style="text-align:left;"><strong>Guests</strong> / <em>Ospiti</em></td><td style="text-align:left;"><code>ON</code> when any <code>guest</code>-labeled tracker is <code>home</code>; exposes JSON attributes with guest lists.</td></tr><tr><td style="text-align:left;"><code>sensor</code></td><td style="text-align:left;"><strong>Present Guests</strong> / <em>Ospiti presenti</em></td><td style="text-align:left;">Comma-separated list of currently present guests (or <code>Nobody</code> / <code>Nessuno</code>).</td></tr></tbody></table><h2 id="🔍-how-it-works" tabindex="-1">🔍 How It Works <a class="header-anchor" href="#🔍-how-it-works" aria-label="Permalink to &quot;🔍 How It Works&quot;">​</a></h2><ol><li><strong>Multi-Source Triggers</strong>: runs whenever resident trackers or Wi-Fi SSIDs change, whenever any <code>guest</code>-labeled entity transitions between <code>home</code> and <code>not_home</code>, and on <code>homeassistant</code> startup to republish discovery configs.</li><li><strong>Dual Verification (GPS + Wi-Fi)</strong>: marks a resident as home if either their <code>device_tracker</code> is <code>home</code> <strong>or</strong> their phone&#39;s Wi-Fi SSID is inside <code>valid_wifi</code>, eliminating GPS drift false negatives.</li><li><strong>Dynamic Guest Discovery</strong>: queries <code>label_entities(&#39;guest&#39;)</code> for valid <code>device_tracker.*</code> entities so adding or removing a guest only requires toggling a label in the UI.</li><li><strong>Retained MQTT Auto-Discovery</strong>: publishes both <code>/config</code> and <code>/state</code> (plus <code>/attributes</code>) with <code>retain: true</code> so sensors remain available immediately after restarts.</li></ol><div class="warning custom-block"><p class="custom-block-title">Customization Required Before Saving</p><p>All personal names, phone entity IDs, and Wi-Fi SSIDs have been replaced with generic placeholders. Before saving in Home Assistant:</p><ul><li>Update <code>valid_wifi</code> with your own home Wi-Fi network names (SSIDs).</li><li>Replace <code>device_tracker.person_1_phone</code>, <code>sensor.person_1_phone_wifi_connection</code>, <code>device_tracker.person_2_phone</code>, and <code>sensor.person_2_phone_ssid</code> with your actual entities.</li><li>Rename <code>Person 1</code> / <code>Person 2</code> (or <code>Persona 1</code> / <code>Persona 2</code>) in sensor names and payloads to match your household members.</li></ul></div><h2 id="📜-full-automation-yaml" tabindex="-1">📜 Full Automation YAML <a class="header-anchor" href="#📜-full-automation-yaml" aria-label="Permalink to &quot;📜 Full Automation YAML&quot;">​</a></h2><div class="info custom-block"><p class="custom-block-title">Import in Home Assistant</p><p>Go to <strong>Settings -&gt; Automations &amp; Scenes -&gt; Create Automation -&gt; Edit in YAML</strong> and paste the configuration below. Use the language selector to switch between English and Italian.</p></div>',8)),n(c,{title:"Home Presence (MQTT)",en:a(r).en,it:a(r).it,"default-lang":"en"},null,8,["en","it"])])}}});export{b as __pageData,y as default};
