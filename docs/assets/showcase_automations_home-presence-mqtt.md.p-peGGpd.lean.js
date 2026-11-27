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
`,r={en:m,it:u},b=JSON.parse('{"title":"Home Presence (MQTT)","description":"Home Assistant automation that combines device trackers, Wi-Fi SSIDs, and dynamically labeled guest trackers to publish a complete virtual presence device via MQTT Auto-Discovery.","frontmatter":{"title":"Home Presence (MQTT)","description":"Home Assistant automation that combines device trackers, Wi-Fi SSIDs, and dynamically labeled guest trackers to publish a complete virtual presence device via MQTT Auto-Discovery."},"headers":[],"relativePath":"showcase/automations/home-presence-mqtt.md","filePath":"showcase/automations/home-presence-mqtt.md"}'),h={name:"showcase/automations/home-presence-mqtt.md"},y=Object.assign(h,{setup(g){return(f,e)=>{const t=s("LinkCard"),l=s("RelatedGuides"),c=s("MultiLangYaml");return d(),_("div",null,[e[0]||(e[0]=i("",6)),n(t,{url:"https://www.home-assistant.io/integrations/mqtt/",title:"📡 MQTT Integration",description:"Official Home Assistant MQTT integration with Auto-Discovery support."}),n(t,{url:"https://companion.home-assistant.io/",title:"📱 Home Assistant Companion App",description:"Provides mobile device trackers and Wi-Fi SSID sensors for Android and iOS."}),n(t,{url:"https://github.com/beecho01/material-symbols",title:"🎨 Material Symbols",description:"Optional icon pack providing m3rf:location-home and m3rf:location-away icons."}),e[1]||(e[1]=o("h2",{id:"🔗-connected-automations",tabindex:"-1"},[p("🔗 Connected Automations "),o("a",{class:"header-anchor",href:"#🔗-connected-automations","aria-label":'Permalink to "🔗 Connected Automations"'},"​")],-1)),n(l,{items:[{icon:"🚨",tag:"Connected Automation",title:"Home Alarm & Intrusion Tracking",description:"Uses the global Someone Home binary sensor generated by this automation to guard alarm alerts.",link:"/showcase/automations/alarm-intrusion-tracking"}]}),e[2]||(e[2]=i("",8)),n(c,{title:"Home Presence (MQTT)",en:a(r).en,it:a(r).it,"default-lang":"en"},null,8,["en","it"])])}}});export{b as __pageData,y as default};
