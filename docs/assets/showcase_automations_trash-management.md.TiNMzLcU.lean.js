import{C as e,o as d,c as m,a2 as i,E as a,j as o,a as u,k as s}from"./chunks/framework.C-kbcMEM.js";const p=`alias: Smart Trash Management 🗑️
description: >
  🗑️ Complete automation for smart household trash reminders.

  ⏰ Handles evening reminders on bin-out days, follow-up reminders when
  unconfirmed, and arrival-home alerts 🏠.

  ✅ Supports confirmation via NFC tag 📱 or virtual toggle button 🖱️ and
  automatically resets state on collection days 🔄.

  🔊 Includes TTS voice announcements on smart speakers with dynamic room
  routing, push notifications 📲 on all devices, and persistent Home Assistant
  notifications 🖥️ without duplicates 🚫.
mode: restart
triggers:
  - alias: ⏰ Evening reminder
    at: '19:30:00'
    id: promemoria_serale
    trigger: time
    weekday:
      - tue
      - fri
  - alias: ⏰ Follow-up reminder
    at: '20:30:00'
    id: reminder_serale
    trigger: time
    weekday:
      - tue
      - fri
  - alias: ⏰ Final evening reminder
    at: '21:30:00'
    id: last_reminder_serale
    trigger: time
    weekday:
      - tue
      - fri
  - alias: 🏠 Arriving home
    entity_id: binary_sensor.someone_home
    from: 'off'
    to: 'on'
    id: rientro
    trigger: state
  - alias: ✅ Confirm trash via NFC tag
    tag_id: YOUR_NFC_TAG_ID
    id: conferma
    trigger: tag
  - alias: 🖱️ Confirm trash via toggle helper
    entity_id: input_boolean.trash_taken_out
    from: 'off'
    to: 'on'
    id: conferma
    trigger: state
  - alias: 🔄 Reset state at noon
    at: '12:00:00'
    id: reset
    trigger: time
    weekday:
      - wed
      - sat
actions:
  - variables:
      tutti_in_casa: '{{ is_state(''binary_sensor.everyone_home'', ''on'') }}'
      persone_presenti: '{{ states(''sensor.home_presence_system_present_people'') }}'
      qualcuno_in_casa: '{{ is_state(''binary_sensor.someone_home'', ''on'') }}'
    alias: 🧩 Define presence variables
  - variables:
      tipo_raccolta_voce: |
        {% if now().weekday() == 1 %}
          Organic, Glass, and Cardboard
        {% elif now().weekday() == 4 %}
          Organic, General Waste, and Plastic
        {% else %}
          Trash
        {% endif %}
      tipo_raccolta_testo: |
        {% if now().weekday() == 1 %}
          🟤 Organic, 🟢 Glass, and 📦 Cardboard
        {% elif now().weekday() == 4 %}
          🟤 Organic, ⚫ General Waste, and 🟡 Plastic
        {% else %}
          Trash
        {% endif %}
      giorni_spazzatura:
        - 1
        - 4
      giorni_raccolta:
        - 2
        - 5
      audio_consentito: |
        {{
          qualcuno_in_casa
          and now().strftime('%H:%M') >= '19:00'
          and now().strftime('%H:%M') <= '22:30'
        }}
    alias: 🧩 Define waste collection schedule variables
  - alias: 🧠 Main logic routing
    choose:
      - alias: ✅ Handle trash confirmation
        conditions:
          - alias: 🗑️ Trash confirmed
            condition: trigger
            id:
              - conferma
        sequence:
          - if:
              - condition: state
                entity_id: input_boolean.trash_taken_out
                state:
                  - 'off'
                alias: 📴 If helper is still off
            then:
              - action: input_boolean.turn_on
                metadata: {}
                target:
                  entity_id: input_boolean.trash_taken_out
                data: {}
                alias: 🔛 Mark trash as taken out
            alias: 🔛 Mark trash as taken out
          - alias: 🖥️ Dismiss Home Assistant persistent notification
            data:
              notification_id: spazzatura_promemoria
            action: persistent_notification.dismiss
          - alias: 📱 Send confirmation push notification
            data:
              title: ✅ Trash Confirmed
              message: |
                Trash take-out has been confirmed. Thank you!
              data:
                tag: spazzatura
            action: notify.notify
      - alias: 🔄 Reset state on collection days
        conditions:
          - condition: trigger
            id: reset
            alias: 🗑️ Reset Trash
          - alias: 📅 Valid collection day for reset
            condition: template
            value_template: |
              {{ now().weekday() in giorni_raccolta }}
        sequence:
          - alias: 🔄 Turn off trash helper
            target:
              entity_id: input_boolean.trash_taken_out
            action: input_boolean.turn_off
            data: {}
      - alias: 📢 Handle reminders and arrival-home alerts
        conditions:
          - alias: ❌ Trash not yet confirmed
            condition: state
            entity_id: input_boolean.trash_taken_out
            state: 'off'
          - alias: 📅 Valid bin-out day
            condition: template
            value_template: |
              {{ now().weekday() in giorni_spazzatura }}
        sequence:
          - alias: 🔊 Voice announcement (if allowed)
            choose:
              - conditions:
                  - condition: template
                    value_template: '{{ audio_consentito }}'
                    alias: 📢 If voice audio is allowed
                sequence:
                  - alias: 🧩 Build dynamic greeting
                    variables:
                      saluto: |
                        {% if tutti_in_casa %}
                          Good evening
                        {% else %}
                          Hi {{ persone_presenti }}
                        {% endif %}
                  - action: script.annuncio_vocale_personalizzato
                    metadata: {}
                    data:
                      speaker_dinamico: true
                      modalita_dinamica: prima_stanza
                      text: >-
                        {{ saluto }}. It is time to take out the trash. Tonight
                        is: {{ tipo_raccolta_voce }}. Once done, scan the NFC
                        tag to confirm.
                      speaker: media_player.living_room_speaker
          - alias: 📲 Push & Persistent Notifications
            choose:
              - conditions:
                  - condition: trigger
                    id:
                      - promemoria_serale
                    alias: 🌇 Initial Evening Reminder
                sequence:
                  - alias: 📱 Send push notification
                    data:
                      title: 🗑️ Time to Take Out the Trash
                      message: |
                        Remember to take out the trash tonight.
                        {{ tipo_raccolta_testo }}
                        Confirm via NFC tag or button.
                      data:
                        tag: spazzatura
                    action: notify.notify
                  - alias: 🖥️ Create persistent notification
                    data:
                      title: 🗑️ Time to Take Out the Trash
                      message: |-
                        Remember to take out the trash tonight.
                        {{ tipo_raccolta_testo }}
                        Confirm via NFC tag or button.
                      notification_id: spazzatura_promemoria
                    action: persistent_notification.create
                alias: 🌇 Initial Reminder
              - conditions:
                  - condition: and
                    conditions:
                      - alias: 🌙 Follow-up or arrival-home reminder
                        condition: or
                        conditions:
                          - condition: trigger
                            id:
                              - reminder_serale
                            alias: 🌙 Follow-up Reminder
                          - condition: trigger
                            id:
                              - last_reminder_serale
                            alias: 🌙 Final Reminder
                          - condition: trigger
                            id:
                              - rientro
                            alias: 🏠 Arriving Home
                      - condition: time
                        after: '18:30:00'
                    alias: 🕯️ Follow-up trigger within evening window
                sequence:
                  - alias: 📱 Send reminder push notification
                    data:
                      title: ⏰ Trash Reminder
                      message: |-
                        The trash has not been confirmed yet.
                        {{ tipo_raccolta_testo }}
                        Confirm via NFC tag or button.
                      data:
                        tag: spazzatura
                    action: notify.notify
                  - alias: 🖥️ Update persistent notification
                    data:
                      title: ⏰ Trash Reminder
                      message: |-
                        The trash has not been confirmed yet.
                        {{ tipo_raccolta_testo }}
                        Confirm via NFC tag or button.
                      notification_id: spazzatura_promemoria
                    action: persistent_notification.create
                alias: 🌙 Follow-up Reminder
`,g=`alias: Gestione Spazzatura 🗑️
description: >
  🗑️ Automazione completa per la gestione intelligente della spazzatura
  domestica.

  ⏰ Gestisce i promemoria serali nei giorni di conferimento, i reminder
  automatici in caso di mancata conferma e le notifiche al rientro a casa 🏠.

  ✅ Consente la conferma dell’operazione tramite tag NFC 📱 o bottone virtuale
  🖱️ e prevede il reset automatico dello stato nei giorni di raccolta 🔄.

  🔊 Include notifiche audio su Google Home con gestione dinamica del volume in
  base all’orario, notifiche push 📲 su tutti i dispositivi e notifiche
  persistenti in Home Assistant 🖥️, evitando duplicazioni e reminder inutili
  🚫.
mode: restart
triggers:
  - alias: ⏰ Promemoria serale
    at: '19:30:00'
    id: promemoria_serale
    trigger: time
    weekday:
      - tue
      - fri
  - alias: ⏰ Reminder serale
    at: '20:30:00'
    id: reminder_serale
    trigger: time
    weekday:
      - tue
      - fri
  - alias: ⏰ Ultimo Reminder serale
    at: '21:30:00'
    id: last_reminder_serale
    trigger: time
    weekday:
      - tue
      - fri
  - alias: 🏠 Rientro a casa
    entity_id: binary_sensor.qualcuno_in_casa
    from: 'off'
    to: 'on'
    id: rientro
    trigger: state
  - alias: ✅ Conferma spazzatura tramite NFC
    tag_id: YOUR_NFC_TAG_ID
    id: conferma
    trigger: tag
  - alias: 🖱️ Conferma spazzatura da bottone
    entity_id: input_boolean.spazzatura_scesa
    from: 'off'
    to: 'on'
    id: conferma
    trigger: state
  - alias: 🔄 Reset stato a mezzogiorno
    at: '12:00:00'
    id: reset
    trigger: time
    weekday:
      - wed
      - sat
actions:
  - variables:
      tutti_in_casa: '{{ is_state(''binary_sensor.tutti_in_casa'', ''on'') }}'
      persone_presenti: '{{ states(''sensor.sistema_presenza_casa_persone_presenti'') }}'
      qualcuno_in_casa: '{{ is_state(''binary_sensor.qualcuno_in_casa'', ''on'') }}'
    alias: 🧩 Definizione Variabili Dispositivi (Persone)
  - variables:
      tipo_raccolta_voce: |
        {% if now().weekday() == 1 %}
          Umido, Vetro e Cartone
        {% elif now().weekday() == 4 %}
          Umido, Indifferenziata e Plastica
        {% else %}
          Spazzatura
        {% endif %}
      tipo_raccolta_testo: |
        {% if now().weekday() == 1 %}
          🟤 Umido, 🟢 Vetro e 📦 Cartone
        {% elif now().weekday() == 4 %}
          🟤 Umido, ⚫ Indifferenziata e 🟡 Plastica
        {% else %}
          Spazzatura
        {% endif %}
      giorni_spazzatura:
        - 1
        - 4
      giorni_raccolta:
        - 2
        - 5
      audio_consentito: |
        {{
          qualcuno_in_casa
          and now().strftime('%H:%M') >= '19:00'
          and now().strftime('%H:%M') <= '22:30'
        }}
    alias: 🧩 Definizione Variabili Raccolta Rifiuti
  - alias: 🧠 Smistamento logica principale
    choose:
      - alias: ✅ Gestione conferma spazzatura
        conditions:
          - alias: 🗑️ Spazzatura buttata
            condition: trigger
            id:
              - conferma
        sequence:
          - if:
              - condition: state
                entity_id: input_boolean.spazzatura_scesa
                state:
                  - 'off'
                alias: 📴 Se helper non è attivo
            then:
              - action: input_boolean.turn_on
                metadata: {}
                target:
                  entity_id: input_boolean.spazzatura_scesa
                data: {}
                alias: 🔛 Attivo Spazzatura Scesa
            alias: 🔛 Attivo Spazzatura Scesa
          - alias: 🖥️ Notifica conferma Home Assistant
            data:
              notification_id: spazzatura_promemoria
            action: persistent_notification.dismiss
          - alias: 📱 Notifica conferma su cellulare
            data:
              title: ✅ Spazzatura confermata
              message: |
                La spazzatura è stata confermata correttamente. Grazie!
              data:
                tag: spazzatura
            action: notify.notify
      - alias: 🔄 Reset stato nei giorni di raccolta
        conditions:
          - condition: trigger
            id: reset
            alias: 🗑️ Reset Spazzatura
          - alias: 📅 Giorno valido per reset
            condition: template
            value_template: |
              {{ now().weekday() in giorni_raccolta }}
        sequence:
          - alias: 🔄 Reset helper spazzatura
            target:
              entity_id: input_boolean.spazzatura_scesa
            action: input_boolean.turn_off
            data: {}
      - alias: 📢 Gestione promemoria e rientro
        conditions:
          - alias: ❌ Spazzatura non ancora confermata
            condition: state
            entity_id: input_boolean.spazzatura_scesa
            state: 'off'
          - alias: 📅 Giorno valido per buttare la spazzatura
            condition: template
            value_template: |
              {{ now().weekday() in giorni_spazzatura }}
        sequence:
          - alias: 🔊 Notifica audio (se consentita)
            choose:
              - conditions:
                  - condition: template
                    value_template: '{{ audio_consentito }}'
                    alias: 📢 Se l'audio è consentito
                sequence:
                  - alias: 🧩 Definizione variabile saluto
                    variables:
                      saluto: |
                        {% if tutti_in_casa %}
                          Buonasera
                        {% else %}
                          Ciao {{ persone_presenti }}
                        {% endif %}
                  - action: script.annuncio_vocale_personalizzato
                    metadata: {}
                    data:
                      speaker_dinamico: true
                      modalita_dinamica: prima_stanza
                      text: >-
                        {{ saluto }}. È necessario uscire la spazzatura. Oggi
                        vanno buttati: {{ tipo_raccolta_voce }}. Dopo averla
                        buttata, scansiona il tag NFC per confermare.
                      speaker: media_player.speaker_soggiorno
          - alias: 📲 Notifiche Push
            choose:
              - conditions:
                  - condition: trigger
                    id:
                      - promemoria_serale
                    alias: 🌇 Promemoria Serale
                sequence:
                  - alias: 📱 Notifica push
                    data:
                      title: 🗑️ Spazzatura da scendere
                      message: |
                        Ricordati che devi buttare la spazzatura.
                        {{ tipo_raccolta_testo }}
                        Conferma l’operazione tramite NFC o bottone.
                      data:
                        tag: spazzatura
                    action: notify.notify
                  - alias: 🖥️ Notifica Home Assistant
                    data:
                      title: 🗑️ Spazzatura da scendere
                      message: |-
                        Ricordati che devi buttare la spazzatura.
                        {{ tipo_raccolta_testo }}
                        Conferma l’operazione tramite NFC o bottone.
                      notification_id: spazzatura_promemoria
                    action: persistent_notification.create
                alias: 🌇 Promemoria
              - conditions:
                  - condition: and
                    conditions:
                      - alias: 🌙 Reminder (Dimenticato o rientro a casa)
                        condition: or
                        conditions:
                          - condition: trigger
                            id:
                              - reminder_serale
                            alias: 🌙 Reminder
                          - condition: trigger
                            id:
                              - last_reminder_serale
                            alias: 🌙 Ultimo Reminder
                          - condition: trigger
                            id:
                              - rientro
                            alias: 🏠 Rientro a casa
                      - condition: time
                        after: '18:30:00'
                    alias: 🕯️ Se Reminder è attivo e se siamo nella fascia oraria
                sequence:
                  - alias: 📱 Reminder push
                    data:
                      title: ⏰ Reminder Spazzatura
                      message: |-
                        La spazzatura non risulta ancora confermata.
                        {{ tipo_raccolta_testo }}
                        Conferma l’operazione tramite NFC o bottone.
                      data:
                        tag: spazzatura
                    action: notify.notify
                  - alias: 🖥️ Reminder Home Assistant
                    data:
                      title: ⏰ Reminder Spazzatura
                      message: |-
                        La spazzatura non risulta ancora confermata.
                        {{ tipo_raccolta_testo }}
                        Conferma l’operazione tramite NFC o bottone.
                      notification_id: spazzatura_promemoria
                    action: persistent_notification.create
                alias: 🌙 Reminder
`,r={en:p,it:g},y=JSON.parse('{"title":"Smart Trash Management","description":"Home Assistant automation for evening trash reminders, arrival-home alerts, NFC tag or toggle confirmation, TTS voice announcements, and automatic collection-day reset.","frontmatter":{"title":"Smart Trash Management","description":"Home Assistant automation for evening trash reminders, arrival-home alerts, NFC tag or toggle confirmation, TTS voice announcements, and automatic collection-day reset."},"headers":[],"relativePath":"showcase/automations/trash-management.md","filePath":"showcase/automations/trash-management.md"}'),_={name:"showcase/automations/trash-management.md"},b=Object.assign(_,{setup(f){return(h,n)=>{const t=e("LinkCard"),c=e("RelatedGuides"),l=e("MultiLangYaml");return d(),m("div",null,[n[0]||(n[0]=i("",5)),a(t,{url:"https://www.home-assistant.io/integrations/tag/",title:"🏷️ Home Assistant Tags (NFC)",description:"Official Home Assistant NFC tag integration for one-tap confirmation."}),a(t,{url:"https://www.home-assistant.io/integrations/input_boolean/",title:"🔘 Input Boolean Helper",description:"Official Home Assistant toggle helper used to track trash confirmation state."}),n[1]||(n[1]=o("h2",{id:"🔗-connected-script-automation",tabindex:"-1"},[u("🔗 Connected Script & Automation "),o("a",{class:"header-anchor",href:"#🔗-connected-script-automation","aria-label":'Permalink to "🔗 Connected Script & Automation"'},"​")],-1)),a(c,{items:[{icon:"📣",tag:"Connected Script",title:"Custom Voice Announcement",description:"Plays dynamic evening TTS reminders in the occupied room between 19:00 and 22:30.",link:"/showcase/scripts/custom-voice-announcement"},{icon:"🏠",tag:"Connected Automation",title:"Home Presence (MQTT)",description:"Triggers arrival-home reminders and personalizes voice greetings with who is home.",link:"/showcase/automations/home-presence-mqtt"}]}),n[2]||(n[2]=i("",5)),a(l,{title:"Smart Trash Management",en:s(r).en,it:s(r).it,"default-lang":"en"},null,8,["en","it"])])}}});export{y as __pageData,b as default};
