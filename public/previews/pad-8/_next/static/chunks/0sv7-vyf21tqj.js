(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,[77183,(e,t,n)=>{let r=(()=>{let e={},t={font:"Standard",fontPath:"./fonts"};function n(e,t){let n="|/\\[]{}()<>";if("_"===e){if(-1!==n.indexOf(t))return t}else if("_"===t&&-1!==n.indexOf(e))return e;return!1}function r(e,t){let n="| /\\ [] {} () <>",r=n.indexOf(e),i=n.indexOf(t);if(-1!==r&&-1!==i&&r!==i&&1!==Math.abs(r-i)){let e=Math.max(r,i);return n.substring(e,e+1)}return!1}function i(e,t){let n="[] {} ()",r=n.indexOf(e),i=n.indexOf(t);return!!(-1!==r&&-1!==i&&1>=Math.abs(r-i))&&"|"}function l(e,t){let n="/\\ \\/ ><",r=n.indexOf(e),i=n.indexOf(t);return -1!==r&&-1!==i&&i-r==1&&({0:"|",3:"Y",6:"X"})[r]}function a(e,t){let n="|/\\[]{}()<>";if("_"===e){if(-1!==n.indexOf(t))return t}else if("_"===t&&-1!==n.indexOf(e))return e;return!1}function o(e,t){let n="| /\\ [] {} () <>",r=n.indexOf(e),i=n.indexOf(t);if(-1!==r&&-1!==i&&r!==i&&1!==Math.abs(r-i)){let e=Math.max(r,i);return n.substring(e,e+1)}return!1}function s(e,t){return("-"===e&&"_"===t||"_"===e&&"-"===t)&&"="}function u(e,t){return"|"===e&&"|"===t&&"|"}function c(e,t,n){return" "===t||""===t||t===n&&" "!==e?e:t}function $(e,t){let n,r=e.length,i="";for(n=0;n<t;n++)i+=" ";for(n=0;n<r;n++)e[n]+=i}function h(e,t,a,o){let s,u,$=[],h,f,d,m,p,g,v,x;for(s=0;s<o.height;s++){v=e[s],x=t[s],p=v.length,g=x.length,h=p-a,f=v.substr(0,Math.max(0,h)),d="";let C=Math.max(0,p-a);var R=v.substring(C,C+a),y=x.substring(0,Math.min(a,g));for(u=0;u<a;u++){var b=u<p?R.substring(u,u+1):" ",E=u<g?y.substring(u,u+1):" ";if(" "!==b&&" "!==E)if(1===o.fittingRules.hLayout)d+=c(b,E,o.hardBlank);else if(2===o.fittingRules.hLayout)d+=c(b,E,o.hardBlank);else{var T,L,k,w,j,M,N="";d+=N=(N=(N=(N=(N=(N=(N=!N&&o.fittingRules.hRule1?(T=b,L=E,k=o.hardBlank,T===L&&T!==k&&T):N)||!o.fittingRules.hRule2?N:n(b,E,o.hardBlank))||!o.fittingRules.hRule3?N:r(b,E,o.hardBlank))||!o.fittingRules.hRule4?N:i(b,E,o.hardBlank))||!o.fittingRules.hRule5?N:l(b,E,o.hardBlank))||!o.fittingRules.hRule6?N:(w=b,j=E,w===(M=o.hardBlank)&&j===M&&M))||c(b,E,o.hardBlank)}else d+=c(b,E,o.hardBlank)}m=a>=g?"":x.substring(a,a+Math.max(0,g-a)),$[s]=f+d+m}return $}function f(e){let t=[],n;for(n=0;n<e;n++)t[n]="";return t}let d=function(e){return Math.max.apply(Math,e.map(function(e,t){return e.length}))};function m(e,t,n){return e.reduce(function(e,t){return h(e,t.fig,t.overlap,n)},f(t))}let p=function(e,t){let n=["hLayout","hRule1","hRule2","hRule3","hRule4","hRule5","hRule6"],r={},i;if("default"===e)for(i=0;i<n.length;i++)r[n[i]]=t.fittingRules[n[i]];else if("full"===e)r={hLayout:0,hRule1:!1,hRule2:!1,hRule3:!1,hRule4:!1,hRule5:!1,hRule6:!1};else if("fitted"===e)r={hLayout:1,hRule1:!1,hRule2:!1,hRule3:!1,hRule4:!1,hRule5:!1,hRule6:!1};else if("controlled smushing"===e)r={hLayout:3,hRule1:!0,hRule2:!0,hRule3:!0,hRule4:!0,hRule5:!0,hRule6:!0};else{if("universal smushing"!==e)return;r={hLayout:2,hRule1:!1,hRule2:!1,hRule3:!1,hRule4:!1,hRule5:!1,hRule6:!1}}return r},g=function(e,t){let n=["vLayout","vRule1","vRule2","vRule3","vRule4","vRule5"],r={},i;if("default"===e)for(i=0;i<n.length;i++)r[n[i]]=t.fittingRules[n[i]];else if("full"===e)r={vLayout:0,vRule1:!1,vRule2:!1,vRule3:!1,vRule4:!1,vRule5:!1};else if("fitted"===e)r={vLayout:1,vRule1:!1,vRule2:!1,vRule3:!1,vRule4:!1,vRule5:!1};else if("controlled smushing"===e)r={vLayout:3,vRule1:!0,vRule2:!0,vRule3:!0,vRule4:!0,vRule5:!0};else{if("universal smushing"!==e)return;r={vLayout:2,vRule1:!1,vRule2:!1,vRule3:!1,vRule4:!1,vRule5:!1}}return r},v=function(t,p,g){let v,x,R,y=(g=g.replace(/\r\n/g,"\n").replace(/\r/g,"\n")).split("\n"),b=[];for(x=y.length,v=0;v<x;v++)b=b.concat(function(e,t,a){let o,s,u=0,c,$,p,g=a.height,v=[],x,R,y=[],b,E,T,L,k;for($=f(g),a.width>0&&a.whitespaceBreak&&(R={chars:[],overlap:u}),1===a.printDirection&&(e=e.split("").reverse().join("")),p=e.length,o=0;o<p;o++)if(E=(b=e.substring(o,o+1)).match(/\s/),s=t[b.charCodeAt(0)],L=null,s){if(0!==a.fittingRules.hLayout){for(c=0,u=1e4;c<a.height;c++)u=Math.min(u,function(e,t,a){let o,s,u,c;if(0===a.fittingRules.hLayout)return 0;let $,h=e.length,f=t.length,d=1,m=!1,p=!1;if(0===h)return 0;e:for(;d<=h;){let E=h-d;for(o=e.substring(E,E+d),s=t.substring(0,Math.min(d,f)),$=0;$<Math.min(d,f);$++)if(u=o.substring($,$+1),c=s.substring($,$+1)," "!==u&&" "!==c)if(1===a.fittingRules.hLayout){d-=1;break e}else if(2===a.fittingRules.hLayout){(u===a.hardBlank||c===a.hardBlank)&&(d-=1);break e}else{var g,v,x,R,y,b;if(m=!0,p=!1,!(p=(p=(p=(p=(p=(p=a.fittingRules.hRule1?(g=u,v=c,x=a.hardBlank,g===v&&g!==x&&g):p)||!a.fittingRules.hRule2?p:n(u,c,a.hardBlank))||!a.fittingRules.hRule3?p:r(u,c,a.hardBlank))||!a.fittingRules.hRule4?p:i(u,c,a.hardBlank))||!a.fittingRules.hRule5?p:l(u,c,a.hardBlank))||!a.fittingRules.hRule6?p:(R=u,y=c,R===(b=a.hardBlank)&&y===b&&b))){d-=1;break e}}if(m)break;d++}return Math.min(h,d)}($[c],s[c],a));u=1e4===u?0:u}if(a.width>0&&(a.whitespaceBreak?(T=m(R.chars.concat([{fig:s,overlap:u}]),g,a),x=d(L=m(y.concat([{fig:T,overlap:R.overlap}]),g,a))):x=d(L=h($,s,u,a)),x>=a.width&&o>0&&(a.whitespaceBreak?($=m(y.slice(0,-1),g,a),y.length>1&&(v.push($),$=f(g)),y=[]):(v.push($),$=f(g)))),a.width>0&&a.whitespaceBreak&&(E&&o!==p-1||R.chars.push({fig:s,overlap:u}),E||o===p-1)){for(k=null;;)if((x=d(L=m(R.chars,g,a)))>=a.width)R={chars:(k=function(e,t,n){let r={};for(let i=e.length;--i;){let l=m(e.slice(0,i),t,n);if(d(l)<=n.width){r.outputFigText=l,i<e.length?r.chars=e.slice(i):r.chars=[];break}}return r}(R.chars,g,a)).chars},v.push(k.outputFigText);else break;x>0&&(k?y.push({fig:L,overlap:1}):y.push({fig:L,overlap:R.overlap})),E&&(y.push({fig:s,overlap:u}),$=f(g)),o===p-1&&($=m(y,g,a)),R={chars:[],overlap:u};continue}$=h($,s,u,a)}return d($)>0&&v.push($),!0!==a.showHardBlanks&&v.forEach(function(e){for(p=e.length,c=0;c<p;c++)e[c]=e[c].replace(RegExp("\\"+a.hardBlank,"g")," ")}),v}(y[v],e[t],p));for(x=b.length,R=b[0],v=1;v<x;v++)R=function(e,t,n){let r,i=e[0].length,l=t[0].length;return i>l?$(t,i-l):l>i&&$(e,l-i),r=function(e,t,n){let r,i,l,c,$,h,f=e.length,d=e.length;t.length;let m=1;for(;m<=f;){for(r=e.slice(Math.max(0,d-m),d),l=(i=t.slice(0,Math.min(f,m))).length,h="",c=0;c<l;c++)if("end"===($=function(e,t,n){if(0===n.fittingRules.vLayout)return"invalid";let r,i=Math.min(e.length,t.length),l,c,$=!1,h;if(0===i)return"invalid";for(r=0;r<i;r++)if(l=e.substring(r,r+1),c=t.substring(r,r+1)," "!==l&&" "!==c)if(1===n.fittingRules.vLayout)return"invalid";else{var f;if(2===n.fittingRules.vLayout)return"end";if(u(l,c)){$=$||!1;continue}if(h=!1,h=(h=(h=(h=n.fittingRules.vRule1?(f=l)===c&&f:h)||!n.fittingRules.vRule2?h:a(l,c))||!n.fittingRules.vRule3?h:o(l,c))||!n.fittingRules.vRule4?h:s(l,c),$=!0,!h)return"invalid"}return $?"end":"valid"}(r[c],i[c],n)))h=$;else if("invalid"===$){h=$;break}else""===h&&(h="valid");if("invalid"===h){m--;break}if("end"===h)break;"valid"===h&&m++}return Math.min(f,m)}(e,t,n),function(e,t,n,r){let i=e.length,l=t.length,$=e.slice(0,Math.max(0,i-n)),h=e.slice(Math.max(0,i-n),i),f=t.slice(0,Math.min(n,l)),d,m,p,g=[];for(m=h.length,d=0;d<m;d++)p=d>=l?h[d]:function(e,t,n){let r,i=Math.min(e.length,t.length),l,$,h="",f;for(r=0;r<i;r++){var d;l=e.substring(r,r+1),$=t.substring(r,r+1)," "!==l&&" "!==$?1===n.fittingRules.vLayout||2===n.fittingRules.vLayout?h+=c(l,$):(f=!1,h+=f=(f=(f=(f=(f=n.fittingRules.vRule5?u(l,$):f)||!n.fittingRules.vRule1?f:(d=l)===$&&d)||!n.fittingRules.vRule2?f:a(l,$))||!n.fittingRules.vRule3?f:o(l,$))||!n.fittingRules.vRule4?f:s(l,$)):h+=c(l,$)}return h}(h[d],f[d],r),g.push(p);return[].concat($,g,t.slice(Math.min(n,l),l))}(e,t,r,n)}(R,b[v],p);return R?R.join("\n"):""};function x(e,t){let n=JSON.parse(JSON.stringify(e)),r,i;if(void 0!==t.horizontalLayout)for(i in r=p(t.horizontalLayout,e))r.hasOwnProperty(i)&&(n.fittingRules[i]=r[i]);if(void 0!==t.verticalLayout)for(i in r=g(t.verticalLayout,e))r.hasOwnProperty(i)&&(n.fittingRules[i]=r[i]);return n.printDirection=void 0!==t.printDirection?t.printDirection:e.printDirection,n.showHardBlanks=t.showHardBlanks||!1,n.width=t.width||-1,n.whitespaceBreak=t.whitespaceBreak||!1,n}let R=function(e,t,n){return R.text(e,t,n)};return R.text=async function(e,n,r){let i="";return e+="","function"==typeof arguments[1]&&(r=n,(n={}).font=t.font),"string"==typeof n?(i=n,n={}):i=(n=n||{}).font||t.font,await new Promise((t,l)=>{R.loadFont(i,function(a,o){if(a){l(a),r&&r(a);return}let s=v(i,x(o,n),e);t(s),r&&r(null,s)})})},R.textSync=function(e,n){let r="";e+="","string"==typeof n?(r=n,n={}):r=(n=n||{}).font||t.font;var i=x(R.loadFontSync(r),n);return v(r,i,e)},R.metadata=function(t,n){return t+="",new Promise(function(r,i){R.loadFont(t,function(l,a){if(l){n&&n(l),i(l);return}n&&n(null,a,e[t].comment),r([a,e[t].comment])})})},R.defaults=function(e){if("object"==typeof e&&null!==e)for(var n in e)e.hasOwnProperty(n)&&(t[n]=e[n]);return JSON.parse(JSON.stringify(t))},R.parseFont=function(t,n){n=n.replace(/\r\n/g,"\n").replace(/\r/g,"\n"),e[t]={};var r=n.split("\n"),i=r.splice(0,1)[0].split(" "),l=e[t],a={};if(a.hardBlank=i[0].substr(5,1),a.height=parseInt(i[1],10),a.baseline=parseInt(i[2],10),a.maxLength=parseInt(i[3],10),a.oldLayout=parseInt(i[4],10),a.numCommentLines=parseInt(i[5],10),a.printDirection=i.length>=6?parseInt(i[6],10):0,a.fullLayout=i.length>=7?parseInt(i[7],10):null,a.codeTagCount=i.length>=8?parseInt(i[8],10):null,a.fittingRules=function(e,t){let n,r,i,l,a={},o=[[16384,"vLayout",2],[8192,"vLayout",1],[4096,"vRule5",!0],[2048,"vRule4",!0],[1024,"vRule3",!0],[512,"vRule2",!0],[256,"vRule1",!0],[128,"hLayout",2],[64,"hLayout",1],[32,"hRule6",!0],[16,"hRule5",!0],[8,"hRule4",!0],[4,"hRule3",!0],[2,"hRule2",!0],[1,"hRule1",!0]];for(n=null!==t?t:e,r=0,i=o.length;r<i;)n>=(l=o[r])[0]?(n-=l[0],a[l[1]]=void 0===a[l[1]]?l[2]:a[l[1]]):"vLayout"!==l[1]&&"hLayout"!==l[1]&&(a[l[1]]=!1),r++;return void 0===a.hLayout?0===e?a.hLayout=1:-1===e?a.hLayout=0:a.hRule1||a.hRule2||a.hRule3||a.hRule4||a.hRule5||a.hRule6?a.hLayout=3:a.hLayout=2:2===a.hLayout&&(a.hRule1||a.hRule2||a.hRule3||a.hRule4||a.hRule5||a.hRule6)&&(a.hLayout=3),void 0===a.vLayout?a.vRule1||a.vRule2||a.vRule3||a.vRule4||a.vRule5?a.vLayout=3:a.vLayout=0:2===a.vLayout&&(a.vRule1||a.vRule2||a.vRule3||a.vRule4||a.vRule5)&&(a.vLayout=3),a}(a.oldLayout,a.fullLayout),l.options=a,1!==a.hardBlank.length||isNaN(a.height)||isNaN(a.baseline)||isNaN(a.maxLength)||isNaN(a.oldLayout)||isNaN(a.numCommentLines))throw Error("FIGlet header contains invalid values.");let o=[],s;for(s=32;s<=126;s++)o.push(s);if(o=o.concat(196,214,220,228,246,252,223),r.length<a.numCommentLines+a.height*o.length)throw Error("FIGlet file is missing data.");let u,c,$=!1;for(l.comment=r.splice(0,a.numCommentLines).join("\n"),l.numChars=0;r.length>0&&l.numChars<o.length;){for(u=o[l.numChars],l[u]=r.splice(0,a.height),s=0;s<a.height;s++)void 0===l[u][s]?l[u][s]="":(c=RegExp("\\"+l[u][s].substr(l[u][s].length-1,1)+"+$"),l[u][s]=l[u][s].replace(c,""));l.numChars++}for(;r.length>0;){if(u=r.splice(0,1)[0].split(" ")[0],/^0[xX][0-9a-fA-F]+$/.test(u))u=parseInt(u,16);else if(/^0[0-7]+$/.test(u))u=parseInt(u,8);else if(/^[0-9]+$/.test(u))u=parseInt(u,10);else if(/^-0[xX][0-9a-fA-F]+$/.test(u))u=parseInt(u,16);else{if(""===u)break;console.log("Invalid data:"+u),$=!0;break}for(l[u]=r.splice(0,a.height),s=0;s<a.height;s++)void 0===l[u][s]?l[u][s]="":(c=RegExp("\\"+l[u][s].substr(l[u][s].length-1,1)+"+$"),l[u][s]=l[u][s].replace(c,""));l.numChars++}if(!0===$)throw Error("Error parsing data.");return a},R.loadFont=function(n,r){if(e[n])return r&&r(null,e[n].options),Promise.resolve();if("function"!=typeof fetch)throw console.error("figlet.js requires the fetch API or a fetch polyfill such as https://cdnjs.com/libraries/fetch"),Error("fetch is required for figlet.js to work.");return fetch(t.fontPath+"/"+n+".flf").then(function(e){if(e.ok)return e.text();throw console.log("Unexpected response",e),Error("Network response was not ok.")}).then(function(e){r&&r(null,R.parseFont(n,e))}).catch(r)},R.loadFontSync=function(t){if(e[t])return e[t].options;throw Error("synchronous font loading is not implemented for the browser")},R.preloadFonts=function(e,n){let r=[];return e.reduce(function(e,n){return e.then(function(){return fetch(t.fontPath+"/"+n+".flf").then(e=>e.text()).then(function(e){r.push(e)})})},Promise.resolve()).then(function(t){for(var i in e)e.hasOwnProperty(i)&&R.parseFont(e[i],r[i]);n&&n()})},R.figFonts=e,R})();void 0!==t.exports&&(t.exports=r)},67220,(e,t,n)=>{e.i(79341),Object.defineProperty(n,"__esModule",{value:!0});var r={default:function(){return g},useLinkStatus:function(){return x}};for(var i in r)Object.defineProperty(n,i,{enumerable:!0,get:r[i]});let l=e.r(56421),a=e.r(45500),o=l._(e.r(5077)),s=e.r(593),u=e.r(39791),c=e.r(51429),$=e.r(10601),h=e.r(55252),f=e.r(20103),d=e.r(40816),m=e.r(77980),p=e.r(3293);function g(t){var n;let r,i,l,[g,x]=(0,o.useOptimistic)(d.IDLE_LINK_STATUS),R=(0,o.useRef)(null),{href:y,as:b,children:E,prefetch:T=null,passHref:L,replace:k,shallow:w,scroll:j,onClick:M,onMouseEnter:N,onTouchStart:C,legacyBehavior:F=!1,onNavigate:S,transitionTypes:P,ref:A,unstable_dynamicOnHover:_,...B}=t;r=E,F&&("string"==typeof r||"number"==typeof r)&&(r=(0,a.jsx)("a",{children:r}));let D=o.default.useContext(u.AppRouterContext),O=!1!==T,I=!1===T?"none":!0===T?"full":"auto",U="none"!==I?"auto"===I?p.FetchStrategy.PPR:p.FetchStrategy.Full:p.FetchStrategy.PPR,X="string"==typeof(n=b||y)?n:(0,s.formatUrl)(n);if(F){if(r?.$$typeof===Symbol.for("react.lazy"))throw Error("`<Link legacyBehavior>` received a direct child that is either a Server Component, or JSX that was loaded with React.lazy(). This is not supported. Either remove legacyBehavior, or make the direct child a Client Component that renders the Link's `<a>` tag.");i=o.default.Children.only(r)}let G=F?i&&"object"==typeof i&&i.ref:A,z,H=o.default.useCallback(e=>(null!==D&&(R.current=(0,d.mountLinkInstance)(e,X,D,U,O,x,z)),()=>{R.current&&((0,d.unmountLinkForCurrentNavigation)(R.current),R.current=null),(0,d.unmountPrefetchableInstance)(e)}),[O,X,D,U,x,z]),Y={ref:(0,c.useMergedRef)(H,G),onClick(t){F||"function"!=typeof M||M(t),F&&i.props&&"function"==typeof i.props.onClick&&i.props.onClick(t),!D||t.defaultPrevented||function(t,n,r,i,l,a,o,s="none"){if("u">typeof window){let u,{nodeName:c}=t.currentTarget;if("A"===c.toUpperCase()&&((u=t.currentTarget.getAttribute("target"))&&"_self"!==u||t.metaKey||t.ctrlKey||t.shiftKey||t.altKey||t.nativeEvent&&2===t.nativeEvent.which)||t.currentTarget.hasAttribute("download"))return;if(!(0,m.isLocalURL)(n)){i&&(t.preventDefault(),location.replace(n));return}if(t.preventDefault(),a){let e=!1;if(a({preventDefault:()=>{e=!0}}),e)return}let{navigate:$}=e.r(29077);$(n,i?"replace":"push",!1===l?f.ScrollBehavior.NoScroll:f.ScrollBehavior.Default,r.current,o,s)}}(t,X,R,k,j,S,P,I)},onMouseEnter(e){F||"function"!=typeof N||N(e),F&&i.props&&"function"==typeof i.props.onMouseEnter&&i.props.onMouseEnter(e),D&&O&&(0,d.onNavigationIntent)(e.currentTarget,!0===_)},onTouchStart:function(e){F||"function"!=typeof C||C(e),F&&i.props&&"function"==typeof i.props.onTouchStart&&i.props.onTouchStart(e),D&&O&&(0,d.onNavigationIntent)(e.currentTarget,!0===_)}};return(0,$.isAbsoluteUrl)(X)?Y.href=X:F&&!L&&("a"!==i.type||"href"in i.props)||(Y.href=(0,h.addBasePath)(X)),l=F?o.default.cloneElement(i,Y):(0,a.jsx)("a",{...B,...Y,children:r}),(0,a.jsx)(v.Provider,{value:g,children:l})}let v=(0,o.createContext)(d.IDLE_LINK_STATUS),x=()=>(0,o.useContext)(v);("function"==typeof n.default||"object"==typeof n.default&&null!==n.default)&&void 0===n.default.__esModule&&(Object.defineProperty(n.default,"__esModule",{value:!0}),Object.assign(n.default,n),t.exports=n.default)},51429,(e,t,n)=>{Object.defineProperty(n,"__esModule",{value:!0}),Object.defineProperty(n,"useMergedRef",{enumerable:!0,get:function(){return i}});let r=e.r(5077);function i(e,t){let n=(0,r.useRef)(null),i=(0,r.useRef)(null);return(0,r.useCallback)(r=>{if(null===r){let e=n.current;e&&(n.current=null,e());let t=i.current;t&&(i.current=null,t())}else e&&(n.current=l(e,r)),t&&(i.current=l(t,r))},[e,t])}function l(e,t){if("function"!=typeof e)return e.current=t,()=>{e.current=null};{let n=e(t);return"function"==typeof n?n:()=>e(null)}}("function"==typeof n.default||"object"==typeof n.default&&null!==n.default)&&void 0===n.default.__esModule&&(Object.defineProperty(n.default,"__esModule",{value:!0}),Object.assign(n.default,n),t.exports=n.default)},593,(e,t,n)=>{e.i(79341),Object.defineProperty(n,"__esModule",{value:!0});var r={formatUrl:function(){return o},formatWithValidation:function(){return u},urlObjectKeys:function(){return s}};for(var i in r)Object.defineProperty(n,i,{enumerable:!0,get:r[i]});let l=e.r(56421)._(e.r(64868)),a=/https?|ftp|gopher|file/;function o(e){let{auth:t,hostname:n}=e,r=e.protocol||"",i=e.pathname||"",o=e.hash||"",s=e.query||"",u=!1;t=t?encodeURIComponent(t).replace(/%3A/i,":")+"@":"",e.host?u=t+e.host:n&&(u=t+(~n.indexOf(":")?`[${n}]`:n),e.port&&(u+=":"+e.port)),s&&"object"==typeof s&&(s=String(l.urlQueryToSearchParams(s)));let c=e.search||s&&`?${s}`||"";return r&&!r.endsWith(":")&&(r+=":"),e.slashes||(!r||a.test(r))&&!1!==u?(u="//"+(u||""),i&&"/"!==i[0]&&(i="/"+i)):u||(u=""),o&&"#"!==o[0]&&(o="#"+o),c&&"?"!==c[0]&&(c="?"+c),i=i.replace(/[?#]/g,encodeURIComponent),c=c.replace("#","%23"),`${r}${u}${i}${c}${o}`}let s=["auth","hash","host","hostname","href","path","pathname","port","protocol","query","search","slashes"];function u(e){return o(e)}},77980,(e,t,n)=>{Object.defineProperty(n,"__esModule",{value:!0}),Object.defineProperty(n,"isLocalURL",{enumerable:!0,get:function(){return l}});let r=e.r(10601),i=e.r(53129);function l(e){if(!(0,r.isAbsoluteUrl)(e))return!0;try{let t=(0,r.getLocationOrigin)(),n=new URL(e,t);return n.origin===t&&(0,i.hasBasePath)(n.pathname)}catch(e){return!1}}},10601,(e,t,n)=>{e.i(79341),Object.defineProperty(n,"__esModule",{value:!0});var r={DecodeError:function(){return g},MiddlewareNotFoundError:function(){return y},MissingStaticPage:function(){return R},NormalizeError:function(){return v},PageNotFoundError:function(){return x},SP:function(){return m},ST:function(){return p},WEB_VITALS:function(){return l},execOnce:function(){return a},getDisplayName:function(){return $},getLocationOrigin:function(){return u},getURL:function(){return c},isAbsoluteUrl:function(){return s},isResSent:function(){return h},loadGetInitialProps:function(){return d},normalizeRepeatedSlashes:function(){return f},stringifyError:function(){return b}};for(var i in r)Object.defineProperty(n,i,{enumerable:!0,get:r[i]});let l=["CLS","FCP","INP","LCP","TTFB"];function a(e){let t,n=!1;return(...r)=>(n||(n=!0,t=e(...r)),t)}let o=/^[a-zA-Z][a-zA-Z\d+\-.]*?:/,s=e=>{let t=e.charCodeAt(0);return!!(t>=65&&t<=90||t>=97&&t<=122)&&o.test(e)};function u(){let{protocol:e,hostname:t,port:n}=window.location;return`${e}//${t}${n?":"+n:""}`}function c(){let{href:e}=window.location,t=u();return e.substring(t.length)}function $(e){return"string"==typeof e?e:e.displayName||e.name||"Unknown"}function h(e){return e.finished||e.headersSent}function f(e){let t=e.split("?");return t[0].replace(/\\/g,"/").replace(/\/\/+/g,"/")+(t[1]?`?${t.slice(1).join("?")}`:"")}async function d(e,t){let n=t.res||t.ctx&&t.ctx.res;if(!e.getInitialProps)return t.ctx&&t.Component?{pageProps:await d(t.Component,t.ctx)}:{};let r=await e.getInitialProps(t);if(n&&h(n))return r;if(!r)throw Error(`"${$(e)}.getInitialProps()" should resolve to an object. But found "${r}" instead.`);return r}let m="u">typeof performance,p=m&&["mark","measure","getEntriesByName"].every(e=>"function"==typeof performance[e]);class g extends Error{}class v extends Error{}class x extends Error{constructor(e){super(),this.code="ENOENT",this.name="PageNotFoundError",this.message=`Cannot find module for page: ${e}`}}class R extends Error{constructor(e,t){super(),this.message=`Failed to load static file for page: ${e} ${t}`}}class y extends Error{constructor(){super(),this.code="ENOENT",this.message="Cannot find the middleware module"}}function b(e){return JSON.stringify({message:e.message,stack:e.stack})}},19206,e=>{var t=e.i(45500),n=e.i(77183);let r=`flf2a$ 7 7 20 -1 3 
banner3 by Merlin Greywolf merlin@brahms.udel.edu
August 9, 1994

$$$@
$$$@
$$$@
$$$@
$$$@
$$$@
$$$@@
####$@
####$@
####$@
 ## $@
    $@
####$@
####$@@
#### ####$@
#### ####$@
 ##   ## $@
$        $@
$        $@
         $@
         $@@
  ## ##  $@
  ## ##  $@
#########$@
  ## ##  $@
#########$@
  ## ##  $@
  ## ##  $@@
 ######## $@
##  ##  ##$@
##  ##    $@
 ######## $@
    ##  ##$@
##  ##  ##$@
 ######## $@@
#####   ##  $@
## ##  ##   $@
##### ##    $@
     ##     $@
    ## #####$@
   ##  ## ##$@
  ##   #####$@@
  ####   $@
 ##  ##  $@
  ####   $@
 ####    $@
##  ## ##$@
##   ##  $@
 ####  ##$@@
####$@
####$@
 ## $@
##  $@
    $@
    $@
    $@@
  ###$@
 ##  $@
##   $@
##   $@
##   $@
 ##  $@
  ###$@@
###  $@
  ## $@
   ##$@
   ##$@
   ##$@
  ## $@
###  $@@
         $@
 ##   ## $@
  ## ##  $@
#########$@
  ## ##  $@
 ##   ## $@
         $@@
      $@
  ##  $@
  ##  $@
######$@
  ##  $@
  ##  $@
      $@@
    $@
    $@
    $@
####$@
####$@
 ## $@
##  $@@
       $@
       $@
       $@
#######$@
       $@
       $@
       $@@
   $@
   $@
   $@
   $@
   $@
###$@
###$@@
      ##$@
     ## $@
    ##  $@
   ##   $@
  ##    $@
 ##     $@
##      $@@
  #####  $@
 ##   ## $@
##     ##$@
##     ##$@
##     ##$@
 ##   ## $@
  #####  $@@
   ##  $@
 ####  $@
   ##  $@
   ##  $@
   ##  $@
   ##  $@
 ######$@@
 ####### $@
##     ##$@
       ##$@
 ####### $@
##       $@
##       $@
#########$@@
 ####### $@
##     ##$@
       ##$@
 ####### $@
       ##$@
##     ##$@
 ####### $@@
##       $@
##    ## $@
##    ## $@
##    ## $@
#########$@
      ## $@
      ## $@@
########$@
##      $@
##      $@
####### $@
      ##$@
##    ##$@
 ###### $@@
 ####### $@
##     ##$@
##       $@
######## $@
##     ##$@
##     ##$@
 ####### $@@
########$@
##    ##$@
    ##  $@
   ##   $@
  ##    $@
  ##    $@
  ##    $@@
 ####### $@
##     ##$@
##     ##$@
 ####### $@
##     ##$@
##     ##$@
 ####### $@@
 ####### $@
##     ##$@
##     ##$@
 ########$@
       ##$@
##     ##$@
 ####### $@@
 ## $@
####$@
 ## $@
    $@
 ## $@
####$@
 ## $@@
####$@
####$@
    $@
####$@
####$@
 ## $@
##  $@@
   ##$@
  ## $@
 ##  $@
##   $@
 ##  $@
  ## $@
   ##$@@
     $@
     $@
#####$@
     $@
#####$@
     $@
     $@@
##   $@
 ##  $@
  ## $@
   ##$@
  ## $@
 ##  $@
##   $@@
 ####### $@
##     ##$@
      ## $@
    ###  $@
   ##    $@
         $@
   ##    $@@
 ####### $@
##     ##$@
## ### ##$@
## ### ##$@
## ##### $@
##       $@
 ####### $@@
   ###   $@
  ## ##  $@
 ##   ## $@
##     ##$@
#########$@
##     ##$@
##     ##$@@
######## $@
##     ##$@
##     ##$@
######## $@
##     ##$@
##     ##$@
######## $@@
 ###### $@
##    ##$@
##      $@
##      $@
##      $@
##    ##$@
 ###### $@@
######## $@
##     ##$@
##     ##$@
##     ##$@
##     ##$@
##     ##$@
######## $@@
########$@
##      $@
##      $@
######  $@
##      $@
##      $@
########$@@
########$@
##      $@
##      $@
######  $@
##      $@
##      $@
##      $@@
 ######  $@
##    ## $@
##       $@
##   ####$@
##    ## $@
##    ## $@
 ######  $@@
##     ##$@
##     ##$@
##     ##$@
#########$@
##     ##$@
##     ##$@
##     ##$@@
####$@
 ## $@
 ## $@
 ## $@
 ## $@
 ## $@
####$@@
      ##$@
      ##$@
      ##$@
      ##$@
##    ##$@
##    ##$@
 ###### $@@
##    ##$@
##   ## $@
##  ##  $@
#####   $@
##  ##  $@
##   ## $@
##    ##$@@
##      $@
##      $@
##      $@
##      $@
##      $@
##      $@
########$@@
##     ##$@
###   ###$@
#### ####$@
## ### ##$@
##     ##$@
##     ##$@
##     ##$@@
##    ##$@
###   ##$@
####  ##$@
## ## ##$@
##  ####$@
##   ###$@
##    ##$@@
 ####### $@
##     ##$@
##     ##$@
##     ##$@
##     ##$@
##     ##$@
 ####### $@@
######## $@
##     ##$@
##     ##$@
######## $@
##       $@
##       $@
##       $@@
 ####### $@
##     ##$@
##     ##$@
##     ##$@
##  ## ##$@
##    ## $@
 ##### ##$@@
######## $@
##     ##$@
##     ##$@
######## $@
##   ##  $@
##    ## $@
##     ##$@@
 ###### $@
##    ##$@
##      $@
 ###### $@
      ##$@
##    ##$@
 ###### $@@
########$@
   ##   $@
   ##   $@
   ##   $@
   ##   $@
   ##   $@
   ##   $@@
##     ##$@
##     ##$@
##     ##$@
##     ##$@
##     ##$@
##     ##$@
 ####### $@@
##     ##$@
##     ##$@
##     ##$@
##     ##$@
 ##   ## $@
  ## ##  $@
   ###   $@@
##      ##$@
##  ##  ##$@
##  ##  ##$@
##  ##  ##$@
##  ##  ##$@
##  ##  ##$@
 ###  ### $@@
##     ##$@
 ##   ## $@
  ## ##  $@
   ###   $@
  ## ##  $@
 ##   ## $@
##     ##$@@
##    ##$@
 ##  ## $@
  ####  $@
   ##   $@
   ##   $@
   ##   $@
   ##   $@@
########$@
     ## $@
    ##  $@
   ##   $@
  ##    $@
 ##     $@
########$@@
######$@
##    $@
##    $@
##    $@
##    $@
##    $@
######$@@
##      $@
 ##     $@
  ##    $@
   ##   $@
    ##  $@
     ## $@
      ##$@@
######$@
    ##$@
    ##$@
    ##$@
    ##$@
    ##$@
######$@@
  ###  $@
 ## ## $@
##   ##$@
       $@
       $@
       $@
       $@@
       $@
       $@
       $@
       $@
       $@
       $@
#######$@@
####$@
####$@
 ## $@
  ##$@
    $@
    $@
    $@@
   ###   $@
  ## ##  $@
 ##   ## $@
##     ##$@
#########$@
##     ##$@
##     ##$@@
######## $@
##     ##$@
##     ##$@
######## $@
##     ##$@
##     ##$@
######## $@@
 ###### $@
##    ##$@
##      $@
##      $@
##      $@
##    ##$@
 ###### $@@
######## $@
##     ##$@
##     ##$@
##     ##$@
##     ##$@
##     ##$@
######## $@@
########$@
##      $@
##      $@
######  $@
##      $@
##      $@
########$@@
########$@
##      $@
##      $@
######  $@
##      $@
##      $@
##      $@@
 ######  $@
##    ## $@
##       $@
##   ####$@
##    ## $@
##    ## $@
 ######  $@@
##     ##$@
##     ##$@
##     ##$@
#########$@
##     ##$@
##     ##$@
##     ##$@@
####$@
 ## $@
 ## $@
 ## $@
 ## $@
 ## $@
####$@@
      ##$@
      ##$@
      ##$@
      ##$@
##    ##$@
##    ##$@
 ###### $@@
##    ##$@
##   ## $@
##  ##  $@
#####   $@
##  ##  $@
##   ## $@
##    ##$@@
##      $@
##      $@
##      $@
##      $@
##      $@
##      $@
########$@@
##     ##$@
###   ###$@
#### ####$@
## ### ##$@
##     ##$@
##     ##$@
##     ##$@@
##    ##$@
###   ##$@
####  ##$@
## ## ##$@
##  ####$@
##   ###$@
##    ##$@@
 ####### $@
##     ##$@
##     ##$@
##     ##$@
##     ##$@
##     ##$@
 ####### $@@
######## $@
##     ##$@
##     ##$@
######## $@
##       $@
##       $@
##       $@@
 ####### $@
##     ##$@
##     ##$@
##     ##$@
##  ## ##$@
##    ## $@
 ##### ##$@@
######## $@
##     ##$@
##     ##$@
######## $@
##   ##  $@
##    ## $@
##     ##$@@
 ###### $@
##    ##$@
##      $@
 ###### $@
      ##$@
##    ##$@
 ###### $@@
########$@
   ##   $@
   ##   $@
   ##   $@
   ##   $@
   ##   $@
   ##   $@@
##     ##$@
##     ##$@
##     ##$@
##     ##$@
##     ##$@
##     ##$@
 ####### $@@
##     ##$@
##     ##$@
##     ##$@
##     ##$@
 ##   ## $@
  ## ##  $@
   ###   $@@
##      ##$@
##  ##  ##$@
##  ##  ##$@
##  ##  ##$@
##  ##  ##$@
##  ##  ##$@
 ###  ### $@@
##     ##$@
 ##   ## $@
  ## ##  $@
   ###   $@
  ## ##  $@
 ##   ## $@
##     ##$@@
##    ##$@
 ##  ## $@
  ####  $@
   ##   $@
   ##   $@
   ##   $@
   ##   $@@
########$@
     ## $@
    ##  $@
   ##   $@
  ##    $@
 ##     $@
########$@@
  ####$@
 ##   $@
 ##   $@
###   $@
 ##   $@
 ##   $@
  ####$@@
##$@
##$@
##$@
  $@
##$@
##$@
##$@@
####  $@
   ## $@
   ## $@
   ###$@
   ## $@
   ## $@
####  $@@
 ####     $@
##  ##  ##$@
     #### $@
          $@
          $@
          $@
          $@@
@
@
@
@
@
@
@@
@
@
@
@
@
@
@@
@
@
@
@
@
@
@@
@
@
@
@
@
@
@@
@
@
@
@
@
@
@@
@
@
@
@
@
@
@@
@
@
@
@
@
@
@@
`;var i=e.i(5077);n.default.parseFont("Banner3",r);let l="#%&@$*+=?<>/\\|",a=e=>n.default.textSync(e||" ",{font:"Banner3"}).replace(/[ \t]+$/gm,"").replace(/\n+$/,"");e.s(["Bar",0,function({pct:e,width:n=24}){let r=Math.round(Math.max(0,Math.min(100,e))/100*n);return(0,t.jsxs)("span",{className:"bar-text",role:"progressbar","aria-valuenow":e,"aria-valuemin":0,"aria-valuemax":100,children:["[",(0,t.jsx)("span",{className:"bar-on",children:"#".repeat(r)}),(0,t.jsx)("span",{className:"bar-off",children:"-".repeat(n-r)}),"]"]})},"Box",0,function({title:e,children:n,className:r="",tone:i}){return(0,t.jsxs)("section",{className:`box ${"ink"===i?"box-ink":""} ${r}`,children:[(0,t.jsxs)("div",{className:"box-rule","aria-hidden":!e,children:[(0,t.jsx)("span",{children:"+--"}),e?(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("span",{children:"[ "}),(0,t.jsx)("span",{className:"box-title",children:e}),(0,t.jsx)("span",{children:" ]"})]}):null,(0,t.jsx)("span",{className:"box-fill"}),(0,t.jsx)("span",{children:"+"})]}),(0,t.jsx)("div",{className:"box-body",children:n}),(0,t.jsxs)("div",{className:"box-rule","aria-hidden":"true",children:[(0,t.jsx)("span",{children:"+"}),(0,t.jsx)("span",{className:"box-fill"}),(0,t.jsx)("span",{children:"+"})]})]})},"Figlet",0,function({text:e,max:n=18,cols:r,className:o=""}){let s=a(e),[u,c]=(0,i.useState)(s),$=(0,i.useRef)(null),[h,f]=(0,i.useState)(n);return(0,i.useEffect)(()=>{if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return c(s);let e=Math.max(...s.split("\n").map(e=>e.length)),t=performance.now(),n=0,r=a=>{let o=Math.min(1,(a-t)/360),u=o*(e+6);c(s.split("\n").map(e=>[...e].map((e,t)=>" "===e||t<u-6?e:t<u?l[(7*t+n)%l.length]:" ").join("")).join("\n")),n++,o<1&&(i=requestAnimationFrame(r))},i=requestAnimationFrame(r);return()=>cancelAnimationFrame(i)},[s]),(0,i.useLayoutEffect)(()=>{let e=$.current;if(!e)return;let t=()=>{let t=r??Math.max(1,...s.split("\n").map(e=>e.length));f(Math.max(4,Math.min(n,e.clientWidth/(.6*t))))};t();let i=new ResizeObserver(t);return i.observe(e),()=>i.disconnect()},[s,n,r]),(0,t.jsx)("pre",{ref:$,className:`figlet ${o}`,style:{fontSize:h},"aria-label":e,children:u})},"figletCols",0,e=>Math.max(1,...a(e).split("\n").map(e=>e.length))],19206)},84834,e=>{var t=e.i(45500),n=e.i(67220),r=e.i(74438),i=e.i(5077),l=e.i(75379),a=e.i(3603),o=e.i(34268);let s=[{href:"/launch",label:"Launch"},{href:"/coins",label:"Coins"},{href:"/fees",label:"Fees"}];function u(){let{address:e,wallet:n,openPicker:r,disconnect:o,connecting:s}=(0,a.useWallet)(),[u,c]=(0,i.useState)(!1),$=(0,i.useRef)(null);return((0,i.useEffect)(()=>{if(!u)return;let e=e=>!$.current?.contains(e.target)&&c(!1),t=e=>"Escape"===e.key&&c(!1);return document.addEventListener("mousedown",e),window.addEventListener("keydown",t),()=>{document.removeEventListener("mousedown",e),window.removeEventListener("keydown",t)}},[u]),e)?(0,t.jsxs)("div",{className:"menu",ref:$,children:[(0,t.jsxs)("button",{type:"button",className:"btn","aria-expanded":u,onClick:()=>c(e=>!e),children:[n?(0,t.jsx)("img",{src:n.icon,alt:"",width:16,height:16}):null,(0,l.r)(e)]}),u?(0,t.jsxs)("div",{className:"menu-pop",role:"menu",children:[(0,t.jsx)("p",{className:"mono small",children:e}),(0,t.jsx)("button",{type:"button",role:"menuitem",onClick:()=>void navigator.clipboard?.writeText(e).then(()=>c(!1)),children:"Copy the address"}),(0,t.jsx)("button",{type:"button",role:"menuitem",onClick:()=>(r(),c(!1)),children:"Change the wallet"}),(0,t.jsx)("button",{type:"button",role:"menuitem",onClick:()=>(o(),c(!1)),children:"Disconnect"})]}):null]}):(0,t.jsx)("button",{type:"button",className:"btn",onClick:r,disabled:s,children:s?"Connecting":"Connect"})}e.s(["Nav",0,function(){let e=(0,r.usePathname)();return(0,t.jsx)("header",{className:"nav",children:(0,t.jsxs)("div",{className:"nav-in",children:[(0,t.jsxs)(n.default,{href:"/",className:"mark cursor","aria-label":"Driftline home",children:[(0,t.jsx)("span",{children:"drift"}),(0,t.jsx)("span",{className:"mark-slash",children:""}),(0,t.jsx)("span",{children:"line"})]}),(0,t.jsx)("nav",{className:"nav-links","aria-label":"Pages",children:s.map(r=>(0,t.jsx)(n.default,{href:r.href,"aria-current":e===r.href?"page":void 0,children:r.label.toLowerCase()},r.href))}),(0,t.jsx)(o.NavCA,{}),(0,t.jsx)(u,{})]})})}])},34268,e=>{var t=e.i(45500),n=e.i(5077),r=e.i(34453);let i=null,l=0;function a(){let[e,t]=(0,n.useState)({mint:null,symbol:"XRT"});return(0,n.useEffect)(()=>{let e=!1,n=0,r=async()=>{let a=await ((!i||Date.now()-l>25e3)&&(l=Date.now(),i=fetch("/api/site-coin",{cache:"no-store"}).then(e=>e.ok?e.json():{mint:null,symbol:"XRT"}).catch(()=>({mint:null,symbol:"XRT"}))),i);!e&&(t(a),a.mint||(n=window.setTimeout(r,3e4)))};return r(),()=>{e=!0,clearTimeout(n)}},[]),e}function o(){let[e,t]=(0,n.useState)(!1);return{done:e,copy:e=>void navigator.clipboard?.writeText(e).then(()=>{t(!0),setTimeout(()=>t(!1),1500)})}}e.s(["NavCA",0,function(){let{mint:e,symbol:n}=a(),{done:r,copy:i}=o();return e?(0,t.jsxs)("button",{type:"button",className:"ca ca-nav",onClick:()=>i(e),"data-cursor":"COPY",title:`Copy the $${n} contract address`,"aria-label":`Copy the $${n} contract address ${e}`,children:[(0,t.jsxs)("span",{className:"ca-tag",children:["$",n," CA"]}),(0,t.jsx)("span",{className:"ca-addr",children:e}),(0,t.jsx)("span",{className:"ca-done","aria-live":"polite",children:r?"copied":""})]}):(0,t.jsxs)("span",{className:"ca ca-nav ca-soon",children:[(0,t.jsxs)("span",{className:"ca-tag",children:["$",n]}),(0,t.jsx)("span",{className:"ca-addr",children:"CA at launch"})]})},"SiteFooter",0,function(){let{mint:e,symbol:n}=a(),{done:i,copy:l}=o();return(0,t.jsx)("footer",{className:"site-foot",children:(0,t.jsxs)("div",{className:"site-foot-in",children:[(0,t.jsxs)("span",{className:"mark",children:["xr",(0,t.jsx)("span",{className:"mark-slash",children:""}),"line"]}),e?(0,t.jsxs)("span",{className:"ca ca-foot",children:[(0,t.jsxs)("span",{className:"ca-tag",children:["$",n," CA"]}),(0,t.jsx)("button",{type:"button",className:"ca-addr ca-full",onClick:()=>l(e),"data-cursor":"COPY","aria-label":`Copy the $${n} contract address ${e}`,children:e}),(0,t.jsx)("button",{type:"button",className:"btn ca-copy",onClick:()=>l(e),children:i?"Copied":"Copy"}),(0,t.jsxs)("span",{className:"ca-links",children:[(0,t.jsx)("a",{href:r.f.token(e),target:"_blank",rel:"noreferrer",children:"solscan"}),(0,t.jsx)("a",{href:r.f.gmgn(e),target:"_blank",rel:"noreferrer",children:"gmgn"}),(0,t.jsx)("a",{href:r.f.raydium(e),target:"_blank",rel:"noreferrer",children:"raydium"})]})]}):(0,t.jsxs)("span",{className:"ca ca-foot ca-soon",children:[(0,t.jsxs)("span",{className:"ca-tag",children:["$",n]}),(0,t.jsx)("span",{className:"ca-addr",children:"CA at launch"})]}),(0,t.jsx)("span",{className:"dim site-foot-legal",children:"Not affiliated with Ripple, the XRPL Foundation or Hex Trust"})]})})}])},34453,e=>{var t=e.i(79341);let n="?cluster=devnet",r={name:"devnet",chain:"solana:devnet",platformId:t.default.env.NEXT_PUBLIC_PLATFORM_ID??"",platformLut:t.default.env.NEXT_PUBLIC_PLATFORM_LUT??"",tx:e=>`https://solscan.io/tx/${e}${n}`,account:e=>`https://solscan.io/account/${e}${n}`,token:e=>`https://solscan.io/token/${e}${n}`,gmgn:e=>`https://gmgn.ai/sol/token/${e}`,raydium:e=>`https://raydium.io/launchpad/token/?mint=${e}`,jupiter:e=>`https://jup.ag/swap/SOL-${e}`};e.s(["f",0,r])},83892,50700,e=>{var t=e.i(45500),n=e.i(74438),r=e.i(5077);let i=[" ","'",":","╎","¦","|","┃","║"],l=`#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`,a=`#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uCell; uniform float uDpr;
uniform float uTime; uniform float uScroll; uniform float uIntro; uniform float uSpeed; uniform float uLevel;
uniform vec3 uMouse; uniform vec3 uTrail[24]; uniform vec3 uRipple[6];
uniform sampler2D uMask; uniform vec2 uMaskSize; uniform float uMaskOn;
out vec4 o;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y); }
float fbm(vec2 p){ float v = 0., a = .5; mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = m * p; a *= .5; } return v; }
void main(){
  vec2 cell = floor(gl_FragCoord.xy);
  vec2 c = (cell + .5) * uCell;
  vec2 p = c / uRes.y;
  float t = uTime * uSpeed;
  vec2 dm = c - uMouse.xy; float dist = length(dm);
  float R = 160. * uDpr;
  float near = exp(-dist * dist / (R * R)) * uMouse.z;
  vec2 swirl = vec2(-dm.y, dm.x) / max(dist, 1.) * near * .35;
  // Stretched tall and drifting down: streaks that fall like rain along lines.
  vec2 q = vec2(p.x * 3.4, p.y * 1.15) + swirl + vec2(0., t * .16 + uScroll * .0006);
  vec2 w = vec2(fbm(q + t * .05), fbm(q + vec2(5.2, 1.3) - t * .04));
  float smoke = smoothstep(.4, .95, fbm(q + 1.8 * w));
  float mask = 0.;
  vec2 mpx = vec2(c.x, uRes.y - c.y) / uDpr + vec2(0., uScroll);
  vec2 muv = mpx / uMaskSize;
  if (uMaskOn > .5 && muv.x >= 0. && muv.x <= 1. && muv.y >= 0. && muv.y <= 1.) {
    vec2 wob = vec2(fbm(muv * 9. + t * .3), fbm(muv * 9. - t * .3)) - .5;
    mask = texture(uMask, muv + wob * .004 + swirl * .01).r;
  }
  float heat = near * .4;
  for (int i = 0; i < 24; i++) {
    vec3 tr = uTrail[i]; float d = length(c - tr.xy);
    heat += exp(-d * d / (2600. * uDpr * uDpr)) * tr.z * .45;
  }
  float rip = 0.;
  for (int i = 0; i < 6; i++) {
    vec3 r = uRipple[i]; float age = uTime - r.z;
    if (age < 0. || age > 2.4) continue;
    float d = length(c - r.xy); float rad = age * 760. * uDpr;
    rip += exp(-pow((d - rad) / (30. * uDpr), 2.)) * (1. - age / 2.4);
  }
  float flick = (hash(cell + floor(uTime * 9.)) - .5) * .12 * mask;
  float v = (smoke * .5) * uLevel + mask * .92 + flick + heat + rip * .8;
  float radius = uIntro * length(uRes) * .75;
  float vis = 1. - smoothstep(radius - 260. * uDpr, radius, length(c - uRes * vec2(.5, .62)));
  o = vec4(clamp(v * vis, 0., 1.), clamp(heat + rip, 0., 1.), mask, 1.);
}`,o=`#version 300 es
precision highp float;
uniform sampler2D uField; uniform sampler2D uAtlas; uniform float uCell; uniform float uGlyphs;
uniform vec3 uBg; uniform vec3 uDim; uniform vec3 uHot; uniform vec3 uWhite; uniform float uFade;
out vec4 o;
void main(){
  ivec2 cell = ivec2(floor(gl_FragCoord.xy / uCell));
  vec4 f = texelFetch(uField, cell, 0);
  float v = f.r;
  float idx = floor(v * (uGlyphs - 1.) + .5);
  vec2 local = fract(gl_FragCoord.xy / uCell);
  float ink = texture(uAtlas, vec2((idx + local.x) / uGlyphs, 1. - local.y)).r;
  vec3 col = mix(uDim, uHot, smoothstep(.12, .7, v));
  // The text mask (f.b) glows toward the heat color so its letters read through the rain.
  col = mix(col, uWhite, clamp(f.g * .9 + f.b * .8 - .15, 0., 1.));
  // Mask cells get a faint fill under their line glyph, like a lit panel, so the letters stay solid enough to read.
  ink = max(ink, f.b * .3);
  o = vec4(mix(uBg, col, ink * mix(uFade, 1., f.g * .6)), 1.);
}`,s=e=>{let t=e.trim().replace("#",""),n=3===t.length?[...t].map(e=>e+e).join(""):t;return[0,2,4].map(e=>parseInt(n.slice(e,e+2),16)/255)};class u{gl;canvas;colors;cellCss;font;reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;mouse={x:-9999,y:-9999,on:0,target:0};trail=Array.from({length:24},()=>[-9999,-9999,0]);ripples=Array.from({length:6},()=>[0,0,-99]);rippleIdx=0;scroll=0;intro=0;start=performance.now();time=0;frames=0;hidden=!1;raf=0;dpr=1;cellPx=11;grid=[1,1];mask=null;field;glyph;fieldTex;atlasTex;maskTex;fbo;off=[];speed=1;level=1;constructor(e,t){let n=e.getContext("webgl2",{antialias:!1,premultipliedAlpha:!1});if(!n)throw Error("webgl2");this.gl=n,this.canvas=e,this.colors=t.colors,this.cellCss=t.cell,this.font=t.font,this.build(),this.bind(),this.resize(),this.raf=requestAnimationFrame(this.frame)}program(e){let t=this.gl,n=(e,n)=>{let r=t.createShader(e);if(t.shaderSource(r,n),t.compileShader(r),!t.getShaderParameter(r,t.COMPILE_STATUS))throw Error(t.getShaderInfoLog(r)??"shader");return r},r=t.createProgram();t.attachShader(r,n(t.VERTEX_SHADER,l)),t.attachShader(r,n(t.FRAGMENT_SHADER,e)),t.linkProgram(r);let i=new Proxy({},{get:(e,n)=>n in e?e[n]:e[n]=t.getUniformLocation(r,n)});return{p:r,u:i}}texture(e){let t=this.gl,n=t.createTexture();return t.bindTexture(t.TEXTURE_2D,n),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,e),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,e),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),n}build(){let e=this.gl;this.field=this.program(a),this.glyph=this.program(o);let t=e.createBuffer();for(let n of(e.bindBuffer(e.ARRAY_BUFFER,t),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW),[this.field,this.glyph])){let t=e.getAttribLocation(n.p,"a");e.enableVertexAttribArray(t),e.vertexAttribPointer(t,2,e.FLOAT,!1,0,0)}this.fieldTex=this.texture(e.NEAREST),this.fbo=e.createFramebuffer(),this.atlasTex=this.texture(e.LINEAR),this.maskTex=this.texture(e.LINEAR)}atlas(e){let t=this.gl,n=Math.round(2*e),r=document.createElement("canvas");r.width=n*i.length,r.height=n;let l=r.getContext("2d");l.fillStyle="#000",l.fillRect(0,0,r.width,r.height),l.fillStyle="#fff",l.font=`700 ${.92*n}px ${this.font}`,l.textAlign="center",l.textBaseline="middle",i.forEach((e,t)=>l.fillText(e,t*n+n/2,n/2+.04*n)),t.bindTexture(t.TEXTURE_2D,this.atlasTex),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,r)}setColors(e){this.colors=e}setMask(e,t=1){let n=this.gl;this.mask={w:e.width/t,h:e.height/t},n.bindTexture(n.TEXTURE_2D,this.maskTex),n.texImage2D(n.TEXTURE_2D,0,n.RGBA,n.RGBA,n.UNSIGNED_BYTE,e)}clearMask(){this.mask=null}ripple(e,t){this.ripples[this.rippleIdx++%6]=[e*this.dpr,(innerHeight-t)*this.dpr,this.time]}resize=()=>{let e=this.dpr=Math.min(devicePixelRatio||1,2),t=this.canvas.width=Math.floor(innerWidth*e),n=this.canvas.height=Math.floor(innerHeight*e);this.cellPx=Math.round(this.cellCss()*e),this.grid=[Math.ceil(t/this.cellPx),Math.ceil(n/this.cellPx)];let r=this.gl;r.bindTexture(r.TEXTURE_2D,this.fieldTex),r.texImage2D(r.TEXTURE_2D,0,r.RGBA,this.grid[0],this.grid[1],0,r.RGBA,r.UNSIGNED_BYTE,null),r.bindFramebuffer(r.FRAMEBUFFER,this.fbo),r.framebufferTexture2D(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,this.fieldTex,0),r.bindFramebuffer(r.FRAMEBUFFER,null),this.atlas(this.cellPx)};bind(){let e=(e,t)=>{addEventListener(e,t,{passive:!0}),this.off.push(()=>removeEventListener(e,t))};e("resize",this.resize),e("pointermove",e=>{this.mouse.x=e.clientX*this.dpr,this.mouse.y=(innerHeight-e.clientY)*this.dpr,this.mouse.target=1}),e("pointerdown",e=>this.ripple(e.clientX,e.clientY)),e("scroll",()=>this.scroll=scrollY);let t=()=>this.mouse.target=0,n=()=>this.hidden=document.hidden;document.addEventListener("pointerleave",t),document.addEventListener("visibilitychange",n),this.off.push(()=>document.removeEventListener("pointerleave",t),()=>document.removeEventListener("visibilitychange",n))}destroy(){for(let e of(cancelAnimationFrame(this.raf),this.off))e()}frame=e=>{if(this.raf=requestAnimationFrame(this.frame),this.hidden)return;let t=this.gl,n=this.time=(e-this.start)/1e3;this.intro=Math.min(1,this.intro+(this.reduced?1:.012));let r=this.mouse;for(let e of(r.on+=(r.target-r.on)*.08,this.trail))e[2]*=.94;!this.reduced&&r.target&&++this.frames%2==0&&(this.trail.pop(),this.trail.unshift([r.x,r.y,1]));let l=this.field;t.useProgram(l.p),t.bindFramebuffer(t.FRAMEBUFFER,this.fbo),t.viewport(0,0,this.grid[0],this.grid[1]),t.uniform2f(l.u.uRes,this.canvas.width,this.canvas.height),t.uniform1f(l.u.uCell,this.cellPx),t.uniform1f(l.u.uDpr,this.dpr),t.uniform1f(l.u.uTime,n),t.uniform1f(l.u.uSpeed,(this.reduced?.15:1)*this.speed),t.uniform1f(l.u.uLevel,this.level),t.uniform1f(l.u.uScroll,this.scroll),t.uniform1f(l.u.uIntro,1-Math.pow(1-this.intro,3)),t.uniform3f(l.u.uMouse,r.x,r.y,r.on),t.uniform3fv(l.u.uTrail,this.trail.flat()),t.uniform3fv(l.u.uRipple,this.ripples.flat()),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.maskTex),t.uniform1i(l.u.uMask,0),t.uniform1f(l.u.uMaskOn,+!!this.mask),t.uniform2f(l.u.uMaskSize,this.mask?.w||1,this.mask?.h||1),t.drawArrays(t.TRIANGLES,0,3);let a=this.glyph;t.useProgram(a.p),t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,this.canvas.width,this.canvas.height),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.fieldTex),t.uniform1i(a.u.uField,0),t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,this.atlasTex),t.uniform1i(a.u.uAtlas,1),t.uniform1f(a.u.uCell,this.cellPx),t.uniform1f(a.u.uGlyphs,i.length),t.uniform3f(a.u.uBg,...s(this.colors.bg)),t.uniform3f(a.u.uDim,...s(this.colors.dim)),t.uniform3f(a.u.uHot,...s(this.colors.hot)),t.uniform3f(a.u.uWhite,...s(this.colors.heat)),t.uniform1f(a.u.uFade,1-.5*Math.min(1,this.scroll/innerHeight)),t.drawArrays(t.TRIANGLES,0,3)}}e.s(["C",0,u,"c",0,function(e){let t=document.createElement("canvas");t.width=Math.ceil(e.width*e.scale),t.height=Math.ceil(e.height*e.scale);let n=t.getContext("2d");for(let t of(n.scale(e.scale,e.scale),n.fillStyle="#000",n.fillRect(0,0,e.width,e.height),n.fillStyle="#fff",n.textBaseline="alphabetic",e.lines))n.font=`800 ${t.size}px ${e.font}`,n.fillText(t.text,t.x,t.y);return t}],50700);let c=(0,r.createContext)(null),$=()=>{let e=getComputedStyle(document.documentElement),t=t=>e.getPropertyValue(t).trim();return{bg:t("--bg"),dim:t("--fx-dim"),hot:t("--fx-hot"),heat:t("--fx-heat")}};function h(){let e=(0,r.useRef)(null),n=(0,r.useRef)(null),i=(0,r.useRef)(null),[l,a]=(0,r.useState)(!1);return((0,r.useEffect)(()=>{if(!matchMedia("(pointer: fine)").matches)return;a(!0),document.documentElement.classList.add("has-cursor");let t=innerWidth/2,r=innerHeight/2,l=t,o=r,s=0,u=e=>{t=e.clientX,r=e.clientY},c=()=>e.current?.classList.add("down"),$=()=>e.current?.classList.remove("down"),h=t=>{let n=t.target?.closest("a, button, [data-cursor], input[type=range], label"),r=t.target?.closest("input:not([type=range]), textarea, select");e.current?.classList.toggle("hover",!!n&&!r),e.current?.classList.toggle("text",!!r),i.current&&(i.current.textContent=n?.dataset.cursor??""),e.current?.classList.toggle("label",!!n?.dataset.cursor)},f=()=>{l+=(t-l)*.18,o+=(r-o)*.18,n.current&&(n.current.style.transform=`translate3d(${t}px, ${r}px, 0)`),e.current&&(e.current.style.transform=`translate3d(${l}px, ${o}px, 0)`),s=requestAnimationFrame(f)};return addEventListener("pointermove",u,{passive:!0}),addEventListener("pointerdown",c),addEventListener("pointerup",$),document.addEventListener("pointerover",h),f(),()=>{cancelAnimationFrame(s),removeEventListener("pointermove",u),removeEventListener("pointerdown",c),removeEventListener("pointerup",$),document.removeEventListener("pointerover",h),document.documentElement.classList.remove("has-cursor")}},[]),l)?(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("div",{ref:e,className:"cur-ring","aria-hidden":"true",children:(0,t.jsx)("span",{ref:i})}),(0,t.jsx)("div",{ref:n,className:"cur-dot","aria-hidden":"true"})]}):null}e.s(["Fx",0,function({children:e}){let i=(0,r.useRef)(null),[l,a]=(0,r.useState)(null),o=(0,n.usePathname)();return(0,r.useEffect)(()=>{let e,t=i.current;if(!t)return;try{e=new u(t,{colors:$(),cell:()=>innerWidth<760?8:11,font:getComputedStyle(document.body).fontFamily||"monospace"})}catch{document.documentElement.classList.add("no-gl");return}a(e);let n=matchMedia("(prefers-color-scheme: dark)"),r=()=>e.setColors($());n.addEventListener("change",r);let l=scrollY,o=0,s=()=>{e.speed=Math.min(4,1+Math.abs(scrollY-l)/30),l=scrollY,clearTimeout(o),o=window.setTimeout(()=>e.speed=1,160)};return addEventListener("scroll",s,{passive:!0}),()=>{n.removeEventListener("change",r),removeEventListener("scroll",s),e.destroy()}},[]),(0,r.useEffect)(()=>{l&&(l.level="/"===o?1:.45)},[l,o]),(0,t.jsxs)(c.Provider,{value:l,children:[(0,t.jsx)("canvas",{ref:i,className:"fx-field","aria-hidden":"true"}),(0,t.jsx)(h,{}),e]})},"useField",0,()=>(0,r.useContext)(c)],83892)},75379,e=>{e.s(["H",0,e=>null==e?"":`$${Intl.NumberFormat("en-US",{notation:"compact",maximumFractionDigits:1}).format(e)}`,"r",0,e=>`${e.slice(0,4)}–${e.slice(-4)}`,"D",0,e=>null==e?"":e>=1?`$${e.toLocaleString("en-US",{maximumFractionDigits:2})}`:`$${e.toPrecision(3)}`])}],74438,(e,t,n)=>{t.exports=e.r(40187)}]);