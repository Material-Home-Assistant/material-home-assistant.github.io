import{C as n,o as r,c,a2 as a,E as t,k as i}from"./chunks/framework.C-kbcMEM.js";const m=`alias: 🔎 Home Security Report
description: >
  ## 🔒 Detailed Description

  Fully dynamic script for **multi-camera and multi-sensor security
  monitoring**:

  - 📋 **Full Home Report (Telegram):** sends the overall home summary first
  (presence, open doors/windows, tamper alerts, offline cameras), followed by
  snapshots ordered by priority (**Living Room**, **Office**, and other rooms).

  - 🎯 **Alarm Mode (Single Camera):** when \`camera_entity\` is provided, sends a
  single targeted alert card with snapshot and AI analysis of the triggered
  room.

  - 🛡️ **Fault tolerance and explicit line breaks:** isolates single-camera
  timeouts without blocking subsequent rooms, skips AI if overloaded, and joins
  every line with explicit \`\\n\`.
icon: mdi:shield-home
mode: parallel
max: 10
fields:
  camera_entity:
    name: 📹 Target Camera (Optional)
    description: >-
      🎯 Select a single camera; leave empty for the full home security report
    selector:
      entity:
        filter:
          domain: camera
  camera_switch:
    name: 🔌 Power Switch (Optional)
    description: >-
      ⚡ Power switch linked to the target camera (auto-detected by area when
      left empty)
    selector:
      entity:
        filter:
          domain: switch
  custom_title:
    name: ✨ Title
    description: 📫 Custom notification title (optional)
    selector:
      text: {}
  custom_message:
    name: 📝 Message
    description: 📫 Custom notification message (optional)
    selector:
      text: {}
  take_photo:
    name: 📸 Take Snapshot
    description: 📷 Capture snapshots from online cameras
    default: true
    selector:
      boolean: {}
  take_video:
    name: 🎥 Record Video
    description: 🎬 Record a 30s clip from online cameras
    default: false
    selector:
      boolean: {}
  send_notification:
    name: 📱 Send Push Notification
    description: 📰 Send high-priority mobile push notifications
    default: false
    selector:
      boolean: {}
  enable_llm_vision:
    name: 🧠 AI Image Analysis (LLM Vision)
    description: >-
      🤖 Analyze each snapshot via LLM Vision (automatically skipped on error)
    default: false
    selector:
      boolean: {}
sequence:
  - alias: 📷 Detect target cameras, power status, and room priority order
    note: >-
      🧠 Splits cameras into online/offline and prioritizes Living Room, then
      Office, then all other rooms
    variables:
      photo: '{{ take_photo | default(true) | bool }}'
      video: '{{ take_video | default(false) | bool }}'
      notification: '{{ send_notification | default(false) | bool }}'
      llm_vision: '{{ enable_llm_vision | default(false) | bool }}'
      timestamp: '{{ now().strftime(''%Y%m%d-%H%M%S'') }}'
      is_single_target: '{{ (camera_entity | default('''', true) | trim) != '''' }}'
      camera_analysis: >-
        {% set explicit_cam = camera_entity | default('', true) | trim %} {% set
        explicit_sw = camera_switch | default('', true) | trim %} {% if
        explicit_cam != '' %}
          {% set candidate_cams = [explicit_cam] %}
        {% else %}
          {% set all_cams = states.camera | map(attribute='entity_id') | list %}
          {% set labeled_cams = all_cams | select('in', label_entities('telecamera')) | list %}
          {% if labeled_cams | count > 0 %}
            {% set candidate_cams = labeled_cams %}
          {% else %}
            {% set candidate_cams = all_cams | reject('search', '(sub|sd|low)') | list %}
          {% endif %}
        {% endif %}

        {% set ns = namespace(online=[], offline=[]) %} {% set labeled_sw =
        label_entities('telecamera') %} {% for cam in candidate_cams %}
          {% set a = area_name(cam) or area_name(device_id(cam)) or '' %}
          {% if explicit_cam != '' and explicit_sw != '' %}
            {% set sw = explicit_sw %}
          {% elif a != '' %}
            {% set area_sw = area_entities(a) | select('match', '^switch\\.') | list %}
            {% set l_sw = area_sw | select('in', labeled_sw) | list %}
            {% if l_sw | count > 0 %}
              {% set sw = l_sw | first %}
            {% else %}
              {% set ns_sw = namespace(found='') %}
              {% for s in area_sw %}
                {% set fn = state_attr(s, 'friendly_name') | default('') | lower %}
                {% if ns_sw.found == '' and ('telecamera' in s or 'camera' in s or 'telecamera' in fn or 'camera' in fn) %}
                  {% set ns_sw.found = s %}
                {% endif %}
              {% endfor %}
              {% set sw = ns_sw.found %}
            {% endif %}
          {% else %}
            {% set sw = '' %}
          {% endif %}

          {% set power_ok = (sw == '') or is_state(sw, 'on') %}
          {% set stream_ok = states(cam) not in ['unavailable', 'unknown'] %}
          {% set label_area = a if a != '' else (state_attr(cam, 'friendly_name') or cam.split('.')[1]) %}
          {% set area_low = label_area | lower %}
          {% if 'soggiorno' in area_low or 'salone' in area_low or 'living' in area_low %}
            {% set prio = '0_' ~ label_area %}
          {% elif 'ufficio' in area_low or 'office' in area_low %}
            {% set prio = '1_' ~ label_area %}
          {% else %}
            {% set prio = '2_' ~ label_area %}
          {% endif %}

          {% set item = {'entity_id': cam, 'switch': sw, 'area': label_area, 'slug': cam.split('.')[1], 'sort_key': prio} %}
          {% if power_ok and stream_ok %}
            {% set ns.online = ns.online + [item] %}
          {% else %}
            {% set ns.offline = ns.offline + [item] %}
          {% endif %}
        {% endfor %} {% set online_sorted = ns.online |
        sort(attribute='sort_key') | list %} {% set offline_sorted = ns.offline
        | sort(attribute='sort_key') | list %} {{ {'online': online_sorted,
        'offline': offline_sorted} | to_json }}
      camera_map: >-
        {{ camera_analysis if camera_analysis is mapping else (camera_analysis |
        from_json) }}
      online_cameras: '{{ camera_map.online }}'
      offline_cameras: '{{ camera_map.offline }}'
      offline_summary: >-
        {% set names = offline_cameras | map(attribute='area') | list %} {{
        names | join(', ') }}
  - alias: 🧩 Auto-detect active security sensors and build summary report
    note: >-
      🔍 Queries all active binary_sensors by device_class and area using
      explicit line breaks
    variables:
      sensori_attivi: >-
        {% set ns = namespace(stanze=[], porte=[], tamper=[]) %} {% set excluded
        = label_entities('escludi_sicurezza') %} {% for s in
        states.binary_sensor | selectattr('state', 'eq', 'on') |
        selectattr('attributes.device_class', 'defined') %}
          {% set full_label = (s.entity_id ~ ' ' ~ (s.name | default(''))) | lower %}
          {% set is_appliance = full_label is search('asciugatrice|lavatrice|lavastoviglie|frigo|forno|microonde|dryer|washer|dishwasher|fridge|oven|microwave') %}
          {% if s.entity_id not in excluded and not is_appliance and 'qualcuno_in_casa' not in s.entity_id and 'tutti_in_casa' not in s.entity_id %}
            {% set dc = s.attributes.device_class %}
            {% set a = area_name(s.entity_id) or area_name(device_id(s.entity_id)) or '' %}
            {% set fn = s.name | default(s.entity_id) %}
            {% if dc in ['motion', 'occupancy', 'presence'] and a != '' %}
              {% if a not in ns.stanze %}
                {% set ns.stanze = ns.stanze + [a] %}
              {% endif %}
            {% elif dc in ['door', 'window', 'opening'] %}
              {% set label_porta = fn ~ (' (' ~ a ~ ')' if a != '' and (a | lower) not in (fn | lower) else '') %}
              {% if label_porta not in ns.porte %}
                {% set ns.porte = ns.porte + [label_porta] %}
              {% endif %}
            {% elif dc == 'tamper' %}
              {% set label_tamper = fn ~ (' (' ~ a ~ ')' if a != '' and (a | lower) not in (fn | lower) else '') %}
              {% if label_tamper not in ns.tamper %}
                {% set ns.tamper = ns.tamper + [label_tamper] %}
              {% endif %}
            {% endif %}
          {% endif %}
        {% endfor %} {{ {'stanze': ns.stanze | sort, 'porte': ns.porte | sort,
        'tamper': ns.tamper | sort} | to_json }}
      sensori_map: >-
        {{ sensori_attivi if sensori_attivi is mapping else (sensori_attivi |
        from_json) }}
      presenze_list: '{{ sensori_map.stanze }}'
      porte_list: '{{ sensori_map.porte }}'
      tamper_list: '{{ sensori_map.tamper }}'
      presenze: |-
        {% if presenze_list | count == 0 %}
          No presence detected at home.
        {% elif presenze_list | count == 1 %}
          Presence detected in {{ presenze_list[0] }}.
        {% else %}
          Presence detected in {{ presenze_list | join(', ') }}.
        {% endif %}
      porte_aperte: |-
        {% if porte_list | count == 0 %}
          {{ '' }}
        {% elif porte_list | count == 1 %}
          🚪 Open entry detected: {{ porte_list[0] }}!
        {% else %}
          🚪 Open entries detected: {{ porte_list | join(', ') }}!
        {% endif %}
      manomissioni: |-
        {% if tamper_list | count == 0 %}
          {{ '' }}
        {% else %}
          ⚠️ Tampering detected on {{ tamper_list | join(', ') }}!
        {% endif %}
      title: >-
        {{ custom_title | trim if (custom_title is defined and custom_title |
        default('', true) | trim != '') else 'Home Security Report 📋' }}
      base_message: >-
        {% if custom_message is defined and custom_message | default('', true) |
        trim != '' %}
          {{ custom_message | trim }}
        {% else %}
          {% set righe = [
            presenze,
            'Check time: ' ~ now().strftime('%d/%m/%Y %H:%M:%S') ~ '.',
            porte_aperte if porte_aperte != '' else None,
            manomissioni if manomissioni != '' else None
          ] | select('string') | list %}
          {{ righe | join('\\n') }}
        {% endif %}
  - alias: 📋 Send general home security summary (Global Report Mode)
    note: >-
      🏠 When triggered without a specific camera or when no cameras are online,
      sends the overall summary separately from snapshots
    if:
      - alias: 🌐 Global report or no photos/online cameras
        note: ✅ True if not single-target mode or no snapshots will be sent
        condition: template
        value_template: >-
          {{ (not is_single_target) or (not photo) or ((online_cameras | count)
          == 0) }}
    then:
      - alias: 📝 Format general home summary (safe HTML and plain push text)
        note: 🧹 Builds summary lines with explicit line breaks
        variables:
          title_html: >-
            {{ title | replace('&', '&amp;') | replace('<', '&lt;') |
            replace('>', '&gt;') }}
          base_html: >-
            {{ base_message | replace('&', '&amp;') | replace('<', '&lt;') |
            replace('>', '&gt;') }}
          offline_html: >-
            {{ offline_summary | replace('&', '&amp;') | replace('<', '&lt;') |
            replace('>', '&gt;') }}
          righe_telegram: |-
            {% set list_tg = [
              '<b>' ~ title_html ~ '</b>',
              base_html,
              ('📷 Offline or unreachable cameras: <code>' ~ offline_html ~ '</code>.') if (photo and (offline_cameras | count) > 0) else None
            ] | select('string') | list %} {{ list_tg | join('\\n') }}
          messaggio_push: >-
            {% set list_push = [
              base_message,
              ('📷 Offline or unreachable cameras: ' ~ offline_summary ~ '.') if (photo and (offline_cameras | count) > 0) else None
            ] | select('string') | list %} {{ (list_push | join('\\n')) |
            regex_replace(find='\\*\\*|\\*|_|\`', replace='') }}
      - alias: 📱 Send general summary push notification (if enabled)
        note: 📲 Sends high-priority summary to mobile device when enabled
        if:
          - alias: 📰 Parameter send_notification enabled
            note: ✅ Checks notification flag
            condition: template
            value_template: '{{ notification }}'
        then:
          - alias: 🚀 Send push notification to smartphone
            note: 📱 Delivers the general report push notification
            action: notify.mobile_app_your_phone
            data:
              title: '{{ title }}'
              message: '{{ messaggio_push }}'
              data:
                ttl: 0
                priority: high
            continue_on_error: true
      - alias: 📫 Send general report to Telegram
        note: 💬 Sends the overall home status message first
        action: telegram_bot.send_message
        data:
          message: '{{ righe_telegram }}'
          parse_mode: html
        continue_on_error: true
  - alias: 📷 Capture snapshots and run AI analysis on online cameras
    note: >-
      📸 Iterates over prioritized cameras without letting a single camera
      timeout interrupt remaining rooms
    if:
      - alias: 📸 Snapshot capture requested
        note: ✅ Confirms take_photo is true
        condition: template
        value_template: '{{ photo }}'
      - alias: 📡 At least one online camera available
        note: 📶 Checks online_cameras count
        condition: template
        value_template: '{{ (online_cameras | count) > 0 }}'
    then:
      - alias: 🔁 Loop over each online camera (Living Room -> Office -> Others)
        note: >-
          🎥 Captures, analyzes via LLM Vision, and sends each room in order
          while guaranteeing continuation on errors
        continue_on_error: true
        repeat:
          for_each: '{{ online_cameras }}'
          sequence:
            - alias: 📁 Set file paths, card header, and reset photo flag
              note: >-
                🗂️ Resets foto_inviata on each iteration and prepares room
                caption metadata
              variables:
                foto_inviata: null
                cam_entity: '{{ repeat.item.entity_id }}'
                cam_area: '{{ repeat.item.area }}'
                cam_slug: '{{ repeat.item.slug }}'
                snapshot_path: /media/Telecamera/{{ cam_slug }}_{{ timestamp }}.jpg
                card_title: |-
                  {% if is_single_target %}
                    {{ title }}
                  {% else %}
                    📷 {{ cam_area }}
                  {% endif %}
                card_base_text: |-
                  {% if is_single_target %}
                    {{ base_message }}
                  {% else %}
                    Checked at {{ now().strftime('%H:%M:%S') }}.
                  {% endif %}
            - alias: 📸 Attempt snapshot, AI analysis, and media delivery
              note: >-
                🛡️ If camera.snapshot or send_photo fails, exits block and
                triggers text-only fallback
              continue_on_error: true
              if:
                - condition: template
                  value_template: '{{ true }}'
              then:
                - alias: 📸 Capture snapshot from current camera
                  note: 💾 Saves JPEG snapshot to /media/Telecamera/
                  action: camera.snapshot
                  target:
                    entity_id: '{{ cam_entity }}'
                  data:
                    filename: '{{ snapshot_path }}'
                - alias: ⏱️ Short wait for JPEG file write (500ms)
                  note: 💾 Ensures disk flush completes before sending
                  delay:
                    milliseconds: 500
                - alias: 🧠 Analyze scene with LLM Vision (auto-skip on error)
                  note: >-
                    🤖 Runs AI analysis; if overloaded, continues sending the
                    snapshot without AI caption
                  continue_on_error: true
                  if:
                    - alias: 🧠 LLM Vision enabled
                      note: ✅ Confirms enable_llm_vision is true
                      condition: template
                      value_template: '{{ llm_vision }}'
                  then:
                    - alias: 🔬 Analyze snapshot with AI model
                      note: >-
                        🖼️ Queries LLM Vision with sufficient max_tokens for
                        reasoning models
                      action: llmvision.image_analyzer
                      response_variable: vision_result
                      continue_on_error: true
                      data:
                        provider: YOUR_LLM_VISION_PROVIDER_ID
                        image_entity:
                          - '{{ cam_entity }}'
                        message: >
                          Analyze the image captured in "{{ cam_area }}". Report
                          whether people, pets, or movement are visible. Flag
                          any suspicious behavior, displaced objects, or unusual
                          situations. Reply in English in at most 3 concise
                          sentences without bullet points.
                        max_tokens: 1500
                        include_filename: false
                        expose_images: false
                        generate_title: false
                        remember: true
                        use_memory: false
                - alias: 📝 Format Telegram caption and Push message
                  note: >-
                    🧹 Builds HTML caption with explicit line breaks via list
                    join
                  variables:
                    testo_ai_raw: >-
                      {% if llm_vision and vision_result is defined and
                      vision_result is mapping %}
                        {% set raw_ai = vision_result.get('response_text') or vision_result.get('text') or '' %}
                        {{ raw_ai | string | regex_replace(find='\\\\n+', replace=' ') | trim | truncate(650, True, '...') }}
                      {% else %}
                        {{ '' }}
                      {% endif %}
                    title_html: >-
                      {{ card_title | replace('&', '&amp;') | replace('<',
                      '&lt;') | replace('>', '&gt;') }}
                    base_html: >-
                      {{ card_base_text | replace('&', '&amp;') | replace('<',
                      '&lt;') | replace('>', '&gt;') }}
                    ai_html: |-
                      {{ testo_ai_raw
                         | replace('&', '&amp;') | replace('<', '&lt;') | replace('>', '&gt;')
                         | regex_replace(find='\\*\\*(.+?)\\*\\*', replace='<b>\\\\1</b>')
                         | regex_replace(find='\\*(.+?)\\*', replace='<i>\\\\1</i>')
                         | trim }}
                    caption_telegram: >-
                      {% set righe_cap = [
                        '<b>' ~ title_html ~ '</b>',
                        base_html,
                        ('\\n🧠 <i>AI Analysis:</i>\\n' ~ ai_html) if ai_html != '' else None
                      ] | select('string') | list %} {{ righe_cap | join('\\n')
                      }}
                    messaggio_push: >-
                      {% set righe_push = [
                        card_base_text,
                        ('\\n🧠 AI Analysis:\\n' ~ testo_ai_raw) if testo_ai_raw != '' else None
                      ] | select('string') | list %} {{ (righe_push |
                      join('\\n')) | regex_replace(find='\\*\\*|\\*|_|\`',
                      replace='') }}
                - alias: 📱 Send push notification with snapshot (if enabled)
                  note: >-
                    📲 Sends high-priority mobile notification with attached
                    snapshot
                  if:
                    - alias: 📰 Parameter send_notification enabled
                      note: ✅ Confirms notification is true
                      condition: template
                      value_template: '{{ notification }}'
                  then:
                    - alias: 🚀 Send push notification to smartphone
                      note: >-
                        📱 Attaches snapshot by mapping /media to /media/local
                      action: notify.mobile_app_your_phone
                      data:
                        title: '{{ card_title }}'
                        message: '{{ messaggio_push }}'
                        data:
                          image: >-
                            {{ snapshot_path | replace('/media', '/media/local')
                            }}
                          ttl: 0
                          priority: high
                      continue_on_error: true
                - alias: 📫 Send snapshot and summary to Telegram
                  note: 🖼️ Sends snapshot JPEG with safe HTML caption
                  action: telegram_bot.send_photo
                  response_variable: foto_inviata
                  data:
                    caption: '{{ caption_telegram }}'
                    file: '{{ snapshot_path }}'
                    parse_mode: html
            - alias: 🔄 Text-only fallback if snapshot capture or delivery fails
              note: >-
                💬 Ensures Telegram and Push alert text is still delivered when
                a snapshot times out
              if:
                - alias: ⚠️ Photo not captured or not delivered
                  note: >-
                    🔍 True if foto_inviata remained null due to snapshot or
                    send_photo error
                  condition: template
                  value_template: '{{ foto_inviata is none }}'
              then:
                - alias: 📝 Prepare fallback text message with explicit line breaks
                  note: >-
                    📄 Joins lines with explicit \\n to avoid YAML folding issues
                  variables:
                    title_html: >-
                      {{ card_title | replace('&', '&amp;') | replace('<',
                      '&lt;') | replace('>', '&gt;') }}
                    base_html: >-
                      {{ card_base_text | replace('&', '&amp;') | replace('<',
                      '&lt;') | replace('>', '&gt;') }}
                    area_html: >-
                      {{ cam_area | replace('&', '&amp;') | replace('<', '&lt;')
                      | replace('>', '&gt;') }}
                    fallback_telegram: |-
                      {% set righe_fb = [
                        '<b>' ~ title_html ~ '</b>',
                        base_html,
                        '⚠️ Image unavailable (capture timeout from <code>' ~ area_html ~ '</code>).'
                      ] %} {{ righe_fb | join('\\n') }}
                    fallback_push: >-
                      {% set righe_fb_push = [
                        card_base_text,
                        '⚠️ Image unavailable (capture timeout from ' ~ cam_area ~ ').'
                      ] %} {{ (righe_fb_push | join('\\n')) |
                      regex_replace(find='\\*\\*|\\*|_|\`', replace='') }}
                - alias: 📱 Send fallback text push notification (if enabled)
                  note: 📲 Delivers text-only alert to smartphone
                  if:
                    - alias: 📰 Parameter send_notification enabled
                      note: ✅ Checks notification flag
                      condition: template
                      value_template: '{{ notification }}'
                  then:
                    - alias: 🚀 Send fallback text push notification
                      note: 📱 Sends notification without image attachment
                      action: notify.mobile_app_your_phone
                      data:
                        title: '{{ card_title }}'
                        message: '{{ fallback_push }}'
                        data:
                          ttl: 0
                          priority: high
                      continue_on_error: true
                - alias: 📫 Send fallback text report to Telegram
                  note: 💬 Delivers fallback text in safe HTML
                  action: telegram_bot.send_message
                  data:
                    message: '{{ fallback_telegram }}'
                    parse_mode: html
                  continue_on_error: true
  - alias: 🎥 Record and send video clips (if requested)
    note: >-
      🎬 Records 30s clips from each online camera when take_video is enabled
    if:
      - alias: 🎥 Video recording requested
        note: ✅ Checks video flag
        condition: template
        value_template: '{{ video }}'
    then:
      - alias: 📡 Check online camera availability for video
        note: 📶 Proceeds only if at least one camera is online
        if:
          - alias: ✅ At least one camera online
            note: 🔍 Checks online_cameras count
            condition: template
            value_template: '{{ (online_cameras | count) > 0 }}'
        then:
          - alias: 🔁 Record and send video for each online camera
            note: 🎞️ Saves 30s MP4 clip to /media/Telecamera/ and sends to Telegram
            continue_on_error: true
            repeat:
              for_each: '{{ online_cameras }}'
              sequence:
                - alias: 🎥 Record 30s clip from current camera
                  note: 💾 Saves MP4 file
                  action: camera.record
                  target:
                    entity_id: '{{ repeat.item.entity_id }}'
                  data:
                    duration: 30
                    lookback: 0
                    filename: >-
                      /media/Telecamera/{{ repeat.item.slug }}_{{ timestamp
                      }}.mp4
                  continue_on_error: true
                - alias: 📫 Send video to Telegram
                  note: 📤 Sends clip with room name and timestamp
                  action: telegram_bot.send_video
                  data:
                    verify_ssl: true
                    file: >-
                      /media/Telecamera/{{ repeat.item.slug }}_{{ timestamp
                      }}.mp4
                    caption: >-
                      🎥 Security Video ({{ repeat.item.area }}) - {{
                      now().strftime('%d/%m/%Y %H:%M:%S') }}
                  continue_on_error: true
        else:
          - alias: 📫 Notify Telegram that video is unavailable
            note: ⚠️ Alerts that no cameras are powered on to record
            action: telegram_bot.send_message
            data:
              message: |-
                {% set righe_vid_err = [
                  '<b>Video Error</b>',
                  'Video unavailable.',
                  '📷 Offline or unreachable cameras: <code>' ~ (offline_summary | replace('&', '&amp;') | replace('<', '&lt;') | replace('>', '&gt;')) ~ '</code>.'
                ] %} {{ righe_vid_err | join('\\n') }}
              parse_mode: html
            continue_on_error: true
`,d=`alias: 🔎 Rapporto Sicurezza Casa
description: >
  ## 🔒 Descrizione dettagliata

  Script completamente dinamico per il **controllo sicurezza multi-camera e
  multi-sensore**:

  - 📋 **Report Casa (Telegram):** invia prima il riepilogo generale della casa
  (presenze, aperture, manomissioni, telecamere spente) e poi in sequenza le
  inquadrature di **Soggiorno**, **Ufficio** ed eventuali altre stanze.

  - 🎯 **Modalità Allarme (Singola Camera):** se riceve \`camera_entity\`, invia
  un'unica scheda mirata con allerta, foto e analisi AI della stanza violata.

  - 🛡️ **Tolleranza ai guasti e a capo garantiti:** isola il timeout di una
  singola telecamera senza bloccare le stanze successive, salta l'AI se
  sovraccarica e formatta ogni riga con \`\\n\` espliciti.
icon: mdi:shield-home
mode: parallel
max: 10
fields:
  camera_entity:
    name: 📹 Telecamera Target (Opzionale)
    description: >-
      🎯 Seleziona una singola telecamera; lascia vuoto per il report completo
      della casa
    selector:
      entity:
        filter:
          domain: camera
  camera_switch:
    name: 🔌 Switch Alimentazione (Opzionale)
    description: >-
      ⚡ Switch associato alla telecamera target (rilevato automaticamente per
      area se lasciato vuoto)
    selector:
      entity:
        filter:
          domain: switch
  custom_title:
    name: ✨ Titolo
    description: 📫 Titolo personalizzato da inviare (opzionale)
    selector:
      text: {}
  custom_message:
    name: 📝 Messaggio
    description: 📫 Messaggio personalizzato da inviare (opzionale)
    selector:
      text: {}
  take_photo:
    name: 📸 Scatta foto
    description: 📷 Scatta istantanee dalle telecamere online
    default: true
    selector:
      boolean: {}
  take_video:
    name: 🎥 Registra Video
    description: 🎬 Registra una clip di 30s dalle telecamere online
    default: false
    selector:
      boolean: {}
  send_notification:
    name: 📱 Invia Notifica Push
    description: 📰 Invia notifiche push ad alta priorità sullo smartphone
    default: false
    selector:
      boolean: {}
  enable_llm_vision:
    name: 🧠 Analisi intelligente immagine (LLM Vision)
    description: >-
      🤖 Analizza ogni istantanea tramite LLM Vision in italiano (saltata
      automaticamente in caso di errore)
    default: false
    selector:
      boolean: {}
sequence:
  - alias: 📷 Rilevamento telecamere target, stato operativo e ordinamento stanze
    note: >-
      🧠 Separa camere online/offline e ordina dando priorità a
      Soggiorno/Salone, poi Ufficio, poi altre stanze
    variables:
      photo: '{{ take_photo | default(true) | bool }}'
      video: '{{ take_video | default(false) | bool }}'
      notification: '{{ send_notification | default(false) | bool }}'
      llm_vision: '{{ enable_llm_vision | default(false) | bool }}'
      timestamp: '{{ now().strftime(''%Y%m%d-%H%M%S'') }}'
      is_single_target: '{{ (camera_entity | default('''', true) | trim) != '''' }}'
      camera_analysis: >-
        {% set explicit_cam = camera_entity | default('', true) | trim %} {% set
        explicit_sw = camera_switch | default('', true) | trim %} {% if
        explicit_cam != '' %}
          {% set candidate_cams = [explicit_cam] %}
        {% else %}
          {% set all_cams = states.camera | map(attribute='entity_id') | list %}
          {% set labeled_cams = all_cams | select('in', label_entities('telecamera')) | list %}
          {% if labeled_cams | count > 0 %}
            {% set candidate_cams = labeled_cams %}
          {% else %}
            {% set candidate_cams = all_cams | reject('search', '(sub|sd|low)') | list %}
          {% endif %}
        {% endif %}

        {% set ns = namespace(online=[], offline=[]) %} {% set labeled_sw =
        label_entities('telecamera') %} {% for cam in candidate_cams %}
          {% set a = area_name(cam) or area_name(device_id(cam)) or '' %}
          {% if explicit_cam != '' and explicit_sw != '' %}
            {% set sw = explicit_sw %}
          {% elif a != '' %}
            {% set area_sw = area_entities(a) | select('match', '^switch\\.') | list %}
            {% set l_sw = area_sw | select('in', labeled_sw) | list %}
            {% if l_sw | count > 0 %}
              {% set sw = l_sw | first %}
            {% else %}
              {% set ns_sw = namespace(found='') %}
              {% for s in area_sw %}
                {% set fn = state_attr(s, 'friendly_name') | default('') | lower %}
                {% if ns_sw.found == '' and ('telecamera' in s or 'camera' in s or 'telecamera' in fn or 'camera' in fn) %}
                  {% set ns_sw.found = s %}
                {% endif %}
              {% endfor %}
              {% set sw = ns_sw.found %}
            {% endif %}
          {% else %}
            {% set sw = '' %}
          {% endif %}

          {% set power_ok = (sw == '') or is_state(sw, 'on') %}
          {% set stream_ok = states(cam) not in ['unavailable', 'unknown'] %}
          {% set label_area = a if a != '' else (state_attr(cam, 'friendly_name') or cam.split('.')[1]) %}
          {% set area_low = label_area | lower %}
          {% if 'soggiorno' in area_low or 'salone' in area_low %}
            {% set prio = '0_' ~ label_area %}
          {% elif 'ufficio' in area_low %}
            {% set prio = '1_' ~ label_area %}
          {% else %}
            {% set prio = '2_' ~ label_area %}
          {% endif %}

          {% set item = {'entity_id': cam, 'switch': sw, 'area': label_area, 'slug': cam.split('.')[1], 'sort_key': prio} %}
          {% if power_ok and stream_ok %}
            {% set ns.online = ns.online + [item] %}
          {% else %}
            {% set ns.offline = ns.offline + [item] %}
          {% endif %}
        {% endfor %} {% set online_sorted = ns.online |
        sort(attribute='sort_key') | list %} {% set offline_sorted = ns.offline
        | sort(attribute='sort_key') | list %} {{ {'online': online_sorted,
        'offline': offline_sorted} | to_json }}
      camera_map: >-
        {{ camera_analysis if camera_analysis is mapping else (camera_analysis |
        from_json) }}
      online_cameras: '{{ camera_map.online }}'
      offline_cameras: '{{ camera_map.offline }}'
      offline_summary: >-
        {% set names = offline_cameras | map(attribute='area') | list %} {{
        names | join(', ') }}
  - alias: 🧩 Rilevamento automatico sensori e composizione rapporto generale
    note: >-
      🔍 Interroga dinamicamente tutti i binary_sensor attivi per device_class e
      Area con a capo espliciti
    variables:
      sensori_attivi: >-
        {% set ns = namespace(stanze=[], porte=[], tamper=[]) %} {% set excluded
        = label_entities('escludi_sicurezza') %} {% for s in
        states.binary_sensor | selectattr('state', 'eq', 'on') |
        selectattr('attributes.device_class', 'defined') %}
          {% set full_label = (s.entity_id ~ ' ' ~ (s.name | default(''))) | lower %}
          {% set is_appliance = full_label is search('asciugatrice|lavatrice|lavastoviglie|frigo|forno|microonde') %}
          {% if s.entity_id not in excluded and not is_appliance and 'qualcuno_in_casa' not in s.entity_id and 'tutti_in_casa' not in s.entity_id %}
            {% set dc = s.attributes.device_class %}
            {% set a = area_name(s.entity_id) or area_name(device_id(s.entity_id)) or '' %}
            {% set fn = s.name | default(s.entity_id) %}
            {% if dc in ['motion', 'occupancy', 'presence'] and a != '' %}
              {% if a not in ns.stanze %}
                {% set ns.stanze = ns.stanze + [a] %}
              {% endif %}
            {% elif dc in ['door', 'window', 'opening'] %}
              {% set label_porta = fn ~ (' (' ~ a ~ ')' if a != '' and (a | lower) not in (fn | lower) else '') %}
              {% if label_porta not in ns.porte %}
                {% set ns.porte = ns.porte + [label_porta] %}
              {% endif %}
            {% elif dc == 'tamper' %}
              {% set label_tamper = fn ~ (' (' ~ a ~ ')' if a != '' and (a | lower) not in (fn | lower) else '') %}
              {% if label_tamper not in ns.tamper %}
                {% set ns.tamper = ns.tamper + [label_tamper] %}
              {% endif %}
            {% endif %}
          {% endif %}
        {% endfor %} {{ {'stanze': ns.stanze | sort, 'porte': ns.porte | sort,
        'tamper': ns.tamper | sort} | to_json }}
      sensori_map: >-
        {{ sensori_attivi if sensori_attivi is mapping else (sensori_attivi |
        from_json) }}
      presenze_list: '{{ sensori_map.stanze }}'
      porte_list: '{{ sensori_map.porte }}'
      tamper_list: '{{ sensori_map.tamper }}'
      presenze: |-
        {% if presenze_list | count == 0 %}
          Nessuna presenza rilevata in casa.
        {% elif presenze_list | count == 1 %}
          Sembra che ci sia una persona in {{ presenze_list[0] }}.
        {% else %}
          Sembra che ci siano delle persone in {{ presenze_list | join(', ') }}.
        {% endif %}
      porte_aperte: |-
        {% if porte_list | count == 0 %}
          {{ '' }}
        {% elif porte_list | count == 1 %}
          🚪 Apertura rilevata: {{ porte_list[0] }}!
        {% else %}
          🚪 Aperture rilevate: {{ porte_list | join(', ') }}!
        {% endif %}
      manomissioni: |-
        {% if tamper_list | count == 0 %}
          {{ '' }}
        {% else %}
          ⚠️ Manomissione rilevata su {{ tamper_list | join(', ') }}!
        {% endif %}
      title: >-
        {{ custom_title | trim if (custom_title is defined and custom_title |
        default('', true) | trim != '') else 'Rapporto Sicurezza Casa 📋' }}
      base_message: >-
        {% if custom_message is defined and custom_message | default('', true) |
        trim != '' %}
          {{ custom_message | trim }}
        {% else %}
          {% set righe = [
            presenze,
            'Ora del controllo: ' ~ now().strftime('%d/%m/%Y %H:%M:%S') ~ '.',
            porte_aperte if porte_aperte != '' else None,
            manomissioni if manomissioni != '' else None
          ] | select('string') | list %}
          {{ righe | join('\\n') }}
        {% endif %}
  - alias: >-
      📋 Invia analisi generale della situazione in casa (Modalità Report
      Globale)
    note: >-
      🏠 Quando avviato senza camera specifica (es. Report Casa Telegram) o se
      non ci sono camere online, invia subito il riepilogo generale separato
      dalle foto
    if:
      - alias: 🌐 Report globale oppure nessuna foto/telecamera attiva
        note: ✅ Vero se non è una singola camera o se non verranno inviate foto
        condition: template
        value_template: >-
          {{ (not is_single_target) or (not photo) or ((online_cameras | count)
          == 0) }}
    then:
      - alias: 📝 Formatta riepilogo generale casa (HTML sicuro e testo pulito)
        note: 🧹 Compone le righe del rapporto generale con a capo espliciti
        variables:
          title_html: >-
            {{ title | replace('&', '&amp;') | replace('<', '&lt;') |
            replace('>', '&gt;') }}
          base_html: >-
            {{ base_message | replace('&', '&amp;') | replace('<', '&lt;') |
            replace('>', '&gt;') }}
          offline_html: >-
            {{ offline_summary | replace('&', '&amp;') | replace('<', '&lt;') |
            replace('>', '&gt;') }}
          righe_telegram: |-
            {% set list_tg = [
              '<b>' ~ title_html ~ '</b>',
              base_html,
              ('📷 Telecamere spente o non raggiungibili: <code>' ~ offline_html ~ '</code>.') if (photo and (offline_cameras | count) > 0) else None
            ] | select('string') | list %} {{ list_tg | join('\\n') }}
          messaggio_push: >-
            {% set list_push = [
              base_message,
              ('📷 Telecamere spente o non raggiungibili: ' ~ offline_summary ~ '.') if (photo and (offline_cameras | count) > 0) else None
            ] | select('string') | list %} {{ (list_push | join('\\n')) |
            regex_replace(find='\\*\\*|\\*|_|\`', replace='') }}
      - alias: 📱 Invia notifica push riepilogo generale (se attivo)
        note: >-
          📲 Trasmette il riepilogo generale allo smartphone se
          send_notification è true
        if:
          - alias: 📰 Parametro send_notification attivo
            note: ✅ Verifica notification
            condition: template
            value_template: '{{ notification }}'
        then:
          - alias: 🚀 Invia notifica push allo smartphone
            note: 📱 Trasmette la notifica generale
            action: notify.mobile_app_your_phone
            data:
              title: '{{ title }}'
              message: '{{ messaggio_push }}'
              data:
                ttl: 0
                priority: high
            continue_on_error: true
      - alias: 📫 Invia rapporto generale su Telegram
        note: 💬 Invia per primo il messaggio con lo stato generale della casa
        action: telegram_bot.send_message
        data:
          message: '{{ righe_telegram }}'
          parse_mode: html
        continue_on_error: true
  - alias: 📷 Acquisizione foto e analisi AI sulle telecamere online
    note: >-
      📸 Cicla sulle telecamere ordinate (Soggiorno poi Ufficio) senza mai
      interrompere il ciclo in caso di timeout su una camera
    if:
      - alias: 📸 Scatto foto richiesto
        note: ✅ Conferma che take_photo sia true
        condition: template
        value_template: '{{ photo }}'
      - alias: 📡 Almeno una telecamera online disponibile
        note: 📶 Verifica che online_cameras contenga almeno un elemento
        condition: template
        value_template: '{{ (online_cameras | count) > 0 }}'
    then:
      - alias: 🔁 Ciclo su ogni telecamera online (Soggiorno -> Ufficio -> Altre)
        note: >-
          🎥 Scatta, analizza con LLM Vision e invia ciascuna stanza in ordine
          garantendo la prosecuzione alle stanze successive
        continue_on_error: true
        repeat:
          for_each: '{{ online_cameras }}'
          sequence:
            - alias: 📁 Imposta percorsi file, intestazione e resetta flag foto
              note: >-
                🗂️ Azzera foto_inviata ad ogni iterazione e prepara titolo e
                testo base della stanza
              variables:
                foto_inviata: null
                cam_entity: '{{ repeat.item.entity_id }}'
                cam_area: '{{ repeat.item.area }}'
                cam_slug: '{{ repeat.item.slug }}'
                snapshot_path: /media/Telecamera/{{ cam_slug }}_{{ timestamp }}.jpg
                card_title: |-
                  {% if is_single_target %}
                    {{ title }}
                  {% else %}
                    📷 {{ cam_area }}
                  {% endif %}
                card_base_text: |-
                  {% if is_single_target %}
                    {{ base_message }}
                  {% else %}
                    Controllo ore {{ now().strftime('%H:%M:%S') }}.
                  {% endif %}
            - alias: 📸 Tenta scatto foto, analisi AI e invio multimediale
              note: >-
                🛡️ Se camera.snapshot o send_photo falliscono, esce subito dal
                blocco attivando il fallback testuale
              continue_on_error: true
              if:
                - condition: template
                  value_template: '{{ true }}'
              then:
                - alias: 📸 Scatta foto dalla telecamera corrente
                  note: 💾 Salva l'istantanea JPEG in /media/Telecamera/
                  action: camera.snapshot
                  target:
                    entity_id: '{{ cam_entity }}'
                  data:
                    filename: '{{ snapshot_path }}'
                - alias: ⏱️ Breve attesa completamento scrittura file JPEG (500ms)
                  note: 💾 Assicura il completamento del salvataggio su disco
                  delay:
                    milliseconds: 500
                - alias: 🧠 Analisi scena con LLM Vision (Skip automatico su errore)
                  note: >-
                    🤖 Esegue l'analisi AI in italiano; se il modello è
                    sovraccarico prosegue inviando solo foto e intestazione
                  continue_on_error: true
                  if:
                    - alias: 🧠 LLM Vision abilitato
                      note: ✅ Verifica che enable_llm_vision sia true
                      condition: template
                      value_template: '{{ llm_vision }}'
                  then:
                    - alias: 🔬 Analizza Foto con modello AI
                      note: >-
                        🖼️ Interroga LLM Vision con max_tokens adeguato al
                        thinking del modello
                      action: llmvision.image_analyzer
                      response_variable: vision_result
                      continue_on_error: true
                      data:
                        provider: YOUR_LLM_VISION_PROVIDER_ID
                        image_entity:
                          - '{{ cam_entity }}'
                        message: >
                          Analizza l'immagine ripresa nell'ambiente "{{ cam_area
                          }}". Indica se sono presenti persone, animali o
                          movimenti. Segnala comportamenti sospetti, oggetti
                          fuori posto o situazioni anomale. Rispondi in
                          italiano, in massimo 3 frasi concise e senza elenchi
                          puntati.
                        max_tokens: 1500
                        include_filename: false
                        expose_images: false
                        generate_title: false
                        remember: true
                        use_memory: false
                - alias: 📝 Formattazione didascalia Telegram e testo Push
                  note: >-
                    🧹 Compone didascalia HTML con a capo espliciti tramite
                    lista join
                  variables:
                    testo_ai_raw: >-
                      {% if llm_vision and vision_result is defined and
                      vision_result is mapping %}
                        {% set raw_ai = vision_result.get('response_text') or vision_result.get('text') or '' %}
                        {{ raw_ai | string | regex_replace(find='\\\\n+', replace=' ') | trim | truncate(650, True, '...') }}
                      {% else %}
                        {{ '' }}
                      {% endif %}
                    title_html: >-
                      {{ card_title | replace('&', '&amp;') | replace('<',
                      '&lt;') | replace('>', '&gt;') }}
                    base_html: >-
                      {{ card_base_text | replace('&', '&amp;') | replace('<',
                      '&lt;') | replace('>', '&gt;') }}
                    ai_html: |-
                      {{ testo_ai_raw
                         | replace('&', '&amp;') | replace('<', '&lt;') | replace('>', '&gt;')
                         | regex_replace(find='\\*\\*(.+?)\\*\\*', replace='<b>\\\\1</b>')
                         | regex_replace(find='\\*(.+?)\\*', replace='<i>\\\\1</i>')
                         | trim }}
                    caption_telegram: >-
                      {% set righe_cap = [
                        '<b>' ~ title_html ~ '</b>',
                        base_html,
                        ('\\n🧠 <i>Analisi intelligente:</i>\\n' ~ ai_html) if ai_html != '' else None
                      ] | select('string') | list %} {{ righe_cap | join('\\n')
                      }}
                    messaggio_push: >-
                      {% set righe_push = [
                        card_base_text,
                        ('\\n🧠 Analisi intelligente:\\n' ~ testo_ai_raw) if testo_ai_raw != '' else None
                      ] | select('string') | list %} {{ (righe_push |
                      join('\\n')) | regex_replace(find='\\*\\*|\\*|_|\`',
                      replace='') }}
                - alias: 📱 Invia notifica push con istantanea (se attivo)
                  note: >-
                    📲 Trasmette la notifica ad alta priorità con foto allo
                    smartphone
                  if:
                    - alias: 📰 Parametro send_notification attivo
                      note: ✅ Verifica che notification sia true
                      condition: template
                      value_template: '{{ notification }}'
                  then:
                    - alias: 🚀 Invia notifica push allo smartphone
                      note: >-
                        📱 Allega l'istantanea convertendo /media in
                        /media/local
                      action: notify.mobile_app_your_phone
                      data:
                        title: '{{ card_title }}'
                        message: '{{ messaggio_push }}'
                        data:
                          image: >-
                            {{ snapshot_path | replace('/media', '/media/local')
                            }}
                          ttl: 0
                          priority: high
                      continue_on_error: true
                - alias: 📫 Invia foto e riepilogo su Telegram
                  note: 🖼️ Trasmette istantanea e didascalia HTML su Telegram
                  action: telegram_bot.send_photo
                  response_variable: foto_inviata
                  data:
                    caption: '{{ caption_telegram }}'
                    file: '{{ snapshot_path }}'
                    parse_mode: html
            - alias: >-
                🔄 Fallback invio solo testo se acquisizione o invio foto
                fallisce
              note: >-
                💬 Garantisce l'invio del testo su Telegram e Push con a capo
                espliciti quando lo snapshot va in timeout
              if:
                - alias: ⚠️ Foto non acquisita o non inviata
                  note: >-
                    🔍 Vero se foto_inviata è rimasta null per errore dello
                    snapshot o di send_photo
                  condition: template
                  value_template: '{{ foto_inviata is none }}'
              then:
                - alias: >-
                    📝 Prepara messaggio testuale di fallback con a capo
                    espliciti
                  note: >-
                    📄 Unisce le righe con \\n espliciti evitando qualsiasi
                    appiattimento YAML
                  variables:
                    title_html: >-
                      {{ card_title | replace('&', '&amp;') | replace('<',
                      '&lt;') | replace('>', '&gt;') }}
                    base_html: >-
                      {{ card_base_text | replace('&', '&amp;') | replace('<',
                      '&lt;') | replace('>', '&gt;') }}
                    area_html: >-
                      {{ cam_area | replace('&', '&amp;') | replace('<', '&lt;')
                      | replace('>', '&gt;') }}
                    fallback_telegram: |-
                      {% set righe_fb = [
                        '<b>' ~ title_html ~ '</b>',
                        base_html,
                        '⚠️ Immagine non disponibile (timeout acquisizione da <code>' ~ area_html ~ '</code>).'
                      ] %} {{ righe_fb | join('\\n') }}
                    fallback_push: >-
                      {% set righe_fb_push = [
                        card_base_text,
                        '⚠️ Immagine non disponibile (timeout acquisizione da ' ~ cam_area ~ ').'
                      ] %} {{ (righe_fb_push | join('\\n')) |
                      regex_replace(find='\\*\\*|\\*|_|\`', replace='') }}
                - alias: 📱 Invia notifica push testuale di fallback (se attivo)
                  note: 📲 Invia comunque l'avviso testuale allo smartphone
                  if:
                    - alias: 📰 Parametro send_notification attivo
                      note: ✅ Verifica che notification sia true
                      condition: template
                      value_template: '{{ notification }}'
                  then:
                    - alias: 🚀 Invia notifica push testuale allo smartphone
                      note: 📱 Trasmette la notifica senza immagine
                      action: notify.mobile_app_your_phone
                      data:
                        title: '{{ card_title }}'
                        message: '{{ fallback_push }}'
                        data:
                          ttl: 0
                          priority: high
                      continue_on_error: true
                - alias: 📫 Invia rapporto testuale di fallback su Telegram
                  note: >-
                    💬 Trasmette il messaggio testuale su Telegram in HTML
                    sicuro
                  action: telegram_bot.send_message
                  data:
                    message: '{{ fallback_telegram }}'
                    parse_mode: html
                  continue_on_error: true
  - alias: 🎥 Registrazione ed invio video (se richiesto)
    note: >-
      🎬 Registra clip di 30s da ciascuna telecamera online (Soggiorno ->
      Ufficio) quando take_video è attivo
    if:
      - alias: 🎥 Registrazione video richiesta
        note: ✅ Verifica che video sia true
        condition: template
        value_template: '{{ video }}'
    then:
      - alias: 📡 Verifica disponibilità telecamere online per video
        note: 📶 Procede alla registrazione se almeno una camera è attiva
        if:
          - alias: ✅ Almeno una telecamera online
            note: 🔍 Controlla il conteggio di online_cameras
            condition: template
            value_template: '{{ (online_cameras | count) > 0 }}'
        then:
          - alias: 🔁 Registra e invia video per ogni telecamera online
            note: 🎞️ Salva la clip MP4 in /media/Telecamera/ e la invia su Telegram
            continue_on_error: true
            repeat:
              for_each: '{{ online_cameras }}'
              sequence:
                - alias: 🎥 Registra video 30s dalla telecamera corrente
                  note: 💾 Salva il file MP4
                  action: camera.record
                  target:
                    entity_id: '{{ repeat.item.entity_id }}'
                  data:
                    duration: 30
                    lookback: 0
                    filename: >-
                      /media/Telecamera/{{ repeat.item.slug }}_{{ timestamp
                      }}.mp4
                  continue_on_error: true
                - alias: 📫 Invia video su Telegram
                  note: 📤 Trasmette la clip con nome area e timestamp
                  action: telegram_bot.send_video
                  data:
                    verify_ssl: true
                    file: >-
                      /media/Telecamera/{{ repeat.item.slug }}_{{ timestamp
                      }}.mp4
                    caption: >-
                      🎥 Video di sicurezza ({{ repeat.item.area }}) - {{
                      now().strftime('%d/%m/%Y %H:%M:%S') }}
                  continue_on_error: true
        else:
          - alias: 📫 Segnala video non disponibile su Telegram
            note: ⚠️ Avvisa che nessuna telecamera è accesa per registrare
            action: telegram_bot.send_message
            data:
              message: |-
                {% set righe_vid_err = [
                  '<b>Errore Video</b>',
                  'Video non disponibile.',
                  '📷 Telecamere spente o non raggiungibili: <code>' ~ (offline_summary | replace('&', '&amp;') | replace('<', '&lt;') | replace('>', '&gt;')) ~ '</code>.'
                ] %} {{ righe_vid_err | join('\\n') }}
              parse_mode: html
            continue_on_error: true
`,s={en:m,it:d},h=JSON.parse('{"title":"Home Security Report","description":"Dynamic multi-camera and multi-sensor Home Assistant security script with Telegram HTML reports, mobile push snapshots, 30s video recording, and optional LLM Vision AI analysis.","frontmatter":{"title":"Home Security Report","description":"Dynamic multi-camera and multi-sensor Home Assistant security script with Telegram HTML reports, mobile push snapshots, 30s video recording, and optional LLM Vision AI analysis."},"headers":[],"relativePath":"showcase/scripts/home-security-report.md","filePath":"showcase/scripts/home-security-report.md"}'),p={name:"showcase/scripts/home-security-report.md"},g=Object.assign(p,{setup(_){return(f,e)=>{const o=n("LinkCard"),l=n("MultiLangYaml");return r(),c("div",null,[e[0]||(e[0]=a('<h1 id="🔎-home-security-report" tabindex="-1">🔎 Home Security Report <a class="header-anchor" href="#🔎-home-security-report" aria-label="Permalink to &quot;🔎 Home Security Report&quot;">​</a></h1><div class="note custom-block github-alert"><p class="custom-block-title">NOTE</p><p><em><strong>Last Updated:</strong> 27 November 2026</em></p></div><p>A fully dynamic multi-camera and multi-sensor security script (<code>mode: parallel</code>, <code>max: 10</code>) that works in two modes:</p><ul><li><strong>📋 Global Home Report</strong>: leaves <code>camera_entity</code> empty to send an overall home status summary (active presence, open doors/windows, tamper alerts, offline cameras), followed by snapshots from every online camera ordered by room priority.</li><li><strong>🎯 Single-Camera Alarm Mode</strong>: passes a specific <code>camera_entity</code> to send a single targeted alert with snapshot, high-priority push notification, and optional AI scene analysis.</li></ul><div class="tip custom-block"><p class="custom-block-title">Connected Automation</p><p>See how this script is automatically triggered in Single-Camera Alarm Mode by the <strong><a href="/docs/showcase/automations/alarm-intrusion-tracking">🚨 Home Alarm &amp; Intrusion Tracking</a></strong> automation.</p></div><h2 id="⚙️-parameters" tabindex="-1">⚙️ Parameters <a class="header-anchor" href="#⚙️-parameters" aria-label="Permalink to &quot;⚙️ Parameters&quot;">​</a></h2><table tabindex="0"><thead><tr><th style="text-align:left;">Field</th><th style="text-align:left;">Selector</th><th style="text-align:left;">Required</th><th style="text-align:left;">Default</th><th style="text-align:left;">Description</th></tr></thead><tbody><tr><td style="text-align:left;"><code>camera_entity</code></td><td style="text-align:left;"><code>entity</code></td><td style="text-align:left;">No</td><td style="text-align:left;"></td><td style="text-align:left;">Single <code>camera</code> entity for targeted alarm mode; leave empty for the full home report.</td></tr><tr><td style="text-align:left;"><code>camera_switch</code></td><td style="text-align:left;"><code>entity</code></td><td style="text-align:left;">No</td><td style="text-align:left;"></td><td style="text-align:left;">Optional power <code>switch</code> for the target camera (auto-detected by area/label when empty).</td></tr><tr><td style="text-align:left;"><code>custom_title</code></td><td style="text-align:left;"><code>text</code></td><td style="text-align:left;">No</td><td style="text-align:left;"></td><td style="text-align:left;">Custom alert title (defaults to <code>Home Security Report 📋</code> / <code>Rapporto Sicurezza Casa 📋</code>).</td></tr><tr><td style="text-align:left;"><code>custom_message</code></td><td style="text-align:left;"><code>text</code></td><td style="text-align:left;">No</td><td style="text-align:left;"></td><td style="text-align:left;">Custom alert body (defaults to the auto-generated sensor summary).</td></tr><tr><td style="text-align:left;"><code>take_photo</code></td><td style="text-align:left;"><code>boolean</code></td><td style="text-align:left;">No</td><td style="text-align:left;"><code>true</code></td><td style="text-align:left;">Captures JPEG snapshots from online cameras and sends them to Telegram (and mobile push if enabled).</td></tr><tr><td style="text-align:left;"><code>take_video</code></td><td style="text-align:left;"><code>boolean</code></td><td style="text-align:left;">No</td><td style="text-align:left;"><code>false</code></td><td style="text-align:left;">Records a 30-second MP4 clip from each online camera and sends it to Telegram.</td></tr><tr><td style="text-align:left;"><code>send_notification</code></td><td style="text-align:left;"><code>boolean</code></td><td style="text-align:left;">No</td><td style="text-align:left;"><code>false</code></td><td style="text-align:left;">Sends high-priority (<code>ttl: 0</code>, <code>priority: high</code>) mobile push notifications with snapshot attachment.</td></tr><tr><td style="text-align:left;"><code>enable_llm_vision</code></td><td style="text-align:left;"><code>boolean</code></td><td style="text-align:left;">No</td><td style="text-align:left;"><code>false</code></td><td style="text-align:left;">Runs <code>llmvision.image_analyzer</code> on each snapshot and appends a concise AI summary (auto-skipped on errors).</td></tr></tbody></table><h2 id="🔍-how-it-works" tabindex="-1">🔍 How It Works <a class="header-anchor" href="#🔍-how-it-works" aria-label="Permalink to &quot;🔍 How It Works&quot;">​</a></h2><ol><li><strong>Camera Discovery &amp; Power Check</strong>: collects cameras labeled <code>telecamera</code> (or all main-stream cameras excluding <code>sub</code>/<code>sd</code>/<code>low</code>), pairs each camera with its area&#39;s power switch, separates online vs. offline cameras, and sorts rooms by priority (<code>Living Room</code> → <code>Office</code> → others).</li><li><strong>Dynamic Sensor Scan</strong>: scans all active <code>binary_sensor</code> entities by <code>device_class</code> (<code>motion</code>/<code>occupancy</code>/<code>presence</code>, <code>door</code>/<code>window</code>/<code>opening</code>, and <code>tamper</code>), automatically skipping appliances and any entity labeled <code>escludi_sicurezza</code>.</li><li><strong>Fault-Tolerant Snapshots &amp; Fallback</strong>: iterates over online cameras with <code>continue_on_error: true</code>, saves JPEG files to <code>/media/Telecamera/</code>, optionally queries <strong>LLM Vision</strong>, and delivers safe HTML captions to Telegram (and <code>/media/local/...</code> images to mobile push). If a camera times out, a text-only fallback alert is sent without blocking the remaining rooms.</li><li><strong>Optional 30s Video Clips</strong>: when <code>take_video</code> is enabled, records and sends a 30-second MP4 clip per online camera, or reports offline cameras if none are reachable.</li></ol><h2 id="🧩-integrations" tabindex="-1">🧩 Integrations <a class="header-anchor" href="#🧩-integrations" aria-label="Permalink to &quot;🧩 Integrations&quot;">​</a></h2>',10)),t(o,{url:"https://github.com/valentinfrlch/llmvision-card",title:"🧠 LLM Vision",description:"Optional AI image analysis integration and card for Home Assistant cameras."}),e[1]||(e[1]=a(`<div class="warning custom-block"><p class="custom-block-title">Customization Required Before Saving</p><p>Before importing this script into your Home Assistant instance, update these instance-specific values:</p><ul><li><strong>Mobile Push Service</strong>: replace <code>notify.mobile_app_your_phone</code> with your own mobile app notify service (appears 3 times).</li><li><strong>LLM Vision Provider</strong>: install <strong>LLM Vision</strong> via HACS and replace <code>YOUR_LLM_VISION_PROVIDER_ID</code> inside <code>llmvision.image_analyzer</code> if you plan to enable <code>enable_llm_vision</code>.</li><li><strong>Labels &amp; Media Folder</strong>: optionally create the <code>telecamera</code> (for cameras/switches) and <code>escludi_sicurezza</code> (for excluded sensors) labels in Home Assistant, and ensure <code>/media/Telecamera/</code> exists and is writable.</li></ul></div><h2 id="🧪-example-calls" tabindex="-1">🧪 Example Calls <a class="header-anchor" href="#🧪-example-calls" aria-label="Permalink to &quot;🧪 Example Calls&quot;">​</a></h2><h3 id="full-home-report-with-ai-analysis" tabindex="-1">Full Home Report (with AI Analysis) <a class="header-anchor" href="#full-home-report-with-ai-analysis" aria-label="Permalink to &quot;Full Home Report (with AI Analysis)&quot;">​</a></h3><div class="language-yaml vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">yaml</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#22863A;--shiki-dark:#85E89D;">action</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">script.rapporto_sicurezza_casa</span></span>
<span class="line"><span style="--shiki-light:#22863A;--shiki-dark:#85E89D;">data</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">:</span></span>
<span class="line"><span style="--shiki-light:#22863A;--shiki-dark:#85E89D;">  take_photo</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">true</span></span>
<span class="line"><span style="--shiki-light:#22863A;--shiki-dark:#85E89D;">  take_video</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">false</span></span>
<span class="line"><span style="--shiki-light:#22863A;--shiki-dark:#85E89D;">  send_notification</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">true</span></span>
<span class="line"><span style="--shiki-light:#22863A;--shiki-dark:#85E89D;">  enable_llm_vision</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">true</span></span></code></pre></div><h3 id="single-camera-alarm-alert" tabindex="-1">Single-Camera Alarm Alert <a class="header-anchor" href="#single-camera-alarm-alert" aria-label="Permalink to &quot;Single-Camera Alarm Alert&quot;">​</a></h3><div class="language-yaml vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">yaml</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#22863A;--shiki-dark:#85E89D;">action</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">script.rapporto_sicurezza_casa</span></span>
<span class="line"><span style="--shiki-light:#22863A;--shiki-dark:#85E89D;">data</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">:</span></span>
<span class="line"><span style="--shiki-light:#22863A;--shiki-dark:#85E89D;">  camera_entity</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">camera.living_room_main</span></span>
<span class="line"><span style="--shiki-light:#22863A;--shiki-dark:#85E89D;">  custom_title</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&quot;🚨 Motion Detected in Living Room&quot;</span></span>
<span class="line"><span style="--shiki-light:#22863A;--shiki-dark:#85E89D;">  take_photo</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">true</span></span>
<span class="line"><span style="--shiki-light:#22863A;--shiki-dark:#85E89D;">  take_video</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">true</span></span>
<span class="line"><span style="--shiki-light:#22863A;--shiki-dark:#85E89D;">  send_notification</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">true</span></span>
<span class="line"><span style="--shiki-light:#22863A;--shiki-dark:#85E89D;">  enable_llm_vision</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">true</span></span></code></pre></div><h2 id="📜-full-script-yaml" tabindex="-1">📜 Full Script YAML <a class="header-anchor" href="#📜-full-script-yaml" aria-label="Permalink to &quot;📜 Full Script YAML&quot;">​</a></h2><div class="info custom-block"><p class="custom-block-title">Import in Home Assistant</p><p>Go to <strong>Settings -&gt; Automations &amp; Scenes -&gt; Scripts -&gt; Add Script -&gt; Edit in YAML</strong> and paste the configuration below. Use the language selector to switch between English and Italian.</p></div>`,8)),t(l,{title:"Home Security Report",en:i(s).en,it:i(s).it,"default-lang":"en"},null,8,["en","it"])])}}});export{h as __pageData,g as default};
