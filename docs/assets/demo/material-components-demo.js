function t(t,e,i,s){var r,o=arguments.length,a=o<3?e:null===s?s=Object.getOwnPropertyDescriptor(e,i):s;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)a=Reflect.decorate(t,e,i,s);else for(var n=t.length-1;n>=0;n--)(r=t[n])&&(a=(o<3?r(a):o>3?r(e,i,a):r(e,i))||a);return o>3&&a&&Object.defineProperty(e,i,a),a}"function"==typeof SuppressedError&&SuppressedError;
/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const e=globalThis,i=e.ShadowRoot&&(void 0===e.ShadyCSS||e.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,s=Symbol(),r=new WeakMap;let o=class{constructor(t,e,i){if(this._$cssResult$=!0,i!==s)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o;const e=this.t;if(i&&void 0===t){const i=void 0!==e&&1===e.length;i&&(t=r.get(e)),void 0===t&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),i&&r.set(e,t))}return t}toString(){return this.cssText}};const a=(t,...e)=>{const i=1===t.length?t[0]:e.reduce((e,i,s)=>e+(t=>{if(!0===t._$cssResult$)return t.cssText;if("number"==typeof t)return t;throw Error("Value passed to 'css' function must be a 'css' function result: "+t+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+t[s+1],t[0]);return new o(i,t,s)},n=i?t=>t:t=>t instanceof CSSStyleSheet?(t=>{let e="";for(const i of t.cssRules)e+=i.cssText;return(t=>new o("string"==typeof t?t:t+"",void 0,s))(e)})(t):t,{is:l,defineProperty:c,getOwnPropertyDescriptor:h,getOwnPropertyNames:d,getOwnPropertySymbols:p,getPrototypeOf:u}=Object,g=globalThis,b=g.trustedTypes,m=b?b.emptyScript:"",f=g.reactiveElementPolyfillSupport,_=(t,e)=>t,v={toAttribute(t,e){switch(e){case Boolean:t=t?m:null;break;case Object:case Array:t=null==t?t:JSON.stringify(t)}return t},fromAttribute(t,e){let i=t;switch(e){case Boolean:i=null!==t;break;case Number:i=null===t?null:Number(t);break;case Object:case Array:try{i=JSON.parse(t)}catch(t){i=null}}return i}},$=(t,e)=>!l(t,e),y={attribute:!0,type:String,converter:v,reflect:!1,useDefault:!1,hasChanged:$};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */Symbol.metadata??=Symbol("metadata"),g.litPropertyMetadata??=new WeakMap;let w=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=y){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){const i=Symbol(),s=this.getPropertyDescriptor(t,i,e);void 0!==s&&c(this.prototype,t,s)}}static getPropertyDescriptor(t,e,i){const{get:s,set:r}=h(this.prototype,t)??{get(){return this[e]},set(t){this[e]=t}};return{get:s,set(e){const o=s?.call(this);r?.call(this,e),this.requestUpdate(t,o,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??y}static _$Ei(){if(this.hasOwnProperty(_("elementProperties")))return;const t=u(this);t.finalize(),void 0!==t.l&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(_("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(_("properties"))){const t=this.properties,e=[...d(t),...p(t)];for(const i of e)this.createProperty(i,t[i])}const t=this[Symbol.metadata];if(null!==t){const e=litPropertyMetadata.get(t);if(void 0!==e)for(const[t,i]of e)this.elementProperties.set(t,i)}this._$Eh=new Map;for(const[t,e]of this.elementProperties){const i=this._$Eu(t,e);void 0!==i&&this._$Eh.set(i,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){const e=[];if(Array.isArray(t)){const i=new Set(t.flat(1/0).reverse());for(const t of i)e.unshift(n(t))}else void 0!==t&&e.push(n(t));return e}static _$Eu(t,e){const i=e.attribute;return!1===i?void 0:"string"==typeof i?i:"string"==typeof t?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),void 0!==this.renderRoot&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){const t=new Map,e=this.constructor.elementProperties;for(const i of e.keys())this.hasOwnProperty(i)&&(t.set(i,this[i]),delete this[i]);t.size>0&&(this._$Ep=t)}createRenderRoot(){const t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return((t,s)=>{if(i)t.adoptedStyleSheets=s.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(const i of s){const s=document.createElement("style"),r=e.litNonce;void 0!==r&&s.setAttribute("nonce",r),s.textContent=i.cssText,t.appendChild(s)}})(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,i){this._$AK(t,i)}_$ET(t,e){const i=this.constructor.elementProperties.get(t),s=this.constructor._$Eu(t,i);if(void 0!==s&&!0===i.reflect){const r=(void 0!==i.converter?.toAttribute?i.converter:v).toAttribute(e,i.type);this._$Em=t,null==r?this.removeAttribute(s):this.setAttribute(s,r),this._$Em=null}}_$AK(t,e){const i=this.constructor,s=i._$Eh.get(t);if(void 0!==s&&this._$Em!==s){const t=i.getPropertyOptions(s),r="function"==typeof t.converter?{fromAttribute:t.converter}:void 0!==t.converter?.fromAttribute?t.converter:v;this._$Em=s;const o=r.fromAttribute(e,t.type);this[s]=o??this._$Ej?.get(s)??o,this._$Em=null}}requestUpdate(t,e,i,s=!1,r){if(void 0!==t){const o=this.constructor;if(!1===s&&(r=this[t]),i??=o.getPropertyOptions(t),!((i.hasChanged??$)(r,e)||i.useDefault&&i.reflect&&r===this._$Ej?.get(t)&&!this.hasAttribute(o._$Eu(t,i))))return;this.C(t,e,i)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(t,e,{useDefault:i,reflect:s,wrapped:r},o){i&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,o??e??this[t]),!0!==r||void 0!==o)||(this._$AL.has(t)||(this.hasUpdated||i||(e=void 0),this._$AL.set(t,e)),!0===s&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}const t=this.scheduleUpdate();return null!=t&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[t,e]of this._$Ep)this[t]=e;this._$Ep=void 0}const t=this.constructor.elementProperties;if(t.size>0)for(const[e,i]of t){const{wrapped:t}=i,s=this[e];!0!==t||this._$AL.has(e)||void 0===s||this.C(e,void 0,i,s)}}let t=!1;const e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(e){throw t=!1,this._$EM(),e}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(t){}firstUpdated(t){}};w.elementStyles=[],w.shadowRootOptions={mode:"open"},w[_("elementProperties")]=new Map,w[_("finalized")]=new Map,f?.({ReactiveElement:w}),(g.reactiveElementVersions??=[]).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const A=globalThis,x=t=>t,k=A.trustedTypes,E=k?k.createPolicy("lit-html",{createHTML:t=>t}):void 0,S="$lit$",C=`lit$${Math.random().toFixed(9).slice(2)}$`,P="?"+C,M=`<${P}>`,O=document,D=()=>O.createComment(""),T=t=>null===t||"object"!=typeof t&&"function"!=typeof t,z=Array.isArray,L="[ \t\n\f\r]",R=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,U=/-->/g,X=/>/g,H=RegExp(`>|${L}(?:([^\\s"'>=/]+)(${L}*=${L}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,"g"),I=/'/g,N=/"/g,j=/^(?:script|style|textarea|title)$/i,B=(t=>(e,...i)=>({_$litType$:t,strings:e,values:i}))(1),F=Symbol.for("lit-noChange"),W=Symbol.for("lit-nothing"),G=new WeakMap,V=O.createTreeWalker(O,129);function q(t,e){if(!z(t)||!t.hasOwnProperty("raw"))throw Error("invalid template strings array");return void 0!==E?E.createHTML(e):e}const Y=(t,e)=>{const i=t.length-1,s=[];let r,o=2===e?"<svg>":3===e?"<math>":"",a=R;for(let e=0;e<i;e++){const i=t[e];let n,l,c=-1,h=0;for(;h<i.length&&(a.lastIndex=h,l=a.exec(i),null!==l);)h=a.lastIndex,a===R?"!--"===l[1]?a=U:void 0!==l[1]?a=X:void 0!==l[2]?(j.test(l[2])&&(r=RegExp("</"+l[2],"g")),a=H):void 0!==l[3]&&(a=H):a===H?">"===l[0]?(a=r??R,c=-1):void 0===l[1]?c=-2:(c=a.lastIndex-l[2].length,n=l[1],a=void 0===l[3]?H:'"'===l[3]?N:I):a===N||a===I?a=H:a===U||a===X?a=R:(a=H,r=void 0);const d=a===H&&t[e+1].startsWith("/>")?" ":"";o+=a===R?i+M:c>=0?(s.push(n),i.slice(0,c)+S+i.slice(c)+C+d):i+C+(-2===c?e:d)}return[q(t,o+(t[i]||"<?>")+(2===e?"</svg>":3===e?"</math>":"")),s]};class K{constructor({strings:t,_$litType$:e},i){let s;this.parts=[];let r=0,o=0;const a=t.length-1,n=this.parts,[l,c]=Y(t,e);if(this.el=K.createElement(l,i),V.currentNode=this.el.content,2===e||3===e){const t=this.el.content.firstChild;t.replaceWith(...t.childNodes)}for(;null!==(s=V.nextNode())&&n.length<a;){if(1===s.nodeType){if(s.hasAttributes())for(const t of s.getAttributeNames())if(t.endsWith(S)){const e=c[o++],i=s.getAttribute(t).split(C),a=/([.?@])?(.*)/.exec(e);n.push({type:1,index:r,name:a[2],strings:i,ctor:"."===a[1]?et:"?"===a[1]?it:"@"===a[1]?st:tt}),s.removeAttribute(t)}else t.startsWith(C)&&(n.push({type:6,index:r}),s.removeAttribute(t));if(j.test(s.tagName)){const t=s.textContent.split(C),e=t.length-1;if(e>0){s.textContent=k?k.emptyScript:"";for(let i=0;i<e;i++)s.append(t[i],D()),V.nextNode(),n.push({type:2,index:++r});s.append(t[e],D())}}}else if(8===s.nodeType)if(s.data===P)n.push({type:2,index:r});else{let t=-1;for(;-1!==(t=s.data.indexOf(C,t+1));)n.push({type:7,index:r}),t+=C.length-1}r++}}static createElement(t,e){const i=O.createElement("template");return i.innerHTML=t,i}}function J(t,e,i=t,s){if(e===F)return e;let r=void 0!==s?i._$Co?.[s]:i._$Cl;const o=T(e)?void 0:e._$litDirective$;return r?.constructor!==o&&(r?._$AO?.(!1),void 0===o?r=void 0:(r=new o(t),r._$AT(t,i,s)),void 0!==s?(i._$Co??=[])[s]=r:i._$Cl=r),void 0!==r&&(e=J(t,r._$AS(t,e.values),r,s)),e}class Z{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){const{el:{content:e},parts:i}=this._$AD,s=(t?.creationScope??O).importNode(e,!0);V.currentNode=s;let r=V.nextNode(),o=0,a=0,n=i[0];for(;void 0!==n;){if(o===n.index){let e;2===n.type?e=new Q(r,r.nextSibling,this,t):1===n.type?e=new n.ctor(r,n.name,n.strings,this,t):6===n.type&&(e=new rt(r,this,t)),this._$AV.push(e),n=i[++a]}o!==n?.index&&(r=V.nextNode(),o++)}return V.currentNode=O,s}p(t){let e=0;for(const i of this._$AV)void 0!==i&&(void 0!==i.strings?(i._$AI(t,i,e),e+=i.strings.length-2):i._$AI(t[e])),e++}}class Q{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,i,s){this.type=2,this._$AH=W,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=i,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode;const e=this._$AM;return void 0!==e&&11===t?.nodeType&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=J(this,t,e),T(t)?t===W||null==t||""===t?(this._$AH!==W&&this._$AR(),this._$AH=W):t!==this._$AH&&t!==F&&this._(t):void 0!==t._$litType$?this.$(t):void 0!==t.nodeType?this.T(t):(t=>z(t)||"function"==typeof t?.[Symbol.iterator])(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==W&&T(this._$AH)?this._$AA.nextSibling.data=t:this.T(O.createTextNode(t)),this._$AH=t}$(t){const{values:e,_$litType$:i}=t,s="number"==typeof i?this._$AC(t):(void 0===i.el&&(i.el=K.createElement(q(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===s)this._$AH.p(e);else{const t=new Z(s,this),i=t.u(this.options);t.p(e),this.T(i),this._$AH=t}}_$AC(t){let e=G.get(t.strings);return void 0===e&&G.set(t.strings,e=new K(t)),e}k(t){z(this._$AH)||(this._$AH=[],this._$AR());const e=this._$AH;let i,s=0;for(const r of t)s===e.length?e.push(i=new Q(this.O(D()),this.O(D()),this,this.options)):i=e[s],i._$AI(r),s++;s<e.length&&(this._$AR(i&&i._$AB.nextSibling,s),e.length=s)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){const e=x(t).nextSibling;x(t).remove(),t=e}}setConnected(t){void 0===this._$AM&&(this._$Cv=t,this._$AP?.(t))}}class tt{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,i,s,r){this.type=1,this._$AH=W,this._$AN=void 0,this.element=t,this.name=e,this._$AM=s,this.options=r,i.length>2||""!==i[0]||""!==i[1]?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=W}_$AI(t,e=this,i,s){const r=this.strings;let o=!1;if(void 0===r)t=J(this,t,e,0),o=!T(t)||t!==this._$AH&&t!==F,o&&(this._$AH=t);else{const s=t;let a,n;for(t=r[0],a=0;a<r.length-1;a++)n=J(this,s[i+a],e,a),n===F&&(n=this._$AH[a]),o||=!T(n)||n!==this._$AH[a],n===W?t=W:t!==W&&(t+=(n??"")+r[a+1]),this._$AH[a]=n}o&&!s&&this.j(t)}j(t){t===W?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}}class et extends tt{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===W?void 0:t}}class it extends tt{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==W)}}class st extends tt{constructor(t,e,i,s,r){super(t,e,i,s,r),this.type=5}_$AI(t,e=this){if((t=J(this,t,e,0)??W)===F)return;const i=this._$AH,s=t===W&&i!==W||t.capture!==i.capture||t.once!==i.once||t.passive!==i.passive,r=t!==W&&(i===W||s);s&&this.element.removeEventListener(this.name,this,i),r&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){"function"==typeof this._$AH?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}}class rt{constructor(t,e,i){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(t){J(this,t)}}const ot=A.litHtmlPolyfillSupport;ot?.(K,Q),(A.litHtmlVersions??=[]).push("3.3.3");const at=globalThis;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */class nt extends w{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){const t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){const e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=((t,e,i)=>{const s=i?.renderBefore??e;let r=s._$litPart$;if(void 0===r){const t=i?.renderBefore??null;s._$litPart$=r=new Q(e.insertBefore(D(),t),t,void 0,i??{})}return r._$AI(t),r})(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return F}}nt._$litElement$=!0,nt.finalized=!0,at.litElementHydrateSupport?.({LitElement:nt});const lt=at.litElementPolyfillSupport;lt?.({LitElement:nt}),(at.litElementVersions??=[]).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ct={attribute:!0,type:String,converter:v,reflect:!1,hasChanged:$},ht=(t=ct,e,i)=>{const{kind:s,metadata:r}=i;let o=globalThis.litPropertyMetadata.get(r);if(void 0===o&&globalThis.litPropertyMetadata.set(r,o=new Map),"setter"===s&&((t=Object.create(t)).wrapped=!0),o.set(i.name,t),"accessor"===s){const{name:s}=i;return{set(i){const r=e.get.call(this);e.set.call(this,i),this.requestUpdate(s,r,t,!0,i)},init(e){return void 0!==e&&this.C(s,void 0,t,e),e}}}if("setter"===s){const{name:s}=i;return function(i){const r=this[s];e.call(this,i),this.requestUpdate(s,r,t,!0,i)}}throw Error("Unsupported decorator location: "+s)};function dt(t){return(e,i)=>"object"==typeof i?ht(t,e,i):((t,e,i)=>{const s=e.hasOwnProperty(i);return e.constructor.createProperty(i,t),s?Object.getOwnPropertyDescriptor(e,i):void 0})(t,e,i)}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function pt(t,e){return(e,i,s)=>((t,e,i)=>(i.configurable=!0,i.enumerable=!0,Reflect.decorate&&"object"!=typeof e&&Object.defineProperty(t,e,i),i))(e,i,{get(){return(e=>e.renderRoot?.querySelector(t)??null)(this)}})}class ut{constructor(t){this._isPointerDown=!1,this._isDragging=!1,this._hasDragged=!1,this._pointerId=null,this._startX=0,this._startY=0,this._startTranslateX=0,this._currentX=0,this._lastX=0,this._lastTime=0,this._velocity=0,this._options=t}isDragging(){return this._isDragging}hasDragged(){return this._hasDragged}getBounds(){const t=this._options.getCarousel(),e=this._options.getTrack();if(!t||!e)return{minX:0,maxX:0};const i=t.clientWidth,s=e.scrollWidth,r=window.getComputedStyle(t),o=i-(parseFloat(r.paddingLeft)||0)-(parseFloat(r.paddingRight)||0);return{minX:Math.min(0,o-s),maxX:0}}handlePointerDown(t){if(0!==t.button&&"mouse"===t.pointerType)return;const e=this._options.getCarousel(),i=this._options.getTrack();if(!e||!i)return;const s=window.getComputedStyle(i),r=new DOMMatrixReadOnly(s.transform);this._currentX=r.m41||this._currentX,i.style.transition="none",i.style.transform=`translate3d(${this._currentX.toFixed(2)}px, 0, 0)`,this._isPointerDown=!0,this._isDragging=!1,this._hasDragged=!1,this._pointerId=t.pointerId,this._startX=t.clientX,this._startY=t.clientY,this._startTranslateX=this._currentX,this._lastX=t.clientX,this._lastTime=performance.now(),this._velocity=0}handlePointerMove(t){var e,i;const s=this._options.getCarousel(),r=this._options.getTrack();if(!this._isPointerDown||!s||!r)return;const o=t.clientX-this._startX,a=t.clientY-this._startY;if(!this._isDragging)if(Math.abs(o)>10&&Math.abs(o)>Math.abs(a)){this._isDragging=!0,this._hasDragged=!0,s.classList.add("is-dragging"),null===(i=(e=this._options).onDragStart)||void 0===i||i.call(e);try{null!==this._pointerId&&s.setPointerCapture(this._pointerId)}catch(t){}}else if(Math.abs(a)>10){this._isPointerDown=!1;try{null!==this._pointerId&&s.hasPointerCapture(this._pointerId)&&s.releasePointerCapture(this._pointerId)}catch(t){}return void(this._pointerId=null)}if(!this._isDragging)return;const n=performance.now(),l=n-this._lastTime;if(l>0){const e=(t.clientX-this._lastX)/l;this._velocity=.7*e+.3*this._velocity}this._lastTime=n,this._lastX=t.clientX;const{minX:c,maxX:h}=this.getBounds();let d=this._startTranslateX+o;if(d>h){d=h+.35*(d-h)}else if(d<c){d=c-.35*(c-d)}this._currentX=d,r.style.transform=`translate3d(${d.toFixed(2)}px, 0, 0)`}handlePointerUp(t){var e,i;if(!this._isPointerDown)return;this._isPointerDown=!1;const s=this._options.getCarousel(),r=this._options.getTrack();if(s){s.classList.remove("is-dragging");try{null!==this._pointerId&&s.hasPointerCapture(this._pointerId)&&s.releasePointerCapture(this._pointerId)}catch(t){}}if(this._pointerId=null,s&&r)if(this._hasDragged){const{minX:t,maxX:s}=this.getBounds();let o=this._currentX;if(this._currentX>s)o=s,r.style.transition="transform 0.42s cubic-bezier(0.25, 1.15, 0.45, 1)",r.style.transform=`translate3d(${o}px, 0, 0)`,this._currentX=o;else if(this._currentX<t)o=t,r.style.transition="transform 0.42s cubic-bezier(0.25, 1.15, 0.45, 1)",r.style.transform=`translate3d(${o}px, 0, 0)`,this._currentX=o;else{const e=160*this._velocity;let i=this._currentX+e;i=Math.max(t,Math.min(s,i));const a=this._options.itemStep||148;if(t<s)if(Math.abs(i-t)<.7*a)o=t;else{const e=-Math.round(-i/a)*a;o=Math.max(t,Math.min(s,e))}else o=0;const n=Math.abs(o-this._currentX),l=Math.min(.42,Math.max(.2,n/450));r.style.transition=`transform ${l.toFixed(2)}s cubic-bezier(0.22, 1, 0.36, 1)`,r.style.transform=`translate3d(${o}px, 0, 0)`,this._currentX=o}null===(i=(e=this._options).onDragEnd)||void 0===i||i.call(e),setTimeout(()=>{this._isDragging=!1,this._hasDragged=!1},100)}else this._isDragging=!1,this._hasDragged=!1}handleWheel(t){const e=this._options.getCarousel(),i=this._options.getTrack();if(!e||!i)return;const s=Math.abs(t.deltaX)>Math.abs(t.deltaY)?t.deltaX:t.deltaY;if(Math.abs(s)<2)return;const{minX:r,maxX:o}=this.getBounds();if(r>=o)return;Math.abs(t.deltaX)>Math.abs(t.deltaY)&&t.preventDefault();const a=Math.max(r,Math.min(o,this._currentX-s));this._currentX=a,i.style.transition="transform 0.12s ease-out",i.style.transform=`translate3d(${a}px, 0, 0)`}handleResize(){const t=this._options.getTrack();if(!t)return;const{minX:e,maxX:i}=this.getBounds();(this._currentX<e||this._currentX>i)&&(this._currentX=Math.max(e,Math.min(i,this._currentX)),t.style.transition="transform 0.25s ease-out",t.style.transform=`translate3d(${this._currentX}px, 0, 0)`)}reset(){const t=this._options.getTrack();this._currentX=0,t&&(t.style.transition="none",t.style.transform="translate3d(0, 0, 0)")}}const gt=[a`
  .pression-click {
    touch-action: manipulation;
    transition:
      background-color 0.3s ease,
      color 0.3s ease,
      transform 0.1s linear,
      box-shadow 0.1s linear !important;
    user-select: none !important; /* Impedisce la selezione del testo durante il click */
  }

  /** Effetto di pressione al click */
  .pression-click:active {
    transform: scale(0.96) !important; /* Riduce leggermente la dimensione */
    box-shadow:
      0px 0.1px 0.5px rgba(0, 0, 0, 0.05),
      0px 0.1px 1px rgba(0, 0, 0, 0.07) !important; /* Riduce l'ombra per simulare la vicinanza al piano */
  }
`,a`
    :host {
      display: block;
      width: 100%;
      box-sizing: border-box;
    }

    ha-card.material-dashboard-card {
      background: transparent !important;
      box-shadow: none !important;
      border: none !important;
      padding: 0 !important;
      margin: 0 !important;
      overflow: visible !important;
      width: 100%;
      box-sizing: border-box;
    }

    .dashboard-carousel-wrapper {
      position: relative;
      width: 100%;
      overflow: visible;
      box-sizing: border-box;
    }

    /* Pista di scorrimento orizzontale fluida senza interferenze di scroll nativo */
    .dashboard-carousel {
      display: flex;
      flex-direction: row;
      align-items: center;
      overflow: hidden;
      padding: 2px 14px;
      margin: 0px -15px;
      box-sizing: border-box;
      user-select: none;
      -webkit-user-select: none;
      cursor: default;
      touch-action: pan-y;
    }

    .dashboard-carousel.is-dragging {
      cursor: grabbing !important;
    }

    .dashboard-carousel.is-dragging .dashboard-tile {
      pointer-events: none !important;
      user-select: none !important;
      cursor: grabbing !important;
    }

    /* Traccia interna con supporto per trasformazione GPU fluida a 60/120fps */
    .dashboard-carousel-track {
      display: flex;
      flex-direction: row;
      align-items: center;
      gap: 8px;
      width: max-content;
      transform: translate3d(0, 0, 0);
      will-change: transform;
      pointer-events: auto;
    }

    /* --------------------------------------------------------------------------
     * TESSERA SINGOLA GOOGLE HOME (130px × 130px)
     * -------------------------------------------------------------------------- */
    .dashboard-tile {
      flex: 0 0 130px;
      width: 130px;
      min-width: 130px;
      height: 130px;
      min-height: 130px;
      box-sizing: border-box;
      border-radius: 30px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      align-items: flex-start;
      padding: 18px;
      position: relative;
      outline: none;
      border: none;
      box-shadow:
        0px 0.5px 1px rgba(0, 0, 0, 0.05),
        0px 0.5px 1.5px rgba(0, 0, 0, 0.07);
      transition:
        background-color 0.25s ease,
        box-shadow 0.25s ease,
        transform 0.15s ease;
      user-select: none;
      -webkit-tap-highlight-color: transparent;
    }

    /* Tessera Cliccabile (con percorso/path configurato: mostra sempre il cursore puntatore) */
    .dashboard-tile.is-clickable,
    .dashboard-tile.is-clickable:hover,
    .dashboard-tile.is-clickable:focus,
    .dashboard-tile.is-clickable:active {
      cursor: pointer !important;
    }

    /* Supporto per sfondi personalizzati definiti nelle sezioni custom */
    .dashboard-tile.has-custom-bg {
      background-color: var(--tile-custom-bg);
    }

    /* Effetto Hover: elevazione tonale interna dello sfondo (niente effetto fuori dalla card) */
    .dashboard-tile.is-clickable:hover {
      background-color: var(
        --md-sys-color-surface-container-high,
        var(--card-background-color, #e7e6eb)
      );
    }

    /* Hover per tessere con sfondo personalizzato: leggera elevazione/schiarimento tonale interno */
    .dashboard-tile.has-custom-bg.is-clickable:hover {
      background-color: color-mix(
        in srgb,
        var(--tile-custom-bg) 85%,
        white 15%
      );
    }

    /* Hover nello stato attivo: superficie tonale highest */
    .dashboard-tile.is-active.is-clickable:hover {
      background-color: var(
        --md-sys-color-surface-container-highest,
        var(--card-background-color, #dfdfe4)
      );
    }

    /* Micro-interazione al click solo per tessere cliccabili */
    .dashboard-tile.is-clickable:active {
      transform: scale(0.96) !important;
      box-shadow:
        0px 0.1px 0.5px rgba(0, 0, 0, 0.05),
        0px 0.1px 1px rgba(0, 0, 0, 0.07) !important;
    }

    /* Tessera Non Cliccabile (senza percorso: mostra il cursore grab della mano per trascinare) */
    .dashboard-tile.not-clickable,
    .dashboard-tile.not-clickable:hover,
    .dashboard-tile.not-clickable:focus {
      cursor: grab !important;
    }

    .dashboard-tile.not-clickable:active {
      cursor: grabbing !important;
    }

    /* --------------------------------------------------------------------------
     * ICONA (COMPATTA: 26px, IN ALTO A SINISTRA)
     * -------------------------------------------------------------------------- */
    .tile-icon {
      --mdc-icon-size: 26px;
      width: 26px;
      height: 26px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      transition: color 0.25s ease;
    }

    /* --------------------------------------------------------------------------
     * TESTI (IN BASSO A SINISTRA)
     * -------------------------------------------------------------------------- */
    .tile-bottom {
      display: flex;
      flex-direction: column;
      width: 100%;
      min-width: 0;
      box-sizing: border-box;
    }

    .tile-title {
      font-size: 0.96rem;
      font-weight: bold;
      line-height: 1.25;
      margin: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      width: 100%;
      max-width: 100%;
    }

    .tile-label {
      font-size: 0.85rem;
      line-height: 1.2;
      margin: 2px 0 0 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      width: 100%;
      max-width: 100%;
    }

    /* --------------------------------------------------------------------------
     * COLORI DARK THEME (VALORI FEDELI GOOGLE HOME)
     * -------------------------------------------------------------------------- */
    .dashboard-carousel-wrapper.dark .dashboard-tile {
      background-color: var(
        --ha-card-background,
        var(--card-background-color, #202124)
      );
    }
    .dashboard-carousel-wrapper.dark .dashboard-tile.has-custom-bg {
      background-color: var(--tile-custom-bg) !important;
    }

    .dashboard-carousel-wrapper.dark .tile-title {
      color: #ffffff;
    }

    .dashboard-carousel-wrapper.dark .tile-label {
      color: #9aa0a6;
    }

    /* Inattivi Dark */
    .dashboard-carousel-wrapper.dark .tile-cameras .tile-icon {
      color: #8ab4f8;
    }
    .dashboard-carousel-wrapper.dark .tile-lighting .tile-icon {
      color: #fbbc04;
    }
    .dashboard-carousel-wrapper.dark .tile-wifi .tile-icon {
      color: #81c995;
    }
    .dashboard-carousel-wrapper.dark .tile-climate .tile-icon {
      color: #ffdbcd;
    }

    /* Attivi Dark */
    .dashboard-carousel-wrapper.dark .tile-cameras.is-active {
      background-color: #1a2238;
    }
    .dashboard-carousel-wrapper.dark .tile-cameras.is-active .tile-icon {
      color: #8ab4f8;
    }

    .dashboard-carousel-wrapper.dark .tile-lighting.is-active {
      background-color: #332f2a;
    }
    .dashboard-carousel-wrapper.dark .tile-lighting.is-active .tile-icon {
      color: #fbbc04;
    }

    .dashboard-carousel-wrapper.dark .tile-wifi.is-active {
      background-color: #2e312e;
    }
    .dashboard-carousel-wrapper.dark .tile-wifi.is-active .tile-icon {
      color: #81c995;
    }

    .dashboard-carousel-wrapper.dark .tile-climate.is-active {
      background-color: #352f2d;
    }
    .dashboard-carousel-wrapper.dark .tile-climate.is-active .tile-icon {
      color: #ff8a65;
    }

    /* Hover Dark Mode: elevazione tonale surface-container-high (senza spillover esterno) */
    .dashboard-carousel-wrapper.dark .dashboard-tile.is-clickable:hover {
      background-color: var(--md-sys-color-surface-container-high, #2d2f31);
    }

    /* Hover per tessere con sfondo custom in Dark Mode */
    .dashboard-carousel-wrapper.dark
      .dashboard-tile.has-custom-bg.is-clickable:hover {
      background-color: color-mix(
        in srgb,
        var(--tile-custom-bg) 85%,
        white 15%
      ) !important;
    }

    /* Hover per categorie attive in Dark Mode */
    .dashboard-carousel-wrapper.dark
      .tile-lighting.is-active.is-clickable:hover {
      background-color: #423b34;
    }
    .dashboard-carousel-wrapper.dark
      .tile-cameras.is-active.is-clickable:hover {
      background-color: #242f4c;
    }
    .dashboard-carousel-wrapper.dark .tile-wifi.is-active.is-clickable:hover {
      background-color: #383d38;
    }
    .dashboard-carousel-wrapper.dark
      .tile-climate.is-active.is-clickable:hover {
      background-color: #423835;
    }

    /* Hover Light Mode: elevazione tonale surface-container-high (senza spillover esterno) */
    .dashboard-carousel-wrapper.light .dashboard-tile.is-clickable:hover {
      background-color: var(--md-sys-color-surface-container-high, #f1f0f5);
    }

    /* Hover per tessere con sfondo custom in Light Mode */
    .dashboard-carousel-wrapper.light
      .dashboard-tile.has-custom-bg.is-clickable:hover {
      background-color: color-mix(
        in srgb,
        var(--tile-custom-bg) 85%,
        black 8%
      ) !important;
    }

    /* Hover per categorie attive in Light Mode */
    .dashboard-carousel-wrapper.light
      .tile-lighting.is-active.is-clickable:hover {
      background-color: #fdefc3;
    }
    .dashboard-carousel-wrapper.light
      .tile-cameras.is-active.is-clickable:hover {
      background-color: #d2e3fc;
    }
    .dashboard-carousel-wrapper.light .tile-wifi.is-active.is-clickable:hover {
      background-color: #ceead6;
    }
    .dashboard-carousel-wrapper.light
      .tile-climate.is-active.is-clickable:hover {
      background-color: #fad2cf;
    }

    /* --------------------------------------------------------------------------
     * COLORI LIGHT THEME (VALORI FEDELI GOOGLE HOME)
     * -------------------------------------------------------------------------- */
    .dashboard-carousel-wrapper.light .dashboard-tile {
      background-color: var(
        --ha-card-background,
        var(--card-background-color, #ffffff)
      );
    }
    .dashboard-carousel-wrapper.light .dashboard-tile.has-custom-bg {
      background-color: var(--tile-custom-bg) !important;
    }

    .dashboard-carousel-wrapper.light .tile-title {
      color: #202124;
    }

    .dashboard-carousel-wrapper.light .tile-label {
      color: #5f6368;
    }

    /* Inattivi Light */
    .dashboard-carousel-wrapper.light .tile-cameras .tile-icon {
      color: #1a73e8;
    }
    .dashboard-carousel-wrapper.light .tile-lighting .tile-icon {
      color: #f9ab00;
    }
    .dashboard-carousel-wrapper.light .tile-wifi .tile-icon {
      color: #137333;
    }
    .dashboard-carousel-wrapper.light .tile-climate .tile-icon {
      color: #812800;
    }

    /* Attivi Light */
    .dashboard-carousel-wrapper.light .tile-cameras.is-active {
      background-color: #e8f0fe;
    }
    .dashboard-carousel-wrapper.light .tile-cameras.is-active .tile-icon {
      color: #1a73e8;
    }

    .dashboard-carousel-wrapper.light .tile-lighting.is-active {
      background-color: #fef7e0;
    }
    .dashboard-carousel-wrapper.light .tile-lighting.is-active .tile-icon {
      color: #745b00;
    }

    .dashboard-carousel-wrapper.light .tile-wifi.is-active {
      background-color: #e6f4ea;
    }
    .dashboard-carousel-wrapper.light .tile-wifi.is-active .tile-icon {
      color: #137333;
    }

    .dashboard-carousel-wrapper.light .tile-climate.is-active {
      background-color: #fce8e6;
    }
    .dashboard-carousel-wrapper.light .tile-climate.is-active .tile-icon {
      color: #812800;
    }

    /* --------------------------------------------------------------------------
     * STATO VUOTO
     * -------------------------------------------------------------------------- */
    .dashboard-empty {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px 20px;
      border-radius: 24px;
      background-color: var(--md-surface-container, rgba(255, 255, 255, 0.04));
      border: 1px dashed var(--card-border, rgba(255, 255, 255, 0.12));
      color: var(--md-on-surface-variant, var(--secondary-text-color, #cac4d0));
      font-size: 0.88rem;
      font-weight: 500;
    }

    .dashboard-empty ha-icon {
      --mdc-icon-size: 24px;
      opacity: 0.7;
    }
  `],bt=[{id:"cameras",category:"cameras",title:"Cameras",activeLabel:"2 Devices",inactiveLabel:"Off",icon:"m3r:videocam",isActive:!0},{id:"lighting",category:"lighting",title:"Lighting",activeLabel:"1/9 Lights",inactiveLabel:"0/9 Lights",icon:"m3r:light-group",isActive:!0},{id:"wifi",category:"wifi",title:"Wi-Fi",activeLabel:"2 Devices",inactiveLabel:"0 Devices",icon:"m3r:wifi",isActive:!0},{id:"climate",category:"climate",title:"Climate",activeLabel:"2 Devices",inactiveLabel:"Off",icon:"m3r:thermostat",isActive:!0},{id:"energia",category:"custom",title:"Energia",activeLabel:"Consumi",inactiveLabel:"Consumi",icon:"m3r:energy-savings-leaf",isActive:!0,customColorLight:"#558B2F",customColorDark:"#C5E1A5",customBgLight:"#F1F8E9",customBgDark:"#243320"},{id:"media-player",category:"custom",title:"Media Player",activeLabel:"3 Speakers",inactiveLabel:"0 Speakers",icon:"m3r:speaker-group",isActive:!0,customColorLight:"#0288D1",customColorDark:"#81D4FA",customBgLight:"#E1F5FE",customBgDark:"#1A2C3E"}];class mt extends nt{constructor(){super(...arguments),this.theme="light",this._tiles=bt.map(t=>Object.assign({},t)),this._handleResize=()=>{var t;null===(t=this._carouselController)||void 0===t||t.handleResize()},this._handlePointerDown=t=>{var e;null===(e=this._carouselController)||void 0===e||e.handlePointerDown(t)},this._handlePointerMove=t=>{var e;null===(e=this._carouselController)||void 0===e||e.handlePointerMove(t)},this._handlePointerUp=t=>{var e;null===(e=this._carouselController)||void 0===e||e.handlePointerUp(t)},this._handleWheel=t=>{var e;null===(e=this._carouselController)||void 0===e||e.handleWheel(t)}}firstUpdated(){this._carouselController=new ut({getCarousel:()=>this._carousel,getTrack:()=>this._track,itemStep:138})}connectedCallback(){super.connectedCallback(),window.addEventListener("resize",this._handleResize,{passive:!0})}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("resize",this._handleResize)}_toggleTile(t){var e,i;(null===(e=this._carouselController)||void 0===e?void 0:e.isDragging)||(null===(i=this._carouselController)||void 0===i?void 0:i.hasDragged)||(this._tiles=this._tiles.map(e=>e.id===t?Object.assign(Object.assign({},e),{isActive:!e.isActive}):e))}_renderTile(t){const e="dark"===this.theme,i=t.isActive?t.activeLabel:t.inactiveLabel,s=t.isActive?e?t.customBgDark:t.customBgLight:void 0,r=e?t.customColorDark:t.customColorLight,o=s?`--tile-custom-bg: ${s};`:"",a=r?`color: ${r};`:"";return B`
      <div
        class="dashboard-tile tile-${t.category} ${s?"has-custom-bg":""} is-clickable pression-click ${t.isActive?"is-active":""}"
        style=${o}
        role="button"
        tabindex="0"
        aria-pressed=${t.isActive}
        aria-label="${t.title}: ${i}"
        @click=${()=>this._toggleTile(t.id)}
        @keydown=${e=>{"Enter"!==e.key&&" "!==e.key||(e.preventDefault(),this._toggleTile(t.id))}}
      >
        <ha-icon
          class="tile-icon"
          icon=${t.icon}
          style=${a}
        ></ha-icon>

        <div class="tile-bottom">
          <p class="tile-title" title=${t.title}>${t.title}</p>
          <p class="tile-label" title=${i}>${i}</p>
        </div>
      </div>
    `}render(){const t="dark"===this.theme?"dark":"light";return B`
      <ha-card class="material-dashboard-card ${t}">
        <div class="dashboard-carousel-wrapper ${t}">
          <div
            class="dashboard-carousel"
            @pointerdown=${this._handlePointerDown}
            @pointermove=${this._handlePointerMove}
            @pointerup=${this._handlePointerUp}
            @pointercancel=${this._handlePointerUp}
            @wheel=${this._handleWheel}
          >
            <div class="dashboard-carousel-track">
              ${this._tiles.map(t=>this._renderTile(t))}
            </div>
          </div>
        </div>
      </ha-card>
    `}}mt.styles=[...gt,a`
      :host {
        font-family: inherit;
      }
      .dashboard-carousel {
        margin: 0;
        padding: 4px 2px;
      }
      /* Home Assistant uses html { font-size: 14px }, whereas VitePress uses 16px */
      .tile-title {
        font-size: 13.44px;
      }
      .tile-label {
        font-size: 11.9px;
      }
    `],t([dt({type:String,reflect:!0})],mt.prototype,"theme",void 0),t([function(t){return dt({...t,state:!0,attribute:!1})}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */()],mt.prototype,"_tiles",void 0),t([pt(".dashboard-carousel")],mt.prototype,"_carousel",void 0),t([pt(".dashboard-carousel-track")],mt.prototype,"_track",void 0);class ft extends nt{render(){return B`<slot></slot>`}}ft.styles=a`
    :host {
      display: block;
      box-sizing: border-box;
    }
  `;class _t extends nt{constructor(){super(...arguments),this.icon=""}_parseIcon(){const t=(this.icon||"").trim(),[e,i=t]=t.includes(":")?t.split(":",2):["",t],s="m3rf"===e||"m3of"===e;return{glyph:i.replace(/-/g,"_"),filled:s}}render(){const{glyph:t,filled:e}=this._parseIcon();return B`
      <span
        class="m3-symbol ${e?"filled":""}"
        aria-hidden="true"
      >${t}</span>
    `}}_t.styles=a`
    :host {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: var(--mdc-icon-size, 24px);
      height: var(--mdc-icon-size, 24px);
      color: inherit;
      line-height: 1;
    }
    .m3-symbol {
      font-family: "Material Symbols Rounded";
      font-weight: 400;
      font-style: normal;
      font-size: var(--mdc-icon-size, 24px);
      line-height: 1;
      letter-spacing: normal;
      text-transform: none;
      display: inline-block;
      white-space: nowrap;
      word-wrap: normal;
      direction: ltr;
      -webkit-font-smoothing: antialiased;
      font-variation-settings: "FILL" 0, "wght" 400, "GRAD" 0, "opsz" 24;
    }
    .m3-symbol.filled {
      font-variation-settings: "FILL" 1, "wght" 400, "GRAD" 0, "opsz" 24;
    }
  `,t([dt({type:String})],_t.prototype,"icon",void 0),customElements.get("ha-card")||customElements.define("ha-card",ft),customElements.get("ha-icon")||customElements.define("ha-icon",_t),customElements.get("material-dashboard-demo")||customElements.define("material-dashboard-demo",mt);
