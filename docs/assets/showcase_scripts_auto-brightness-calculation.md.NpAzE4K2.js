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
`,n={en:c,it:d},p=JSON.parse('{"title":"Auto Brightness Calculation","description":"Home Assistant script that calculates the ideal light brightness percentage from an illuminance sensor and a target Lux value.","frontmatter":{"title":"Auto Brightness Calculation","description":"Home Assistant script that calculates the ideal light brightness percentage from an illuminance sensor and a target Lux value."},"headers":[],"relativePath":"showcase/scripts/auto-brightness-calculation.md","filePath":"showcase/scripts/auto-brightness-calculation.md"}'),u={name:"showcase/scripts/auto-brightness-calculation.md"},b=Object.assign(u,{setup(h){return(g,e)=>{const a=i("MultiLangYaml");return s(),l("div",null,[e[0]||(e[0]=r(`<h1 id="🔅-auto-brightness-calculation" tabindex="-1">🔅 Auto Brightness Calculation <a class="header-anchor" href="#🔅-auto-brightness-calculation" aria-label="Permalink to &quot;🔅 Auto Brightness Calculation&quot;">​</a></h1><div class="note custom-block github-alert"><p class="custom-block-title">NOTE</p><p><em><strong>Last Updated:</strong> 27 November 2026</em></p></div><p>Calculates the recommended light brightness percentage (<code>brightness_pct</code>) to reach a target illuminance level (in Lux) based on the live reading from a room&#39;s <code>illuminance</code> sensor, returning the result via <code>response_variable</code> for use in automations or other scripts.</p><h2 id="⚙️-parameters" tabindex="-1">⚙️ Parameters <a class="header-anchor" href="#⚙️-parameters" aria-label="Permalink to &quot;⚙️ Parameters&quot;">​</a></h2><table tabindex="0"><thead><tr><th style="text-align:left;">Field</th><th style="text-align:left;">Selector</th><th style="text-align:left;">Required</th><th style="text-align:left;">Default</th><th style="text-align:left;">Description</th></tr></thead><tbody><tr><td style="text-align:left;"><code>brightness_sensor</code></td><td style="text-align:left;"><code>entity</code></td><td style="text-align:left;">Yes</td><td style="text-align:left;"></td><td style="text-align:left;"><code>sensor</code> entity with <code>device_class: illuminance</code> providing current Lux.</td></tr><tr><td style="text-align:left;"><code>target_brightness</code></td><td style="text-align:left;"><code>number</code></td><td style="text-align:left;">Yes</td><td style="text-align:left;"></td><td style="text-align:left;">Desired illuminance level in Lux (<code>1</code> to <code>2000 lx</code>).</td></tr></tbody></table><h2 id="🔍-how-it-works" tabindex="-1">🔍 How It Works <a class="header-anchor" href="#🔍-how-it-works" aria-label="Permalink to &quot;🔍 How It Works&quot;">​</a></h2><ol><li><strong>Reads Current Illuminance</strong>: converts the state of <code>brightness_sensor</code> and <code>target_brightness</code> to floats (<code>float(0)</code> fallback).</li><li><strong>Computes Raw Percentage</strong>: calculates <code>((target - current) / target) * 100</code> rounded to the nearest integer (returns <code>0</code> if target is <code>&lt;= 0</code>).</li><li><strong>Clamps Final Brightness</strong>: bounds the output between <code>40%</code> and <code>100%</code> (<code>[40, [100, pct_raw] | min] | max</code>), ensuring lights never turn on too dim. You can adjust <code>40</code> in <code>brightness_final</code> if you prefer a different minimum threshold.</li><li><strong>Returns Payload</strong>: finishes with <code>response_variable: result</code>, returning <code>brightness</code> (final percentage) and <code>current_lux</code> (current sensor reading).</li></ol><h2 id="🧪-example-call" tabindex="-1">🧪 Example Call <a class="header-anchor" href="#🧪-example-call" aria-label="Permalink to &quot;🧪 Example Call&quot;">​</a></h2><div class="language-yaml vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">yaml</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#22863A;--shiki-dark:#85E89D;">action</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">script.calcolo_automatico_luminosita</span></span>
<span class="line"><span style="--shiki-light:#22863A;--shiki-dark:#85E89D;">data</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">:</span></span>
<span class="line"><span style="--shiki-light:#22863A;--shiki-dark:#85E89D;">  brightness_sensor</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">sensor.living_room_illuminance</span></span>
<span class="line"><span style="--shiki-light:#22863A;--shiki-dark:#85E89D;">  target_brightness</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">300</span></span>
<span class="line"><span style="--shiki-light:#22863A;--shiki-dark:#85E89D;">response_variable</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">lux_result</span></span></code></pre></div><p>You can then pass <code>{{ lux_result.brightness }}</code> directly to <code>light.turn_on</code> (or to the <a href="/docs/showcase/scripts/area-lights-with-exclusions">Area Lights with Exclusions</a> script).</p><h2 id="📜-full-script-yaml" tabindex="-1">📜 Full Script YAML <a class="header-anchor" href="#📜-full-script-yaml" aria-label="Permalink to &quot;📜 Full Script YAML&quot;">​</a></h2><div class="info custom-block"><p class="custom-block-title">Import in Home Assistant</p><p>Go to <strong>Settings -&gt; Automations &amp; Scenes -&gt; Scripts -&gt; Add Script -&gt; Edit in YAML</strong> and paste the configuration below. Use the language selector to switch between English and Italian.</p></div>`,12)),o(a,{title:"Auto Brightness Calculation",en:t(n).en,it:t(n).it,"default-lang":"en"},null,8,["en","it"])])}}});export{p as __pageData,b as default};
