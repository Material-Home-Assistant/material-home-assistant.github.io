import{C as t,o as d,c as m,a2 as o,E as a,j as i,a as _,k as s}from"./chunks/framework.C-kbcMEM.js";const u=`alias: 🤖 Telegram Gemini Assistant
description: >
  AI assistant integrated with Telegram and Jarvis (Google Gemini). Handles
  quick smart-home commands via inline keyboards and persists recent chat
  history in /config/data/jarvis/<chat_id>_gemini.md alongside 4 long-term
  memory modules loaded in the System Prompt.
mode: queued
max: 5
triggers:
  - alias: 📬 Text message received
    trigger: event
    event_type: telegram_text
  - alias: ⌨️ Telegram command received (/...)
    trigger: event
    event_type: telegram_command
  - alias: 🔘 Inline keyboard button pressed
    trigger: event
    event_type: telegram_callback
conditions:
  - alias: 👥 Verify authorized user (Chat ID Whitelist)
    condition: template
    value_template: '{{ trigger.event.data.chat_id in [123456789] }}'
actions:
  - alias: 📒 Initialize event variables and file paths
    variables:
      chat_id: '{{ trigger.event.data.chat_id }}'
      user_text: '{{ trigger.event.data.text | default('''') }}'
      user_command: '{{ trigger.event.data.command | default('''') }}'
      callback_data: '{{ trigger.event.data.data | default('''') }}'
      user_name: |-
        {{ trigger.event.data.from_first or trigger.event.data.from_last
           or trigger.event.data.user_id or 'User' }}
      context_file: /config/data/jarvis/{{ chat_id }}_gemini.md
      agent_id: conversation.google_ai_conversation
  - alias: 🔀 Route request between quick commands and Jarvis AI
    choose:
      - alias: ℹ️ Main Menu (/start)
        conditions:
          - alias: 🔍 Check /start command
            condition: template
            value_template: '{{ user_command.lower() | regex_search(''/start'') }}'
        sequence:
          - alias: 🖼️ Send logo and quick-action inline keyboard to Telegram
            action: telegram_bot.send_photo
            metadata: {}
            data:
              caption: Welcome {{ user_name }}! How can I help you?
              inline_keyboard:
                - 📊 Home Report:/home_report,📷 Clean Media:/camera_reset
                - 📣 Announcement:/prepara_annuncio
                - 🧠 Memory:/stato_memoria,🧹 Reset Chat:/reset_chat
              file: /config/www/Jarvis.png
            enabled: true
      - alias: 🏠 Home Security Check (Snapshots & Presence)
        conditions:
          - alias: 🔍 Check photo, presence, or home report request
            condition: template
            value_template: |-
              {{
                user_text.lower() | regex_search('photo|snapshot|presence|report|camera')
                or user_command.lower() | regex_search('home_security_report')
                or callback_data == '/home_report'
              }}
        sequence:
          - alias: 📸 Run Home Security Report script
            action: script.rapporto_sicurezza_casa
            metadata: {}
            data:
              take_photo: true
              send_notification: false
      - alias: 🧹 Camera Media Cleanup
        conditions:
          - alias: 🔍 Check media cleanup command or callback
            condition: template
            value_template: |-
              {{
                user_command.lower() | regex_search('camera_media_clean')
                or callback_data == '/camera_reset'
              }}
        sequence:
          - alias: 🗑️ Run full camera media cleanup script
            action: script.pulizia_completa_media_telecamera
            metadata: {}
            data:
              send_message: true
      - alias: 📢 Voice Announcement Handler
        conditions:
          - alias: 🔍 Check /annuncio command or prepare callback
            condition: template
            value_template: >-
              {{ callback_data == '/prepara_annuncio' or user_command ==
              '/annuncio' }}
        sequence:
          - alias: 🔀 Distinguish between command instructions and TTS playback
            if:
              - alias: 📋 User tapped Prepare Announcement button
                condition: template
                value_template: '{{ callback_data == ''/prepara_annuncio'' }}'
            then:
              - alias: 📨 Send copy-paste instructions for /annuncio
                action: telegram_bot.send_message
                data:
                  message: >-
                    Tap the command below to copy it, paste it, and type your
                    message:


                    \`/annuncio \`
                  parse_mode: markdownv2
            else:
              - alias: 🧩 Build dynamic greeting based on people at home
                variables:
                  tutti_in_casa: '{{ is_state(''binary_sensor.everyone_home'', ''on'') }}'
                  persone_presenti: >-
                    {{ states('sensor.home_presence_system_present_people') }}
                  qualcuno_in_casa: '{{ is_state(''binary_sensor.someone_home'', ''on'') }}'
                  saluto: |
                    {% if tutti_in_casa %}
                      Hello everyone, there is an announcement for you:
                    {% else %}
                      Hi {{ persone_presenti }}, there is an announcement for you:
                    {% endif %}
              - alias: 🔊 Play announcement on smart speaker
                action: script.annuncio_vocale_personalizzato
                metadata: {}
                data:
                  speaker: media_player.living_room_speaker
                  text: '{{ saluto }} {{ trigger.event.data.args | join('' '') }}'
                  speaker_dinamico: true
                  modalita_dinamica: prima_stanza
                enabled: true
              - alias: 📨 Confirm announcement on Telegram
                action: telegram_bot.send_message
                data:
                  message: 📣 Announcement played!
      - alias: 🔄 Restart Cloudflare Add-on
        conditions:
          - alias: 🔍 Check text request to restart Cloudflare
            condition: template
            value_template: |-
              {{
                user_text.lower() | regex_search('restart') and
                user_text.lower() | regex_search('cloudflare')
              }}
        sequence:
          - alias: ⏪ Restart Cloudflared add-on
            action: hassio.app_restart
            data:
              app: 84b25f81_cloudflared
          - alias: 📨 Confirm Cloudflare restart on Telegram
            action: telegram_bot.send_message
            data:
              message: 🔄 Request received. Restarting the Cloudflare add-on...
      - alias: ▶️ Start Cloudflare Add-on
        conditions:
          - alias: 🔍 Check text request to start Cloudflare
            condition: template
            value_template: |-
              {{
                user_text.lower() | regex_search('start') and
                user_text.lower() | regex_search('cloudflare')
              }}
        sequence:
          - alias: 🚀 Start Cloudflared add-on
            action: hassio.addon_start
            data:
              addon: 84b25f81_cloudflared
          - alias: 📨 Confirm Cloudflare start on Telegram
            action: telegram_bot.send_message
            data:
              message: ▶️ Request received. Starting the Cloudflare add-on...
      - alias: 🧠 Inspect Jarvis Persistent Memory (/memoria)
        conditions:
          - alias: 🔍 Check /memoria command or Memory button
            condition: template
            value_template: |-
              {{
                user_command.lower() in ['/memoria', '/stato_memoria']
                or callback_data == '/stato_memoria'
              }}
        sequence:
          - alias: 📨 Send summary of the 4 Markdown memory modules to Telegram
            action: telegram_bot.send_message
            data:
              message: >-
                🧠 JARVIS CURRENT MEMORY


                👤 USER (Profile & Preferences):

                {{ state_attr('sensor.jarvis_memoria', 'USER') or 'No saved
                data.' }}


                🏠 HOME (House & Devices):

                {{ state_attr('sensor.jarvis_memoria', 'HOME') or 'No saved
                data.' }}


                📜 AGENTS (Operating Rules):

                {{ state_attr('sensor.jarvis_memoria', 'AGENTS') or 'No saved
                data.' }}


                📓 MEMORY (Journal & Alert Log):

                {{ state_attr('sensor.jarvis_memoria', 'MEMORY') or 'No saved
                data.' }}
      - alias: 🧹 Reset Telegram Chat History (/reset_chat)
        conditions:
          - alias: 🔍 Check /reset_chat command or Reset Chat button
            condition: template
            value_template: |-
              {{
                user_command.lower() == '/reset_chat'
                or callback_data == '/reset_chat'
              }}
        sequence:
          - alias: 🗑️ Clear chat history file on disk
            action: shell_command.write_gemini_file
            data:
              path: '{{ context_file }}'
              text: ''
          - alias: 📨 Confirm chat history reset on Telegram
            action: telegram_bot.send_message
            data:
              message: >-
                🧹 Chat history cleared! Long-term memory (USER, HOME, AGENTS,
                MEMORY) remains intact.
    default:
      - alias: 📖 Read recent user chat history from disk
        action: shell_command.read_gemini_history
        data:
          path: '{{ context_file }}'
        response_variable: old_context
      - alias: 💬 Send message and recent context to Jarvis (Gemini)
        action: conversation.process
        data:
          text: >-
            The user messaging you on Telegram is named {{ user_name }}.


            RECENT CHAT HISTORY:

            {{ (old_context.stdout | default(''))[-2500:] if (old_context.stdout
            | default('') | trim) != '' else 'No previous conversation.' }}


            NEW MESSAGE FROM {{ user_name }}:

            {{ user_text if (user_text | trim) != '' else (user_command or
            callback_data) }}
          agent_id: '{{ agent_id }}'
        response_variable: ai_reply
      - alias: ✅ Check Gemini response status
        if:
          - alias: 🚨 API error or timeout detected
            condition: template
            value_template: |-
              {{
                (ai_reply.response.response_type | default('')) == 'error'
                or 'error' in (ai_reply.response | string).lower()
              }}
        then:
          - alias: ⚠️ Notify temporary error on Telegram
            action: telegram_bot.send_message
            data:
              message: >-
                ⚠️ Oops! I hit a temporary issue with Gemini. Please try again
                shortly.
        else:
          - alias: 📨 Send Jarvis reply to Telegram
            action: telegram_bot.send_message
            data:
              message: '{{ ai_reply.response.speech.plain.speech }}'
          - alias: 🧠 Append exchange to chat history file on disk
            action: shell_command.append_gemini_history
            data:
              path: '{{ context_file }}'
              text: >
                {{ user_name }}: {{ user_text if (user_text | trim) != '' else
                (user_command or callback_data) }}

                Jarvis: {{ ai_reply.response.speech.plain.speech }}
`,g=`alias: 🤖 Telegram Gemini Assistant
description: >
  Assistente AI integrato con Telegram e Jarvis (Gemini). Gestisce comandi
  rapidi della casa e mantiene la cronologia recente della chat in
  /config/data/jarvis/<chat_id>_gemini.md, integrando i 4 moduli di memoria
  persistente caricati nel System Prompt.
mode: queued
max: 5
triggers:
  - alias: 📬 Messaggio di testo ricevuto
    trigger: event
    event_type: telegram_text
  - alias: ⌨️ Comando Telegram ricevuto (/...)
    trigger: event
    event_type: telegram_command
  - alias: 🔘 Pulsante tastiera inline premuto
    trigger: event
    event_type: telegram_callback
conditions:
  - alias: 👥 Verifica utente autorizzato (Whitelist Chat ID)
    condition: template
    value_template: '{{ trigger.event.data.chat_id in [123456789] }}'
actions:
  - alias: 📒 Inizializza variabili evento e percorsi file
    variables:
      chat_id: '{{ trigger.event.data.chat_id }}'
      user_text: '{{ trigger.event.data.text | default('''') }}'
      user_command: '{{ trigger.event.data.command | default('''') }}'
      callback_data: '{{ trigger.event.data.data | default('''') }}'
      user_name: |-
        {{ trigger.event.data.from_first or trigger.event.data.from_last
           or trigger.event.data.user_id or 'Utente' }}
      context_file: /config/data/jarvis/{{ chat_id }}_gemini.md
      agent_id: conversation.google_ai_conversation
  - alias: 🔀 Smista richiesta tra comandi rapidi e Jarvis AI
    choose:
      - alias: ℹ️ Menu Principale (/start)
        conditions:
          - alias: 🔍 Verifica comando /start
            condition: template
            value_template: '{{ user_command.lower() | regex_search(''/start'') }}'
        sequence:
          - alias: 🖼️ Invia logo e tastiera comandi rapidi su Telegram
            action: telegram_bot.send_photo
            metadata: {}
            data:
              caption: Benvenuto {{ user_name }}! Come posso aiutarti?
              inline_keyboard:
                - 📊 Report Casa:/home_report,📷 Reset Foto:/camera_reset
                - 📣 Annuncio:/prepara_annuncio
                - 🧠 Memoria:/stato_memoria,🧹 Reset Chat:/reset_chat
              file: /config/www/Jarvis.png
            enabled: true
      - alias: 🏠 Controllo Sicurezza Domestica (Foto e Presenze)
        conditions:
          - alias: 🔍 Verifica richiesta foto, presenza o report casa
            condition: template
            value_template: |-
              {{
                user_text.lower() | regex_search('foto|scatta|presenza|vedere')
                or user_command.lower() | regex_search('home_security_report')
                or callback_data == '/home_report'
              }}
        sequence:
          - alias: 📸 Esegui script foto telecamere e analisi presenze LLM
            action: script.rapporto_sicurezza_casa
            metadata: {}
            data:
              take_photo: true
              send_notification: false
      - alias: 🧹 Pulizia Media Telecamera
        conditions:
          - alias: 🔍 Verifica comando o callback pulizia media
            condition: template
            value_template: |-
              {{
                user_command.lower() | regex_search('camera_media_clean')
                or callback_data == '/camera_reset'
              }}
        sequence:
          - alias: 🗑️ Esegui script pulizia completa media telecamera
            action: script.pulizia_completa_media_telecamera
            metadata: {}
            data:
              send_message: true
      - alias: 📢 Gestione Annuncio Vocale
        conditions:
          - alias: 🔍 Verifica comando /annuncio o callback preparazione
            condition: template
            value_template: >-
              {{ callback_data == '/prepara_annuncio' or user_command ==
              '/annuncio' }}
        sequence:
          - alias: 🔀 Distingui tra istruzioni comando ed esecuzione TTS
            if:
              - alias: 📋 L'utente ha premuto il pulsante Prepara Annuncio
                condition: template
                value_template: '{{ callback_data == ''/prepara_annuncio'' }}'
            then:
              - alias: 📨 Invia istruzioni copia-incolla per /annuncio
                action: telegram_bot.send_message
                data:
                  message: >-
                    Tocca il comando qui sotto per copiarlo, incollalo e scrivi
                    il tuo messaggio:


                    \`/annuncio \`
                  parse_mode: markdownv2
            else:
              - alias: 🧩 Calcola saluto dinamico in base ai presenti in casa
                variables:
                  tutti_in_casa: '{{ is_state(''binary_sensor.tutti_in_casa'', ''on'') }}'
                  persone_presenti: >-
                    {{ states('sensor.sistema_presenza_casa_persone_presenti')
                    }}
                  qualcuno_in_casa: '{{ is_state(''binary_sensor.qualcuno_in_casa'', ''on'') }}'
                  saluto: |
                    {% if tutti_in_casa %}
                      Buonasera, c'è un annuncio per voi:
                    {% else %}
                      Ciao {{ persone_presenti }}, c'è un annuncio per te:
                    {% endif %}
              - alias: 🔊 Riproduci annuncio sullo speaker
                action: script.annuncio_vocale_personalizzato
                metadata: {}
                data:
                  speaker: media_player.speaker_soggiorno
                  text: '{{ saluto }} {{ trigger.event.data.args | join('' '') }}'
                  speaker_dinamico: true
                  modalita_dinamica: prima_stanza
                enabled: true
              - alias: 📨 Conferma invio annuncio su Telegram
                action: telegram_bot.send_message
                data:
                  message: 📣 Annuncio riprodotto!
      - alias: 🔄 Riavvio Add-on Cloudflare
        conditions:
          - alias: 🔍 Verifica richiesta testuale riavvio Cloudflare
            condition: template
            value_template: |-
              {{
                user_text.lower() | regex_search('riavvia') and
                user_text.lower() | regex_search('cloudflare')
              }}
        sequence:
          - alias: ⏪ Riavvia container Cloudflared
            action: hassio.app_restart
            data:
              app: 84b25f81_cloudflared
          - alias: 📨 Conferma riavvio Cloudflare su Telegram
            action: telegram_bot.send_message
            data:
              message: 🔄 Richiesta ricevuta. Sto riavviando l'add-on di Cloudflare...
      - alias: ▶️ Avvio Add-on Cloudflare
        conditions:
          - alias: 🔍 Verifica richiesta testuale avvio Cloudflare
            condition: template
            value_template: |-
              {{
                user_text.lower() | regex_search('avvia') and
                user_text.lower() | regex_search('cloudflare')
              }}
        sequence:
          - alias: 🚀 Avvia container Cloudflared
            action: hassio.addon_start
            data:
              addon: 84b25f81_cloudflared
          - alias: 📨 Conferma avvio Cloudflare su Telegram
            action: telegram_bot.send_message
            data:
              message: ▶️ Richiesta ricevuta. Sto avviando l'add-on di Cloudflare...
      - alias: 🧠 Consulta Memoria Persistente Jarvis (/memoria)
        conditions:
          - alias: 🔍 Verifica comando /memoria o pulsante Memoria
            condition: template
            value_template: |-
              {{
                user_command.lower() in ['/memoria', '/stato_memoria']
                or callback_data == '/stato_memoria'
              }}
        sequence:
          - alias: 📨 Invia riepilogo dei 4 moduli Markdown su Telegram
            action: telegram_bot.send_message
            data:
              message: >-
                🧠 MEMORIA ATTUALE DI JARVIS


                👤 USER (Profilo e Preferenze):

                {{ state_attr('sensor.jarvis_memoria', 'USER') or 'Nessun dato
                salvato.' }}


                🏠 HOME (Casa e Dispositivi):

                {{ state_attr('sensor.jarvis_memoria', 'HOME') or 'Nessun dato
                salvato.' }}


                📜 AGENTS (Regole Operative):

                {{ state_attr('sensor.jarvis_memoria', 'AGENTS') or 'Nessun dato
                salvato.' }}


                📓 MEMORY (Diario e Log Avvisi):

                {{ state_attr('sensor.jarvis_memoria', 'MEMORY') or 'Nessun dato
                salvato.' }}
      - alias: 🧹 Resetta Cronologia Chat Telegram (/reset_chat)
        conditions:
          - alias: 🔍 Verifica comando /reset_chat o pulsante Reset Chat
            condition: template
            value_template: |-
              {{
                user_command.lower() == '/reset_chat'
                or callback_data == '/reset_chat'
              }}
        sequence:
          - alias: 🗑️ Svuota file cronologia chat su disco
            action: shell_command.write_gemini_file
            data:
              path: '{{ context_file }}'
              text: ''
          - alias: 📨 Conferma reset cronologia chat su Telegram
            action: telegram_bot.send_message
            data:
              message: >-
                🧹 Cronologia della chat azzerata! La memoria a lungo termine
                (USER, HOME, AGENTS, MEMORY) resta intatta.
    default:
      - alias: 📖 Leggi cronologia recente chat utente dal disco
        action: shell_command.read_gemini_history
        data:
          path: '{{ context_file }}'
        response_variable: old_context
      - alias: 💬 Invia messaggio e contesto recente a Jarvis (Gemini)
        action: conversation.process
        data:
          text: >-
            L'utente che ti scrive su Telegram si chiama {{ user_name }}.


            CRONOLOGIA RECENTE CHAT:

            {{ (old_context.stdout | default(''))[-2500:] if (old_context.stdout
            | default('') | trim) != '' else 'Nessuna conversazione precedente.'
            }}


            NUOVO MESSAGGIO DA {{ user_name }}:

            {{ user_text if (user_text | trim) != '' else (user_command or
            callback_data) }}
          agent_id: '{{ agent_id }}'
        response_variable: ai_reply
      - alias: ✅ Controlla esito risposta di Gemini
        if:
          - alias: 🚨 Rilevato errore API o timeout nella risposta
            condition: template
            value_template: |-
              {{
                (ai_reply.response.response_type | default('')) == 'error'
                or 'error' in (ai_reply.response | string).lower()
              }}
        then:
          - alias: ⚠️ Notifica errore temporaneo su Telegram
            action: telegram_bot.send_message
            data:
              message: >-
                ⚠️ Oops! Ho avuto un problema temporaneo con Gemini. Riprova tra
                poco.
        else:
          - alias: 📨 Invia risposta elaborata da Jarvis su Telegram
            action: telegram_bot.send_message
            data:
              message: '{{ ai_reply.response.speech.plain.speech }}'
          - alias: 🧠 Accoda scambio al file cronologia chat su disco
            action: shell_command.append_gemini_history
            data:
              path: '{{ context_file }}'
              text: >
                {{ user_name }}: {{ user_text if (user_text | trim) != '' else
                (user_command or callback_data) }}

                Jarvis: {{ ai_reply.response.speech.plain.speech }}
`,r={en:u,it:g},y=JSON.parse('{"title":"Telegram Gemini Assistant","description":"Home Assistant automation connecting Telegram Bot with Google Gemini Conversation, quick smart-home inline keyboards, persistent memory modules, and rolling disk-based chat history.","frontmatter":{"title":"Telegram Gemini Assistant","description":"Home Assistant automation connecting Telegram Bot with Google Gemini Conversation, quick smart-home inline keyboards, persistent memory modules, and rolling disk-based chat history."},"headers":[],"relativePath":"showcase/automations/telegram-gemini-assistant.md","filePath":"showcase/automations/telegram-gemini-assistant.md"}'),p={name:"showcase/automations/telegram-gemini-assistant.md"},b=Object.assign(p,{setup(h){return(v,e)=>{const n=t("LinkCard"),l=t("RelatedGuides"),c=t("MultiLangYaml");return d(),m("div",null,[e[0]||(e[0]=o('<h1 id="🤖-telegram-gemini-assistant" tabindex="-1">🤖 Telegram Gemini Assistant <a class="header-anchor" href="#🤖-telegram-gemini-assistant" aria-label="Permalink to &quot;🤖 Telegram Gemini Assistant&quot;">​</a></h1><div class="note custom-block github-alert"><p class="custom-block-title">NOTE</p><p><em><strong>Last Updated:</strong> 27 November 2026</em></p></div><p>Turns Telegram into an interactive AI smart-home assistant powered by <strong>Google Gemini</strong> (<code>mode: queued</code>, <code>max: 5</code>). It combines instant inline-keyboard shortcuts (security reports, TTS voice announcements, media cleanup, add-on restarts, memory inspection) with free-form AI conversations backed by rolling per-user chat history on disk (<code>/config/data/jarvis/&lt;chat_id&gt;_gemini.md</code>) and 4 long-term memory modules (<code>USER</code>, <code>HOME</code>, <code>AGENTS</code>, <code>MEMORY</code>).</p><h2 id="🧩-requirements-integrations" tabindex="-1">🧩 Requirements &amp; Integrations <a class="header-anchor" href="#🧩-requirements-integrations" aria-label="Permalink to &quot;🧩 Requirements &amp; Integrations&quot;">​</a></h2><ol><li><strong>Telegram Bot Integration</strong>: configured in Home Assistant with polling or webhooks so <code>telegram_text</code>, <code>telegram_command</code>, and <code>telegram_callback</code> events are emitted.</li><li><strong>Google Generative AI Conversation</strong>: configured with a Gemini conversation agent (<code>conversation.google_ai_conversation</code>).</li><li><strong>Shell Commands (<code>configuration.yaml</code>)</strong>: requires 3 <code>shell_command</code> definitions (<code>read_gemini_history</code>, <code>append_gemini_history</code>, <code>write_gemini_file</code>) to read, append, and reset the chat history Markdown file under <code>/config/data/jarvis/</code>.</li><li><strong>Persistent Memory Sensor (Optional)</strong>: <code>sensor.jarvis_memoria</code> exposing attributes <code>USER</code>, <code>HOME</code>, <code>AGENTS</code>, and <code>MEMORY</code> for the <code>/memoria</code> command.</li><li><strong>Menu Banner Image (Optional)</strong>: place <code>/config/www/Jarvis.png</code> for the <code>/start</code> welcome card.</li><li><strong>Cloudflared Add-on (Optional)</strong>: only needed if you want to start/restart Cloudflared via Telegram messages.</li></ol>',5)),a(n,{url:"https://www.home-assistant.io/integrations/telegram_bot/",title:"✈️ Telegram Bot Integration",description:"Official Home Assistant integration for Telegram commands, inline keyboards, and messages."}),a(n,{url:"https://www.home-assistant.io/integrations/google_generative_ai_conversation/",title:"✨ Google Generative AI Conversation",description:"Official Home Assistant Gemini conversation agent integration."}),a(n,{url:"https://www.home-assistant.io/integrations/shell_command/",title:"💻 Shell Command Integration",description:"Official Home Assistant integration used to read, append, and clear chat history files."}),e[1]||(e[1]=i("h2",{id:"🔗-connected-scripts-automations",tabindex:"-1"},[_("🔗 Connected Scripts & Automations "),i("a",{class:"header-anchor",href:"#🔗-connected-scripts-automations","aria-label":'Permalink to "🔗 Connected Scripts & Automations"'},"​")],-1)),a(l,{items:[{icon:"🔎",tag:"Connected Script",title:"Home Security Report",description:"Triggered by the Report Casa button or photo/presence keywords in Telegram.",link:"/showcase/scripts/home-security-report"},{icon:"📣",tag:"Connected Script",title:"Custom Voice Announcement",description:"Plays /annuncio messages on smart speakers with dynamic presence routing.",link:"/showcase/scripts/custom-voice-announcement"},{icon:"🏠",tag:"Connected Automation",title:"Home Presence (MQTT)",description:"Provides the presence sensors used to personalize TTS announcement greetings.",link:"/showcase/automations/home-presence-mqtt"}]}),e[2]||(e[2]=o('<h2 id="⌨️-supported-commands-shortcuts" tabindex="-1">⌨️ Supported Commands &amp; Shortcuts <a class="header-anchor" href="#⌨️-supported-commands-shortcuts" aria-label="Permalink to &quot;⌨️ Supported Commands &amp; Shortcuts&quot;">​</a></h2><table tabindex="0"><thead><tr><th style="text-align:left;">Command / Button</th><th style="text-align:left;">Trigger</th><th style="text-align:left;">Behavior</th></tr></thead><tbody><tr><td style="text-align:left;"><code>/start</code></td><td style="text-align:left;">Command</td><td style="text-align:left;">Sends the welcome banner (<code>/config/www/Jarvis.png</code>) with the 5-button inline keyboard.</td></tr><tr><td style="text-align:left;"><code>📊 Report Casa</code> / <code>/home_security_report</code></td><td style="text-align:left;">Button, command, or keywords</td><td style="text-align:left;">Runs <strong><a href="/docs/showcase/scripts/home-security-report">Home Security Report</a></strong> with <code>take_photo: true</code>.</td></tr><tr><td style="text-align:left;"><code>📷 Reset Foto</code> / <code>/camera_media_clean</code></td><td style="text-align:left;">Button or command</td><td style="text-align:left;">Runs <code>script.pulizia_completa_media_telecamera</code> to clean saved camera media.</td></tr><tr><td style="text-align:left;"><code>📣 Annuncio</code> / <code>/annuncio &lt;text&gt;</code></td><td style="text-align:left;">Button or command</td><td style="text-align:left;">Plays a TTS announcement via <strong><a href="/docs/showcase/scripts/custom-voice-announcement">Custom Voice Announcement</a></strong> with a dynamic greeting based on who is home.</td></tr><tr><td style="text-align:left;"><code>🧠 Memoria</code> / <code>/memoria</code></td><td style="text-align:left;">Button or command</td><td style="text-align:left;">Displays the 4 long-term memory modules (<code>USER</code>, <code>HOME</code>, <code>AGENTS</code>, <code>MEMORY</code>) from <code>sensor.jarvis_memoria</code>.</td></tr><tr><td style="text-align:left;"><code>🧹 Reset Chat</code> / <code>/reset_chat</code></td><td style="text-align:left;">Button or command</td><td style="text-align:left;">Clears the rolling chat history file without touching long-term memory.</td></tr><tr><td style="text-align:left;"><em>Free-form message</em></td><td style="text-align:left;">Default branch</td><td style="text-align:left;">Reads the last <code>2500</code> characters of chat history, calls <code>conversation.process</code> (Gemini), replies on Telegram, and appends the exchange to disk.</td></tr></tbody></table><div class="warning custom-block"><p class="custom-block-title">Customization Required Before Saving</p><p>Your personal Telegram Chat ID and name have been replaced with generic placeholders. Before saving in Home Assistant:</p><ul><li>Replace <code>[123456789]</code> in the whitelist condition with your actual authorized Telegram <code>chat_id</code>(s).</li><li>Update <code>media_player.living_room_speaker</code> / <code>media_player.speaker_soggiorno</code> to your fallback speaker entity.</li><li>Ensure <code>shell_command.read_gemini_history</code>, <code>shell_command.append_gemini_history</code>, and <code>shell_command.write_gemini_file</code> are defined in <code>configuration.yaml</code>.</li><li>Verify that <code>script.rapporto_sicurezza_casa</code>, <code>script.annuncio_vocale_personalizzato</code>, and <code>script.pulizia_completa_media_telecamera</code> match your script entity IDs.</li></ul></div><h2 id="📜-full-automation-yaml" tabindex="-1">📜 Full Automation YAML <a class="header-anchor" href="#📜-full-automation-yaml" aria-label="Permalink to &quot;📜 Full Automation YAML&quot;">​</a></h2><div class="info custom-block"><p class="custom-block-title">Import in Home Assistant</p><p>Go to <strong>Settings -&gt; Automations &amp; Scenes -&gt; Create Automation -&gt; Edit in YAML</strong> and paste the configuration below. Use the language selector to switch between English and Italian.</p></div>',5)),a(c,{title:"Telegram Gemini Assistant",en:s(r).en,it:s(r).it,"default-lang":"en"},null,8,["en","it"])])}}});export{y as __pageData,b as default};
