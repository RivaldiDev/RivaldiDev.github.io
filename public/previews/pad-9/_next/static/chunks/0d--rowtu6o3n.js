(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,[77183,(e,t,n)=>{let r=(()=>{let e={},t={font:"Standard",fontPath:"./fonts"};function n(e,t){let n="|/\\[]{}()<>";if("_"===e){if(-1!==n.indexOf(t))return t}else if("_"===t&&-1!==n.indexOf(e))return e;return!1}function r(e,t){let n="| /\\ [] {} () <>",r=n.indexOf(e),l=n.indexOf(t);if(-1!==r&&-1!==l&&r!==l&&1!==Math.abs(r-l)){let e=Math.max(r,l);return n.substring(e,e+1)}return!1}function l(e,t){let n="[] {} ()",r=n.indexOf(e),l=n.indexOf(t);return!!(-1!==r&&-1!==l&&1>=Math.abs(r-l))&&"|"}function i(e,t){let n="/\\ \\/ ><",r=n.indexOf(e),l=n.indexOf(t);return -1!==r&&-1!==l&&l-r==1&&({0:"|",3:"Y",6:"X"})[r]}function $(e,t){let n="|/\\[]{}()<>";if("_"===e){if(-1!==n.indexOf(t))return t}else if("_"===t&&-1!==n.indexOf(e))return e;return!1}function a(e,t){let n="| /\\ [] {} () <>",r=n.indexOf(e),l=n.indexOf(t);if(-1!==r&&-1!==l&&r!==l&&1!==Math.abs(r-l)){let e=Math.max(r,l);return n.substring(e,e+1)}return!1}function u(e,t){return("-"===e&&"_"===t||"_"===e&&"-"===t)&&"="}function o(e,t){return"|"===e&&"|"===t&&"|"}function s(e,t,n){return" "===t||""===t||t===n&&" "!==e?e:t}function f(e,t){let n,r=e.length,l="";for(n=0;n<t;n++)l+=" ";for(n=0;n<r;n++)e[n]+=l}function c(e,t,$,a){let u,o,f=[],c,h,d,p,g,m,v,R;for(u=0;u<a.height;u++){v=e[u],R=t[u],g=v.length,m=R.length,c=g-$,h=v.substr(0,Math.max(0,c)),d="";let E=Math.max(0,g-$);var y=v.substring(E,E+$),b=R.substring(0,Math.min($,m));for(o=0;o<$;o++){var x=o<g?y.substring(o,o+1):" ",L=o<m?b.substring(o,o+1):" ";if(" "!==x&&" "!==L)if(1===a.fittingRules.hLayout)d+=s(x,L,a.hardBlank);else if(2===a.fittingRules.hLayout)d+=s(x,L,a.hardBlank);else{var k,j,w,N,P,M,C="";d+=C=(C=(C=(C=(C=(C=(C=!C&&a.fittingRules.hRule1?(k=x,j=L,w=a.hardBlank,k===j&&k!==w&&k):C)||!a.fittingRules.hRule2?C:n(x,L,a.hardBlank))||!a.fittingRules.hRule3?C:r(x,L,a.hardBlank))||!a.fittingRules.hRule4?C:l(x,L,a.hardBlank))||!a.fittingRules.hRule5?C:i(x,L,a.hardBlank))||!a.fittingRules.hRule6?C:(N=x,P=L,N===(M=a.hardBlank)&&P===M&&M))||s(x,L,a.hardBlank)}else d+=s(x,L,a.hardBlank)}p=$>=m?"":R.substring($,$+Math.max(0,m-$)),f[u]=h+d+p}return f}function h(e){let t=[],n;for(n=0;n<e;n++)t[n]="";return t}let d=function(e){return Math.max.apply(Math,e.map(function(e,t){return e.length}))};function p(e,t,n){return e.reduce(function(e,t){return c(e,t.fig,t.overlap,n)},h(t))}let g=function(e,t){let n=["hLayout","hRule1","hRule2","hRule3","hRule4","hRule5","hRule6"],r={},l;if("default"===e)for(l=0;l<n.length;l++)r[n[l]]=t.fittingRules[n[l]];else if("full"===e)r={hLayout:0,hRule1:!1,hRule2:!1,hRule3:!1,hRule4:!1,hRule5:!1,hRule6:!1};else if("fitted"===e)r={hLayout:1,hRule1:!1,hRule2:!1,hRule3:!1,hRule4:!1,hRule5:!1,hRule6:!1};else if("controlled smushing"===e)r={hLayout:3,hRule1:!0,hRule2:!0,hRule3:!0,hRule4:!0,hRule5:!0,hRule6:!0};else{if("universal smushing"!==e)return;r={hLayout:2,hRule1:!1,hRule2:!1,hRule3:!1,hRule4:!1,hRule5:!1,hRule6:!1}}return r},m=function(e,t){let n=["vLayout","vRule1","vRule2","vRule3","vRule4","vRule5"],r={},l;if("default"===e)for(l=0;l<n.length;l++)r[n[l]]=t.fittingRules[n[l]];else if("full"===e)r={vLayout:0,vRule1:!1,vRule2:!1,vRule3:!1,vRule4:!1,vRule5:!1};else if("fitted"===e)r={vLayout:1,vRule1:!1,vRule2:!1,vRule3:!1,vRule4:!1,vRule5:!1};else if("controlled smushing"===e)r={vLayout:3,vRule1:!0,vRule2:!0,vRule3:!0,vRule4:!0,vRule5:!0};else{if("universal smushing"!==e)return;r={vLayout:2,vRule1:!1,vRule2:!1,vRule3:!1,vRule4:!1,vRule5:!1}}return r},v=function(t,g,m){let v,R,y,b=(m=m.replace(/\r\n/g,"\n").replace(/\r/g,"\n")).split("\n"),x=[];for(R=b.length,v=0;v<R;v++)x=x.concat(function(e,t,$){let a,u,o=0,s,f,g,m=$.height,v=[],R,y,b=[],x,L,k,j,w;for(f=h(m),$.width>0&&$.whitespaceBreak&&(y={chars:[],overlap:o}),1===$.printDirection&&(e=e.split("").reverse().join("")),g=e.length,a=0;a<g;a++)if(L=(x=e.substring(a,a+1)).match(/\s/),u=t[x.charCodeAt(0)],j=null,u){if(0!==$.fittingRules.hLayout){for(s=0,o=1e4;s<$.height;s++)o=Math.min(o,function(e,t,$){let a,u,o,s;if(0===$.fittingRules.hLayout)return 0;let f,c=e.length,h=t.length,d=1,p=!1,g=!1;if(0===c)return 0;e:for(;d<=c;){let L=c-d;for(a=e.substring(L,L+d),u=t.substring(0,Math.min(d,h)),f=0;f<Math.min(d,h);f++)if(o=a.substring(f,f+1),s=u.substring(f,f+1)," "!==o&&" "!==s)if(1===$.fittingRules.hLayout){d-=1;break e}else if(2===$.fittingRules.hLayout){(o===$.hardBlank||s===$.hardBlank)&&(d-=1);break e}else{var m,v,R,y,b,x;if(p=!0,g=!1,!(g=(g=(g=(g=(g=(g=$.fittingRules.hRule1?(m=o,v=s,R=$.hardBlank,m===v&&m!==R&&m):g)||!$.fittingRules.hRule2?g:n(o,s,$.hardBlank))||!$.fittingRules.hRule3?g:r(o,s,$.hardBlank))||!$.fittingRules.hRule4?g:l(o,s,$.hardBlank))||!$.fittingRules.hRule5?g:i(o,s,$.hardBlank))||!$.fittingRules.hRule6?g:(y=o,b=s,y===(x=$.hardBlank)&&b===x&&x))){d-=1;break e}}if(p)break;d++}return Math.min(c,d)}(f[s],u[s],$));o=1e4===o?0:o}if($.width>0&&($.whitespaceBreak?(k=p(y.chars.concat([{fig:u,overlap:o}]),m,$),R=d(j=p(b.concat([{fig:k,overlap:y.overlap}]),m,$))):R=d(j=c(f,u,o,$)),R>=$.width&&a>0&&($.whitespaceBreak?(f=p(b.slice(0,-1),m,$),b.length>1&&(v.push(f),f=h(m)),b=[]):(v.push(f),f=h(m)))),$.width>0&&$.whitespaceBreak&&(L&&a!==g-1||y.chars.push({fig:u,overlap:o}),L||a===g-1)){for(w=null;;)if((R=d(j=p(y.chars,m,$)))>=$.width)y={chars:(w=function(e,t,n){let r={};for(let l=e.length;--l;){let i=p(e.slice(0,l),t,n);if(d(i)<=n.width){r.outputFigText=i,l<e.length?r.chars=e.slice(l):r.chars=[];break}}return r}(y.chars,m,$)).chars},v.push(w.outputFigText);else break;R>0&&(w?b.push({fig:j,overlap:1}):b.push({fig:j,overlap:y.overlap})),L&&(b.push({fig:u,overlap:o}),f=h(m)),a===g-1&&(f=p(b,m,$)),y={chars:[],overlap:o};continue}f=c(f,u,o,$)}return d(f)>0&&v.push(f),!0!==$.showHardBlanks&&v.forEach(function(e){for(g=e.length,s=0;s<g;s++)e[s]=e[s].replace(RegExp("\\"+$.hardBlank,"g")," ")}),v}(b[v],e[t],g));for(R=x.length,y=x[0],v=1;v<R;v++)y=function(e,t,n){let r,l=e[0].length,i=t[0].length;return l>i?f(t,l-i):i>l&&f(e,i-l),r=function(e,t,n){let r,l,i,s,f,c,h=e.length,d=e.length;t.length;let p=1;for(;p<=h;){for(r=e.slice(Math.max(0,d-p),d),i=(l=t.slice(0,Math.min(h,p))).length,c="",s=0;s<i;s++)if("end"===(f=function(e,t,n){if(0===n.fittingRules.vLayout)return"invalid";let r,l=Math.min(e.length,t.length),i,s,f=!1,c;if(0===l)return"invalid";for(r=0;r<l;r++)if(i=e.substring(r,r+1),s=t.substring(r,r+1)," "!==i&&" "!==s)if(1===n.fittingRules.vLayout)return"invalid";else{var h;if(2===n.fittingRules.vLayout)return"end";if(o(i,s)){f=f||!1;continue}if(c=!1,c=(c=(c=(c=n.fittingRules.vRule1?(h=i)===s&&h:c)||!n.fittingRules.vRule2?c:$(i,s))||!n.fittingRules.vRule3?c:a(i,s))||!n.fittingRules.vRule4?c:u(i,s),f=!0,!c)return"invalid"}return f?"end":"valid"}(r[s],l[s],n)))c=f;else if("invalid"===f){c=f;break}else""===c&&(c="valid");if("invalid"===c){p--;break}if("end"===c)break;"valid"===c&&p++}return Math.min(h,p)}(e,t,n),function(e,t,n,r){let l=e.length,i=t.length,f=e.slice(0,Math.max(0,l-n)),c=e.slice(Math.max(0,l-n),l),h=t.slice(0,Math.min(n,i)),d,p,g,m=[];for(p=c.length,d=0;d<p;d++)g=d>=i?c[d]:function(e,t,n){let r,l=Math.min(e.length,t.length),i,f,c="",h;for(r=0;r<l;r++){var d;i=e.substring(r,r+1),f=t.substring(r,r+1)," "!==i&&" "!==f?1===n.fittingRules.vLayout||2===n.fittingRules.vLayout?c+=s(i,f):(h=!1,c+=h=(h=(h=(h=(h=n.fittingRules.vRule5?o(i,f):h)||!n.fittingRules.vRule1?h:(d=i)===f&&d)||!n.fittingRules.vRule2?h:$(i,f))||!n.fittingRules.vRule3?h:a(i,f))||!n.fittingRules.vRule4?h:u(i,f)):c+=s(i,f)}return c}(c[d],h[d],r),m.push(g);return[].concat(f,m,t.slice(Math.min(n,i),i))}(e,t,r,n)}(y,x[v],g);return y?y.join("\n"):""};function R(e,t){let n=JSON.parse(JSON.stringify(e)),r,l;if(void 0!==t.horizontalLayout)for(l in r=g(t.horizontalLayout,e))r.hasOwnProperty(l)&&(n.fittingRules[l]=r[l]);if(void 0!==t.verticalLayout)for(l in r=m(t.verticalLayout,e))r.hasOwnProperty(l)&&(n.fittingRules[l]=r[l]);return n.printDirection=void 0!==t.printDirection?t.printDirection:e.printDirection,n.showHardBlanks=t.showHardBlanks||!1,n.width=t.width||-1,n.whitespaceBreak=t.whitespaceBreak||!1,n}let y=function(e,t,n){return y.text(e,t,n)};return y.text=async function(e,n,r){let l="";return e+="","function"==typeof arguments[1]&&(r=n,(n={}).font=t.font),"string"==typeof n?(l=n,n={}):l=(n=n||{}).font||t.font,await new Promise((t,i)=>{y.loadFont(l,function($,a){if($){i($),r&&r($);return}let u=v(l,R(a,n),e);t(u),r&&r(null,u)})})},y.textSync=function(e,n){let r="";e+="","string"==typeof n?(r=n,n={}):r=(n=n||{}).font||t.font;var l=R(y.loadFontSync(r),n);return v(r,l,e)},y.metadata=function(t,n){return t+="",new Promise(function(r,l){y.loadFont(t,function(i,$){if(i){n&&n(i),l(i);return}n&&n(null,$,e[t].comment),r([$,e[t].comment])})})},y.defaults=function(e){if("object"==typeof e&&null!==e)for(var n in e)e.hasOwnProperty(n)&&(t[n]=e[n]);return JSON.parse(JSON.stringify(t))},y.parseFont=function(t,n){n=n.replace(/\r\n/g,"\n").replace(/\r/g,"\n"),e[t]={};var r=n.split("\n"),l=r.splice(0,1)[0].split(" "),i=e[t],$={};if($.hardBlank=l[0].substr(5,1),$.height=parseInt(l[1],10),$.baseline=parseInt(l[2],10),$.maxLength=parseInt(l[3],10),$.oldLayout=parseInt(l[4],10),$.numCommentLines=parseInt(l[5],10),$.printDirection=l.length>=6?parseInt(l[6],10):0,$.fullLayout=l.length>=7?parseInt(l[7],10):null,$.codeTagCount=l.length>=8?parseInt(l[8],10):null,$.fittingRules=function(e,t){let n,r,l,i,$={},a=[[16384,"vLayout",2],[8192,"vLayout",1],[4096,"vRule5",!0],[2048,"vRule4",!0],[1024,"vRule3",!0],[512,"vRule2",!0],[256,"vRule1",!0],[128,"hLayout",2],[64,"hLayout",1],[32,"hRule6",!0],[16,"hRule5",!0],[8,"hRule4",!0],[4,"hRule3",!0],[2,"hRule2",!0],[1,"hRule1",!0]];for(n=null!==t?t:e,r=0,l=a.length;r<l;)n>=(i=a[r])[0]?(n-=i[0],$[i[1]]=void 0===$[i[1]]?i[2]:$[i[1]]):"vLayout"!==i[1]&&"hLayout"!==i[1]&&($[i[1]]=!1),r++;return void 0===$.hLayout?0===e?$.hLayout=1:-1===e?$.hLayout=0:$.hRule1||$.hRule2||$.hRule3||$.hRule4||$.hRule5||$.hRule6?$.hLayout=3:$.hLayout=2:2===$.hLayout&&($.hRule1||$.hRule2||$.hRule3||$.hRule4||$.hRule5||$.hRule6)&&($.hLayout=3),void 0===$.vLayout?$.vRule1||$.vRule2||$.vRule3||$.vRule4||$.vRule5?$.vLayout=3:$.vLayout=0:2===$.vLayout&&($.vRule1||$.vRule2||$.vRule3||$.vRule4||$.vRule5)&&($.vLayout=3),$}($.oldLayout,$.fullLayout),i.options=$,1!==$.hardBlank.length||isNaN($.height)||isNaN($.baseline)||isNaN($.maxLength)||isNaN($.oldLayout)||isNaN($.numCommentLines))throw Error("FIGlet header contains invalid values.");let a=[],u;for(u=32;u<=126;u++)a.push(u);if(a=a.concat(196,214,220,228,246,252,223),r.length<$.numCommentLines+$.height*a.length)throw Error("FIGlet file is missing data.");let o,s,f=!1;for(i.comment=r.splice(0,$.numCommentLines).join("\n"),i.numChars=0;r.length>0&&i.numChars<a.length;){for(o=a[i.numChars],i[o]=r.splice(0,$.height),u=0;u<$.height;u++)void 0===i[o][u]?i[o][u]="":(s=RegExp("\\"+i[o][u].substr(i[o][u].length-1,1)+"+$"),i[o][u]=i[o][u].replace(s,""));i.numChars++}for(;r.length>0;){if(o=r.splice(0,1)[0].split(" ")[0],/^0[xX][0-9a-fA-F]+$/.test(o))o=parseInt(o,16);else if(/^0[0-7]+$/.test(o))o=parseInt(o,8);else if(/^[0-9]+$/.test(o))o=parseInt(o,10);else if(/^-0[xX][0-9a-fA-F]+$/.test(o))o=parseInt(o,16);else{if(""===o)break;console.log("Invalid data:"+o),f=!0;break}for(i[o]=r.splice(0,$.height),u=0;u<$.height;u++)void 0===i[o][u]?i[o][u]="":(s=RegExp("\\"+i[o][u].substr(i[o][u].length-1,1)+"+$"),i[o][u]=i[o][u].replace(s,""));i.numChars++}if(!0===f)throw Error("Error parsing data.");return $},y.loadFont=function(n,r){if(e[n])return r&&r(null,e[n].options),Promise.resolve();if("function"!=typeof fetch)throw console.error("figlet.js requires the fetch API or a fetch polyfill such as https://cdnjs.com/libraries/fetch"),Error("fetch is required for figlet.js to work.");return fetch(t.fontPath+"/"+n+".flf").then(function(e){if(e.ok)return e.text();throw console.log("Unexpected response",e),Error("Network response was not ok.")}).then(function(e){r&&r(null,y.parseFont(n,e))}).catch(r)},y.loadFontSync=function(t){if(e[t])return e[t].options;throw Error("synchronous font loading is not implemented for the browser")},y.preloadFonts=function(e,n){let r=[];return e.reduce(function(e,n){return e.then(function(){return fetch(t.fontPath+"/"+n+".flf").then(e=>e.text()).then(function(e){r.push(e)})})},Promise.resolve()).then(function(t){for(var l in e)e.hasOwnProperty(l)&&y.parseFont(e[l],r[l]);n&&n()})},y.figFonts=e,y})();void 0!==t.exports&&(t.exports=r)},67220,(e,t,n)=>{e.i(79341),Object.defineProperty(n,"__esModule",{value:!0});var r={default:function(){return m},useLinkStatus:function(){return R}};for(var l in r)Object.defineProperty(n,l,{enumerable:!0,get:r[l]});let i=e.r(56421),$=e.r(45500),a=i._(e.r(5077)),u=e.r(593),o=e.r(39791),s=e.r(51429),f=e.r(10601),c=e.r(55252),h=e.r(20103),d=e.r(40816),p=e.r(77980),g=e.r(3293);function m(t){var n;let r,l,i,[m,R]=(0,a.useOptimistic)(d.IDLE_LINK_STATUS),y=(0,a.useRef)(null),{href:b,as:x,children:L,prefetch:k=null,passHref:j,replace:w,shallow:N,scroll:P,onClick:M,onMouseEnter:C,onTouchStart:E,legacyBehavior:O=!1,onNavigate:B,transitionTypes:S,ref:F,unstable_dynamicOnHover:_,...I}=t;r=L,O&&("string"==typeof r||"number"==typeof r)&&(r=(0,$.jsx)("a",{children:r}));let T=a.default.useContext(o.AppRouterContext),A=!1!==k,U=!1===k?"none":!0===k?"full":"auto",D="none"!==U?"auto"===U?g.FetchStrategy.PPR:g.FetchStrategy.Full:g.FetchStrategy.PPR,z="string"==typeof(n=x||b)?n:(0,u.formatUrl)(n);if(O){if(r?.$$typeof===Symbol.for("react.lazy"))throw Error("`<Link legacyBehavior>` received a direct child that is either a Server Component, or JSX that was loaded with React.lazy(). This is not supported. Either remove legacyBehavior, or make the direct child a Client Component that renders the Link's `<a>` tag.");l=a.default.Children.only(r)}let K=O?l&&"object"==typeof l&&l.ref:F,q,J=a.default.useCallback(e=>(null!==T&&(y.current=(0,d.mountLinkInstance)(e,z,T,D,A,R,q)),()=>{y.current&&((0,d.unmountLinkForCurrentNavigation)(y.current),y.current=null),(0,d.unmountPrefetchableInstance)(e)}),[A,z,T,D,R,q]),X={ref:(0,s.useMergedRef)(J,K),onClick(t){O||"function"!=typeof M||M(t),O&&l.props&&"function"==typeof l.props.onClick&&l.props.onClick(t),!T||t.defaultPrevented||function(t,n,r,l,i,$,a,u="none"){if("u">typeof window){let o,{nodeName:s}=t.currentTarget;if("A"===s.toUpperCase()&&((o=t.currentTarget.getAttribute("target"))&&"_self"!==o||t.metaKey||t.ctrlKey||t.shiftKey||t.altKey||t.nativeEvent&&2===t.nativeEvent.which)||t.currentTarget.hasAttribute("download"))return;if(!(0,p.isLocalURL)(n)){l&&(t.preventDefault(),location.replace(n));return}if(t.preventDefault(),$){let e=!1;if($({preventDefault:()=>{e=!0}}),e)return}let{navigate:f}=e.r(29077);f(n,l?"replace":"push",!1===i?h.ScrollBehavior.NoScroll:h.ScrollBehavior.Default,r.current,a,u)}}(t,z,y,w,P,B,S,U)},onMouseEnter(e){O||"function"!=typeof C||C(e),O&&l.props&&"function"==typeof l.props.onMouseEnter&&l.props.onMouseEnter(e),T&&A&&(0,d.onNavigationIntent)(e.currentTarget,!0===_)},onTouchStart:function(e){O||"function"!=typeof E||E(e),O&&l.props&&"function"==typeof l.props.onTouchStart&&l.props.onTouchStart(e),T&&A&&(0,d.onNavigationIntent)(e.currentTarget,!0===_)}};return(0,f.isAbsoluteUrl)(z)?X.href=z:O&&!j&&("a"!==l.type||"href"in l.props)||(X.href=(0,c.addBasePath)(z)),i=O?a.default.cloneElement(l,X):(0,$.jsx)("a",{...I,...X,children:r}),(0,$.jsx)(v.Provider,{value:m,children:i})}let v=(0,a.createContext)(d.IDLE_LINK_STATUS),R=()=>(0,a.useContext)(v);("function"==typeof n.default||"object"==typeof n.default&&null!==n.default)&&void 0===n.default.__esModule&&(Object.defineProperty(n.default,"__esModule",{value:!0}),Object.assign(n.default,n),t.exports=n.default)},51429,(e,t,n)=>{Object.defineProperty(n,"__esModule",{value:!0}),Object.defineProperty(n,"useMergedRef",{enumerable:!0,get:function(){return l}});let r=e.r(5077);function l(e,t){let n=(0,r.useRef)(null),l=(0,r.useRef)(null);return(0,r.useCallback)(r=>{if(null===r){let e=n.current;e&&(n.current=null,e());let t=l.current;t&&(l.current=null,t())}else e&&(n.current=i(e,r)),t&&(l.current=i(t,r))},[e,t])}function i(e,t){if("function"!=typeof e)return e.current=t,()=>{e.current=null};{let n=e(t);return"function"==typeof n?n:()=>e(null)}}("function"==typeof n.default||"object"==typeof n.default&&null!==n.default)&&void 0===n.default.__esModule&&(Object.defineProperty(n.default,"__esModule",{value:!0}),Object.assign(n.default,n),t.exports=n.default)},593,(e,t,n)=>{e.i(79341),Object.defineProperty(n,"__esModule",{value:!0});var r={formatUrl:function(){return a},formatWithValidation:function(){return o},urlObjectKeys:function(){return u}};for(var l in r)Object.defineProperty(n,l,{enumerable:!0,get:r[l]});let i=e.r(56421)._(e.r(64868)),$=/https?|ftp|gopher|file/;function a(e){let{auth:t,hostname:n}=e,r=e.protocol||"",l=e.pathname||"",a=e.hash||"",u=e.query||"",o=!1;t=t?encodeURIComponent(t).replace(/%3A/i,":")+"@":"",e.host?o=t+e.host:n&&(o=t+(~n.indexOf(":")?`[${n}]`:n),e.port&&(o+=":"+e.port)),u&&"object"==typeof u&&(u=String(i.urlQueryToSearchParams(u)));let s=e.search||u&&`?${u}`||"";return r&&!r.endsWith(":")&&(r+=":"),e.slashes||(!r||$.test(r))&&!1!==o?(o="//"+(o||""),l&&"/"!==l[0]&&(l="/"+l)):o||(o=""),a&&"#"!==a[0]&&(a="#"+a),s&&"?"!==s[0]&&(s="?"+s),l=l.replace(/[?#]/g,encodeURIComponent),s=s.replace("#","%23"),`${r}${o}${l}${s}${a}`}let u=["auth","hash","host","hostname","href","path","pathname","port","protocol","query","search","slashes"];function o(e){return a(e)}},77980,(e,t,n)=>{Object.defineProperty(n,"__esModule",{value:!0}),Object.defineProperty(n,"isLocalURL",{enumerable:!0,get:function(){return i}});let r=e.r(10601),l=e.r(53129);function i(e){if(!(0,r.isAbsoluteUrl)(e))return!0;try{let t=(0,r.getLocationOrigin)(),n=new URL(e,t);return n.origin===t&&(0,l.hasBasePath)(n.pathname)}catch(e){return!1}}},10601,(e,t,n)=>{e.i(79341),Object.defineProperty(n,"__esModule",{value:!0});var r={DecodeError:function(){return m},MiddlewareNotFoundError:function(){return b},MissingStaticPage:function(){return y},NormalizeError:function(){return v},PageNotFoundError:function(){return R},SP:function(){return p},ST:function(){return g},WEB_VITALS:function(){return i},execOnce:function(){return $},getDisplayName:function(){return f},getLocationOrigin:function(){return o},getURL:function(){return s},isAbsoluteUrl:function(){return u},isResSent:function(){return c},loadGetInitialProps:function(){return d},normalizeRepeatedSlashes:function(){return h},stringifyError:function(){return x}};for(var l in r)Object.defineProperty(n,l,{enumerable:!0,get:r[l]});let i=["CLS","FCP","INP","LCP","TTFB"];function $(e){let t,n=!1;return(...r)=>(n||(n=!0,t=e(...r)),t)}let a=/^[a-zA-Z][a-zA-Z\d+\-.]*?:/,u=e=>{let t=e.charCodeAt(0);return!!(t>=65&&t<=90||t>=97&&t<=122)&&a.test(e)};function o(){let{protocol:e,hostname:t,port:n}=window.location;return`${e}//${t}${n?":"+n:""}`}function s(){let{href:e}=window.location,t=o();return e.substring(t.length)}function f(e){return"string"==typeof e?e:e.displayName||e.name||"Unknown"}function c(e){return e.finished||e.headersSent}function h(e){let t=e.split("?");return t[0].replace(/\\/g,"/").replace(/\/\/+/g,"/")+(t[1]?`?${t.slice(1).join("?")}`:"")}async function d(e,t){let n=t.res||t.ctx&&t.ctx.res;if(!e.getInitialProps)return t.ctx&&t.Component?{pageProps:await d(t.Component,t.ctx)}:{};let r=await e.getInitialProps(t);if(n&&c(n))return r;if(!r)throw Error(`"${f(e)}.getInitialProps()" should resolve to an object. But found "${r}" instead.`);return r}let p="u">typeof performance,g=p&&["mark","measure","getEntriesByName"].every(e=>"function"==typeof performance[e]);class m extends Error{}class v extends Error{}class R extends Error{constructor(e){super(),this.code="ENOENT",this.name="PageNotFoundError",this.message=`Cannot find module for page: ${e}`}}class y extends Error{constructor(e,t){super(),this.message=`Failed to load static file for page: ${e} ${t}`}}class b extends Error{constructor(){super(),this.code="ENOENT",this.message="Cannot find the middleware module"}}function x(e){return JSON.stringify({message:e.message,stack:e.stack})}},19206,e=>{var t=e.i(45500),n=e.i(77183);let r=`flf2a$ 7 7 20 -1 3 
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
`;var l=e.i(5077);n.default.parseFont("Banner3",r);let i="#%&@$*+=?<>/\\|",$=e=>n.default.textSync(e||" ",{font:"Banner3"}).replace(/[ \t]+$/gm,"").replace(/\n+$/,"");e.s(["Bar",0,function({pct:e,width:n=24}){let r=Math.round(Math.max(0,Math.min(100,e))/100*n);return(0,t.jsxs)("span",{className:"bar-text",role:"progressbar","aria-valuenow":e,"aria-valuemin":0,"aria-valuemax":100,children:["[",(0,t.jsx)("span",{className:"bar-on",children:"#".repeat(r)}),(0,t.jsx)("span",{className:"bar-off",children:"-".repeat(n-r)}),"]"]})},"Box",0,function({title:e,children:n,className:r="",tone:l}){return(0,t.jsxs)("section",{className:`box ${"ink"===l?"box-ink":""} ${r}`,children:[(0,t.jsxs)("div",{className:"box-rule","aria-hidden":!e,children:[(0,t.jsx)("span",{children:"+--"}),e?(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("span",{children:"[ "}),(0,t.jsx)("span",{className:"box-title",children:e}),(0,t.jsx)("span",{children:" ]"})]}):null,(0,t.jsx)("span",{className:"box-fill"}),(0,t.jsx)("span",{children:"+"})]}),(0,t.jsx)("div",{className:"box-body",children:n}),(0,t.jsxs)("div",{className:"box-rule","aria-hidden":"true",children:[(0,t.jsx)("span",{children:"+"}),(0,t.jsx)("span",{className:"box-fill"}),(0,t.jsx)("span",{children:"+"})]})]})},"Figlet",0,function({text:e,max:n=18,cols:r,className:a=""}){let u=$(e),[o,s]=(0,l.useState)(u),f=(0,l.useRef)(null),[c,h]=(0,l.useState)(n);return(0,l.useEffect)(()=>{if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return s(u);let e=Math.max(...u.split("\n").map(e=>e.length)),t=performance.now(),n=0,r=$=>{let a=Math.min(1,($-t)/360),o=a*(e+6);s(u.split("\n").map(e=>[...e].map((e,t)=>" "===e||t<o-6?e:t<o?i[(7*t+n)%i.length]:" ").join("")).join("\n")),n++,a<1&&(l=requestAnimationFrame(r))},l=requestAnimationFrame(r);return()=>cancelAnimationFrame(l)},[u]),(0,l.useLayoutEffect)(()=>{let e=f.current;if(!e)return;let t=()=>{let t=r??Math.max(1,...u.split("\n").map(e=>e.length));h(Math.max(4,Math.min(n,e.clientWidth/(.6*t))))};t();let l=new ResizeObserver(t);return l.observe(e),()=>l.disconnect()},[u,n,r]),(0,t.jsx)("pre",{ref:f,className:`figlet ${a}`,style:{fontSize:c},"aria-label":e,children:o})},"figletCols",0,e=>Math.max(1,...$(e).split("\n").map(e=>e.length))],19206)},84834,e=>{var t=e.i(45500),n=e.i(67220),r=e.i(74438),l=e.i(5077),i=e.i(75379),$=e.i(3603);let a=[{href:"/",label:"Launch"},{href:"/coins",label:"Coins"},{href:"/fees",label:"Fees"}];function u(){let{address:e,wallet:n,openPicker:r,disconnect:a,connecting:u}=(0,$.useWallet)(),[o,s]=(0,l.useState)(!1),f=(0,l.useRef)(null);return((0,l.useEffect)(()=>{if(!o)return;let e=e=>!f.current?.contains(e.target)&&s(!1),t=e=>"Escape"===e.key&&s(!1);return document.addEventListener("mousedown",e),window.addEventListener("keydown",t),()=>{document.removeEventListener("mousedown",e),window.removeEventListener("keydown",t)}},[o]),e)?(0,t.jsxs)("div",{className:"menu",ref:f,children:[(0,t.jsxs)("button",{type:"button",className:"btn","aria-expanded":o,onClick:()=>s(e=>!e),children:[n?(0,t.jsx)("img",{src:n.icon,alt:"",width:16,height:16}):null,(0,i.r)(e)]}),o?(0,t.jsxs)("div",{className:"menu-pop",role:"menu",children:[(0,t.jsx)("p",{className:"mono small",children:e}),(0,t.jsx)("button",{type:"button",role:"menuitem",onClick:()=>void navigator.clipboard?.writeText(e).then(()=>s(!1)),children:"Copy the address"}),(0,t.jsx)("button",{type:"button",role:"menuitem",onClick:()=>(r(),s(!1)),children:"Change the wallet"}),(0,t.jsx)("button",{type:"button",role:"menuitem",onClick:()=>(a(),s(!1)),children:"Disconnect"})]}):null]}):(0,t.jsx)("button",{type:"button",className:"btn",onClick:r,disabled:u,children:u?"Connecting":"Connect"})}e.s(["Nav",0,function(){let e=(0,r.usePathname)();return(0,t.jsx)("header",{className:"nav",children:(0,t.jsxs)("div",{className:"nav-in",children:[(0,t.jsxs)(n.default,{href:"/",className:"mark cursor","aria-label":"Ticker",children:[(0,t.jsx)("span",{children:"ticker"}),(0,t.jsx)("span",{className:"mark-slash","aria-hidden":"true",children:"/"}),(0,t.jsx)("span",{children:"pair"})]}),(0,t.jsx)("nav",{className:"nav-links","aria-label":"Pages",children:a.map(r=>(0,t.jsx)(n.default,{href:r.href,"aria-current":e===r.href?"page":void 0,children:r.label.toLowerCase()},r.href))}),(0,t.jsx)(u,{})]})})}])},34453,e=>{var t=e.i(79341);let n="?cluster=devnet",r={name:"devnet",chain:"solana:devnet",platformId:t.default.env.NEXT_PUBLIC_PLATFORM_ID??"",platformLut:t.default.env.NEXT_PUBLIC_PLATFORM_LUT??"",tx:e=>`https://solscan.io/tx/${e}${n}`,account:e=>`https://solscan.io/account/${e}${n}`,token:e=>`https://solscan.io/token/${e}${n}`,gmgn:e=>`https://gmgn.ai/sol/token/${e}`,raydium:e=>`https://raydium.io/launchpad/token/?mint=${e}`,jupiter:e=>`https://jup.ag/swap/SOL-${e}`};e.s(["f",0,r])},75379,e=>{e.s(["H",0,e=>null==e?"":`$${Intl.NumberFormat("en-US",{notation:"compact",maximumFractionDigits:1}).format(e)}`,"r",0,e=>`${e.slice(0,4)}–${e.slice(-4)}`,"D",0,e=>null==e?"":e>=1?`$${e.toLocaleString("en-US",{maximumFractionDigits:2})}`:`$${e.toPrecision(3)}`])}],74438,(e,t,n)=>{t.exports=e.r(40187)}]);