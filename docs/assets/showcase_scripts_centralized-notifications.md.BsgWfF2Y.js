import{C as a,o as s,c as o,a2 as l,E as r,k as t}from"./chunks/framework.C-kbcMEM.js";const c=`alias: 📲 Centralized Notifications Manager
description: >-
  ### 📲 Unified Notifications Script

  Centralized multi-channel notification delivery script: - 📱 Mobile Push:
  global broadcast or targeted delivery with automatic Markdown stripping. - 🖥️
  Home Assistant: persistent notification with native Markdown support and
  optional ID. - ✈️ Telegram: safe HTML conversion preserving bold/italic
  formatting without parsing errors.
mode: parallel
max: 10
fields:
  canali_notifica:
    name: 🔌 Notification Channels
    description: >-
      🔌 Select the channels to send the notification through (multiple
      allowed).
    required: true
    default:
      - push
      - home_assistant
    selector:
      select:
        multiple: true
        options:
          - label: 📱 Push Notification (Mobile App)
            value: push
          - label: 🖥️ Persistent Notification (HA UI)
            value: home_assistant
          - label: ✈️ Telegram
            value: telegram
  tutti_i_dispositivi:
    name: 👥 Send to All Devices
    description: >-
      👥 When enabled, push notifications are sent to all registered devices.
      When disabled, uses the list below.
    required: false
    default: true
    selector:
      boolean: {}
  destinatari_specifici:
    name: 🎯 Specific Devices
    description: >-
      📱 Select one or more smartphones/services to notify (only applies when
      'Send to All Devices' is disabled).
    required: false
    selector:
      entity:
        domain: notify
        multiple: true
  title:
    name: ✨ Notification Title
    description: ✨ Main title shown at the top of the notification.
    example: ⚠️ Dishwasher Alert
    required: true
    selector:
      text: {}
  message:
    name: 📝 Notification Message
    description: ✨ Body text of the notification (may include Markdown).
    example: The **salt** is empty!
    required: true
    selector:
      text: {}
  notification_id:
    name: 🆔 Persistent Notification ID
    description: >-
      🆔 Unique ID for the persistent notification (optional). Useful for
      overwriting previous notifications of the same type.
    example: dishwasher_status
    required: false
    selector:
      text: {}
sequence:
  - alias: ⚙️ Normalize parameters and sanitize text per channel
    note: >-
      🧠 Applies fallback values to optional fields, strips Markdown for mobile
      push notifications, and converts formatting to safe HTML for Telegram
    variables:
      canali: '{{ canali_notifica | default([''push'', ''home_assistant'']) }}'
      invia_a_tutti: '{{ tutti_i_dispositivi | default(true) | bool }}'
      destinatari: '{{ destinatari_specifici | default([]) }}'
      id_persistente: '{{ notification_id | default('''', true) | trim }}'
      title_push: >-
        {{ title | regex_replace(find='(^|\\n)#{1,6}\\s+|\\*\\*|\\*|__|_|\`',
        replace='\\\\1') }}
      message_push: >-
        {{ message | regex_replace(find='(^|\\n)#{1,6}\\s+|\\*\\*|\\*|__|_|\`',
        replace='\\\\1') }}
      title_tg: |-
        {{ title
           | replace('&', '&amp;') | replace('<', '&lt;') | replace('>', '&gt;')
           | regex_replace(find='\\*\\*(.+?)\\*\\*', replace='<b>\\\\1</b>')
           | regex_replace(find='\\*(.+?)\\*', replace='<i>\\\\1</i>')
           | regex_replace(find='\`(.+?)\`', replace='<code>\\\\1</code>') }}
      message_tg: |-
        {{ message
           | replace('&', '&amp;') | replace('<', '&lt;') | replace('>', '&gt;')
           | regex_replace(find='(^|\\n)#{1,6}\\s+(.+)', replace='\\\\1<b>\\\\2</b>')
           | regex_replace(find='\\*\\*(.+?)\\*\\*', replace='<b>\\\\1</b>')
           | regex_replace(find='\\*(.+?)\\*', replace='<i>\\\\1</i>')
           | regex_replace(find='\`(.+?)\`', replace='<code>\\\\1</code>') }}
  - alias: 📱 Check and Send Push Notification
    note: >-
      📲 Checks whether the 'push' channel is enabled before resolving delivery
      targets
    if:
      - alias: '🔍 Check channel: Push'
        note: 🔎 Checks for 'push' in the selected channels list
        condition: template
        value_template: '{{ ''push'' in canali }}'
    then:
      - alias: 🔀 Select Push Target (Global vs Targeted)
        note: >-
          🎯 Routes between broadcasting to all devices or iterating over
          selected recipients
        choose:
          - alias: '👥 Case 1: Global Broadcast to all devices'
            note: >-
              📢 Uses notify.notify to reach all registered mobile devices
            conditions:
              - alias: ✅ Check tutti_i_dispositivi flag is enabled
                note: 🔍 Confirms invia_a_tutti is true
                condition: template
                value_template: '{{ invia_a_tutti }}'
            sequence:
              - alias: 🚀 Send Group Push
                note: >-
                  📱 Sends the Markdown-stripped notification to all devices
                action: notify.notify
                data:
                  title: '{{ title_push }}'
                  message: '{{ message_push }}'
          - alias: '🎯 Case 2: Targeted Delivery to specific devices'
            note: >-
              🔁 Loops over selected recipients and calls their notify service
            conditions:
              - alias: ✅ Check valid specific recipients exist
                note: >-
                  🔍 Active only when invia_a_tutti is false and recipients list
                  is not empty
                condition: template
                value_template: '{{ not invia_a_tutti and (destinatari | length > 0) }}'
            sequence:
              - alias: 🔁 Loop delivery for each selected recipient
                note: 📋 Iterates over the destinatari_specifici array
                repeat:
                  for_each: '{{ destinatari }}'
                  sequence:
                    - alias: 🚀 Send Push to Single Target
                      note: >-
                        📱 Converts notify.<name> into notify.mobile_app_<name>
                        while avoiding duplicate prefixes if already present
                      action: >-
                        {% set slug = repeat.item.split('.')[1] if '.' in
                        repeat.item else repeat.item %} notify.{{ slug if
                        slug.startswith('mobile_app_') else 'mobile_app_' ~ slug
                        }}
                      data:
                        title: '{{ title_push }}'
                        message: '{{ message_push }}'
  - alias: 🖥️ Check and Create Persistent Notification
    note: >-
      🔔 Creates a notification in the Home Assistant sidebar preserving native
      Markdown
    if:
      - alias: '🔍 Check channel: Home Assistant'
        note: 🔎 Checks for 'home_assistant' in the selected channels list
        condition: template
        value_template: '{{ ''home_assistant'' in canali }}'
    then:
      - alias: 🚀 Create Persistent Notification in UI
        note: >-
          🆔 Uses the static ID when provided, otherwise omits it to generate a
          unique ID
        action: persistent_notification.create
        data:
          title: '{{ title }}'
          message: '{{ message }}'
          notification_id: '{{ id_persistente if id_persistente | length > 0 else omit }}'
  - alias: ✈️ Check and Send Telegram Message
    note: 💬 Sends the message via Telegram bot with HTML formatting
    if:
      - alias: '🔍 Check channel: Telegram'
        note: 🔎 Checks for 'telegram' in the selected channels list
        condition: template
        value_template: '{{ ''telegram'' in canali }}'
    then:
      - alias: 🚀 Send Formatted Telegram Message
        note: 📝 Sends title and body converted into safe HTML
        action: telegram_bot.send_message
        data:
          title: '{{ title_tg }}'
          message: '{{ message_tg }}'
          parse_mode: html
`,d=`alias: 📲 Gestione Notifiche Centralizzata
description: >-
  ### 📲 Script Gestione Notifiche Unificato

  Script centralizzato per l'invio delle notifiche multi-canale: - 📱 Push
  Mobile: invio globale o mirato con rimozione automatica del Markdown. - 🖥️
  Home Assistant: notifica persistente con supporto Markdown nativo e ID
  opzionale. - ✈️ Telegram: conversione sicura in HTML per mantenere
  grassetto/corsivo senza errori di parsing.
mode: parallel
max: 10
fields:
  canali_notifica:
    name: 🔌 Canali di Notifica
    description: >-
      🔌 Seleziona i canali attraverso cui inviare la notifica (puoi sceglierne
      multipli).
    required: true
    default:
      - push
      - home_assistant
    selector:
      select:
        multiple: true
        options:
          - label: 📱 Notifica Push (App Smartphone)
            value: push
          - label: 🖥️ Notifica Persistente (Interfaccia HA)
            value: home_assistant
          - label: ✈️ Telegram
            value: telegram
  tutti_i_dispositivi:
    name: 👥 Invia a Tutti i Dispositivi
    description: >-
      👥 Se attivo, la notifica push verrà inviata a tutti i dispositivi
      registrati. Se disattivato, usa la lista sottostante.
    required: false
    default: true
    selector:
      boolean: {}
  destinatari_specifici:
    name: 🎯 Dispositivi Specifici
    description: >-
      📱 Seleziona uno o più smartphone/servizi a cui inviare la notifica
      (valido solo se 'Invia a Tutti' è disattivato).
    required: false
    selector:
      entity:
        domain: notify
        multiple: true
  title:
    name: ✨ Titolo Notifica
    description: ✨ Il titolo principale che apparirà in cima alla notifica.
    example: ⚠️ Problema Lavastoviglie
    required: true
    selector:
      text: {}
  message:
    name: 📝 Messaggio Notifica
    description: ✨ Contenuto testuale della notifica (Può contenere Markdown).
    example: Il **sale** è terminato!
    required: true
    selector:
      text: {}
  notification_id:
    name: 🆔 ID Notifica Persistente
    description: >-
      🆔 ID univoco per la notifica persistente (opzionale). Utile per
      sovrascrivere notifiche precedenti dello stesso tipo.
    example: lavastoviglie_status
    required: false
    selector:
      text: {}
sequence:
  - alias: ⚙️ Normalizzazione parametri e pulizia testi per canale
    note: >-
      🧠 Applica i valori di fallback ai campi opzionali, rimuove il Markdown
      per le push mobile e converte la formattazione in HTML sicuro per Telegram
    variables:
      canali: '{{ canali_notifica | default([''push'', ''home_assistant'']) }}'
      invia_a_tutti: '{{ tutti_i_dispositivi | default(true) | bool }}'
      destinatari: '{{ destinatari_specifici | default([]) }}'
      id_persistente: '{{ notification_id | default('''', true) | trim }}'
      title_push: >-
        {{ title | regex_replace(find='(^|\\n)#{1,6}\\s+|\\*\\*|\\*|__|_|\`',
        replace='\\\\1') }}
      message_push: >-
        {{ message | regex_replace(find='(^|\\n)#{1,6}\\s+|\\*\\*|\\*|__|_|\`',
        replace='\\\\1') }}
      title_tg: |-
        {{ title
           | replace('&', '&amp;') | replace('<', '&lt;') | replace('>', '&gt;')
           | regex_replace(find='\\*\\*(.+?)\\*\\*', replace='<b>\\\\1</b>')
           | regex_replace(find='\\*(.+?)\\*', replace='<i>\\\\1</i>')
           | regex_replace(find='\`(.+?)\`', replace='<code>\\\\1</code>') }}
      message_tg: |-
        {{ message
           | replace('&', '&amp;') | replace('<', '&lt;') | replace('>', '&gt;')
           | regex_replace(find='(^|\\n)#{1,6}\\s+(.+)', replace='\\\\1<b>\\\\2</b>')
           | regex_replace(find='\\*\\*(.+?)\\*\\*', replace='<b>\\\\1</b>')
           | regex_replace(find='\\*(.+?)\\*', replace='<i>\\\\1</i>')
           | regex_replace(find='\`(.+?)\`', replace='<code>\\\\1</code>') }}
  - alias: 📱 Controllo e Invio Notifica Push
    note: >-
      📲 Verifica se il canale 'push' è attivo prima di determinare i target di
      invio
    if:
      - alias: '🔍 Verifica canale: Push'
        note: 🔎 Controlla la presenza di 'push' nella lista dei canali selezionati
        condition: template
        value_template: '{{ ''push'' in canali }}'
    then:
      - alias: 🔀 Scelta Target Push (Globale vs Mirato)
        note: >-
          🎯 Smista tra broadcast su tutti i device o ciclo sui singoli
          destinatari
        choose:
          - alias: '👥 Caso 1: Invio Globale a tutti i dispositivi'
            note: >-
              📢 Utilizza notify.notify per raggiungere tutti gli smartphone
              associati
            conditions:
              - alias: ✅ Verifica flag tutti_i_dispositivi attivo
                note: 🔍 Conferma che invia_a_tutti sia true
                condition: template
                value_template: '{{ invia_a_tutti }}'
            sequence:
              - alias: 🚀 Invia Push di Gruppo
                note: >-
                  📱 Invia la notifica con testo ripulito dal Markdown a tutti i
                  device
                action: notify.notify
                data:
                  title: '{{ title_push }}'
                  message: '{{ message_push }}'
          - alias: '🎯 Caso 2: Invio Mirato a dispositivi specifici'
            note: >-
              🔁 Cicla sui destinatari selezionati invocando il relativo
              servizio notify
            conditions:
              - alias: ✅ Verifica presenza destinatari specifici validi
                note: >-
                  🔍 Attivo solo se invia_a_tutti è false e la lista destinatari
                  non è vuota
                condition: template
                value_template: '{{ not invia_a_tutti and (destinatari | length > 0) }}'
            sequence:
              - alias: 🔁 Ciclo invio per ogni destinatario selezionato
                note: 📋 Itera sull'array destinatari_specifici
                repeat:
                  for_each: '{{ destinatari }}'
                  sequence:
                    - alias: 🚀 Invia Push a Singolo Target
                      note: >-
                        📱 Converte l'entità notify.<nome> nel servizio
                        notify.mobile_app_<nome> evitando duplicazioni se il
                        prefisso è già presente
                      action: >-
                        {% set slug = repeat.item.split('.')[1] if '.' in
                        repeat.item else repeat.item %} notify.{{ slug if
                        slug.startswith('mobile_app_') else 'mobile_app_' ~ slug
                        }}
                      data:
                        title: '{{ title_push }}'
                        message: '{{ message_push }}'
  - alias: 🖥️ Controllo e Creazione Notifica Persistente
    note: >-
      🔔 Crea una notifica nella barra laterale di HA mantenendo il Markdown
      originale
    if:
      - alias: '🔍 Verifica canale: Home Assistant'
        note: 🔎 Controlla la presenza di 'home_assistant' nei canali selezionati
        condition: template
        value_template: '{{ ''home_assistant'' in canali }}'
    then:
      - alias: 🚀 Crea Notifica Persistente su Interfaccia
        note: >-
          🆔 Usa l'ID statico se fornito, altrimenti lo omette generando un ID
          univoco
        action: persistent_notification.create
        data:
          title: '{{ title }}'
          message: '{{ message }}'
          notification_id: '{{ id_persistente if id_persistente | length > 0 else omit }}'
  - alias: ✈️ Controllo e Invio Messaggio Telegram
    note: 💬 Invia il messaggio tramite bot Telegram con formattazione HTML
    if:
      - alias: '🔍 Verifica canale: Telegram'
        note: 🔎 Controlla la presenza di 'telegram' nei canali selezionati
        condition: template
        value_template: '{{ ''telegram'' in canali }}'
    then:
      - alias: 🚀 Invia Messaggio Telegram Formattato
        note: 📝 Trasmette titolo e corpo convertiti in HTML sicuro
        action: telegram_bot.send_message
        data:
          title: '{{ title_tg }}'
          message: '{{ message_tg }}'
          parse_mode: html
`,i={en:c,it:d},m=JSON.parse('{"title":"Centralized Notifications","description":"Unified Home Assistant script for sending push, persistent UI, and Telegram notifications with channel routing and Markdown handling.","frontmatter":{"title":"Centralized Notifications","description":"Unified Home Assistant script for sending push, persistent UI, and Telegram notifications with channel routing and Markdown handling."},"headers":[],"relativePath":"showcase/scripts/centralized-notifications.md","filePath":"showcase/scripts/centralized-notifications.md"}'),p={name:"showcase/scripts/centralized-notifications.md"},u=Object.assign(p,{setup(h){return(f,e)=>{const n=a("MultiLangYaml");return s(),o("div",null,[e[0]||(e[0]=l(`<h1 id="📲-centralized-notifications" tabindex="-1">📲 Centralized Notifications <a class="header-anchor" href="#📲-centralized-notifications" aria-label="Permalink to &quot;📲 Centralized Notifications&quot;">​</a></h1><div class="note custom-block github-alert"><p class="custom-block-title">NOTE</p><p><em><strong>Last Updated:</strong> 27 November 2026</em></p></div><p>A unified notification script for Home Assistant (<code>mode: parallel</code>, <code>max: 10</code>) that routes messages to mobile push, persistent UI notifications, and Telegram, adapting Markdown formatting per channel.</p><h2 id="⚙️-parameters" tabindex="-1">⚙️ Parameters <a class="header-anchor" href="#⚙️-parameters" aria-label="Permalink to &quot;⚙️ Parameters&quot;">​</a></h2><table tabindex="0"><thead><tr><th style="text-align:left;">Field</th><th style="text-align:left;">Selector</th><th style="text-align:left;">Required</th><th style="text-align:left;">Default</th><th style="text-align:left;">Description</th></tr></thead><tbody><tr><td style="text-align:left;"><code>canali_notifica</code></td><td style="text-align:left;"><code>select</code></td><td style="text-align:left;">Yes</td><td style="text-align:left;"><code>push</code>, <code>home_assistant</code></td><td style="text-align:left;">Delivery channels (<code>push</code>, <code>home_assistant</code>, <code>telegram</code>).</td></tr><tr><td style="text-align:left;"><code>tutti_i_dispositivi</code></td><td style="text-align:left;"><code>boolean</code></td><td style="text-align:left;">No</td><td style="text-align:left;"><code>true</code></td><td style="text-align:left;">When <code>true</code>, sends push via <code>notify.notify</code>; when <code>false</code>, uses selected devices.</td></tr><tr><td style="text-align:left;"><code>destinatari_specifici</code></td><td style="text-align:left;"><code>entity</code></td><td style="text-align:left;">No</td><td style="text-align:left;"></td><td style="text-align:left;">One or more <code>notify</code> entities to target when <code>tutti_i_dispositivi</code> is <code>false</code>.</td></tr><tr><td style="text-align:left;"><code>title</code></td><td style="text-align:left;"><code>text</code></td><td style="text-align:left;">Yes</td><td style="text-align:left;"></td><td style="text-align:left;">Main title shown at the top of the notification.</td></tr><tr><td style="text-align:left;"><code>message</code></td><td style="text-align:left;"><code>text</code></td><td style="text-align:left;">Yes</td><td style="text-align:left;"></td><td style="text-align:left;">Notification body text (supports Markdown).</td></tr><tr><td style="text-align:left;"><code>notification_id</code></td><td style="text-align:left;"><code>text</code></td><td style="text-align:left;">No</td><td style="text-align:left;"></td><td style="text-align:left;">Optional persistent notification ID to overwrite earlier alerts of the same type.</td></tr></tbody></table><h2 id="🔍-how-it-works" tabindex="-1">🔍 How It Works <a class="header-anchor" href="#🔍-how-it-works" aria-label="Permalink to &quot;🔍 How It Works&quot;">​</a></h2><ol><li><strong>Parameter Normalization</strong>: a dedicated <code>variables</code> step applies safe fallback defaults and pre-computes channel-specific title/message strings.</li><li><strong>Mobile Push (<code>push</code>)</strong>: strips Markdown syntax (<code>#</code>–<code>######</code>, <code>**</code>, <code>*</code>, <code>__</code>, <code>_</code>, <code>\`</code>) before sending globally via <code>notify.notify</code> or per device via <code>notify.mobile_app_&lt;device&gt;</code> (safely avoiding duplicate <code>mobile_app_</code> prefixes).</li><li><strong>Home Assistant UI (<code>home_assistant</code>)</strong>: creates a <code>persistent_notification</code> keeping native Markdown intact, using <code>omit</code> when <code>notification_id</code> is empty.</li><li><strong>Telegram (<code>telegram</code>)</strong>: sends via <code>telegram_bot.send_message</code> with <code>parse_mode: html</code>, escaping <code>&amp;</code>, <code>&lt;</code>, <code>&gt;</code> and converting Markdown headings, bold, italic, and inline code into <code>&lt;b&gt;</code>, <code>&lt;i&gt;</code>, and <code>&lt;code&gt;</code> tags.</li></ol><h2 id="🧪-example-call" tabindex="-1">🧪 Example Call <a class="header-anchor" href="#🧪-example-call" aria-label="Permalink to &quot;🧪 Example Call&quot;">​</a></h2><div class="language-yaml vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">yaml</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#22863A;--shiki-dark:#85E89D;">action</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">script.gestione_notifiche_centralizzata</span></span>
<span class="line"><span style="--shiki-light:#22863A;--shiki-dark:#85E89D;">data</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">:</span></span>
<span class="line"><span style="--shiki-light:#22863A;--shiki-dark:#85E89D;">  canali_notifica</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">:</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    - </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">push</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    - </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">home_assistant</span></span>
<span class="line"><span style="--shiki-light:#22863A;--shiki-dark:#85E89D;">  tutti_i_dispositivi</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">true</span></span>
<span class="line"><span style="--shiki-light:#22863A;--shiki-dark:#85E89D;">  title</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&quot;⚠️ Dishwasher Alert&quot;</span></span>
<span class="line"><span style="--shiki-light:#22863A;--shiki-dark:#85E89D;">  message</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&quot;The **salt** is empty!&quot;</span></span>
<span class="line"><span style="--shiki-light:#22863A;--shiki-dark:#85E89D;">  notification_id</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">dishwasher_status</span></span></code></pre></div><h2 id="📜-full-script-yaml" tabindex="-1">📜 Full Script YAML <a class="header-anchor" href="#📜-full-script-yaml" aria-label="Permalink to &quot;📜 Full Script YAML&quot;">​</a></h2><div class="info custom-block"><p class="custom-block-title">Import in Home Assistant</p><p>Go to <strong>Settings -&gt; Automations &amp; Scenes -&gt; Scripts -&gt; Add Script -&gt; Edit in YAML</strong> and paste the configuration below. Use the language selector to switch between English and Italian.</p></div>`,11)),r(n,{title:"Centralized Notifications",en:t(i).en,it:t(i).it,"default-lang":"en"},null,8,["en","it"])])}}});export{m as __pageData,u as default};
