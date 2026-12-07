(()=>{var pm=0,Xu=1,mm=2;var Hr=1,gm=2,Fa=3,us=0,Ln=1,Nn=2,Gr=0,Oa=1,fs=2,qu=3,Yu=4,xm=5;var Vr=100,_m=101,ym=102,Mm=103,vm=104,Sm=200,bm=201,Em=202,Tm=203,Ku=204,$u=205,wm=206,Am=207,Rm=208,Cm=209,Im=210,Pm=211,Lm=212,Nm=213,Dm=214,ac=0,oc=1,lc=2,Ma=3,cc=4,hc=5,uc=6,fc=7,Zu=0,Um=1,Fm=2,ds=0,Ju=1,ju=2,Qu=3,Zo=4,ef=5,tf=6,nf=7,Nu="attached",Om="detached",sf=300,Wr=301,za=302,Pc=303,Lc=304,Ki=1e3,Pi=1001,va=1002,an=1003,Nc=1004;var Xr=1005;var Mn=1006,Ba=1007;var Di=1008;var hi=1009,rf=1010,af=1011,ka=1012,Dc=1013,Ji=1014,Mi=1015,ji=1016,Uc=1017,Fc=1018,qr=1020,of=35902,lf=35899,cf=1021,hf=1022,Ui=1023,Rs=1026,Fs=1027,Oc=1028,zc=1029,sr=1030,Bc=1031;var kc=1033,Jo=33776,jo=33777,Qo=33778,el=33779,Hc=35840,Gc=35841,Vc=35842,Wc=35843,Xc=36196,qc=37492,Yc=37496,Kc=37488,$c=37489,tl=37490,Zc=37491,Jc=37808,jc=37809,Qc=37810,eh=37811,th=37812,nh=37813,ih=37814,sh=37815,rh=37816,ah=37817,oh=37818,lh=37819,ch=37820,hh=37821,uh=36492,fh=36494,dh=36495,ph=36283,mh=36284,nl=36285,gh=36286;var Cr=2300,Ir=2301,sc=2302,Du=2303,Uu=2400,Fu=2401,Ou=2402,zm=2500;var uf=0,il=1,Ha=2,Bm=3200;var xh=0,km=1,Os="",Gt="srgb",ei="srgb-linear",Eo="linear",Ct="srgb";var rc=7680;var Hm=519,Gm=512,Vm=513,Wm=514,ff=515,Xm=516,qm=517,df=518,pf=519,mf=35044;var gf="300 es",Li=2e3,Sa=2001;function rx(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function ax(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}function ba(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function Ym(){let n=ba("canvas");return n.style.display="block",n}var Rp={},Ea=null;function To(...n){let e="THREE."+n.shift();Ea?Ea("log",e,...n):console.log(e,...n)}function Km(n){let e=n[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=n[1];t&&t.isStackTrace?n[0]+=" "+t.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function Oe(...n){n=Km(n);let e="THREE."+n.shift();if(Ea)Ea("warn",e,...n);else{let t=n[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...n)}}function qe(...n){n=Km(n);let e="THREE."+n.shift();if(Ea)Ea("error",e,...n);else{let t=n[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...n)}}function Rr(...n){let e=n.join(" ");e in Rp||(Rp[e]=!0,Oe(...n))}function $m(n,e,t){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:i()}}setTimeout(r,t)})}var Zm={[ac]:ac,[lc]:uc,[cc]:cc,[Ma]:hc,[oc]:oc,[uc]:lc,[fc]:fc,[hc]:Ma},os=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){let i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){let i=this._listeners;if(i===void 0)return;let s=i[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let i=t[e.type];if(i!==void 0){e.target=this;let s=i.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},qn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Cp=1234567,So=Math.PI/180,Pr=180/Math.PI;function ps(){let n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(qn[n&255]+qn[n>>8&255]+qn[n>>16&255]+qn[n>>24&255]+"-"+qn[e&255]+qn[e>>8&255]+"-"+qn[e>>16&15|64]+qn[e>>24&255]+"-"+qn[t&63|128]+qn[t>>8&255]+"-"+qn[t>>16&255]+qn[t>>24&255]+qn[i&255]+qn[i>>8&255]+qn[i>>16&255]+qn[i>>24&255]).toLowerCase()}function ut(n,e,t){return Math.max(e,Math.min(t,n))}function xf(n,e){return(n%e+e)%e}function ox(n,e,t,i,s){return i+(n-e)*(s-i)/(t-e)}function lx(n,e,t){return n!==e?(t-n)/(e-n):0}function bo(n,e,t){return(1-t)*n+t*e}function cx(n,e,t,i){return bo(n,e,1-Math.exp(-t*i))}function hx(n,e=1){return e-Math.abs(xf(n,e*2)-e)}function ux(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*(3-2*n))}function fx(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*n*(n*(n*6-15)+10))}function dx(n,e){return n+Math.floor(Math.random()*(e-n+1))}function px(n,e){return n+Math.random()*(e-n)}function mx(n){return n*(.5-Math.random())}function gx(n){n!==void 0&&(Cp=n);let e=Cp+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function xx(n){return n*So}function _x(n){return n*Pr}function yx(n){return n>0&&Number.isInteger(n)&&2**Math.round(Math.log2(n))===n}function Mx(n){return Math.pow(2,Math.ceil(Math.log(n)/Math.LN2))}function _f(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function vx(n,e,t,i,s){let r=Math.cos,a=Math.sin,o=r(t/2),l=a(t/2),c=r((e+i)/2),h=a((e+i)/2),u=r((e-i)/2),f=a((e-i)/2),d=r((i-e)/2),m=a((i-e)/2);switch(s){case"XYX":n.set(o*h,l*u,l*f,o*c);break;case"YZY":n.set(l*f,o*h,l*u,o*c);break;case"ZXZ":n.set(l*u,l*f,o*h,o*c);break;case"XZX":n.set(o*h,l*m,l*d,o*c);break;case"YXY":n.set(l*d,o*h,l*m,o*c);break;case"ZYZ":n.set(l*m,l*d,o*h,o*c);break;default:Oe("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function _h(n){switch(n.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function yf(n,e){if(e.constructor===Float32Array)return n;let t=_h(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(n/t,-1)}function Mf(n,e){if(e.constructor===Float32Array)return n;let t=_h(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(n*t)}var yh={DEG2RAD:So,RAD2DEG:Pr,generateUUID:ps,clamp:ut,euclideanModulo:xf,mapLinear:ox,inverseLerp:lx,lerp:bo,damp:cx,pingpong:hx,smoothstep:ux,smootherstep:fx,randInt:dx,randFloat:px,randFloatSpread:mx,seededRandom:gx,degToRad:xx,radToDeg:_x,isPowerOfTwo:yx,ceilPowerOfTwo:Mx,floorPowerOfTwo:_f,setQuaternionFromProperEuler:vx,normalize:Mf,denormalize:yf},Tf=class Tf{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,i=this.y,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6],this.y=s[1]*t+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=ut(this.x,e.x,t.x),this.y=ut(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=ut(this.x,e,t),this.y=ut(this.y,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(ut(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(ut(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let i=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*i-a*s+e.x,this.y=r*s+a*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Tf.prototype.isVector2=!0;var je=Tf,ti=class{constructor(e=0,t=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=s}static slerpFlat(e,t,i,s,r,a,o){let l=i[s+0],c=i[s+1],h=i[s+2],u=i[s+3],f=r[a+0],d=r[a+1],m=r[a+2],_=r[a+3];if(u!==_||l!==f||c!==d||h!==m){let p=l*f+c*d+h*m+u*_;p<0&&(f=-f,d=-d,m=-m,_=-_,p=-p);let g=1-o;if(p<.9995){let y=Math.acos(p),S=Math.sin(y);g=Math.sin(g*y)/S,o=Math.sin(o*y)/S,l=l*g+f*o,c=c*g+d*o,h=h*g+m*o,u=u*g+_*o}else{l=l*g+f*o,c=c*g+d*o,h=h*g+m*o,u=u*g+_*o;let y=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=y,c*=y,h*=y,u*=y}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,i,s,r,a){let o=i[s],l=i[s+1],c=i[s+2],h=i[s+3],u=r[a],f=r[a+1],d=r[a+2],m=r[a+3];return e[t]=o*m+h*u+l*d-c*f,e[t+1]=l*m+h*f+c*u-o*d,e[t+2]=c*m+h*d+o*f-l*u,e[t+3]=h*m-o*u-l*f-c*d,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,s){return this._x=e,this._y=t,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let i=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(i/2),h=o(s/2),u=o(r/2),f=l(i/2),d=l(s/2),m=l(r/2);switch(a){case"XYZ":this._x=f*h*u+c*d*m,this._y=c*d*u-f*h*m,this._z=c*h*m+f*d*u,this._w=c*h*u-f*d*m;break;case"YXZ":this._x=f*h*u+c*d*m,this._y=c*d*u-f*h*m,this._z=c*h*m-f*d*u,this._w=c*h*u+f*d*m;break;case"ZXY":this._x=f*h*u-c*d*m,this._y=c*d*u+f*h*m,this._z=c*h*m+f*d*u,this._w=c*h*u-f*d*m;break;case"ZYX":this._x=f*h*u-c*d*m,this._y=c*d*u+f*h*m,this._z=c*h*m-f*d*u,this._w=c*h*u+f*d*m;break;case"YZX":this._x=f*h*u+c*d*m,this._y=c*d*u+f*h*m,this._z=c*h*m-f*d*u,this._w=c*h*u-f*d*m;break;case"XZY":this._x=f*h*u-c*d*m,this._y=c*d*u-f*h*m,this._z=c*h*m+f*d*u,this._w=c*h*u+f*d*m;break;default:Oe("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let i=t/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,i=t[0],s=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],h=t[6],u=t[10],f=i+o+u;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(h-l)*d,this._y=(r-c)*d,this._z=(a-s)*d}else if(i>o&&i>u){let d=2*Math.sqrt(1+i-o-u);this._w=(h-l)/d,this._x=.25*d,this._y=(s+a)/d,this._z=(r+c)/d}else if(o>u){let d=2*Math.sqrt(1+o-i-u);this._w=(r-c)/d,this._x=(s+a)/d,this._y=.25*d,this._z=(l+h)/d}else{let d=2*Math.sqrt(1+u-i-o);this._w=(a-s)/d,this._x=(r+c)/d,this._y=(l+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(ut(this.dot(e),-1,1)))}rotateTowards(e,t){let i=this.angleTo(e);if(i===0)return this;let s=Math.min(1,t/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let i=e._x,s=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,h=t._w;return this._x=i*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-i*c,this._z=r*h+a*c+i*l-s*o,this._w=a*h-i*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){let i=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(i=-i,s=-s,r=-r,a=-a,o=-o);let l=1-t;if(o<.9995){let c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,t=Math.sin(t*c)/h,this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this._onChangeCallback()}else this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},wf=class wf{constructor(e=0,t=0,i=0){this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Ip.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Ip.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6]*s,this.y=r[1]*t+r[4]*i+r[7]*s,this.z=r[2]*t+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*i+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*i+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*i+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,i=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*i),h=2*(o*t-r*s),u=2*(r*i-a*t);return this.x=t+l*c+a*u-o*h,this.y=i+l*h+o*c-r*u,this.z=s+l*u+r*h-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*s,this.y=r[1]*t+r[5]*i+r[9]*s,this.z=r[2]*t+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=ut(this.x,e.x,t.x),this.y=ut(this.y,e.y,t.y),this.z=ut(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=ut(this.x,e,t),this.y=ut(this.y,e,t),this.z=ut(this.z,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(ut(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let i=e.x,s=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=s*l-r*o,this.y=r*a-i*l,this.z=i*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return cu.copy(this).projectOnVector(e),this.sub(cu)}reflect(e){return this.sub(cu.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(ut(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return t*t+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){let s=Math.sin(t)*e;return this.x=s*Math.sin(i),this.y=Math.cos(t)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};wf.prototype.isVector3=!0;var F=wf,cu=new F,Ip=new ti,Af=class Af{constructor(e,t,i,s,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,l,c)}set(e,t,i,s,r,a,o,l,c){let h=this.elements;return h[0]=e,h[1]=s,h[2]=o,h[3]=t,h[4]=r,h[5]=l,h[6]=i,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],h=i[4],u=i[7],f=i[2],d=i[5],m=i[8],_=s[0],p=s[3],g=s[6],y=s[1],S=s[4],M=s[7],A=s[2],w=s[5],x=s[8];return r[0]=a*_+o*y+l*A,r[3]=a*p+o*S+l*w,r[6]=a*g+o*M+l*x,r[1]=c*_+h*y+u*A,r[4]=c*p+h*S+u*w,r[7]=c*g+h*M+u*x,r[2]=f*_+d*y+m*A,r[5]=f*p+d*S+m*w,r[8]=f*g+d*M+m*x,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8];return t*a*h-t*o*c-i*r*h+i*o*l+s*r*c-s*a*l}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=h*a-o*c,f=o*l-h*r,d=c*r-a*l,m=t*u+i*f+s*d;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let _=1/m;return e[0]=u*_,e[1]=(s*c-h*i)*_,e[2]=(o*i-s*a)*_,e[3]=f*_,e[4]=(h*t-s*l)*_,e[5]=(s*r-o*t)*_,e[6]=d*_,e[7]=(i*l-c*t)*_,e[8]=(a*t-i*r)*_,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return Rr("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(hu.makeScale(e,t)),this}rotate(e){return Rr("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(hu.makeRotation(-e)),this}translate(e,t){return Rr("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(hu.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<9;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}};Af.prototype.isMatrix3=!0;var Ke=Af,hu=new Ke,Pp=new Ke().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Lp=new Ke().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Sx(){let n={enabled:!0,workingColorSpace:ei,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===Ct&&(s.r=As(s.r),s.g=As(s.g),s.b=As(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Ct&&(s.r=ya(s.r),s.g=ya(s.g),s.b=ya(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Os?Eo:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[ei]:{primaries:e,whitePoint:i,transfer:Eo,toXYZ:Pp,fromXYZ:Lp,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Gt},outputColorSpaceConfig:{drawingBufferColorSpace:Gt}},[Gt]:{primaries:e,whitePoint:i,transfer:Ct,toXYZ:Pp,fromXYZ:Lp,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Gt}}}),n}var rt=Sx();function As(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function ya(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var ra,dc=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement=="undefined")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{ra===void 0&&(ra=ba("canvas")),ra.width=e.width,ra.height=e.height;let s=ra.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),i=ra}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement!="undefined"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement!="undefined"&&e instanceof HTMLCanvasElement||typeof ImageBitmap!="undefined"&&e instanceof ImageBitmap){let t=ba("canvas");t.width=e.width,t.height=e.height;let i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=As(r[a]/255)*255;return i.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(As(t[i]/255)*255):t[i]=As(t[i]);return{data:t,width:e.width,height:e.height}}else return Oe("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},bx=0,Ta=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:bx++}),this.uuid=ps(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement!="undefined"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame!="undefined"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(uu(s[a].image)):r.push(uu(s[a]))}else r=uu(s);i.url=r}return t||(e.images[this.uuid]=i),i}};function uu(n){return typeof HTMLImageElement!="undefined"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement!="undefined"&&n instanceof HTMLCanvasElement||typeof ImageBitmap!="undefined"&&n instanceof ImageBitmap?dc.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(Oe("Texture: Unable to serialize Texture."),{})}var Ex=0,fu=new F,vn=class n extends os{constructor(e=n.DEFAULT_IMAGE,t=n.DEFAULT_MAPPING,i=Pi,s=Pi,r=Mn,a=Di,o=Ui,l=hi,c=n.DEFAULT_ANISOTROPY,h=Os){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Ex++}),this.uuid=ps(),this.name="",this.source=new Ta(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new je(0,0),this.repeat=new je(1,1),this.center=new je(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ke,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(fu).x}get height(){return this.source.getSize(fu).y}get depth(){return this.source.getSize(fu).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let i=e[t];if(i===void 0){Oe(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Oe(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==sf)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Ki:e.x=e.x-Math.floor(e.x);break;case Pi:e.x=e.x<0?0:1;break;case va:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Ki:e.y=e.y-Math.floor(e.y);break;case Pi:e.y=e.y<0?0:1;break;case va:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};vn.DEFAULT_IMAGE=null;vn.DEFAULT_MAPPING=sf;vn.DEFAULT_ANISOTROPY=1;var Rf=class Rf{constructor(e=0,t=0,i=0,s=1){this.x=e,this.y=t,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,s){return this.x=e,this.y=t,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*i+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*i+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*i+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*i+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,s,r,l=e.elements,c=l[0],h=l[4],u=l[8],f=l[1],d=l[5],m=l[9],_=l[2],p=l[6],g=l[10];if(Math.abs(h-f)<.01&&Math.abs(u-_)<.01&&Math.abs(m-p)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+_)<.1&&Math.abs(m+p)<.1&&Math.abs(c+d+g-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let S=(c+1)/2,M=(d+1)/2,A=(g+1)/2,w=(h+f)/4,x=(u+_)/4,T=(m+p)/4;return S>M&&S>A?S<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(S),s=w/i,r=x/i):M>A?M<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(M),i=w/s,r=T/s):A<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(A),i=x/r,s=T/r),this.set(i,s,r,t),this}let y=Math.sqrt((p-m)*(p-m)+(u-_)*(u-_)+(f-h)*(f-h));return Math.abs(y)<.001&&(y=1),this.x=(p-m)/y,this.y=(u-_)/y,this.z=(f-h)/y,this.w=Math.acos((c+d+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=ut(this.x,e.x,t.x),this.y=ut(this.y,e.y,t.y),this.z=ut(this.z,e.z,t.z),this.w=ut(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=ut(this.x,e,t),this.y=ut(this.y,e,t),this.z=ut(this.z,e,t),this.w=ut(this.w,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(ut(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Rf.prototype.isVector4=!0;var Dt=Rf,pc=class extends os{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Mn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new Dt(0,0,e,t),this.scissorTest=!1,this.viewport=new Dt(0,0,e,t),this.textures=[];let s=i.count;for(let r=0;r<s;r++)this.textures[r]=new vn({width:e,height:t,depth:i.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:Mn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=i,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new Ta(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},_i=class extends pc{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}},wo=class extends vn{constructor(e=null,t=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=an,this.minFilter=an,this.wrapR=Pi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var mc=class extends vn{constructor(e=null,t=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=an,this.minFilter=an,this.wrapR=Pi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var Ic=class Ic{constructor(e,t,i,s,r,a,o,l,c,h,u,f,d,m,_,p){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,l,c,h,u,f,d,m,_,p)}set(e,t,i,s,r,a,o,l,c,h,u,f,d,m,_,p){let g=this.elements;return g[0]=e,g[4]=t,g[8]=i,g[12]=s,g[1]=r,g[5]=a,g[9]=o,g[13]=l,g[2]=c,g[6]=h,g[10]=u,g[14]=f,g[3]=d,g[7]=m,g[11]=_,g[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Ic().fromArray(this.elements)}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){let t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),i.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,i=e.elements,s=1/aa.setFromMatrixColumn(e,0).length(),r=1/aa.setFromMatrixColumn(e,1).length(),a=1/aa.setFromMatrixColumn(e,2).length();return t[0]=i[0]*s,t[1]=i[1]*s,t[2]=i[2]*s,t[3]=0,t[4]=i[4]*r,t[5]=i[5]*r,t[6]=i[6]*r,t[7]=0,t[8]=i[8]*a,t[9]=i[9]*a,t[10]=i[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,i=e.x,s=e.y,r=e.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let f=a*h,d=a*u,m=o*h,_=o*u;t[0]=l*h,t[4]=-l*u,t[8]=c,t[1]=d+m*c,t[5]=f-_*c,t[9]=-o*l,t[2]=_-f*c,t[6]=m+d*c,t[10]=a*l}else if(e.order==="YXZ"){let f=l*h,d=l*u,m=c*h,_=c*u;t[0]=f+_*o,t[4]=m*o-d,t[8]=a*c,t[1]=a*u,t[5]=a*h,t[9]=-o,t[2]=d*o-m,t[6]=_+f*o,t[10]=a*l}else if(e.order==="ZXY"){let f=l*h,d=l*u,m=c*h,_=c*u;t[0]=f-_*o,t[4]=-a*u,t[8]=m+d*o,t[1]=d+m*o,t[5]=a*h,t[9]=_-f*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){let f=a*h,d=a*u,m=o*h,_=o*u;t[0]=l*h,t[4]=m*c-d,t[8]=f*c+_,t[1]=l*u,t[5]=_*c+f,t[9]=d*c-m,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){let f=a*l,d=a*c,m=o*l,_=o*c;t[0]=l*h,t[4]=_-f*u,t[8]=m*u+d,t[1]=u,t[5]=a*h,t[9]=-o*h,t[2]=-c*h,t[6]=d*u+m,t[10]=f-_*u}else if(e.order==="XZY"){let f=a*l,d=a*c,m=o*l,_=o*c;t[0]=l*h,t[4]=-u,t[8]=c*h,t[1]=f*u+_,t[5]=a*h,t[9]=d*u-m,t[2]=m*u-d,t[6]=o*h,t[10]=_*u+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Tx,e,wx)}lookAt(e,t,i){let s=this.elements;return gi.subVectors(e,t),gi.lengthSq()===0&&(gi.z=1),gi.normalize(),Ks.crossVectors(i,gi),Ks.lengthSq()===0&&(Math.abs(i.z)===1?gi.x+=1e-4:gi.z+=1e-4,gi.normalize(),Ks.crossVectors(i,gi)),Ks.normalize(),Nl.crossVectors(gi,Ks),s[0]=Ks.x,s[4]=Nl.x,s[8]=gi.x,s[1]=Ks.y,s[5]=Nl.y,s[9]=gi.y,s[2]=Ks.z,s[6]=Nl.z,s[10]=gi.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],h=i[1],u=i[5],f=i[9],d=i[13],m=i[2],_=i[6],p=i[10],g=i[14],y=i[3],S=i[7],M=i[11],A=i[15],w=s[0],x=s[4],T=s[8],I=s[12],C=s[1],D=s[5],z=s[9],W=s[13],L=s[2],q=s[6],Z=s[10],X=s[14],he=s[3],$=s[7],re=s[11],le=s[15];return r[0]=a*w+o*C+l*L+c*he,r[4]=a*x+o*D+l*q+c*$,r[8]=a*T+o*z+l*Z+c*re,r[12]=a*I+o*W+l*X+c*le,r[1]=h*w+u*C+f*L+d*he,r[5]=h*x+u*D+f*q+d*$,r[9]=h*T+u*z+f*Z+d*re,r[13]=h*I+u*W+f*X+d*le,r[2]=m*w+_*C+p*L+g*he,r[6]=m*x+_*D+p*q+g*$,r[10]=m*T+_*z+p*Z+g*re,r[14]=m*I+_*W+p*X+g*le,r[3]=y*w+S*C+M*L+A*he,r[7]=y*x+S*D+M*q+A*$,r[11]=y*T+S*z+M*Z+A*re,r[15]=y*I+S*W+M*X+A*le,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],h=e[2],u=e[6],f=e[10],d=e[14],m=e[3],_=e[7],p=e[11],g=e[15],y=l*d-c*f,S=o*d-c*u,M=o*f-l*u,A=a*d-c*h,w=a*f-l*h,x=a*u-o*h;return t*(_*y-p*S+g*M)-i*(m*y-p*A+g*w)+s*(m*S-_*A+g*x)-r*(m*M-_*w+p*x)}determinantAffine(){let e=this.elements,t=e[0],i=e[4],s=e[8],r=e[1],a=e[5],o=e[9],l=e[2],c=e[6],h=e[10];return t*(a*h-o*c)-i*(r*h-o*l)+s*(r*c-a*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=i),this}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=e[9],f=e[10],d=e[11],m=e[12],_=e[13],p=e[14],g=e[15],y=t*o-i*a,S=t*l-s*a,M=t*c-r*a,A=i*l-s*o,w=i*c-r*o,x=s*c-r*l,T=h*_-u*m,I=h*p-f*m,C=h*g-d*m,D=u*p-f*_,z=u*g-d*_,W=f*g-d*p,L=y*W-S*z+M*D+A*C-w*I+x*T;if(L===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let q=1/L;return e[0]=(o*W-l*z+c*D)*q,e[1]=(s*z-i*W-r*D)*q,e[2]=(_*x-p*w+g*A)*q,e[3]=(f*w-u*x-d*A)*q,e[4]=(l*C-a*W-c*I)*q,e[5]=(t*W-s*C+r*I)*q,e[6]=(p*M-m*x-g*S)*q,e[7]=(h*x-f*M+d*S)*q,e[8]=(a*z-o*C+c*T)*q,e[9]=(i*C-t*z-r*T)*q,e[10]=(m*w-_*M+g*y)*q,e[11]=(u*M-h*w-d*y)*q,e[12]=(o*I-a*D-l*T)*q,e[13]=(t*D-i*I+s*T)*q,e[14]=(_*S-m*A-p*y)*q,e[15]=(h*A-u*S+f*y)*q,this}scale(e){let t=this.elements,i=e.x,s=e.y,r=e.z;return t[0]*=i,t[4]*=s,t[8]*=r,t[1]*=i,t[5]*=s,t[9]*=r,t[2]*=i,t[6]*=s,t[10]*=r,t[3]*=i,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,s))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let i=Math.cos(t),s=Math.sin(t),r=1-i,a=e.x,o=e.y,l=e.z,c=r*a,h=r*o;return this.set(c*a+i,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+i,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,s,r,a){return this.set(1,i,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,i){let s=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,h=a+a,u=o+o,f=r*c,d=r*h,m=r*u,_=a*h,p=a*u,g=o*u,y=l*c,S=l*h,M=l*u,A=i.x,w=i.y,x=i.z;return s[0]=(1-(_+g))*A,s[1]=(d+M)*A,s[2]=(m-S)*A,s[3]=0,s[4]=(d-M)*w,s[5]=(1-(f+g))*w,s[6]=(p+y)*w,s[7]=0,s[8]=(m+S)*x,s[9]=(p-y)*x,s[10]=(1-(f+_))*x,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,i){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return i.set(1,1,1),t.identity(),this;let a=aa.set(s[0],s[1],s[2]).length(),o=aa.set(s[4],s[5],s[6]).length(),l=aa.set(s[8],s[9],s[10]).length();r<0&&(a=-a),Wi.copy(this);let c=1/a,h=1/o,u=1/l;return Wi.elements[0]*=c,Wi.elements[1]*=c,Wi.elements[2]*=c,Wi.elements[4]*=h,Wi.elements[5]*=h,Wi.elements[6]*=h,Wi.elements[8]*=u,Wi.elements[9]*=u,Wi.elements[10]*=u,t.setFromRotationMatrix(Wi),i.x=a,i.y=o,i.z=l,this}makePerspective(e,t,i,s,r,a,o=Li,l=!1){let c=this.elements,h=2*r/(t-e),u=2*r/(i-s),f=(t+e)/(t-e),d=(i+s)/(i-s),m,_;if(l)m=r/(a-r),_=a*r/(a-r);else if(o===Li)m=-(a+r)/(a-r),_=-2*a*r/(a-r);else if(o===Sa)m=-a/(a-r),_=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=f,c[12]=0,c[1]=0,c[5]=u,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=m,c[14]=_,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,i,s,r,a,o=Li,l=!1){let c=this.elements,h=2/(t-e),u=2/(i-s),f=-(t+e)/(t-e),d=-(i+s)/(i-s),m,_;if(l)m=1/(a-r),_=a/(a-r);else if(o===Li)m=-2/(a-r),_=-(a+r)/(a-r);else if(o===Sa)m=-1/(a-r),_=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=f,c[1]=0,c[5]=u,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=m,c[14]=_,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<16;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}};Ic.prototype.isMatrix4=!0;var Ye=Ic,aa=new F,Wi=new Ye,Tx=new F(0,0,0),wx=new F(1,1,1),Ks=new F,Nl=new F,gi=new F,Np=new Ye,Dp=new ti,$i=class n{constructor(e=0,t=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,s=this._order){return this._x=e,this._y=t,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],u=s[2],f=s[6],d=s[10];switch(t){case"XYZ":this._y=Math.asin(ut(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-ut(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(ut(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-ut(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(ut(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-ut(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:Oe("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return Np.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Np,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Dp.setFromEuler(this),this.setFromQuaternion(Dp,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};$i.DEFAULT_ORDER="XYZ";var Ao=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Ax=0,Up=new F,oa=new ti,vs=new Ye,Dl=new F,fo=new F,Rx=new F,Cx=new ti,Fp=new F(1,0,0),Op=new F(0,1,0),zp=new F(0,0,1),Bp={type:"added"},Ix={type:"removed"},la={type:"childadded",child:null},du={type:"childremoved",child:null},St=class n extends os{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Ax++}),this.uuid=ps(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let e=new F,t=new $i,i=new ti,s=new F(1,1,1);function r(){i.setFromEuler(t,!1)}function a(){t.setFromQuaternion(i,void 0,!1)}t._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Ye},normalMatrix:{value:new Ke}}),this.matrix=new Ye,this.matrixWorld=new Ye,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Ao,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return oa.setFromAxisAngle(e,t),this.quaternion.multiply(oa),this}rotateOnWorldAxis(e,t){return oa.setFromAxisAngle(e,t),this.quaternion.premultiply(oa),this}rotateX(e){return this.rotateOnAxis(Fp,e)}rotateY(e){return this.rotateOnAxis(Op,e)}rotateZ(e){return this.rotateOnAxis(zp,e)}translateOnAxis(e,t){return Up.copy(e).applyQuaternion(this.quaternion),this.position.add(Up.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Fp,e)}translateY(e){return this.translateOnAxis(Op,e)}translateZ(e){return this.translateOnAxis(zp,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(vs.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?Dl.copy(e):Dl.set(e,t,i);let s=this.parent;this.updateWorldMatrix(!0,!1),fo.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?vs.lookAt(fo,Dl,this.up):vs.lookAt(Dl,fo,this.up),this.quaternion.setFromRotationMatrix(vs),s&&(vs.extractRotation(s.matrixWorld),oa.setFromRotationMatrix(vs),this.quaternion.premultiply(oa.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(qe("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Bp),la.child=e,this.dispatchEvent(la),la.child=null):qe("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Ix),du.child=e,this.dispatchEvent(du),du.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),vs.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),vs.multiply(e.parent.matrixWorld)),e.applyMatrix4(vs),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Bp),la.child=e,this.dispatchEvent(la),la.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,s=this.children.length;i<s;i++){let a=this.children[i].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(fo,e,Rx),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(fo,Cx,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,i=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*i-r[8]*s,r[13]+=i-r[1]*t-r[5]*i-r[9]*s,r[14]+=s-r[2]*t-r[6]*i-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t,i=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),t===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,i)}}toJSON(e){let t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(e.shapes,u)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(e.animations,l))}}if(t){let o=a(e.geometries),l=a(e.materials),c=a(e.textures),h=a(e.images),u=a(e.shapes),f=a(e.skeletons),d=a(e.animations),m=a(e.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),u.length>0&&(i.shapes=u),f.length>0&&(i.skeletons=f),d.length>0&&(i.animations=d),m.length>0&&(i.nodes=m)}return i.object=s,i;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){let s=e.children[i];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};St.DEFAULT_UP=new F(0,1,0);St.DEFAULT_MATRIX_AUTO_UPDATE=!0;St.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Ft=class extends St{constructor(){super(),this.isGroup=!0,this.type="Group"}},Px={type:"move"},wa=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ft,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ft,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new F,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new F),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ft,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new F,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new F,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(let _ of e.hand.values()){let p=t.getJointPose(_,i),g=this._getHandJoint(c,_);p!==null&&(g.matrix.fromArray(p.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=p.radius),g.visible=p!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],f=h.position.distanceTo(u.position),d=.02,m=.005;c.inputState.pinching&&f>d+m?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&f<=d-m&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(s=t.getPose(e.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Px)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let i=new Ft;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}},Jm={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},$s={h:0,s:0,l:0},Ul={h:0,s:0,l:0};function pu(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}var De=class{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Gt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,rt.colorSpaceToWorking(this,t),this}setRGB(e,t,i,s=rt.workingColorSpace){return this.r=e,this.g=t,this.b=i,rt.colorSpaceToWorking(this,s),this}setHSL(e,t,i,s=rt.workingColorSpace){if(e=xf(e,1),t=ut(t,0,1),i=ut(i,0,1),t===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+t):i+t-i*t,a=2*i-r;this.r=pu(a,r,e+1/3),this.g=pu(a,r,e),this.b=pu(a,r,e-1/3)}return rt.colorSpaceToWorking(this,s),this}setStyle(e,t=Gt){function i(r){r!==void 0&&parseFloat(r)<1&&Oe("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Oe("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);Oe("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Gt){let i=Jm[e.toLowerCase()];return i!==void 0?this.setHex(i,t):Oe("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=As(e.r),this.g=As(e.g),this.b=As(e.b),this}copyLinearToSRGB(e){return this.r=ya(e.r),this.g=ya(e.g),this.b=ya(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Gt){return rt.workingToColorSpace(Yn.copy(this),e),Math.round(ut(Yn.r*255,0,255))*65536+Math.round(ut(Yn.g*255,0,255))*256+Math.round(ut(Yn.b*255,0,255))}getHexString(e=Gt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=rt.workingColorSpace){rt.workingToColorSpace(Yn.copy(this),t);let i=Yn.r,s=Yn.g,r=Yn.b,a=Math.max(i,s,r),o=Math.min(i,s,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case i:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-i)/u+2;break;case r:l=(i-s)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=rt.workingColorSpace){return rt.workingToColorSpace(Yn.copy(this),t),e.r=Yn.r,e.g=Yn.g,e.b=Yn.b,e}getStyle(e=Gt){rt.workingToColorSpace(Yn.copy(this),e);let t=Yn.r,i=Yn.g,s=Yn.b;return e!==Gt?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,t,i){return this.getHSL($s),this.setHSL($s.h+e,$s.s+t,$s.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL($s),e.getHSL(Ul);let i=bo($s.h,Ul.h,t),s=bo($s.s,Ul.s,t),r=bo($s.l,Ul.l,t);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*i+r[6]*s,this.g=r[1]*t+r[4]*i+r[7]*s,this.b=r[2]*t+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Yn=new De;De.NAMES=Jm;var Ro=class n{constructor(e,t=25e-5){this.isFogExp2=!0,this.name="",this.color=new De(e),this.density=t}clone(){return new n(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}};var Co=class extends St{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new $i,this.environmentIntensity=1,this.environmentRotation=new $i,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__!="undefined"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},Xi=new F,Ss=new F,mu=new F,bs=new F,ca=new F,ha=new F,kp=new F,gu=new F,xu=new F,_u=new F,yu=new Dt,Mu=new Dt,vu=new Dt,er=class n{constructor(e=new F,t=new F,i=new F){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,s){s.subVectors(i,t),Xi.subVectors(e,t),s.cross(Xi);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,i,s,r){Xi.subVectors(s,t),Ss.subVectors(i,t),mu.subVectors(e,t);let a=Xi.dot(Xi),o=Xi.dot(Ss),l=Xi.dot(mu),c=Ss.dot(Ss),h=Ss.dot(mu),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;let f=1/u,d=(c*l-o*h)*f,m=(a*h-o*l)*f;return r.set(1-d-m,m,d)}static containsPoint(e,t,i,s){return this.getBarycoord(e,t,i,s,bs)===null?!1:bs.x>=0&&bs.y>=0&&bs.x+bs.y<=1}static getInterpolation(e,t,i,s,r,a,o,l){return this.getBarycoord(e,t,i,s,bs)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,bs.x),l.addScaledVector(a,bs.y),l.addScaledVector(o,bs.z),l)}static getInterpolatedAttribute(e,t,i,s,r,a){return yu.setScalar(0),Mu.setScalar(0),vu.setScalar(0),yu.fromBufferAttribute(e,t),Mu.fromBufferAttribute(e,i),vu.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(yu,r.x),a.addScaledVector(Mu,r.y),a.addScaledVector(vu,r.z),a}static isFrontFacing(e,t,i,s){return Xi.subVectors(i,t),Ss.subVectors(e,t),Xi.cross(Ss).dot(s)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,s){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,i,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Xi.subVectors(this.c,this.b),Ss.subVectors(this.a,this.b),Xi.cross(Ss).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return n.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return n.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,s,r){return n.getInterpolation(e,this.a,this.b,this.c,t,i,s,r)}containsPoint(e){return n.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return n.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let i=this.a,s=this.b,r=this.c,a,o;ca.subVectors(s,i),ha.subVectors(r,i),gu.subVectors(e,i);let l=ca.dot(gu),c=ha.dot(gu);if(l<=0&&c<=0)return t.copy(i);xu.subVectors(e,s);let h=ca.dot(xu),u=ha.dot(xu);if(h>=0&&u<=h)return t.copy(s);let f=l*u-h*c;if(f<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),t.copy(i).addScaledVector(ca,a);_u.subVectors(e,r);let d=ca.dot(_u),m=ha.dot(_u);if(m>=0&&d<=m)return t.copy(r);let _=d*c-l*m;if(_<=0&&c>=0&&m<=0)return o=c/(c-m),t.copy(i).addScaledVector(ha,o);let p=h*m-d*u;if(p<=0&&u-h>=0&&d-m>=0)return kp.subVectors(r,s),o=(u-h)/(u-h+(d-m)),t.copy(s).addScaledVector(kp,o);let g=1/(p+_+f);return a=_*g,o=f*g,t.copy(i).addScaledVector(ca,a).addScaledVector(ha,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},yi=class{constructor(e=new F(1/0,1/0,1/0),t=new F(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(qi.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(qi.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let i=qi.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let r=i.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,qi):qi.fromBufferAttribute(r,a),qi.applyMatrix4(e.matrixWorld),this.expandByPoint(qi);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Fl.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Fl.copy(i.boundingBox)),Fl.applyMatrix4(e.matrixWorld),this.union(Fl)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,qi),qi.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(po),Ol.subVectors(this.max,po),ua.subVectors(e.a,po),fa.subVectors(e.b,po),da.subVectors(e.c,po),Zs.subVectors(fa,ua),Js.subVectors(da,fa),Er.subVectors(ua,da);let t=[0,-Zs.z,Zs.y,0,-Js.z,Js.y,0,-Er.z,Er.y,Zs.z,0,-Zs.x,Js.z,0,-Js.x,Er.z,0,-Er.x,-Zs.y,Zs.x,0,-Js.y,Js.x,0,-Er.y,Er.x,0];return!Su(t,ua,fa,da,Ol)||(t=[1,0,0,0,1,0,0,0,1],!Su(t,ua,fa,da,Ol))?!1:(zl.crossVectors(Zs,Js),t=[zl.x,zl.y,zl.z],Su(t,ua,fa,da,Ol))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,qi).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(qi).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Es[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Es[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Es[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Es[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Es[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Es[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Es[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Es[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Es),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Es=[new F,new F,new F,new F,new F,new F,new F,new F],qi=new F,Fl=new yi,ua=new F,fa=new F,da=new F,Zs=new F,Js=new F,Er=new F,po=new F,Ol=new F,zl=new F,Tr=new F;function Su(n,e,t,i,s){for(let r=0,a=n.length-3;r<=a;r+=3){Tr.fromArray(n,r);let o=s.x*Math.abs(Tr.x)+s.y*Math.abs(Tr.y)+s.z*Math.abs(Tr.z),l=e.dot(Tr),c=t.dot(Tr),h=i.dot(Tr);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var hn=new F,Bl=new je,Lx=0,un=class extends os{constructor(e,t,i=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Lx++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=mf,this.updateRanges=[],this.gpuType=Mi,this.version=0,this._normalizationScale=e!==void 0?_h(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)Bl.fromBufferAttribute(this,t),Bl.applyMatrix3(e),this.setXY(t,Bl.x,Bl.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)hn.fromBufferAttribute(this,t),hn.applyMatrix3(e),this.setXYZ(t,hn.x,hn.y,hn.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)hn.fromBufferAttribute(this,t),hn.applyMatrix4(e),this.setXYZ(t,hn.x,hn.y,hn.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)hn.fromBufferAttribute(this,t),hn.applyNormalMatrix(e),this.setXYZ(t,hn.x,hn.y,hn.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)hn.fromBufferAttribute(this,t),hn.transformDirection(e),this.setXYZ(t,hn.x,hn.y,hn.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=this._denormalize(i)),i}setComponent(e,t,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):yf(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):Mf(e,this.array)}};var Lr=class extends un{constructor(e,t,i){super(new Uint16Array(e),t,i)}};var Io=class extends un{constructor(e,t,i){super(new Uint32Array(e),t,i)}};var at=class extends un{constructor(e,t,i){super(new Float32Array(e),t,i)}},Nx=new yi,mo=new F,bu=new F,ri=class{constructor(e=new F,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let i=this.center;t!==void 0?i.copy(t):Nx.setFromPoints(e).getCenter(i);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;mo.subVectors(e,this.center);let t=mo.lengthSq();if(t>this.radius*this.radius){let i=Math.sqrt(t),s=(i-this.radius)*.5;this.center.addScaledVector(mo,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(bu.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(mo.copy(e.center).add(bu)),this.expandByPoint(mo.copy(e.center).sub(bu))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Dx=0,Ii=new Ye,Eu=new St,pa=new F,xi=new yi,go=new yi,Pn=new F,tn=class n extends os{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Dx++}),this.uuid=ps(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(rx(e)?Io:Lr)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new Ke().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Ii.makeRotationFromQuaternion(e),this.applyMatrix4(Ii),this}rotateX(e){return Ii.makeRotationX(e),this.applyMatrix4(Ii),this}rotateY(e){return Ii.makeRotationY(e),this.applyMatrix4(Ii),this}rotateZ(e){return Ii.makeRotationZ(e),this.applyMatrix4(Ii),this}translate(e,t,i){return Ii.makeTranslation(e,t,i),this.applyMatrix4(Ii),this}scale(e,t,i){return Ii.makeScale(e,t,i),this.applyMatrix4(Ii),this}lookAt(e){return Eu.lookAt(e),Eu.updateMatrix(),this.applyMatrix4(Eu.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(pa).negate(),this.translate(pa.x,pa.y,pa.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let i=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new at(i,3))}else{let i=Math.min(e.length,t.count);for(let s=0;s<i;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&Oe("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new yi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){qe("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new F(-1/0,-1/0,-1/0),new F(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,s=t.length;i<s;i++){let r=t[i];xi.setFromBufferAttribute(r),this.morphTargetsRelative?(Pn.addVectors(this.boundingBox.min,xi.min),this.boundingBox.expandByPoint(Pn),Pn.addVectors(this.boundingBox.max,xi.max),this.boundingBox.expandByPoint(Pn)):(this.boundingBox.expandByPoint(xi.min),this.boundingBox.expandByPoint(xi.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&qe('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ri);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){qe("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new F,1/0);return}if(e){let i=this.boundingSphere.center;if(xi.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];go.setFromBufferAttribute(o),this.morphTargetsRelative?(Pn.addVectors(xi.min,go.min),xi.expandByPoint(Pn),Pn.addVectors(xi.max,go.max),xi.expandByPoint(Pn)):(xi.expandByPoint(go.min),xi.expandByPoint(go.max))}xi.getCenter(i);let s=0;for(let r=0,a=e.count;r<a;r++)Pn.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(Pn));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Pn.fromBufferAttribute(o,c),l&&(pa.fromBufferAttribute(e,c),Pn.add(pa)),s=Math.max(s,i.distanceToSquared(Pn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&qe('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){qe("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=t.position,s=t.normal,r=t.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==i.count)&&(a=new un(new Float32Array(4*i.count),4),this.setAttribute("tangent",a));let o=[],l=[],c=new Uint8Array(i.count);for(let I=0;I<i.count;I++)o[I]=new F,l[I]=new F;let h=new F,u=new F,f=new F,d=new je,m=new je,_=new je,p=new F,g=new F;function y(I,C,D){c[I]=c[C]=c[D]=1,h.fromBufferAttribute(i,I),u.fromBufferAttribute(i,C),f.fromBufferAttribute(i,D),d.fromBufferAttribute(r,I),m.fromBufferAttribute(r,C),_.fromBufferAttribute(r,D),u.sub(h),f.sub(h),m.sub(d),_.sub(d);let z=1/(m.x*_.y-_.x*m.y);isFinite(z)&&(p.copy(u).multiplyScalar(_.y).addScaledVector(f,-m.y).multiplyScalar(z),g.copy(f).multiplyScalar(m.x).addScaledVector(u,-_.x).multiplyScalar(z),o[I].add(p),o[C].add(p),o[D].add(p),l[I].add(g),l[C].add(g),l[D].add(g))}let S=this.groups;S.length===0&&(S=[{start:0,count:e.count}]);for(let I=0,C=S.length;I<C;++I){let D=S[I],z=D.start,W=D.count;for(let L=z,q=z+W;L<q;L+=3)y(e.getX(L+0),e.getX(L+1),e.getX(L+2))}let M=new F,A=new F,w=new F,x=new F;function T(I){w.fromBufferAttribute(s,I),x.copy(w);let C=o[I];M.copy(C),M.sub(w.multiplyScalar(w.dot(C))).normalize(),A.crossVectors(x,C);let z=A.dot(l[I])<0?-1:1;a.setXYZW(I,M.x,M.y,M.z,z)}for(let I=0,C=i.count;I<C;++I)c[I]&&T(I);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==t.count)i=new un(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let f=0,d=i.count;f<d;f++)i.setXYZ(f,0,0,0);let s=new F,r=new F,a=new F,o=new F,l=new F,c=new F,h=new F,u=new F;if(e)for(let f=0,d=e.count;f<d;f+=3){let m=e.getX(f+0),_=e.getX(f+1),p=e.getX(f+2);s.fromBufferAttribute(t,m),r.fromBufferAttribute(t,_),a.fromBufferAttribute(t,p),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),o.fromBufferAttribute(i,m),l.fromBufferAttribute(i,_),c.fromBufferAttribute(i,p),o.add(h),l.add(h),c.add(h),i.setXYZ(m,o.x,o.y,o.z),i.setXYZ(_,l.x,l.y,l.z),i.setXYZ(p,c.x,c.y,c.z)}else for(let f=0,d=t.count;f<d;f+=3)s.fromBufferAttribute(t,f+0),r.fromBufferAttribute(t,f+1),a.fromBufferAttribute(t,f+2),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),i.setXYZ(f+0,h.x,h.y,h.z),i.setXYZ(f+1,h.x,h.y,h.z),i.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)Pn.fromBufferAttribute(e,t),Pn.normalize(),e.setXYZ(t,Pn.x,Pn.y,Pn.z)}toNonIndexed(){function e(o,l){let c=o.array,h=o.itemSize,u=o.normalized,f=new c.constructor(l.length*h),d=0,m=0;for(let _=0,p=l.length;_<p;_++){o.isInterleavedBufferAttribute?d=l[_]*o.data.stride+o.offset:d=l[_]*h;for(let g=0;g<h;g++)f[m++]=c[d++]}return new un(f,h,u)}if(this.index===null)return Oe("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new n,i=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=e(l,i);t.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){let f=c[h],d=e(f,i);l.push(d)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let i=this.attributes;for(let l in i){let c=i[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,f=c.length;u<f;u++){let d=c[u];h.push(d.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone());let s=e.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(t))}let r=e.morphAttributes;for(let c in r){let h=[],u=r[c];for(let f=0,d=u.length;f<d;f++)h.push(u[f].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let c=0,h=a.length;c<h;c++){let u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},Aa=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=mf,this.updateRanges=[],this.version=0,this.uuid=ps()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,i){e*=this.stride,i*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[i+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Hp(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let i=new this.array.constructor(e.arrayBuffers[t]),s=new this.constructor(i,this.stride);return s.setUsage(this.usage),s}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Hp(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let i={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return i.usage=this.usage,i}};function Hp(n){return n.buffer._uuid===void 0&&(n.buffer._uuid=ps()),n.byteOffset===0&&n.byteLength===n.buffer.byteLength?n.buffer._uuid:n.buffer._uuid+":"+n.byteOffset+":"+n.byteLength}var Qn=new F,Ra=class n{constructor(e,t,i,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=i,this.normalized=s,this._normalizationScale=e!==void 0?_h(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,i=this.data.count;t<i;t++)Qn.fromBufferAttribute(this,t),Qn.applyMatrix4(e),this.setXYZ(t,Qn.x,Qn.y,Qn.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)Qn.fromBufferAttribute(this,t),Qn.applyNormalMatrix(e),this.setXYZ(t,Qn.x,Qn.y,Qn.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)Qn.fromBufferAttribute(this,t),Qn.transformDirection(e),this.setXYZ(t,Qn.x,Qn.y,Qn.z);return this}getComponent(e,t){let i=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(i=this._denormalize(i)),i}setComponent(e,t,i){return this.normalized&&(i=this._normalize(i)),this.data.array[e*this.data.stride+this.offset+t]=i,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=i,this}setXYZ(e,t,i,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){To("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new un(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new n(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){To("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):yf(e,this.data.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):Mf(e,this.data.array)}},Tu=new F,Ux=new F,Fx=new Ke,Yi=class{constructor(e=new F(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,s){return this.normal.set(e,t,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){let s=Tu.subVectors(i,t).cross(Ux.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,i=!0){let s=e.delta(Tu),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/r;return i===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(s,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let i=t||Fx.getNormalMatrix(e),s=this.coplanarPoint(Tu).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Ox=0,ai=class extends os{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Ox++}),this.uuid=ps(),this.name="",this.type="Material",this.blending=Oa,this.side=us,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Ku,this.blendDst=$u,this.blendEquation=Vr,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new De(0,0,0),this.blendAlpha=0,this.depthFunc=Ma,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Hm,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=rc,this.stencilZFail=rc,this.stencilZPass=rc,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let i=e[t];if(i===void 0){Oe(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Oe(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector2&&i&&i.isVector2||s&&s.isEuler&&i&&i.isEuler||s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new De().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(i=>new Yi().fromJSON(i))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let i=e.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new je().fromArray(i)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new je().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,i=null;if(t!==null){let s=t.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=t[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}};var Ts=new F,wu=new F,kl=new F,Hl=new F,Nr=class{constructor(e=new F,t=new F(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Ts)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Ts.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Ts.copy(this.origin).addScaledVector(this.direction,t),Ts.distanceToSquared(e))}distanceSqToSegment(e,t,i,s){wu.copy(e).add(t).multiplyScalar(.5),kl.copy(t).sub(e).normalize(),Hl.copy(this.origin).sub(wu);let r=e.distanceTo(t)*.5,a=-this.direction.dot(kl),o=Hl.dot(this.direction),l=-Hl.dot(kl),c=Hl.lengthSq(),h=Math.abs(1-a*a),u,f,d,m;if(h>0)if(u=a*l-o,f=a*o-l,m=r*h,u>=0)if(f>=-m)if(f<=m){let _=1/h;u*=_,f*=_,d=u*(u+a*f+2*o)+f*(a*u+f+2*l)+c}else f=r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;else f=-r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;else f<=-m?(u=Math.max(0,-(-a*r+o)),f=u>0?-r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c):f<=m?(u=0,f=Math.min(Math.max(-r,-l),r),d=f*(f+2*l)+c):(u=Math.max(0,-(a*r+o)),f=u>0?r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c);else f=a>0?-r:r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(wu).addScaledVector(kl,f),d}intersectSphere(e,t){if(e.radius<0)return null;Ts.subVectors(e.center,this.origin);let i=Ts.dot(this.direction),s=Ts.dot(Ts)-i*i,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){let i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,s,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return c>=0?(i=(e.min.x-f.x)*c,s=(e.max.x-f.x)*c):(i=(e.max.x-f.x)*c,s=(e.min.x-f.x)*c),h>=0?(r=(e.min.y-f.y)*h,a=(e.max.y-f.y)*h):(r=(e.max.y-f.y)*h,a=(e.min.y-f.y)*h),i>a||r>s||((r>i||isNaN(i))&&(i=r),(a<s||isNaN(s))&&(s=a),u>=0?(o=(e.min.z-f.z)*u,l=(e.max.z-f.z)*u):(o=(e.max.z-f.z)*u,l=(e.min.z-f.z)*u),i>l||o>s)||((o>i||i!==i)&&(i=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,t)}intersectsBox(e){return this.intersectBox(e,Ts)!==null}intersectTriangle(e,t,i,s,r){let a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,u=e.x-a.x,f=e.y-a.y,d=e.z-a.z,m=t.x-a.x,_=t.y-a.y,p=t.z-a.z,g=i.x-a.x,y=i.y-a.y,S=i.z-a.z,M=Math.abs(l),A=Math.abs(c),w=Math.abs(h),x,T,I,C,D,z,W,L,q,Z,X,he;if(M>=A&&M>=w?(I=l,z=u,q=m,he=g,l>=0?(x=c,T=h,C=f,D=d,W=_,L=p,Z=y,X=S):(x=h,T=c,C=d,D=f,W=p,L=_,Z=S,X=y)):A>=w?(I=c,z=f,q=_,he=y,c>=0?(x=h,T=l,C=d,D=u,W=p,L=m,Z=S,X=g):(x=l,T=h,C=u,D=d,W=m,L=p,Z=g,X=S)):(I=h,z=d,q=p,he=S,h>=0?(x=l,T=c,C=u,D=f,W=m,L=_,Z=g,X=y):(x=c,T=l,C=f,D=u,W=_,L=m,Z=y,X=g)),I===0)return null;let $=x/I,re=T/I,le=1/I,Ue=C-$*z,Ze=D-re*z,te=W-$*q,we=L-re*q,Ie=Z-$*he,Ge=X-re*he,Ae=Ie*we-Ge*te,et=Ue*Ge-Ze*Ie,ln=te*Ze-we*Ue;if(s){if(Ae<0||et<0||ln<0)return null}else if((Ae<0||et<0||ln<0)&&(Ae>0||et>0||ln>0))return null;let We=Ae+et+ln;if(We===0)return null;let Lt=le*(Ae*z+et*q+ln*he);return(We>0?Lt<0:Lt>0)?null:this.at(Lt/We,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ft=class extends ai{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new De(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new $i,this.combine=Zu,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Gp=new Ye,wr=new Nr,Gl=new ri,Vp=new F,Vl=new F,Wl=new F,Xl=new F,Au=new F,ql=new F,Wp=new F,Yl=new F,Ne=class extends St{constructor(e=new tn,t=new ft){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){let i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,a=i.morphTargetsRelative;t.fromBufferAttribute(s,e);let o=this.morphTargetInfluences;if(r&&o){ql.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=o[l],u=r[l];h!==0&&(Au.fromBufferAttribute(u,e),a?ql.addScaledVector(Au,h):ql.addScaledVector(Au.sub(t),h))}t.add(ql)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Gl.copy(i.boundingSphere),Gl.applyMatrix4(r),wr.copy(e.ray).recast(e.near),!(Gl.containsPoint(wr.origin)===!1&&(wr.intersectSphere(Gl,Vp)===null||wr.origin.distanceToSquared(Vp)>(e.far-e.near)**2))&&(Gp.copy(r).invert(),wr.copy(e.ray).applyMatrix4(Gp),!(i.boundingBox!==null&&wr.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,wr)))}_computeIntersections(e,t,i){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,f=r.groups,d=r.drawRange;if(o!==null)if(Array.isArray(a))for(let m=0,_=f.length;m<_;m++){let p=f[m],g=a[p.materialIndex],y=Math.max(p.start,d.start),S=Math.min(o.count,Math.min(p.start+p.count,d.start+d.count));for(let M=y,A=S;M<A;M+=3){let w=o.getX(M),x=o.getX(M+1),T=o.getX(M+2);s=Kl(this,g,e,i,c,h,u,w,x,T),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=p.materialIndex,t.push(s))}}else{let m=Math.max(0,d.start),_=Math.min(o.count,d.start+d.count);for(let p=m,g=_;p<g;p+=3){let y=o.getX(p),S=o.getX(p+1),M=o.getX(p+2);s=Kl(this,a,e,i,c,h,u,y,S,M),s&&(s.faceIndex=Math.floor(p/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let m=0,_=f.length;m<_;m++){let p=f[m],g=a[p.materialIndex],y=Math.max(p.start,d.start),S=Math.min(l.count,Math.min(p.start+p.count,d.start+d.count));for(let M=y,A=S;M<A;M+=3){let w=M,x=M+1,T=M+2;s=Kl(this,g,e,i,c,h,u,w,x,T),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=p.materialIndex,t.push(s))}}else{let m=Math.max(0,d.start),_=Math.min(l.count,d.start+d.count);for(let p=m,g=_;p<g;p+=3){let y=p,S=p+1,M=p+2;s=Kl(this,a,e,i,c,h,u,y,S,M),s&&(s.faceIndex=Math.floor(p/3),t.push(s))}}}};function zx(n,e,t,i,s,r,a,o){let l;if(e.side===Ln?l=i.intersectTriangle(a,r,s,!0,o):l=i.intersectTriangle(s,r,a,e.side===us,o),l===null)return null;Yl.copy(o),Yl.applyMatrix4(n.matrixWorld);let c=t.ray.origin.distanceTo(Yl);return c<t.near||c>t.far?null:{distance:c,point:Yl.clone(),object:n}}function Kl(n,e,t,i,s,r,a,o,l,c){n.getVertexPosition(o,Vl),n.getVertexPosition(l,Wl),n.getVertexPosition(c,Xl);let h=zx(n,e,t,i,Vl,Wl,Xl,Wp);if(h){let u=new F;er.getBarycoord(Wp,Vl,Wl,Xl,u),s&&(h.uv=er.getInterpolatedAttribute(s,o,l,c,u,new je)),r&&(h.uv1=er.getInterpolatedAttribute(r,o,l,c,u,new je)),a&&(h.normal=er.getInterpolatedAttribute(a,o,l,c,u,new F),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let f={a:o,b:l,c,normal:new F,materialIndex:0};er.getNormal(Vl,Wl,Xl,f.normal),h.face=f,h.barycoord=u}return h}var xo=new Dt,Xp=new Dt,qp=new Dt,Bx=new Dt,Yp=new Ye,$l=new F,Ru=new ri,Kp=new Ye,Cu=new Nr,Dr=class extends Ne{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Nu,this.bindMatrix=new Ye,this.bindMatrixInverse=new Ye,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new yi),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let i=0;i<t.count;i++)this.getVertexPosition(i,$l),this.boundingBox.expandByPoint($l)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new ri),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let i=0;i<t.count;i++)this.getVertexPosition(i,$l),this.boundingSphere.expandByPoint($l)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}raycast(e,t){let i=this.material,s=this.matrixWorld;i!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Ru.copy(this.boundingSphere),Ru.applyMatrix4(s),e.ray.intersectsSphere(Ru)!==!1&&(Kp.copy(s).invert(),Cu.copy(e.ray).applyMatrix4(Kp),!(this.boundingBox!==null&&Cu.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,Cu)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new Dt,t=this.geometry.attributes.skinWeight;for(let i=0,s=t.count;i<s;i++){e.fromBufferAttribute(t,i);let r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(i,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===Nu?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===Om?this.bindMatrixInverse.copy(this.bindMatrix).invert():Oe("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let i=this.skeleton,s=this.geometry;Xp.fromBufferAttribute(s.attributes.skinIndex,e),qp.fromBufferAttribute(s.attributes.skinWeight,e),t.isVector4?(xo.copy(t),t.set(0,0,0,0)):(xo.set(t.x,t.y,t.z,1),t.set(0,0,0)),xo.applyMatrix4(this.bindMatrix);for(let r=0;r<4;r++){let a=qp.getComponent(r);if(a!==0){let o=Xp.getComponent(r);Yp.multiplyMatrices(i.bones[o].matrixWorld,i.boneInverses[o]),t.addScaledVector(Bx.copy(xo).applyMatrix4(Yp),a)}}return t.isVector4&&(t.w=xo.w),t.applyMatrix4(this.bindMatrixInverse)}},tr=class extends St{constructor(){super(),this.isBone=!0,this.type="Bone"}},Ca=class extends vn{constructor(e=null,t=1,i=1,s,r,a,o,l,c=an,h=an,u,f){super(null,a,o,l,c,h,s,r,u,f),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},$p=new Ye,kx=new Ye,Ur=class n{constructor(e=[],t=[]){this.uuid=ps(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){Oe("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let i=0,s=this.bones.length;i<s;i++)this.boneInverses.push(new Ye)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let i=new Ye;this.bones[e]&&i.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(i)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let i=this.bones[e];i&&i.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let i=this.bones[e];i&&(i.parent&&i.parent.isBone?(i.matrix.copy(i.parent.matrixWorld).invert(),i.matrix.multiply(i.matrixWorld)):i.matrix.copy(i.matrixWorld),i.matrix.decompose(i.position,i.quaternion,i.scale))}}update(){let e=this.bones,t=this.boneInverses,i=this.boneMatrices,s=this.boneTexture;for(let r=0,a=e.length;r<a;r++){let o=e[r]?e[r].matrixWorld:kx;$p.multiplyMatrices(o,t[r]),$p.toArray(i,r*16)}s!==null&&(s.needsUpdate=!0)}clone(){return new n(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let i=new Ca(t,e,e,Ui,Mi);return i.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=i,this}getBoneByName(e){for(let t=0,i=this.bones.length;t<i;t++){let s=this.bones[t];if(s.name===e)return s}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let i=0,s=e.bones.length;i<s;i++){let r=e.bones[i],a=t[r];a===void 0&&(Oe("Skeleton: No bone found with UUID:",r),a=new tr),this.bones.push(a),this.boneInverses.push(new Ye().fromArray(e.boneInverses[i]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,i=this.boneInverses;for(let s=0,r=t.length;s<r;s++){let a=t[s];e.bones.push(a.uuid);let o=i[s];e.boneInverses.push(o.toArray())}return e}},Cs=class extends un{constructor(e,t,i,s=1){super(e,t,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},ma=new Ye,Zp=new Ye,Zl=[],Jp=new yi,Hx=new Ye,_o=new Ne,yo=new ri,fn=class extends Ne{constructor(e,t,i){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Cs(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,Hx)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new yi),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,ma),Jp.copy(e.boundingBox).applyMatrix4(ma),this.boundingBox.union(Jp)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new ri),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,ma),yo.copy(e.boundingSphere).applyMatrix4(ma),this.boundingSphere.union(yo)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let i=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,a=e*r+1;for(let o=0;o<i.length;o++)i[o]=s[a+o]}raycast(e,t){let i=this.matrixWorld,s=this.count;if(_o.geometry=this.geometry,_o.material=this.material,_o.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),yo.copy(this.boundingSphere),yo.applyMatrix4(i),e.ray.intersectsSphere(yo)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,ma),Zp.multiplyMatrices(i,ma),_o.matrixWorld=Zp,_o.raycast(e,Zl);for(let a=0,o=Zl.length;a<o;a++){let l=Zl[a];l.instanceId=r,l.object=this,t.push(l)}Zl.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new Cs(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let i=t.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new Ca(new Float32Array(s*this.count),s,this.count,Oc,Mi));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<i.length;c++)a+=i[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=s*e;return r[l]=o,r.set(i,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},Ar=new ri,Gx=new je(.5,.5),Jl=new F,nr=class{constructor(e=new Yi,t=new Yi,i=new Yi,s=new Yi,r=new Yi,a=new Yi){this.planes=[e,t,i,s,r,a]}set(e,t,i,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(i),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=Li,i=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],u=r[5],f=r[6],d=r[7],m=r[8],_=r[9],p=r[10],g=r[11],y=r[12],S=r[13],M=r[14],A=r[15];if(s[0].setComponents(c-a,d-h,g-m,A-y).normalize(),s[1].setComponents(c+a,d+h,g+m,A+y).normalize(),s[2].setComponents(c+o,d+u,g+_,A+S).normalize(),s[3].setComponents(c-o,d-u,g-_,A-S).normalize(),i)s[4].setComponents(l,f,p,M).normalize(),s[5].setComponents(c-l,d-f,g-p,A-M).normalize();else if(s[4].setComponents(c-l,d-f,g-p,A-M).normalize(),t===Li)s[5].setComponents(c+l,d+f,g+p,A+M).normalize();else if(t===Sa)s[5].setComponents(l,f,p,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Ar.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Ar.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Ar)}intersectsSprite(e){Ar.center.set(0,0,0);let t=Gx.distanceTo(e.center);return Ar.radius=.7071067811865476+t,Ar.applyMatrix4(e.matrixWorld),this.intersectsSphere(Ar)}intersectsSphere(e){let t=this.planes,i=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let i=0;i<6;i++){let s=t[i];if(Jl.x=s.normal.x>0?e.max.x:e.min.x,Jl.y=s.normal.y>0?e.max.y:e.min.y,Jl.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Jl)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},jp=new Ye,gc=class n{constructor(){this.coordinateSystem=Li,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,i=this._frustums;for(let s=0;s<t.length;s++){let r=t[s];jp.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),i[s]===void 0&&(i[s]=new nr),i[s].setFromProjectionMatrix(jp,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,i=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new nr),t[s].copy(i[s]);return this._count=e._count,this}clone(){return new n().copy(this)}};var Ia=class extends ai{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new De(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},xc=new F,_c=new F,Qp=new Ye,Mo=new Nr,jl=new ri,Iu=new F,em=new F,Fr=class extends St{constructor(e=new tn,t=new Ia){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[0];for(let s=1,r=t.count;s<r;s++)xc.fromBufferAttribute(t,s-1),_c.fromBufferAttribute(t,s),i[s]=i[s-1],i[s]+=xc.distanceTo(_c);e.setAttribute("lineDistance",new at(i,1))}else Oe("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let i=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),jl.copy(i.boundingSphere),jl.applyMatrix4(s),jl.radius+=r,e.ray.intersectsSphere(jl)===!1)return;Qp.copy(s).invert(),Mo.copy(e.ray).applyMatrix4(Qp);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,h=i.index,f=i.attributes.position;if(h!==null){let d=Math.max(0,a.start),m=Math.min(h.count,a.start+a.count);for(let _=d,p=m-1;_<p;_+=c){let g=h.getX(_),y=h.getX(_+1),S=Ql(this,e,Mo,l,g,y,_);S&&t.push(S)}if(this.isLineLoop){let _=h.getX(m-1),p=h.getX(d),g=Ql(this,e,Mo,l,_,p,m-1);g&&t.push(g)}}else{let d=Math.max(0,a.start),m=Math.min(f.count,a.start+a.count);for(let _=d,p=m-1;_<p;_+=c){let g=Ql(this,e,Mo,l,_,_+1,_);g&&t.push(g)}if(this.isLineLoop){let _=Ql(this,e,Mo,l,m-1,d,m-1);_&&t.push(_)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Ql(n,e,t,i,s,r,a){let o=n.geometry.attributes.position;if(xc.fromBufferAttribute(o,s),_c.fromBufferAttribute(o,r),t.distanceSqToSegment(xc,_c,Iu,em)>i)return;Iu.applyMatrix4(n.matrixWorld);let c=e.ray.origin.distanceTo(Iu);if(!(c<e.near||c>e.far))return{distance:c,point:em.clone().applyMatrix4(n.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:n}}var tm=new F,nm=new F,Po=class extends Fr{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[];for(let s=0,r=t.count;s<r;s+=2)tm.fromBufferAttribute(t,s),nm.fromBufferAttribute(t,s+1),i[s]=s===0?0:i[s-1],i[s+1]=i[s]+tm.distanceTo(nm);e.setAttribute("lineDistance",new at(i,1))}else Oe("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},Lo=class extends Fr{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}},Pa=class extends ai{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new De(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},im=new Ye,zu=new Nr,ec=new ri,tc=new F,No=class extends St{constructor(e=new tn,t=new Pa){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let i=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),ec.copy(i.boundingSphere),ec.applyMatrix4(s),ec.radius+=r,e.ray.intersectsSphere(ec)===!1)return;im.copy(s).invert(),zu.copy(e.ray).applyMatrix4(im);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=i.index,u=i.attributes.position;if(c!==null){let f=Math.max(0,a.start),d=Math.min(c.count,a.start+a.count);for(let m=f,_=d;m<_;m++){let p=c.getX(m);tc.fromBufferAttribute(u,p),sm(tc,p,l,s,e,t,this)}}else{let f=Math.max(0,a.start),d=Math.min(u.count,a.start+a.count);for(let m=f,_=d;m<_;m++)tc.fromBufferAttribute(u,m),sm(tc,m,l,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function sm(n,e,t,i,s,r,a){let o=zu.distanceSqToPoint(n);if(o<t){let l=new F;zu.closestPointToPoint(n,l),l.applyMatrix4(i);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var Do=class extends vn{constructor(e=[],t=Wr,i,s,r,a,o,l,c,h){super(e,t,i,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Zi=class extends vn{constructor(e,t,i,s,r,a,o,l,c){super(e,t,i,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var Is=class extends vn{constructor(e,t,i=Ji,s,r,a,o=an,l=an,c,h=Rs,u=1){if(h!==Rs&&h!==Fs)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:e,height:t,depth:u};super(f,s,r,a,o,l,h,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Ta(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},Uo=class extends Is{constructor(e,t=Ji,i=Wr,s,r,a=an,o=an,l,c=Rs){let h={width:e,height:e,depth:1},u=[h,h,h,h,h,h];super(e,e,t,i,s,r,a,o,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Fo=class extends vn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},vt=class n extends tn{constructor(e=1,t=1,i=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],u=[],f=0,d=0;m("z","y","x",-1,-1,i,t,e,a,r,0),m("z","y","x",1,-1,i,t,-e,a,r,1),m("x","z","y",1,1,e,i,t,s,a,2),m("x","z","y",1,-1,e,i,-t,s,a,3),m("x","y","z",1,-1,e,t,i,s,r,4),m("x","y","z",-1,-1,e,t,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new at(c,3)),this.setAttribute("normal",new at(h,3)),this.setAttribute("uv",new at(u,2));function m(_,p,g,y,S,M,A,w,x,T,I){let C=M/x,D=A/T,z=M/2,W=A/2,L=w/2,q=x+1,Z=T+1,X=0,he=0,$=new F;for(let re=0;re<Z;re++){let le=re*D-W;for(let Ue=0;Ue<q;Ue++){let Ze=Ue*C-z;$[_]=Ze*y,$[p]=le*S,$[g]=L,c.push($.x,$.y,$.z),$[_]=0,$[p]=0,$[g]=w>0?1:-1,h.push($.x,$.y,$.z),u.push(Ue/x),u.push(1-re/T),X+=1}}for(let re=0;re<T;re++)for(let le=0;le<x;le++){let Ue=f+le+q*re,Ze=f+le+q*(re+1),te=f+(le+1)+q*(re+1),we=f+(le+1)+q*re;l.push(Ue,Ze,we),l.push(Ze,te,we),he+=6}o.addGroup(d,he,I),d+=he,f+=X}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}},La=class n extends tn{constructor(e=1,t=1,i=4,s=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:e,height:t,capSegments:i,radialSegments:s,heightSegments:r},t=Math.max(0,t),i=Math.max(1,Math.floor(i)),s=Math.max(3,Math.floor(s)),r=Math.max(1,Math.floor(r));let a=[],o=[],l=[],c=[],h=t/2,u=Math.PI/2*e,f=t,d=2*u+f,m=i*2+r,_=s+1,p=new F,g=new F;for(let y=0;y<=m;y++){let S=0,M=0,A=0,w=0;if(y<=i){let I=y/i,C=I*Math.PI/2;M=-h-e*Math.cos(C),A=e*Math.sin(C),w=-e*Math.cos(C),S=I*u}else if(y<=i+r){let I=(y-i)/r;M=-h+I*t,A=e,w=0,S=u+I*f}else{let I=(y-i-r)/i,C=I*Math.PI/2;M=h+e*Math.sin(C),A=e*Math.cos(C),w=e*Math.sin(C),S=u+f+I*u}let x=Math.max(0,Math.min(1,S/d)),T=0;y===0?T=.5/s:y===m&&(T=-.5/s);for(let I=0;I<=s;I++){let C=I/s,D=C*Math.PI*2,z=Math.sin(D),W=Math.cos(D);g.x=-A*W,g.y=M,g.z=A*z,o.push(g.x,g.y,g.z),p.set(-A*W,w,A*z),p.normalize(),l.push(p.x,p.y,p.z),c.push(C+T,x)}if(y>0){let I=(y-1)*_;for(let C=0;C<s;C++){let D=I+C,z=I+C+1,W=y*_+C,L=y*_+C+1;a.push(D,z,W),a.push(z,L,W)}}}this.setIndex(a),this.setAttribute("position",new at(o,3)),this.setAttribute("normal",new at(l,3)),this.setAttribute("uv",new at(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.height,e.capSegments,e.radialSegments,e.heightSegments)}},Oo=class n extends tn{constructor(e=1,t=32,i=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:i,thetaLength:s},t=Math.max(3,t);let r=[],a=[],o=[],l=[],c=new F,h=new je;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let u=0,f=3;u<=t;u++,f+=3){let d=i+u/t*s;c.x=e*Math.cos(d),c.y=e*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[f]/e+1)/2,h.y=(a[f+1]/e+1)/2,l.push(h.x,h.y)}for(let u=1;u<=t;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new at(a,3)),this.setAttribute("normal",new at(o,3)),this.setAttribute("uv",new at(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.segments,e.thetaStart,e.thetaLength)}},oi=class n extends tn{constructor(e=1,t=1,i=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],f=[],d=[],m=0,_=[],p=i/2,g=0;y(),a===!1&&(e>0&&S(!0),t>0&&S(!1)),this.setIndex(h),this.setAttribute("position",new at(u,3)),this.setAttribute("normal",new at(f,3)),this.setAttribute("uv",new at(d,2));function y(){let M=new F,A=new F,w=0,x=(t-e)/i;for(let T=0;T<=r;T++){let I=[],C=T/r,D=C*(t-e)+e;for(let z=0;z<=s;z++){let W=z/s,L=W*l+o,q=Math.sin(L),Z=Math.cos(L);A.x=D*q,A.y=-C*i+p,A.z=D*Z,u.push(A.x,A.y,A.z),M.set(q,x,Z).normalize(),f.push(M.x,M.y,M.z),d.push(W,1-C),I.push(m++)}_.push(I)}for(let T=0;T<s;T++)for(let I=0;I<r;I++){let C=_[I][T],D=_[I+1][T],z=_[I+1][T+1],W=_[I][T+1];(e>0||I!==0)&&(h.push(C,D,W),w+=3),(t>0||I!==r-1)&&(h.push(D,z,W),w+=3)}c.addGroup(g,w,0),g+=w}function S(M){let A=m,w=new je,x=new F,T=0,I=M===!0?e:t,C=M===!0?1:-1;for(let z=1;z<=s;z++)u.push(0,p*C,0),f.push(0,C,0),d.push(.5,.5),m++;let D=m;for(let z=0;z<=s;z++){let L=z/s*l+o,q=Math.cos(L),Z=Math.sin(L);x.x=I*Z,x.y=p*C,x.z=I*q,u.push(x.x,x.y,x.z),f.push(0,C,0),w.x=q*.5+.5,w.y=Z*.5*C+.5,d.push(w.x,w.y),m++}for(let z=0;z<s;z++){let W=A+z,L=D+z;M===!0?h.push(L,L+1,W):h.push(L+1,L,W),T+=3}c.addGroup(g,T,M===!0?1:2),g+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var zo=class n extends tn{constructor(e=[],t=[],i=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:i,detail:s};let r=[],a=[];o(s),c(i),h(),this.setAttribute("position",new at(r,3)),this.setAttribute("normal",new at(r.slice(),3)),this.setAttribute("uv",new at(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(y){let S=new F,M=new F,A=new F;for(let w=0;w<t.length;w+=3)d(t[w+0],S),d(t[w+1],M),d(t[w+2],A),l(S,M,A,y)}function l(y,S,M,A){let w=A+1,x=[];for(let T=0;T<=w;T++){x[T]=[];let I=y.clone().lerp(M,T/w),C=S.clone().lerp(M,T/w),D=w-T;for(let z=0;z<=D;z++)z===0&&T===w?x[T][z]=I:x[T][z]=I.clone().lerp(C,z/D)}for(let T=0;T<w;T++)for(let I=0;I<2*(w-T)-1;I++){let C=Math.floor(I/2);I%2===0?(f(x[T][C+1]),f(x[T+1][C]),f(x[T][C])):(f(x[T][C+1]),f(x[T+1][C+1]),f(x[T+1][C]))}}function c(y){let S=new F;for(let M=0;M<r.length;M+=3)S.x=r[M+0],S.y=r[M+1],S.z=r[M+2],S.normalize().multiplyScalar(y),r[M+0]=S.x,r[M+1]=S.y,r[M+2]=S.z}function h(){let y=new F;for(let S=0;S<r.length;S+=3){y.x=r[S+0],y.y=r[S+1],y.z=r[S+2];let M=p(y)/2/Math.PI+.5,A=g(y)/Math.PI+.5;a.push(M,1-A)}m(),u()}function u(){for(let y=0;y<a.length;y+=6){let S=a[y+0],M=a[y+2],A=a[y+4],w=Math.max(S,M,A),x=Math.min(S,M,A);w>.9&&x<.1&&(S<.2&&(a[y+0]+=1),M<.2&&(a[y+2]+=1),A<.2&&(a[y+4]+=1))}}function f(y){r.push(y.x,y.y,y.z)}function d(y,S){let M=y*3;S.x=e[M+0],S.y=e[M+1],S.z=e[M+2]}function m(){let y=new F,S=new F,M=new F,A=new F,w=new je,x=new je,T=new je;for(let I=0,C=0;I<r.length;I+=9,C+=6){y.set(r[I+0],r[I+1],r[I+2]),S.set(r[I+3],r[I+4],r[I+5]),M.set(r[I+6],r[I+7],r[I+8]),w.set(a[C+0],a[C+1]),x.set(a[C+2],a[C+3]),T.set(a[C+4],a[C+5]),A.copy(y).add(S).add(M).divideScalar(3);let D=p(A);_(w,C+0,y,D),_(x,C+2,S,D),_(T,C+4,M,D)}}function _(y,S,M,A){A<0&&y.x===1&&(a[S]=y.x-1),M.x===0&&M.z===0&&(a[S]=A/2/Math.PI+.5)}function p(y){return Math.atan2(y.z,-y.x)}function g(y){return Math.atan2(-y.y,Math.sqrt(y.x*y.x+y.z*y.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.vertices,e.indices,e.radius,e.detail)}};var Or=class n extends zo{constructor(e=1,t=0){let i=(1+Math.sqrt(5))/2,s=[-1,i,0,1,i,0,-1,-i,0,1,-i,0,0,-1,i,0,1,i,0,-1,-i,0,1,-i,i,0,-1,i,0,1,-i,0,-1,-i,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new n(e.radius,e.detail)}};var Bo=class n extends zo{constructor(e=1,t=0){let i=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(i,s,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new n(e.radius,e.detail)}},ls=class n extends tn{constructor(e=1,t=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(i),l=Math.floor(s),c=o+1,h=l+1,u=e/o,f=t/l,d=[],m=[],_=[],p=[];for(let g=0;g<h;g++){let y=g*f-a;for(let S=0;S<c;S++){let M=S*u-r;m.push(M,-y,0),_.push(0,0,1),p.push(S/o),p.push(1-g/l)}}for(let g=0;g<l;g++)for(let y=0;y<o;y++){let S=y+c*g,M=y+c*(g+1),A=y+1+c*(g+1),w=y+1+c*g;d.push(S,M,w),d.push(M,A,w)}this.setIndex(d),this.setAttribute("position",new at(m,3)),this.setAttribute("normal",new at(_,3)),this.setAttribute("uv",new at(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.widthSegments,e.heightSegments)}};var li=class n extends tn{constructor(e=1,t=32,i=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));let l=Math.min(a+o,Math.PI),c=0,h=[],u=new F,f=new F,d=[],m=[],_=[],p=[];for(let g=0;g<=i;g++){let y=[],S=g/i,M=a+S*o,A=e*Math.cos(M),w=Math.sqrt(e*e-A*A),x=0;g===0&&a===0?x=.5/t:g===i&&l===Math.PI&&(x=-.5/t);for(let T=0;T<=t;T++){let I=T/t,C=s+I*r;u.x=-w*Math.cos(C),u.y=A,u.z=w*Math.sin(C),m.push(u.x,u.y,u.z),f.copy(u).normalize(),_.push(f.x,f.y,f.z),p.push(I+x,1-S),y.push(c++)}h.push(y)}for(let g=0;g<i;g++)for(let y=0;y<t;y++){let S=h[g][y+1],M=h[g][y],A=h[g+1][y],w=h[g+1][y+1];(g!==0||a>0)&&d.push(S,M,w),(g!==i-1||l<Math.PI)&&d.push(M,A,w)}this.setIndex(d),this.setAttribute("position",new at(m,3)),this.setAttribute("normal",new at(_,3)),this.setAttribute("uv",new at(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var ko=class n extends tn{constructor(e=1,t=.4,i=12,s=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:i,tubularSegments:s,arc:r,thetaStart:a,thetaLength:o},i=Math.floor(i),s=Math.floor(s);let l=[],c=[],h=[],u=[],f=new F,d=new F,m=new F;for(let _=0;_<=i;_++){let p=a+_/i*o;for(let g=0;g<=s;g++){let y=g/s*r;d.x=(e+t*Math.cos(p))*Math.cos(y),d.y=(e+t*Math.cos(p))*Math.sin(y),d.z=t*Math.sin(p),c.push(d.x,d.y,d.z),f.x=e*Math.cos(y),f.y=e*Math.sin(y),m.subVectors(d,f).normalize(),h.push(m.x,m.y,m.z),u.push(g/s),u.push(_/i)}}for(let _=1;_<=i;_++)for(let p=1;p<=s;p++){let g=(s+1)*_+p-1,y=(s+1)*(_-1)+p-1,S=(s+1)*(_-1)+p,M=(s+1)*_+p;l.push(g,y,M),l.push(y,S,M)}this.setIndex(l),this.setAttribute("position",new at(c,3)),this.setAttribute("normal",new at(h,3)),this.setAttribute("uv",new at(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc,e.thetaStart,e.thetaLength)}};function Yr(n){let e={};for(let t in n){e[t]={};for(let i in n[t]){let s=n[t][i];if(rm(s))s.isRenderTargetTexture?(Oe("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=s.clone();else if(Array.isArray(s))if(rm(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();e[t][i]=r}else e[t][i]=s.slice();else e[t][i]=s}}return e}function Kn(n){let e={};for(let t=0;t<n.length;t++){let i=Yr(n[t]);for(let s in i)e[s]=i[s]}return e}function rm(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function Vx(n){let e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function vf(n){let e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:rt.workingColorSpace}var jm={clone:Yr,merge:Kn},Wx=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Xx=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Ni=class extends ai{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Wx,this.fragmentShader=Xx,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Yr(e.uniforms),this.uniformsGroups=Vx(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let i in e.uniforms){let s=e.uniforms[i];switch(this.uniforms[i]={},s.type){case"t":this.uniforms[i].value=t[s.value]||null;break;case"c":this.uniforms[i].value=new De().setHex(s.value);break;case"v2":this.uniforms[i].value=new je().fromArray(s.value);break;case"v3":this.uniforms[i].value=new F().fromArray(s.value);break;case"v4":this.uniforms[i].value=new Dt().fromArray(s.value);break;case"m3":this.uniforms[i].value=new Ke().fromArray(s.value);break;case"m4":this.uniforms[i].value=new Ye().fromArray(s.value);break;default:this.uniforms[i].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let i in e.extensions)this.extensions[i]=e.extensions[i];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},yc=class extends Ni{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},dt=class extends ai{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new De(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new De(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=xh,this.normalScale=new je(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new $i,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},ni=class extends dt{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new je(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return ut(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new De(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new De(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new De(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(e){this._diffuseRoughness>0!=e>0&&this.version++,this._diffuseRoughness=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){this._retroreflectivity>0!=e>0&&this.version++,this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}get iridescenceThicknessRange(){return Rr('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(e){Rr('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),this.iridescenceThicknessMinimum=e[0],this.iridescenceThicknessMaximum=e[1]}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.diffuseRoughness=e.diffuseRoughness,this.diffuseRoughnessMap=e.diffuseRoughnessMap,this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum,this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};var Mc=class extends ai{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Bm,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},vc=class extends ai{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Qs(n,e){return!n||n.constructor===e?n:typeof e.BYTES_PER_ELEMENT=="number"?new e(n):Array.prototype.slice.call(n)}function vo(n){return n!==void 0&&n.inTangents!==void 0&&n.outTangents!==void 0}function qx(n){function e(s,r){return n[s]-n[r]}let t=n.length,i=new Array(t);for(let s=0;s!==t;++s)i[s]=s;return i.sort(e),i}function am(n,e,t){let i=n.length,s=new n.constructor(i);for(let r=0,a=0;a!==i;++r){let o=t[r]*e;for(let l=0;l!==e;++l)s[a++]=n[o+l]}return s}function Yx(n,e,t,i){let s=1,r=n[0];for(;r!==void 0&&r[i]===void 0;)r=n[s++];if(r===void 0)return;let a=r[i];if(a!==void 0)if(Array.isArray(a))do a=r[i],a!==void 0&&(e.push(r.time),t.push(...a)),r=n[s++];while(r!==void 0);else if(a.toArray!==void 0)do a=r[i],a!==void 0&&(e.push(r.time),a.toArray(t,t.length)),r=n[s++];while(r!==void 0);else do a=r[i],a!==void 0&&(e.push(r.time),t.push(a)),r=n[s++];while(r!==void 0)}var cs=class{constructor(e,t,i,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(i),this.sampleValues=t,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,i=this._cachedIndex,s=t[i],r=t[i-1];n:{e:{let a;t:{i:if(!(e<s)){for(let o=i+2;;){if(s===void 0){if(e<r)break i;return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(r=s,s=t[++i],e<s)break e}a=t.length;break t}if(!(e>=r)){let o=t[1];e<o&&(i=2,r=o);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(s=r,r=t[--i-1],e>=r)break e}a=i,i=0;break t}break n}for(;i<a;){let o=i+a>>>1;e<t[o]?a=o:i=o+1}if(s=t[i],r=t[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=i[r+a];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Sc=class extends cs{constructor(e,t,i,s){super(e,t,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Uu,endingEnd:Uu}}intervalChanged_(e,t,i){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case Fu:r=e,o=2*t-i;break;case Ou:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=i}if(l===void 0)switch(this.getSettings_().endingEnd){case Fu:a=e,l=2*i-t;break;case Ou:a=1,l=i+s[1]-s[0];break;default:a=e-1,l=t}let c=(i-t)*.5,h=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-i),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,d=this._weightNext,m=(i-t)/(s-t),_=m*m,p=_*m,g=-f*p+2*f*_-f*m,y=(1+f)*p+(-1.5-2*f)*_+(-.5+f)*m+1,S=(-1-d)*p+(1.5+d)*_+.5*m,M=d*p-d*_;for(let A=0;A!==o;++A)r[A]=g*a[h+A]+y*a[c+A]+S*a[l+A]+M*a[u+A];return r}},bc=class extends cs{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=(i-t)/(s-t),u=1-h;for(let f=0;f!==o;++f)r[f]=a[c+f]*u+a[l+f]*h;return r}},Ec=class extends cs{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e){return this.copySampleValue_(e-1)}},Tc=class extends cs{interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this.inTangents,u=this.outTangents;if(!h||!u){let m=(i-t)/(s-t),_=1-m;for(let p=0;p!==o;++p)r[p]=a[c+p]*_+a[l+p]*m;return r}let f=o*2,d=e-1;for(let m=0;m!==o;++m){let _=a[c+m],p=a[l+m],g=d*f+m*2,y=u[g],S=u[g+1],M=e*f+m*2,A=h[M],w=h[M+1],x=$x(i,t,y,A,s);r[m]=Qm(x,_,S,w,p)}return r}};function Qm(n,e,t,i,s){let r=1-n;return r*r*r*e+3*r*r*n*t+3*r*n*n*i+n*n*n*s}function Kx(n,e,t,i,s){let r=1-n;return 3*r*r*(t-e)+6*r*n*(i-t)+3*n*n*(s-i)}function $x(n,e,t,i,s){let r=(n-e)/(s-e);for(let a=0;a<8;a++){let o=Qm(r,e,t,i,s)-n;if(Math.abs(o)<1e-10)break;let l=Kx(r,e,t,i,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-o/l))}return r}var ci=class{constructor(e,t,i,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Qs(t,this.TimeBufferType),this.values=Qs(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,i;if(t.toJSON!==this.toJSON)i=t.toJSON(e);else{i={name:e.name,times:Qs(e.times,Array),values:Qs(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(i.interpolation=s),vo(e.settings)&&(i.settings={inTangents:Qs(e.settings.inTangents,Array),outTangents:Qs(e.settings.outTangents,Array)})}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new Ec(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new bc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Sc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Tc(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case Cr:t=this.InterpolantFactoryMethodDiscrete;break;case Ir:t=this.InterpolantFactoryMethodLinear;break;case sc:t=this.InterpolantFactoryMethodSmooth;break;case Du:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return Oe("KeyframeTrack:",i),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Cr;case this.InterpolantFactoryMethodLinear:return Ir;case this.InterpolantFactoryMethodSmooth:return sc;case this.InterpolantFactoryMethodBezier:return Du}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]+=e;vo(this.settings)&&(om(this.settings.inTangents,e),om(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]*=e;vo(this.settings)&&(lm(this.settings.inTangents,e),lm(this.settings.outTangents,e))}return this}trim(e,t){let i=this.times,s=i.length,r=0,a=s-1;for(;r!==s&&i[r]<e;)++r;for(;a!==-1&&i[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=i.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(qe("KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,s=this.values,r=i.length;r===0&&(qe("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let l=i[o];if(typeof l=="number"&&isNaN(l)){qe("KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){qe("KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(s!==void 0&&ax(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){qe("KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===sc,r=e.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=e[o],h=e[o+1];if(c!==h&&(o!==1||c!==e[0]))if(s)l=!0;else{let u=o*i,f=u-i,d=u+i;for(let m=0;m!==i;++m){let _=t[u+m];if(_!==t[f+m]||_!==t[d+m]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];let u=o*i,f=a*i;for(let d=0;d!==i;++d)t[f+d]=t[u+d]}++a}}if(r>0){e[a]=e[r];for(let o=r*i,l=a*i,c=0;c!==i;++c)t[l+c]=t[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*i)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),i=this.constructor,s=new i(this.name,e,t);return s.createInterpolant=this.createInterpolant,vo(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function om(n,e){for(let t=0,i=n.length;t!==i;t+=2)n[t]+=e}function lm(n,e){for(let t=0,i=n.length;t!==i;t+=2)n[t]*=e}ci.prototype.ValueTypeName="";ci.prototype.TimeBufferType=Float32Array;ci.prototype.ValueBufferType=Float32Array;ci.prototype.DefaultInterpolation=Ir;var Ps=class extends ci{constructor(e,t,i){super(e,t,i)}};Ps.prototype.ValueTypeName="bool";Ps.prototype.ValueBufferType=Array;Ps.prototype.DefaultInterpolation=Cr;Ps.prototype.InterpolantFactoryMethodLinear=void 0;Ps.prototype.InterpolantFactoryMethodSmooth=void 0;var Ho=class extends ci{constructor(e,t,i,s){super(e,t,i,s)}};Ho.prototype.ValueTypeName="color";var Ls=class extends ci{constructor(e,t,i,s){super(e,t,i,s)}};Ls.prototype.ValueTypeName="number";var wc=class extends cs{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(i-t)/(s-t),c=e*o;for(let h=c+o;c!==h;c+=4)ti.slerpFlat(r,0,a,c-o,a,c,l);return r}},Ns=class extends ci{constructor(e,t,i,s){super(e,t,i,s)}InterpolantFactoryMethodLinear(e){return new wc(this.times,this.values,this.getValueSize(),e)}};Ns.prototype.ValueTypeName="quaternion";Ns.prototype.InterpolantFactoryMethodSmooth=void 0;var Ds=class extends ci{constructor(e,t,i){super(e,t,i)}};Ds.prototype.ValueTypeName="string";Ds.prototype.ValueBufferType=Array;Ds.prototype.DefaultInterpolation=Cr;Ds.prototype.InterpolantFactoryMethodLinear=void 0;Ds.prototype.InterpolantFactoryMethodSmooth=void 0;var ir=class extends ci{constructor(e,t,i,s){super(e,t,i,s)}};ir.prototype.ValueTypeName="vector";var Go=class{constructor(e="",t=-1,i=[],s=zm){this.name=e,this.tracks=i,this.duration=t,this.blendMode=s,this.uuid=ps(),this.userData={},this.duration<0&&this.resetDuration()}static parse(e){let t=[],i=e.tracks,s=1/(e.fps||1);for(let a=0,o=i.length;a!==o;++a)t.push(Jx(i[a]).scale(s));let r=new this(e.name,e.duration,t,e.blendMode);return r.uuid=e.uuid,r.userData=JSON.parse(e.userData||"{}"),r}static toJSON(e){let t=[],i=e.tracks,s={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode,userData:JSON.stringify(e.userData)};for(let r=0,a=i.length;r!==a;++r)t.push(ci.toJSON(i[r]));return s}static CreateFromMorphTargetSequence(e,t,i,s){let r=t.length,a=[];for(let o=0;o<r;o++){let l=[],c=[];l.push((o+r-1)%r,o,(o+1)%r),c.push(0,1,0);let h=qx(l);l=am(l,1,h),c=am(c,1,h),!s&&l[0]===0&&(l.push(r),c.push(c[0])),a.push(new Ls(".morphTargetInfluences["+t[o].name+"]",l,c).scale(1/i))}return new this(e,-1,a)}static findByName(e,t){let i=e;if(!Array.isArray(e)){let s=e;i=s.geometry&&s.geometry.animations||s.animations}for(let s=0;s<i.length;s++)if(i[s].name===t)return i[s];return null}static CreateClipsFromMorphTargetSequences(e,t,i){let s={},r=/^([\w-]*?)([\d]+)$/;for(let o=0,l=e.length;o<l;o++){let c=e[o],h=c.name.match(r);if(h&&h.length>1){let u=h[1],f=s[u];f||(s[u]=f=[]),f.push(c)}}let a=[];for(let o in s)a.push(this.CreateFromMorphTargetSequence(o,s[o],t,i));return a}resetDuration(){let e=this.tracks,t=0;for(let i=0,s=e.length;i!==s;++i){let r=this.tracks[i];t=Math.max(t,r.times[r.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let i=0;i<this.tracks.length;i++)e.push(this.tracks[i].clone());let t=new this.constructor(this.name,this.duration,e,this.blendMode);return t.userData=JSON.parse(JSON.stringify(this.userData)),t}toJSON(){return this.constructor.toJSON(this)}};function Zx(n){switch(n.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return Ls;case"vector":case"vector2":case"vector3":case"vector4":return ir;case"color":return Ho;case"quaternion":return Ns;case"bool":case"boolean":return Ps;case"string":return Ds}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+n)}function Jx(n){if(n.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let e=Zx(n.type);if(n.times===void 0){let i=[],s=[];Yx(n.keys,i,s,"value"),n.times=i,n.values=s}let t;return e.parse!==void 0?t=e.parse(n):t=new e(n.name,n.times,n.values,n.interpolation),vo(n.settings)&&(t.settings={inTangents:Qs(n.settings.inTangents,Float32Array),outTangents:Qs(n.settings.outTangents,Float32Array)}),t}var as={enabled:!1,files:{},add:function(n,e){this.enabled!==!1&&(cm(n)||(this.files[n]=e))},get:function(n){if(this.enabled!==!1&&!cm(n))return this.files[n]},remove:function(n){delete this.files[n]},clear:function(){this.files={}}};function cm(n){try{let e=n.slice(n.indexOf(":")+1);return new URL(e).protocol==="blob:"}catch{return!1}}var Ac=class{constructor(e,t,i){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=i,this._abortController=null,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,f=c.length;u<f;u+=2){let d=c[u],m=c[u+1];if(d.global&&(d.lastIndex=0),d.test(h))return m}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},e0=new Ac,hs=class{constructor(e){this.manager=e!==void 0?e:e0,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__!="undefined"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let i=this;return new Promise(function(s,r){i.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};hs.DEFAULT_MATERIAL_NAME="__DEFAULT";var ws={},Bu=class extends Error{constructor(e,t){super(e),this.response=t}},Na=class extends hs{constructor(e){super(e),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(e,t,i,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=as.get(`file:${e}`);if(r!==void 0){this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0);return}if(ws[e]!==void 0){ws[e].push({onLoad:t,onProgress:i,onError:s});return}ws[e]=[],ws[e].push({onLoad:t,onProgress:i,onError:s});let a=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",priority:this.priority,cache:this.cache,signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),o=this.mimeType,l=this.responseType;fetch(a).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&Oe("FileLoader: HTTP Status 0 received."),typeof ReadableStream=="undefined"||c.body===void 0||c.body.getReader===void 0)return c;let h=ws[e],u=c.body.getReader(),f=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),d=f?parseInt(f):0,m=d!==0,_=0,p=new ReadableStream({start(g){y();function y(){u.read().then(({done:S,value:M})=>{if(S)g.close();else{_+=M.byteLength;let A=new ProgressEvent("progress",{lengthComputable:m,loaded:_,total:d});for(let w=0,x=h.length;w<x;w++){let T=h[w];T.onProgress&&T.onProgress(A)}g.enqueue(M),y()}},S=>{g.error(S)})}}});return new Response(p)}else throw new Bu(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(h=>new DOMParser().parseFromString(h,o));case"json":return c.json();default:if(o==="")return c.text();{let u=/charset="?([^;"\s]*)"?/i.exec(o),f=u&&u[1]?u[1].toLowerCase():void 0,d=new TextDecoder(f);return c.arrayBuffer().then(m=>d.decode(m))}}}).then(c=>{as.add(`file:${e}`,c);let h=ws[e];delete ws[e];for(let u=0,f=h.length;u<f;u++){let d=h[u];d.onLoad&&d.onLoad(c)}}).catch(c=>{let h=ws[e];if(h===void 0)throw this.manager.itemError(e),c;delete ws[e];for(let u=0,f=h.length;u<f;u++){let d=h[u];d.onError&&d.onError(c)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var ga=new WeakMap,Rc=class extends hs{constructor(e){super(e)}load(e,t,i,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=as.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0);else{let u=ga.get(a);u===void 0&&(u=[],ga.set(a,u)),u.push({onLoad:t,onError:s})}return a}let o=ba("img");function l(){h(),t&&t(this);let u=ga.get(this)||[];for(let f=0;f<u.length;f++){let d=u[f];d.onLoad&&d.onLoad(this)}ga.delete(this),r.manager.itemEnd(e)}function c(u){h(),s&&s(u),as.remove(`image:${e}`);let f=ga.get(this)||[];for(let d=0;d<f.length;d++){let m=f[d];m.onError&&m.onError(u)}ga.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function h(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),as.add(`image:${e}`,o),r.manager.itemStart(e),o.fetchPriority=this.priority,o.src=e,o}};var Vo=class extends hs{constructor(e){super(e)}load(e,t,i,s){let r=new vn,a=new Rc(this.manager);return a.setPriority(this.priority),a.setCache(this.cache),a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){r.image=o,r.needsUpdate=!0,t!==void 0&&t(r)},i,s),r}},zr=class extends St{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new De(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},Wo=class extends zr{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(St.DEFAULT_UP),this.updateMatrix(),this.groundColor=new De(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},Pu=new Ye,hm=new F,um=new F,Da=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new je(512,512),this.mapType=hi,this.map=null,this.mapPass=null,this.matrix=new Ye,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new nr,this._frameExtents=new je(1,1),this._viewportCount=1,this._viewports=[new Dt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;hm.setFromMatrixPosition(e.matrixWorld),t.position.copy(hm),um.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(um),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,i,s){Pu.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),i.setFromProjectionMatrix(Pu,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;e.coordinateSystem===Sa||e.reversedDepth?t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(Pu)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},nc=new F,ic=new ti,rs=new F,Xo=class extends St{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Ye,this.projectionMatrix=new Ye,this.projectionMatrixInverse=new Ye,this.coordinateSystem=Li,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(nc,ic,rs),rs.x===1&&rs.y===1&&rs.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(nc,ic,rs.set(1,1,1)).invert()}updateWorldMatrix(e,t,i=!1){super.updateWorldMatrix(e,t,i),this.matrixWorld.decompose(nc,ic,rs),rs.x===1&&rs.y===1&&rs.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(nc,ic,rs.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},js=new F,fm=new je,dm=new je,yn=class extends Xo{constructor(e=50,t=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Pr*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(So*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Pr*2*Math.atan(Math.tan(So*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){js.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(js.x,js.y).multiplyScalar(-e/js.z),js.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(js.x,js.y).multiplyScalar(-e/js.z)}getViewSize(e,t){return this.getViewBounds(e,fm,dm),t.subVectors(dm,fm)}setViewOffset(e,t,i,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(So*.5*this.fov)/this.zoom,i=2*t,s=this.aspect*i,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,t-=a.offsetY*i/c,s*=a.width/l,i*=a.height/c}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},ku=class extends Da{constructor(){super(new yn(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,i=Pr*2*e.angle*this.focus,s=this.mapSize.width/this.mapSize.height*this.aspect,r=e.distance||t.far;(i!==t.fov||s!==t.aspect||r!==t.far)&&(t.fov=i,t.aspect=s,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this.aspect=e.aspect,this}toJSON(){let e=super.toJSON();return e.focus=this.focus,e.aspect=this.aspect,e}},qo=class extends zr{constructor(e,t,i=0,s=Math.PI/3,r=0,a=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(St.DEFAULT_UP),this.updateMatrix(),this.target=new St,this.distance=i,this.angle=s,this.penumbra=r,this.decay=a,this.map=null,this.shadow=new ku}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture&&(t.object.map=this.map.toJSON(e).uuid),t.object.shadow=this.shadow.toJSON(),t}},Hu=class extends Da{constructor(){super(new yn(90,1,.5,500)),this.isPointLightShadow=!0}},Yo=class extends zr{constructor(e,t,i=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=i,this.decay=s,this.shadow=new Hu}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},Br=class extends Xo{constructor(e=-1,t=1,i=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-e,a=i+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Gu=class extends Da{constructor(){super(new Br(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},kr=class extends zr{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(St.DEFAULT_UP),this.updateMatrix(),this.target=new St,this.shadow=new Gu}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}};var Us=class{static extractUrlBase(e){let t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}};var Lu=new WeakMap,Ko=class extends hs{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap=="undefined"&&Oe("ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch=="undefined"&&Oe("ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(e){return this.options=e,this}load(e,t,i,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=as.get(`image-bitmap:${e}`);if(a!==void 0){if(r.manager.itemStart(e),a.then){a.then(c=>{Lu.has(a)===!0?(s&&s(Lu.get(a)),r.manager.itemError(e),r.manager.itemEnd(e)):(t&&t(c),r.manager.itemEnd(e))});return}setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0);return}let o={};o.credentials=this.withCredentials||this.crossOrigin!=="anonymous"?"include":"same-origin",o.headers=this.requestHeader,o.priority=this.priority,o.cache=this.cache,o.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let l=fetch(e,o).then(function(c){return c.blob()}).then(function(c){return createImageBitmap(c,Object.assign({},r.options,{colorSpaceConversion:"none"}))}).then(function(c){return as.add(`image-bitmap:${e}`,c),t&&t(c),r.manager.itemEnd(e),c}).catch(function(c){s&&s(c),Lu.set(l,c),as.remove(`image-bitmap:${e}`),r.manager.itemError(e),r.manager.itemEnd(e)});as.add(`image-bitmap:${e}`,l),r.manager.itemStart(e)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var xa=-90,_a=1,Ua=class extends St{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new yn(xa,_a,e,t);s.layers=this.layers,this.add(s);let r=new yn(xa,_a,e,t);r.layers=this.layers,this.add(r);let a=new yn(xa,_a,e,t);a.layers=this.layers,this.add(a);let o=new yn(xa,_a,e,t);o.layers=this.layers,this.add(o);let l=new yn(xa,_a,e,t);l.layers=this.layers,this.add(l);let c=new yn(xa,_a,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[i,s,r,a,o,l]=t;for(let c of t)this.remove(c);if(e===Li)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Sa)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,u=e.getRenderTarget(),f=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),m=e.xr.enabled;e.xr.enabled=!1;let _=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let p=!1;e.isWebGLRenderer===!0?p=e.state.buffers.depth.getReversed():p=e.reversedDepthBuffer,e.setRenderTarget(i,0,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(i,1,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(i,2,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(i,3,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(i,4,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),i.texture.mipmapsAutoUpdate=_,e.setRenderTarget(i,5,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(u,f,d),e.xr.enabled=m,i.texture.needsPMREMUpdate=!0}},Cc=class extends yn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}};var Sf="\\[\\]\\.:\\/",jx=new RegExp("["+Sf+"]","g"),bf="[^"+Sf+"]",Qx="[^"+Sf.replace("\\.","")+"]",e_=/((?:WC+[\/:])*)/.source.replace("WC",bf),t_=/(WCOD+)?/.source.replace("WCOD",Qx),n_=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",bf),i_=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",bf),s_=new RegExp("^"+e_+t_+n_+i_+"$"),r_=["material","materials","bones","map"],Vu=class{constructor(e,t,i){let s=i||kt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(e,t)}setValue(e,t){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].unbind()}},kt=class n{constructor(e,t,i){this.path=t,this.parsedPath=i||n.parseTrackName(t),this.node=n.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,i){return e&&e.isAnimationObjectGroup?new n.Composite(e,t,i):new n(e,t,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(jx,"")}static parseTrackName(e){let t=s_.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);r_.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(t);if(i!==void 0)return i}if(e.children){let i=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let l=i(o.children);if(l)return l}return null},s=i(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)e[t++]=i[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,i=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=n.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){Oe("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=t.objectIndex;switch(i){case"materials":if(!e.material){qe("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){qe("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){qe("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){qe("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){qe("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){qe("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(c!==void 0){if(e[c]===void 0){qe("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let a=e[s];if(a===void 0){let c=t.nodeName;qe("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){qe("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){qe("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};kt.Composite=Vu;kt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};kt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};kt.prototype.GetterByBindingType=[kt.prototype._getValue_direct,kt.prototype._getValue_array,kt.prototype._getValue_arrayElement,kt.prototype._getValue_toArray];kt.prototype.SetterByBindingTypeAndVersioning=[[kt.prototype._setValue_direct,kt.prototype._setValue_direct_setNeedsUpdate,kt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[kt.prototype._setValue_array,kt.prototype._setValue_array_setNeedsUpdate,kt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[kt.prototype._setValue_arrayElement,kt.prototype._setValue_arrayElement_setNeedsUpdate,kt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[kt.prototype._setValue_fromArray,kt.prototype._setValue_fromArray_setNeedsUpdate,kt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var lE=new Float32Array(1);var $o=class{constructor(e=!0){this.autoStart=e,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1,Oe("Clock: This module has been deprecated. Please use THREE.Timer instead.")}start(){this.startTime=performance.now(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let e=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){let t=performance.now();e=(t-this.oldTime)/1e3,this.oldTime=t,this.elapsedTime+=e}return e}};var Cf=class Cf{constructor(e,t,i,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,i,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let i=0;i<4;i++)this.elements[i]=e[i+t];return this}set(e,t,i,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=i,r[3]=s,this}};Cf.prototype.isMatrix2=!0;var Wu=Cf;function Ef(n,e,t,i){let s=a_(i);switch(t){case cf:return n*e;case Oc:return n*e/s.components*s.byteLength;case zc:return n*e/s.components*s.byteLength;case sr:return n*e*2/s.components*s.byteLength;case Bc:return n*e*2/s.components*s.byteLength;case hf:return n*e*3/s.components*s.byteLength;case Ui:return n*e*4/s.components*s.byteLength;case kc:return n*e*4/s.components*s.byteLength;case Jo:case jo:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case Qo:case el:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Gc:case Wc:return Math.max(n,16)*Math.max(e,8)/4;case Hc:case Vc:return Math.max(n,8)*Math.max(e,8)/2;case Xc:case qc:case Kc:case $c:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case Yc:case tl:case Zc:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Jc:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case jc:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case Qc:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case eh:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case th:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case nh:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case ih:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case sh:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case rh:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case ah:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case oh:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case lh:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case ch:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case hh:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case uh:case fh:case dh:return Math.ceil(n/4)*Math.ceil(e/4)*16;case ph:case mh:return Math.ceil(n/4)*Math.ceil(e/4)*8;case nl:case gh:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function a_(n){switch(n){case hi:case rf:return{byteLength:1,components:1};case ka:case af:case ji:return{byteLength:2,components:1};case Uc:case Fc:return{byteLength:2,components:4};case Ji:case Dc:case Mi:return{byteLength:4,components:1};case of:case lf:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__!="undefined"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window!="undefined"&&(window.__THREE__?Oe("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");function S0(){let n=null,e=!1,t=null,i=null;function s(r,a){i=n.requestAnimationFrame(s),t(r,a)}return{start:function(){e!==!0&&t!==null&&n!==null&&(i=n.requestAnimationFrame(s),e=!0)},stop:function(){n!==null&&n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){n=r}}}function l_(n){let e=new WeakMap;function t(o,l){let c=o.array,h=o.usage,u=c.byteLength,f=n.createBuffer();n.bindBuffer(l,f),n.bufferData(l,c,h),o.onUploadCallback();let d;if(c instanceof Float32Array)d=n.FLOAT;else if(typeof Float16Array!="undefined"&&c instanceof Float16Array)d=n.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?d=n.HALF_FLOAT:d=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=n.SHORT;else if(c instanceof Uint32Array)d=n.UNSIGNED_INT;else if(c instanceof Int32Array)d=n.INT;else if(c instanceof Int8Array)d=n.BYTE;else if(c instanceof Uint8Array)d=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:u}}function i(o,l,c){let h=l.array,u=l.updateRanges;if(n.bindBuffer(c,o),u.length===0)n.bufferSubData(c,0,h);else{u.sort((d,m)=>d.start-m.start);let f=0;for(let d=1;d<u.length;d++){let m=u[f],_=u[d];_.start<=m.start+m.count+1?m.count=Math.max(m.count,_.start+_.count-m.start):(++f,u[f]=_)}u.length=f+1;for(let d=0,m=u.length;d<m;d++){let _=u[d];n.bufferSubData(c,_.start*h.BYTES_PER_ELEMENT,h,_.start,_.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=e.get(o);l&&(n.deleteBuffer(l.buffer),e.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let h=e.get(o);(!h||h.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}var c_=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,h_=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,u_=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,f_=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,d_=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,p_=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,m_=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,g_=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,x_=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,__=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,y_=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,M_=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,v_=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,S_=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,b_=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,E_=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,T_=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,w_=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,A_=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,R_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,C_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,I_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,P_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,L_=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,N_=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,D_=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,U_=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,F_=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,O_=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,z_="gl_FragColor = linearToOutputTexel( gl_FragColor );",B_=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,k_=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,H_=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,G_=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,V_=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,W_=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,X_=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,q_=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Y_=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,K_=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,$_=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Z_=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,J_=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,j_=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Q_=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,ey=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,ty=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,ny=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,iy=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,sy=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,ry=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,ay=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,oy=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,ly=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,cy=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,hy=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,uy=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,fy=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,dy=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,py=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,my=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,gy=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,xy=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,_y=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,yy=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,My=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,vy=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Sy=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,by=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Ey=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Ty=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,wy=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Ay=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Ry=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Cy=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Iy=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Py=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Ly=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Ny=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Dy=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Uy=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Fy=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Oy=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,zy=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,By=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,ky=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Hy=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Gy=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Vy=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Wy=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,Xy=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,qy=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Yy=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Ky=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,$y=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Zy=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Jy=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,jy=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Qy=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,eM=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tM=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,nM=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,iM=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,sM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,rM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,aM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,oM=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,lM=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,cM=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,hM=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,uM=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,fM=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,dM=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,pM=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,mM=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,gM=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,xM=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,_M=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,yM=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,MM=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,vM=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,SM=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,bM=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,EM=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,TM=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,wM=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,AM=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,RM=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,CM=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,IM=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,PM=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,LM=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,NM=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,DM=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,UM=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,FM=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,OM=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,zM=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,BM=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,kM=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,HM=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,st={alphahash_fragment:c_,alphahash_pars_fragment:h_,alphamap_fragment:u_,alphamap_pars_fragment:f_,alphatest_fragment:d_,alphatest_pars_fragment:p_,aomap_fragment:m_,aomap_pars_fragment:g_,batching_pars_vertex:x_,batching_vertex:__,begin_vertex:y_,beginnormal_vertex:M_,bsdfs:v_,iridescence_fragment:S_,bumpmap_pars_fragment:b_,clipping_planes_fragment:E_,clipping_planes_pars_fragment:T_,clipping_planes_pars_vertex:w_,clipping_planes_vertex:A_,color_fragment:R_,color_pars_fragment:C_,color_pars_vertex:I_,color_vertex:P_,common:L_,defaultnormal_vertex:N_,displacementmap_pars_vertex:D_,displacementmap_vertex:U_,emissivemap_fragment:F_,emissivemap_pars_fragment:O_,colorspace_fragment:z_,colorspace_pars_fragment:B_,envmap_fragment:k_,envmap_common_pars_fragment:H_,envmap_pars_fragment:G_,envmap_pars_vertex:V_,envmap_physical_pars_fragment:ey,envmap_vertex:W_,fog_vertex:X_,fog_pars_vertex:q_,fog_fragment:Y_,fog_pars_fragment:K_,gradientmap_pars_fragment:$_,lightmap_pars_fragment:Z_,lights_lambert_fragment:J_,lights_lambert_pars_fragment:j_,lights_pars_begin:Q_,lights_toon_fragment:ty,lights_toon_pars_fragment:ny,lights_phong_fragment:iy,lights_phong_pars_fragment:sy,lights_physical_fragment:ry,lights_physical_pars_fragment:ay,lights_fragment_begin:oy,lights_fragment_maps:ly,lights_fragment_end:cy,lightprobes_pars_fragment:hy,logdepthbuf_fragment:uy,logdepthbuf_pars_fragment:fy,logdepthbuf_pars_vertex:dy,logdepthbuf_vertex:py,map_fragment:my,map_pars_fragment:gy,map_particle_fragment:xy,map_particle_pars_fragment:_y,metalnessmap_fragment:yy,metalnessmap_pars_fragment:My,morphinstance_vertex:vy,morphcolor_vertex:Sy,morphnormal_vertex:by,morphtarget_pars_vertex:Ey,morphtarget_vertex:Ty,normal_fragment_begin:wy,normal_fragment_maps:Ay,normal_pars_fragment:Ry,normal_pars_vertex:Cy,normal_vertex:Iy,normalmap_pars_fragment:Py,clearcoat_normal_fragment_begin:Ly,clearcoat_normal_fragment_maps:Ny,clearcoat_pars_fragment:Dy,iridescence_pars_fragment:Uy,opaque_fragment:Fy,packing:Oy,premultiplied_alpha_fragment:zy,project_vertex:By,dithering_fragment:ky,dithering_pars_fragment:Hy,roughnessmap_fragment:Gy,roughnessmap_pars_fragment:Vy,shadowmap_pars_fragment:Wy,shadowmap_pars_vertex:Xy,shadowmap_vertex:qy,shadowmask_pars_fragment:Yy,skinbase_vertex:Ky,skinning_pars_vertex:$y,skinning_vertex:Zy,skinnormal_vertex:Jy,specularmap_fragment:jy,specularmap_pars_fragment:Qy,tonemapping_fragment:eM,tonemapping_pars_fragment:tM,transmission_fragment:nM,transmission_pars_fragment:iM,uv_pars_fragment:sM,uv_pars_vertex:rM,uv_vertex:aM,worldpos_vertex:oM,background_vert:lM,background_frag:cM,backgroundCube_vert:hM,backgroundCube_frag:uM,cube_vert:fM,cube_frag:dM,depth_vert:pM,depth_frag:mM,distance_vert:gM,distance_frag:xM,equirect_vert:_M,equirect_frag:yM,linedashed_vert:MM,linedashed_frag:vM,meshbasic_vert:SM,meshbasic_frag:bM,meshlambert_vert:EM,meshlambert_frag:TM,meshmatcap_vert:wM,meshmatcap_frag:AM,meshnormal_vert:RM,meshnormal_frag:CM,meshphong_vert:IM,meshphong_frag:PM,meshphysical_vert:LM,meshphysical_frag:NM,meshtoon_vert:DM,meshtoon_frag:UM,points_vert:FM,points_frag:OM,shadow_vert:zM,shadow_frag:BM,sprite_vert:kM,sprite_frag:HM},Te={common:{diffuse:{value:new De(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ke},alphaMap:{value:null},alphaMapTransform:{value:new Ke},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ke}},envmap:{envMap:{value:null},envMapRotation:{value:new Ke},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ke}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ke}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ke},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ke},normalScale:{value:new je(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ke},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ke}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ke}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ke}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new De(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new De(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ke},alphaTest:{value:0},uvTransform:{value:new Ke}},sprite:{diffuse:{value:new De(16777215)},opacity:{value:1},center:{value:new je(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ke},alphaMap:{value:null},alphaMapTransform:{value:new Ke},alphaTest:{value:0}}},gs={basic:{uniforms:Kn([Te.common,Te.specularmap,Te.envmap,Te.aomap,Te.lightmap,Te.fog]),vertexShader:st.meshbasic_vert,fragmentShader:st.meshbasic_frag},lambert:{uniforms:Kn([Te.common,Te.specularmap,Te.envmap,Te.aomap,Te.lightmap,Te.emissivemap,Te.bumpmap,Te.normalmap,Te.displacementmap,Te.fog,Te.lights,{emissive:{value:new De(0)},envMapIntensity:{value:1}}]),vertexShader:st.meshlambert_vert,fragmentShader:st.meshlambert_frag},phong:{uniforms:Kn([Te.common,Te.specularmap,Te.envmap,Te.aomap,Te.lightmap,Te.emissivemap,Te.bumpmap,Te.normalmap,Te.displacementmap,Te.fog,Te.lights,{emissive:{value:new De(0)},specular:{value:new De(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:st.meshphong_vert,fragmentShader:st.meshphong_frag},standard:{uniforms:Kn([Te.common,Te.envmap,Te.aomap,Te.lightmap,Te.emissivemap,Te.bumpmap,Te.normalmap,Te.displacementmap,Te.roughnessmap,Te.metalnessmap,Te.fog,Te.lights,{emissive:{value:new De(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:st.meshphysical_vert,fragmentShader:st.meshphysical_frag},toon:{uniforms:Kn([Te.common,Te.aomap,Te.lightmap,Te.emissivemap,Te.bumpmap,Te.normalmap,Te.displacementmap,Te.gradientmap,Te.fog,Te.lights,{emissive:{value:new De(0)}}]),vertexShader:st.meshtoon_vert,fragmentShader:st.meshtoon_frag},matcap:{uniforms:Kn([Te.common,Te.bumpmap,Te.normalmap,Te.displacementmap,Te.fog,{matcap:{value:null}}]),vertexShader:st.meshmatcap_vert,fragmentShader:st.meshmatcap_frag},points:{uniforms:Kn([Te.points,Te.fog]),vertexShader:st.points_vert,fragmentShader:st.points_frag},dashed:{uniforms:Kn([Te.common,Te.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:st.linedashed_vert,fragmentShader:st.linedashed_frag},depth:{uniforms:Kn([Te.common,Te.displacementmap]),vertexShader:st.depth_vert,fragmentShader:st.depth_frag},normal:{uniforms:Kn([Te.common,Te.bumpmap,Te.normalmap,Te.displacementmap,{opacity:{value:1}}]),vertexShader:st.meshnormal_vert,fragmentShader:st.meshnormal_frag},sprite:{uniforms:Kn([Te.sprite,Te.fog]),vertexShader:st.sprite_vert,fragmentShader:st.sprite_frag},background:{uniforms:{uvTransform:{value:new Ke},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:st.background_vert,fragmentShader:st.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ke}},vertexShader:st.backgroundCube_vert,fragmentShader:st.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:st.cube_vert,fragmentShader:st.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:st.equirect_vert,fragmentShader:st.equirect_frag},distance:{uniforms:Kn([Te.common,Te.displacementmap,{referencePosition:{value:new F},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:st.distance_vert,fragmentShader:st.distance_frag},shadow:{uniforms:Kn([Te.lights,Te.fog,{color:{value:new De(0)},opacity:{value:1}}]),vertexShader:st.shadow_vert,fragmentShader:st.shadow_frag}};gs.physical={uniforms:Kn([gs.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ke},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ke},clearcoatNormalScale:{value:new je(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ke},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Ke},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ke},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ke},sheen:{value:0},sheenColor:{value:new De(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ke},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ke},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ke},transmissionSamplerSize:{value:new je},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ke},attenuationDistance:{value:0},attenuationColor:{value:new De(0)},specularColor:{value:new De(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ke},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ke},anisotropyVector:{value:new je},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ke}}]),vertexShader:st.meshphysical_vert,fragmentShader:st.meshphysical_frag};var Mh={r:0,b:0,g:0},GM=new Ye,b0=new Ke;b0.set(-1,0,0,0,1,0,0,0,1);function VM(n,e,t,i,s,r){let a=new De(0),o=s===!0?0:1,l,c,h=null,u=0,f=null;function d(y){let S=y.isScene===!0?y.background:null;if(S&&S.isTexture){let M=y.backgroundBlurriness>0;S=e.get(S,M)}return S}function m(y){let S=!1,M=d(y);M===null?p(a,o):M&&M.isColor&&(p(M,1),S=!0);let A=n.xr.getEnvironmentBlendMode();A==="additive"?t.buffers.color.setClear(0,0,0,1,r):A==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(n.autoClear||S)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function _(y,S){let M=d(S);M&&M.isCubeTexture?(c===void 0&&(c=new Ne(new vt(1,1,1),new Ni({name:"BackgroundCubeMaterial",uniforms:Yr(gs.backgroundCube.uniforms),vertexShader:gs.backgroundCube.vertexShader,fragmentShader:gs.backgroundCube.fragmentShader,side:Ln,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(A,w,x){this.matrixWorld.copyPosition(x.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=M,c.material.uniforms.backgroundBlurriness.value=S.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(GM.makeRotationFromEuler(S.backgroundRotation)).transpose(),M.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(b0),c.material.toneMapped=rt.getTransfer(M.colorSpace)!==Ct,(h!==M||u!==M.version||f!==n.toneMapping)&&(c.material.needsUpdate=!0,h=M,u=M.version,f=n.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null)):M&&M.isTexture&&(l===void 0&&(l=new Ne(new ls(2,2),new Ni({name:"BackgroundMaterial",uniforms:Yr(gs.background.uniforms),vertexShader:gs.background.vertexShader,fragmentShader:gs.background.fragmentShader,side:us,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=M,l.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,l.material.toneMapped=rt.getTransfer(M.colorSpace)!==Ct,M.matrixAutoUpdate===!0&&M.updateMatrix(),l.material.uniforms.uvTransform.value.copy(M.matrix),(h!==M||u!==M.version||f!==n.toneMapping)&&(l.material.needsUpdate=!0,h=M,u=M.version,f=n.toneMapping),l.layers.enableAll(),y.unshift(l,l.geometry,l.material,0,0,null))}function p(y,S){y.getRGB(Mh,vf(n)),t.buffers.color.setClear(Mh.r,Mh.g,Mh.b,S,r)}function g(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(y,S=1){a.set(y),o=S,p(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(y){o=y,p(a,o)},render:m,addToRenderList:_,dispose:g}}function WM(n,e){let t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=f(null),r=s,a=!1;function o(D,z,W,L,q){let Z=!1,X=u(D,L,W,z);r!==X&&(r=X,c(r.object)),Z=d(D,L,W,q),Z&&m(D,L,W,q),q!==null&&e.update(q,n.ELEMENT_ARRAY_BUFFER),(Z||a)&&(a=!1,M(D,z,W,L),q!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(q).buffer))}function l(){return n.createVertexArray()}function c(D){return n.bindVertexArray(D)}function h(D){return n.deleteVertexArray(D)}function u(D,z,W,L){let q=L.wireframe===!0,Z=i[z.id];Z===void 0&&(Z={},i[z.id]=Z);let X=D.isInstancedMesh===!0?D.id:0,he=Z[X];he===void 0&&(he={},Z[X]=he);let $=he[W.id];$===void 0&&($={},he[W.id]=$);let re=$[q];return re===void 0&&(re=f(l()),$[q]=re),re}function f(D){let z=[],W=[],L=[];for(let q=0;q<t;q++)z[q]=0,W[q]=0,L[q]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:z,enabledAttributes:W,attributeDivisors:L,object:D,attributes:{},index:null}}function d(D,z,W,L){let q=r.attributes,Z=z.attributes,X=0,he=W.getAttributes();for(let $ in he)if(he[$].location>=0){let le=q[$],Ue=Z[$];if(Ue===void 0&&($==="instanceMatrix"&&D.instanceMatrix&&(Ue=D.instanceMatrix),$==="instanceColor"&&D.instanceColor&&(Ue=D.instanceColor)),le===void 0||le.attribute!==Ue||Ue&&le.data!==Ue.data)return!0;X++}return r.attributesNum!==X||r.index!==L}function m(D,z,W,L){let q={},Z=z.attributes,X=0,he=W.getAttributes();for(let $ in he)if(he[$].location>=0){let le=Z[$];le===void 0&&($==="instanceMatrix"&&D.instanceMatrix&&(le=D.instanceMatrix),$==="instanceColor"&&D.instanceColor&&(le=D.instanceColor));let Ue={};Ue.attribute=le,le&&le.data&&(Ue.data=le.data),q[$]=Ue,X++}r.attributes=q,r.attributesNum=X,r.index=L}function _(){let D=r.newAttributes;for(let z=0,W=D.length;z<W;z++)D[z]=0}function p(D){g(D,0)}function g(D,z){let W=r.newAttributes,L=r.enabledAttributes,q=r.attributeDivisors;W[D]=1,L[D]===0&&(n.enableVertexAttribArray(D),L[D]=1),q[D]!==z&&(n.vertexAttribDivisor(D,z),q[D]=z)}function y(){let D=r.newAttributes,z=r.enabledAttributes;for(let W=0,L=z.length;W<L;W++)z[W]!==D[W]&&(n.disableVertexAttribArray(W),z[W]=0)}function S(D,z,W,L,q,Z,X){X===!0?n.vertexAttribIPointer(D,z,W,q,Z):n.vertexAttribPointer(D,z,W,L,q,Z)}function M(D,z,W,L){_();let q=L.attributes,Z=W.getAttributes(),X=z.defaultAttributeValues;for(let he in Z){let $=Z[he];if($.location>=0){let re=q[he];if(re===void 0&&(he==="instanceMatrix"&&D.instanceMatrix&&(re=D.instanceMatrix),he==="instanceColor"&&D.instanceColor&&(re=D.instanceColor)),re!==void 0){let le=re.normalized,Ue=re.itemSize,Ze=e.get(re);if(Ze===void 0)continue;let te=Ze.buffer,we=Ze.type,Ie=Ze.bytesPerElement,Ge=we===n.INT||we===n.UNSIGNED_INT||re.gpuType===Dc;if(re.isInterleavedBufferAttribute){let Ae=re.data,et=Ae.isInterleavedBuffer===!0?Ae.stride:Ae.itemSize,ln=re.offset;if(Ae.isInstancedInterleavedBuffer||Ae.isInstancedBufferAttribute){for(let We=0;We<$.locationSize;We++)g($.location+We,Ae.meshPerAttribute);D.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=Ae.meshPerAttribute*Ae.count)}else for(let We=0;We<$.locationSize;We++)p($.location+We);n.bindBuffer(n.ARRAY_BUFFER,te);for(let We=0;We<$.locationSize;We++)S($.location+We,Ue/$.locationSize,we,le,et*Ie,(ln+Ue/$.locationSize*We)*Ie,Ge)}else{if(re.isInstancedBufferAttribute){for(let Ae=0;Ae<$.locationSize;Ae++)g($.location+Ae,re.meshPerAttribute);D.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=re.meshPerAttribute*re.count)}else for(let Ae=0;Ae<$.locationSize;Ae++)p($.location+Ae);n.bindBuffer(n.ARRAY_BUFFER,te);for(let Ae=0;Ae<$.locationSize;Ae++)S($.location+Ae,Ue/$.locationSize,we,le,Ue*Ie,Ue/$.locationSize*Ae*Ie,Ge)}}else if(X!==void 0){let le=X[he];if(le!==void 0)switch(le.length){case 2:n.vertexAttrib2fv($.location,le);break;case 3:n.vertexAttrib3fv($.location,le);break;case 4:n.vertexAttrib4fv($.location,le);break;default:n.vertexAttrib1fv($.location,le)}}}}y()}function A(){I();for(let D in i){let z=i[D];for(let W in z){let L=z[W];for(let q in L){let Z=L[q];for(let X in Z)h(Z[X].object),delete Z[X];delete L[q]}}delete i[D]}}function w(D){if(i[D.id]===void 0)return;let z=i[D.id];for(let W in z){let L=z[W];for(let q in L){let Z=L[q];for(let X in Z)h(Z[X].object),delete Z[X];delete L[q]}}delete i[D.id]}function x(D){for(let z in i){let W=i[z];for(let L in W){let q=W[L];if(q[D.id]===void 0)continue;let Z=q[D.id];for(let X in Z)h(Z[X].object),delete Z[X];delete q[D.id]}}}function T(D){for(let z in i){let W=i[z],L=D.isInstancedMesh===!0?D.id:0,q=W[L];if(q!==void 0){for(let Z in q){let X=q[Z];for(let he in X)h(X[he].object),delete X[he];delete q[Z]}delete W[L],Object.keys(W).length===0&&delete i[z]}}}function I(){C(),a=!0,r!==s&&(r=s,c(r.object))}function C(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:I,resetDefaultState:C,dispose:A,releaseStatesOfGeometry:w,releaseStatesOfObject:T,releaseStatesOfProgram:x,initAttributes:_,enableAttribute:p,disableUnusedAttributes:y}}function XM(n,e,t){let i;function s(l){i=l}function r(l,c){n.drawArrays(i,l,c),t.update(c,i,1)}function a(l,c,h){h!==0&&(n.drawArraysInstanced(i,l,c,h),t.update(c,i,h))}function o(l,c,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,h);let f=0;for(let d=0;d<h;d++)f+=c[d];t.update(f,i,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function qM(n,e,t,i){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let x=e.get("EXT_texture_filter_anisotropic");s=n.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(x){return!(x!==Ui&&i.convert(x)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(x){let T=x===ji&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(x!==hi&&x!==Mi&&!T&&i.convert(x)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE))}function l(x){if(x==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";x="mediump"}return x==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",h=l(c);h!==c&&(Oe("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),f=t.logarithmicDepthBuffer===!0&&u===!1;t.reversedDepthBuffer===!0&&u===!1&&Oe("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&u===!0&&Oe("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let d=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),m=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=n.getParameter(n.MAX_TEXTURE_SIZE),p=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),g=n.getParameter(n.MAX_VERTEX_ATTRIBS),y=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),S=n.getParameter(n.MAX_VARYING_VECTORS),M=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),A=n.getParameter(n.MAX_SAMPLES),w=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:f,reversedDepthBuffer:u,maxTextures:d,maxVertexTextures:m,maxTextureSize:_,maxCubemapSize:p,maxAttributes:g,maxVertexUniforms:y,maxVaryings:S,maxFragmentUniforms:M,maxSamples:A,samples:w}}function YM(n){let e=this,t=null,i=0,s=!1,r=!1,a=new Yi,o=new Ke,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){let d=u.length!==0||f||i!==0||s;return s=f,i=u.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){t=h(u,f,0)},this.setState=function(u,f,d){let m=u.clippingPlanes,_=u.clipIntersection,p=u.clipShadows,g=n.get(u);if(!s||m===null||m.length===0||r&&!p)r?h(null):c();else{let y=r?0:i,S=y*4,M=g.clippingState||null;l.value=M,M=h(m,f,S,d);for(let A=0;A!==S;++A)M[A]=t[A];g.clippingState=M,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function h(u,f,d,m){let _=u!==null?u.length:0,p=null;if(_!==0){if(p=l.value,m!==!0||p===null){let g=d+_*4,y=f.matrixWorldInverse;o.getNormalMatrix(y),(p===null||p.length<g)&&(p=new Float32Array(g));for(let S=0,M=d;S!==_;++S,M+=4)a.copy(u[S]).applyMatrix4(y,o),a.normal.toArray(p,M),p[M+3]=a.constant}l.value=p,l.needsUpdate=!0}return e.numPlanes=_,e.numIntersection=0,p}}var al=class extends _i{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];this.texture=new Do(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new vt(5,5,5),r=new Ni({name:"CubemapFromEquirect",uniforms:Yr(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Ln,blending:Gr});r.uniforms.tEquirect.value=t;let a=new Ne(s,r),o=t.minFilter;return t.minFilter===Di&&(t.minFilter=Mn),new Ua(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,i=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,i,s);e.setRenderTarget(r)}},t0=256,KM=3,$M=20,E0=256,T0=16,ZM=3,JM=new F,jM=new De,Sh=class n{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new Ua(1,10,null),this._boxMesh=new Ne(new vt(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,i=.1,s=100,r={}){let{size:a=256,position:o=JM}=r,l=this._renderer;this._setSize(a);let c=this._allocateTarget(),h=this._getSourceTarget(!0);t>0&&(h.texture.mipmapsAutoUpdate=!1);let u=l.autoClear,f=l.autoClearColor,d=l.autoClearDepth,m=l.autoClearStencil,_=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,_===null&&(e.background=l.getClearColor(jM));let p=new Ua(i,s,h);return p.position.copy(o),p.update(l,e),l.autoClear=u,l.autoClearColor=f,l.autoClearDepth=d,l.autoClearStencil=m,e.background=_,t>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=s0(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=i0(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(t0,_f(e))}_fromTexture(e,t){e.mapping===Wr||e.mapping===za?this._setSize(e.image.length===0?t0:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let i=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(i),i}_allocateTarget(){let e=this._cubeSize,t=n0(e,!1,!1),i=Math.log2(e)-KM;for(let s=0;s<=i;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==t||e&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=n0(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,i){let s=this._boxMesh,r=this._cubeCamera;s.material=i,r.renderTarget=e,r.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===Wr||e.mapping===za?(this._cubemapMaterial===null&&(this._cubemapMaterial=s0()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=i0()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=QM(),this._integrationMaterial=ev());let t=this._cubeSize,i=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/T0);for(let a=0;a<=i;a++){let o=n.lodToRoughness(a,i);if(a>i-ZM)r.roughness.value=o,this._renderCube(e,a,this._integrationMaterial);else{let l=o>0?Math.log2(t)+.5*Math.log2(6/(E0*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=l,this._renderCube(e,a,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=tv());let i=this._blurMaterial,s=i.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._renderCube(e,0,i),s.envMap.value=e.texture,this._renderCube(r,0,i)}};function n0(n,e,t){return new al(n,{minFilter:Di,generateMipmaps:e,type:ji,colorSpace:ei,depthBuffer:t})}function ol(n,e,t){return new Ni({name:n,uniforms:e,vertexShader:st.cube_vert,fragmentShader:t,side:Ln,blending:Gr,depthTest:!1,depthWrite:!1})}function QM(){return ol("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${E0}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function ev(){return ol("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:T0}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function tv(){return ol("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${$M}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function i0(){return ol("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function s0(){return ol("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function nv(n){let e=new WeakMap,t=new WeakMap,i=null;function s(f,d=!1){return f==null?null:d?a(f):r(f)}function r(f){if(f&&f.isTexture){let d=f.mapping;if(d===Pc||d===Lc)if(e.has(f)){let m=e.get(f).texture;return o(m,f.mapping)}else{let m=f.image;if(m&&m.height>0){let _=new al(m.height);return _.fromEquirectangularTexture(n,f),e.set(f,_),f.addEventListener("dispose",c),o(_.texture,f.mapping)}else return null}}return f}function a(f){if(f&&f.isTexture&&f.isPMREMTexture!==!0){let d=f.mapping,m=d===Pc||d===Lc,_=d===Wr||d===za;if(m||_){let p=t.get(f),g=p!==void 0?p.texture.pmremVersion:0;if(f.isRenderTargetTexture&&f.pmremVersion!==g)return i===null&&(i=new Sh(n)),p=m?i.fromEquirectangular(f,p):i.fromCubemap(f,p),p.texture.pmremVersion=f.pmremVersion,t.set(f,p),p.texture;if(p!==void 0)return p.texture;{let y=f.image;return m&&y&&y.height>0||_&&y&&l(y)?(i===null&&(i=new Sh(n)),p=m?i.fromEquirectangular(f):i.fromCubemap(f),p.texture.pmremVersion=f.pmremVersion,t.set(f,p),f.addEventListener("dispose",h),p.texture):null}}}return f}function o(f,d){return d===Pc?f.mapping=Wr:d===Lc&&(f.mapping=za),f}function l(f){let d=0,m=6;for(let _=0;_<m;_++)f[_]!==void 0&&d++;return d===m}function c(f){let d=f.target;d.removeEventListener("dispose",c);let m=e.get(d);m!==void 0&&(e.delete(d),m.dispose())}function h(f){let d=f.target;d.removeEventListener("dispose",h);let m=t.get(d);m!==void 0&&(t.delete(d),m.dispose())}function u(){e=new WeakMap,t=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:s,dispose:u}}function iv(n){let e={};function t(i){if(e[i]!==void 0)return e[i];let s=n.getExtension(i);return e[i]=s,s}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){let s=t(i);return s===null&&Rr("WebGLRenderer: "+i+" extension not supported."),s}}}function sv(n,e,t,i){let s={},r=new WeakMap,a=new FinalizationRegistry(m=>delete s[m]);function o(m){l(m.target)}function l(m){m.index!==null&&e.remove(m.index);for(let p in m.attributes)e.remove(m.attributes[p]);m.removeEventListener("dispose",o),delete s[m.id],a.unregister(m);let _=r.get(m);_&&(e.remove(_),r.delete(m)),i.releaseStatesOfGeometry(m),m.isInstancedBufferGeometry===!0&&delete m._maxInstanceCount,t.memory.geometries--}function c(m,_){return s[_.id]!==void 0||(_.addEventListener("dispose",o),s[_.id]=new WeakRef(_),a.register(_,_.id,_),t.memory.geometries++),_}function h(m){let _=m.attributes;for(let p in _)e.update(_[p],n.ARRAY_BUFFER)}function u(m){let _=m.index,p=m.attributes.position,g=0;if(p===void 0)return;let y=_!==null?_.array.length:p.array.length/3-1,S=p.count>=65535?Io:Lr,M=new S(Math.ceil(y/3)*6,1),A=M.array;if(_!==null){let x=_.array;g=_.version;for(let T=0,I=0;T<y;T+=3){let C=x[T+0],D=x[T+1],z=x[T+2];A[I++]=C,A[I++]=D,A[I++]=D,A[I++]=z,A[I++]=z,A[I++]=C}}else{g=p.version;for(let x=0,T=0;x<y;x+=3){let I=x+0,C=x+1,D=x+2;A[T++]=I,A[T++]=C,A[T++]=C,A[T++]=D,A[T++]=D,A[T++]=I}}M.version=g;let w=r.get(m);w&&e.remove(w),r.set(m,M)}function f(m){let _=r.get(m);if(_){let p=m.index;p!==null&&_.version<p.version&&u(m)}else u(m);return r.get(m)}function d(){for(let m in s){let _=s[m].deref();_!==void 0&&l(_)}}return{get:c,update:h,getWireframeAttribute:f,dispose:d}}function rv(n,e,t){let i;function s(u){i=u}let r,a;function o(u){r=u.type,a=u.bytesPerElement}function l(u,f){n.drawElements(i,f,r,u*a),t.update(f,i,1)}function c(u,f,d){d!==0&&(n.drawElementsInstanced(i,f,r,u*a,d),t.update(f,i,d))}function h(u,f,d){if(d===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,f,0,r,u,0,d);let _=0;for(let p=0;p<d;p++)_+=f[p];t.update(_,i,1)}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function av(n){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(t.calls++,a){case n.TRIANGLES:t.triangles+=o*(r/3);break;case n.LINES:t.lines+=o*(r/2);break;case n.LINE_STRIP:t.lines+=o*(r-1);break;case n.LINE_LOOP:t.lines+=o*r;break;case n.POINTS:t.points+=o*r;break;default:qe("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:i}}function ov(n,e,t){let i=new WeakMap,s=new Dt;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0,f=i.get(o);if(f===void 0||f.count!==u){let I=function(){x.dispose(),i.delete(o),o.removeEventListener("dispose",I)};f!==void 0&&f.texture.dispose();let d=o.morphAttributes.position!==void 0,m=o.morphAttributes.normal!==void 0,_=o.morphAttributes.color!==void 0,p=o.morphAttributes.position||[],g=o.morphAttributes.normal||[],y=o.morphAttributes.color||[],S=0;d===!0&&(S=1),m===!0&&(S=2),_===!0&&(S=3);let M=o.attributes.position.count*S,A=1;M>e.maxTextureSize&&(A=Math.ceil(M/e.maxTextureSize),M=e.maxTextureSize);let w=new Float32Array(M*A*4*u),x=new wo(w,M,A,u);x.type=Mi,x.needsUpdate=!0;let T=S*4;for(let C=0;C<u;C++){let D=p[C],z=g[C],W=y[C],L=M*A*4*C;for(let q=0;q<D.count;q++){let Z=q*T;d===!0&&(s.fromBufferAttribute(D,q),w[L+Z+0]=s.x,w[L+Z+1]=s.y,w[L+Z+2]=s.z,w[L+Z+3]=0),m===!0&&(s.fromBufferAttribute(z,q),w[L+Z+4]=s.x,w[L+Z+5]=s.y,w[L+Z+6]=s.z,w[L+Z+7]=0),_===!0&&(s.fromBufferAttribute(W,q),w[L+Z+8]=s.x,w[L+Z+9]=s.y,w[L+Z+10]=s.z,w[L+Z+11]=W.itemSize===4?s.w:1)}}f={count:u,texture:x,size:new je(M,A)},i.set(o,f),o.addEventListener("dispose",I)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",a.morphTexture,t);else{let d=0;for(let _=0;_<c.length;_++)d+=c[_];let m=o.morphTargetsRelative?1:1-d;l.getUniforms().setValue(n,"morphTargetBaseInfluence",m),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",f.texture,t),l.getUniforms().setValue(n,"morphTargetsTextureSize",f.size)}return{update:r}}function lv(n,e,t,i,s){let r=new WeakMap;function a(c){let h=s.render.frame,u=c.geometry,f=e.get(c,u);if(r.get(f)!==h&&(e.update(f),r.set(f,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(t.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,n.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let d=c.skeleton;r.get(d)!==h&&(d.update(),r.set(d,h))}return f}function o(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),i.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:a,dispose:o}}var cv={[Ju]:"LINEAR_TONE_MAPPING",[ju]:"REINHARD_TONE_MAPPING",[Qu]:"CINEON_TONE_MAPPING",[Zo]:"ACES_FILMIC_TONE_MAPPING",[tf]:"AGX_TONE_MAPPING",[nf]:"NEUTRAL_TONE_MAPPING",[ef]:"CUSTOM_TONE_MAPPING"};function hv(n,e,t,i,s,r){let a=new _i(e,t,{type:n,depthBuffer:s,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=null,h=new tn;h.setAttribute("position",new at([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new at([0,2,0,0,2,0],2));let u=new yc({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new Ne(h,u),d=new Br(-1,1,1,-1,0,1),m=null,_=null,p=!1,g,y=null,S=[],M=!1;this.setSize=function(A,w){a.setSize(A,w),o!==null&&o.setSize(A,w),l!==null&&l.setSize(A,w);for(let x=0;x<S.length;x++){let T=S[x];T.setSize&&T.setSize(A,w)}},this.setEffects=function(A){S=A,M=S.length>0&&S[0].isRenderPass===!0;let w=a.width,x=a.height;S.length>0&&o===null&&(o=new _i(w,x,{type:ji,depthBuffer:!1,stencilBuffer:!1}),l=new _i(w,x,{type:ji,depthBuffer:!1,stencilBuffer:!1}));let T=s===!0&&S.some(I=>I.needsDepthTexture===!0);T!==(a.depthTexture!==null)&&(T===!0&&c===null&&(c=new Is(w,x),r===!0&&(c.format=Fs,c.type=qr)),a.dispose(),a.depthTexture=T?c:null,a.resolveDepthBuffer=T,a.storeMultisampledDepthBuffer=T);for(let I=0;I<S.length;I++){let C=S[I];C.setSize&&C.setSize(w,x),T&&C.needsDepthTexture===!0&&C.setDepthTexture&&C.setDepthTexture(c)}},this.begin=function(A,w){if(p||A.toneMapping===ds&&S.length===0)return!1;if(y=w,w!==null){let x=w.width,T=w.height;(a.width!==x||a.height!==T)&&this.setSize(x,T)}return M===!1&&A.setRenderTarget(a),g=A.toneMapping,A.toneMapping=ds,!0},this.hasRenderPass=function(){return M},this.end=function(A,w){A.toneMapping=g,p=!0;let x=a,T=o;for(let I=0;I<S.length;I++){let C=S[I];C.enabled!==!1&&(C.render(A,T,x,w),C.needsSwap!==!1&&(x=T,T=T===o?l:o))}if(m!==A.outputColorSpace||_!==A.toneMapping){m=A.outputColorSpace,_=A.toneMapping,u.defines={},rt.getTransfer(m)===Ct&&(u.defines.SRGB_TRANSFER="");let I=cv[_];I&&(u.defines[I]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=x.texture,A.setRenderTarget(y),A.render(f,d),y=null,p=!1},this.isCompositing=function(){return p},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),h.dispose(),u.dispose()}}var w0=new vn,A0=new Is(1,1),R0=new Uo(1),C0=new wo,I0=new mc,P0=new Do,r0=[],a0=[],o0=new Float32Array(16),l0=new Float32Array(9),c0=new Float32Array(4);function Va(n,e,t){let i=n[0];if(i<=0||i>0)return n;let s=e*t,r=r0[s];if(r===void 0&&(r=new Float32Array(s),r0[s]=r),e!==0){i.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,n[a].toArray(r,o)}return r}function Sn(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function bn(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function Eh(n,e){let t=a0[e];t===void 0&&(t=new Int32Array(e),a0[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function uv(n,e){let t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function fv(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Sn(t,e))return;n.uniform2fv(this.addr,e),bn(t,e)}}function dv(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Sn(t,e))return;n.uniform3fv(this.addr,e),bn(t,e)}}function pv(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Sn(t,e))return;n.uniform4fv(this.addr,e),bn(t,e)}}function mv(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Sn(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),bn(t,e)}else{if(Sn(t,i))return;c0.set(i),n.uniformMatrix2fv(this.addr,!1,c0),bn(t,i)}}function gv(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Sn(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),bn(t,e)}else{if(Sn(t,i))return;l0.set(i),n.uniformMatrix3fv(this.addr,!1,l0),bn(t,i)}}function xv(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Sn(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),bn(t,e)}else{if(Sn(t,i))return;o0.set(i),n.uniformMatrix4fv(this.addr,!1,o0),bn(t,i)}}function _v(n,e){let t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function yv(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Sn(t,e))return;n.uniform2iv(this.addr,e),bn(t,e)}}function Mv(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Sn(t,e))return;n.uniform3iv(this.addr,e),bn(t,e)}}function vv(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Sn(t,e))return;n.uniform4iv(this.addr,e),bn(t,e)}}function Sv(n,e){let t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function bv(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Sn(t,e))return;n.uniform2uiv(this.addr,e),bn(t,e)}}function Ev(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Sn(t,e))return;n.uniform3uiv(this.addr,e),bn(t,e)}}function Tv(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Sn(t,e))return;n.uniform4uiv(this.addr,e),bn(t,e)}}function Th(n){return n.version===0&&(n.compareFunction=pf,n.needsUpdate=!0),n}function wv(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?r=Th(A0):r=w0,t.setTexture2D(e||r,s)}function Av(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture3D(e||I0,s)}function Rv(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_CUBE_SHADOW?r=Th(R0):r=P0,t.setTextureCube(e||r,s)}function Cv(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture2DArray(e||C0,s)}function Iv(n){switch(n){case 5126:return uv;case 35664:return fv;case 35665:return dv;case 35666:return pv;case 35674:return mv;case 35675:return gv;case 35676:return xv;case 5124:case 35670:return _v;case 35667:case 35671:return yv;case 35668:case 35672:return Mv;case 35669:case 35673:return vv;case 5125:return Sv;case 36294:return bv;case 36295:return Ev;case 36296:return Tv;case 35678:case 36198:case 36298:case 36306:case 35682:return wv;case 35679:case 36299:case 36307:return Av;case 35680:case 36300:case 36308:case 36293:return Rv;case 36289:case 36303:case 36311:case 36292:return Cv}}function Pv(n,e){n.uniform1fv(this.addr,e)}function Lv(n,e){let t=Va(e,this.size,2);n.uniform2fv(this.addr,t)}function Nv(n,e){let t=Va(e,this.size,3);n.uniform3fv(this.addr,t)}function Dv(n,e){let t=Va(e,this.size,4);n.uniform4fv(this.addr,t)}function Uv(n,e){let t=Va(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function Fv(n,e){let t=Va(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function Ov(n,e){let t=Va(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function zv(n,e){n.uniform1iv(this.addr,e)}function Bv(n,e){n.uniform2iv(this.addr,e)}function kv(n,e){n.uniform3iv(this.addr,e)}function Hv(n,e){n.uniform4iv(this.addr,e)}function Gv(n,e){n.uniform1uiv(this.addr,e)}function Vv(n,e){n.uniform2uiv(this.addr,e)}function Wv(n,e){n.uniform3uiv(this.addr,e)}function Xv(n,e){n.uniform4uiv(this.addr,e)}function qv(n,e,t){let i=this.cache,s=e.length,r=Eh(t,s);Sn(i,r)||(n.uniform1iv(this.addr,r),bn(i,r));let a;this.type===n.SAMPLER_2D_SHADOW?a=Th(A0):a=w0;for(let o=0;o!==s;++o)t.setTexture2D(e[o]||a,r[o])}function Yv(n,e,t){let i=this.cache,s=e.length,r=Eh(t,s);Sn(i,r)||(n.uniform1iv(this.addr,r),bn(i,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||I0,r[a])}function Kv(n,e,t){let i=this.cache,s=e.length,r=Eh(t,s);Sn(i,r)||(n.uniform1iv(this.addr,r),bn(i,r));let a;this.type===n.SAMPLER_CUBE_SHADOW?a=Th(R0):a=P0;for(let o=0;o!==s;++o)t.setTextureCube(e[o]||a,r[o])}function $v(n,e,t){let i=this.cache,s=e.length,r=Eh(t,s);Sn(i,r)||(n.uniform1iv(this.addr,r),bn(i,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||C0,r[a])}function Zv(n){switch(n){case 5126:return Pv;case 35664:return Lv;case 35665:return Nv;case 35666:return Dv;case 35674:return Uv;case 35675:return Fv;case 35676:return Ov;case 5124:case 35670:return zv;case 35667:case 35671:return Bv;case 35668:case 35672:return kv;case 35669:case 35673:return Hv;case 5125:return Gv;case 36294:return Vv;case 36295:return Wv;case 36296:return Xv;case 35678:case 36198:case 36298:case 36306:case 35682:return qv;case 35679:case 36299:case 36307:return Yv;case 35680:case 36300:case 36308:case 36293:return Kv;case 36289:case 36303:case 36311:case 36292:return $v}}var Lf=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=Iv(t.type)}},Nf=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Zv(t.type)}},Df=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],i)}}},If=/(\w+)(\])?(\[|\.)?/g;function h0(n,e){n.seq.push(e),n.map[e.id]=e}function Jv(n,e,t){let i=n.name,s=i.length;for(If.lastIndex=0;;){let r=If.exec(i),a=If.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){h0(t,c===void 0?new Lf(o,n,e):new Nf(o,n,e));break}else{let u=t.map[o];u===void 0&&(u=new Df(o),h0(t,u)),t=u}}}var Ga=class{constructor(e,t){this.seq=[],this.map={};let i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<i;++a){let o=e.getActiveUniform(t,a),l=e.getUniformLocation(t,o.name);Jv(o,l,this)}let s=[],r=[];for(let a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,i,s){let r=this.map[t];r!==void 0&&r.setValue(e,i,s)}setOptional(e,t,i){let s=t[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,t,i,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],l=i[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){let i=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&i.push(a)}return i}};function u0(n,e,t){let i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}var jv=37297,Qv=0;function eS(n,e){let t=n.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;i.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return i.join(`
`)}var f0=new Ke;function tS(n){rt._getMatrix(f0,rt.workingColorSpace,n);let e=`mat3( ${f0.elements.map(t=>t.toFixed(4))} )`;switch(rt.getTransfer(n)){case Eo:return[e,"LinearTransferOETF"];case Ct:return[e,"sRGBTransferOETF"];default:return Oe("WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function d0(n,e,t){let i=n.getShaderParameter(e,n.COMPILE_STATUS),r=(n.getShaderInfoLog(e)||"").trim();if(i&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+eS(n.getShaderSource(e),o)}else return r}function nS(n,e){let t=tS(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var iS={[Ju]:"Linear",[ju]:"Reinhard",[Qu]:"Cineon",[Zo]:"ACESFilmic",[tf]:"AgX",[nf]:"Neutral",[ef]:"Custom"};function sS(n,e){let t=iS[e];return t===void 0?(Oe("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var vh=new F;function rS(){rt.getLuminanceCoefficients(vh);let n=vh.x.toFixed(4),e=vh.y.toFixed(4),t=vh.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function aS(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(rl).join(`
`)}function oS(n){let e=[];for(let t in n){let i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function lS(n,e){let t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(e,s),a=r.name,o=1;r.type===n.FLOAT_MAT2&&(o=2),r.type===n.FLOAT_MAT3&&(o=3),r.type===n.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:n.getAttribLocation(e,a),locationSize:o}}return t}function rl(n){return n!==""}function p0(n,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function m0(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var cS=/^[ \t]*#include +<([\w\d./]+)>/gm;function Uf(n){return n.replace(cS,hS)}function hS(n,e){let t=st[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return Uf(t)}var uS=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function g0(n){return n.replace(uS,fS)}function fS(n,e,t,i){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function x0(n){let e=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?e+=`
#define HIGH_PRECISION`:n.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var dS={[Hr]:"SHADOWMAP_TYPE_PCF",[Fa]:"SHADOWMAP_TYPE_VSM"};function pS(n){return dS[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var mS={[za]:"ENVMAP_MODE_REFRACTION"};function gS(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":mS[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}var xS={[Zu]:"ENVMAP_BLENDING_MULTIPLY",[Um]:"ENVMAP_BLENDING_MIX",[Fm]:"ENVMAP_BLENDING_ADD"};function _S(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":xS[n.combine]||"ENVMAP_BLENDING_NONE"}function yS(n,e,t,i){let s=n.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,l=pS(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=gS(t),u=_S(t),f=aS(t),d=oS(r),m=s.createProgram(),_,p,g=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(_=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d].filter(rl).join(`
`),_.length>0&&(_+=`
`),p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d].filter(rl).join(`
`),p.length>0&&(p+=`
`)):(_=[x0(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(rl).join(`
`),p=[x0(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==ds?"#define TONE_MAPPING":"",t.toneMapping!==ds?st.tonemapping_pars_fragment:"",t.toneMapping!==ds?sS("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",st.colorspace_pars_fragment,nS("linearToOutputTexel",t.outputColorSpace),rS(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(rl).join(`
`)),a=Uf(a),a=p0(a,t),a=m0(a,t),o=Uf(o),o=p0(o,t),o=m0(o,t),a=g0(a),o=g0(o),t.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,_=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+_,p=["#define varying in",t.glslVersion===gf?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===gf?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let y=g+_+a,S=g+p+o,M=u0(s,s.VERTEX_SHADER,y),A=u0(s,s.FRAGMENT_SHADER,S);s.attachShader(m,M),s.attachShader(m,A),t.index0AttributeName!==void 0?s.bindAttribLocation(m,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(m,0,"position"),s.linkProgram(m);function w(C){if(n.debug.checkShaderErrors){let D=s.getProgramInfoLog(m)||"",z=s.getShaderInfoLog(M)||"",W=s.getShaderInfoLog(A)||"",L=D.trim(),q=z.trim(),Z=W.trim(),X=!0,he=!0;if(s.getProgramParameter(m,s.LINK_STATUS)===!1)if(X=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,m,M,A);else{let $=d0(s,M,"vertex"),re=d0(s,A,"fragment");qe("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(m,s.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+L+`
`+$+`
`+re)}else L!==""?Oe("WebGLProgram: Program Info Log:",L):(q===""||Z==="")&&(he=!1);he&&(C.diagnostics={runnable:X,programLog:L,vertexShader:{log:q,prefix:_},fragmentShader:{log:Z,prefix:p}})}s.deleteShader(M),s.deleteShader(A),x=new Ga(s,m),T=lS(s,m)}let x;this.getUniforms=function(){return x===void 0&&w(this),x};let T;this.getAttributes=function(){return T===void 0&&w(this),T};let I=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return I===!1&&(I=s.getProgramParameter(m,jv)),I},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(m),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Qv++,this.cacheKey=e,this.usedTimes=1,this.program=m,this.vertexShader=M,this.fragmentShader=A,this}var MS=0,Ff=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,i){let s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(i)===!1&&(s.add(i),i.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){let t=this.shaderCache,i=t.get(e);return i===void 0&&(i=new Of(e),t.set(e,i)),i}},Of=class{constructor(e){this.id=MS++,this.code=e,this.usedTimes=0}};function vS(n){return n===sr||n===tl||n===nl}function SS(n,e,t,i,s,r){let a=new Ao,o=new Ff,l=new Set,c=[],h=new Map,u=i.logarithmicDepthBuffer,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(x){return l.add(x),x===0?"uv":`uv${x}`}function m(x,T,I,C,D,z){let W=C.fog,L=D.geometry,q=x.isMeshStandardMaterial||x.isMeshLambertMaterial||x.isMeshPhongMaterial?C.environment:null,Z=x.isMeshStandardMaterial||x.isMeshLambertMaterial&&!x.envMap||x.isMeshPhongMaterial&&!x.envMap,X=e.get(x.envMap||q,Z),he=f[x.type],$=i.precision;x.precision!==null&&($=i.getMaxPrecision(x.precision),$!==x.precision&&Oe("WebGLProgram.getParameters:",x.precision,"not supported, using",$,"instead."));let re=L.morphAttributes.position||L.morphAttributes.normal||L.morphAttributes.color,le=re!==void 0?re.length:0,Ue=0;L.morphAttributes.position!==void 0&&(Ue=1),L.morphAttributes.normal!==void 0&&(Ue=2),L.morphAttributes.color!==void 0&&(Ue=3);let Ze,te,we,Ie;if(he){let Ee=gs[he];Ze=Ee.vertexShader,te=Ee.fragmentShader}else{Ze=x.vertexShader,te=x.fragmentShader;let Ee=o.getVertexShaderStage(x),Nt=o.getFragmentShaderStage(x);o.update(x,Ee,Nt),we=Ee.id,Ie=Nt.id}let Ge=n.getRenderTarget(),Ae=n.state.buffers.depth.getReversed(),et=D.isInstancedMesh===!0,ln=D.isBatchedMesh===!0,We=!!x.map,Lt=!!x.matcap,zt=!!X,mt=zt&&X.isPMREMTexture===!0,On=!!x.aoMap,xn=!!x.lightMap,si=!!x.bumpMap&&x.wireframe===!1,Qt=!!x.normalMap,ss=!!x.displacementMap,Rn=!!x.emissiveMap,wi=!!x.metalnessMap,Ai=!!x.roughnessMap,Ri=x.anisotropy>0,U=x.clearcoat>0,Ci=x.diffuseRoughness>0,Yt=x.dispersion>0,Kt=x.retroreflectivity>0,be=x.iridescence>0,_n=x.sheen>0,Ve=x.transmission>0,$e=Ri&&!!x.anisotropyMap,R=U&&!!x.clearcoatMap,v=U&&!!x.clearcoatNormalMap,k=U&&!!x.clearcoatRoughnessMap,ce=Ci&&!!x.diffuseRoughnessMap,ie=be&&!!x.iridescenceMap,ge=be&&!!x.iridescenceThicknessMap,ve=_n&&!!x.sheenColorMap,J=_n&&!!x.sheenRoughnessMap,Q=!!x.specularMap,_e=!!x.specularColorMap,P=!!x.specularIntensityMap,ne=Ve&&!!x.transmissionMap,K=Ve&&!!x.thicknessMap,ye=!!x.gradientMap,pe=!!x.alphaMap,xe=x.alphaTest>0,ze=!!x.alphaHash,it=!!x.extensions,fe=ds;x.toneMapped&&(Ge===null||Ge.isXRRenderTarget===!0)&&(fe=n.toneMapping);let Be=mt?X.isCompressedCubeTexture?X.image[0].mipmaps:X.mipmaps:null,tt={shaderID:he,shaderType:x.type,shaderName:x.name,vertexShader:Ze,fragmentShader:te,defines:x.defines,customVertexShaderID:we,customFragmentShaderID:Ie,isRawShaderMaterial:x.isRawShaderMaterial===!0,glslVersion:x.glslVersion,precision:$,batching:ln,batchingColor:ln&&D._colorsTexture!==null,instancing:et,instancingColor:et&&D.instanceColor!==null,instancingMorph:et&&D.morphTexture!==null,outputColorSpace:Ge===null?n.outputColorSpace:Ge.isXRRenderTarget===!0?Ge.texture.colorSpace:rt.workingColorSpace,alphaToCoverage:!!x.alphaToCoverage,map:We,matcap:Lt,envMap:zt,envMapMode:zt&&X.mapping,envMapPMREM:mt,envMapMaxLod:mt?Be.length-1:null,envMapSize:mt?Be[0].width:null,aoMap:On,lightMap:xn,bumpMap:si,normalMap:Qt,displacementMap:ss,emissiveMap:Rn,normalMapObjectSpace:Qt&&x.normalMapType===km,normalMapTangentSpace:Qt&&x.normalMapType===xh,packedNormalMap:Qt&&x.normalMapType===xh&&vS(x.normalMap.format),metalnessMap:wi,roughnessMap:Ai,anisotropy:Ri,anisotropyMap:$e,clearcoat:U,clearcoatMap:R,clearcoatNormalMap:v,clearcoatRoughnessMap:k,diffuseRoughness:Ci,diffuseRoughnessMap:ce,dispersion:Yt,retroreflection:Kt,iridescence:be,iridescenceMap:ie,iridescenceThicknessMap:ge,sheen:_n,sheenColorMap:ve,sheenRoughnessMap:J,specularMap:Q,specularColorMap:_e,specularIntensityMap:P,transmission:Ve,transmissionMap:ne,thicknessMap:K,gradientMap:ye,opaque:x.transparent===!1&&x.blending===Oa&&x.alphaToCoverage===!1,alphaMap:pe,alphaTest:xe,alphaHash:ze,combine:x.combine,mapUv:We&&d(x.map.channel),aoMapUv:On&&d(x.aoMap.channel),lightMapUv:xn&&d(x.lightMap.channel),bumpMapUv:si&&d(x.bumpMap.channel),normalMapUv:Qt&&d(x.normalMap.channel),displacementMapUv:ss&&d(x.displacementMap.channel),emissiveMapUv:Rn&&d(x.emissiveMap.channel),metalnessMapUv:wi&&d(x.metalnessMap.channel),roughnessMapUv:Ai&&d(x.roughnessMap.channel),anisotropyMapUv:$e&&d(x.anisotropyMap.channel),clearcoatMapUv:R&&d(x.clearcoatMap.channel),clearcoatNormalMapUv:v&&d(x.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:k&&d(x.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ce&&d(x.diffuseRoughnessMap.channel),iridescenceMapUv:ie&&d(x.iridescenceMap.channel),iridescenceThicknessMapUv:ge&&d(x.iridescenceThicknessMap.channel),sheenColorMapUv:ve&&d(x.sheenColorMap.channel),sheenRoughnessMapUv:J&&d(x.sheenRoughnessMap.channel),specularMapUv:Q&&d(x.specularMap.channel),specularColorMapUv:_e&&d(x.specularColorMap.channel),specularIntensityMapUv:P&&d(x.specularIntensityMap.channel),transmissionMapUv:ne&&d(x.transmissionMap.channel),thicknessMapUv:K&&d(x.thicknessMap.channel),alphaMapUv:pe&&d(x.alphaMap.channel),vertexTangents:!!L.attributes.tangent&&(Qt||Ri),vertexNormals:!!L.attributes.normal,vertexColors:x.vertexColors,vertexAlphas:x.vertexColors===!0&&!!L.attributes.color&&L.attributes.color.itemSize===4,pointsUvs:D.isPoints===!0&&!!L.attributes.uv&&(We||pe),fog:!!W,useFog:x.fog===!0,fogExp2:!!W&&W.isFogExp2,flatShading:x.wireframe===!1&&(x.flatShading===!0||L.attributes.normal===void 0&&Qt===!1&&(x.isMeshLambertMaterial||x.isMeshPhongMaterial||x.isMeshStandardMaterial||x.isMeshPhysicalMaterial)),sizeAttenuation:x.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:Ae,skinning:D.isSkinnedMesh===!0,hasPositionAttribute:L.attributes.position!==void 0,morphTargets:L.morphAttributes.position!==void 0,morphNormals:L.morphAttributes.normal!==void 0,morphColors:L.morphAttributes.color!==void 0,morphTargetsCount:le,morphTextureStride:Ue,numSunLights:T.sun.length,numDirLights:T.directional.length,numPointLights:T.point.length,numSpotLights:T.spot.length,numSpotLightMaps:T.spotLightMap.length,numRectAreaLights:T.rectArea.length,numHemiLights:T.hemi.length,numSunLightShadows:T.sunShadowMap.length,numDirLightShadows:T.directionalShadowMap.length,numPointLightShadows:T.pointShadowMap.length,numSpotLightShadows:T.spotShadowMap.length,numSpotLightShadowsWithMaps:T.numSpotLightShadowsWithMaps,numLightProbes:T.numLightProbes,numLightProbeGrids:z.filter(Ee=>Ee.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:x.dithering,shadowMapEnabled:n.shadowMap.enabled&&I.length>0,shadowMapType:n.shadowMap.type,toneMapping:fe,decodeVideoTexture:We&&x.map.isVideoTexture===!0&&rt.getTransfer(x.map.colorSpace)===Ct,decodeVideoTextureEmissive:Rn&&x.emissiveMap.isVideoTexture===!0&&rt.getTransfer(x.emissiveMap.colorSpace)===Ct,premultipliedAlpha:x.premultipliedAlpha,doubleSided:x.side===Nn,flipSided:x.side===Ln,useDepthPacking:x.depthPacking>=0,depthPacking:x.depthPacking||0,index0AttributeName:x.index0AttributeName,extensionClipCullDistance:it&&x.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(it&&x.extensions.multiDraw===!0||ln)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:x.customProgramCacheKey()};return tt.vertexUv1s=l.has(1),tt.vertexUv2s=l.has(2),tt.vertexUv3s=l.has(3),l.clear(),tt}function _(x){let T=[];if(x.shaderID?T.push(x.shaderID):(T.push(x.customVertexShaderID),T.push(x.customFragmentShaderID)),x.defines!==void 0)for(let I in x.defines)T.push(I),T.push(x.defines[I]);return x.isRawShaderMaterial===!1&&(p(T,x),g(T,x),T.push(n.outputColorSpace)),T.push(x.customProgramCacheKey),T.join()}function p(x,T){x.push(T.precision),x.push(T.outputColorSpace),x.push(T.envMapMode),x.push(T.envMapPMREM),x.push(T.envMapMaxLod),x.push(T.envMapSize),x.push(T.mapUv),x.push(T.alphaMapUv),x.push(T.lightMapUv),x.push(T.aoMapUv),x.push(T.bumpMapUv),x.push(T.normalMapUv),x.push(T.displacementMapUv),x.push(T.emissiveMapUv),x.push(T.metalnessMapUv),x.push(T.roughnessMapUv),x.push(T.anisotropyMapUv),x.push(T.clearcoatMapUv),x.push(T.clearcoatNormalMapUv),x.push(T.clearcoatRoughnessMapUv),x.push(T.diffuseRoughnessMapUv),x.push(T.iridescenceMapUv),x.push(T.iridescenceThicknessMapUv),x.push(T.sheenColorMapUv),x.push(T.sheenRoughnessMapUv),x.push(T.specularMapUv),x.push(T.specularColorMapUv),x.push(T.specularIntensityMapUv),x.push(T.transmissionMapUv),x.push(T.thicknessMapUv),x.push(T.combine),x.push(T.fogExp2),x.push(T.sizeAttenuation),x.push(T.morphTargetsCount),x.push(T.numSunLights),x.push(T.numDirLights),x.push(T.numPointLights),x.push(T.numSpotLights),x.push(T.numSpotLightMaps),x.push(T.numHemiLights),x.push(T.numRectAreaLights),x.push(T.numSunLightShadows),x.push(T.numDirLightShadows),x.push(T.numPointLightShadows),x.push(T.numSpotLightShadows),x.push(T.numSpotLightShadowsWithMaps),x.push(T.numLightProbes),x.push(T.numLightProbeGrids),x.push(T.shadowMapType),x.push(T.toneMapping),x.push(T.numClippingPlanes),x.push(T.numClipIntersection),x.push(T.depthPacking)}function g(x,T){a.disableAll(),T.instancing&&a.enable(0),T.instancingColor&&a.enable(1),T.instancingMorph&&a.enable(2),T.matcap&&a.enable(3),T.envMap&&a.enable(4),T.normalMapObjectSpace&&a.enable(5),T.normalMapTangentSpace&&a.enable(6),T.clearcoat&&a.enable(7),T.iridescence&&a.enable(8),T.alphaTest&&a.enable(9),T.vertexColors&&a.enable(10),T.vertexAlphas&&a.enable(11),T.vertexUv1s&&a.enable(12),T.vertexUv2s&&a.enable(13),T.vertexUv3s&&a.enable(14),T.vertexTangents&&a.enable(15),T.anisotropy&&a.enable(16),T.alphaHash&&a.enable(17),T.batching&&a.enable(18),T.dispersion&&a.enable(19),T.retroreflection&&a.enable(24),T.diffuseRoughness&&a.enable(25),T.batchingColor&&a.enable(20),T.gradientMap&&a.enable(21),T.packedNormalMap&&a.enable(22),T.vertexNormals&&a.enable(23),x.push(a.mask),a.disableAll(),T.fog&&a.enable(0),T.useFog&&a.enable(1),T.flatShading&&a.enable(2),T.logarithmicDepthBuffer&&a.enable(3),T.reversedDepthBuffer&&a.enable(4),T.skinning&&a.enable(5),T.morphTargets&&a.enable(6),T.morphNormals&&a.enable(7),T.morphColors&&a.enable(8),T.premultipliedAlpha&&a.enable(9),T.shadowMapEnabled&&a.enable(10),T.doubleSided&&a.enable(11),T.flipSided&&a.enable(12),T.useDepthPacking&&a.enable(13),T.dithering&&a.enable(14),T.transmission&&a.enable(15),T.sheen&&a.enable(16),T.opaque&&a.enable(17),T.pointsUvs&&a.enable(18),T.decodeVideoTexture&&a.enable(19),T.decodeVideoTextureEmissive&&a.enable(20),T.alphaToCoverage&&a.enable(21),T.numLightProbeGrids>0&&a.enable(22),T.hasPositionAttribute&&a.enable(23),x.push(a.mask)}function y(x){let T=f[x.type],I;if(T){let C=gs[T];I=jm.clone(C.uniforms)}else I=x.uniforms;return I}function S(x,T){let I=h.get(T);return I!==void 0?++I.usedTimes:(I=new yS(n,T,x,s),c.push(I),h.set(T,I)),I}function M(x){if(--x.usedTimes===0){let T=c.indexOf(x);c[T]=c[c.length-1],c.pop(),h.delete(x.cacheKey),x.destroy()}}function A(x){o.remove(x)}function w(){o.dispose()}return{getParameters:m,getProgramCacheKey:_,getUniforms:y,acquireProgram:S,releaseProgram:M,releaseShaderCache:A,programs:c,dispose:w}}function bS(){let n=new WeakMap;function e(a){return n.has(a)}function t(a){let o=n.get(a);return o===void 0&&(o={},n.set(a,o)),o}function i(a){n.delete(a)}function s(a,o,l){n.get(a)[o]=l}function r(){n=new WeakMap}return{has:e,get:t,remove:i,update:s,dispose:r}}function ES(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.materialVariant!==e.materialVariant?n.materialVariant-e.materialVariant:n.z!==e.z?n.z-e.z:n.id-e.id}function _0(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function y0(){let n=[],e=0,t=[],i=[],s=[];function r(){e=0,t.length=0,i.length=0,s.length=0}function a(f){let d=0;return f.isInstancedMesh&&(d+=2),f.isSkinnedMesh&&(d+=1),d}function o(f,d,m,_,p,g){let y=n[e];return y===void 0?(y={id:f.id,object:f,geometry:d,material:m,materialVariant:a(f),groupOrder:_,renderOrder:f.renderOrder,z:p,group:g},n[e]=y):(y.id=f.id,y.object=f,y.geometry=d,y.material=m,y.materialVariant=a(f),y.groupOrder=_,y.renderOrder=f.renderOrder,y.z=p,y.group=g),e++,y}function l(f,d,m,_,p,g,y){y.reversedDepth===!0&&(p=-p);let S=o(f,d,m,_,p,g);m.transmission>0?i.push(S):m.transparent===!0?s.push(S):t.push(S)}function c(f,d,m,_,p,g){let y=o(f,d,m,_,p,g);m.transmission>0?i.unshift(y):m.transparent===!0?s.unshift(y):t.unshift(y)}function h(f,d){t.length>1&&t.sort(f||ES),i.length>1&&i.sort(d||_0),s.length>1&&s.sort(d||_0)}function u(){for(let f=e,d=n.length;f<d;f++){let m=n[f];if(m.id===null)break;m.id=null,m.object=null,m.geometry=null,m.material=null,m.group=null}}return{opaque:t,transmissive:i,transparent:s,init:r,push:l,unshift:c,finish:u,sort:h}}function TS(){let n=new WeakMap;function e(i,s){let r=n.get(i),a;return r===void 0?(a=new y0,n.set(i,[a])):s>=r.length?(a=new y0,r.push(a)):a=r[s],a}function t(){n=new WeakMap}return{get:e,dispose:t}}function wS(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new F,color:new De};break;case"SpotLight":t={position:new F,direction:new F,color:new De,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new F,color:new De,distance:0,decay:0};break;case"HemisphereLight":t={direction:new F,skyColor:new De,groundColor:new De};break;case"RectAreaLight":t={color:new De,position:new F,halfWidth:new F,halfHeight:new F};break}return n[e.id]=t,t}}}function AS(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new je};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new je};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new je,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}var RS=0;function CS(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function IS(n){let e=new wS,t=AS(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new F);let s=new F,r=new Ye,a=new Ye;function o(c){let h=0,u=0,f=0;for(let z=0;z<9;z++)i.probe[z].set(0,0,0);let d=0,m=0,_=0,p=0,g=0,y=0,S=0,M=0,A=0,w=0,x=0,T=0,I=0,C=0;c.sort(CS);for(let z=0,W=c.length;z<W;z++){let L=c[z],q=L.color,Z=L.intensity,X=L.distance,he=null;if(L.shadow&&L.shadow.map&&(L.shadow.map.texture.format===sr?he=L.shadow.map.texture:he=L.shadow.map.depthTexture||L.shadow.map.texture),L.isAmbientLight)h+=q.r*Z,u+=q.g*Z,f+=q.b*Z;else if(L.isLightProbe){for(let $=0;$<9;$++)i.probe[$].addScaledVector(L.sh.coefficients[$],Z);C++}else if(L.isSunLight){let $=e.get(L);if($.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){let re=L.shadow,le=t.get(L);le.shadowIntensity=re.intensity,le.shadowBias=re.bias,le.shadowNormalBias=re.normalBias,le.shadowRadius=re.radius,le.shadowMapSize.copy(re.mapSize).multiply(re.getFrameExtents()),i.sunShadow[m]=le,i.sunShadowMap[m]=he;let Ue=re.getViewportCount();for(let Ze=0;Ze<Ue;Ze++)i.sunShadowMatrix[_+Ze]=re.getMatrix(Ze),i.sunShadowCascade[_+Ze]=re._cascadeData[Ze];_+=Ue,m++}i.sun[d]=$,d++}else if(L.isDirectionalLight){let $=e.get(L);if($.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){let re=L.shadow,le=t.get(L);le.shadowIntensity=re.intensity,le.shadowBias=re.bias,le.shadowNormalBias=re.normalBias,le.shadowRadius=re.radius,le.shadowMapSize=re.mapSize,i.directionalShadow[p]=le,i.directionalShadowMap[p]=he,i.directionalShadowMatrix[p]=L.shadow.matrix,A++}i.directional[p]=$,p++}else if(L.isSpotLight){let $=e.get(L);$.position.setFromMatrixPosition(L.matrixWorld),$.color.copy(q).multiplyScalar(Z),$.distance=X,$.coneCos=Math.cos(L.angle),$.penumbraCos=Math.cos(L.angle*(1-L.penumbra)),$.decay=L.decay,i.spot[y]=$;let re=L.shadow;if(L.map&&(i.spotLightMap[T]=L.map,T++,re.updateMatrices(L),L.castShadow&&I++),i.spotLightMatrix[y]=re.matrix,L.castShadow){let le=t.get(L);le.shadowIntensity=re.intensity,le.shadowBias=re.bias,le.shadowNormalBias=re.normalBias,le.shadowRadius=re.radius,le.shadowMapSize=re.mapSize,i.spotShadow[y]=le,i.spotShadowMap[y]=he,x++}y++}else if(L.isRectAreaLight){let $=e.get(L);$.color.copy(q).multiplyScalar(Z),$.halfWidth.set(L.width*.5,0,0),$.halfHeight.set(0,L.height*.5,0),i.rectArea[S]=$,S++}else if(L.isPointLight){let $=e.get(L);if($.color.copy(L.color).multiplyScalar(L.intensity),$.distance=L.distance,$.decay=L.decay,L.castShadow){let re=L.shadow,le=t.get(L);le.shadowIntensity=re.intensity,le.shadowBias=re.bias,le.shadowNormalBias=re.normalBias,le.shadowRadius=re.radius,le.shadowMapSize=re.mapSize,le.shadowCameraNear=re.camera.near,le.shadowCameraFar=re.camera.far,i.pointShadow[g]=le,i.pointShadowMap[g]=he,i.pointShadowMatrix[g]=L.shadow.matrix,w++}i.point[g]=$,g++}else if(L.isHemisphereLight){let $=e.get(L);$.skyColor.copy(L.color).multiplyScalar(Z),$.groundColor.copy(L.groundColor).multiplyScalar(Z),i.hemi[M]=$,M++}}S>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=Te.LTC_FLOAT_1,i.rectAreaLTC2=Te.LTC_FLOAT_2):(i.rectAreaLTC1=Te.LTC_HALF_1,i.rectAreaLTC2=Te.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=u,i.ambient[2]=f;let D=i.hash;(D.sunLength!==d||D.directionalLength!==p||D.pointLength!==g||D.spotLength!==y||D.rectAreaLength!==S||D.hemiLength!==M||D.numSunShadows!==m||D.numDirectionalShadows!==A||D.numPointShadows!==w||D.numSpotShadows!==x||D.numSpotMaps!==T||D.numLightProbes!==C)&&(i.sun.length=d,i.directional.length=p,i.spot.length=y,i.rectArea.length=S,i.point.length=g,i.hemi.length=M,i.sunShadow.length=m,i.sunShadowMap.length=m,i.sunShadowMatrix.length=_,i.sunShadowCascade.length=_,i.directionalShadow.length=A,i.directionalShadowMap.length=A,i.directionalShadowMatrix.length=A,i.pointShadow.length=w,i.pointShadowMap.length=w,i.pointShadowMatrix.length=w,i.spotShadow.length=x,i.spotShadowMap.length=x,i.spotLightMatrix.length=x+T-I,i.spotLightMap.length=T,i.numSpotLightShadowsWithMaps=I,i.numLightProbes=C,D.sunLength=d,D.directionalLength=p,D.pointLength=g,D.spotLength=y,D.rectAreaLength=S,D.hemiLength=M,D.numSunShadows=m,D.numDirectionalShadows=A,D.numPointShadows=w,D.numSpotShadows=x,D.numSpotMaps=T,D.numLightProbes=C,i.version=RS++)}function l(c,h){let u=0,f=0,d=0,m=0,_=0,p=0,g=h.matrixWorldInverse;for(let y=0,S=c.length;y<S;y++){let M=c[y];if(M.isSunLight){let A=i.sun[u];A.direction.setFromMatrixPosition(M.matrixWorld),A.direction.transformDirection(g),u++}else if(M.isDirectionalLight){let A=i.directional[f];A.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),A.direction.sub(s),A.direction.transformDirection(g),f++}else if(M.isSpotLight){let A=i.spot[m];A.position.setFromMatrixPosition(M.matrixWorld),A.position.applyMatrix4(g),A.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),A.direction.sub(s),A.direction.transformDirection(g),m++}else if(M.isRectAreaLight){let A=i.rectArea[_];A.position.setFromMatrixPosition(M.matrixWorld),A.position.applyMatrix4(g),a.identity(),r.copy(M.matrixWorld),r.premultiply(g),a.extractRotation(r),A.halfWidth.set(M.width*.5,0,0),A.halfHeight.set(0,M.height*.5,0),A.halfWidth.applyMatrix4(a),A.halfHeight.applyMatrix4(a),_++}else if(M.isPointLight){let A=i.point[d];A.position.setFromMatrixPosition(M.matrixWorld),A.position.applyMatrix4(g),d++}else if(M.isHemisphereLight){let A=i.hemi[p];A.direction.setFromMatrixPosition(M.matrixWorld),A.direction.transformDirection(g),p++}}}return{setup:o,setupView:l,state:i}}function M0(n){let e=new IS(n),t=[],i=[],s=[];function r(u){h.camera=u,t.length=0,i.length=0,s.length=0}function a(u){u.isLightProbeGrid?s.push(u):t.push(u)}function o(u){i.push(u)}function l(){e.setup(t),s.sort((u,f)=>u.priority-f.priority||u.id-f.id)}function c(u){e.setupView(t,u)}let h={lightsArray:t,shadowsArray:i,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function PS(n){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new M0(n),e.set(s,[o])):r>=a.length?(o=new M0(n),a.push(o)):o=a[r],o}function i(){e=new WeakMap}return{get:t,dispose:i}}var LS=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,NS=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,DS=[new F(1,0,0),new F(-1,0,0),new F(0,1,0),new F(0,-1,0),new F(0,0,1),new F(0,0,-1)],US=[new F(0,-1,0),new F(0,-1,0),new F(0,0,1),new F(0,0,-1),new F(0,-1,0),new F(0,-1,0)],v0=new Ye,sl=new F,Pf=new F;function FS(n,e,t){let i=new nr,s=new je,r=new je,a=new Dt,o=new Mc,l=new vc,c={},h=t.maxTextureSize,u={[us]:Ln,[Ln]:us,[Nn]:Nn},f=new Ni({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new je},radius:{value:4}},vertexShader:LS,fragmentShader:NS}),d=f.clone();d.defines.HORIZONTAL_PASS=1;let m=new tn;m.setAttribute("position",new un(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let _=new Ne(m,f),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Hr;let g=this.type;this.render=function(w,x,T){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||w.length===0)return;this.type===gm&&(Oe("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Hr);let I=n.getRenderTarget(),C=n.getActiveCubeFace(),D=n.getActiveMipmapLevel(),z=n.state;z.setBlending(Gr),z.buffers.depth.getReversed()===!0?z.buffers.color.setClear(0,0,0,0):z.buffers.color.setClear(1,1,1,1),z.buffers.depth.setTest(!0),z.setScissorTest(!1);let W=g!==this.type;W&&x.traverse(function(L){L.material&&(Array.isArray(L.material)?L.material.forEach(q=>q.needsUpdate=!0):L.material.needsUpdate=!0)});for(let L=0,q=w.length;L<q;L++){let Z=w[L],X=Z.shadow;if(X===void 0){Oe("WebGLShadowMap:",Z,"has no shadow.");continue}if(X.autoUpdate===!1&&X.needsUpdate===!1)continue;s.copy(X.mapSize);let he=X.getFrameExtents();s.multiply(he),r.copy(X.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/he.x),s.x=r.x*he.x,X.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/he.y),s.y=r.y*he.y,X.mapSize.y=r.y));let $=n.state.buffers.depth.getReversed();if(X.camera._reversedDepth=$,X.map===null||W===!0){if(X.map!==null&&(X.map.depthTexture!==null&&(X.map.depthTexture.dispose(),X.map.depthTexture=null),X.map.dispose()),this.type===Fa){if(Z.isPointLight){Oe("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}X.map=new _i(s.x,s.y,{format:sr,type:ji,minFilter:Mn,magFilter:Mn,generateMipmaps:!1}),X.map.texture.name=Z.name+".shadowMap",X.map.depthTexture=new Is(s.x,s.y,Mi),X.map.depthTexture.name=Z.name+".shadowMapDepth",X.map.depthTexture.format=Rs,X.map.depthTexture.compareFunction=null,X.map.depthTexture.minFilter=an,X.map.depthTexture.magFilter=an}else Z.isPointLight?(X.map=new al(s.x),X.map.depthTexture=new Uo(s.x,Ji)):(X.map=new _i(s.x,s.y),X.map.depthTexture=new Is(s.x,s.y,Ji)),X.map.depthTexture.name=Z.name+".shadowMap",X.map.depthTexture.format=Rs,this.type===Hr?(X.map.depthTexture.compareFunction=$?df:ff,X.map.depthTexture.minFilter=Mn,X.map.depthTexture.magFilter=Mn):(X.map.depthTexture.compareFunction=null,X.map.depthTexture.minFilter=an,X.map.depthTexture.magFilter=an);X.camera.updateProjectionMatrix()}X.map.isWebGLCubeRenderTarget!==!0&&(X.map.width!==s.x||X.map.height!==s.y)&&X.map.setSize(s.x,s.y);let re=X.map.isWebGLCubeRenderTarget?6:X.getViewportCount();Z.isPointLight!==!0&&X.updateMatrices(Z,T);let le=(X.camera.layers.mask&4294967294)!==0?X.camera.layers:T.layers;for(let Ue=0;Ue<re;Ue++){let Ze=X.getCamera(Ue);if(Z.isPointLight){let te=X.camera,we=X.matrix,Ie=Z.distance||te.far;Ie!==te.far&&(te.far=Ie,te.updateProjectionMatrix()),sl.setFromMatrixPosition(Z.matrixWorld),te.position.copy(sl),Pf.copy(te.position),Pf.add(DS[Ue]),te.up.copy(US[Ue]),te.lookAt(Pf),te.updateMatrixWorld(),we.makeTranslation(-sl.x,-sl.y,-sl.z),v0.multiplyMatrices(te.projectionMatrix,te.matrixWorldInverse),X._frustum.setFromProjectionMatrix(v0,te.coordinateSystem,te.reversedDepth)}if(X.map.isWebGLCubeRenderTarget)n.setRenderTarget(X.map,Ue),n.clear();else{Ue===0&&(n.setRenderTarget(X.map),n.clear());let te=X.getViewport(Ue);a.set(r.x*te.x,r.y*te.y,r.x*te.z,r.y*te.w),z.viewport(a)}i=X.getFrustum(Ue),M(x,T,Ze,Z,le,this.type)}X.isPointLightShadow!==!0&&this.type===Fa&&y(X,T),X.needsUpdate=!1}g=this.type,p.needsUpdate=!1,n.setRenderTarget(I,C,D)};function y(w,x){let T=e.update(_);f.defines.VSM_SAMPLES!==w.blurSamples&&(f.defines.VSM_SAMPLES=w.blurSamples,d.defines.VSM_SAMPLES=w.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),w.mapPass===null?w.mapPass=new _i(s.x,s.y,{format:sr,type:ji}):(w.mapPass.width!==w.map.width||w.mapPass.height!==w.map.height)&&w.mapPass.setSize(w.map.width,w.map.height),f.uniforms.shadow_pass.value=w.map.depthTexture,f.uniforms.resolution.value.set(w.map.width,w.map.height),f.uniforms.radius.value=w.radius,n.setRenderTarget(w.mapPass),n.clear(),n.renderBufferDirect(x,null,T,f,_,null),d.uniforms.shadow_pass.value=w.mapPass.texture,d.uniforms.resolution.value.set(w.map.width,w.map.height),d.uniforms.radius.value=w.radius,n.setRenderTarget(w.map),n.clear(),n.renderBufferDirect(x,null,T,d,_,null)}function S(w,x,T,I){let C=null,D=T.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(D!==void 0)C=D;else if(C=T.isPointLight===!0?l:o,n.localClippingEnabled&&x.clipShadows===!0&&Array.isArray(x.clippingPlanes)&&x.clippingPlanes.length!==0||x.displacementMap&&x.displacementScale!==0||x.alphaMap&&x.alphaTest>0||x.map&&x.alphaTest>0||x.alphaToCoverage===!0){let z=C.uuid,W=x.uuid,L=c[z];L===void 0&&(L={},c[z]=L);let q=L[W];q===void 0&&(q=C.clone(),L[W]=q,x.addEventListener("dispose",A)),C=q}if(C.visible=x.visible,C.wireframe=x.wireframe,I===Fa?C.side=x.shadowSide!==null?x.shadowSide:x.side:C.side=x.shadowSide!==null?x.shadowSide:u[x.side],C.alphaMap=x.alphaMap,C.alphaTest=x.alphaToCoverage===!0?.5:x.alphaTest,C.map=x.map,C.clipShadows=x.clipShadows,C.clippingPlanes=x.clippingPlanes,C.clipIntersection=x.clipIntersection,C.displacementMap=x.displacementMap,C.displacementScale=x.displacementScale,C.displacementBias=x.displacementBias,C.wireframeLinewidth=x.wireframeLinewidth,C.linewidth=x.linewidth,T.isPointLight===!0&&C.isMeshDistanceMaterial===!0){let z=n.properties.get(C);z.light=T}return C}function M(w,x,T,I,C,D){if(w.visible===!1)return;if(w.layers.test(C)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&D===Fa)&&(!w.frustumCulled||w.intersectsFrustum(i))){w.modelViewMatrix.multiplyMatrices(T.matrixWorldInverse,w.matrixWorld);let L=e.update(w),q=w.material;if(Array.isArray(q)){let Z=L.groups;for(let X=0,he=Z.length;X<he;X++){let $=Z[X],re=q[$.materialIndex];if(re&&re.visible){let le=S(w,re,I,D);w.onBeforeShadow(n,w,x,T,L,le,$),n.renderBufferDirect(T,null,L,le,w,$),w.onAfterShadow(n,w,x,T,L,le,$)}}}else if(q.visible){let Z=S(w,q,I,D);w.onBeforeShadow(n,w,x,T,L,Z,null),n.renderBufferDirect(T,null,L,Z,w,null),w.onAfterShadow(n,w,x,T,L,Z,null)}}let W=w.children;for(let L=0,q=W.length;L<q;L++)M(W[L],x,T,I,C,D)}function A(w){w.target.removeEventListener("dispose",A);for(let T in c){let I=c[T],C=w.target.uuid;C in I&&(I[C].dispose(),delete I[C])}}}function OS(n,e){function t(){let P=!1,ne=new Dt,K=null,ye=new Dt(0,0,0,0);return{setMask:function(pe){K!==pe&&!P&&(n.colorMask(pe,pe,pe,pe),K=pe)},setLocked:function(pe){P=pe},setClear:function(pe,xe,ze,it,fe){fe===!0&&(pe*=it,xe*=it,ze*=it),ne.set(pe,xe,ze,it),ye.equals(ne)===!1&&(n.clearColor(pe,xe,ze,it),ye.copy(ne))},reset:function(){P=!1,K=null,ye.set(-1,0,0,0)}}}function i(){let P=!1,ne=!1,K=null,ye=null,pe=null;return{setReversed:function(xe){if(ne!==xe){let ze=e.get("EXT_clip_control");xe?ze.clipControlEXT(ze.LOWER_LEFT_EXT,ze.ZERO_TO_ONE_EXT):ze.clipControlEXT(ze.LOWER_LEFT_EXT,ze.NEGATIVE_ONE_TO_ONE_EXT),ne=xe;let it=pe;pe=null,this.setClear(it)}},getReversed:function(){return ne},setTest:function(xe){xe?Ae(n.DEPTH_TEST):et(n.DEPTH_TEST)},setMask:function(xe){K!==xe&&!P&&(n.depthMask(xe),K=xe)},setFunc:function(xe){if(ne&&(xe=Zm[xe]),ye!==xe){switch(xe){case ac:n.depthFunc(n.NEVER);break;case oc:n.depthFunc(n.ALWAYS);break;case lc:n.depthFunc(n.LESS);break;case Ma:n.depthFunc(n.LEQUAL);break;case cc:n.depthFunc(n.EQUAL);break;case hc:n.depthFunc(n.GEQUAL);break;case uc:n.depthFunc(n.GREATER);break;case fc:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}ye=xe}},setLocked:function(xe){P=xe},setClear:function(xe){pe!==xe&&(pe=xe,ne&&(xe=1-xe),n.clearDepth(xe))},reset:function(){P=!1,K=null,ye=null,pe=null,ne=!1}}}function s(){let P=!1,ne=null,K=null,ye=null,pe=null,xe=null,ze=null,it=null,fe=null;return{setTest:function(Be){P||(Be?Ae(n.STENCIL_TEST):et(n.STENCIL_TEST))},setMask:function(Be){ne!==Be&&!P&&(n.stencilMask(Be),ne=Be)},setFunc:function(Be,tt,Ee){(K!==Be||ye!==tt||pe!==Ee)&&(n.stencilFunc(Be,tt,Ee),K=Be,ye=tt,pe=Ee)},setOp:function(Be,tt,Ee){(xe!==Be||ze!==tt||it!==Ee)&&(n.stencilOp(Be,tt,Ee),xe=Be,ze=tt,it=Ee)},setLocked:function(Be){P=Be},setClear:function(Be){fe!==Be&&(n.clearStencil(Be),fe=Be)},reset:function(){P=!1,ne=null,K=null,ye=null,pe=null,xe=null,ze=null,it=null,fe=null}}}let r=new t,a=new i,o=new s,l={},c=new WeakMap,h={},u={},f={},d=new WeakMap,m=[],_=null,p=!1,g=null,y=null,S=null,M=null,A=null,w=null,x=null,T=new De(0,0,0),I=0,C=!1,D=null,z=null,W=null,L=null,q=null,Z=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),X=!1,he=0,$=n.getParameter(n.VERSION);$.indexOf("WebGL")!==-1?(he=parseFloat(/^WebGL (\d)/.exec($)[1]),X=he>=1):$.indexOf("OpenGL ES")!==-1&&(he=parseFloat(/^OpenGL ES (\d)/.exec($)[1]),X=he>=2);let re=null,le={},Ue=n.getParameter(n.SCISSOR_BOX),Ze=n.getParameter(n.VIEWPORT),te=new Dt().fromArray(Ue),we=new Dt().fromArray(Ze);function Ie(P,ne,K,ye){let pe=new Uint8Array(4),xe=n.createTexture();n.bindTexture(P,xe),n.texParameteri(P,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(P,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let ze=0;ze<K;ze++)P===n.TEXTURE_3D||P===n.TEXTURE_2D_ARRAY?n.texImage3D(ne,0,n.RGBA,1,1,ye,0,n.RGBA,n.UNSIGNED_BYTE,pe):n.texImage2D(ne+ze,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,pe);return xe}let Ge={};Ge[n.TEXTURE_2D]=Ie(n.TEXTURE_2D,n.TEXTURE_2D,1),Ge[n.TEXTURE_CUBE_MAP]=Ie(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),Ge[n.TEXTURE_2D_ARRAY]=Ie(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),Ge[n.TEXTURE_3D]=Ie(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),Ae(n.DEPTH_TEST),a.setFunc(Ma),si(!1),Qt(Xu),Ae(n.CULL_FACE),On(Gr);function Ae(P){h[P]!==!0&&(n.enable(P),h[P]=!0)}function et(P){h[P]!==!1&&(n.disable(P),h[P]=!1)}function ln(P,ne){return f[P]!==ne?(n.bindFramebuffer(P,ne),f[P]=ne,P===n.DRAW_FRAMEBUFFER&&(f[n.FRAMEBUFFER]=ne),P===n.FRAMEBUFFER&&(f[n.DRAW_FRAMEBUFFER]=ne),!0):!1}function We(P,ne){let K=m,ye=!1;if(P){K=d.get(ne),K===void 0&&(K=[],d.set(ne,K));let pe=P.textures;if(K.length!==pe.length||K[0]!==n.COLOR_ATTACHMENT0){for(let xe=0,ze=pe.length;xe<ze;xe++)K[xe]=n.COLOR_ATTACHMENT0+xe;K.length=pe.length,ye=!0}}else K[0]!==n.BACK&&(K[0]=n.BACK,ye=!0);ye&&n.drawBuffers(K)}function Lt(P){return _!==P?(n.useProgram(P),_=P,!0):!1}let zt={[Vr]:n.FUNC_ADD,[_m]:n.FUNC_SUBTRACT,[ym]:n.FUNC_REVERSE_SUBTRACT};zt[Mm]=n.MIN,zt[vm]=n.MAX;let mt={[Sm]:n.ZERO,[bm]:n.ONE,[Em]:n.SRC_COLOR,[Ku]:n.SRC_ALPHA,[Im]:n.SRC_ALPHA_SATURATE,[Rm]:n.DST_COLOR,[wm]:n.DST_ALPHA,[Tm]:n.ONE_MINUS_SRC_COLOR,[$u]:n.ONE_MINUS_SRC_ALPHA,[Cm]:n.ONE_MINUS_DST_COLOR,[Am]:n.ONE_MINUS_DST_ALPHA,[Pm]:n.CONSTANT_COLOR,[Lm]:n.ONE_MINUS_CONSTANT_COLOR,[Nm]:n.CONSTANT_ALPHA,[Dm]:n.ONE_MINUS_CONSTANT_ALPHA};function On(P,ne,K,ye,pe,xe,ze,it,fe,Be){if(P===Gr){p===!0&&(et(n.BLEND),p=!1);return}if(p===!1&&(Ae(n.BLEND),p=!0),P!==xm){if(P!==g||Be!==C){if((y!==Vr||A!==Vr)&&(n.blendEquation(n.FUNC_ADD),y=Vr,A=Vr),Be)switch(P){case Oa:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case fs:n.blendFunc(n.ONE,n.ONE);break;case qu:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Yu:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:qe("WebGLState: Invalid blending: ",P);break}else switch(P){case Oa:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case fs:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case qu:qe("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Yu:qe("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:qe("WebGLState: Invalid blending: ",P);break}S=null,M=null,w=null,x=null,T.set(0,0,0),I=0,g=P,C=Be}return}pe=pe||ne,xe=xe||K,ze=ze||ye,(ne!==y||pe!==A)&&(n.blendEquationSeparate(zt[ne],zt[pe]),y=ne,A=pe),(K!==S||ye!==M||xe!==w||ze!==x)&&(n.blendFuncSeparate(mt[K],mt[ye],mt[xe],mt[ze]),S=K,M=ye,w=xe,x=ze),(it.equals(T)===!1||fe!==I)&&(n.blendColor(it.r,it.g,it.b,fe),T.copy(it),I=fe),g=P,C=!1}function xn(P,ne){P.side===Nn?et(n.CULL_FACE):Ae(n.CULL_FACE);let K=P.side===Ln;ne&&(K=!K),si(K),P.blending===Oa&&P.transparent===!1?On(Gr):On(P.blending,P.blendEquation,P.blendSrc,P.blendDst,P.blendEquationAlpha,P.blendSrcAlpha,P.blendDstAlpha,P.blendColor,P.blendAlpha,P.premultipliedAlpha),a.setFunc(P.depthFunc),a.setTest(P.depthTest),a.setMask(P.depthWrite),r.setMask(P.colorWrite);let ye=P.stencilWrite;o.setTest(ye),ye&&(o.setMask(P.stencilWriteMask),o.setFunc(P.stencilFunc,P.stencilRef,P.stencilFuncMask),o.setOp(P.stencilFail,P.stencilZFail,P.stencilZPass)),Rn(P.polygonOffset,P.polygonOffsetFactor,P.polygonOffsetUnits),P.alphaToCoverage===!0?Ae(n.SAMPLE_ALPHA_TO_COVERAGE):et(n.SAMPLE_ALPHA_TO_COVERAGE)}function si(P){D!==P&&(P?n.frontFace(n.CW):n.frontFace(n.CCW),D=P)}function Qt(P){P!==pm?(Ae(n.CULL_FACE),P!==z&&(P===Xu?n.cullFace(n.BACK):P===mm?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):et(n.CULL_FACE),z=P}function ss(P){P!==W&&(X&&n.lineWidth(P),W=P)}function Rn(P,ne,K){P?(Ae(n.POLYGON_OFFSET_FILL),(L!==ne||q!==K)&&(L=ne,q=K,a.getReversed()&&(ne=-ne,K=-K),n.polygonOffset(ne,K))):et(n.POLYGON_OFFSET_FILL)}function wi(P){P?Ae(n.SCISSOR_TEST):et(n.SCISSOR_TEST)}function Ai(P){P===void 0&&(P=n.TEXTURE0+Z-1),re!==P&&(n.activeTexture(P),re=P)}function Ri(P,ne,K){K===void 0&&(re===null?K=n.TEXTURE0+Z-1:K=re);let ye=le[K];ye===void 0&&(ye={type:void 0,texture:void 0},le[K]=ye),(ye.type!==P||ye.texture!==ne)&&(re!==K&&(n.activeTexture(K),re=K),n.bindTexture(P,ne||Ge[P]),ye.type=P,ye.texture=ne)}function U(){let P=le[re];P!==void 0&&P.type!==void 0&&(n.bindTexture(P.type,null),P.type=void 0,P.texture=void 0)}function Ci(){try{n.compressedTexImage2D(...arguments)}catch(P){qe("WebGLState:",P)}}function Yt(){try{n.compressedTexImage3D(...arguments)}catch(P){qe("WebGLState:",P)}}function Kt(){try{n.texSubImage2D(...arguments)}catch(P){qe("WebGLState:",P)}}function be(){try{n.texSubImage3D(...arguments)}catch(P){qe("WebGLState:",P)}}function _n(){try{n.compressedTexSubImage2D(...arguments)}catch(P){qe("WebGLState:",P)}}function Ve(){try{n.compressedTexSubImage3D(...arguments)}catch(P){qe("WebGLState:",P)}}function $e(){try{n.texStorage2D(...arguments)}catch(P){qe("WebGLState:",P)}}function R(){try{n.texStorage3D(...arguments)}catch(P){qe("WebGLState:",P)}}function v(){try{n.texImage2D(...arguments)}catch(P){qe("WebGLState:",P)}}function k(){try{n.texImage3D(...arguments)}catch(P){qe("WebGLState:",P)}}function ce(P){return u[P]!==void 0?u[P]:n.getParameter(P)}function ie(P,ne){u[P]!==ne&&(n.pixelStorei(P,ne),u[P]=ne)}function ge(P){te.equals(P)===!1&&(n.scissor(P.x,P.y,P.z,P.w),te.copy(P))}function ve(P){we.equals(P)===!1&&(n.viewport(P.x,P.y,P.z,P.w),we.copy(P))}function J(P,ne){let K=c.get(ne);K===void 0&&(K=new WeakMap,c.set(ne,K));let ye=K.get(P);ye===void 0&&(ye=n.getUniformBlockIndex(ne,P.name),n.uniformBlockBinding(ne,ye,ye),K.set(P,ye))}function Q(P,ne,K){let pe=c.get(ne).get(P);l[pe]!==K&&(n.bindBufferBase(n.UNIFORM_BUFFER,pe,K),l[pe]=K)}function _e(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),n.pixelStorei(n.PACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.pixelStorei(n.PACK_ROW_LENGTH,0),n.pixelStorei(n.PACK_SKIP_PIXELS,0),n.pixelStorei(n.PACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_ROW_LENGTH,0),n.pixelStorei(n.UNPACK_IMAGE_HEIGHT,0),n.pixelStorei(n.UNPACK_SKIP_PIXELS,0),n.pixelStorei(n.UNPACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_SKIP_IMAGES,0),h={},u={},re=null,le={},f={},l={},d=new WeakMap,m=[],_=null,p=!1,g=null,y=null,S=null,M=null,A=null,w=null,x=null,T=new De(0,0,0),I=0,C=!1,D=null,z=null,W=null,L=null,q=null,te.set(0,0,n.canvas.width,n.canvas.height),we.set(0,0,n.canvas.width,n.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:Ae,disable:et,bindFramebuffer:ln,drawBuffers:We,useProgram:Lt,setBlending:On,setMaterial:xn,setFlipSided:si,setCullFace:Qt,setLineWidth:ss,setPolygonOffset:Rn,setScissorTest:wi,activeTexture:Ai,bindTexture:Ri,unbindTexture:U,compressedTexImage2D:Ci,compressedTexImage3D:Yt,texImage2D:v,texImage3D:k,pixelStorei:ie,getParameter:ce,updateUBOMapping:J,uniformBlockBinding:Q,texStorage2D:$e,texStorage3D:R,texSubImage2D:Kt,texSubImage3D:be,compressedTexSubImage2D:_n,compressedTexSubImage3D:Ve,scissor:ge,viewport:ve,reset:_e}}function zS(n,e,t,i,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator=="undefined"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new je,h=new WeakMap,u=new Set,f,d=new WeakMap,m=new Set,_=new FinalizationRegistry(R=>m.delete(R)),p=!1;try{p=typeof OffscreenCanvas!="undefined"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(R,v){return p?new OffscreenCanvas(R,v):ba("canvas")}function y(R,v,k){let ce=1,ie=$e(R);if((ie.width>k||ie.height>k)&&(ce=k/Math.max(ie.width,ie.height)),ce<1)if(typeof HTMLImageElement!="undefined"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement!="undefined"&&R instanceof HTMLCanvasElement||typeof ImageBitmap!="undefined"&&R instanceof ImageBitmap||typeof VideoFrame!="undefined"&&R instanceof VideoFrame){let ge=Math.floor(ce*ie.width),ve=Math.floor(ce*ie.height);f===void 0&&(f=g(ge,ve));let J=v?g(ge,ve):f;return J.width=ge,J.height=ve,J.getContext("2d").drawImage(R,0,0,ge,ve),Oe("WebGLRenderer: Texture has been resized from ("+ie.width+"x"+ie.height+") to ("+ge+"x"+ve+")."),J}else return"data"in R&&Oe("WebGLRenderer: Image in DataTexture is too big ("+ie.width+"x"+ie.height+")."),R;return R}function S(R){return R.generateMipmaps}function M(R){n.generateMipmap(R)}function A(R){return R.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:R.isWebGL3DRenderTarget?n.TEXTURE_3D:R.isWebGLArrayRenderTarget||R.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function w(R,v,k,ce,ie,ge=!1){if(R!==null){if(n[R]!==void 0)return n[R];Oe("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let ve;ce&&(ve=e.get("EXT_texture_norm16"),ve||Oe("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let J=v;if(v===n.RED&&(k===n.FLOAT&&(J=n.R32F),k===n.HALF_FLOAT&&(J=n.R16F),k===n.UNSIGNED_BYTE&&(J=n.R8),k===n.UNSIGNED_SHORT&&ve&&(J=ve.R16_EXT),k===n.SHORT&&ve&&(J=ve.R16_SNORM_EXT)),v===n.RED_INTEGER&&(k===n.UNSIGNED_BYTE&&(J=n.R8UI),k===n.UNSIGNED_SHORT&&(J=n.R16UI),k===n.UNSIGNED_INT&&(J=n.R32UI),k===n.BYTE&&(J=n.R8I),k===n.SHORT&&(J=n.R16I),k===n.INT&&(J=n.R32I)),v===n.RG&&(k===n.FLOAT&&(J=n.RG32F),k===n.HALF_FLOAT&&(J=n.RG16F),k===n.UNSIGNED_BYTE&&(J=n.RG8),k===n.UNSIGNED_SHORT&&ve&&(J=ve.RG16_EXT),k===n.SHORT&&ve&&(J=ve.RG16_SNORM_EXT)),v===n.RG_INTEGER&&(k===n.UNSIGNED_BYTE&&(J=n.RG8UI),k===n.UNSIGNED_SHORT&&(J=n.RG16UI),k===n.UNSIGNED_INT&&(J=n.RG32UI),k===n.BYTE&&(J=n.RG8I),k===n.SHORT&&(J=n.RG16I),k===n.INT&&(J=n.RG32I)),v===n.RGB_INTEGER&&(k===n.UNSIGNED_BYTE&&(J=n.RGB8UI),k===n.UNSIGNED_SHORT&&(J=n.RGB16UI),k===n.UNSIGNED_INT&&(J=n.RGB32UI),k===n.BYTE&&(J=n.RGB8I),k===n.SHORT&&(J=n.RGB16I),k===n.INT&&(J=n.RGB32I)),v===n.RGBA_INTEGER&&(k===n.UNSIGNED_BYTE&&(J=n.RGBA8UI),k===n.UNSIGNED_SHORT&&(J=n.RGBA16UI),k===n.UNSIGNED_INT&&(J=n.RGBA32UI),k===n.BYTE&&(J=n.RGBA8I),k===n.SHORT&&(J=n.RGBA16I),k===n.INT&&(J=n.RGBA32I)),v===n.RGB&&(k===n.UNSIGNED_SHORT&&ve&&(J=ve.RGB16_EXT),k===n.SHORT&&ve&&(J=ve.RGB16_SNORM_EXT),k===n.UNSIGNED_INT_5_9_9_9_REV&&(J=n.RGB9_E5),k===n.UNSIGNED_INT_10F_11F_11F_REV&&(J=n.R11F_G11F_B10F)),v===n.RGBA){let Q=ge?Eo:rt.getTransfer(ie);k===n.FLOAT&&(J=n.RGBA32F),k===n.HALF_FLOAT&&(J=n.RGBA16F),k===n.UNSIGNED_BYTE&&(J=Q===Ct?n.SRGB8_ALPHA8:n.RGBA8),k===n.UNSIGNED_SHORT&&ve&&(J=ve.RGBA16_EXT),k===n.SHORT&&ve&&(J=ve.RGBA16_SNORM_EXT),k===n.UNSIGNED_SHORT_4_4_4_4&&(J=n.RGBA4),k===n.UNSIGNED_SHORT_5_5_5_1&&(J=n.RGB5_A1)}return(J===n.R16F||J===n.R32F||J===n.RG16F||J===n.RG32F||J===n.RGBA16F||J===n.RGBA32F)&&e.get("EXT_color_buffer_float"),J}function x(R,v){let k;return R?v===null||v===Ji||v===qr?k=n.DEPTH24_STENCIL8:v===Mi?k=n.DEPTH32F_STENCIL8:v===ka&&(k=n.DEPTH24_STENCIL8,Oe("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):v===null||v===Ji||v===qr?k=n.DEPTH_COMPONENT24:v===Mi?k=n.DEPTH_COMPONENT32F:v===ka&&(k=n.DEPTH_COMPONENT16),k}function T(R,v){return S(R)===!0||R.isFramebufferTexture&&R.minFilter!==an&&R.minFilter!==Mn?Math.log2(Math.max(v.width,v.height))+1:R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?v.mipmaps.length:1}function I(R){let v=new WeakRef(R);i.get(R).__ref=v,m.add(v),_.register(R,v,v)}function C(R){let v=i.get(R).__ref;v!==void 0&&(m.delete(v),_.unregister(v))}function D(R){W(R.target)}function z(R){L(R.target)}function W(R){R.removeEventListener("dispose",D),C(R),Z(R),R.isVideoTexture&&h.delete(R),R.isHTMLTexture&&u.delete(R)}function L(R){R.removeEventListener("dispose",z),C(R),he(R)}function q(){for(let R of m){let v=R.deref();v!==void 0&&(v.isRenderTarget===!0?L(v):W(v))}m.clear(),u.clear()}function Z(R){let v=i.get(R);if(v.__webglInit===void 0)return;let k=R.source,ce=d.get(k);if(ce){let ie=ce[v.__cacheKey];ie.usedTimes--,ie.usedTimes===0&&X(R),Object.keys(ce).length===0&&d.delete(k)}i.remove(R)}function X(R){let v=i.get(R);n.deleteTexture(v.__webglTexture);let k=R.source,ce=d.get(k);delete ce[v.__cacheKey],a.memory.textures--}function he(R){let v=i.get(R);v.__depthDisposeCallback&&v.__depthDisposeCallback();let k=R.depthTexture;if(k&&k.renderTarget===R&&W(k),R.isWebGLCubeRenderTarget)for(let ie=0;ie<6;ie++){if(Array.isArray(v.__webglFramebuffer[ie]))for(let ge=0;ge<v.__webglFramebuffer[ie].length;ge++)n.deleteFramebuffer(v.__webglFramebuffer[ie][ge]);else n.deleteFramebuffer(v.__webglFramebuffer[ie]);v.__webglDepthbuffer&&n.deleteRenderbuffer(v.__webglDepthbuffer[ie])}else{if(Array.isArray(v.__webglFramebuffer))for(let ie=0;ie<v.__webglFramebuffer.length;ie++)n.deleteFramebuffer(v.__webglFramebuffer[ie]);else n.deleteFramebuffer(v.__webglFramebuffer);if(v.__webglDepthbuffer&&n.deleteRenderbuffer(v.__webglDepthbuffer),v.__webglMultisampledFramebuffer&&n.deleteFramebuffer(v.__webglMultisampledFramebuffer),v.__webglColorRenderbuffer)for(let ie=0;ie<v.__webglColorRenderbuffer.length;ie++)v.__webglColorRenderbuffer[ie]&&n.deleteRenderbuffer(v.__webglColorRenderbuffer[ie]);v.__webglDepthRenderbuffer&&n.deleteRenderbuffer(v.__webglDepthRenderbuffer)}let ce=R.textures;for(let ie=0,ge=ce.length;ie<ge;ie++){let ve=i.get(ce[ie]);ve.__webglTexture&&(n.deleteTexture(ve.__webglTexture),a.memory.textures--),i.remove(ce[ie])}i.remove(R)}let $=0;function re(){$=0}function le(){return $}function Ue(R){$=R}function Ze(){let R=$;return R>=s.maxTextures&&Oe("WebGLTextures: Trying to use "+(R+1)+" texture units while this GPU supports only "+s.maxTextures),$+=1,R}function te(R){let v=[];return v.push(R.wrapS),v.push(R.wrapT),v.push(R.wrapR||0),v.push(R.magFilter),v.push(R.minFilter),v.push(R.anisotropy),v.push(R.internalFormat),v.push(R.format),v.push(R.type),v.push(R.generateMipmaps),v.push(R.mipmapsAutoUpdate),v.push(R.premultiplyAlpha),v.push(R.flipY),v.push(R.unpackAlignment),v.push(R.colorSpace),v.join()}function we(R,v){let k=i.get(R);if(R.isVideoTexture&&_n(R),R.isRenderTargetTexture===!1&&R.isExternalTexture!==!0&&R.version>0&&k.__version!==R.version){let ce=R.image;if(ce===null)Oe("WebGLRenderer: Texture marked for update but no image data found.");else if(ce.complete===!1)Oe("WebGLRenderer: Texture marked for update but image is incomplete");else{xn(k,R,v);return}}else R.isExternalTexture&&(k.__webglTexture=R.sourceTexture?R.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,k.__webglTexture,n.TEXTURE0+v)}function Ie(R,v){let k=i.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&k.__version!==R.version){xn(k,R,v);return}else R.isExternalTexture&&(k.__webglTexture=R.sourceTexture?R.sourceTexture:null);t.bindTexture(n.TEXTURE_2D_ARRAY,k.__webglTexture,n.TEXTURE0+v)}function Ge(R,v){let k=i.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&k.__version!==R.version){xn(k,R,v);return}t.bindTexture(n.TEXTURE_3D,k.__webglTexture,n.TEXTURE0+v)}function Ae(R,v){let k=i.get(R);if(R.version>0&&k.__version!==R.version){si(k,R,v);return}t.bindTexture(n.TEXTURE_CUBE_MAP,k.__webglTexture,n.TEXTURE0+v)}let et={[Ki]:n.REPEAT,[Pi]:n.CLAMP_TO_EDGE,[va]:n.MIRRORED_REPEAT},ln={[an]:n.NEAREST,[Nc]:n.NEAREST_MIPMAP_NEAREST,[Xr]:n.NEAREST_MIPMAP_LINEAR,[Mn]:n.LINEAR,[Ba]:n.LINEAR_MIPMAP_NEAREST,[Di]:n.LINEAR_MIPMAP_LINEAR},We={[Gm]:n.NEVER,[pf]:n.ALWAYS,[Vm]:n.LESS,[ff]:n.LEQUAL,[Wm]:n.EQUAL,[df]:n.GEQUAL,[Xm]:n.GREATER,[qm]:n.NOTEQUAL};function Lt(R,v){if(v.type===Mi&&e.has("OES_texture_float_linear")===!1&&(v.magFilter===Mn||v.magFilter===Ba||v.magFilter===Xr||v.magFilter===Di||v.minFilter===Mn||v.minFilter===Ba||v.minFilter===Xr||v.minFilter===Di)&&Oe("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(R,n.TEXTURE_WRAP_S,et[v.wrapS]),n.texParameteri(R,n.TEXTURE_WRAP_T,et[v.wrapT]),(R===n.TEXTURE_3D||R===n.TEXTURE_2D_ARRAY)&&n.texParameteri(R,n.TEXTURE_WRAP_R,et[v.wrapR]),n.texParameteri(R,n.TEXTURE_MAG_FILTER,ln[v.magFilter]),n.texParameteri(R,n.TEXTURE_MIN_FILTER,ln[v.minFilter]),v.compareFunction&&(n.texParameteri(R,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(R,n.TEXTURE_COMPARE_FUNC,We[v.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(v.magFilter===an||v.minFilter!==Xr&&v.minFilter!==Di||v.type===Mi&&e.has("OES_texture_float_linear")===!1)return;if(v.anisotropy>1||i.get(v).__currentAnisotropy){let k=e.get("EXT_texture_filter_anisotropic");n.texParameterf(R,k.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(v.anisotropy,s.getMaxAnisotropy())),i.get(v).__currentAnisotropy=v.anisotropy}}}function zt(R,v){let k=!1;R.__webglInit===void 0&&(R.__webglInit=!0,v.addEventListener("dispose",D),I(v));let ce=v.source,ie=d.get(ce);ie===void 0&&(ie={},d.set(ce,ie));let ge=te(v);if(ge!==R.__cacheKey){ie[ge]===void 0&&(ie[ge]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,k=!0),ie[ge].usedTimes++;let ve=ie[R.__cacheKey];ve!==void 0&&(ie[R.__cacheKey].usedTimes--,ve.usedTimes===0&&X(v)),R.__cacheKey=ge,R.__webglTexture=ie[ge].texture}return k}function mt(R,v,k){return Math.floor(Math.floor(R/k)/v)}function On(R,v,k,ce){let ge=R.updateRanges;if(ge.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,v.width,v.height,k,ce,v.data);else{ge.sort((P,ne)=>P.start-ne.start);let ve=0;for(let P=1;P<ge.length;P++){let ne=ge[ve],K=ge[P],ye=ne.start+ne.count,pe=mt(K.start,v.width,4),xe=mt(ne.start,v.width,4);K.start<=ye+1&&pe===xe&&mt(K.start+K.count-1,v.width,4)===pe?ne.count=Math.max(ne.count,K.start+K.count-ne.start):(++ve,ge[ve]=K)}ge.length=ve+1;let J=t.getParameter(n.UNPACK_ROW_LENGTH),Q=t.getParameter(n.UNPACK_SKIP_PIXELS),_e=t.getParameter(n.UNPACK_SKIP_ROWS);t.pixelStorei(n.UNPACK_ROW_LENGTH,v.width);for(let P=0,ne=ge.length;P<ne;P++){let K=ge[P],ye=Math.floor(K.start/4),pe=Math.ceil(K.count/4),xe=ye%v.width,ze=Math.floor(ye/v.width),it=pe,fe=1;t.pixelStorei(n.UNPACK_SKIP_PIXELS,xe),t.pixelStorei(n.UNPACK_SKIP_ROWS,ze),t.texSubImage2D(n.TEXTURE_2D,0,xe,ze,it,fe,k,ce,v.data)}R.clearUpdateRanges(),t.pixelStorei(n.UNPACK_ROW_LENGTH,J),t.pixelStorei(n.UNPACK_SKIP_PIXELS,Q),t.pixelStorei(n.UNPACK_SKIP_ROWS,_e)}}function xn(R,v,k){let ce=n.TEXTURE_2D;(v.isDataArrayTexture||v.isCompressedArrayTexture)&&(ce=n.TEXTURE_2D_ARRAY),v.isData3DTexture&&(ce=n.TEXTURE_3D);let ie=zt(R,v),ge=v.source;t.bindTexture(ce,R.__webglTexture,n.TEXTURE0+k);let ve=i.get(ge);if(ge.version!==ve.__version||ie===!0){if(t.activeTexture(n.TEXTURE0+k),(typeof ImageBitmap!="undefined"&&v.image instanceof ImageBitmap)===!1){let fe=rt.getPrimaries(rt.workingColorSpace),Be=v.colorSpace===Os?null:rt.getPrimaries(v.colorSpace),tt=v.colorSpace===Os||fe===Be?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,v.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,tt)}t.pixelStorei(n.UNPACK_ALIGNMENT,v.unpackAlignment);let Q=y(v.image,!1,s.maxTextureSize);Q=Ve(v,Q);let _e=r.convert(v.format,v.colorSpace),P=r.convert(v.type),ne=w(v.internalFormat,_e,P,v.normalized,v.colorSpace,v.isVideoTexture);Lt(ce,v);let K,ye=v.mipmaps,pe=v.isVideoTexture!==!0,xe=ve.__version===void 0||ie===!0,ze=ge.dataReady,it=T(v,Q);if(v.isDepthTexture)ne=x(v.format===Fs,v.type),xe&&(pe?t.texStorage2D(n.TEXTURE_2D,1,ne,Q.width,Q.height):t.texImage2D(n.TEXTURE_2D,0,ne,Q.width,Q.height,0,_e,P,null));else if(v.isDataTexture)if(ye.length>0){pe&&xe&&t.texStorage2D(n.TEXTURE_2D,it,ne,ye[0].width,ye[0].height);for(let fe=0,Be=ye.length;fe<Be;fe++)K=ye[fe],pe?ze&&t.texSubImage2D(n.TEXTURE_2D,fe,0,0,K.width,K.height,_e,P,K.data):t.texImage2D(n.TEXTURE_2D,fe,ne,K.width,K.height,0,_e,P,K.data);v.generateMipmaps=!1}else pe?(xe&&t.texStorage2D(n.TEXTURE_2D,it,ne,Q.width,Q.height),ze&&On(v,Q,_e,P)):t.texImage2D(n.TEXTURE_2D,0,ne,Q.width,Q.height,0,_e,P,Q.data);else if(v.isCompressedTexture)if(v.isCompressedArrayTexture){pe&&xe&&t.texStorage3D(n.TEXTURE_2D_ARRAY,it,ne,ye[0].width,ye[0].height,Q.depth);for(let fe=0,Be=ye.length;fe<Be;fe++)if(K=ye[fe],v.format!==Ui)if(_e!==null)if(pe){if(ze)if(v.layerUpdates.size>0){let tt=Ef(K.width,K.height,v.format,v.type);for(let Ee of v.layerUpdates){let Nt=K.data.subarray(Ee*tt/K.data.BYTES_PER_ELEMENT,(Ee+1)*tt/K.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,fe,0,0,Ee,K.width,K.height,1,_e,Nt)}}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,fe,0,0,0,K.width,K.height,Q.depth,_e,K.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,fe,ne,K.width,K.height,Q.depth,0,K.data,0,0);else Oe("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else pe?ze&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,fe,0,0,0,K.width,K.height,Q.depth,_e,P,K.data):t.texImage3D(n.TEXTURE_2D_ARRAY,fe,ne,K.width,K.height,Q.depth,0,_e,P,K.data);v.layerUpdates.size>0&&v.clearLayerUpdates()}else{pe&&xe&&t.texStorage2D(n.TEXTURE_2D,it,ne,ye[0].width,ye[0].height);for(let fe=0,Be=ye.length;fe<Be;fe++)K=ye[fe],v.format!==Ui?_e!==null?pe?ze&&t.compressedTexSubImage2D(n.TEXTURE_2D,fe,0,0,K.width,K.height,_e,K.data):t.compressedTexImage2D(n.TEXTURE_2D,fe,ne,K.width,K.height,0,K.data):Oe("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):pe?ze&&t.texSubImage2D(n.TEXTURE_2D,fe,0,0,K.width,K.height,_e,P,K.data):t.texImage2D(n.TEXTURE_2D,fe,ne,K.width,K.height,0,_e,P,K.data)}else if(v.isDataArrayTexture)if(pe){if(xe&&t.texStorage3D(n.TEXTURE_2D_ARRAY,it,ne,Q.width,Q.height,Q.depth),ze)if(v.layerUpdates.size>0){let fe=Ef(Q.width,Q.height,v.format,v.type);for(let Be of v.layerUpdates){let tt=Q.data.subarray(Be*fe/Q.data.BYTES_PER_ELEMENT,(Be+1)*fe/Q.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,Be,Q.width,Q.height,1,_e,P,tt)}v.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,Q.width,Q.height,Q.depth,_e,P,Q.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,ne,Q.width,Q.height,Q.depth,0,_e,P,Q.data);else if(v.isData3DTexture)pe?(xe&&t.texStorage3D(n.TEXTURE_3D,it,ne,Q.width,Q.height,Q.depth),ze&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,Q.width,Q.height,Q.depth,_e,P,Q.data)):t.texImage3D(n.TEXTURE_3D,0,ne,Q.width,Q.height,Q.depth,0,_e,P,Q.data);else if(v.isFramebufferTexture){if(xe)if(pe)t.texStorage2D(n.TEXTURE_2D,it,ne,Q.width,Q.height);else{let fe=Q.width,Be=Q.height;for(let tt=0;tt<it;tt++)t.texImage2D(n.TEXTURE_2D,tt,ne,fe,Be,0,_e,P,null),fe>>=1,Be>>=1}}else if(v.isHTMLTexture){if("texElementImage2D"in n){let fe=n.canvas;if(fe.hasAttribute("layoutsubtree")||fe.setAttribute("layoutsubtree","true"),Q.parentNode!==fe){fe.appendChild(Q),u.add(v),fe.onpaint=Be=>{let tt=Be.changedElements;for(let Ee of u)tt.includes(Ee.image)&&(Ee.needsUpdate=!0)},fe.requestPaint();return}if(n.texElementImage2D.length===3)n.texElementImage2D(n.TEXTURE_2D,n.RGBA8,Q);else{let tt=n.RGBA,Ee=n.RGBA,Nt=n.UNSIGNED_BYTE;n.texElementImage2D(n.TEXTURE_2D,0,tt,Ee,Nt,Q)}n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE)}}else if(ye.length>0){if(pe&&xe){let fe=$e(ye[0]);t.texStorage2D(n.TEXTURE_2D,it,ne,fe.width,fe.height)}for(let fe=0,Be=ye.length;fe<Be;fe++)K=ye[fe],pe?ze&&t.texSubImage2D(n.TEXTURE_2D,fe,0,0,_e,P,K):t.texImage2D(n.TEXTURE_2D,fe,ne,_e,P,K);v.generateMipmaps=!1}else if(pe){if(xe){let fe=$e(Q);t.texStorage2D(n.TEXTURE_2D,it,ne,fe.width,fe.height)}ze&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,_e,P,Q)}else t.texImage2D(n.TEXTURE_2D,0,ne,_e,P,Q);S(v)&&v.mipmapsAutoUpdate===!0&&M(ce),ve.__version=ge.version,v.onUpdate&&v.onUpdate(v)}R.__version=v.version}function si(R,v,k){if(v.image.length!==6)return;let ce=zt(R,v),ie=v.source;t.bindTexture(n.TEXTURE_CUBE_MAP,R.__webglTexture,n.TEXTURE0+k);let ge=i.get(ie);if(ie.version!==ge.__version||ce===!0){t.activeTexture(n.TEXTURE0+k);let ve=rt.getPrimaries(rt.workingColorSpace),J=v.colorSpace===Os?null:rt.getPrimaries(v.colorSpace),Q=v.colorSpace===Os||ve===J?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,v.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),t.pixelStorei(n.UNPACK_ALIGNMENT,v.unpackAlignment),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Q);let _e=v.isCompressedTexture||v.image[0].isCompressedTexture,P=v.image[0]&&v.image[0].isDataTexture,ne=[];for(let Ee=0;Ee<6;Ee++)!_e&&!P?ne[Ee]=y(v.image[Ee],!0,s.maxCubemapSize):ne[Ee]=P?v.image[Ee].image:v.image[Ee],ne[Ee]=Ve(v,ne[Ee]);let K=ne[0],ye=r.convert(v.format,v.colorSpace),pe=r.convert(v.type),xe=w(v.internalFormat,ye,pe,v.normalized,v.colorSpace),ze=v.isVideoTexture!==!0,it=ge.__version===void 0||ce===!0,fe=ie.dataReady,Be=T(v,K);Lt(n.TEXTURE_CUBE_MAP,v);let tt;if(v.isDepthTexture){if(xe=x(v.format===Fs,v.type),it)if(ze)t.texStorage2D(n.TEXTURE_CUBE_MAP,1,xe,K.width,K.height);else for(let Ee=0;Ee<6;Ee++)t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,0,xe,K.width,K.height,0,ye,pe,null)}else if(_e){ze&&it&&t.texStorage2D(n.TEXTURE_CUBE_MAP,Be,xe,K.width,K.height);for(let Ee=0;Ee<6;Ee++){tt=ne[Ee].mipmaps;for(let Nt=0;Nt<tt.length;Nt++){let Cn=tt[Nt];v.format!==Ui?ye!==null?ze?fe&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,Nt,0,0,Cn.width,Cn.height,ye,Cn.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,Nt,xe,Cn.width,Cn.height,0,Cn.data):Oe("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):ze?fe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,Nt,0,0,Cn.width,Cn.height,ye,pe,Cn.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,Nt,xe,Cn.width,Cn.height,0,ye,pe,Cn.data)}}}else{if(tt=v.mipmaps,ze&&it){tt.length>0&&Be++;let Ee=$e(ne[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,Be,xe,Ee.width,Ee.height)}for(let Ee=0;Ee<6;Ee++)if(P){ze?fe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,0,0,0,ne[Ee].width,ne[Ee].height,ye,pe,ne[Ee].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,0,xe,ne[Ee].width,ne[Ee].height,0,ye,pe,ne[Ee].data);for(let Nt=0;Nt<tt.length;Nt++){let qs=tt[Nt].image[Ee].image;ze?fe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,Nt+1,0,0,qs.width,qs.height,ye,pe,qs.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,Nt+1,xe,qs.width,qs.height,0,ye,pe,qs.data)}}else{ze?fe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,0,0,0,ye,pe,ne[Ee]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,0,xe,ye,pe,ne[Ee]);for(let Nt=0;Nt<tt.length;Nt++){let Cn=tt[Nt];ze?fe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,Nt+1,0,0,ye,pe,Cn.image[Ee]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,Nt+1,xe,ye,pe,Cn.image[Ee])}}}S(v)&&v.mipmapsAutoUpdate===!0&&M(n.TEXTURE_CUBE_MAP),ge.__version=ie.version,v.onUpdate&&v.onUpdate(v)}R.__version=v.version}function Qt(R,v,k,ce,ie,ge){let ve=r.convert(k.format,k.colorSpace),J=r.convert(k.type),Q=w(k.internalFormat,ve,J,k.normalized,k.colorSpace),_e=i.get(v),P=i.get(k);if(P.__renderTarget=v,!_e.__hasExternalTextures){let ne=Math.max(1,v.width>>ge),K=Math.max(1,v.height>>ge);ie===n.TEXTURE_3D||ie===n.TEXTURE_2D_ARRAY?t.texImage3D(ie,ge,Q,ne,K,v.depth,0,ve,J,null):t.texImage2D(ie,ge,Q,ne,K,0,ve,J,null)}t.bindFramebuffer(n.FRAMEBUFFER,R),be(v)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ce,ie,P.__webglTexture,0,Kt(v)):(ie===n.TEXTURE_2D||ie>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&ie<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,ce,ie,P.__webglTexture,ge),t.bindFramebuffer(n.FRAMEBUFFER,null)}function ss(R,v,k){if(n.bindRenderbuffer(n.RENDERBUFFER,R),v.depthBuffer){let ce=v.depthTexture,ie=ce&&ce.isDepthTexture?ce.type:null,ge=x(v.stencilBuffer,ie),ve=v.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;be(v)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Kt(v),ge,v.width,v.height):k?n.renderbufferStorageMultisample(n.RENDERBUFFER,Kt(v),ge,v.width,v.height):n.renderbufferStorage(n.RENDERBUFFER,ge,v.width,v.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,ve,n.RENDERBUFFER,R)}else{let ce=v.textures;for(let ie=0;ie<ce.length;ie++){let ge=ce[ie],ve=r.convert(ge.format,ge.colorSpace),J=r.convert(ge.type),Q=w(ge.internalFormat,ve,J,ge.normalized,ge.colorSpace);be(v)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Kt(v),Q,v.width,v.height):k?n.renderbufferStorageMultisample(n.RENDERBUFFER,Kt(v),Q,v.width,v.height):n.renderbufferStorage(n.RENDERBUFFER,Q,v.width,v.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Rn(R,v,k){let ce=v.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(n.FRAMEBUFFER,R),!(v.depthTexture&&v.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let ie=i.get(v.depthTexture);ie.__renderTarget=v;let ge=ce?v.depthTexture.image[0]:v.depthTexture.image;(!ie.__webglTexture||ge.width!==v.width||ge.height!==v.height)&&(ge.width=v.width,ge.height=v.height,v.depthTexture.needsUpdate=!0),ce?Ae(v.depthTexture,0):we(v.depthTexture,0);let ve=ie.__webglTexture,J=Kt(v),Q=ce?n.TEXTURE_CUBE_MAP_POSITIVE_X+k:n.TEXTURE_2D,_e=v.depthTexture.format===Fs?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(v.depthTexture.format===Rs)be(v)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,_e,Q,ve,0,J):n.framebufferTexture2D(n.FRAMEBUFFER,_e,Q,ve,0);else if(v.depthTexture.format===Fs)be(v)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,_e,Q,ve,0,J):n.framebufferTexture2D(n.FRAMEBUFFER,_e,Q,ve,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function wi(R){let v=i.get(R),k=R.isWebGLCubeRenderTarget===!0;if(v.__boundDepthTexture!==R.depthTexture){let ce=R.depthTexture;if(v.__depthDisposeCallback&&v.__depthDisposeCallback(),ce){let ie=()=>{delete v.__boundDepthTexture,delete v.__depthDisposeCallback,ce.removeEventListener("dispose",ie)};ce.addEventListener("dispose",ie),v.__depthDisposeCallback=ie}v.__boundDepthTexture=ce}if(R.depthTexture&&!v.__autoAllocateDepthBuffer)if(k)for(let ce=0;ce<6;ce++)Rn(v.__webglFramebuffer[ce],R,ce);else R.texture.mipmaps.length>0?Rn(v.__webglFramebuffer[0],R,0):Rn(v.__webglFramebuffer,R,0);else if(k){v.__webglDepthbuffer=[];for(let ce=0;ce<6;ce++)if(t.bindFramebuffer(n.FRAMEBUFFER,v.__webglFramebuffer[ce]),v.__webglDepthbuffer[ce]===void 0)v.__webglDepthbuffer[ce]=n.createRenderbuffer(),ss(v.__webglDepthbuffer[ce],R,!1);else{let ie=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ge=v.__webglDepthbuffer[ce];n.bindRenderbuffer(n.RENDERBUFFER,ge),n.framebufferRenderbuffer(n.FRAMEBUFFER,ie,n.RENDERBUFFER,ge)}}else if(R.texture.mipmaps.length>0?t.bindFramebuffer(n.FRAMEBUFFER,v.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,v.__webglFramebuffer),v.__webglDepthbuffer===void 0)v.__webglDepthbuffer=n.createRenderbuffer(),ss(v.__webglDepthbuffer,R,!1);else{let ie=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ge=v.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,ge),n.framebufferRenderbuffer(n.FRAMEBUFFER,ie,n.RENDERBUFFER,ge)}t.bindFramebuffer(n.FRAMEBUFFER,null)}function Ai(R,v,k){let ce=i.get(R);v!==void 0&&Qt(ce.__webglFramebuffer,R,R.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),k!==void 0&&wi(R)}function Ri(R){let v=R.texture,k=i.get(R),ce=i.get(v);R.addEventListener("dispose",z),I(R);let ie=R.textures,ge=R.isWebGLCubeRenderTarget===!0,ve=ie.length>1;if(ve||(ce.__webglTexture===void 0&&(ce.__webglTexture=n.createTexture()),ce.__version=v.version,a.memory.textures++),ge){k.__webglFramebuffer=[];for(let J=0;J<6;J++)if(v.mipmaps.length>0){k.__webglFramebuffer[J]=[];for(let Q=0;Q<v.mipmaps.length;Q++)k.__webglFramebuffer[J][Q]=n.createFramebuffer()}else k.__webglFramebuffer[J]=n.createFramebuffer()}else{if(v.mipmaps.length>0){k.__webglFramebuffer=[];for(let J=0;J<v.mipmaps.length;J++)k.__webglFramebuffer[J]=n.createFramebuffer()}else k.__webglFramebuffer=n.createFramebuffer();if(ve)for(let J=0,Q=ie.length;J<Q;J++){let _e=i.get(ie[J]);_e.__webglTexture===void 0&&(_e.__webglTexture=n.createTexture(),a.memory.textures++)}if(R.samples>0&&be(R)===!1){k.__webglMultisampledFramebuffer=n.createFramebuffer(),k.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,k.__webglMultisampledFramebuffer);for(let J=0;J<ie.length;J++){let Q=ie[J];k.__webglColorRenderbuffer[J]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,k.__webglColorRenderbuffer[J]);let _e=r.convert(Q.format,Q.colorSpace),P=r.convert(Q.type),ne=w(Q.internalFormat,_e,P,Q.normalized,Q.colorSpace,R.isXRRenderTarget===!0),K=Kt(R);n.renderbufferStorageMultisample(n.RENDERBUFFER,K,ne,R.width,R.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+J,n.RENDERBUFFER,k.__webglColorRenderbuffer[J])}n.bindRenderbuffer(n.RENDERBUFFER,null),R.depthBuffer&&(k.__webglDepthRenderbuffer=n.createRenderbuffer(),ss(k.__webglDepthRenderbuffer,R,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(ge){t.bindTexture(n.TEXTURE_CUBE_MAP,ce.__webglTexture),Lt(n.TEXTURE_CUBE_MAP,v);for(let J=0;J<6;J++)if(v.mipmaps.length>0)for(let Q=0;Q<v.mipmaps.length;Q++)Qt(k.__webglFramebuffer[J][Q],R,v,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+J,Q);else Qt(k.__webglFramebuffer[J],R,v,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+J,0);S(v)?M(n.TEXTURE_CUBE_MAP):v.mipmaps.length>0&&n.texParameteri(n.TEXTURE_CUBE_MAP,n.TEXTURE_MAX_LEVEL,v.mipmaps.length-1),t.unbindTexture()}else if(ve){for(let J=0,Q=ie.length;J<Q;J++){let _e=ie[J],P=i.get(_e),ne=n.TEXTURE_2D;(R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(ne=R.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(ne,P.__webglTexture),Lt(ne,_e),Qt(k.__webglFramebuffer,R,_e,n.COLOR_ATTACHMENT0+J,ne,0),S(_e)&&M(ne)}t.unbindTexture()}else{let J=n.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(J=R.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(J,ce.__webglTexture),Lt(J,v),v.mipmaps.length>0)for(let Q=0;Q<v.mipmaps.length;Q++)Qt(k.__webglFramebuffer[Q],R,v,n.COLOR_ATTACHMENT0,J,Q);else Qt(k.__webglFramebuffer,R,v,n.COLOR_ATTACHMENT0,J,0);S(v)?M(J):v.mipmaps.length>0&&n.texParameteri(J,n.TEXTURE_MAX_LEVEL,v.mipmaps.length-1),t.unbindTexture()}R.depthBuffer&&wi(R)}function U(R){let v=R.textures;for(let k=0,ce=v.length;k<ce;k++){let ie=v[k];if(S(ie)&&ie.mipmapsAutoUpdate===!0){let ge=A(R),ve=i.get(ie).__webglTexture;t.bindTexture(ge,ve),M(ge),t.unbindTexture()}}}let Ci=[];function Yt(R){if(R.samples>0){if(be(R)===!1){let v=R.textures,k=R.width,ce=R.height,ie=n.COLOR_BUFFER_BIT,ge=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ve=i.get(R),J=v.length>1;if(J)for(let _e=0;_e<v.length;_e++)t.bindFramebuffer(n.FRAMEBUFFER,ve.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+_e,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,ve.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+_e,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,ve.__webglMultisampledFramebuffer),R.texture.mipmaps.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,ve.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,ve.__webglFramebuffer);for(let _e=0;_e<v.length;_e++){if(R.resolveDepthBuffer&&(R.depthBuffer&&(ie|=n.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&(ie|=n.STENCIL_BUFFER_BIT)),J){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,ve.__webglColorRenderbuffer[_e]);let P=i.get(v[_e]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,P,0)}n.blitFramebuffer(0,0,k,ce,0,0,k,ce,ie,n.NEAREST),l===!0&&(Ci.length=0,Ci.push(n.COLOR_ATTACHMENT0+_e),R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&Ci.push(ge),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,Ci))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),J)for(let _e=0;_e<v.length;_e++){t.bindFramebuffer(n.FRAMEBUFFER,ve.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+_e,n.RENDERBUFFER,ve.__webglColorRenderbuffer[_e]);let P=i.get(v[_e]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,ve.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+_e,n.TEXTURE_2D,P,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,ve.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&l){let v=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[v])}}}function Kt(R){return Math.min(s.maxSamples,R.samples)}function be(R){let v=i.get(R);return R.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&v.__useRenderToTexture!==!1}function _n(R){let v=a.render.frame;h.get(R)!==v&&(h.set(R,v),R.update())}function Ve(R,v){let k=R.colorSpace,ce=R.format,ie=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||k!==ei&&k!==Os&&(rt.getTransfer(k)===Ct?(ce!==Ui||ie!==hi)&&Oe("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):qe("WebGLTextures: Unsupported texture color space:",k)),v}function $e(R){return typeof HTMLImageElement!="undefined"&&R instanceof HTMLImageElement?(c.width=R.naturalWidth||R.width,c.height=R.naturalHeight||R.height):typeof VideoFrame!="undefined"&&R instanceof VideoFrame?(c.width=R.displayWidth,c.height=R.displayHeight):(c.width=R.width,c.height=R.height),c}this.allocateTextureUnit=Ze,this.resetTextureUnits=re,this.getTextureUnits=le,this.setTextureUnits=Ue,this.setTexture2D=we,this.setTexture2DArray=Ie,this.setTexture3D=Ge,this.setTextureCube=Ae,this.rebindTextures=Ai,this.setupRenderTarget=Ri,this.updateRenderTargetMipmap=U,this.updateMultisampleRenderTarget=Yt,this.setupDepthRenderbuffer=wi,this.setupFrameBufferTexture=Qt,this.useMultisampledRTT=be,this.dispose=q}function BS(n,e){function t(i,s=Os){let r,a=rt.getTransfer(s);if(i===hi)return n.UNSIGNED_BYTE;if(i===Uc)return n.UNSIGNED_SHORT_4_4_4_4;if(i===Fc)return n.UNSIGNED_SHORT_5_5_5_1;if(i===of)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===lf)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===rf)return n.BYTE;if(i===af)return n.SHORT;if(i===ka)return n.UNSIGNED_SHORT;if(i===Dc)return n.INT;if(i===Ji)return n.UNSIGNED_INT;if(i===Mi)return n.FLOAT;if(i===ji)return n.HALF_FLOAT;if(i===cf)return n.ALPHA;if(i===hf)return n.RGB;if(i===Ui)return n.RGBA;if(i===Rs)return n.DEPTH_COMPONENT;if(i===Fs)return n.DEPTH_STENCIL;if(i===Oc)return n.RED;if(i===zc)return n.RED_INTEGER;if(i===sr)return n.RG;if(i===Bc)return n.RG_INTEGER;if(i===kc)return n.RGBA_INTEGER;if(i===Jo||i===jo||i===Qo||i===el)if(a===Ct)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===Jo)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===jo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Qo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===el)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===Jo)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===jo)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Qo)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===el)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Hc||i===Gc||i===Vc||i===Wc)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Hc)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Gc)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Vc)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Wc)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Xc||i===qc||i===Yc||i===Kc||i===$c||i===tl||i===Zc)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(i===Xc||i===qc)return a===Ct?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===Yc)return a===Ct?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===Kc)return r.COMPRESSED_R11_EAC;if(i===$c)return r.COMPRESSED_SIGNED_R11_EAC;if(i===tl)return r.COMPRESSED_RG11_EAC;if(i===Zc)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===Jc||i===jc||i===Qc||i===eh||i===th||i===nh||i===ih||i===sh||i===rh||i===ah||i===oh||i===lh||i===ch||i===hh)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Jc)return a===Ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===jc)return a===Ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Qc)return a===Ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===eh)return a===Ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===th)return a===Ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===nh)return a===Ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===ih)return a===Ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===sh)return a===Ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===rh)return a===Ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===ah)return a===Ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===oh)return a===Ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===lh)return a===Ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===ch)return a===Ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===hh)return a===Ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===uh||i===fh||i===dh)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(i===uh)return a===Ct?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===fh)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===dh)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===ph||i===mh||i===nl||i===gh)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(i===ph)return r.COMPRESSED_RED_RGTC1_EXT;if(i===mh)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===nl)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===gh)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===qr?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}var kS=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,HS=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,zf=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let i=new Fo(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,i=new Ni({vertexShader:kS,fragmentShader:HS,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Ne(new ls(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Bf=class extends os{constructor(e,t){super();let i=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,f=null,d=null,m=null,_=typeof XRWebGLBinding!="undefined",p=new zf,g={},y=t.getContextAttributes(),S=null,M=null,A=[],w=[],x=new je,T=null,I=null,C=new yn;C.viewport=new Dt;let D=new yn;D.viewport=new Dt;let z=[C,D],W=new Cc,L=null,q=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(te){let we=A[te];return we===void 0&&(we=new wa,A[te]=we),we.getTargetRaySpace()},this.getControllerGrip=function(te){let we=A[te];return we===void 0&&(we=new wa,A[te]=we),we.getGripSpace()},this.getHand=function(te){let we=A[te];return we===void 0&&(we=new wa,A[te]=we),we.getHandSpace()};function Z(te){let we=w.indexOf(te.inputSource);if(we===-1)return;let Ie=A[we];Ie!==void 0&&(Ie.update(te.inputSource,te.frame,c||a),Ie.dispatchEvent({type:te.type,data:te.inputSource}))}function X(){s.removeEventListener("select",Z),s.removeEventListener("selectstart",Z),s.removeEventListener("selectend",Z),s.removeEventListener("squeeze",Z),s.removeEventListener("squeezestart",Z),s.removeEventListener("squeezeend",Z),s.removeEventListener("end",X),s.removeEventListener("inputsourceschange",he);for(let te=0;te<A.length;te++){let we=w[te];we!==null&&(w[te]=null,A[te].disconnect(we))}L=null,q=null,p.reset();for(let te in g)delete g[te];if(e.setRenderTarget(S),d=null,f=null,u=null,s=null,M=null,Ze.stop(),i.isPresenting=!1,e.setPixelRatio(T),e.setSize(x.width,x.height,!1),I!==null){let te=I.camera;te.fov=I.fov,te.zoom=I.zoom,te.updateProjectionMatrix(),I=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(te){r=te,i.isPresenting===!0&&Oe("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(te){o=te,i.isPresenting===!0&&Oe("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(te){c=te},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return u===null&&_&&(u=new XRWebGLBinding(s,t)),u},this.getFrame=function(){return m},this.getSession=function(){return s},this.setSession=async function(te){if(s=te,s!==null){if(S=e.getRenderTarget(),s.addEventListener("select",Z),s.addEventListener("selectstart",Z),s.addEventListener("selectend",Z),s.addEventListener("squeeze",Z),s.addEventListener("squeezestart",Z),s.addEventListener("squeezeend",Z),s.addEventListener("end",X),s.addEventListener("inputsourceschange",he),y.xrCompatible!==!0&&await t.makeXRCompatible(),T=e.getPixelRatio(),e.getSize(x),_&&"createProjectionLayer"in XRWebGLBinding.prototype){let Ie=null,Ge=null,Ae=null;y.depth&&(Ae=y.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Ie=y.stencil?Fs:Rs,Ge=y.stencil?qr:Ji);let et={colorFormat:t.RGBA8,depthFormat:Ae,scaleFactor:r};u=this.getBinding(),f=u.createProjectionLayer(et),s.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),M=new _i(f.textureWidth,f.textureHeight,{format:Ui,type:hi,depthTexture:new Is(f.textureWidth,f.textureHeight,Ge,void 0,void 0,void 0,void 0,void 0,void 0,Ie),stencilBuffer:y.stencil,colorSpace:e.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{let Ie={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,t,Ie),s.updateRenderState({baseLayer:d}),e.setPixelRatio(1),e.setSize(d.framebufferWidth,d.framebufferHeight,!1),M=new _i(d.framebufferWidth,d.framebufferHeight,{format:Ui,type:hi,colorSpace:e.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),Ze.setContext(s),Ze.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return p.getDepthTexture()};function he(te){for(let we=0;we<te.removed.length;we++){let Ie=te.removed[we],Ge=w.indexOf(Ie);Ge>=0&&(w[Ge]=null,A[Ge].disconnect(Ie))}for(let we=0;we<te.added.length;we++){let Ie=te.added[we],Ge=w.indexOf(Ie);if(Ge===-1){for(let et=0;et<A.length;et++)if(et>=w.length){w.push(Ie),Ge=et;break}else if(w[et]===null){w[et]=Ie,Ge=et;break}if(Ge===-1)break}let Ae=A[Ge];Ae&&Ae.connect(Ie)}}function $(te,we){we===null?te.matrixWorld.copy(te.matrix):te.matrixWorld.multiplyMatrices(we.matrixWorld,te.matrix),te.matrixWorldInverse.copy(te.matrixWorld).invert()}this.updateCamera=function(te){if(s===null)return;let we=te.near,Ie=te.far;p.texture!==null&&(p.depthNear>0&&(we=p.depthNear),p.depthFar>0&&(Ie=p.depthFar)),W.near=D.near=C.near=we,W.far=D.far=C.far=Ie,(L!==W.near||q!==W.far)&&(s.updateRenderState({depthNear:W.near,depthFar:W.far}),L=W.near,q=W.far),W.layers.mask=te.layers.mask|6,C.layers.mask=W.layers.mask&-5,D.layers.mask=W.layers.mask&-3;let Ge=te.parent,Ae=W.cameras;$(W,Ge);for(let et=0;et<Ae.length;et++)$(Ae[et],Ge);W.projectionMatrix.copy(C.projectionMatrix),W.projectionMatrixInverse.copy(C.projectionMatrixInverse),I===null&&te.isPerspectiveCamera&&(I={camera:te,fov:te.fov,zoom:te.zoom}),re(te,W,Ge)};function re(te,we,Ie){Ie===null?te.matrix.copy(we.matrixWorld):(te.matrix.copy(Ie.matrixWorld),te.matrix.invert(),te.matrix.multiply(we.matrixWorld)),te.matrix.decompose(te.position,te.quaternion,te.scale),te.updateMatrixWorld(!0),te.projectionMatrix.copy(we.projectionMatrix),te.projectionMatrixInverse.copy(we.projectionMatrixInverse),te.isPerspectiveCamera&&(te.fov=Pr*2*Math.atan(1/te.projectionMatrix.elements[5]),te.zoom=1)}this.getCamera=function(){return W},this.getFoveation=function(){if(!(f===null&&d===null))return l},this.setFoveation=function(te){l=te,f!==null&&(f.fixedFoveation=te),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=te)},this.hasDepthSensing=function(){return p.texture!==null},this.getDepthSensingMesh=function(){return p.getMesh(W)},this.getCameraTexture=function(te){return g[te]};let le=null;function Ue(te,we){if(h=we.getViewerPose(c||a),m=we,h!==null){let Ie=h.views;d!==null&&(e.setRenderTargetFramebuffer(M,d.framebuffer),e.setRenderTarget(M));let Ge=!1;Ie.length!==W.cameras.length&&(W.cameras.length=0,Ge=!0);for(let We=0;We<Ie.length;We++){let Lt=Ie[We],zt=null;if(d!==null)zt=d.getViewport(Lt);else{let On=u.getViewSubImage(f,Lt);zt=On.viewport,We===0&&(e.setRenderTargetTextures(M,On.colorTexture,On.depthStencilTexture),e.setRenderTarget(M))}let mt=z[We];mt===void 0&&(mt=new yn,mt.layers.enable(We),mt.viewport=new Dt,z[We]=mt),mt.matrix.fromArray(Lt.transform.matrix),mt.matrix.decompose(mt.position,mt.quaternion,mt.scale),mt.projectionMatrix.fromArray(Lt.projectionMatrix),mt.projectionMatrixInverse.copy(mt.projectionMatrix).invert(),mt.viewport.set(zt.x,zt.y,zt.width,zt.height),We===0&&(W.matrix.copy(mt.matrix),W.matrix.decompose(W.position,W.quaternion,W.scale)),Ge===!0&&W.cameras.push(mt)}let Ae=s.enabledFeatures;if(Ae&&Ae.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&_){u=i.getBinding();let We=u.getDepthInformation(Ie[0]);We&&We.isValid&&We.texture&&p.init(We,s.renderState)}if(Ae&&Ae.includes("camera-access")&&_){e.state.unbindTexture(),u=i.getBinding();for(let We=0;We<Ie.length;We++){let Lt=Ie[We].camera;if(Lt){let zt=g[Lt];zt||(zt=new Fo,g[Lt]=zt);let mt=u.getCameraImage(Lt);zt.sourceTexture=mt}}}}for(let Ie=0;Ie<A.length;Ie++){let Ge=w[Ie],Ae=A[Ie];Ge!==null&&Ae!==void 0&&Ae.update(Ge,we,c||a)}le&&le(te,we),we.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:we}),m=null}let Ze=new S0;Ze.setAnimationLoop(Ue),this.setAnimationLoop=function(te){le=te},this.dispose=function(){}}},GS=new Ye,L0=new Ke;L0.set(-1,0,0,0,1,0,0,0,1);function VS(n,e){function t(p,g){p.matrixAutoUpdate===!0&&p.updateMatrix(),g.value.copy(p.matrix)}function i(p,g){g.color.getRGB(p.fogColor.value,vf(n)),g.isFog?(p.fogNear.value=g.near,p.fogFar.value=g.far):g.isFogExp2&&(p.fogDensity.value=g.density)}function s(p,g,y,S,M){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(p,g):g.isMeshLambertMaterial?(r(p,g),g.envMap&&(p.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(p,g),u(p,g)):g.isMeshPhongMaterial?(r(p,g),h(p,g),g.envMap&&(p.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(p,g),f(p,g),g.isMeshPhysicalMaterial&&d(p,g,M)):g.isMeshMatcapMaterial?(r(p,g),m(p,g)):g.isMeshDepthMaterial?r(p,g):g.isMeshDistanceMaterial?(r(p,g),_(p,g)):g.isMeshNormalMaterial?r(p,g):g.isLineBasicMaterial?(a(p,g),g.isLineDashedMaterial&&o(p,g)):g.isPointsMaterial?l(p,g,y,S):g.isSpriteMaterial?c(p,g):g.isShadowMaterial?(p.color.value.copy(g.color),p.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(p,g){p.opacity.value=g.opacity,g.color&&p.diffuse.value.copy(g.color),g.emissive&&p.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(p.map.value=g.map,t(g.map,p.mapTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,t(g.alphaMap,p.alphaMapTransform)),g.bumpMap&&(p.bumpMap.value=g.bumpMap,t(g.bumpMap,p.bumpMapTransform),p.bumpScale.value=g.bumpScale,g.side===Ln&&(p.bumpScale.value*=-1)),g.normalMap&&(p.normalMap.value=g.normalMap,t(g.normalMap,p.normalMapTransform),p.normalScale.value.copy(g.normalScale),g.side===Ln&&p.normalScale.value.negate()),g.displacementMap&&(p.displacementMap.value=g.displacementMap,t(g.displacementMap,p.displacementMapTransform),p.displacementScale.value=g.displacementScale,p.displacementBias.value=g.displacementBias),g.emissiveMap&&(p.emissiveMap.value=g.emissiveMap,t(g.emissiveMap,p.emissiveMapTransform)),g.specularMap&&(p.specularMap.value=g.specularMap,t(g.specularMap,p.specularMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest);let y=e.get(g),S=y.envMap,M=y.envMapRotation;S&&(p.envMap.value=S,p.envMapRotation.value.setFromMatrix4(GS.makeRotationFromEuler(M)).transpose(),S.isCubeTexture&&S.isRenderTargetTexture===!1&&p.envMapRotation.value.premultiply(L0),p.reflectivity.value=g.reflectivity,p.ior.value=g.ior,p.refractionRatio.value=g.refractionRatio),g.lightMap&&(p.lightMap.value=g.lightMap,p.lightMapIntensity.value=g.lightMapIntensity,t(g.lightMap,p.lightMapTransform)),g.aoMap&&(p.aoMap.value=g.aoMap,p.aoMapIntensity.value=g.aoMapIntensity,t(g.aoMap,p.aoMapTransform))}function a(p,g){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,g.map&&(p.map.value=g.map,t(g.map,p.mapTransform))}function o(p,g){p.dashSize.value=g.dashSize,p.totalSize.value=g.dashSize+g.gapSize,p.scale.value=g.scale}function l(p,g,y,S){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,p.size.value=g.size*y,p.scale.value=S*.5,g.map&&(p.map.value=g.map,t(g.map,p.uvTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,t(g.alphaMap,p.alphaMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest)}function c(p,g){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,p.rotation.value=g.rotation,g.map&&(p.map.value=g.map,t(g.map,p.mapTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,t(g.alphaMap,p.alphaMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest)}function h(p,g){p.specular.value.copy(g.specular),p.shininess.value=Math.max(g.shininess,1e-4)}function u(p,g){g.gradientMap&&(p.gradientMap.value=g.gradientMap)}function f(p,g){p.metalness.value=g.metalness,g.metalnessMap&&(p.metalnessMap.value=g.metalnessMap,t(g.metalnessMap,p.metalnessMapTransform)),p.roughness.value=g.roughness,g.roughnessMap&&(p.roughnessMap.value=g.roughnessMap,t(g.roughnessMap,p.roughnessMapTransform)),g.envMap&&(p.envMapIntensity.value=g.envMapIntensity)}function d(p,g,y){p.ior.value=g.ior,g.diffuseRoughness>0&&(p.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(p.diffuseRoughnessMap.value=g.diffuseRoughnessMap,t(g.diffuseRoughnessMap,p.diffuseRoughnessMapTransform))),g.sheen>0&&(p.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),p.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(p.sheenColorMap.value=g.sheenColorMap,t(g.sheenColorMap,p.sheenColorMapTransform)),g.sheenRoughnessMap&&(p.sheenRoughnessMap.value=g.sheenRoughnessMap,t(g.sheenRoughnessMap,p.sheenRoughnessMapTransform))),g.clearcoat>0&&(p.clearcoat.value=g.clearcoat,p.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(p.clearcoatMap.value=g.clearcoatMap,t(g.clearcoatMap,p.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,t(g.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(p.clearcoatNormalMap.value=g.clearcoatNormalMap,t(g.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===Ln&&p.clearcoatNormalScale.value.negate())),g.dispersion>0&&(p.dispersion.value=g.dispersion),g.retroreflectivity>0&&(p.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(p.iridescence.value=g.iridescence,p.iridescenceIOR.value=g.iridescenceIOR,p.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,p.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(p.iridescenceMap.value=g.iridescenceMap,t(g.iridescenceMap,p.iridescenceMapTransform)),g.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=g.iridescenceThicknessMap,t(g.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),g.transmission>0&&(p.transmission.value=g.transmission,p.transmissionSamplerMap.value=y.texture,p.transmissionSamplerSize.value.set(y.width,y.height),g.transmissionMap&&(p.transmissionMap.value=g.transmissionMap,t(g.transmissionMap,p.transmissionMapTransform)),p.thickness.value=g.thickness,g.thicknessMap&&(p.thicknessMap.value=g.thicknessMap,t(g.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=g.attenuationDistance,p.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(p.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(p.anisotropyMap.value=g.anisotropyMap,t(g.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=g.specularIntensity,p.specularColor.value.copy(g.specularColor),g.specularColorMap&&(p.specularColorMap.value=g.specularColorMap,t(g.specularColorMap,p.specularColorMapTransform)),g.specularIntensityMap&&(p.specularIntensityMap.value=g.specularIntensityMap,t(g.specularIntensityMap,p.specularIntensityMapTransform))}function m(p,g){g.matcap&&(p.matcap.value=g.matcap)}function _(p,g){let y=e.get(g).light;p.referencePosition.value.setFromMatrixPosition(y.matrixWorld),p.nearDistance.value=y.shadow.camera.near,p.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function WS(n,e,t,i){let s={},r={};function a(y,S){let M=S.program;i.uniformBlockBinding(y,M,s[y.id])}function o(y,S){let M=s[y.id];M===void 0&&(m(y),M=l(y),s[y.id]=M,y.addEventListener("dispose",p));let A=S.program;i.updateUBOMapping(y,A);let w=e.render.frame;r[y.id]!==w&&(c(y),r[y.id]=w)}function l(y){let S=n.createBuffer(),M=y.__size,A=y.usage;return n.bindBuffer(n.UNIFORM_BUFFER,S),n.bufferData(n.UNIFORM_BUFFER,M,A),n.bindBuffer(n.UNIFORM_BUFFER,null),S}function c(y){let S=s[y.id],M=y.uniforms,A=y.__cache;n.bindBuffer(n.UNIFORM_BUFFER,S);for(let w=0,x=M.length;w<x;w++){let T=M[w];if(Array.isArray(T))for(let I=0,C=T.length;I<C;I++)h(T[I],w,I,A);else h(T,w,0,A)}n.bindBuffer(n.UNIFORM_BUFFER,null)}function h(y,S,M,A){if(f(y,S,M,A)===!0){let w=y.__offset,x=y.value;if(Array.isArray(x)){let T=0;for(let I=0;I<x.length;I++){let C=x[I],D=_(C,!0);u(C,y.__data,T),T+=D.storage/Float32Array.BYTES_PER_ELEMENT}}else u(x,y.__data,0);n.bufferSubData(n.UNIFORM_BUFFER,w,y.__data)}}function u(y,S,M){typeof y=="number"||typeof y=="boolean"?S[M]=y:y.isMatrix3?(S[M]=y.elements[0],S[M+1]=y.elements[1],S[M+2]=y.elements[2],S[M+3]=0,S[M+4]=y.elements[3],S[M+5]=y.elements[4],S[M+6]=y.elements[5],S[M+7]=0,S[M+8]=y.elements[6],S[M+9]=y.elements[7],S[M+10]=y.elements[8],S[M+11]=0):ArrayBuffer.isView(y)?S.set(y.subarray(0,S.length-M),M):y.toArray(S,M)}function f(y,S,M,A){let w=y.value,x=S+"_"+M;if(Array.isArray(w)){A[x]===void 0&&(A[x]=[]);let T=A[x],I=!1;for(let C=0;C<w.length;C++)d(w[C],T,C)===!0&&(I=!0);return I}return d(w,A,x)}function d(y,S,M){if(S[M]===void 0)return typeof y=="number"||typeof y=="boolean"?S[M]=y:ArrayBuffer.isView(y)?S[M]=y.slice():S[M]=y.clone(),!0;{let A=S[M];if(typeof y=="number"||typeof y=="boolean"){if(A!==y)return S[M]=y,!0}else{if(ArrayBuffer.isView(y))return!0;if(A.equals(y)===!1)return A.copy(y),!0}}return!1}function m(y){let S=y.uniforms,M=0,A=16;for(let x=0,T=S.length;x<T;x++){let I=Array.isArray(S[x])?S[x]:[S[x]];for(let C=0,D=I.length;C<D;C++){let z=I[C],W=Array.isArray(z.value)?z.value:[z.value],L=Array.isArray(S[x])||Array.isArray(z.value),q=M;for(let X=0,he=W.length;X<he;X++){let $=W[X],re=_($,L),le=M%A,Ue=le%re.boundary,Ze=le+Ue;M+=Ue,Ze!==0&&A-Ze<re.storage&&(M+=A-Ze),X===0&&(q=M),M+=re.storage}let Z=z.type==="int"?Int32Array:z.type==="uint"?Uint32Array:Float32Array;z.__data=new Z((M-q)/Float32Array.BYTES_PER_ELEMENT),z.__offset=q}}let w=M%A;return w>0&&(M+=A-w),y.__size=M,y.__cache={},this}function _(y,S){let M={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(M.boundary=4,M.storage=4):y.isVector2?(M.boundary=8,M.storage=8):y.isVector3||y.isColor?(M.boundary=16,M.storage=12):y.isVector4?(M.boundary=16,M.storage=16):y.isMatrix3?(M.boundary=16,M.storage=48):y.isMatrix4?(M.boundary=16,M.storage=64):y.isTexture?Oe("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(y)?(M.boundary=16,M.storage=y.byteLength):Oe("WebGLRenderer: Unsupported uniform value type.",y),S===!0&&(M.boundary=16,M.storage=Math.ceil(M.storage/16)*16),M}function p(y){let S=y.target;S.removeEventListener("dispose",p),n.deleteBuffer(s[S.id]),delete s[S.id],delete r[S.id]}function g(){for(let y in s)n.deleteBuffer(s[y]);s={},r={}}return{bind:a,update:o,dispose:g}}var XS=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),ms=null;function qS(){return ms===null&&(ms=new Ca(XS,16,16,sr,ji),ms.name="DFG_LUT",ms.minFilter=Mn,ms.magFilter=Mn,ms.wrapS=Pi,ms.wrapT=Pi,ms.generateMipmaps=!1,ms.needsUpdate=!0),ms}var bh=class{constructor(e={}){let{canvas:t=Ym(),context:i=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:f=!1,outputBufferType:d=hi}=e;this.isWebGLRenderer=!0;let m;if(i!==null){if(typeof WebGLRenderingContext!="undefined"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");m=i.getContextAttributes().alpha}else m=a;let _=d,p=new Set([kc,Bc,zc]),g=new Set([hi,Ji,ka,qr,Uc,Fc]),y=new Uint32Array(4),S=new Int32Array(4),M={textures:[],min:[],max:[],resolution:[]},A=null,w=null,x=[],T=[],I=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=ds,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let C=this,D=!1,z=null,W=null,L=null,q=null;this._outputColorSpace=Gt;let Z=0,X=0,he=null,$=-1,re=null,le=new Dt,Ue=new Dt,Ze=null,te=new De(0),we=0,Ie=t.width,Ge=t.height,Ae=1,et=null,ln=null,We=new Dt(0,0,Ie,Ge),Lt=new Dt(0,0,Ie,Ge),zt=!1,mt=new nr,On=new gc,xn=!1,si=!1,Qt=new Ye,ss=new F,Rn=new Dt,wi={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Ai=!1;function Ri(){return he===null?Ae:1}let U=i;function Ci(b,N){return t.getContext(b,N)}let Yt,Kt,be,_n,Ve,$e,R,v,k,ce,ie,ge,ve,J,Q,_e,P,ne,K,ye,pe,xe,ze;try{let b={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"187"}`),t.addEventListener("webglcontextlost",Be,!1),t.addEventListener("webglcontextrestored",tt,!1),t.addEventListener("webglcontextcreationerror",Ee,!1),U===null){let N="webgl2";if(U=Ci(N,b),U===null)throw Ci(N)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}it()}catch(b){throw t.removeEventListener("webglcontextlost",Be,!1),t.removeEventListener("webglcontextrestored",tt,!1),t.removeEventListener("webglcontextcreationerror",Ee,!1),qe("WebGLRenderer: "+b.message),b}function it(){Yt=new iv(U),Yt.init(),pe=new BS(U,Yt),Kt=new qM(U,Yt,e,pe),be=new OS(U,Yt),Kt.reversedDepthBuffer&&f&&be.buffers.depth.setReversed(!0),W=U.createFramebuffer(),L=U.createFramebuffer(),q=U.createFramebuffer(),_n=new av(U),Ve=new bS,$e=new zS(U,Yt,be,Ve,Kt,pe,_n),R=new nv(C),v=new l_(U),xe=new WM(U,v),k=new sv(U,v,_n,xe),ce=new lv(U,k,v,xe,_n),ne=new ov(U,Kt,$e),Q=new YM(Ve),ie=new SS(C,R,Yt,Kt,xe,Q),ge=new VS(C,Ve),ve=new TS,J=new PS(Yt),P=new VM(C,R,be,ce,m,l),_e=new FS(C,ce,Kt),ze=new WS(U,_n,Kt,be),K=new XM(U,Yt,_n),ye=new rv(U,Yt,_n),_n.programs=ie.programs,C.capabilities=Kt,C.extensions=Yt,C.properties=Ve,C.renderLists=ve,C.shadowMap=_e,C.state=be,C.info=_n}_!==hi&&(I=new hv(_,t.width,t.height,o,s,r));let fe=new Bf(C,U);this.xr=fe,this.getContext=function(){return U},this.getContextAttributes=function(){return U.getContextAttributes()},this.forceContextLoss=function(){let b=Yt.get("WEBGL_lose_context");b&&b.loseContext()},this.forceContextRestore=function(){let b=Yt.get("WEBGL_lose_context");b&&b.restoreContext()},this.getPixelRatio=function(){return Ae},this.setPixelRatio=function(b){b!==void 0&&(Ae=b,this.setSize(Ie,Ge,!1))},this.getSize=function(b){return b.set(Ie,Ge)},this.setSize=function(b,N,V=!0){if(fe.isPresenting){Oe("WebGLRenderer: Can't change size while VR device is presenting.");return}Ie=b,Ge=N,t.width=Math.floor(b*Ae),t.height=Math.floor(N*Ae),V===!0&&(t.style.width=b+"px",t.style.height=N+"px"),I!==null&&I.setSize(t.width,t.height),this.setViewport(0,0,b,N)},this.getDrawingBufferSize=function(b){return b.set(Ie*Ae,Ge*Ae).floor()},this.setDrawingBufferSize=function(b,N,V){Ie=b,Ge=N,Ae=V,t.width=Math.floor(b*V),t.height=Math.floor(N*V),this.setViewport(0,0,b,N)},this.setEffects=function(b){if(_===hi){qe("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(b){for(let N=0;N<b.length;N++)if(b[N].isOutputPass===!0){Oe("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}I.setEffects(b||[])},this.getCurrentViewport=function(b){return b.copy(le)},this.getViewport=function(b){return b.copy(We)},this.setViewport=function(b,N,V,B){b.isVector4?We.set(b.x,b.y,b.z,b.w):We.set(b,N,V,B),be.viewport(le.copy(We).multiplyScalar(Ri()).round())},this.getScissor=function(b){return b.copy(Lt)},this.setScissor=function(b,N,V,B){b.isVector4?Lt.set(b.x,b.y,b.z,b.w):Lt.set(b,N,V,B),be.scissor(Ue.copy(Lt).multiplyScalar(Ri()).round())},this.getScissorTest=function(){return zt},this.setScissorTest=function(b){be.setScissorTest(zt=b)},this.setOpaqueSort=function(b){et=b},this.setTransparentSort=function(b){ln=b},this.getClearColor=function(b){return b.copy(P.getClearColor())},this.setClearColor=function(){P.setClearColor(...arguments)},this.getClearAlpha=function(){return P.getClearAlpha()},this.setClearAlpha=function(){P.setClearAlpha(...arguments)},this.clear=function(b=!0,N=!0,V=!0){let B=0;if(b){let G=!1;if(he!==null){let Se=he.texture.format;G=p.has(Se)}if(G){let Se=he.texture.type,Ce=g.has(Se),Me=P.getClearColor(),Re=P.getClearAlpha(),Fe=Me.r,Je=Me.g,gt=Me.b;Ce?(y[0]=Fe,y[1]=Je,y[2]=gt,y[3]=Re,U.clearBufferuiv(U.COLOR,0,y)):(S[0]=Fe,S[1]=Je,S[2]=gt,S[3]=Re,U.clearBufferiv(U.COLOR,0,S))}else B|=U.COLOR_BUFFER_BIT}N&&(B|=U.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),V&&(B|=U.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),B!==0&&U.clear(B)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(b){b.setRenderer(this),z=b},this.dispose=function(){t.removeEventListener("webglcontextlost",Be,!1),t.removeEventListener("webglcontextrestored",tt,!1),t.removeEventListener("webglcontextcreationerror",Ee,!1),P.dispose(),ve.dispose(),J.dispose(),$e.dispose(),Ve.dispose(),R.dispose(),ce.dispose(),k.dispose(),xe.dispose(),ze.dispose(),ie.dispose(),fe.dispose(),fe.removeEventListener("sessionstart",_p),fe.removeEventListener("sessionend",yp),vr.stop()};function Be(b){b.preventDefault(),To("WebGLRenderer: Context Lost."),D=!0}function tt(){To("WebGLRenderer: Context Restored."),D=!1;let b=_n.autoReset,N=_e.enabled,V=_e.autoUpdate,B=_e.needsUpdate,G=_e.type;it(),_n.autoReset=b,_e.enabled=N,_e.autoUpdate=V,_e.needsUpdate=B,_e.type=G}function Ee(b){qe("WebGLRenderer: A WebGL context could not be created. Reason: ",b.statusMessage)}function Nt(b){let N=b.target;N.removeEventListener("dispose",Nt),Cn(N)}function Cn(b){qs(b),Ve.remove(b)}function qs(b){let N=Ve.get(b).programs;N!==void 0&&(N.forEach(function(V){ie.releaseProgram(V)}),b.isShaderMaterial&&ie.releaseShaderCache(b))}this.renderBufferDirect=function(b,N,V,B,G,Se){N===null&&(N=wi);let Ce=G.isMesh&&G.matrixWorld.determinantAffine()<0,Me=nx(b,N,V,B,G);be.setMaterial(B,Ce);let Re=V.index,Fe=1;if(B.wireframe===!0){if(Re=k.getWireframeAttribute(V),Re===void 0)return;Fe=2}let Je=V.drawRange,gt=V.attributes.position,Pe=Je.start*Fe,xt=(Je.start+Je.count)*Fe;Se!==null&&(Pe=Math.max(Pe,Se.start*Fe),xt=Math.min(xt,(Se.start+Se.count)*Fe)),Re!==null?(Pe=Math.max(Pe,0),xt=Math.min(xt,Re.count)):gt!=null&&(Pe=Math.max(Pe,0),xt=Math.min(xt,gt.count));let cn=xt-Pe;if(cn<0||cn===1/0)return;xe.setup(G,B,Me,V,Re);let Ht,Bt=K;if(Re!==null&&(Ht=v.get(Re),Bt=ye,Bt.setIndex(Ht)),G.isMesh)B.wireframe===!0?(be.setLineWidth(B.wireframeLinewidth*Ri()),Bt.setMode(U.LINES)):Bt.setMode(U.TRIANGLES);else if(G.isLine){let Wn=B.linewidth;Wn===void 0&&(Wn=1),be.setLineWidth(Wn*Ri()),G.isLineSegments?Bt.setMode(U.LINES):G.isLineLoop?Bt.setMode(U.LINE_LOOP):Bt.setMode(U.LINE_STRIP)}else G.isPoints?Bt.setMode(U.POINTS):G.isSprite&&Bt.setMode(U.TRIANGLES);if(G.isBatchedMesh)if(Yt.get("WEBGL_multi_draw"))Bt.renderMultiDraw(G._multiDrawStarts,G._multiDrawCounts,G._multiDrawCount);else{let Wn=G._multiDrawStarts,Le=G._multiDrawCounts,jn=G._multiDrawCount,wt=Re?v.get(Re).bytesPerElement:1,Sr=Ve.get(B).currentProgram.getUniforms();for(let Xn=0;Xn<jn;Xn++)Sr.setValue(U,"_gl_DrawID",Xn),Bt.render(Wn[Xn]/wt,Le[Xn])}else if(G.isInstancedMesh)Bt.renderInstances(Pe,cn,G.count);else if(V.isInstancedBufferGeometry){let Wn=V._maxInstanceCount!==void 0?V._maxInstanceCount:1/0,Le=Math.min(V.instanceCount,Wn);Bt.renderInstances(Pe,cn,Le)}else Bt.render(Pe,cn)};function xp(b,N,V,B){z!==null&&b.isNodeMaterial&&z.setObject(B,b),xn===!0&&Q.setState(b,V,!1),b.transparent===!0&&b.side===Nn&&b.forceSinglePass===!1?(b.side=Ln,b.needsUpdate=!0,uo(b,N,B),b.side=us,b.needsUpdate=!0,uo(b,N,B),b.side=Nn):uo(b,N,B)}this.compile=function(b,N,V=null){V===null&&(V=b),z!==null&&z.renderStart(b,N,V),w=J.get(V),w.init(N),T.push(w),V.traverseVisible(function(G){G.isLight&&G.layers.test(N.layers)&&(w.pushLight(G),G.castShadow&&w.pushShadow(G))}),b!==V&&b.traverseVisible(function(G){G.isLight&&G.layers.test(N.layers)&&(w.pushLight(G),G.castShadow&&w.pushShadow(G))}),w.setupLights(),z!==null&&z.updateLights(w.state.lightsArray),si=this.localClippingEnabled,xn=Q.init(this.clippingPlanes,si),xn===!0&&Q.setGlobalState(this.clippingPlanes,N),z!==null&&_e.render(w.state.shadowsArray,V,N);let B=new Set;return b.traverse(function(G){if(!(G.isMesh||G.isPoints||G.isLine||G.isSprite))return;let Se=G.material;if(Se)if(Array.isArray(Se))for(let Ce=0;Ce<Se.length;Ce++){let Me=Se[Ce];xp(Me,V,N,G),B.add(Me)}else xp(Se,V,N,G),B.add(Se)}),w=T.pop(),z!==null&&z.renderEnd(),B},this.compileAsync=function(b,N,V=null){let B=this.compile(b,N,V);return new Promise(G=>{function Se(){if(B.forEach(function(Ce){let Re=Ve.get(Ce).currentProgram;(Re===void 0||Re.isReady())&&B.delete(Ce)}),B.size===0){G(b);return}setTimeout(Se,10)}Yt.get("KHR_parallel_shader_compile")!==null?Se():setTimeout(Se,10)})};let ou=null;function ex(b){ou&&ou(b)}function _p(){vr.stop()}function yp(){vr.start()}let vr=new S0;vr.setAnimationLoop(ex),typeof self!="undefined"&&vr.setContext(self),this.setAnimationLoop=function(b){ou=b,fe.setAnimationLoop(b),b===null?vr.stop():vr.start()},fe.addEventListener("sessionstart",_p),fe.addEventListener("sessionend",yp),this.render=function(b,N){if(N!==void 0&&N.isCamera!==!0){qe("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(D===!0)return;z!==null&&z.renderStart(b,N);let V=fe.enabled===!0&&fe.isPresenting===!0,B=I!==null&&(he===null||V)&&I.begin(C,he);if(b.matrixWorldAutoUpdate===!0&&b.updateMatrixWorld(),N.parent===null&&N.matrixWorldAutoUpdate===!0&&N.updateMatrixWorld(),fe.enabled===!0&&fe.isPresenting===!0&&(I===null||I.isCompositing()===!1)&&(fe.cameraAutoUpdate===!0&&fe.updateCamera(N),N=fe.getCamera()),b.isScene===!0&&b.onBeforeRender(C,b,N,he),w=J.get(b,T.length),w.init(N),w.state.textureUnits=$e.getTextureUnits(),T.push(w),Qt.multiplyMatrices(N.projectionMatrix,N.matrixWorldInverse),N.isArrayCamera?On.setFromArrayCamera(N):mt.setFromProjectionMatrix(Qt,Li,N.reversedDepth),si=this.localClippingEnabled,xn=Q.init(this.clippingPlanes,si),A=ve.get(b,x.length),A.init(),x.push(A),this.info.render.frame++,fe.enabled===!0&&fe.isPresenting===!0){let Ce=C.xr.getDepthSensingMesh();Ce!==null&&lu(Ce,N,-1/0,C.sortObjects)}lu(b,N,0,C.sortObjects),A.finish(),z!==null&&z.updateLights(w.state.lightsArray),C.sortObjects===!0&&A.sort(et,ln),Ai=fe.enabled===!1||fe.isPresenting===!1||fe.hasDepthSensing()===!1,Ai&&P.addToRenderList(A,b),this.info.autoReset===!0&&this.info.reset(),xn===!0&&Q.beginShadows();let G=w.state.shadowsArray;if(_e.render(G,b,N),xn===!0&&Q.endShadows(),(B&&I.hasRenderPass())===!1){let Ce=A.opaque,Me=A.transmissive;if(w.setupLights(),N.isArrayCamera){let Re=N.cameras;if(Me.length>0)for(let Fe=0,Je=Re.length;Fe<Je;Fe++){let gt=Re[Fe];vp(Ce,Me,b,gt)}Ai&&P.render(b);for(let Fe=0,Je=Re.length;Fe<Je;Fe++){let gt=Re[Fe];Mp(A,b,gt,gt.viewport)}}else Me.length>0&&vp(Ce,Me,b,N),Ai&&P.render(b),Mp(A,b,N)}he!==null&&X===0&&($e.updateMultisampleRenderTarget(he),$e.updateRenderTargetMipmap(he)),B&&I.end(C),b.isScene===!0&&b.onAfterRender(C,b,N),xe.resetDefaultState(),$=-1,re=null,T.pop(),T.length>0?(w=T[T.length-1],$e.setTextureUnits(w.state.textureUnits),xn===!0&&Q.setGlobalState(C.clippingPlanes,w.state.camera)):w=null,x.pop(),x.length>0?A=x[x.length-1]:A=null,z!==null&&z.renderEnd()};function lu(b,N,V,B){if(b.visible===!1)return;if(b.layers.test(N.layers)){if(b.isGroup)V=b.renderOrder;else if(b.isLOD)b.autoUpdate===!0&&b.update(N);else if(b.isLight)w.pushLight(b),b.castShadow&&w.pushShadow(b);else if(b.isSprite){let Ce=N.isArrayCamera?On:mt;if(!b.frustumCulled||b.intersectsFrustum(Ce)){B&&Rn.setFromMatrixPosition(b.matrixWorld).applyMatrix4(Qt);let Me=ce.update(b),Re=b.material;Re.visible&&A.push(b,Me,Re,V,Rn.z,null,N)}}else if(b.isMesh||b.isLine||b.isPoints){let Ce=N.isArrayCamera?On:mt;if(!b.frustumCulled||b.intersectsFrustum(Ce)){let Me=ce.update(b),Re=b.material;if(B&&(b.boundingSphere!==void 0?(b.boundingSphere===null&&b.computeBoundingSphere(),Rn.copy(b.boundingSphere.center)):(Me.boundingSphere===null&&Me.computeBoundingSphere(),Rn.copy(Me.boundingSphere.center)),Rn.applyMatrix4(b.matrixWorld).applyMatrix4(Qt)),Array.isArray(Re)){let Fe=Me.groups;for(let Je=0,gt=Fe.length;Je<gt;Je++){let Pe=Fe[Je],xt=Re[Pe.materialIndex];xt&&xt.visible&&A.push(b,Me,xt,V,Rn.z,Pe,N)}}else Re.visible&&A.push(b,Me,Re,V,Rn.z,null,N)}}}let Se=b.children;for(let Ce=0,Me=Se.length;Ce<Me;Ce++)lu(Se[Ce],N,V,B)}function Mp(b,N,V,B){let{opaque:G,transmissive:Se,transparent:Ce}=b;w.setupLightsView(V),xn===!0&&Q.setGlobalState(C.clippingPlanes,V),B&&be.viewport(le.copy(B)),G.length>0&&Pl(G,N,V),Se.length>0&&Pl(Se,N,V),Ce.length>0&&Pl(Ce,N,V),be.buffers.depth.setTest(!0),be.buffers.depth.setMask(!0),be.buffers.color.setMask(!0),be.setPolygonOffset(!1)}function vp(b,N,V,B){if((V.isScene===!0?V.overrideMaterial:null)!==null)return;if(w.state.transmissionRenderTarget[B.id]===void 0){let Pe=Yt.has("EXT_color_buffer_half_float")||Yt.has("EXT_color_buffer_float");w.state.transmissionRenderTarget[B.id]=new _i(1,1,{generateMipmaps:!0,type:Pe?ji:hi,minFilter:Di,samples:Math.max(4,Kt.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:rt.workingColorSpace})}let Se=w.state.transmissionRenderTarget[B.id],Ce=B.viewport||le;Se.setSize(Ce.z*C.transmissionResolutionScale,Ce.w*C.transmissionResolutionScale);let Me=C.getRenderTarget(),Re=C.getActiveCubeFace(),Fe=C.getActiveMipmapLevel();C.setRenderTarget(Se),C.getClearColor(te),we=C.getClearAlpha(),we<1&&C.setClearColor(16777215,.5),C.clear(),Ai&&P.render(V);let Je=C.toneMapping;C.toneMapping=ds;let gt=B.viewport;if(B.viewport!==void 0&&(B.viewport=void 0),w.setupLightsView(B),xn===!0&&Q.setGlobalState(C.clippingPlanes,B),Pl(b,V,B),$e.updateMultisampleRenderTarget(Se),$e.updateRenderTargetMipmap(Se),Yt.has("WEBGL_multisampled_render_to_texture")===!1){let Pe=!1;for(let xt=0,cn=N.length;xt<cn;xt++){let Ht=N[xt],{object:Bt,geometry:Wn,material:Le,group:jn}=Ht;if(Le.side===Nn&&Bt.layers.test(B.layers)){let wt=Le.side;Le.side=Ln,Le.needsUpdate=!0,Sp(Bt,V,B,Wn,Le,jn),Le.side=wt,Le.needsUpdate=!0,Pe=!0}}Pe===!0&&($e.updateMultisampleRenderTarget(Se),$e.updateRenderTargetMipmap(Se))}C.setRenderTarget(Me,Re,Fe),C.setClearColor(te,we),gt!==void 0&&(B.viewport=gt),C.toneMapping=Je}function Pl(b,N,V){let B=N.isScene===!0?N.overrideMaterial:null;for(let G=0,Se=b.length;G<Se;G++){let Ce=b[G],{object:Me,geometry:Re,group:Fe}=Ce,Je=Ce.material;Je.allowOverride===!0&&B!==null&&(Je=B),Me.layers.test(V.layers)&&Sp(Me,N,V,Re,Je,Fe)}}function Sp(b,N,V,B,G,Se){z!==null&&G.isNodeMaterial&&z.setObject(b,G),b.onBeforeRender(C,N,V,B,G,Se),b.modelViewMatrix.multiplyMatrices(V.matrixWorldInverse,b.matrixWorld),b.normalMatrix.getNormalMatrix(b.modelViewMatrix),G.onBeforeRender(C,N,V,B,b,Se),G.transparent===!0&&G.side===Nn&&G.forceSinglePass===!1?(G.side=Ln,G.needsUpdate=!0,C.renderBufferDirect(V,N,B,G,b,Se),G.side=us,G.needsUpdate=!0,C.renderBufferDirect(V,N,B,G,b,Se),G.side=Nn):C.renderBufferDirect(V,N,B,G,b,Se),b.onAfterRender(C,N,V,B,G,Se)}function bp(b){let N=0;for(let V of b)V.texture!==null&&N++;return N}function uo(b,N,V){N.isScene!==!0&&(N=wi);let B=Ve.get(b),G=w.state.lights,Se=w.state.shadowsArray,Ce=G.state.version,Me=ie.getParameters(b,G.state,Se,N,V,w.state.lightProbeGridArray),Re=ie.getProgramCacheKey(Me),Fe=B.programs;B.environment=b.isMeshStandardMaterial||b.isMeshLambertMaterial||b.isMeshPhongMaterial?N.environment:null,B.fog=N.fog;let Je=b.isMeshStandardMaterial||b.isMeshLambertMaterial&&!b.envMap||b.isMeshPhongMaterial&&!b.envMap;B.envMap=R.get(b.envMap||B.environment,Je),B.envMapRotation=B.environment!==null&&b.envMap===null?N.environmentRotation:b.envMapRotation,Fe===void 0&&(b.addEventListener("dispose",Nt),Fe=new Map,B.programs=Fe,B.programVariants=new Map);let gt=Fe.get(Re);if(gt!==void 0){if(B.currentProgram===gt&&B.lightsStateVersion===Ce)return Tp(b,Me),gt}else Me.uniforms=ie.getUniforms(b),z!==null&&b.isNodeMaterial&&z.build(b,V,Me),b.onBeforeCompile(Me,C),gt=ie.acquireProgram(Me,Re),Fe.set(Re,gt),B.uniforms=Me.uniforms;let Pe=B.uniforms;return(!b.isShaderMaterial&&!b.isRawShaderMaterial||b.clipping===!0)&&(Pe.clippingPlanes=Q.uniform),Tp(b,Me),B.needsLights=sx(b),B.lightsStateVersion=Ce,B.needsLights&&(Pe.ambientLightColor.value=G.state.ambient,Pe.lightProbe.value=G.state.probe,Pe.sunLights.value=G.state.sun,Pe.sunLightShadows.value=G.state.sunShadow,Pe.directionalLights.value=G.state.directional,Pe.directionalLightShadows.value=G.state.directionalShadow,Pe.spotLights.value=G.state.spot,Pe.spotLightShadows.value=G.state.spotShadow,Pe.rectAreaLights.value=G.state.rectArea,Pe.ltc_1.value=G.state.rectAreaLTC1,Pe.ltc_2.value=G.state.rectAreaLTC2,Pe.pointLights.value=G.state.point,Pe.pointLightShadows.value=G.state.pointShadow,Pe.hemisphereLights.value=G.state.hemi,Pe.sunShadowMatrix.value=G.state.sunShadowMatrix,Pe.sunShadowCascade.value=G.state.sunShadowCascade,Pe.directionalShadowMatrix.value=G.state.directionalShadowMatrix,Pe.spotLightMatrix.value=G.state.spotLightMatrix,Pe.spotLightMap.value=G.state.spotLightMap,Pe.pointShadowMatrix.value=G.state.pointShadowMatrix),B.numLightProbeGrids=bp(w.state.lightProbeGridArray),B.currentProgram=gt,B.uniformsList=null,gt}function tx(b,N,V,B,G){let Se=Ve.get(b),Ce=Se.currentProgram.id+","+B+","+G,Me=Se.programVariants.get(Ce);return Me===void 0?(Me=uo(b,N,V),Se.programVariants.set(Ce,Me)):(Se.currentProgram=Me,Se.uniformsList=null,Se.outputColorSpace=B,Se.toneMapping=G),Me}function Ep(b){if(b.uniformsList===null){let N=b.currentProgram.getUniforms();b.uniformsList=Ga.seqWithValue(N.seq,b.uniforms)}return b.uniformsList}function Tp(b,N){let V=Ve.get(b);V.outputColorSpace=N.outputColorSpace,V.batching=N.batching,V.batchingColor=N.batchingColor,V.instancing=N.instancing,V.instancingColor=N.instancingColor,V.instancingMorph=N.instancingMorph,V.skinning=N.skinning,V.morphTargets=N.morphTargets,V.morphNormals=N.morphNormals,V.morphColors=N.morphColors,V.morphTargetsCount=N.morphTargetsCount,V.numClippingPlanes=N.numClippingPlanes,V.numIntersection=N.numClipIntersection,V.vertexAlphas=N.vertexAlphas,V.vertexTangents=N.vertexTangents,V.toneMapping=N.toneMapping}function nx(b,N,V,B,G){N.isScene!==!0&&(N=wi),$e.resetTextureUnits();let Se=N.fog,Ce=B.isMeshStandardMaterial||B.isMeshLambertMaterial||B.isMeshPhongMaterial?N.environment:null,Me=he===null?C.outputColorSpace:he.isXRRenderTarget===!0?he.texture.colorSpace:rt.workingColorSpace,Re=B.isMeshStandardMaterial||B.isMeshLambertMaterial&&!B.envMap||B.isMeshPhongMaterial&&!B.envMap,Fe=R.get(B.envMap||Ce,Re),Je=B.vertexColors===!0&&!!V.attributes.color&&V.attributes.color.itemSize===4,gt=!!V.attributes.tangent&&(!!B.normalMap||B.anisotropy>0),Pe=!!V.morphAttributes.position,xt=!!V.morphAttributes.normal,cn=!!V.morphAttributes.color,Ht=ds;B.toneMapped&&(he===null||he.isXRRenderTarget===!0)&&(Ht=C.toneMapping);let Bt=V.morphAttributes.position||V.morphAttributes.normal||V.morphAttributes.color,Wn=Bt!==void 0?Bt.length:0,Le=Ve.get(B),jn=w.state.lights;if(xn===!0&&(si===!0||b!==re)){let en=b===re&&B.id===$;Q.setState(B,b,en)}let wt=!1,Sr=!1;B.version===Le.__version?Le.needsLights&&Le.lightsStateVersion!==jn.state.version||G.isBatchedMesh&&Le.batching===!1||!G.isBatchedMesh&&Le.batching===!0||G.isBatchedMesh&&Le.batchingColor===!0&&G._colorsTexture===null||G.isBatchedMesh&&Le.batchingColor===!1&&G._colorsTexture!==null||G.isInstancedMesh&&Le.instancing===!1||!G.isInstancedMesh&&Le.instancing===!0||G.isSkinnedMesh&&Le.skinning===!1||!G.isSkinnedMesh&&Le.skinning===!0||G.isInstancedMesh&&Le.instancingColor===!0&&G.instanceColor===null||G.isInstancedMesh&&Le.instancingColor===!1&&G.instanceColor!==null||G.isInstancedMesh&&Le.instancingMorph===!0&&G.morphTexture===null||G.isInstancedMesh&&Le.instancingMorph===!1&&G.morphTexture!==null||Le.envMap!==Fe||B.fog===!0&&Le.fog!==Se||Le.numClippingPlanes!==void 0&&(Le.numClippingPlanes!==Q.numPlanes||Le.numIntersection!==Q.numIntersection)||Le.vertexAlphas!==Je||Le.vertexTangents!==gt||Le.morphTargets!==Pe||Le.morphNormals!==xt||Le.morphColors!==cn||Le.morphTargetsCount!==Wn||Le.numLightProbeGrids!==bp(w.state.lightProbeGridArray)?wt=!0:(Le.outputColorSpace!==Me||Le.toneMapping!==Ht)&&(Sr=!0):(wt=!0,Le.__version=B.version);let Xn=Le.currentProgram;(wt===!0||Sr===!0)&&(Xn=Sr===!0?tx(B,N,G,Me,Ht):uo(B,N,G),z&&B.isNodeMaterial&&z.onUpdateProgram(B,Xn,Le));let Ll=!1,Ys=!1,br=!1,Et=Xn.getUniforms(),zn=Le.uniforms;if(be.useProgram(Xn.program)&&(Ll=!0,Ys=!0,br=!0),B.id!==$&&($=B.id,Ys=!0),Ll||re!==b){be.buffers.depth.getReversed()&&b.reversedDepth!==!0&&(b._reversedDepth=!0,b.updateProjectionMatrix()),Et.setValue(U,"projectionMatrix",b.projectionMatrix),Et.setValue(U,"viewMatrix",b.matrixWorldInverse);let In=Et.map.cameraPosition;In!==void 0&&In.setValue(U,ss.setFromMatrixPosition(b.matrixWorld)),Kt.logarithmicDepthBuffer&&Et.setValue(U,"logDepthBufFC",2/(Math.log(b.far+1)/Math.LN2)),(B.isMeshPhongMaterial||B.isMeshToonMaterial||B.isMeshLambertMaterial||B.isMeshBasicMaterial||B.isMeshStandardMaterial||B.isShaderMaterial)&&Et.setValue(U,"isOrthographic",b.isOrthographicCamera===!0),re!==b&&(re=b,Ys=!0,br=!0)}if(Le.needsLights&&(jn.state.sunShadowMap.length>0&&Et.setValue(U,"sunShadowMap",jn.state.sunShadowMap,$e),jn.state.directionalShadowMap.length>0&&Et.setValue(U,"directionalShadowMap",jn.state.directionalShadowMap,$e),jn.state.spotShadowMap.length>0&&Et.setValue(U,"spotShadowMap",jn.state.spotShadowMap,$e),jn.state.pointShadowMap.length>0&&Et.setValue(U,"pointShadowMap",jn.state.pointShadowMap,$e)),G.isSkinnedMesh){Et.setOptional(U,G,"bindMatrix"),Et.setOptional(U,G,"bindMatrixInverse");let en=G.skeleton;en&&(en.boneTexture===null&&en.computeBoneTexture(),Et.setValue(U,"boneTexture",en.boneTexture,$e))}G.isBatchedMesh&&(Et.setOptional(U,G,"batchingTexture"),Et.setValue(U,"batchingTexture",G._matricesTexture,$e),Et.setOptional(U,G,"batchingIdTexture"),Et.setValue(U,"batchingIdTexture",G._indirectTexture,$e),Et.setOptional(U,G,"batchingColorTexture"),G._colorsTexture!==null&&Et.setValue(U,"batchingColorTexture",G._colorsTexture,$e));let Vi=V.morphAttributes;if((Vi.position!==void 0||Vi.normal!==void 0||Vi.color!==void 0)&&ne.update(G,V,Xn),(Ys||Le.receiveShadow!==G.receiveShadow)&&(Le.receiveShadow=G.receiveShadow,Et.setValue(U,"receiveShadow",G.receiveShadow)),(B.isMeshStandardMaterial||B.isMeshLambertMaterial||B.isMeshPhongMaterial)&&B.envMap===null&&N.environment!==null&&(zn.envMapIntensity.value=N.environmentIntensity),zn.dfgLUT!==void 0&&(zn.dfgLUT.value=qS()),Ys){if(Et.setValue(U,"toneMappingExposure",C.toneMappingExposure),Le.needsLights&&ix(zn,br),Se&&B.fog===!0&&ge.refreshFogUniforms(zn,Se),ge.refreshMaterialUniforms(zn,B,Ae,Ge,w.state.transmissionRenderTarget[b.id]),Le.needsLights&&Le.numLightProbeGrids>0){let en=M,In=0;for(let Ms of w.state.lightProbeGridArray)Ms.texture!==null&&(en.textures[In]=Ms.texture,en.min[In]=Ms.boundingBox.min,en.max[In]=Ms.boundingBox.max,en.resolution[In]=Ms.resolution,In++);for(let Ms in en)en[Ms].length=In;zn.probesSH.value=en.textures,zn.probesMin.value=en.min,zn.probesMax.value=en.max,zn.probesResolution.value=en.resolution}Ga.upload(U,Ep(Le),zn,$e)}if(B.isShaderMaterial&&B.uniformsNeedUpdate===!0&&(Ga.upload(U,Ep(Le),zn,$e),B.uniformsNeedUpdate=!1),B.isSpriteMaterial&&Et.setValue(U,"center",G.center),Et.setValue(U,"modelViewMatrix",G.modelViewMatrix),Et.setValue(U,"normalMatrix",G.normalMatrix),Et.setValue(U,"modelMatrix",G.matrixWorld),B.uniformsGroups!==void 0){let en=B.uniformsGroups;for(let In=0,Ms=en.length;In<Ms;In++){let Ap=en[In];ze.update(Ap,Xn),ze.bind(Ap,Xn)}}return Xn}function ix(b,N){b.ambientLightColor.needsUpdate=N,b.lightProbe.needsUpdate=N,b.sunLights.needsUpdate=N,b.sunLightShadows.needsUpdate=N,b.directionalLights.needsUpdate=N,b.directionalLightShadows.needsUpdate=N,b.pointLights.needsUpdate=N,b.pointLightShadows.needsUpdate=N,b.spotLights.needsUpdate=N,b.spotLightShadows.needsUpdate=N,b.rectAreaLights.needsUpdate=N,b.hemisphereLights.needsUpdate=N}function sx(b){return b.isMeshLambertMaterial||b.isMeshToonMaterial||b.isMeshPhongMaterial||b.isMeshStandardMaterial||b.isShadowMaterial||b.isShaderMaterial&&b.lights===!0}this.getActiveCubeFace=function(){return Z},this.getActiveMipmapLevel=function(){return X},this.getRenderTarget=function(){return he},this.setRenderTargetTextures=function(b,N,V){let B=Ve.get(b);B.__autoAllocateDepthBuffer=b.resolveDepthBuffer===!1,B.__autoAllocateDepthBuffer===!1&&(B.__useRenderToTexture=!1),Ve.get(b.texture).__webglTexture=N,Ve.get(b.depthTexture).__webglTexture=B.__autoAllocateDepthBuffer?void 0:V,B.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(b,N){let V=Ve.get(b);V.__webglFramebuffer=N,V.__useDefaultFramebuffer=N===void 0},this.setRenderTarget=function(b,N=0,V=0){he=b,Z=N,X=V;let B=null,G=!1,Se=!1;if(b){let Me=Ve.get(b);if(Me.__useDefaultFramebuffer!==void 0){be.bindFramebuffer(U.FRAMEBUFFER,Me.__webglFramebuffer),le.copy(b.viewport),Ue.copy(b.scissor),Ze=b.scissorTest,be.viewport(le),be.scissor(Ue),be.setScissorTest(Ze),$=-1;return}else if(Me.__webglFramebuffer===void 0)$e.setupRenderTarget(b);else if(Me.__hasExternalTextures)$e.rebindTextures(b,Ve.get(b.texture).__webglTexture,Ve.get(b.depthTexture).__webglTexture);else if(b.depthBuffer){let Je=b.depthTexture;if(Me.__boundDepthTexture!==Je){if(Je!==null&&Ve.has(Je)&&(b.width!==Je.image.width||b.height!==Je.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");$e.setupDepthRenderbuffer(b)}}let Re=b.texture;(Re.isData3DTexture||Re.isDataArrayTexture||Re.isCompressedArrayTexture)&&(Se=!0);let Fe=Ve.get(b).__webglFramebuffer;b.isWebGLCubeRenderTarget?(Array.isArray(Fe[N])?B=Fe[N][V]:B=Fe[N],G=!0):b.samples>0&&$e.useMultisampledRTT(b)===!1?B=Ve.get(b).__webglMultisampledFramebuffer:Array.isArray(Fe)?B=Fe[V]:B=Fe,le.copy(b.viewport),Ue.copy(b.scissor),Ze=b.scissorTest}else le.copy(We).multiplyScalar(Ae).floor(),Ue.copy(Lt).multiplyScalar(Ae).floor(),Ze=zt;if(V!==0&&(B=W),be.bindFramebuffer(U.FRAMEBUFFER,B)&&be.drawBuffers(b,B),be.viewport(le),be.scissor(Ue),be.setScissorTest(Ze),G){let Me=Ve.get(b.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_CUBE_MAP_POSITIVE_X+N,Me.__webglTexture,V)}else if(Se){let Me=N;for(let Re=0;Re<b.textures.length;Re++){let Fe=Ve.get(b.textures[Re]);U.framebufferTextureLayer(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0+Re,Fe.__webglTexture,V,Me)}}else if(b!==null&&V!==0){let Me=Ve.get(b.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,Me.__webglTexture,V)}$=-1};function wp(b){let N=Ve.get(b);return(N.__readFormat!==b.format||N.__readType!==b.type)&&(N.__readFormat=b.format,N.__readType=b.type,N.__formatReadable=Kt.textureFormatReadable(b.format),N.__typeReadable=Kt.textureTypeReadable(b.type)),N}this.readRenderTargetPixels=function(b,N,V,B,G,Se,Ce,Me=0){if(!(b&&b.isWebGLRenderTarget)){qe("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Re=Ve.get(b).__webglFramebuffer;if(b.isWebGLCubeRenderTarget&&Ce!==void 0&&(Re=Re[Ce],Array.isArray(Re)&&(Re=Re[0])),Re){be.bindFramebuffer(U.FRAMEBUFFER,Re);try{let Fe=b.textures[Me],Je=Fe.format,gt=Fe.type;b.textures.length>1&&U.readBuffer(U.COLOR_ATTACHMENT0+Me);let Pe=wp(Fe);if(Pe.__formatReadable===!1){qe("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Pe.__typeReadable===!1){qe("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}N>=0&&N<=b.width-B&&V>=0&&V<=b.height-G&&U.readPixels(N,V,B,G,pe.convert(Je),pe.convert(gt),Se)}finally{let Fe=he!==null?Ve.get(he).__webglFramebuffer:null;be.bindFramebuffer(U.FRAMEBUFFER,Fe)}}},this.readRenderTargetPixelsAsync=async function(b,N,V,B,G,Se,Ce,Me=0){if(!(b&&b.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Re=Ve.get(b).__webglFramebuffer;if(b.isWebGLCubeRenderTarget&&Ce!==void 0&&(Re=Re[Ce],Array.isArray(Re)&&(Re=Re[0])),Re)if(N>=0&&N<=b.width-B&&V>=0&&V<=b.height-G){be.bindFramebuffer(U.FRAMEBUFFER,Re);let Fe=b.textures[Me],Je=Fe.format,gt=Fe.type;b.textures.length>1&&U.readBuffer(U.COLOR_ATTACHMENT0+Me);let Pe=wp(Fe);if(Pe.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Pe.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let xt=U.createBuffer();U.bindBuffer(U.PIXEL_PACK_BUFFER,xt),U.bufferData(U.PIXEL_PACK_BUFFER,Se.byteLength,U.STREAM_READ),U.readPixels(N,V,B,G,pe.convert(Je),pe.convert(gt),0),U.bindBuffer(U.PIXEL_PACK_BUFFER,null);let cn=he!==null?Ve.get(he).__webglFramebuffer:null;be.bindFramebuffer(U.FRAMEBUFFER,cn);let Ht=U.fenceSync(U.SYNC_GPU_COMMANDS_COMPLETE,0);return U.flush(),await $m(U,Ht,4),U.bindBuffer(U.PIXEL_PACK_BUFFER,xt),U.getBufferSubData(U.PIXEL_PACK_BUFFER,0,Se),U.bindBuffer(U.PIXEL_PACK_BUFFER,null),U.deleteBuffer(xt),U.deleteSync(Ht),Se}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(b,N=null,V=0){let B=Math.pow(2,-V),G=Math.floor(b.image.width*B),Se=Math.floor(b.image.height*B),Ce=N!==null?N.x:0,Me=N!==null?N.y:0;$e.setTexture2D(b,0),U.copyTexSubImage2D(U.TEXTURE_2D,V,0,0,Ce,Me,G,Se),be.unbindTexture()},this.copyTextureToTexture=function(b,N,V=null,B=null,G=0,Se=0){let Ce,Me,Re,Fe,Je,gt,Pe,xt,cn,Ht=b.isCompressedTexture?b.mipmaps[Se]:b.image;if(V!==null)Ce=V.max.x-V.min.x,Me=V.max.y-V.min.y,Re=V.isBox3?V.max.z-V.min.z:1,Fe=V.min.x,Je=V.min.y,gt=V.isBox3?V.min.z:0;else{let Et=Math.pow(2,-G);Ce=Math.floor(Ht.width*Et),Me=Math.floor(Ht.height*Et),b.isDataArrayTexture?Re=Ht.depth:b.isData3DTexture?Re=Math.floor(Ht.depth*Et):Re=1,Fe=0,Je=0,gt=0}B!==null?(Pe=B.x,xt=B.y,cn=B.z):(Pe=0,xt=0,cn=0);let Bt=pe.convert(N.format),Wn=pe.convert(N.type),Le;N.isData3DTexture?($e.setTexture3D(N,0),Le=U.TEXTURE_3D):N.isDataArrayTexture||N.isCompressedArrayTexture?($e.setTexture2DArray(N,0),Le=U.TEXTURE_2D_ARRAY):($e.setTexture2D(N,0),Le=U.TEXTURE_2D),be.activeTexture(U.TEXTURE0),be.pixelStorei(U.UNPACK_FLIP_Y_WEBGL,N.flipY),be.pixelStorei(U.UNPACK_PREMULTIPLY_ALPHA_WEBGL,N.premultiplyAlpha),be.pixelStorei(U.UNPACK_ALIGNMENT,N.unpackAlignment);let jn=be.getParameter(U.UNPACK_ROW_LENGTH),wt=be.getParameter(U.UNPACK_IMAGE_HEIGHT),Sr=be.getParameter(U.UNPACK_SKIP_PIXELS),Xn=be.getParameter(U.UNPACK_SKIP_ROWS),Ll=be.getParameter(U.UNPACK_SKIP_IMAGES);be.pixelStorei(U.UNPACK_ROW_LENGTH,Ht.width),be.pixelStorei(U.UNPACK_IMAGE_HEIGHT,Ht.height),be.pixelStorei(U.UNPACK_SKIP_PIXELS,Fe),be.pixelStorei(U.UNPACK_SKIP_ROWS,Je),be.pixelStorei(U.UNPACK_SKIP_IMAGES,gt);let Ys=b.isDataArrayTexture||b.isData3DTexture,br=N.isDataArrayTexture||N.isData3DTexture;if(b.isDepthTexture){let Et=Ve.get(b),zn=Ve.get(N),Vi=Ve.get(Et.__renderTarget),en=Ve.get(zn.__renderTarget);be.bindFramebuffer(U.READ_FRAMEBUFFER,Vi.__webglFramebuffer),be.bindFramebuffer(U.DRAW_FRAMEBUFFER,en.__webglFramebuffer);for(let In=0;In<Re;In++)Ys&&(U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Ve.get(b).__webglTexture,G,gt+In),U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Ve.get(N).__webglTexture,Se,cn+In)),U.blitFramebuffer(Fe,Je,Fe+Ce,Je+Me,Pe,xt,Pe+Ce,xt+Me,U.DEPTH_BUFFER_BIT,U.NEAREST);be.bindFramebuffer(U.READ_FRAMEBUFFER,null),be.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else if(G!==0||b.isRenderTargetTexture||Ve.has(b)){let Et=Ve.get(b),zn=Ve.get(N);be.bindFramebuffer(U.READ_FRAMEBUFFER,L),be.bindFramebuffer(U.DRAW_FRAMEBUFFER,q);for(let Vi=0;Vi<Re;Vi++)Ys?U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Et.__webglTexture,G,gt+Vi):U.framebufferTexture2D(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,Et.__webglTexture,G),br?U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,zn.__webglTexture,Se,cn+Vi):U.framebufferTexture2D(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,zn.__webglTexture,Se),G!==0?U.blitFramebuffer(Fe,Je,Fe+Ce,Je+Me,Pe,xt,Pe+Ce,xt+Me,U.COLOR_BUFFER_BIT,U.NEAREST):br?U.copyTexSubImage3D(Le,Se,Pe,xt,cn+Vi,Fe,Je,Ce,Me):U.copyTexSubImage2D(Le,Se,Pe,xt,Fe,Je,Ce,Me);be.bindFramebuffer(U.READ_FRAMEBUFFER,null),be.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else br?b.isDataTexture||b.isData3DTexture?U.texSubImage3D(Le,Se,Pe,xt,cn,Ce,Me,Re,Bt,Wn,Ht.data):N.isCompressedArrayTexture?U.compressedTexSubImage3D(Le,Se,Pe,xt,cn,Ce,Me,Re,Bt,Ht.data):U.texSubImage3D(Le,Se,Pe,xt,cn,Ce,Me,Re,Bt,Wn,Ht):b.isDataTexture?U.texSubImage2D(U.TEXTURE_2D,Se,Pe,xt,Ce,Me,Bt,Wn,Ht.data):b.isCompressedTexture?U.compressedTexSubImage2D(U.TEXTURE_2D,Se,Pe,xt,Ht.width,Ht.height,Bt,Ht.data):U.texSubImage2D(U.TEXTURE_2D,Se,Pe,xt,Ce,Me,Bt,Wn,Ht);be.pixelStorei(U.UNPACK_ROW_LENGTH,jn),be.pixelStorei(U.UNPACK_IMAGE_HEIGHT,wt),be.pixelStorei(U.UNPACK_SKIP_PIXELS,Sr),be.pixelStorei(U.UNPACK_SKIP_ROWS,Xn),be.pixelStorei(U.UNPACK_SKIP_IMAGES,Ll),Se===0&&N.generateMipmaps===!0&&N.mipmapsAutoUpdate===!0&&U.generateMipmap(Le),be.unbindTexture()},this.initRenderTarget=function(b){Ve.get(b).__webglFramebuffer===void 0&&$e.setupRenderTarget(b)},this.initTexture=function(b){b.isCubeTexture?$e.setTextureCube(b,0):b.isData3DTexture?$e.setTexture3D(b,0):b.isDataArrayTexture||b.isCompressedArrayTexture?$e.setTexture2DArray(b,0):$e.setTexture2D(b,0),be.unbindTexture()},this.resetState=function(){Z=0,X=0,he=null,be.reset(),xe.reset()},typeof __THREE_DEVTOOLS__!="undefined"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Li}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=rt._getDrawingBufferColorSpace(e),t.unpackColorSpace=rt._getUnpackColorSpace()}};function wh(n,e=!1){let t=n[0].index!==null,i=new Set(Object.keys(n[0].attributes)),s=new Set(Object.keys(n[0].morphAttributes)),r={},a={},o=n[0].morphTargetsRelative,l=new tn;l.morphTargetsRelative=o;let c=0;for(let h=0;h<n.length;++h){let u=n[h],f=0,d=0;if(t!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let m in u.attributes){if(!i.has(m))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+m+'" attribute exists among all geometries, or in none of them.'),null;r[m]===void 0&&(r[m]=[]),r[m].push(u.attributes[m]),f++}if(f!==i.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(o!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let m in u.morphAttributes){if(!s.has(m))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;if(u.morphAttributes[m].length!==n[0].morphAttributes[m].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have the same number of morph targets for the "'+m+'" morph attribute.'),null;a[m]===void 0&&(a[m]=[]),a[m].push(u.morphAttributes[m]),d++}if(d!==s.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of morph attributes."),null;if(e){let m;if(t)m=u.index.count;else if(u.attributes.position!==void 0)m=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,m,h),c+=m}}if(t){let h=0,u=[];for(let f=0;f<n.length;++f){let d=n[f].index;for(let m=0;m<d.count;++m)u.push(d.getX(m)+h);h+=n[f].attributes.position.count}l.setIndex(u)}for(let h in r){let u=N0(r[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,u)}for(let h in a){let u=a[h][0].length;if(u!==0){l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let f=0;f<u;++f){let d=[];for(let _=0;_<a[h].length;++_)d.push(a[h][_][f]);let m=N0(d);if(!m)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(m)}}}return l}function N0(n){let e,t,i,s=-1,r=0;for(let c=0;c<n.length;++c){let h=n[c];if(e===void 0&&(e=h.array.constructor),e!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=h.itemSize),t!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(i===void 0&&(i=h.normalized),i!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(s===-1&&(s=h.gpuType),s!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*t}let a=new e(r),o=new un(a,t,i),l=0;for(let c=0;c<n.length;++c){let h=n[c];if(h.isInterleavedBufferAttribute){let u=l/t;for(let f=0,d=h.count;f<d;f++)for(let m=0;m<t;m++){let _=h.getComponent(f,m);o.setComponent(f+u,m,_)}}else a.set(h.array,l);l+=h.count*t}return s!==void 0&&(o.gpuType=s),o}function kf(n,e){if(e===uf)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),n;if(e===Ha||e===il){let t=n.getIndex();if(t===null){let r=[],a=n.getAttribute("position");if(a!==void 0){for(let o=0;o<a.count;o++)r.push(o);n.setIndex(r),t=n.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),n}let i=t.count-2,s=[];if(e===Ha)for(let r=1;r<=i;r++)s.push(t.getX(0)),s.push(t.getX(r)),s.push(t.getX(r+1));else for(let r=0;r<i;r++)r%2===0?(s.push(t.getX(r)),s.push(t.getX(r+1)),s.push(t.getX(r+2))):(s.push(t.getX(r+2)),s.push(t.getX(r+1)),s.push(t.getX(r)));return s.length/3!==i&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles."),n.setIndex(s),n.clearGroups(),n}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),n}function D0(n){let e=new Map,t=new Map,i=n.clone();return U0(n,i,function(s,r){e.set(r,s),t.set(s,r)}),i.traverse(function(s){if(!s.isSkinnedMesh)return;let r=s,a=e.get(s),o=a.skeleton.bones;r.skeleton=a.skeleton.clone(),r.bindMatrix.copy(a.bindMatrix),r.skeleton.bones=o.map(function(l){return t.get(l)}),r.bind(r.skeleton,r.bindMatrix)}),i}function U0(n,e,t){t(n,e);for(let i=0;i<n.children.length;i++)U0(n.children[i],e.children[i],t)}var Ah=class extends hs{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new Yf(t)}),this.register(function(t){return new Kf(t)}),this.register(function(t){return new $f(t)}),this.register(function(t){return new sd(t)}),this.register(function(t){return new rd(t)}),this.register(function(t){return new ad(t)}),this.register(function(t){return new Jf(t)}),this.register(function(t){return new jf(t)}),this.register(function(t){return new Qf(t)}),this.register(function(t){return new ed(t)}),this.register(function(t){return new qf(t)}),this.register(function(t){return new td(t)}),this.register(function(t){return new Zf(t)}),this.register(function(t){return new id(t)}),this.register(function(t){return new nd(t)}),this.register(function(t){return new Wf(t)}),this.register(function(t){return new Rh(t,ot.EXT_MESHOPT_COMPRESSION)}),this.register(function(t){return new Rh(t,ot.KHR_MESHOPT_COMPRESSION)}),this.register(function(t){return new od(t)})}load(e,t,i,s){let r=this,a;if(this.resourcePath!=="")a=this.resourcePath;else if(this.path!==""){let c=Us.extractUrlBase(e);a=Us.resolveURL(c,this.path)}else a=Us.extractUrlBase(e);this.manager.itemStart(e);let o=function(c){s?s(c):console.error(c),r.manager.itemError(e),r.manager.itemEnd(e)},l=new Na(this.manager);l.setPriority(this.priority),l.setCache(this.cache),l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(this.withCredentials),l.load(e,function(c){try{r.parse(c,a,function(h){t(h),r.manager.itemEnd(e)},o)}catch(h){o(h)}},i,o)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,i,s){let r,a={},o={},l=new TextDecoder;if(typeof e=="string")r=JSON.parse(e);else if(e instanceof ArrayBuffer)if(l.decode(new Uint8Array(e,0,4))===k0){try{a[ot.KHR_BINARY_GLTF]=new ld(e)}catch(u){s&&s(u);return}r=JSON.parse(a[ot.KHR_BINARY_GLTF].content)}else r=JSON.parse(l.decode(e));else r=e;if(r.asset===void 0||r.asset.version[0]<2){s&&s(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let c=new md(r,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,priority:this.priority,cache:this.cache,withCredentials:this.withCredentials,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let h=0;h<this.pluginCallbacks.length;h++){let u=this.pluginCallbacks[h](c);u.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),o[u.name]=u,a[u.name]=!0}if(r.extensionsUsed)for(let h=0;h<r.extensionsUsed.length;++h){let u=r.extensionsUsed[h],f=r.extensionsRequired||[];switch(u){case ot.KHR_MATERIALS_UNLIT:a[u]=new Xf;break;case ot.KHR_DRACO_MESH_COMPRESSION:a[u]=new cd(r,this.dracoLoader);break;case ot.KHR_TEXTURE_TRANSFORM:a[u]=new hd;break;case ot.KHR_MESH_QUANTIZATION:a[u]=new ud;break;default:f.indexOf(u)>=0&&o[u]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+u+'".')}}c.setExtensions(a),c.setPlugins(o),c.parse(i,s)}parseAsync(e,t){let i=this;return new Promise(function(s,r){i.parse(e,t,s,r)})}};function KS(){let n={};return{get:function(e){return n[e]},add:function(e,t){n[e]=t},remove:function(e){delete n[e]},removeAll:function(){n={}}}}function nn(n,e,t){let i=n.json.materials[e];return i.extensions&&i.extensions[t]?i.extensions[t]:null}var ot={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DIFFUSE_ROUGHNESS:"KHR_materials_diffuse_roughness",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",KHR_MESHOPT_COMPRESSION:"KHR_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},Wf=class{constructor(e){this.parser=e,this.name=ot.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let i=0,s=t.length;i<s;i++){let r=t[i];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){let t=this.parser,i="light:"+e,s=t.cache.get(i);if(s)return s;let r=t.json,l=((r.extensions&&r.extensions[this.name]||{}).lights||[])[e],c,h=new De(16777215);l.color!==void 0&&h.setRGB(l.color[0],l.color[1],l.color[2],ei);let u=l.range!==void 0?l.range:0;switch(l.type){case"directional":c=new kr(h),c.target.position.set(0,0,-1),c.add(c.target);break;case"point":c=new Yo(h),c.distance=u;break;case"spot":c=new qo(h),c.distance=u,l.spot=l.spot||{},l.spot.innerConeAngle=l.spot.innerConeAngle!==void 0?l.spot.innerConeAngle:0,l.spot.outerConeAngle=l.spot.outerConeAngle!==void 0?l.spot.outerConeAngle:Math.PI/4,c.angle=l.spot.outerConeAngle,c.penumbra=1-l.spot.innerConeAngle/l.spot.outerConeAngle,c.target.position.set(0,0,-1),c.add(c.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+l.type)}return c.position.set(0,0,0),xs(c,l),l.intensity!==void 0&&(c.intensity=l.intensity),c.name=t.createUniqueName(l.name||"light_"+e),s=Promise.resolve(c),t.cache.add(i,s),s}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){let t=this,i=this.parser,r=i.json.nodes[e],o=(r.extensions&&r.extensions[this.name]||{}).light;return o===void 0?null:this._loadLight(o).then(function(l){return i._getNodeRef(t.cache,o,l)})}},Xf=class{constructor(){this.name=ot.KHR_MATERIALS_UNLIT}getMaterialType(){return ft}extendParams(e,t,i){let s=[];e.color=new De(1,1,1),e.opacity=1;let r=t.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){let a=r.baseColorFactor;e.color.setRGB(a[0],a[1],a[2],ei),e.opacity=a[3]}r.baseColorTexture!==void 0&&s.push(i.assignTexture(e,"map",r.baseColorTexture,Gt))}return Promise.all(s)}},qf=class{constructor(e){this.parser=e,this.name=ot.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let i=nn(this.parser,e,this.name);return i===null||i.emissiveStrength!==void 0&&(t.emissiveIntensity=i.emissiveStrength),Promise.resolve()}},Yf=class{constructor(e){this.parser=e,this.name=ot.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){return nn(this.parser,e,this.name)!==null?ni:null}extendMaterialParams(e,t){let i=nn(this.parser,e,this.name);if(i===null)return Promise.resolve();let s=[];if(i.clearcoatFactor!==void 0&&(t.clearcoat=i.clearcoatFactor),i.clearcoatTexture!==void 0&&s.push(this.parser.assignTexture(t,"clearcoatMap",i.clearcoatTexture)),i.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=i.clearcoatRoughnessFactor),i.clearcoatRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"clearcoatRoughnessMap",i.clearcoatRoughnessTexture)),i.clearcoatNormalTexture!==void 0&&(s.push(this.parser.assignTexture(t,"clearcoatNormalMap",i.clearcoatNormalTexture)),i.clearcoatNormalTexture.scale!==void 0)){let r=i.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new je(r,r)}return Promise.all(s)}},Kf=class{constructor(e){this.parser=e,this.name=ot.KHR_MATERIALS_DIFFUSE_ROUGHNESS}getMaterialType(e){return nn(this.parser,e,this.name)!==null?ni:null}extendMaterialParams(e,t){let i=nn(this.parser,e,this.name);if(i===null)return Promise.resolve();let s=[];return t.diffuseRoughness=i.diffuseRoughnessFactor!==void 0?i.diffuseRoughnessFactor:0,i.diffuseRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"diffuseRoughnessMap",i.diffuseRoughnessTexture)),Promise.all(s)}},$f=class{constructor(e){this.parser=e,this.name=ot.KHR_MATERIALS_DISPERSION}getMaterialType(e){return nn(this.parser,e,this.name)!==null?ni:null}extendMaterialParams(e,t){let i=nn(this.parser,e,this.name);return i===null||(t.dispersion=i.dispersion!==void 0?i.dispersion:0),Promise.resolve()}},Zf=class{constructor(e){this.parser=e,this.name=ot.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){return nn(this.parser,e,this.name)!==null?ni:null}extendMaterialParams(e,t){let i=nn(this.parser,e,this.name);if(i===null)return Promise.resolve();let s=[];return i.iridescenceFactor!==void 0&&(t.iridescence=i.iridescenceFactor),i.iridescenceTexture!==void 0&&s.push(this.parser.assignTexture(t,"iridescenceMap",i.iridescenceTexture)),i.iridescenceIor!==void 0&&(t.iridescenceIOR=i.iridescenceIor),i.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessMinimum=i.iridescenceThicknessMinimum),i.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessMaximum=i.iridescenceThicknessMaximum),i.iridescenceThicknessTexture!==void 0&&s.push(this.parser.assignTexture(t,"iridescenceThicknessMap",i.iridescenceThicknessTexture)),Promise.all(s)}},Jf=class{constructor(e){this.parser=e,this.name=ot.KHR_MATERIALS_SHEEN}getMaterialType(e){return nn(this.parser,e,this.name)!==null?ni:null}extendMaterialParams(e,t){let i=nn(this.parser,e,this.name);if(i===null)return Promise.resolve();let s=[];if(t.sheenColor=new De(0,0,0),t.sheenRoughness=0,t.sheen=1,i.sheenColorFactor!==void 0){let r=i.sheenColorFactor;t.sheenColor.setRGB(r[0],r[1],r[2],ei)}return i.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=i.sheenRoughnessFactor),i.sheenColorTexture!==void 0&&s.push(this.parser.assignTexture(t,"sheenColorMap",i.sheenColorTexture,Gt)),i.sheenRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"sheenRoughnessMap",i.sheenRoughnessTexture)),Promise.all(s)}},jf=class{constructor(e){this.parser=e,this.name=ot.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){return nn(this.parser,e,this.name)!==null?ni:null}extendMaterialParams(e,t){let i=nn(this.parser,e,this.name);if(i===null)return Promise.resolve();let s=[];return i.transmissionFactor!==void 0&&(t.transmission=i.transmissionFactor),i.transmissionTexture!==void 0&&s.push(this.parser.assignTexture(t,"transmissionMap",i.transmissionTexture)),Promise.all(s)}},Qf=class{constructor(e){this.parser=e,this.name=ot.KHR_MATERIALS_VOLUME}getMaterialType(e){return nn(this.parser,e,this.name)!==null?ni:null}extendMaterialParams(e,t){let i=nn(this.parser,e,this.name);if(i===null)return Promise.resolve();let s=[];t.thickness=i.thicknessFactor!==void 0?i.thicknessFactor:0,i.thicknessTexture!==void 0&&s.push(this.parser.assignTexture(t,"thicknessMap",i.thicknessTexture)),t.attenuationDistance=i.attenuationDistance||1/0;let r=i.attenuationColor||[1,1,1];return t.attenuationColor=new De().setRGB(r[0],r[1],r[2],ei),Promise.all(s)}},ed=class{constructor(e){this.parser=e,this.name=ot.KHR_MATERIALS_IOR}getMaterialType(e){return nn(this.parser,e,this.name)!==null?ni:null}extendMaterialParams(e,t){let i=nn(this.parser,e,this.name);return i===null||(t.ior=i.ior!==void 0?i.ior:1.5,t.ior===0&&(t.ior=1e3)),Promise.resolve()}},td=class{constructor(e){this.parser=e,this.name=ot.KHR_MATERIALS_SPECULAR}getMaterialType(e){return nn(this.parser,e,this.name)!==null?ni:null}extendMaterialParams(e,t){let i=nn(this.parser,e,this.name);if(i===null)return Promise.resolve();let s=[];t.specularIntensity=i.specularFactor!==void 0?i.specularFactor:1,i.specularTexture!==void 0&&s.push(this.parser.assignTexture(t,"specularIntensityMap",i.specularTexture));let r=i.specularColorFactor||[1,1,1];return t.specularColor=new De().setRGB(r[0],r[1],r[2],ei),i.specularColorTexture!==void 0&&s.push(this.parser.assignTexture(t,"specularColorMap",i.specularColorTexture,Gt)),Promise.all(s)}},nd=class{constructor(e){this.parser=e,this.name=ot.EXT_MATERIALS_BUMP}getMaterialType(e){return nn(this.parser,e,this.name)!==null?ni:null}extendMaterialParams(e,t){let i=nn(this.parser,e,this.name);if(i===null)return Promise.resolve();let s=[];return t.bumpScale=i.bumpFactor!==void 0?i.bumpFactor:1,i.bumpTexture!==void 0&&s.push(this.parser.assignTexture(t,"bumpMap",i.bumpTexture)),Promise.all(s)}},id=class{constructor(e){this.parser=e,this.name=ot.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){return nn(this.parser,e,this.name)!==null?ni:null}extendMaterialParams(e,t){let i=nn(this.parser,e,this.name);if(i===null)return Promise.resolve();let s=[];return i.anisotropyStrength!==void 0&&(t.anisotropy=i.anisotropyStrength),i.anisotropyRotation!==void 0&&(t.anisotropyRotation=i.anisotropyRotation),i.anisotropyTexture!==void 0&&s.push(this.parser.assignTexture(t,"anisotropyMap",i.anisotropyTexture)),Promise.all(s)}},sd=class{constructor(e){this.parser=e,this.name=ot.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,i=t.json,s=i.textures[e];if(!s.extensions||!s.extensions[this.name])return null;let r=s.extensions[this.name],a=t.options.ktx2Loader;if(!a){if(i.extensionsRequired&&i.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,r.source,a)}},rd=class{constructor(e){this.parser=e,this.name=ot.EXT_TEXTURE_WEBP}loadTexture(e){let t=this.name,i=this.parser,s=i.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let a=r.extensions[t],o=s.images[a.source],l=i.textureLoader;if(o.uri){let c=i.options.manager.getHandler(o.uri);c!==null&&(l=c)}return i.loadTextureImage(e,a.source,l)}},ad=class{constructor(e){this.parser=e,this.name=ot.EXT_TEXTURE_AVIF}loadTexture(e){let t=this.name,i=this.parser,s=i.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let a=r.extensions[t],o=s.images[a.source],l=i.textureLoader;if(o.uri){let c=i.options.manager.getHandler(o.uri);c!==null&&(l=c)}return i.loadTextureImage(e,a.source,l)}},Rh=class{constructor(e,t){this.name=t,this.parser=e}loadBufferView(e){let t=this.parser.json,i=t.bufferViews[e];if(i.extensions&&i.extensions[this.name]){let s=i.extensions[this.name],r=this.parser.getDependency("buffer",s.buffer),a=this.parser.options.meshoptDecoder;if(!a||!a.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(o){let l=s.byteOffset||0,c=s.byteLength||0,h=s.count,u=s.byteStride,f=new Uint8Array(o,l,c);return a.decodeGltfBufferAsync?a.decodeGltfBufferAsync(h,u,f,s.mode,s.filter).then(function(d){return d.buffer}):a.ready.then(function(){let d=new ArrayBuffer(h*u);return a.decodeGltfBuffer(new Uint8Array(d),h,u,f,s.mode,s.filter),d})})}else return null}},od=class{constructor(e){this.name=ot.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,i=t.nodes[e];if(!i.extensions||!i.extensions[this.name]||i.mesh===void 0)return null;let s=t.meshes[i.mesh];for(let c of s.primitives)if(c.mode!==Fi.TRIANGLES&&c.mode!==Fi.TRIANGLE_STRIP&&c.mode!==Fi.TRIANGLE_FAN&&c.mode!==void 0)return null;let a=i.extensions[this.name].attributes,o=[],l={};for(let c in a)o.push(this.parser.getDependency("accessor",a[c]).then(h=>(l[c]=h,l[c])));return o.length<1?null:(o.push(this.parser.createNodeMesh(e)),Promise.all(o).then(c=>{let h=c.pop(),u=h.isGroup?h.children:[h],f=c[0].count,d=[];for(let m of u){let _=new Ye,p=new F,g=new ti,y=new F(1,1,1),S=new fn(m.geometry,m.material,f);for(let A=0;A<f;A++)l.TRANSLATION&&p.fromBufferAttribute(l.TRANSLATION,A),l.ROTATION&&g.fromBufferAttribute(l.ROTATION,A),l.SCALE&&y.fromBufferAttribute(l.SCALE,A),S.setMatrixAt(A,_.compose(p,g,y));let M=null;for(let A in l)if(A==="_COLOR_0"){let w=l[A];S.instanceColor=new Cs(w.array,w.itemSize,w.normalized)}else if(A!=="TRANSLATION"&&A!=="ROTATION"&&A!=="SCALE"){if(M===null){let x=S.geometry;M=new tn,M.name=x.name;for(let T in x.attributes)M.setAttribute(T,x.attributes[T]);for(let T in x.morphAttributes)M.morphAttributes[T]=x.morphAttributes[T];x.index!==null&&M.setIndex(x.index),M.morphTargetsRelative=x.morphTargetsRelative;for(let T of x.groups)M.addGroup(T.start,T.count,T.materialIndex);x.boundingBox!==null&&(M.boundingBox=x.boundingBox.clone()),x.boundingSphere!==null&&(M.boundingSphere=x.boundingSphere.clone()),M.drawRange.start=x.drawRange.start,M.drawRange.count=x.drawRange.count,M.userData=Object.assign({},x.userData),S.geometry=M}let w=l[A];M.setAttribute(A,new Cs(w.array,w.itemSize,w.normalized))}St.prototype.copy.call(S,m),this.parser.assignFinalMaterial(S),d.push(S)}return h.isGroup?(h.clear(),h.add(...d),h):d[0]}))}},k0="glTF",ll=12,F0={JSON:1313821514,BIN:5130562},ld=class{constructor(e){this.name=ot.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,ll),i=new TextDecoder;if(this.header={magic:i.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==k0)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let s=this.header.length-ll,r=new DataView(e,ll),a=0;for(;a<s;){let o=r.getUint32(a,!0);a+=4;let l=r.getUint32(a,!0);if(a+=4,l===F0.JSON){let c=new Uint8Array(e,ll+a,o);this.content=i.decode(c)}else if(l===F0.BIN){let c=ll+a;this.body=e.slice(c,c+o)}a+=o}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},cd=class{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=ot.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let i=this.json,s=this.dracoLoader,r=e.extensions[this.name].bufferView,a=e.extensions[this.name].attributes,o={},l={},c={};for(let h in a){let u=dd[h]||h.toLowerCase();o[u]=a[h]}for(let h in e.attributes){let u=dd[h]||h.toLowerCase();if(a[h]!==void 0){let f=i.accessors[e.attributes[h]],d=Wa[f.componentType];c[u]=d.name,l[u]=f.normalized===!0}}return t.getDependency("bufferView",r).then(function(h){return new Promise(function(u,f){s.decodeDracoFile(h,function(d){for(let m in d.attributes){let _=d.attributes[m],p=l[m];p!==void 0&&(_.normalized=p)}u(d)},o,c,ei,f)})})}},hd=class{constructor(){this.name=ot.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){if((t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0)return e;if(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),t.rotation!==void 0){let i=Math.cos(e.rotation),s=Math.sin(e.rotation);e.matrix.set(e.repeat.x*i,e.repeat.y*s,e.offset.x,-e.repeat.x*s,e.repeat.y*i,e.offset.y,0,0,1),e.matrixAutoUpdate=!1}return e.needsUpdate=!0,e}},ud=class{constructor(){this.name=ot.KHR_MESH_QUANTIZATION}},Ch=class extends cs{constructor(e,t,i,s){super(e,t,i,s)}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=e*s*3+s;for(let a=0;a!==s;a++)t[a]=i[r+a];return t}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=o*2,c=o*3,h=s-t,u=(i-t)/h,f=u*u,d=f*u,m=e*c,_=m-c,p=-2*d+3*f,g=d-f,y=1-p,S=g-f+u;for(let M=0;M!==o;M++){let A=a[_+M+o],w=a[_+M+l]*h,x=a[m+M+o],T=a[m+M]*h;r[M]=y*A+S*w+p*x+g*T}return r}},$S=new ti,fd=class extends Ch{interpolate_(e,t,i,s){let r=super.interpolate_(e,t,i,s);return $S.fromArray(r).normalize().toArray(r),r}},Fi={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},Wa={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},O0={9728:an,9729:Mn,9984:Nc,9985:Ba,9986:Xr,9987:Di},z0={33071:Pi,33648:va,10497:Ki},Hf={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},dd={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},rr={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},ZS={CUBICSPLINE:void 0,LINEAR:Ir,STEP:Cr},Gf={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function JS(n){return n.DefaultMaterial===void 0&&(n.DefaultMaterial=new dt({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:us})),n.DefaultMaterial}function Kr(n,e,t){for(let i in t.extensions)n[i]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[i]=t.extensions[i])}function xs(n,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(n.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function jS(n,e,t){let i=!1,s=!1,r=!1;for(let c=0,h=e.length;c<h;c++){let u=e[c];if(u.POSITION!==void 0&&(i=!0),u.NORMAL!==void 0&&(s=!0),u.COLOR_0!==void 0&&(r=!0),i&&s&&r)break}if(!i&&!s&&!r)return Promise.resolve(n);let a=[],o=[],l=[];for(let c=0,h=e.length;c<h;c++){let u=e[c];if(i){let f=u.POSITION!==void 0?t.getDependency("accessor",u.POSITION):n.attributes.position;a.push(f)}if(s){let f=u.NORMAL!==void 0?t.getDependency("accessor",u.NORMAL):n.attributes.normal;o.push(f)}if(r){let f=u.COLOR_0!==void 0?t.getDependency("accessor",u.COLOR_0):n.attributes.color;l.push(f)}}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(l)]).then(function(c){let h=c[0],u=c[1],f=c[2];return i&&(n.morphAttributes.position=h),s&&(n.morphAttributes.normal=u),r&&(n.morphAttributes.color=f),n.morphTargetsRelative=!0,n})}function QS(n,e){if(n.updateMorphTargets(),e.weights!==void 0)for(let t=0,i=e.weights.length;t<i;t++)n.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){let t=e.extras.targetNames;if(n.morphTargetInfluences.length===t.length){n.morphTargetDictionary={};for(let i=0,s=t.length;i<s;i++)n.morphTargetDictionary[t[i]]=i}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function eb(n){let e,t=n.extensions&&n.extensions[ot.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+Vf(t.attributes):e=n.indices+":"+Vf(n.attributes)+":"+n.mode,n.targets!==void 0)for(let i=0,s=n.targets.length;i<s;i++)e+=":"+Vf(n.targets[i]);return e}function Vf(n){let e="",t=Object.keys(n).sort();for(let i=0,s=t.length;i<s;i++)e+=t[i]+":"+n[t[i]]+";";return e}function pd(n){switch(n){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function tb(n){return n.search(/\.jpe?g($|\?)/i)>0||n.search(/^data\:image\/jpeg/)===0?"image/jpeg":n.search(/\.webp($|\?)/i)>0||n.search(/^data\:image\/webp/)===0?"image/webp":n.search(/\.ktx2($|\?)/i)>0||n.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var nb=new Ye,md=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new KS,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let i=!1,s=-1,r=!1,a=-1;if(typeof navigator!="undefined"&&typeof navigator.userAgent!="undefined"){let o=navigator.userAgent;i=/^((?!chrome|android).)*safari/i.test(o)===!0;let l=o.match(/Version\/(\d+)/);s=i&&l?parseInt(l[1],10):-1,r=o.indexOf("Firefox")>-1,a=r?o.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap=="undefined"||i&&s<17||r&&a<98?(this.textureLoader=new Vo(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)):(this.textureLoader=new Ko(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setWithCredentials(this.options.withCredentials),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new Na(this.options.manager),this.fileLoader.setPriority(this.options.priority),this.fileLoader.setCache(this.options.cache),this.fileLoader.setResponseType("arraybuffer"),(this.options.withCredentials||this.options.crossOrigin==="use-credentials")&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let i=this,s=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(a){return a._markDefs&&a._markDefs()}),Promise.all(this._invokeAll(function(a){return a.beforeRoot&&a.beforeRoot()})).then(function(){return Promise.all([i.getDependencies("scene"),i.getDependencies("animation"),i.getDependencies("camera")])}).then(function(a){let o={scene:a[0][s.scene||0],scenes:a[0],animations:a[1],cameras:a[2],asset:s.asset,parser:i,userData:{}};return Kr(r,o,s),xs(o,s),Promise.all(i._invokeAll(function(l){return l.afterRoot&&l.afterRoot(o)})).then(function(){for(let l of o.scenes)l.updateMatrixWorld();e(o)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],i=this.json.meshes||[];for(let s=0,r=t.length;s<r;s++){let a=t[s].joints;for(let o=0,l=a.length;o<l;o++)e[a[o]].isBone=!0}for(let s=0,r=e.length;s<r;s++){let a=e[s];a.mesh!==void 0&&(this._addNodeRef(this.meshCache,a.mesh),a.skin!==void 0&&(i[a.mesh].isSkinnedMesh=!0)),a.camera!==void 0&&this._addNodeRef(this.cameraCache,a.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,i){if(e.refs[t]<=1)return i;let s=i.clone(),r=(a,o)=>{let l=this.associations.get(a);l!=null&&this.associations.set(o,l);for(let[c,h]of a.children.entries())r(h,o.children[c])};return r(i,s),s.name+="_instance_"+e.uses[t]++,s}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let i=0;i<t.length;i++){let s=e(t[i]);if(s)return s}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let i=[];for(let s=0;s<t.length;s++){let r=e(t[s]);r&&i.push(r)}return i}getDependency(e,t){let i=e+":"+t,s=this.cache.get(i);if(!s){switch(e){case"scene":s=this.loadScene(t);break;case"node":s=this._invokeOne(function(r){return r.loadNode&&r.loadNode(t)});break;case"mesh":s=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(t)});break;case"accessor":s=this.loadAccessor(t);break;case"bufferView":s=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(t)});break;case"buffer":s=this.loadBuffer(t);break;case"material":s=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(t)});break;case"texture":s=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(t)});break;case"skin":s=this.loadSkin(t);break;case"animation":s=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(t)});break;case"camera":s=this.loadCamera(t);break;default:if(s=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(e,t)}),!s)throw new Error("Unknown type: "+e);break}this.cache.add(i,s)}return s}getDependencies(e){let t=this.cache.get(e);if(!t){let i=this,s=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(s.map(function(r,a){return i.getDependency(e,a)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],i=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[ot.KHR_BINARY_GLTF].body);let s=this.options;return new Promise(function(r,a){i.load(Us.resolveURL(t.uri,s.path),r,void 0,function(){a(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(i){let s=t.byteLength||0,r=t.byteOffset||0;return i.slice(r,r+s)})}loadAccessor(e){let t=this,i=this.json,s=this.json.accessors[e];if(s.bufferView===void 0&&s.sparse===void 0){let a=Hf[s.type],o=Wa[s.componentType],l=s.normalized===!0,c=new o(s.count*a);return Promise.resolve(new un(c,a,l))}let r=[];return s.bufferView!==void 0?r.push(this.getDependency("bufferView",s.bufferView)):r.push(null),s.sparse!==void 0&&(r.push(this.getDependency("bufferView",s.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",s.sparse.values.bufferView))),Promise.all(r).then(function(a){let o=a[0],l=Hf[s.type],c=Wa[s.componentType],h=c.BYTES_PER_ELEMENT,u=h*l,f=s.byteOffset||0,d=s.bufferView!==void 0?i.bufferViews[s.bufferView].byteStride:void 0,m=s.normalized===!0,_,p;if(d&&d!==u){let g=Math.floor(f/d),y="InterleavedBuffer:"+s.bufferView+":"+s.componentType+":"+g+":"+s.count,S=t.cache.get(y);S||(_=new c(o,g*d,s.count*d/h),S=new Aa(_,d/h),t.cache.add(y,S)),p=new Ra(S,l,f%d/h,m)}else o===null?_=new c(s.count*l):_=new c(o,f,s.count*l),p=new un(_,l,m);if(s.sparse!==void 0){let g=Hf.SCALAR,y=Wa[s.sparse.indices.componentType],S=s.sparse.indices.byteOffset||0,M=s.sparse.values.byteOffset||0,A=new y(a[1],S,s.sparse.count*g),w=new c(a[2],M,s.sparse.count*l);o!==null&&(p=new un(p.array.slice(),p.itemSize,p.normalized)),p.normalized=!1;for(let x=0,T=A.length;x<T;x++){let I=A[x];if(p.setX(I,w[x*l]),l>=2&&p.setY(I,w[x*l+1]),l>=3&&p.setZ(I,w[x*l+2]),l>=4&&p.setW(I,w[x*l+3]),l>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}p.normalized=m}return p})}loadTexture(e){let t=this.json,i=this.options,r=t.textures[e].source,a=t.images[r],o=this.textureLoader;if(a.uri){let l=i.manager.getHandler(a.uri);l!==null&&(o=l)}return this.loadTextureImage(e,r,o)}loadTextureImage(e,t,i){let s=this,r=this.json,a=r.textures[e],o=r.images[t],l=(o.uri||o.bufferView)+":"+a.sampler;if(this.textureCache[l])return this.textureCache[l];let c=this.loadImageSource(t,i).then(function(h){h.flipY=!1,h.name=a.name||o.name||"",h.name===""&&typeof o.uri=="string"&&o.uri.startsWith("data:image/")===!1&&(h.name=o.uri);let f=(r.samplers||{})[a.sampler]||{};return h.magFilter=O0[f.magFilter]||Mn,h.minFilter=O0[f.minFilter]||Di,h.wrapS=z0[f.wrapS]||Ki,h.wrapT=z0[f.wrapT]||Ki,h.generateMipmaps=!h.isCompressedTexture&&h.minFilter!==an&&h.minFilter!==Mn,s.associations.set(h,{textures:e}),h}).catch(function(){return null});return this.textureCache[l]=c,c}loadImageSource(e,t){let i=this,s=this.json,r=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(f=>f.clone());let a=s.images[e],o=self.URL||self.webkitURL,l=a.uri||"",c=!1,h;if(t.isKTX2Loader===!0&&a.bufferView!==void 0)h=i.getDependency("bufferView",a.bufferView).then(function(f){return new Promise(function(d,m){t.parse(f,d,m)})});else{if(a.bufferView!==void 0)l=i.getDependency("bufferView",a.bufferView).then(function(f){c=!0;let d=new Blob([f],{type:a.mimeType});return l=o.createObjectURL(d),l});else if(a.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");h=Promise.resolve(l).then(function(f){return new Promise(function(d,m){let _=d;t.isImageBitmapLoader===!0&&(_=function(p){let g=new vn(p);g.needsUpdate=!0,d(g)}),t.load(Us.resolveURL(f,r.path),_,void 0,m)})})}let u=h.then(function(f){return c===!0&&o.revokeObjectURL(l),xs(f,a),f.userData.mimeType=a.mimeType||tb(a.uri),f}).catch(function(f){throw console.error("THREE.GLTFLoader: Couldn't load texture",l),f});return this.sourceCache[e]=u,u}assignTexture(e,t,i,s){let r=this;return this.getDependency("texture",i.index).then(function(a){if(!a)return null;if(i.texCoord!==void 0&&i.texCoord>0&&(a=a.clone(),a.channel=i.texCoord),r.extensions[ot.KHR_TEXTURE_TRANSFORM]){let o=i.extensions!==void 0?i.extensions[ot.KHR_TEXTURE_TRANSFORM]:void 0;if(o){let l=r.associations.get(a);a=r.extensions[ot.KHR_TEXTURE_TRANSFORM].extendTexture(a,o),r.associations.set(a,l)}}return s!==void 0&&(a.colorSpace=s),e[t]=a,a})}assignFinalMaterial(e){let t=e.geometry,i=e.material,s=t.attributes.tangent===void 0,r=t.attributes.color!==void 0,a=t.attributes.normal===void 0;if(e.isPoints){let o="PointsMaterial:"+i.uuid,l=this.cache.get(o);l||(l=new Pa,ai.prototype.copy.call(l,i),l.color.copy(i.color),l.map=i.map,l.sizeAttenuation=!1,this.cache.add(o,l)),i=l}else if(e.isLine){let o="LineBasicMaterial:"+i.uuid,l=this.cache.get(o);l||(l=new Ia,ai.prototype.copy.call(l,i),l.color.copy(i.color),l.map=i.map,this.cache.add(o,l)),i=l}if(s||r||a){let o="ClonedMaterial:"+i.uuid+":";s&&(o+="derivative-tangents:"),r&&(o+="vertex-colors:"),a&&(o+="flat-shading:");let l=this.cache.get(o);l||(l=i.clone(),r&&(l.vertexColors=!0),a&&(l.flatShading=!0),s&&(l.normalScale&&(l.normalScale.y*=-1),l.clearcoatNormalScale&&(l.clearcoatNormalScale.y*=-1)),this.cache.add(o,l),this.associations.set(l,this.associations.get(i))),i=l}e.material=i}getMaterialType(){return dt}loadMaterial(e){let t=this,i=this.json,s=this.extensions,r=i.materials[e],a,o={},l=r.extensions||{},c=[];if(l[ot.KHR_MATERIALS_UNLIT]){let u=s[ot.KHR_MATERIALS_UNLIT];a=u.getMaterialType(),c.push(u.extendParams(o,r,t))}else{let u=r.pbrMetallicRoughness||{};if(o.color=new De(1,1,1),o.opacity=1,Array.isArray(u.baseColorFactor)){let f=u.baseColorFactor;o.color.setRGB(f[0],f[1],f[2],ei),o.opacity=f[3]}u.baseColorTexture!==void 0&&c.push(t.assignTexture(o,"map",u.baseColorTexture,Gt)),o.metalness=u.metallicFactor!==void 0?u.metallicFactor:1,o.roughness=u.roughnessFactor!==void 0?u.roughnessFactor:1,u.metallicRoughnessTexture!==void 0&&(c.push(t.assignTexture(o,"metalnessMap",u.metallicRoughnessTexture)),c.push(t.assignTexture(o,"roughnessMap",u.metallicRoughnessTexture))),a=this._invokeOne(function(f){return f.getMaterialType&&f.getMaterialType(e)}),c.push(Promise.all(this._invokeAll(function(f){return f.extendMaterialParams&&f.extendMaterialParams(e,o)})))}r.doubleSided===!0&&(o.side=Nn);let h=r.alphaMode||Gf.OPAQUE;if(h===Gf.BLEND?(o.transparent=!0,o.depthWrite=!1):(o.transparent=!1,h===Gf.MASK&&(o.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&a!==ft&&(c.push(t.assignTexture(o,"normalMap",r.normalTexture)),o.normalScale=new je(1,1),r.normalTexture.scale!==void 0)){let u=r.normalTexture.scale;o.normalScale.set(u,u)}if(r.occlusionTexture!==void 0&&a!==ft&&(c.push(t.assignTexture(o,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(o.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&a!==ft){let u=r.emissiveFactor;o.emissive=new De().setRGB(u[0],u[1],u[2],ei)}return r.emissiveTexture!==void 0&&a!==ft&&c.push(t.assignTexture(o,"emissiveMap",r.emissiveTexture,Gt)),Promise.all(c).then(function(){let u=new a(o);return r.name&&(u.name=r.name),xs(u,r),t.associations.set(u,{materials:e}),r.extensions&&Kr(s,u,r),u})}createUniqueName(e){let t=kt.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){let t=this,i=this.extensions,s=this.primitiveCache;function r(o){return i[ot.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(o,t).then(function(l){return B0(l,o,t)})}let a=[];for(let o=0,l=e.length;o<l;o++){let c=e[o],h=eb(c),u=s[h];if(u)a.push(u.promise);else{let f;c.extensions&&c.extensions[ot.KHR_DRACO_MESH_COMPRESSION]?f=r(c):f=B0(new tn,c,t),c.mode===Fi.TRIANGLE_STRIP?f=f.then(d=>kf(d,il)):c.mode===Fi.TRIANGLE_FAN&&(f=f.then(d=>kf(d,Ha))),s[h]={primitive:c,promise:f},a.push(f)}}return Promise.all(a)}loadMesh(e){let t=this,i=this.json,s=this.extensions,r=i.meshes[e],a=r.primitives,o=[];for(let l=0,c=a.length;l<c;l++){let h=a[l].material===void 0?JS(this.cache):this.getDependency("material",a[l].material);o.push(h)}return o.push(t.loadGeometries(a)),Promise.all(o).then(async function(l){let c=l.slice(0,l.length-1),h=l[l.length-1],u=[];for(let d=0,m=h.length;d<m;d++){let _=h[d],p=a[d],g,y=c[d];if(p.mode===Fi.TRIANGLES||p.mode===Fi.TRIANGLE_STRIP||p.mode===Fi.TRIANGLE_FAN||p.mode===void 0){let S=r.isSkinnedMesh===!0,M=_.hasAttribute("skinIndex")&&_.hasAttribute("skinWeight");S&&M===!1&&console.warn("THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled."),g=S&&M?new Dr(_,y):new Ne(_,y),g.isSkinnedMesh===!0&&g.normalizeSkinWeights()}else if(p.mode===Fi.LINES)g=new Po(_,y);else if(p.mode===Fi.LINE_STRIP)g=new Fr(_,y);else if(p.mode===Fi.LINE_LOOP)g=new Lo(_,y);else if(p.mode===Fi.POINTS)g=new No(_,y);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+p.mode);Object.keys(g.geometry.morphAttributes).length>0&&QS(g,r),g.name=t.createUniqueName(r.name||"mesh_"+e),xs(g,r),p.extensions&&Kr(s,g,p),t.assignFinalMaterial(g),u.push(g)}for(let d=0,m=u.length;d<m;d++)t.associations.set(u[d],{meshes:e,primitives:d});if(u.length===1)return r.extensions&&Kr(s,u[0],r),u[0];let f=new Ft;r.extensions&&Kr(s,f,r),t.associations.set(f,{meshes:e});for(let d=0,m=u.length;d<m;d++)f.add(u[d]);return f})}loadCamera(e){let t,i=this.json.cameras[e],s=i[i.type];if(!s){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return i.type==="perspective"?t=new yn(yh.radToDeg(s.yfov),s.aspectRatio||1,s.znear||1,s.zfar||2e6):i.type==="orthographic"&&(t=new Br(-s.xmag,s.xmag,s.ymag,-s.ymag,s.znear,s.zfar)),i.name&&(t.name=this.createUniqueName(i.name)),xs(t,i),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],i=[];for(let s=0,r=t.joints.length;s<r;s++)i.push(this._loadNodeShallow(t.joints[s]));return t.inverseBindMatrices!==void 0?i.push(this.getDependency("accessor",t.inverseBindMatrices)):i.push(null),Promise.all(i).then(function(s){let r=s.pop(),a=s,o=[],l=[];for(let c=0,h=a.length;c<h;c++){let u=a[c];if(u){o.push(u);let f=new Ye;r!==null&&f.fromArray(r.array,c*16),l.push(f)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[c])}return new Ur(o,l)})}loadAnimation(e){let t=this.json,i=this,s=t.animations[e],r=s.name?s.name:"animation_"+e,a=[],o=[],l=[],c=[],h=[];for(let u=0,f=s.channels.length;u<f;u++){let d=s.channels[u],m=s.samplers[d.sampler],_=d.target,p=_.node,g=s.parameters!==void 0?s.parameters[m.input]:m.input,y=s.parameters!==void 0?s.parameters[m.output]:m.output;_.node!==void 0&&(a.push(this.getDependency("node",p)),o.push(this.getDependency("accessor",g)),l.push(this.getDependency("accessor",y)),c.push(m),h.push(_))}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(l),Promise.all(c),Promise.all(h)]).then(function(u){let f=u[0],d=u[1],m=u[2],_=u[3],p=u[4],g=[];for(let S=0,M=f.length;S<M;S++){let A=f[S],w=d[S],x=m[S],T=_[S],I=p[S];if(A===void 0)continue;A.updateMatrix&&A.updateMatrix();let C=i._createAnimationTracks(A,w,x,T,I);if(C)for(let D=0;D<C.length;D++)g.push(C[D])}let y=new Go(r,void 0,g);return xs(y,s),y})}createNodeMesh(e){let t=this.json,i=this,s=t.nodes[e];return s.mesh===void 0?null:i.getDependency("mesh",s.mesh).then(function(r){let a=i._getNodeRef(i.meshCache,s.mesh,r);return s.weights!==void 0&&a.traverse(function(o){if(o.isMesh)for(let l=0,c=s.weights.length;l<c;l++)o.morphTargetInfluences[l]=s.weights[l]}),a})}loadNode(e){let t=this.json,i=this,s=t.nodes[e],r=i._loadNodeShallow(e),a=[],o=s.children||[];for(let c=0,h=o.length;c<h;c++)a.push(i.getDependency("node",o[c]));let l=s.skin===void 0?Promise.resolve(null):i.getDependency("skin",s.skin);return Promise.all([r,Promise.all(a),l]).then(function(c){let h=c[0],u=c[1],f=c[2];f!==null&&h.traverse(function(d){d.isSkinnedMesh&&d.bind(f,nb)});for(let d=0,m=u.length;d<m;d++)h.add(u[d]);if(h.userData.pivot!==void 0&&u.length>0){let d=h.userData.pivot,m=u[0];h.pivot=new F().fromArray(d),h.position.x-=d[0],h.position.y-=d[1],h.position.z-=d[2],m.position.set(0,0,0),delete h.userData.pivot}return h})}_loadNodeShallow(e){let t=this.json,i=this.extensions,s=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let r=t.nodes[e],a=r.name?s.createUniqueName(r.name):"",o=[],l=s._invokeOne(function(c){return c.createNodeMesh&&c.createNodeMesh(e)});return l&&o.push(l),r.camera!==void 0&&o.push(s.getDependency("camera",r.camera).then(function(c){return s._getNodeRef(s.cameraCache,r.camera,c)})),s._invokeAll(function(c){return c.createNodeAttachment&&c.createNodeAttachment(e)}).forEach(function(c){o.push(c)}),this.nodeCache[e]=Promise.all(o).then(function(c){let h;if(r.isBone===!0?h=new tr:c.length>1?h=new Ft:c.length===1?h=c[0]:h=new St,h!==c[0])for(let u=0,f=c.length;u<f;u++)h.add(c[u]);if(r.name&&(h.userData.name=r.name,h.name=a),xs(h,r),r.extensions&&Kr(i,h,r),r.matrix!==void 0){let u=new Ye;u.fromArray(r.matrix),h.applyMatrix4(u)}else r.translation!==void 0&&h.position.fromArray(r.translation),r.rotation!==void 0&&h.quaternion.fromArray(r.rotation),r.scale!==void 0&&h.scale.fromArray(r.scale);if(!s.associations.has(h))s.associations.set(h,{});else if(r.mesh!==void 0&&s.meshCache.refs[r.mesh]>1){let u=s.associations.get(h);s.associations.set(h,{...u})}return s.associations.get(h).nodes=e,h}),this.nodeCache[e]}loadScene(e){let t=this.extensions,i=this.json.scenes[e],s=this,r=new Ft;i.name&&(r.name=s.createUniqueName(i.name)),xs(r,i),i.extensions&&Kr(t,r,i);let a=i.nodes||[],o=[];for(let l=0,c=a.length;l<c;l++)o.push(s.getDependency("node",a[l]));return Promise.all(o).then(function(l){for(let h=0,u=l.length;h<u;h++){let f=l[h];f.parent!==null?r.add(D0(f)):r.add(f)}let c=h=>{let u=new Map;for(let[f,d]of s.associations)(f instanceof ai||f instanceof vn)&&u.set(f,d);return h.traverse(f=>{let d=s.associations.get(f);d!=null&&u.set(f,d)}),u};return s.associations=c(r),r})}_createAnimationTracks(e,t,i,s,r){let a=[],o=e.name?e.name:e.uuid,l=[];function c(d){d.morphTargetInfluences&&l.push(d.name?d.name:d.uuid)}rr[r.path]===rr.weights?(c(e),e.isGroup&&e.children.forEach(c)):l.push(o);let h;switch(rr[r.path]){case rr.weights:h=Ls;break;case rr.rotation:h=Ns;break;case rr.translation:case rr.scale:h=ir;break;default:i.itemSize===1?h=Ls:h=ir;break}let u=s.interpolation!==void 0?ZS[s.interpolation]:Ir,f=this._getArrayFromAccessor(i);for(let d=0,m=l.length;d<m;d++){let _=new h(l[d]+"."+rr[r.path],t.array,f,u);s.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(_),a.push(_)}return a}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let i=pd(t.constructor),s=new Float32Array(t.length);for(let r=0,a=t.length;r<a;r++)s[r]=t[r]*i;t=s}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(i){let s=this instanceof Ns?fd:Ch;return new s(this.times,this.values,this.getValueSize()/3,i)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function ib(n,e,t){let i=e.attributes,s=new yi;if(i.POSITION!==void 0){let o=t.json.accessors[i.POSITION],l=o.min,c=o.max;if(l!==void 0&&c!==void 0){if(s.set(new F(l[0],l[1],l[2]),new F(c[0],c[1],c[2])),o.normalized){let h=pd(Wa[o.componentType]);s.min.multiplyScalar(h),s.max.multiplyScalar(h)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let r=e.targets;if(r!==void 0){let o=new F,l=new F;for(let c=0,h=r.length;c<h;c++){let u=r[c];if(u.POSITION!==void 0){let f=t.json.accessors[u.POSITION],d=f.min,m=f.max;if(d!==void 0&&m!==void 0){if(l.setX(Math.max(Math.abs(d[0]),Math.abs(m[0]))),l.setY(Math.max(Math.abs(d[1]),Math.abs(m[1]))),l.setZ(Math.max(Math.abs(d[2]),Math.abs(m[2]))),f.normalized){let _=pd(Wa[f.componentType]);l.multiplyScalar(_)}o.max(l)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}s.expandByVector(o)}n.boundingBox=s;let a=new ri;s.getCenter(a.center),a.radius=s.min.distanceTo(s.max)/2,n.boundingSphere=a}function B0(n,e,t){let i=e.attributes,s=[];function r(a,o){return t.getDependency("accessor",a).then(function(l){n.setAttribute(o,l)})}for(let a in i){let o=dd[a]||a.toLowerCase();o in n.attributes||s.push(r(i[a],o))}if(e.indices!==void 0&&!n.index){let a=t.getDependency("accessor",e.indices).then(function(o){n.setIndex(o)});s.push(a)}return rt.workingColorSpace!==ei&&"COLOR_0"in i&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${rt.workingColorSpace}" not supported.`),xs(n,e),ib(n,e,t),Promise.all(s).then(function(){return e.targets!==void 0?jS(n,e.targets,t):n})}var ue=n=>document.getElementById(n),Ei=matchMedia("(pointer:coarse)").matches||"ontouchstart"in window,ht=F;window.addEventListener("error",n=>{let e=document.createElement("div");e.id="err",e.textContent="\u30A8\u30E9\u30FC: "+(n.message||n)+`
`+(n.filename||"")+":"+(n.lineno||""),document.body.appendChild(e)});function H0(n,e){let t=new Audio;return t.src=n,t.loop=!0,t.preload="auto",t.volume=e,t.setAttribute("playsinline",""),t.setAttribute("webkit-playsinline",""),t.addEventListener("ended",()=>{t.currentTime=0,_r()}),t}var Gd={title:H0("assets/title.mp3",.9),game:H0("assets/bgm.mp3",.6)},gd="title",gr=Gd.title,$a=!0,nt=null;function sb(){try{if(!nt){let n=window.AudioContext||window.webkitAudioContext;n&&(nt=new n)}nt&&nt.state==="suspended"&&nt.resume().catch(()=>{})}catch{}}function rb(n){n!==gd&&(Gd[gd].pause(),gd=n,gr=Gd[n],gr.currentTime=0),_r()}function _r(){try{navigator.audioSession&&(navigator.audioSession.type="playback")}catch{}if(sb(),!!$a&&gr.paused){let n=gr.play();n&&n.catch&&n.catch(()=>{})}}["pointerdown","touchend","mousedown","click","keydown"].forEach(n=>window.addEventListener(n,_r,{capture:!0,passive:!0}));document.addEventListener("visibilitychange",()=>{document.hidden?gr.pause():lp&&_r()});try{let n=gr.play();n&&n.catch&&n.catch(()=>{})}catch{}function Ti(){if(!nt)return;let n=nt.currentTime;[988,1319,1976].forEach((e,t)=>{let i=nt.createOscillator(),s=nt.createGain();i.type="triangle",i.frequency.value=e;let r=n+t*.07;s.gain.setValueAtTime(1e-4,r),s.gain.exponentialRampToValueAtTime(.22,r+.01),s.gain.exponentialRampToValueAtTime(1e-4,r+.4),i.connect(s),s.connect(nt.destination),i.start(r),i.stop(r+.45)})}function Vn(){if(!nt)return;let n=nt.currentTime,e=nt.createOscillator(),t=nt.createGain();e.type="sine",e.frequency.setValueAtTime(200,n),e.frequency.exponentialRampToValueAtTime(1400,n+.35),t.gain.setValueAtTime(1e-4,n),t.gain.exponentialRampToValueAtTime(.2,n+.05),t.gain.exponentialRampToValueAtTime(1e-4,n+.5),e.connect(t),t.connect(nt.destination),e.start(n),e.stop(n+.55)}var Hi=new bh({antialias:!Ei,powerPreference:"high-performance"});Hi.setPixelRatio(Math.min(window.devicePixelRatio||1,Ei?1.5:2));Hi.setSize(window.innerWidth,window.innerHeight);Hi.shadowMap.enabled=!0;Hi.shadowMap.type=Hr;Hi.toneMapping=Zo;Hi.toneMappingExposure=1.25;ue("app").appendChild(Hi.domElement);var Qe=new Co,fg=new De(15769726);Qe.fog=new Ro(fg.getHex(),85e-5);var $t=new yn(60,window.innerWidth/window.innerHeight,.1,4e3);{let n=new li(3e3,32,16),e=new Ni({side:Ln,depthWrite:!1,fog:!1,uniforms:{top:{value:new De(1778e3)},mid:{value:new De(8018586)},bot:{value:fg},sun:{value:new ht(-.7,.12,-.7).normalize()}},vertexShader:"varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",fragmentShader:`uniform vec3 top; uniform vec3 mid; uniform vec3 bot; uniform vec3 sun; varying vec3 vP;
      void main(){ float h = vP.y; vec3 c = mix(bot, mid, smoothstep(0.0, 0.18, h)); c = mix(c, top, smoothstep(0.15, 0.6, h));
      if(h<0.0) c = mix(bot, vec3(0.35,0.25,0.3), smoothstep(0.0,-0.2,h));
      float s = max(dot(vP, sun), 0.0); c += vec3(1.0,0.6,0.35)*pow(s, 60.0)*1.2 + vec3(1.0,0.5,0.3)*pow(s,6.0)*0.25;
      gl_FragColor = vec4(c,1.0); }`}),t=new Ne(n,e);t.renderOrder=-1,t.frustumCulled=!1,Qe.add(t),Qe.userData.sky=t}Qe.add(new Wo(11122926,5915968,1.7));var Bi=new kr(16759178,2.6),ab=new ht(-.7,.42,-.58).normalize();Bi.castShadow=!0;Bi.shadow.mapSize.set(Ei?1024:2048,Ei?1024:2048);var co=Bi.shadow.camera;co.left=-70;co.right=70;co.top=70;co.bottom=-70;co.near=1;co.far=1200;Bi.shadow.bias=-6e-4;Bi.shadow.normalBias=.04;Qe.add(Bi,Bi.target);var Xa=20261207;function Vt(){Xa|=0,Xa=Xa+1831565813|0;let n=Math.imul(Xa^Xa>>>15,1|Xa);return n=n+Math.imul(n^n>>>7,61|n)^n,((n^n>>>14)>>>0)/4294967296}var Oi=n=>n[Math.floor(Vt()*n.length)],En=(n,e)=>n+(e-n)*Vt(),Ut=21,It=70,An=18,Un=It+An,ki=Ut*Un+An,de=ki/2,qh=(Ut-1)/2,Zn=.25,na=n=>-de+An+n*Un,Hs=n=>-de+An/2+n*Un,pi=[],ob={plaza:"\u30BB\u30F3\u30C8\u30E9\u30EB\u30D7\u30E9\u30B6",down:"\u30C0\u30A6\u30F3\u30BF\u30A6\u30F3",mid:"\u30DF\u30C3\u30C9\u30BF\u30A6\u30F3",res:"\u4F4F\u5B85\u8857",harbor:"\u30CF\u30FC\u30D0\u30FC\u5730\u533A",park:"\u516C\u5712"};for(let n=0;n<Ut;n++){pi.push([]);for(let e=0;e<Ut;e++){let t=Math.hypot(n-qh,e-qh),i=t<.5?"plaza":t<=3.2?"down":t<=6.5?"mid":t<=9.3?"res":"harbor";i!=="plaza"&&i!=="harbor"&&Vt()<(i==="down"?.05:.1)&&(i="park"),pi[n].push({i:n,j:e,kind:i,r:t,rects:[]})}}function lb(n,e){let t=n+de-An,i=e+de-An,s=Math.floor(t/Un),r=Math.floor(i/Un);if(s<0||r<0||s>=Ut||r>=Ut)return null;let a=t-s*Un,o=i-r*Un;return{b:pi[s][r],inside:a<It&&o<It,fx:a,fz:o}}function dg(n,e){let t=n+de-An/2,i=e+de-An/2,s=Math.min(Ut-1,Math.max(0,Math.floor(t/Un))),r=Math.min(Ut-1,Math.max(0,Math.floor(i/Un)));return ob[pi[s][r].kind]}function cb(n){let t=document.createElement("canvas"),i=document.createElement("canvas");t.width=t.height=i.width=i.height=512;let s=t.getContext("2d"),r=i.getContext("2d"),a={glass:"#3d4f66",office:"#c9c3b8",brick:"#9a5a45",ware:"#8c8f93"}[n];if(s.fillStyle=a,s.fillRect(0,0,512,512),r.fillStyle="#000",r.fillRect(0,0,512,512),n==="brick")for(let c=0;c<512;c+=8)for(let h=c/8%2?0:8;h<512;h+=16)s.fillStyle=`rgba(${60+Vt()*40},${20+Vt()*20},10,.18)`,s.fillRect(h,c,15,7);let o=64;for(let c=0;c<8;c++)for(let h=0;h<8;h++){let u=h*o,f=c*o,d,m,_,p;if(n==="glass"?(d=u+3,m=f+4,_=o-6,p=o-8):n==="ware"?(d=u+18,m=f+22,_=o-36,p=14):(d=u+14,m=f+14,_=o-28,p=o-26),Vt()<(n==="ware"?.15:.32)){let y=Oi(["#ffd9a0","#ffe8c2","#fff4dc","#ffc978","#cfe6ff"]);s.fillStyle=y,s.fillRect(d,m,_,p),r.fillStyle=y,r.fillRect(d,m,_,p),r.globalAlpha=.5,r.fillStyle="#000",r.fillRect(d,m+p*(.3+Vt()*.5),_,p),r.globalAlpha=1}else{let y=s.createLinearGradient(d,m,d+_,m+p);n==="glass"?(y.addColorStop(0,"#1d3550"),y.addColorStop(.5,"#4a7195"),y.addColorStop(1,"#22344a")):(y.addColorStop(0,"#1e2430"),y.addColorStop(1,"#3a4356")),s.fillStyle=y,s.fillRect(d,m,_,p)}}s.fillStyle=a,s.fillRect(0,0,3,3);let l=c=>{let h=new Zi(c);return h.wrapS=h.wrapT=Ki,h.colorSpace=Gt,h.anisotropy=4,h};return{map:l(t),emi:l(i)}}var rp=["glass","office","brick","ware"],Ml={};for(let n of rp){let e=cb(n);Ml[n]=new dt({map:e.map,emissiveMap:e.emi,emissive:16777215,emissiveIntensity:1.15,vertexColors:!0,roughness:n==="glass"?.35:.85,metalness:n==="glass"?.35:0})}var io=class{constructor(){this.p=[],this.n=[],this.u=[],this.c=[],this.i=[]}quad(e,t,i,s,r,a,o){let l=this.p.length/3;for(let c of[e,t,i,s])this.p.push(c[0],c[1],c[2]),this.n.push(r[0],r[1],r[2]),this.c.push(o.r,o.g,o.b);this.u.push(...a),this.i.push(l,l+1,l+2,l,l+2,l+3)}box(e,t,i,s,r,a,o,l,c=28){let h=s-e,u=a-i,f=Math.max(1,Math.round(h/(c/8)))/8,d=Math.max(1,Math.round(u/(c/8)))/8,m=t/c,_=r/c;this.quad([e,t,a],[s,t,a],[s,r,a],[e,r,a],[0,0,1],[0,m,f,m,f,_,0,_],o),this.quad([s,t,i],[e,t,i],[e,r,i],[s,r,i],[0,0,-1],[0,m,f,m,f,_,0,_],o),this.quad([s,t,a],[s,t,i],[s,r,i],[s,r,a],[1,0,0],[0,m,d,m,d,_,0,_],o),this.quad([e,t,i],[e,t,a],[e,r,a],[e,r,i],[-1,0,0],[0,m,d,m,d,_,0,_],o);let p=.001;this.quad([e,r,a],[s,r,a],[s,r,i],[e,r,i],[0,1,0],[p,p,p,p,p,p,p,p],l||o)}geometry(){let e=new tn;return e.setAttribute("position",new at(this.p,3)),e.setAttribute("normal",new at(this.n,3)),e.setAttribute("uv",new at(this.u,2)),e.setAttribute("color",new at(this.c,3)),e.setIndex(this.i),e.computeBoundingSphere(),e}},zi=n=>new De(n),Vd=4,Wd=Math.ceil(Ut/Vd),ap=[];for(let n=0;n<Wd*Wd;n++){let e={};for(let t of rp)e[t]=new io;ap.push(e)}var Oh=new io,ja=[],zh=[],G0=zi(9276038),V0=zi(5212732),W0=zi(14206888);function hb(n){let e={glass:[16777215,14214911,13168872,15261951],office:[16777215,15787736,14673646,15326411,13620937],brick:[16777215,14268584,15782064,13213840,15261912],ware:[16777215,13687008,14733504,12109e3]}[n];return zi(Oi(e))}function ub(n,e,t,i,s,r,a){let l=ap[Math.floor(n.i/Vd)*Wd+Math.floor(n.j/Vd)][a],c=l.p.length/3,h=hb(a),u=h.clone().multiplyScalar(.55),f=Zn;if(r>45&&i-e>14&&s-t>14&&Vt()<.8){let _=r*En(.55,.75);l.box(e,f,t,i,f+_,s,h,u);let p=(i-e)*En(.12,.22),g=(s-t)*En(.12,.22);if(l.box(e+p,f+_,t+g,i-p,f+r,s-g,h,u),r>130){let y=(e+i)/2,S=(t+s)/2;l.box(y-1.2,f+r,S-1.2,y+1.2,f+r+r*.12,S+1.2,u,u)}}else l.box(e,f,t,i,f+r,s,h,u);let d=Math.floor(Vt()*3);for(let _=0;_<d;_++){let p=En(2,5),g=En(2,5),y=En(e+2,Math.max(e+2,i-2-p)),S=En(t+2,Math.max(t+2,s-2-g));r<45&&l.box(y,f+r,S,y+p,f+r+En(1.5,3),S+g,u,u)}let m=10+Math.cbrt((i-e)*(s-t)*r)*2.2;n.rects.push({x0:e,x1:i,z0:t,z1:s,h:f+r,base:f,acc:l,v0:c,v1:l.p.length/3,hp:m,max:m,b:n})}for(let n=0;n<Ut;n++)for(let e=0;e<Ut;e++){let t=pi[n][e],i=na(n),s=na(e);Oh.box(i,0,s,i+It,Zn,s+It,G0,G0,1e3);for(let[m,_]of[[1.2,1.2],[It-1.2,1.2],[1.2,It-1.2],[It-1.2,It-1.2],[It/2,1.2],[It/2,It-1.2],[1.2,It/2],[It-1.2,It/2]])zh.push([i+m,s+_]);if(t.kind==="park"){Oh.box(i+4,Zn,s+4,i+It-4,Zn+.06,s+It-4,V0,V0,1e3);for(let m=0;m<26;m++)ja.push([i+En(7,It-7),s+En(7,It-7),En(.8,1.5)]);continue}if(t.kind==="plaza"){Oh.box(i+4,Zn,s+4,i+It-4,Zn+.03,s+It-4,W0,W0,1e3);continue}if(t.kind==="res"||t.kind==="mid")for(let m=10;m<It-8;m+=14)Vt()<.6&&ja.push([i+m,s+2.6,.7]),Vt()<.6&&ja.push([i+m,s+It-2.6,.7]);let r=5,a=i+r,o=s+r,l=It-2*r,c=3,h,u;t.kind==="down"?(h=Oi([1,2,2]),u=Oi([1,2])):t.kind==="mid"?(h=Oi([2,2,3]),u=Oi([1,2,3])):t.kind==="res"?(h=Oi([3,3,4]),u=Oi([2,3])):(h=Oi([1,2]),u=Oi([1,2]));let f=(l-c*(h-1))/h,d=(l-c*(u-1))/u;for(let m=0;m<h;m++)for(let _=0;_<u;_++){let p=a+m*(f+c),g=o+_*(d+c),y=p+f,S=g+d,M=t.kind==="down"?En(0,1.5):En(.5,3);p+=M,g+=M,y-=M,S-=M;let A,w;if(t.kind==="down")A=(55+Math.pow(Vt(),1.6)*170)*(1.25-t.r/3.2*.45),w=Vt()<.62?"glass":"office";else if(t.kind==="mid")A=16+Math.pow(Vt(),1.3)*60,w=Oi(["office","office","glass","brick"]);else if(t.kind==="res"){if(A=7+Vt()*14,w=Vt()<.7?"brick":"office",Vt()<.12)continue}else A=8+Vt()*9,w="ware";ub(t,p,g,y,S,A,w)}}var or=new Ft;{let n=pi[qh][qh],e=new dt({color:16051944,roughness:.5,metalness:.05,emissive:3811888}),t=new ft({color:16760944}),i=[[11,9,60],[9,7,60],[7,5,70],[5,3.2,60],[3.2,.4,90]],s=Zn;for(let[l,c,h]of i){let u=new Ne(new oi(c,l,h,8),e);u.position.y=s+h/2,u.castShadow=!0,u.receiveShadow=!0,or.add(u);let f=new Ne(new oi(c+.6,c+.6,1.2,8),t);f.position.y=s+h,or.add(f),s+=h}let r=new Ne(new li(1.4,12,8),new ft({color:16724804}));r.position.y=s+1,or.add(r),or.userData.beacon=r;let a=new Ne(new ko(15,.6,8,40),new dt({color:12563616,roughness:.8}));a.rotation.x=Math.PI/2,a.position.y=Zn+.5,Qe.add(a);let o=new Ne(new Oo(15,40),new dt({color:5214136,roughness:.1,metalness:.3}));o.rotation.x=-Math.PI/2,o.position.y=Zn+.35,Qe.add(o),Qe.add(or),n.rects.push({x0:-11.5,x1:11.5,z0:-11.5,z1:11.5,h:400,base:Zn,tower:!0,hp:1800,max:1800,b:n})}var op=[];for(let n of ap)for(let e of rp){let t=n[e];if(!t.p.length)continue;let i=new Ne(t.geometry(),Ml[e]);i.castShadow=!0,i.receiveShadow=!0,Qe.add(i),t.mesh=i,t.orig=i.geometry.attributes.position.array.slice(),t.ocol=i.geometry.attributes.color.array.slice(),op.push(i)}{let n=new Ne(Oh.geometry(),new dt({vertexColors:!0,roughness:.95}));n.receiveShadow=!0,Qe.add(n);let e=new Ne(new vt(ki,4,ki),new dt({color:5066584,roughness:.9}));e.position.y=-2,e.receiveShadow=!0,Qe.add(e);let t=new Ne(new ls(9e3,9e3),new dt({color:2969464,roughness:.15,metalness:.5}));t.rotation.x=-Math.PI/2,t.position.y=-1.6,Qe.add(t);let i=document.createElement("canvas");i.width=64,i.height=4;let s=i.getContext("2d");s.fillStyle="#fff",s.fillRect(0,0,36,4);let r=new Zi(i);r.wrapS=Ki;let a=new io,o=.18,l=ki/7,c=.03,h=zi(16777215);for(let _=0;_<=Ut;_++){let p=Hs(_);a.quad([-de,c,p+o],[de,c,p+o],[de,c,p-o],[-de,c,p-o],[0,1,0],[0,0,l,0,l,1,0,1],h),a.quad([p-o,c+.002,de],[p+o,c+.002,de],[p+o,c+.002,-de],[p-o,c+.002,-de],[0,1,0],[0,0,0,1,l,1,l,0],h)}let u=new Ne(a.geometry(),new ft({map:r,color:15327944,transparent:!0,alphaTest:.5,depthWrite:!1}));Qe.add(u);let f=new io,d=zi(14605008);for(let _=0;_<=Ut;_++)for(let p=0;p<Ut;p++){let g=Hs(_),y=na(p);for(let S of[y+1.6,y+It-1.6])if(!(S<-de+2||S>de-2))for(let M=-An/2+1.5;M<An/2-1;M+=1.6)f.quad([g+M,.025,S+1.2],[g+M+.8,.025,S+1.2],[g+M+.8,.025,S-1.2],[g+M,.025,S-1.2],[0,1,0],[0,0,0,0,0,0,0,0],d),f.quad([S-1.2,.025,g+M+.8],[S+1.2,.025,g+M+.8],[S+1.2,.025,g+M],[S-1.2,.025,g+M],[0,1,0],[0,0,0,0,0,0,0,0],d)}let m=new Ne(f.geometry(),new dt({vertexColors:!0,roughness:.9,polygonOffset:!0,polygonOffsetFactor:-2}));m.receiveShadow=!0,Qe.add(m)}{let n=new oi(.14,.24,2.6,6);n.translate(0,1.3,0);let e=new Or(1.9,0);e.translate(0,3.8,0);let t=new fn(n,new dt({color:5914155,roughness:1}),ja.length),i=new fn(e,new dt({color:16777215,roughness:.9,flatShading:!0}),ja.length),s=new St,r=new De;ja.forEach(([a,o,l],c)=>{s.position.set(a,Zn,o),s.rotation.y=Vt()*6,s.scale.setScalar(l),s.updateMatrix(),t.setMatrixAt(c,s.matrix),i.setMatrixAt(c,s.matrix),r.setHSL(En(.22,.33),En(.35,.55),En(.25,.38)),i.setColorAt(c,r)}),i.castShadow=!0,t.castShadow=!0,Qe.add(t,i)}{let n=new oi(.07,.1,6,5);n.translate(0,3,0);let e=new vt(.5,.25,.5);e.translate(0,6.1,0);let t=new fn(n,new dt({color:2763827,roughness:.6,metalness:.5}),zh.length),i=new fn(e,new ft({color:16769704}),zh.length),s=new St;zh.forEach(([r,a],o)=>{s.position.set(r,Zn,a),s.updateMatrix(),t.setMatrixAt(o,s.matrix),i.setMatrixAt(o,s.matrix)}),Qe.add(t,i)}var xr=[],ml,vl=0;{for(let e=0;e<40;e++){let t,i;if(Vt()<.75){let s=Math.floor(Vt()*(Ut+1)),r=En(-de+20,de-20);Vt()<.5?(t=r,i=Hs(s)):(t=Hs(s),i=r)}else{let s=pi[Math.floor(Vt()*Ut)][Math.floor(Vt()*Ut)];t=na(s.i)+2.5,i=na(s.j)+En(5,It-5)}xr.push({p:new ht(t,1.5,i),got:!1})}let n=new Bo(.75,0);n.scale(1,1.3,.45),ml=new fn(n,new dt({color:16765002,emissive:16753920,emissiveIntensity:1.2,metalness:.5,roughness:.3}),xr.length),ml.frustumCulled=!1,Qe.add(ml)}function fb(n){for(let e=0;e<xr.length;e++){let t=xr[e];if(qt.position.copy(t.p),qt.position.y+=Math.sin(n*2+e)*.25,qt.rotation.set(0,n*2+e,0),qt.scale.setScalar(t.got?0:1),qt.updateMatrix(),ml.setMatrixAt(e,qt.matrix),!t.got&&ct==="play"){let i=E.pos.x-t.p.x,s=E.pos.z-t.p.z,r=E.pos.y+1-t.p.y;i*i+s*s<2.6&&Math.abs(r)<1.8&&(t.got=!0,vl++,Ti(),pg(),pt(`\u2605 \u30B9\u30BF\u30FC\u30B2\u30C3\u30C8\uFF01 ${vl}\u500B\u3081`),Wt(200),Yg())}}qt.scale.setScalar(1),ml.instanceMatrix.needsUpdate=!0}function pg(){ue("stars").textContent=`\u2605 ${vl}`}var X0=0;function pt(n){let e=ue("toast");e.textContent=n,e.classList.add("on"),clearTimeout(X0),X0=setTimeout(()=>e.classList.remove("on"),1800)}function yr(n,e,t){let i=n+de-An,s=e+de-An,r=Math.floor(i/Un),a=Math.floor(s/Un);for(let o=r-1;o<=r+1;o++)for(let l=a-1;l<=a+1;l++){if(o<0||l<0||o>=Ut||l>=Ut)continue;let c=pi[o][l].rects;for(let h=0;h<c.length;h++)t(c[h])}}function Vs(n,e){yr(n.x,n.z,t=>{if(n.y>t.h)return;let i=Math.max(t.x0,Math.min(n.x,t.x1)),s=Math.max(t.z0,Math.min(n.z,t.z1)),r=n.x-i,a=n.z-s,o=r*r+a*a;if(!(o>e*e))if(o>1e-8){let l=Math.sqrt(o);n.x=i+r/l*e,n.z=s+a/l*e}else{let l=[n.x-t.x0,t.x1-n.x,n.z-t.z0,t.z1-n.z],c=Math.min(...l);c===l[0]?n.x=t.x0-e:c===l[1]?n.x=t.x1+e:c===l[2]?n.z=t.z0-e:n.z=t.z1+e}})}function ts(n,e,t,i){let s=!1,r=n+de-An,a=t+de-An,o=Math.floor(r/Un),l=Math.floor(a/Un);if(o<0||l<0||o>=Ut||l>=Ut)return!1;let c=pi[o][l].rects;for(let h=0;h<c.length&&!s;h++){let u=c[h];e<u.h+i&&n>u.x0-i&&n<u.x1+i&&t>u.z0-i&&t<u.z1+i&&(s=!0)}return s}function Gi(n,e){let t=lb(n,e);return!t||!t.inside?0:t.b.kind==="park"&&t.fx>4&&t.fx<It-4&&t.fz>4&&t.fz<It-4?Zn+.06:Zn}function ho(n,e){n=Math.max(-de+3,Math.min(de-3,n)),e=Math.max(-de+3,Math.min(de-3,e));let t=Math.round((n+de-An/2)/Un),i=Math.round((e+de-An/2)/Un),s=Hs(t),r=Hs(i);return Math.abs(n-s)<Math.abs(e-r)?n=s:e=r,[n,e]}var E={seated:!1,seatMesh:null,pos:new ht(0,Zn,26),vel:new ht,vy:0,onGround:!0,facing:0,phase:0,amp:0,rig:null,group:new Ft};Qe.add(E.group);var qa=(n,e,t)=>{let i=Math.max(0,Math.min(1,(t-n)/(e-n)));return i*i*(3-2*i)};function db(n){let e=n.geometry,t={},i=[],s=(f,d,m,_,p)=>{let g=new tr;return g.name=f,g.userData.wp=new ht(d,m,_),p?(g.position.set(d-p.userData.wp.x,m-p.userData.wp.y,_-p.userData.wp.z),p.add(g)):g.position.set(d,m,_),g.userData.rest=g.position.clone(),t[f]=g,g.userData.idx=i.length,i.push(g),g};s("hips",0,-.06,-.01),s("spine",0,.18,-.02,t.hips),s("chest",0,.44,-.03,t.spine),s("head",0,.68,-.03,t.chest);for(let f of[1,-1]){let d=f>0?"L":"R";s("ua"+d,.19*f,.55,-.03,t.chest),s("fa"+d,.285*f,.25,-.02,t["ua"+d]),s("th"+d,.1*f,-.1,-.01,t.hips),s("sh"+d,.155*f,-.52,-.04,t["th"+d]),s("ft"+d,.18*f,-.86,-.04,t["sh"+d])}let r=e.attributes.position,a=r.count,o=new Uint16Array(a*4),l=new Float32Array(a*4),c=f=>t[f].userData.idx;for(let f=0;f<a;f++){let d=r.getX(f),m=r.getY(f),_=Math.abs(d),p=d>=0?"L":"R",g=new Map,y=(I,C)=>{C>1e-4&&g.set(c(I),(g.get(c(I))||0)+C)},S=I=>{if(m<-.02)y("hips",I);else if(m<.12){let C=(m+.02)/.14;y("hips",I*(1-C)),y("spine",I*C)}else if(m<.34)y("spine",I);else if(m<.5){let C=(m-.34)/.16;y("spine",I*(1-C)),y("chest",I*C)}else if(m<.63)y("chest",I);else if(m<.72){let C=(m-.63)/.09;y("chest",I*(1-C)),y("head",I*C)}else y("head",I)},M=0;if(m<-.22)M=0;else if(m<.42){let I=m>.3?.18:Math.min(.255,.18+(.3-m)*.25);M=_>I?1:0}else m<.66&&(M=qa(.15,.22,_)*(1-qa(.58,.66,m)));let A=M>.5?0:qa(-.06,-.2,m);if(M>0){let I=qa(.31,.2,m);y("ua"+p,M*(1-I)),y("fa"+p,M*I)}if(A>0){let I=qa(-.46,-.58,m),C=qa(-.82,-.9,m);y("th"+p,A*(1-I)),y("sh"+p,A*I*(1-C)),y("ft"+p,A*C)}let w=1-Math.min(1,M)-A;w>0&&S(w);let x=[...g.entries()].sort((I,C)=>C[1]-I[1]).slice(0,4),T=0;for(let I of x)T+=I[1];for(let I=0;I<4;I++)o[f*4+I]=x[I]?x[I][0]:0,l[f*4+I]=x[I]?x[I][1]/T:0}e.setAttribute("skinIndex",new Lr(o,4)),e.setAttribute("skinWeight",new at(l,4));let h=new Dr(e,n.material);h.add(t.hips),h.updateMatrixWorld(!0);let u=new Ur(i);return h.bind(u),h.castShadow=!0,h.receiveShadow=!0,h.frustumCulled=!1,{mesh:h,B:t}}function Xd(){let n=new La(.3,1.2,4,8);return{mesh:new Ne(n,new dt({color:14518357})),B:null}}function pb(n,e,t,i){let s=ct!=="play",r=s?-1.5:0,a=s?1.5:0;Sl.position.x=r,bl.position.x=a,Sl.visible=s||!E.seated,bl.visible=s||E.seated;let o=E.seatMesh;if(!o)return;let l=Math.min(1,e/7);E.lean=(E.lean||0)+(l-(E.lean||0))*Math.min(1,n*6),o.rotation.x=E.lean*.12,o.rotation.z=Math.sin(i*6.5)*.012*l,o.position.y=.95*.82+Math.sin(i*13)*.012*l+(s?Math.sin(i*1.5)*.008:0)}function mb(n,e,t,i){pb(n,e,t,i);let s=E.rig;if(!s||!s.B)return;let r=s.B,a=t?.6:Math.min(1.15,e/6.5);E.amp+=(a-E.amp)*Math.min(1,n*8);let o=E.amp;t||(E.phase+=n*Math.PI*2*(e>.2?.95+e*.075:0));let l=E.phase,c=Math.sin(l),h=Math.cos(l),u=Math.sin(i*1.8),f=.85*o;r.thL.rotation.x=-c*f,r.thR.rotation.x=c*f,r.shL.rotation.x=o*(.15+1.25*Math.max(0,h)),r.shR.rotation.x=o*(.15+1.25*Math.max(0,-h)),r.ftL.rotation.x=-.3*o*Math.max(0,-c),r.ftR.rotation.x=-.3*o*Math.max(0,c),r.uaL.rotation.x=c*.9*o,r.uaR.rotation.x=-c*.9*o,r.uaL.rotation.z=.07*o+u*.012,r.uaR.rotation.z=-.07*o-u*.012,r.faL.rotation.x=-(.15+1.2*o)+Math.min(0,c)*.3*o,r.faR.rotation.x=-(.15+1.2*o)+Math.min(0,-c)*.3*o,r.spine.rotation.x=.16*o+u*.01,r.chest.rotation.y=c*.22*o,r.hips.rotation.y=-c*.14*o,r.head.rotation.x=-.1*o,r.head.rotation.y=-c*.12*o,r.hips.position.y=r.hips.userData.rest.y+(t?0:Math.abs(h)*.07*o-.03*o)+u*.004*(1-o),t&&(r.thL.rotation.x=-.7,r.thR.rotation.x=.35,r.shL.rotation.x=1,r.shR.rotation.x=.4,r.uaL.rotation.x=-.6,r.uaR.rotation.x=.7)}var mg=!1,lp=!1,ct="gate";function cp(n){let e=Math.round(n*100);ue("loadBar").style.width=e+"%",ue("loadTxt").textContent=e>=100?"\u6E96\u5099OK\uFF01":`\u8AAD\u307F\u8FBC\u307F\u4E2D\u2026 ${e}%`}cp(.05);function gg(n,e,t){fetch(n).then(i=>{if(!i.ok)throw new Error(n+" "+i.status);return i.text()}).then(i=>{let s=atob(i.trim()),r=new Uint8Array(s.length);for(let a=0;a<s.length;a++)r[a]=s.charCodeAt(a);new Ah().parse(r.buffer,"",e,t)}).catch(t)}var gb=2,Yh=()=>{--gb===0?xb():cp(.6)},Sl=new Ft,bl=new Ft;E.group.add(Sl,bl);gg("assets/player.glb.txt",n=>{let e=null;n.scene.traverse(t=>{t.isMesh&&!e&&(e=t)});try{E.rig=db(e)}catch(t){console.error(t),E.rig=Xd()}E.rig.mesh.position.y=.952,Sl.add(E.rig.mesh),Yh()},n=>{console.error(n),E.rig=Xd(),E.rig.mesh.position.y=.9,Sl.add(E.rig.mesh),Yh()});gg("assets/seat.glb.txt",n=>{let e=null;n.scene.traverse(i=>{i.isMesh&&!e&&(e=i)}),e.material.side=Nn,e.castShadow=!0,e.receiveShadow=!0;let t=new Ft;t.add(e),t.scale.setScalar(.82),t.position.y=.95*.82,bl.add(t),E.seatMesh=t,Yh()},n=>{console.error(n);let e=Xd().mesh;e.position.y=.9,bl.add(e),E.seatMesh=e,Yh()});function xb(){mg=!0,cp(1);let n=ue("loginBtn");n.disabled=!1,n.textContent="\u30ED\u30B0\u30A4\u30F3"}ue("gate").addEventListener("click",()=>{_r(),lp=!0,ue("gate").classList.add("hide"),ue("login").classList.remove("hide"),ct="login";try{let n=localStorage.getItem("gc_name");n&&(ue("pname").value=n)}catch{}});var Ka=0,xg="A",_g=new ht,yg=new ht;ue("loginForm").addEventListener("submit",n=>{if(n.preventDefault(),!mg)return;_r();let e=(ue("pname").value||"").trim()||"\u30B5\u30D0\u30A4\u30D0\u30FC";try{localStorage.setItem("gc_name",e)}catch{}ue("hudName").textContent=e,ue("login").classList.add("hide"),ue("select").classList.remove("hide"),document.activeElement&&document.activeElement.blur&&document.activeElement.blur(),ct="select",Vn(),Mg("A")});function Mg(n){xg=n,document.querySelectorAll("#select .card").forEach(e=>e.classList.toggle("on",e.dataset.c===n))}document.querySelectorAll("#select .card").forEach(n=>n.addEventListener("click",()=>{Mg(n.dataset.c),Vn()}));ue("startBtn").addEventListener("click",()=>{rb("game"),ue("select").classList.add("hide"),ue("hud").classList.remove("hide"),Ei&&(ue("joy").classList.remove("hide"),ue("tbtns").classList.remove("hide"),ue("help").classList.add("hide")),E.seated=xg==="B",_g.copy($t.position),yg.copy(fl),ct="play",Ka=0,E.facing=Math.PI,lt=0,pn=.28,Mb(),fr(0),Vn(),pg(),pt(`\u3088\u3046\u3053\u305D\u3001${ue("hudName").textContent}\uFF01`)});var Xt={},lt=0,pn=.28,gl=7,Ya=7;window.addEventListener("keydown",n=>{if(!(n.target&&n.target.tagName==="INPUT")){if(Xt[n.code]=!0,ct==="play"&&n.code==="KeyE"&&!n.repeat&&Xs(),ct==="play"){let e=n.code.match(/^(?:Digit|Numpad)(\d)$/);e&&fr((+e[1]+9)%10),(n.code==="KeyF"||n.code==="KeyG")&&(!n.repeat||Dn[_t.i].auto)&&(_t.firing=!0),n.code==="KeyR"&&fr(_t.i+1),n.code==="KeyT"&&fr(_t.i-1)}ct==="play"&&(n.code==="KeyM"&&Cl(),n.code==="Space"&&(Gs=!0,n.preventDefault()))}});window.addEventListener("keyup",n=>{Xt[n.code]=!1,(n.code==="KeyF"||n.code==="KeyG")&&(_t.firing=!1)});window.addEventListener("blur",()=>{for(let n in Xt)Xt[n]=!1});var Gs=!1,Bh=!1,kn={id:null,x:0,y:0,cx:0,cy:0},fi={id:null,x:0,y:0},ia=Hi.domElement;ia.addEventListener("contextmenu",n=>n.preventDefault());ia.addEventListener("pointerdown",n=>{if(ct==="play"){if(n.pointerType==="mouse"&&n.button===0){_t.firing=!0;return}if(fi.id===null){fi.id=n.pointerId,fi.x=n.clientX,fi.y=n.clientY;try{ia.setPointerCapture(n.pointerId)}catch{}}}});ia.addEventListener("pointermove",n=>{if(n.pointerId!==fi.id)return;let e=Ei?.006:.005;me.lastLook=$h.elapsedTime,lt-=(n.clientX-fi.x)*e,pn=Math.max(-.25,Math.min(1.2,pn+(n.clientY-fi.y)*e)),fi.x=n.clientX,fi.y=n.clientY});var vg=n=>{n.pointerId===fi.id&&(fi.id=null)};window.addEventListener("pointerup",n=>{n.pointerType==="mouse"&&n.button===0&&(_t.firing=!1)});ia.addEventListener("pointerup",vg);ia.addEventListener("pointercancel",vg);ia.addEventListener("wheel",n=>{gl=Math.max(3,Math.min(25,gl*(n.deltaY>0?1.1:.9)))},{passive:!0});var ta=ue("joy"),Sg=ta.querySelector("i");ta.addEventListener("pointerdown",n=>{kn.id=n.pointerId;let e=ta.getBoundingClientRect();kn.cx=e.left+e.width/2,kn.cy=e.top+e.height/2,ta.setPointerCapture(n.pointerId),Eg(n)});ta.addEventListener("pointermove",n=>{n.pointerId===kn.id&&Eg(n)});var bg=n=>{n.pointerId===kn.id&&(kn.id=null,kn.x=kn.y=0,Sg.style.transform="")};ta.addEventListener("pointerup",bg);ta.addEventListener("pointercancel",bg);function Eg(n){let e=n.clientX-kn.cx,t=n.clientY-kn.cy,i=Math.hypot(e,t),s=55;i>s&&(e=e/i*s,t=t/i*s),kn.x=e/s,kn.y=t/s,Sg.style.transform=`translate(${e}px,${t}px)`}ue("tFire").addEventListener("pointerdown",n=>{n.stopPropagation(),_t.firing=!0});ue("tFire").addEventListener("pointerup",()=>{_t.firing=!1});ue("tFire").addEventListener("pointercancel",()=>{_t.firing=!1});ue("tJump").addEventListener("pointerdown",n=>{n.stopPropagation(),Gs=!0,Xt.Space=!0});ue("tJump").addEventListener("pointerup",()=>{Xt.Space=!1});ue("tJump").addEventListener("pointercancel",()=>{Xt.Space=!1});ue("tDash").addEventListener("pointerdown",n=>{n.stopPropagation(),Bh=!Bh,ue("tDash").classList.toggle("on",Bh)});ue("btnBgm").addEventListener("click",()=>{$a=!$a,ue("btnBgm").textContent=$a?"BGM ON":"BGM OFF",$a?_r():gr.pause()});ue("sound").addEventListener("click",()=>_r());setInterval(()=>{ue("sound").classList.toggle("hide",!(lp&&$a&&gr.paused))},700);var Kh=1024,Tn=Kh/ki,so=document.createElement("canvas");so.width=so.height=Kh;{let n=so.getContext("2d");n.fillStyle="#3b3d45",n.fillRect(0,0,Kh,Kh);let e=t=>(t+de)*Tn;for(let t=0;t<Ut;t++)for(let i=0;i<Ut;i++){let s=pi[t][i];n.fillStyle=s.kind==="park"?"#4f8a3c":s.kind==="plaza"?"#d8c7a8":"#8d8a86",n.fillRect(e(na(t)),e(na(i)),It*Tn,It*Tn);for(let r of s.rects){let a=Math.min(1,r.h/200);n.fillStyle=`rgb(${Math.round(200-a*120)},${Math.round(190-a*120)},${Math.round(205-a*90)})`,n.fillRect(e(r.x0),e(r.z0),(r.x1-r.x0)*Tn,(r.z1-r.z0)*Tn)}}n.fillStyle="#ff3344",n.beginPath(),n.arc(e(0),e(0),7,0,7),n.fill()}var hp=ue("mini"),bt=hp.getContext("2d");function _b(){let n=hp.width,e=300*1.6,t=(E.pos.x+de)*Tn,i=(E.pos.z+de)*Tn;bt.save(),bt.fillStyle="#2d4f78",bt.fillRect(0,0,n,n),bt.beginPath(),bt.arc(n/2,n/2,n/2,0,7),bt.clip(),bt.translate(n/2,n/2),bt.rotate(lt),bt.drawImage(so,t-e/2,i-e/2,e,e,-n/2,-n/2,n,n);let s=n/e;bt.fillStyle="#ffd04a";for(let r of xr)if(!r.got){let a=((r.p.x+de)*Tn-t)*s,o=((r.p.z+de)*Tn-i)*s;Math.abs(a)<n/2&&Math.abs(o)<n/2&&(bt.beginPath(),bt.arc(a,o,6,0,7),bt.fill())}if(!O.ride){let r=((O.x+de)*Tn-t)*s,a=((O.z+de)*Tn-i)*s;Math.abs(r)<n/2&&Math.abs(a)<n/2&&(bt.fillStyle="#7dff5a",bt.strokeStyle="#000",bt.lineWidth=3,bt.strokeRect(r-7,a-7,14,14),bt.fillRect(r-7,a-7,14,14))}bt.restore(),bt.save(),bt.translate(n/2,n/2),bt.rotate(-(E.facing-lt)+Math.PI),bt.fillStyle="#fff",bt.strokeStyle="#000",bt.lineWidth=3,bt.beginPath(),bt.moveTo(0,-16),bt.lineTo(11,12),bt.lineTo(0,6),bt.lineTo(-11,12),bt.closePath(),bt.stroke(),bt.fill(),bt.restore()}var qd=ue("bigCanvas"),dn=qd.getContext("2d");function yb(){dn.fillStyle="#2d4f78",dn.fillRect(0,0,1024,1024);let n=40,e=1024-n*2;dn.drawImage(so,n,n,e,e);let t=i=>n+(i+de)/ki*e;dn.fillStyle="#ffd04a";for(let i of xr)i.got||(dn.beginPath(),dn.arc(t(i.p.x),t(i.p.z),7,0,7),dn.fill());dn.fillStyle="#fff",dn.strokeStyle="#e33",dn.lineWidth=4,dn.beginPath(),dn.arc(t(E.pos.x),t(E.pos.z),11,0,7),dn.fill(),dn.stroke(),dn.font="bold 26px sans-serif",dn.fillStyle="#fff",dn.textAlign="center",dn.fillText("YOU",t(E.pos.x),t(E.pos.z)-18),dn.fillText("HARBOR",512,30),dn.fillText("DOWNTOWN",512,572)}function Cl(n){let e=ue("bigmap"),t=n!==void 0?n:e.classList.contains("hide");e.classList.toggle("hide",!t),t&&yb()}ue("btnMap").addEventListener("click",()=>Cl());hp.addEventListener("click",()=>Cl(!0));ue("mapClose").addEventListener("click",()=>Cl(!1));qd.addEventListener("click",n=>{let e=qd.getBoundingClientRect(),t=(n.clientX-e.left)/e.width*1024,i=(n.clientY-e.top)/e.height*1024,s=40,r=1024-s*2,a=(t-s)/r*ki-de,o=(i-s)/r*ki-de;[a,o]=ho(a,o),E.pos.set(a,0,o),E.vy=0,E.vel.set(0,0,0),Vn(),Cl(!1),pt("\u30EF\u30FC\u30D7\uFF01 "+dg(a,o))});var Dn=[{n:"\u30D4\u30B9\u30C8\u30EB",rate:.2,auto:!1,speed:160,spread:.004,pel:1,snd:[900,.12,.5],c:16769658,parts:[[.05,.07,.26,0,.05,.1,0],[.05,.13,.06,0,-.04,0,1],[.035,.035,.1,0,.03,.27,0]],muz:.33},{n:"\u30EA\u30DC\u30EB\u30D0\u30FC",rate:.42,auto:!1,speed:170,spread:.003,pel:1,snd:[500,.2,.9],c:16765040,parts:[[.045,.06,.3,0,.06,.12,2],[.06,.07,.08,0,.05,.06,1],[.05,.14,.06,0,-.04,0,1],[.03,.03,.16,0,.05,.36,2]],muz:.46},{n:"\u30B5\u30D6\u30DE\u30B7\u30F3\u30AC\u30F3",rate:.055,auto:!0,speed:150,spread:.03,pel:1,snd:[1400,.07,.35],c:16769658,parts:[[.06,.1,.34,0,.05,.12,0],[.04,.2,.05,0,-.12,.1,1],[.05,.12,.06,0,-.04,-.02,1],[.03,.03,.14,0,.06,.35,2]],muz:.44},{n:"\u30A2\u30B5\u30EB\u30C8\u30E9\u30A4\u30D5\u30EB",rate:.09,auto:!0,speed:190,spread:.014,pel:1,snd:[1e3,.1,.55],c:16766042,parts:[[.06,.1,.55,0,.05,.2,0],[.05,.2,.06,0,-.12,.18,1],[.07,.13,.26,0,.03,-.2,1],[.03,.03,.3,0,.07,.6,2],[.04,.04,.12,0,.13,.22,2]],muz:.76},{n:"\u30B7\u30E7\u30C3\u30C8\u30AC\u30F3",rate:.75,auto:!1,speed:130,spread:.07,pel:9,snd:[380,.28,1],c:16760928,parts:[[.06,.08,.75,0,.05,.3,1],[.07,.06,.3,0,-.03,.38,0],[.07,.12,.22,0,0,-.2,1],[.04,.04,.1,0,.04,.78,2]],muz:.84},{n:"\u30B9\u30CA\u30A4\u30D1\u30FC",rate:1.1,auto:!1,speed:420,spread:5e-4,pel:1,snd:[300,.35,1],c:16773296,parts:[[.05,.08,1,0,.05,.35,0],[.06,.12,.3,0,.02,-.3,1],[.05,.05,.3,0,.13,.3,2],[.025,.025,.28,0,.07,1,2]],muz:1.15},{n:"\u30DF\u30CB\u30AC\u30F3",rate:.03,auto:!0,speed:170,spread:.05,pel:1,snd:[1100,.06,.4],c:16756800,parts:[[.1,.12,.3,0,.05,0,1],[.025,.025,.6,.04,.09,.4,2],[.025,.025,.6,-.04,.09,.4,2],[.025,.025,.6,0,.02,.4,2],[.07,.07,.05,0,.05,.7,0]],muz:.72},{n:"\u30ED\u30B1\u30C3\u30C8\u30E9\u30F3\u30C1\u30E3\u30FC",rate:1.3,auto:!1,speed:60,spread:0,pel:1,rocket:!0,snd:[200,.4,1],c:16742960,parts:[[.12,.12,.9,0,.08,.15,0],[.16,.16,.1,0,.08,.62,1],[.05,.1,.08,0,-.02,.05,1]],muz:.72},{n:"\u30EC\u30FC\u30B6\u30FC\u30AC\u30F3",rate:.13,auto:!0,speed:260,spread:.004,pel:1,laser:!0,snd:[1800,.15,0],c:4253951,parts:[[.06,.09,.4,0,.05,.15,3],[.04,.04,.22,0,.05,.42,4],[.05,.12,.06,0,-.04,0,1]],muz:.55},{n:"\u30D7\u30E9\u30BA\u30DE\u30AD\u30E3\u30CE\u30F3",rate:.55,auto:!1,speed:80,spread:.01,pel:1,plasma:!0,snd:[260,.3,0],c:11555071,parts:[[.1,.1,.5,0,.06,.15,3],[.14,.14,.12,0,.06,.5,4],[.05,.12,.06,0,-.05,0,1]],muz:.62}],Tg=[new dt({color:2764084,roughness:.45,metalness:.7}),new dt({color:5913382,roughness:.8}),new dt({color:9344158,roughness:.3,metalness:.9}),new dt({color:3817293,roughness:.3,metalness:.6}),new ft({color:10483967})];Dn.forEach(n=>{let e=new Ft;for(let[i,s,r,a,o,l,c]of n.parts){let h=new Ne(new vt(i,s,r),n.plasma&&c===4?new ft({color:14192895}):Tg[c]);h.position.set(a,o,l),h.castShadow=!0,e.add(h)}let t=new St;t.position.set(0,.06,n.muz),e.add(t),n.mesh=e,n.muzzle=t});[2,5,1.2,2.2,1.6,16,1.4,70,2.6,28].forEach((n,e)=>{Dn[e].dmg=n});Dn[7].splash=11;Dn[9].splash=6;var _t={i:0,cd:0,kick:0,firing:!1,holder:new Ft};E.group.add(_t.holder);_t.holder.position.set(.28,1.02,.32);var es=new Ne(new li(.16,8,6),new ft({color:16771488,transparent:!0,opacity:.95,blending:fs,depthWrite:!1}));es.visible=!1;Qe.add(es);var xl=0;function fr(n){n=(n+Dn.length)%Dn.length,_t.holder.remove(..._t.holder.children),_t.i=n,_t.holder.add(Dn[n].mesh),_t.cd=.15,document.querySelectorAll("#weapons button").forEach((t,i)=>t.classList.toggle("on",i===n));let e=ue("wCur");e&&(e.textContent=`${n+1}. ${Dn[n].n}`,ue("weapons").classList.remove("open")),ct==="play"&&pt(`${n<10?(n+1)%10:"\u2605"}: ${Dn[n].n}`)}function Mb(){let n=ue("weapons");n.childElementCount||Dn.forEach((e,t)=>{let i=document.createElement("button");i.innerHTML=`<i>${t<10?(t+1)%10:"\u2605"}</i>${e.n}`,i.addEventListener("pointerdown",s=>{s.stopPropagation(),fr(t)}),n.appendChild(i)})}var nu=[],up=[],vb=new vt(1,1,1),Sb=new Or(1,0);function wg(n){return new ft({color:n,transparent:!0,opacity:.95,blending:fs,depthWrite:!1})}for(let n=0;n<90;n++){let e=new Ne(vb,wg(16769658));e.visible=!1,Qe.add(e),nu.push({m:e,v:new ht,life:0,type:""})}for(let n=0;n<40;n++){let e=new Ne(Sb,wg(16762976));e.visible=!1,Qe.add(e),up.push({m:e,life:0,max:.3,r:1})}function Ot(n,e,t,i){let s=up.find(r=>r.life<=0);s&&(s.m.position.copy(n),s.m.material.color.setHex(t),s.life=s.max=i||.25,s.r=e,s.m.visible=!0)}var lr=null;function Yd(n){if(!nt)return;let e=nt.currentTime,[t,i,s]=n.snd;if(!lr){lr=nt.createBuffer(1,nt.sampleRate*.6,nt.sampleRate);let l=lr.getChannelData(0);for(let c=0;c<l.length;c++)l[c]=Math.random()*2-1}let r=nt.createGain();if(r.gain.setValueAtTime(1e-4,e),r.gain.exponentialRampToValueAtTime(.5,e+.005),r.gain.exponentialRampToValueAtTime(1e-4,e+i),r.connect(nt.destination),s>0){let l=nt.createBufferSource();l.buffer=lr;let c=nt.createBiquadFilter();c.type="lowpass",c.frequency.setValueAtTime(t*4,e),c.frequency.exponentialRampToValueAtTime(t,e+i);let h=nt.createGain();h.gain.value=s,l.connect(c),c.connect(h),h.connect(r),l.start(e),l.stop(e+i+.05)}let a=nt.createOscillator();a.type=n.laser?"sawtooth":n.plasma?"square":"sine",a.frequency.setValueAtTime(n.laser?t:t*.4,e),a.frequency.exponentialRampToValueAtTime(n.laser?t*.25:40,e+i);let o=nt.createGain();o.gain.value=n.laser||n.plasma?.5:.8,a.connect(o),o.connect(r),a.start(e),a.stop(e+i+.05)}var zs=new ht,Ih=new ht,Qi=new ht,mA=new ht;function bb(){let n=Dn[_t.i];if(_t.cd=n.rate,_t.kick=1,n.muzzle.getWorldPosition(zs),n.shoot){El(Ih),Qi.copy(Ih).sub(zs).normalize(),n.shoot(zs,Qi),Yd(n);return}El(Ih);for(let e=0;e<n.pel;e++){let t=nu.find(r=>r.life<=0);if(!t)break;Qi.copy(Ih).sub(zs).normalize(),Qi.x+=(Math.random()-.5)*n.spread*2,Qi.y+=(Math.random()-.5)*n.spread*2,Qi.z+=(Math.random()-.5)*n.spread*2,Qi.normalize(),t.m.position.copy(zs),t.v.copy(Qi).multiplyScalar(n.speed),t.life=2.2,t.g=n,t.m.visible=!0,t.m.material.color.setHex(n.c);let i=n.rocket?.7:n.plasma?.5:n.laser?2.2:1.2,s=n.rocket?.22:n.plasma?.5:n.laser?.07:.045;t.m.scale.set(s,s,i),t.m.lookAt(zs.x+Qi.x,zs.y+Qi.y,zs.z+Qi.z)}es.position.copy(zs),es.scale.setScalar(n.rocket?2.2:n.pel>1?1.8:1),es.material.color.setHex(n.laser?7401727:n.plasma?12615935:16771488),es.visible=!0,xl=.05,Yd(n)}function Eb(n){_t.cd-=n,_t.kick=Math.max(0,_t.kick-n*9),_t.holder.position.z=.32-_t.kick*.07,_t.holder.rotation.x=-_t.kick*.12,xl>0&&(xl-=n,xl<=0&&(es.visible=!1)),ct==="play"&&_t.firing&&_t.cd<=0&&!Y.ride&&!O.ride&&(Dn[_t.i].auto||(_t.firing=!1),bb(),E.facing+=Math.atan2(Math.sin(lt+Math.PI-E.facing),Math.cos(lt+Math.PI-E.facing))*.5);for(let e of nu){if(e.life<=0)continue;e.life-=n;let t=Math.ceil(e.v.length()*n/1.5),i=n/t,s=e.life<=0;for(let r=0;r<t&&!s;r++){e.m.position.addScaledVector(e.v,i);let a=e.m.position,o=a.y<.15?null:Gn(a.x,a.y,a.z,0);(a.y<.15||o||zb(a,e.g,e.v))&&(s=!0,o&&e.g.dmg&&Fn(o,e.g.dmg),e.g.onHit&&e.g.onHit(a),e.g.splash?(Ot(a,e.g.splash*.45,e.g.rocket?16751168:e.g.c,.45),Ot(a,e.g.splash*.25,16771488,.3),Jn(a.x,a.y,a.z,e.g.splash,e.g.dmg)):Ot(a,.6,e.g.c,.25))}s&&(e.life=0,e.m.visible=!1)}for(let e of up){if(e.life<=0)continue;e.life-=n;let t=1-Math.max(0,e.life)/e.max;e.m.scale.setScalar(e.r*(.3+t)),e.m.material.opacity=.95*(1-t),e.life<=0&&(e.m.visible=!1)}}var $h=new $o,fl=new ht(0,1.5,26),Tb=new ht,wb=new ht,xd=0;function Ag(){let n=Math.min(.05,$h.getDelta()),e=$h.elapsedTime,t=0,i=!1;if(ct==="play"){let r=0,a=0;(Xt.KeyW||Xt.ArrowUp)&&(a+=1),(Xt.KeyS||Xt.ArrowDown)&&(a-=1),(Xt.KeyA||Xt.ArrowLeft)&&(r-=1),(Xt.KeyD||Xt.ArrowRight)&&(r+=1),Xt.KeyQ&&(lt+=n*2),Xt.KeyC&&(lt-=n*2),(kn.id!==null||kn.x||kn.y)&&(r+=kn.x,a-=kn.y);let o=Math.hypot(r,a);o>1&&(r/=o,a/=o);let l=Xt.ShiftLeft||Xt.ShiftRight||Bh,c=(l?14:7)*H.speedMul*(ns?1.8:1)*H.slow*(1+(Bn-1)*.22);if(Y.ride)c1(n,r,a,l),t=Y.sp;else if(O.ride)Y1(n,r,a,l),t=Math.abs(O.v);else if(me.car)Ob(n,r,a,l),t=Math.abs(me.v);else{let h=-Math.sin(lt),u=-Math.cos(lt),f=Math.cos(lt),d=-Math.sin(lt),m=(h*a+f*r)*c,_=(u*a+d*r)*c,p=E.onGround?12:4;E.vel.x+=(m-E.vel.x)*Math.min(1,n*p),E.vel.z+=(_-E.vel.z)*Math.min(1,n*p),Gs&&E.onGround&&(E.vy=(l?11:9)*(ns?1.6:1)*(1+(Bn-1)*.25),E.onGround=!1),Gs=!1,E.vy-=H.grav*n,E.pos.x+=E.vel.x*n,E.pos.z+=E.vel.z*n,E.pos.y+=E.vy*n,Vs(E.pos,.42),Fb(),E.pos.x=Math.max(-de+1,Math.min(de-1,E.pos.x)),E.pos.z=Math.max(-de+1,Math.min(de-1,E.pos.z));let g=Gi(E.pos.x,E.pos.z);if(E.pos.y<=g?(E.pos.y=g,E.vy=0,E.onGround=!0):E.pos.y-g>.3?E.onGround=!1:E.vy<=0&&(E.pos.y=g,E.vy=0,E.onGround=!0),i=!E.onGround,t=Math.hypot(E.vel.x,E.vel.z),t>.3){let S=Math.atan2(E.vel.x,E.vel.z)-E.facing;S=Math.atan2(Math.sin(S),Math.cos(S)),E.facing+=S*Math.min(1,n*12)}}}else E.pos.y=Zn;E.group.position.copy(E.pos),E.group.rotation.y=E.facing,mb(n,t,i,e);let s=Tb.set(E.pos.x,E.pos.y+(me.car?.9:E.seated?1.25:1.55)*(1+(Bn-1)*.8)+sa,E.pos.z);if(ct==="play"){let r=Math.cos(pn),a=wb.set(Math.sin(lt)*r,Math.sin(pn),Math.cos(lt)*r),o=(me.car||Y.ride||O.ride?gl*1.9:ns?gl*1.6:gl)*(1+(Bn-1)*.5),l=o;for(let u=1;u<=24;u++){let f=u/24*o;if(Bn<2&&ts(s.x+a.x*f,s.y+a.y*f,s.z+a.z*f,.35)){l=Math.max(1.2,f-.6);break}}Ya+=(l-Ya)*Math.min(1,n*(l<Ya?20:3));let c=new ht(s.x+a.x*Ya,Math.max(.5,s.y+a.y*Ya),s.z+a.z*Ya);Ka=Math.min(1,Ka+n/1.4);let h=Ka*Ka*(3-2*Ka);$t.position.lerpVectors(_g,c,h),fl.lerpVectors(yg,s,h),$t.lookAt(fl),Tt.roll&&$t.rotateZ(Tt.roll),Rb(n)}else{let r=Math.sin(e*.18)*.75,a=5.2+Math.sin(e*.11)*.6;$t.position.set(E.pos.x+Math.sin(r)*a,E.pos.y+1.6+Math.sin(e*.23)*.4,E.pos.z+Math.cos(r)*a);let o=ct==="select",l=o?0:window.innerWidth>640?-1.1:0;fl.set(E.pos.x+Math.cos(r)*l,E.pos.y+(o?1.1:window.innerWidth>640?1.6:.9),E.pos.z-Math.sin(r)*l),o&&$t.position.set(E.pos.x+Math.sin(r*.3)*6.5,E.pos.y+1.6,E.pos.z+Math.cos(r*.3)*6.5),$t.lookAt(fl),E.facing=ct==="select"?0:r*.4}Qe.userData.sky.position.copy($t.position),Bi.position.copy(E.pos).addScaledVector(ab,500),Bi.target.position.copy(E.pos),Ub(n),Eb(n),qb(n,e),fb(e),or.userData.beacon.visible=Math.sin(e*4)>0,ct==="play"&&(xd-=n,xd<=0&&(xd=.15,ue("hudSpeed").textContent=Math.round(t*3.6),ue("hudArea").textContent=dg(E.pos.x,E.pos.z)),_b()),Hi.render(Qe,$t),requestAnimationFrame(Ag)}function Ab(){$t.aspect=window.innerWidth/window.innerHeight,$t.updateProjectionMatrix(),Hi.setSize(window.innerWidth,window.innerHeight)}window.addEventListener("resize",Ab);var H={grav:26,speedMul:1,npcScale:1,chaos:0,carBoom:0,follow:!1,dance:!1,breath:0,destroyed:0},He=0;function Rb(n){He>.001&&($t.position.x+=(Math.random()-.5)*He,$t.position.y+=(Math.random()-.5)*He,$t.position.z+=(Math.random()-.5)*He,He*=Math.pow(.02,n))}function Gn(n,e,t,i){let s=n+de-An,r=t+de-An,a=Math.floor(s/Un),o=Math.floor(r/Un);if(a<0||o<0||a>=Ut||o>=Ut)return null;let l=pi[a][o].rects;for(let c=0;c<l.length;c++){let h=l[c];if(e<h.h+i&&n>h.x0-i&&n<h.x1+i&&t>h.z0-i&&t<h.z1+i)return h}return null}var kh=[],jr=[],Jr=[],Cb=["\u30D3\u30EB\u304C\u751F\u3048\u3066\u304D\u307E\u3057\u305F\uFF08\u65EC\uFF09","\u30D3\u30EB\u300C\u623B\u308A\u307E\u3057\u305F\u3002\u304A\u571F\u7523\u306F\u3042\u308A\u307E\u305B\u3093\u300D","\u518D\u5EFA\u7BC9\uFF08\u7121\u8A31\u53EF\uFF09","\u306B\u3087\u304D","\u30D3\u30EB\u304C\u53CD\u7701\u3057\u3066\u623B\u3063\u3066\u304D\u305F","\u5EFA\u3066\u76F4\u3057\u307E\u3057\u305F\u3002\u9AD8\u3055\u306F\u6C17\u5206\u3067\u3059"],Zh=so.getContext("2d");function Hh(n,e){let t=n.acc;if(!t)return;let i=t.mesh.geometry.attributes.color,s=i.array,r=t.ocol;for(let a=n.v0*3;a<n.v1*3;a++)s[a]=r[a]*e;i.needsUpdate=!0}function Fn(n,e){!n||n.dead||(n.hp-=e,n.hp<=0?Ib(n):Hh(n,.3+.7*n.hp/n.max))}function gn(n){if(!nt)return;let e=nt.currentTime;if(!lr){lr=nt.createBuffer(1,nt.sampleRate*.6,nt.sampleRate);let r=lr.getChannelData(0);for(let a=0;a<r.length;a++)r[a]=Math.random()*2-1}let t=nt.createBufferSource();t.buffer=lr,t.loop=!0;let i=nt.createBiquadFilter();i.type="lowpass",i.frequency.setValueAtTime(500,e),i.frequency.exponentialRampToValueAtTime(60,e+1.4);let s=nt.createGain();s.gain.setValueAtTime(1e-4,e),s.gain.exponentialRampToValueAtTime(.7*n,e+.04),s.gain.exponentialRampToValueAtTime(1e-4,e+1.5),t.connect(i),i.connect(s),s.connect(nt.destination),t.start(e),t.stop(e+1.6)}var ar=null;function Ib(n){n.dead=!0,n.hp=0;let e=n.b.rects,t=e.indexOf(n);t>=0&&e.splice(t,1),H.destroyed++;let i=n.h-n.base,s=(n.x0+n.x1)/2,r=(n.z0+n.z1)/2,a=Math.max(n.x1-n.x0,n.z1-n.z0)/2,o=Math.hypot(s-E.pos.x,r-E.pos.z);if(o<260&&(gn(Math.min(1,.35+i/150)*Math.max(.2,1-o/260)),He=Math.max(He,Math.min(1.2,i/90)*Math.max(0,1-o/200))),Zh.fillStyle="#463a36",Zh.fillRect((n.x0+de)*Tn,(n.z0+de)*Tn,(n.x1-n.x0)*Tn,(n.z1-n.z0)*Tn),n.tower){ar={t:0},H.towerDown=!0,Wt(5e3,"\u30BF\u30EF\u30FC\u300C\u3053\u306E\u305F\u3073\u306F\u3001\u8AA0\u306B\u3001\u7533\u3057\u8A33\u3054\u3056\u3044\u307E\u305B\u3093\u3067\u3057\u305F\u300D");return}if(kh.push({r:n,t:0,dur:Math.min(3.2,.9+i/60)}),Wt(Math.round(40+i*4),i>60?Mt(Vb):null),Il(s,n.base,r,Math.min(36,8+i/4),a,Math.min(i,40)),Jn(s,1,r,a+5,0,!0),i>45)for(let l of e.slice())l.dead||Fn(l,i*.3)}function Pb(n){for(let e=kh.length-1;e>=0;e--){let t=kh[e];t.t+=n/t.dur;let i=Math.min(1,t.t),s=i*i,r=t.r,a=r.acc,o=a.mesh.geometry.attributes.position,l=o.array,c=a.orig,h=r.f||1,u=r.h-r.base,f=Math.min(1,1.3/u),d=(1-s*(1-f))*h,m=(1-i)*.45;for(let _=r.v0;_<r.v1;_++){let p=_*3;l[p+1]=r.base+(c[p+1]-r.base)*d,l[p]=c[p]+Math.sin(_*12.9898+t.t*90)*m,l[p+2]=c[p+2]+Math.cos(_*78.233+t.t*70)*m}o.needsUpdate=!0,Math.random()<n*14&&($n.set(oe(r.x0,r.x1),r.base+u*d*Math.random(),oe(r.z0,r.z1)),Ot($n,3+Math.random()*4,9076600,.7)),i>=1&&(kh.splice(e,1),Hh(r,.28),jr.push({r,t:45+Math.random()*50}))}for(let e=jr.length-1;e>=0;e--){let t=jr[e];if(t.t-=n,t.t>0)continue;let i=t.r,s=me.car?me.car.x:E.pos.x,r=me.car?me.car.z:E.pos.z;if(s>i.x0-3&&s<i.x1+3&&r>i.z0-3&&r<i.z1+3){t.t=3;continue}jr.splice(e,1);let a=(i.h-i.base)/(i.f||1);i.f=t.boost?1.7+Math.random()*1.8:Math.random()<.5?1:.35+Math.random()*1.6,i.h=i.base+a*i.f,Jr.push({r:i,t:0}),Math.hypot((i.x0+i.x1)/2-s,(i.z0+i.z1)/2-r)<150&&pt(Mt(Cb))}for(let e=Jr.length-1;e>=0;e--){let t=Jr[e];t.t+=n/2.6;let i=Math.min(1,t.t),s=1-(1-i)*(1-i),r=t.r,a=r.acc,o=a.mesh.geometry.attributes.position,l=o.array,c=a.orig;if(t.f0&&r.dead){Jr.splice(e,1),r.growing=!1;continue}let h=((t.f0||0)+(r.f-(t.f0||0))*s)*(1+Math.sin(i*9)*.12*(1-i)),u=(1-i)*.3;for(let f=r.v0;f<r.v1;f++){let d=f*3;l[d+1]=r.base+(c[d+1]-r.base)*h,l[d]=c[d]+Math.sin(f*12.9898+t.t*60)*u,l[d+2]=c[d+2]+Math.cos(f*78.233+t.t*50)*u}if(o.needsUpdate=!0,t.f0||Hh(r,.28+.72*i),i>=1){if(Jr.splice(e,1),r.dead=!1,r.growing=!1,t.f0){let f=r.b.rects.indexOf(r);f>=0&&r.b.rects.splice(f,1),Hh(r,1)}r.max=10+Math.cbrt((r.x1-r.x0)*(r.z1-r.z0)*(r.h-r.base))*2.2,r.hp=r.max,r.b.rects.push(r),Zh.fillStyle="#b9b0c4",Zh.fillRect((r.x0+de)*Tn,(r.z0+de)*Tn,(r.x1-r.x0)*Tn,(r.z1-r.z0)*Tn)}}if(ar){ar.t=Math.min(1,ar.t+n/3.5);let e=ar.t*ar.t;if(or.rotation.z=-e*1.5,or.position.y=-e*4,ar.t>=1){ar=null,He=2,gn(1);for(let t=14;t<345;t+=6){let i=Gn(t,5,0,8)||Gn(t,5,-9,4)||Gn(t,5,9,4);i&&Fn(i,99999),Jn(t,2,0,12,0,!0)}}}}var $n=new ht,oe=(n,e)=>n+(e-n)*Math.random(),Mt=n=>n[Math.floor(Math.random()*n.length)],iu=Ei?140:280,fp=[],ro=new fn(new vt(1,1,1),new dt({color:10130572,roughness:.9}),iu);ro.frustumCulled=!1;ro.castShadow=!0;Qe.add(ro);{let n=new Ye().makeScale(0,0,0);for(let e=0;e<iu;e++)fp.push({p:new ht,v:new ht,r:new ht,w:new ht,life:0,s:1}),ro.setMatrixAt(e,n)}var _d=0,Kd=0;function Il(n,e,t,i,s,r){for(let a=0;a<i;a++){let o=fp[_d];_d=(_d+1)%iu;let l=Math.random()*6.283,c=3+Math.random()*12;o.p.set(n+(Math.random()-.5)*s*1.6,e+Math.random()*r,t+(Math.random()-.5)*s*1.6),o.v.set(Math.cos(l)*c,3+Math.random()*13,Math.sin(l)*c),o.r.set(Math.random()*6,Math.random()*6,Math.random()*6),o.w.set(oe(-6,6),oe(-6,6),oe(-6,6)),o.life=2.5+Math.random()*2,o.s=.4+Math.random()*1.6}Kd=5}var cl=new St;function Lb(n){if(!(Kd<=0)){Kd-=n;for(let e=0;e<iu;e++){let t=fp[e];t.life<=0||(t.life-=n,t.v.y-=H.grav*n,t.p.addScaledVector(t.v,n),t.r.addScaledVector(t.w,n),t.p.y<t.s*.3&&t.v.y<0&&(t.p.y=t.s*.3,t.v.y*=-.35,t.v.x*=.6,t.v.z*=.6,t.w.multiplyScalar(.5)),cl.position.copy(t.p),cl.rotation.set(t.r.x,t.r.y,t.r.z),cl.scale.setScalar(t.life<=0?0:t.s*Math.min(1,t.life)),cl.updateMatrix(),ro.setMatrixAt(e,cl.matrix))}ro.instanceMatrix.needsUpdate=!0}}function Jn(n,e,t,i,s,r){for(let a of sn){if(a.mode===1||a.mode===2)continue;let o=a.x-n,l=a.z-t,c=Math.hypot(o,l);c<i+2&&Math.abs(a.y-e)<i+3&&Ws(a,o/(c||1)*10,l/(c||1)*10)}for(let a of jt){if(a.st!==0)continue;let o=a.x-n,l=a.z-t,c=Math.hypot(o,l);c<i+1&&Math.abs(a.y-e)<i+4&&di(a,o/(c||1)*(6+Math.random()*10),8+Math.random()*12,l/(c||1)*(6+Math.random()*10))}for(let a of mn){if(a.st===1)continue;let o=a.x-n,l=a.z-t,c=Math.hypot(o,l);c<i+1&&ys(a,o/(c||1)*9,10+Math.random()*8,l/(c||1)*9)}if(m1(n,t,i),s>0){for(se.on&&Math.hypot(se.x-n,se.z-t)<i+8&&ao(s*.7),ee.on&&Math.hypot(ee.x-n,ee.z-t)<i+8&&Math.abs(ee.y-e)<i+8&&Al(s*.7),yr(n,t,a=>{let o=Math.max(a.x0,Math.min(n,a.x1)),l=Math.max(a.z0,Math.min(t,a.z1)),c=Math.hypot(n-o,t-l);c<i&&e<a.h+i&&Zt.push(a,s*(1-c/i*.6))});Zt.length;){let a=Zt.pop(),o=Zt.pop();Fn(o,a)}if(!me.car){let a=Math.hypot(E.pos.x-n,E.pos.z-t);a<i*.7&&Math.abs(E.pos.y-e)<i&&(E.vy=13,E.onGround=!1,E.vel.x+=(E.pos.x-n)/(a||1)*10,E.vel.z+=(E.pos.z-t)/(a||1)*10)}}r||(gn(.6),He=Math.max(He,.5))}var Zt=[],sn=[],bi,_l,qt=new St,ke=new ht,Nb=new De(1841689);{let n=(c,h)=>{let u=c.attributes.position.count,f=new Float32Array(u*3);for(let d=0;d<u;d++)f[d*3]=h.r,f[d*3+1]=h.g,f[d*3+2]=h.b;return c.setAttribute("color",new un(f,3)),c},e=n(new vt(1.9,.75,4.4).translate(0,.65,0),zi(16777215)),t=n(new vt(1.7,.62,2.3).translate(0,1.33,-.25),zi(2765120)),i=n(new vt(2,.55,3).translate(0,.32,0),zi(1381914)),s=wh([e,t,i]),r=n(new vt(1.5,.2,.06).translate(0,.75,2.21),zi(16774872)),a=n(new vt(1.5,.2,.06).translate(0,.75,-2.21),zi(16722474)),o=wh([r,a]),l=[14039610,15921906,1908518,3108822,15909424,9080729,3120490,16747069,6963158,12633292,16740544];for(let c=0;c<=Ut;c++)for(let h of[0,1])for(let u of[1,-1])for(let f=0;f<3;f++){let d=En(9,15);sn.push({i:sn.length,r:c,axis:h,dir:u,s:-de+(f+Vt())*(ki/3),v:d,cur:d,lane:Hs(c)+u*(h===0?3.6:-3.6),color:zi(Oi(l)),wild:Vt()<.3,mode:0,x:0,y:0,z:0,yaw:0,rx:0,rz:0,vx:0,vy:0,vz:0,wx:0,wz:0,wy:0,timer:0})}bi=new fn(s,new dt({vertexColors:!0,roughness:.35,metalness:.4}),sn.length),_l=new fn(o,new ft({vertexColors:!0}),sn.length),sn.forEach((c,h)=>bi.setColorAt(h,c.color)),bi.castShadow=!0,bi.frustumCulled=!1,_l.frustumCulled=!1,Qe.add(bi,_l),qt.rotation.order="YXZ"}function Ws(n,e,t,i){n.mode!==1&&(n.mode!==2&&(Wt(i?60:150),H.carBoom++),n.mode=2,n.vx=e+oe(-3,3),n.vz=t+oe(-3,3),n.vy=(i?6:10)+Math.random()*9,n.wx=oe(-7,7),n.wz=oe(-7,7),n.wy=oe(-4,4),i||(bi.setColorAt(n.i,Nb),bi.instanceColor.needsUpdate=!0,ke.set(n.x,n.y+1,n.z),Ot(ke,4,16747056,.4),n.burnt=!0))}function Db(n){n.mode=0,n.cur=n.v,n.rx=n.rz=0,n.y=0;for(let e=0;e<6;e++){n.s=oe(-de,de);let t=n.axis===0?n.s:n.lane,i=n.axis===0?n.lane:n.s;if(Math.hypot(t-E.pos.x,i-E.pos.z)>120)break}n.burnt&&(n.burnt=!1,bi.setColorAt(n.i,n.color),bi.instanceColor.needsUpdate=!0)}function Ub(n){let e=E.pos.x,t=E.pos.z,i=!me.car;for(let s=0;s<sn.length;s++){let r=sn[s];if(r.mode===0){let a=r.axis===0?r.s:r.lane,o=r.axis===0?r.lane:r.s,l=e-a,c=t-o,h=(r.axis===0?l:c)*r.dir,u=r.axis===0?c:l,f=r.v;!r.wild&&Math.abs(u)<1.9&&h>0&&h<11&&E.pos.y<3&&(f=h<4.5?0:r.v*(h-4.5)/6.5),r.cur+=(f-r.cur)*Math.min(1,n*(f<r.cur?6:1.5)),r.s+=r.cur*r.dir*n,r.s>de&&(r.s-=ki),r.s<-de&&(r.s+=ki),r.x=r.axis===0?r.s:r.lane,r.z=r.axis===0?r.lane:r.s,r.y=0,r.yaw=r.axis===0?r.dir>0?Math.PI/2:-Math.PI/2:r.dir>0?0:Math.PI}else if(r.mode===2){r.vy-=H.grav*n,r.x+=r.vx*n,r.y+=r.vy*n,r.z+=r.vz*n,r.rx+=r.wx*n,r.rz+=r.wz*n,r.yaw+=r.wy*n;let a=r.y>.5?Gn(r.x,r.y,r.z,0):null;a&&(Fn(a,22),r.vx*=-.4,r.vz*=-.4,r.x+=r.vx*n*2,r.z+=r.vz*n*2),r.shell&&(a||r.y<=0&&r.vy<0)&&(r.shell=!1,ke.set(r.x,Math.max(1,r.y),r.z),Ot(ke,8,16747056,.5),Ot(ke,4,16771488,.3),Jn(r.x,Math.max(1,r.y),r.z,10,75)),r.y<=0&&r.vy<0&&(r.y=0,r.vy<-7?(r.vy*=-.35,r.vx*=.6,r.vz*=.6,r.wx*=.5,r.wz*=.5,Math.hypot(r.x-e,r.z-t)<60&&(gn(.25),He=Math.max(He,.2))):(r.mode=3,r.timer=9+Math.random()*8,r.rx=Math.round(r.rx/Math.PI)*Math.PI,r.rz=Math.round(r.rz/Math.PI)*Math.PI))}else r.mode===3&&(r.timer-=n,r.timer<=0&&Db(r));qt.position.set(r.x,r.y+(Math.abs(Math.sin(r.rx))+Math.abs(Math.sin(r.rz)))*.6+(Math.cos(r.rx)*Math.cos(r.rz)<0?1.6:0),r.z),qt.rotation.set(r.rx,r.yaw,r.rz),qt.updateMatrix(),bi.setMatrixAt(s,qt.matrix),_l.setMatrixAt(s,qt.matrix)}bi.instanceMatrix.needsUpdate=!0,_l.instanceMatrix.needsUpdate=!0}function Fb(){if(!(E.pos.y>1.8))for(let n of sn){if(n.mode===2)continue;let e=E.pos.x-n.x,t=E.pos.z-n.z;if(Math.abs(e)>3||Math.abs(t)>3)continue;let i=Math.hypot(e,t);i<1.9&&(n.mode===0&&n.cur>6?(E.vy=12,E.onGround=!1,E.vel.x=Math.sin(n.yaw)*n.cur*1.3,E.vel.z=Math.cos(n.yaw)*n.cur*1.3,Wt(100,"\u306F\u306D\u3089\u308C\u305F\uFF08\u8EFD\u50B7\uFF09\uFF08\u7121\u50B7\uFF09\uFF08\u3080\u3057\u308D\u5143\u6C17\uFF09"),He=.6):(E.pos.x=n.x+e/(i||1)*1.9,E.pos.z=n.z+t/(i||1)*1.9))}}var me={car:null,v:0,vy:0,lastLook:0};function Rg(n){let e=null,t=n;for(let i of sn){if(i.mode===2)continue;let s=Math.hypot(i.x-E.pos.x,i.z-E.pos.z);s<t&&(t=s,e=i)}return e}var Xs=function(){if(me.car){let n=me.car;me.car=null,n.mode=3,n.timer=30,E.pos.set(n.x+Math.cos(n.yaw)*2.4,0,n.z-Math.sin(n.yaw)*2.4),E.vel.set(0,0,0),E.vy=4,E.onGround=!1,pt("\u964D\u308A\u305F")}else{let n=Rg(6);if(!n){pt("\u8FD1\u304F\u306B\u8ECA\u304C\u306A\u3044\uFF08\u6982\u5FF5\u3068\u3057\u3066\u306F\u3042\u308B\uFF09");return}n.burnt&&(n.burnt=!1,bi.setColorAt(n.i,n.color),bi.instanceColor.needsUpdate=!0),n.mode=1,n.rx=n.rz=0,me.car=n,me.v=0,me.vy=0,Vn(),pt("\u4E57\u3063\u305F\uFF08\u5C4B\u6839\u306B\uFF09")}ue("tCar").classList.toggle("on",!!me.car)};function Ob(n,e,t,i){let s=me.car,r=(i?56:36)*H.speedMul;t>0?me.v+=22*t*n*(i?1.6:1):t<0?me.v+=34*t*n:me.v-=me.v*Math.min(1,n*.7),me.v=Math.max(-16,Math.min(r,me.v)),s.yaw-=e*n*2.4*Math.max(-1,Math.min(1,me.v/9));let a=Math.sin(s.yaw),o=Math.cos(s.yaw);s.x+=a*me.v*n,s.z+=o*me.v*n,Gs&&s.y<=.01&&(me.vy=11),Gs=!1,me.vy-=H.grav*n,s.y+=me.vy*n,s.y<=0&&(s.y=0,me.vy=0),ke.set(s.x,s.y,s.z);let l=s.x,c=s.z;if(Vs(ke,1.7),Math.abs(ke.x-l)+Math.abs(ke.z-c)>.001){let u=Gn(l+a*2.2*Math.sign(me.v||1),s.y+.5,c+o*2.2*Math.sign(me.v||1),1.2),f=Math.abs(me.v);f>7&&(u&&Fn(u,f*1.3),He=Math.max(He,f/60),gn(Math.min(.5,f/80)),me.v*=-.3),s.x=ke.x,s.z=ke.z}s.x=Math.max(-de+2,Math.min(de-2,s.x)),s.z=Math.max(-de+2,Math.min(de-2,s.z));let h=Math.abs(me.v);for(let u of sn){if(u===s||u.mode===2)continue;let f=u.x-s.x,d=u.z-s.z;if(Math.abs(f)<3.4&&Math.abs(d)<3.4&&Math.hypot(f,d)<3.2&&Math.abs(u.y-s.y)<2)if(h>5)Ws(u,a*me.v*.9,o*me.v*.9,h<20),me.v*=.8,He=Math.max(He,.3);else{let m=Math.hypot(f,d)||1;s.x=u.x-f/m*3.2,s.z=u.z-d/m*3.2}}if(h>3)for(let u of jt){if(u.st!==0)continue;let f=u.x-s.x,d=u.z-s.z;Math.abs(f)<3&&Math.abs(d)<3&&Math.hypot(f,d)<1.6+.5*u.sc&&u.y-s.y<2.5&&di(u,a*me.v*.7+oe(-4,4),6+h*.35,o*me.v*.7+oe(-4,4))}if(E.pos.set(s.x,s.y+1.62,s.z),E.vel.set(0,0,0),E.vy=0,E.onGround=!0,E.facing=s.yaw,fi.id===null&&h>2&&$h.elapsedTime-me.lastLook>1.2){let u=s.yaw+Math.PI+(me.v<0?Math.PI:0);lt+=Math.atan2(Math.sin(u-lt),Math.cos(u-lt))*Math.min(1,n*3)}}var is=Ei?110:240,jt=[],dp=()=>new dt({color:16777215,roughness:.8}),Qa=new fn(new vt(.52,.62,.3),dp(),is),eo=new fn(new vt(.36,.36,.36),dp(),is),cr=new fn(new vt(.17,.72,.17).translate(0,-.36,0),dp(),is*4);for(let n of[Qa,eo,cr])n.frustumCulled=!1,n.castShadow=!0,Qe.add(n);var q0=[0,0,0,0,0,1,1,2,3,3,4,5,5,6,7,7,8,8,9,10,11],Y0=[15845797,14724222,13010498,9262372,16769213,8377983,9419007,16777215,16751317],vi=new De;function Gh(n,e){for(let s=0;s<6;s++){let r=Math.random()*6.283,a=e?8+Math.random()*125:45+Math.random()*85;if(n.x=Math.max(-de+3,Math.min(de-3,E.pos.x+Math.cos(r)*a)),n.z=Math.max(-de+3,Math.min(de-3,E.pos.z+Math.sin(r)*a)),!ts(n.x,1,n.z,.6))break}n.y=Gi(n.x,n.z),n.ty=Zd||Math.random()<Math.min(5,Math.floor(H.heat||0))*.11?12:q0[Math.floor(Math.random()*q0.length)],n.sc=n.ty===4?2.6+Math.random()*2.6:n.ty===5?.3+Math.random()*.2:.85+Math.random()*.35,n.sp=[1.4,6.5,0,3.2,1.8,4.5,.8,2.6,0,0,1.6,.5,8.5][n.ty]*(.8+Math.random()*.5),n.yaw=Math.floor(Math.random()*4)*Math.PI/2,n.ph=Math.random()*6,n.t=1+Math.random()*5,n.st=0,n.rx=0,n.hs=Math.random()<.1?6+Math.random()*10:0,n.hy=0,n.hz=Math.random()<.08?2.3:1;let t=n.i;vi.setHSL(Math.random(),.55+Math.random()*.4,.4+Math.random()*.25),Qa.setColorAt(t,vi),vi.setHex(Y0[Math.floor(Math.random()*Y0.length)]),eo.setColorAt(t,vi);let i=vi.clone();vi.setHSL(Math.random(),.3,.2+Math.random()*.2),n.ty===12&&(n.hs=0,n.hz=1,vi.setHex(1720272),Qa.setColorAt(t,vi),vi.setHex(16722474),eo.setColorAt(t,vi),vi.setHex(793168),i.setHex(1720272)),cr.setColorAt(t*4,vi),cr.setColorAt(t*4+1,vi),cr.setColorAt(t*4+2,i),cr.setColorAt(t*4+3,i),$d=!0}var $d=!1,Zd=!1;for(let n=0;n<is;n++){let e={i:n,x:0,y:0,z:0,vx:0,vy:0,vz:0,wx:0,b:0};jt.push(e)}var K0=!1;function Mr(){if(!nt)return;let n=nt.currentTime,e=nt.createOscillator(),t=nt.createGain();e.type="square",e.frequency.setValueAtTime(180+Math.random()*200,n),e.frequency.exponentialRampToValueAtTime(700+Math.random()*600,n+.18),t.gain.setValueAtTime(1e-4,n),t.gain.exponentialRampToValueAtTime(.12,n+.01),t.gain.exponentialRampToValueAtTime(1e-4,n+.25),e.connect(t),t.connect(nt.destination),e.start(n),e.stop(n+.3)}var dr=0,Jd=0;function di(n,e,t,i){n.st!==1&&(n.st=1,n.vx=e,n.vy=t,n.vz=i,n.wx=oe(-14,14),n.b=2,dr++,Wt(30),Math.random()<.5&&Jt(n,Mt(Cg),2.2),Jd<=0&&(Mr(),Jd=.06))}function zb(n,e,t){if(a1(n,e.dmg)||y1(n,e.dmg)||w1(n,e.dmg)||L1(n,e.dmg)||p1(n,t))return!0;for(let s of sn)if(!(s.mode===1||s.mode===2)&&Math.abs(n.x-s.x)<2.3&&Math.abs(n.z-s.z)<2.3&&n.y>s.y&&n.y<s.y+1.9){if(s.hp=(s.hp===void 0?4:s.hp)-e.dmg,s.hp<=0){s.hp=4;let r=t.length()||1;Ws(s,t.x/r*9,t.z/r*9)}return!0}for(let s of mn){if(s.st===1)continue;let r=to;if(Math.abs(n.x-s.x)<.5*r&&Math.abs(n.z-s.z)<.6*r&&n.y>s.y&&n.y<s.y+1.6*r){let a=t.length()||1;return ys(s,t.x/a*9,8+Math.random()*7,t.z/a*9),!0}}let i=H.npcScale;for(let s of jt){if(s.st!==0)continue;let r=s.sc*i,a=n.x-s.x,o=n.z-s.z;if(Math.abs(a)<.5*r+.2&&Math.abs(o)<.5*r+.2&&n.y>s.y&&n.y<s.y+1.95*r){let l=t.length()||1,c=5+Math.min(14,e.dmg*2);return di(s,t.x/l*c,6+Math.random()*8+e.dmg*.3,t.z/l*c),!e.laser}}return!1}var Vh=new Ye,ii=new St,Za=new Ye,$0=new ti,Z0=new $i(0,0,0,"YXZ"),J0=new ht,Ph=new ht;function Lh(n,e,t,i,s){ii.position.set(e,t,0),ii.rotation.set(i,0,s),ii.scale.set(1,t>1?.86:1,1),ii.updateMatrix(),Za.multiplyMatrices(Vh,ii.matrix),cr.setMatrixAt(n,Za)}function Bb(n,e){if(!K0){K0=!0;for(let a of jt)Gh(a,!0)}Jd-=n;let t=E.pos.x,i=E.pos.z,s=H.npcScale,r=me.car?0:Math.hypot(E.vel.x,E.vel.z);for(let a=0;a<is;a++){let o=jt[a],l=t-o.x,c=i-o.z,h=Math.hypot(l,c);if(h>155){Gh(o,!1);continue}let u=0,f=0,d=0,m=0,_=0,p=o.rx,g=0,y=o.yaw;if(o.st===1){if(o.vy-=H.grav*n,o.x+=o.vx*n,o.y+=o.vy*n,o.z+=o.vz*n,o.rx+=o.wx*n,p=o.rx,u=Math.sin(e*22+a),f=Math.cos(e*19+a),d=3+Math.sin(e*25+a),m=3+Math.cos(e*23+a),o.bullet){let A=Gn(o.x,o.y+.6,o.z,0);A&&(Fn(A,16),o.vx*=-.3,o.vz*=-.3,o.bullet=!1,Ph.set(o.x,o.y+.6,o.z),Ot(Ph,1.6,16747216,.3))}let M=Gi(o.x,o.z);o.y<=M&&o.vy<0&&(o.y=M,o.bullet=!1,o.b-- >0&&o.vy<-5?(o.vy*=-.45,o.vx*=.6,o.vz*=.6):(o.st=2,o.t=1.2+Math.random()*2.5,o.rx=Math.PI/2)),g=.3}else if(o.st===2)o.t-=n,p=Math.PI/2,g=.25,o.t<=0&&(Math.random()<.6?(o.st=0,o.rx=0,o.t=2,Math.random()<.4&&Jt(o,Mt(Gb),2.2)):Gh(o,!1));else{let M=o.ty;M===12||(H.dance?M=8:H.follow&&M!==4&&(M=7));let A=o.sp,w=!0;if(o.t-=n,o.t<=0&&(o.t=2+Math.random()*6,o.yaw=Math.random()<.7?Math.floor(Math.random()*4)*Math.PI/2:Math.random()*6.283),M===2?(o.yaw+=n*15,w=!1,_=1.25):M===3?_=Math.PI/2:M===7?(o.yaw=Math.atan2(l,c),h<2.2+o.sc&&(w=!1),d=m=-1.5,H.follow&&(A=Math.max(A,5))):M===8?(w=!1,o.ph+=n*9,d=3.1+Math.sin(o.ph)*.7,m=3.1-Math.sin(o.ph)*.7,g=Math.abs(Math.sin(o.ph))*.25,u=Math.sin(o.ph)*.3,f=-u,o.yaw+=n*1.5):M===9?(w=!1,o.yaw=Math.atan2(l,c),p=1.25+Math.sin(e*6+a)*.12,u=f=-1.5,d=m=-2.8,g=-.42):M===6?(p=Math.PI/2,g=1.6+Math.sin(e*1.3+o.ph)*1.1,d=m=Math.sin(e*2+a)*.4):M===11?(o.x+=(Math.random()-.5)*.12,o.z+=(Math.random()-.5)*.12,g=Math.random()*.06):M===12?(o.yaw=Math.atan2(l,c),_=Math.PI/2,o.t=5,Math.random()<n*.25&&h<30&&Jt(o,Mt(jb),2.6),h<1.3&&!me.car&&Math.abs(E.pos.y-o.y)<2&&(E.vy=15,E.onGround=!1,E.vel.x=oe(-8,8),E.vel.z=oe(-8,8),H.heat=Math.max(0,H.heat-1.5),He=.5,pt("\u902E\u6355\u3055\u308C\u307E\u3057\u305F \u2192 \u91C8\u653E\u3055\u308C\u307E\u3057\u305F\uFF080.2\u79D2\uFF09"),H.arrests++,di(o,oe(-5,5),12,oe(-5,5)))):M===1&&(d=3.1+Math.sin(e*18+a)*.5,m=3.1-Math.sin(e*18+a)*.5),w&&A>0){let T=M===10?-1:1,I=o.x+Math.sin(o.yaw)*A*n*T,C=o.z+Math.cos(o.yaw)*A*n*T;if(Math.abs(I)>de-3||Math.abs(C)>de-3||ts(I,1,C,.4)?(o.yaw+=Math.random()<.5?Math.PI/2:-Math.PI/2,ts(o.x,1,o.z,0)&&di(o,oe(-6,6),20,oe(-6,6))):(o.x=I,o.z=C),M!==3&&M!==6&&M!==12){o.ph+=n*(3+A*2.2);let D=Math.min(1.1,.35+A*.12);u=Math.sin(o.ph)*D,f=-u,M!==1&&M!==7&&(d=-u*.8,m=u*.8)}}let x=Gi(o.x,o.z);o.y+=(x-o.y)*Math.min(1,n*10),r>9&&h<.5+.45*o.sc*s&&Math.abs(E.pos.y-o.y)<2&&di(o,E.vel.x*.9,7+Math.random()*5,E.vel.z*.9)}let S=o.sc*s;Z0.set(p,y,0),$0.setFromEuler(Z0),Ph.set(o.x,o.y+g*S,o.z),J0.set(S,S,S),Vh.compose(Ph,$0,J0),ii.position.set(0,1.07,0),ii.rotation.set(0,0,0),ii.scale.set(1,1,1),ii.updateMatrix(),Za.multiplyMatrices(Vh,ii.matrix),Qa.setMatrixAt(a,Za),o.hs&&(o.hy+=o.hs*n),ii.position.set(0,1.57+(o.hz-1)*.18,0),ii.rotation.set(0,o.hy,0),ii.scale.setScalar(o.hz),ii.updateMatrix(),Za.multiplyMatrices(Vh,ii.matrix),eo.setMatrixAt(a,Za),Lh(a*4,-.14,.76,u,0),Lh(a*4+1,.14,.76,f,0),Lh(a*4+2,-.35,1.36,d,-_),Lh(a*4+3,.35,1.36,m,_)}Qa.instanceMatrix.needsUpdate=eo.instanceMatrix.needsUpdate=cr.instanceMatrix.needsUpdate=!0,$d&&($d=!1,Qa.instanceColor.needsUpdate=eo.instanceColor.needsUpdate=cr.instanceColor.needsUpdate=!0)}var Jh=[];for(let n=0;n<6;n++){let e=document.createElement("div");e.className="bub",ue("bubbles").appendChild(e),Jh.push({el:e,n:null,t:0})}function Jt(n,e,t){let i=Jh.find(s=>s.n===n&&s.t>0)||Jh.find(s=>s.t<=0);i&&(i.n=n,i.t=t,i.el.textContent=e,i.el.style.display="block",wn.chat<=0&&ct==="play"&&(wn.chat=10+Math.random()*10,lo(e)))}var yd=1,$r=new ht;function kb(n){if(yd-=n,yd<=0&&ct==="play"){yd=.5+Math.random()*1.1;for(let i=0;i<12;i++){let s=jt[Math.floor(Math.random()*is)];if(s.st===0&&Math.hypot(s.x-E.pos.x,s.z-E.pos.z)<24){Jt(s,Mt(Hb),3.2);break}}}let e=window.innerWidth,t=window.innerHeight;for(let i of Jh){if(i.t<=0)continue;i.t-=n;let s=i.n;if($r.set(s.x,s.y+2.15*s.sc*H.npcScale+(s.ty===6&&s.st===0?1.6:0),s.z).project($t),i.t<=0||$r.z>1||Math.abs($r.x)>1.1||Math.abs($r.y)>1.1){i.el.style.display="none",i.t>0&&$r.z>1&&(i.t=0);continue}i.el.style.display="block",i.el.style.transform=`translate(-50%,-100%) translate(${(($r.x+1)/2*e).toFixed(1)}px,${((1-$r.y)/2*t).toFixed(1)}px)`}}var Hb=["\u79C1\u306F\u6628\u65E5\u304B\u3089\u4FE1\u53F7\u6A5F\u3067\u3059","\u304A\u306F\u3088\u3046\u3054\u3056\u3044\u307E\u3059\uFF08\u591C\uFF09","\u30AB\u30EB\u30B7\u30A6\u30E0\u304C\u3001\u8DB3\u308A\u3066\u3044\u308B\u2026\u2026\uFF01\uFF01","\u7A0E\u91D1\u3092\u6255\u3063\u305F\u3089\u4F53\u304C\u8EFD\u304F\u306A\u3063\u305F","\u3042\u306E\u30D3\u30EB\u3001\u3055\u3063\u304D\u307E\u3067\u5144\u3067\u3057\u305F","\u305F\u3059\u3051\u3066\u3000\u305F\u306E\u3057\u3044\u3000\u305F\u3059\u3051\u3066","\u6BCD\u3055\u3093\u3001\u307C\u304F\u6A19\u8B58\u306B\u306A\u308B\u3088","\u7A7A\u304C\u56DB\u89D2\u3044\u3000\u7A7A\u304C\u56DB\u89D2\u3044\u3000\u7A7A\u304C\u56DB\u89D2\u3044","\u308F\u305F\u3057\u306E\u5EA7\u6A19\u3092\u8FD4\u3057\u3066\u304F\u3060\u3055\u3044","\uFF71\uFF71\uFF71\uFF71\uFF71\uFF71\uFF08\u8A33\uFF1A\u3053\u3093\u306B\u3061\u306F\uFF09","\u672C\u65E5\u306E\u30E9\u30C3\u30AD\u30FC\u30A2\u30A4\u30C6\u30E0\u306F\u300C\u5D29\u58CA\u300D","\u3044\u307E\u4F55\u30D5\u30EC\u30FC\u30E0\u76EE\u3067\u3059\u304B\uFF1F","\u30A4\u30B9\u306E\u3072\u3068\u3092\u4FE1\u3058\u308D","\u91CD\u529B\u306F\u4EFB\u610F\u3067\u3059","\u30DD\u30EA\u30B4\u30F3\u304C\u8DB3\u308A\u306A\u3044\u2026\u2026\u80A9\u306B\u2026\u2026","\u3053\u3053\u306F\u79C1\u306E\u5BB6\uFF08\u9053\u8DEF\uFF09\u3067\u3059","\u3046\u3069\u3093\u306F\u5263\u3088\u308A\u3082\u5F37\u3057","\u30AD\u30E3\u30E9\u5D29\u58CA\u3057\u307E\u3057\u305F\u3002\u518D\u8D77\u52D5\u3057\u3066\u304F\u3060\u3055\u3044","\u308F\u305F\u3057\u306FNPC\u3067\u306F\u3042\u308A\u307E\u305B\u3093\uFF08NPC\uFF09","\u30C6\u30AF\u30B9\u30C1\u30E3\u304C\u2026\u2026\u6BCD\u306E\u9854\u306E\u2026\u2026\u8AAD\u307F\u8FBC\u3081\u306A\u3044","\u6628\u65E5\u306E\u81EA\u5206\u306B\u8FFD\u3044\u8D8A\u3055\u308C\u305F","\u53F3\u8DB3\u304B\u3089\u5148\u306B\u751F\u307E\u308C\u307E\u3057\u305F","\u96FB\u6CE2\u30013\u672C\u7ACB\u3063\u3066\u307E\u3059\uFF08\u982D\u306B\uFF09","\u9283\u58F0\u306F\u5B9F\u8CEA\u3042\u3044\u3055\u3064","\u4F1A\u793E\u306B\u884C\u304F\u9014\u4E2D\u3067\u6982\u5FF5\u306B\u306A\u3063\u305F","\u3059\u307F\u307E\u305B\u3093\u3001\u3053\u3053\u306F\u4F55\u6B21\u5143\u3067\u3059\u304B","\u7D0D\u8C46\u3068\u548C\u89E3\u305B\u3088","\u3053\u306E\u8857\u3001\u6708\u66DC\u65E5\u306B\u9589\u3058\u8FBC\u3081\u3089\u308C\u3066\u308B","\u304A\u308C\u306E\u5F71\u304C\u304A\u308C\u3088\u308A\u5148\u306B\u5E30\u3063\u305F","\u8D70\u308B\u4EBA\u3001\u30BD\u30FC\u30BB\u30FC\u30B8\u3060\u3063\u305F\u6642\u4EE3\u3092\u5FD8\u308C\u308B\u306A","\u6B69\u9053\u306F\u98F2\u307F\u7269","\u5E02\u9577\u306F\u5B9F\u5728\u3057\u306A\u3044\u3002\u3067\u3082\u6012\u3063\u3066\u308B","\u30D3\u30EB\u304C\u6CE3\u3044\u3066\u308B\u3088\u3000\u30D3\u30EB\u304C","\u5B9A\u6642\u3067\u5E30\u308A\u305F\u3044\uFF083\u5E74\u76EE\uFF09","\u5EA7\u6A19(0,0)\u306B\u771F\u5B9F\u304C\u3042\u308B","\u3042\u306A\u305F\u306E\u5F8C\u308D\u306B\u3001\u3042\u306A\u305F\u306E\u524D\u304C\u3044\u307E\u3059","\u4FE1\u3058\u3066\u3001\u308F\u305F\u3057\u306F\u56DB\u89D2\u3058\u3083\u306A\u3044","\uFF8B\uFF9F\uFF70\uFF70\uFF70\uFF70\uFF08\u4FDD\u7559\u97F3\uFF09","\u6D17\u6FEF\u7269\u304C\u6982\u5FF5\u7684\u306B\u4E7E\u304B\u306A\u3044","\u5168\u90E8\u3046\u305D\u3002\u305F\u3076\u3093\u5168\u90E8\u307B\u3093\u3068","\u306D\u3048\u77E5\u3063\u3066\u308B\uFF1F\u8ECA\u306F\u9CF4\u304F","\u5F0A\u793E\u306F\u305F\u3060\u3044\u307E\u7206\u767A\u3057\u3066\u304A\u308A\u307E\u3059","\u5922\u306E\u4E2D\u3067\u3082\u7D0D\u671F\u3060\u3063\u305F","T\u5B57\u3067\u751F\u304D\u308B\u3068\u6C7A\u3081\u305F\u3093\u3060","\u9996\u304C\u56DE\u308A\u307E\u3059\uFF08\u7269\u7406\uFF09","\u3053\u306E\u4F1A\u8A71\u306F\u9332\u97F3\u3055\u308C\u3066\u3044\u307E\u305B\u3093\uFF08\u3055\u308C\u3066\u308B\uFF09","\u9053\u306B\u8FF7\u3063\u305F\u3002\u9053\u306E\u307B\u3046\u304C","\u304A\u306A\u304B\u3059\u3044\u305F\u3002\u6708\u305F\u3079\u305F\u3044"],Cg=["\u3042\u308A\u304C\u3068\u3046\u3054\u3056\u3044\u307E\u3059\uFF01\uFF01","\u52B4\u707D\uFF01\uFF01\uFF01","\u98DB\u3093\u3067\u308B\u3001\u308F\u305F\u3057\u98DB\u3093\u3067\u308B","\uFF71\uFF71\uFF70\uFF70\uFF70\uFF6F\uFF08\u6B53\u559C\uFF09","\u6709\u7D66\u6D88\u5316\u3057\u307E\u3059","\u5EA7\u6A19\u304C\u30FC\u30FC\u30FC","\u307E\u305F\u3053\u306E\u5C55\u958B","\u6BCD\u3055\u30FC\u30FC\u3093","\u91CD\u529B\u306B\u5ACC\u308F\u308C\u305F","\u7269\u7406\u6F14\u7B97\u3084\u3081\u3066","\u304A\u4E16\u8A71\u306B\u306A\u3063\u3066\u304A\u308A\u307E\u3059\uFF01\uFF01","\u6765\u4E16\u3067\u4F1A\u304A\u3046","\u4FDD\u967A\u306F\u2026\u2026\u304D\u304F\u306E\u304B\u2026\u2026","\u305F\u306E\u3057\u3044\uFF01\uFF01\uFF01\uFF08\u60B2\u9CF4\uFF09"],Gb=["\u7121\u50B7\u3067\u3059\uFF08\u5F53\u793E\u6BD4\uFF09","\u4F55\u4E8B\u3082\u306A\u304B\u3063\u305F\u3002\u3044\u3044\u306D\uFF1F","\u3044\u3044\u904B\u52D5\u306B\u306A\u3063\u305F","\u4ECA\u306E\u306F\u7DF4\u7FD2","\u30BB\u30FC\u30D6\u3057\u3066\u306A\u304B\u3063\u305F\u2026\u2026","\u305F\u3060\u3044\u307E\u5FA9\u65E7\u3057\u307E\u3057\u305F"],Vb=["\u30D3\u30EB\u300C\u5B9A\u6642\u306A\u306E\u3067\u5E30\u308A\u307E\u3059\u300D","\u30D3\u30EB\u304C\u571F\u306B\u9084\u308A\u307E\u3057\u305F","\u5EFA\u7BC9\u57FA\u6E96\u6CD5\u304C\u6CE3\u3044\u3066\u3044\u308B","\u56FA\u5B9A\u8CC7\u7523\u7A0E\u304C\u3001\u6D88\u3048\u305F\u2026\u2026","\u30D3\u30EB\u300C\u5B9F\u306F\u524D\u304B\u3089\u50BE\u3044\u3066\u305F\u300D","\u5D29\u58CA\u306F\u82B8\u8853\u3002\u82B8\u8853\u306F\u56FA\u5B9A\u8CC7\u7523","\u7BA1\u7406\u7D44\u5408\u306B\u9023\u7D61\u304C\u3044\u304D\u307E\u3057\u305F","\u30D3\u30EB\u306F\u661F\u306B\u306A\u308A\u307E\u3057\u305F\uFF08\u5730\u9762\uFF09"],su=["\u3010\u901F\u5831\u3011\u5E02\u9577\u3001\u672C\u65E5\u3082\u30D3\u30EB\u306B\u64EC\u614B","\u3010\u5929\u6C17\u3011\u5348\u5F8C\u304B\u3089\u3068\u3053\u308D\u306B\u3088\u308A\u8ECA","\u3010\u4EA4\u901A\u3011\u4E2D\u592E\u901A\u308A\u306F\u73FE\u5728\u3001\u5B58\u5728\u3092\u4E00\u6642\u505C\u6B62\u3057\u3066\u3044\u307E\u3059","\u3010\u7D4C\u6E08\u3011\u5D29\u58CA\u95A2\u9023\u682A\u304C\u5168\u9762\u9AD8","\u3010\u304A\u77E5\u3089\u305B\u3011\u91CD\u529B\u306F\u4E88\u544A\u306A\u304F\u5909\u66F4\u3055\u308C\u308B\u5834\u5408\u304C\u3042\u308A\u307E\u3059","\u3010\u8A02\u6B63\u3011\u6628\u65E5\u306E\u6708\u66DC\u65E5\u306F\u706B\u66DC\u65E5\u3067\u3057\u305F","\u3010\u901F\u5831\u3011\u30A4\u30B9\u306E\u3072\u3068\u3001\u7740\u5E2D\u306E\u307E\u307E\u56FD\u5883\u3092\u8D8A\u3048\u308B","\u3010\u751F\u6D3B\u3011\u6B69\u9053\u306E\u8CDE\u5473\u671F\u9650\u304C\u5207\u308C\u3066\u3044\u307E\u3059","\u3010\u79D1\u5B66\u3011\u4F4F\u4EBA\u306E8\u5272\u304C\u30DD\u30EA\u30B4\u30F3\u4E0D\u8DB3\u3068\u5224\u660E","\u3010\u30B9\u30DD\u30FC\u30C4\u3011\u5168\u65E5\u672CT\u5B57\u9078\u624B\u6A29\u3001\u5168\u54E1\u512A\u52DD","\u3010\u8B66\u5831\u3011\u96FB\u6CE2\u6FC3\u5EA6\u304C\u57FA\u6E96\u5024\u306E400\u500D\u3067\u3059\u3002\u305F\u306E\u3057\u3044","\u3010\u793E\u4F1A\u3011\u30BD\u30FC\u30BB\u30FC\u30B8\u3060\u3063\u305F\u904E\u53BB\u3092\u6301\u3064\u7537\u6027\u3001\u4F1A\u898B\u3078","\u3010\u5360\u3044\u3011\u672C\u65E5\u306E\u904B\u52E2\uFF1A\u7206\u767A","\u3010\u901F\u5831\u3011\u30BF\u30EF\u30FC\u3001\u8B1D\u7F6A\u306E\u6E96\u5099\u3092\u9032\u3081\u308B","\u3010\u4EA4\u901A\u3011\u8ECA\u306E\u96E8\u306B\u5099\u3048\u3066\u5098\uFF08\u9244\u677F\uFF09\u3092\u304A\u6301\u3061\u304F\u3060\u3055\u3044","\u3010\u6587\u5316\u3011\u9283\u58F0\u3092\u5B63\u8A9E\u306B\u8A8D\u5B9A","\u3010\u901F\u5831\u3011\u6708\u3001\u5F53\u5E02\u3078\u306E\u63A5\u8FD1\u3092\u300C\u6563\u6B69\u300D\u3068\u8AAC\u660E","\u3010\u98DF\u54C1\u3011\u30BD\u30FC\u30BB\u30FC\u30B8\u65CF\u3001\u8D70\u308B\u4EBA\u3060\u3063\u305F\u904E\u53BB\u3092\u516C\u8868","\u3010\u4EA4\u901A\u3011\u5927\u79FB\u52D5\u306E\u305F\u3081\u672C\u65E5\u306F\u5168\u7DDA\u30BD\u30FC\u30BB\u30FC\u30B8\u3067\u3059","\u3010\u4EBA\u4E8B\u3011\u300C\u4E0A\u306E\u8005\u300D\u306E\u624B\u3001\u8857\u306E\u4FEE\u6B63\u306B\u7740\u624B\uFF08\u60AA\u5316\uFF09","\u3010\u6C17\u8C61\u3011\u5185\u9678\u306B\u6D25\u6CE2\uFF08\u6982\u5FF5\uFF09\u3002\u30B5\u30FC\u30D5\u30A3\u30F3\u5354\u4F1A\u304C\u7DCA\u6025\u4F1A\u898B","\u3010\u304A\u8A6B\u3073\u3011\u3053\u306E\u30CB\u30E5\u30FC\u30B9\u306F\u8AAD\u307F\u8FBC\u307F\u4E2D\u3067\u3059","\u3010\u901F\u5831\u3011\u4F4F\u4EBA\u300C\u308F\u305F\u3057\u306FNPC\u3067\u306F\u306A\u3044\u300D\u3001NPC\u5354\u4F1A\u304C\u5426\u5B9A"],Wh=[[0,"\u307E\u3060\u4EBA\u9593"],[300,"\u6319\u52D5\u4E0D\u5BE9"],[1e3,"\u3084\u3084\u96FB\u6CE2"],[2500,"\u56DE\u89A7\u677F\u306B\u8F09\u308B"],[5e3,"\u5E02\u6C11\u306E\u6575\uFF08\u6982\u5FF5\uFF09"],[1e4,"\u6B69\u304F\u81EA\u7136\u707D\u5BB3"],[2e4,"\u753A\u5185\u4F1A\u3092\u6C38\u4E45\u8FFD\u653E"],[4e4,"\u7269\u7406\u6CD5\u5247\u3068\u7D76\u4EA4"],[8e4,"\u30D0\u30B0\u305D\u306E\u3082\u306E"],[15e4,"\u795E\uFF08\u30C7\u30D0\u30C3\u30B0\u524D\uFF09"],[3e5,"\u4F1D\u8AAC\uFF08\u672A\u691C\u8A3C\uFF09"],[6e5,"\u5B87\u5B99\u306E\u4ED5\u69D8\u5909\u66F4"]],dl=0,pl=0;try{pl=+localStorage.getItem("gc_best")||0}catch{}function Wt(n,e){let t=!H.quiet&&n>=25;for(n*=yt.mul,H.quiet?(n*=.2,e=null):(ui.cur===1&&(n*=1.5),H.fri&&(n*=2)),t&&(n*=sE()),H.chaos+=n,H.quiet||(H.heat=Math.min(6,(H.heat||0)+n/450)),e&&pt(e);dl+1<Wh.length&&H.chaos>=Wh[dl+1][0];)dl++,on(`\u79F0\u53F7\uFF1A${Wh[dl][1]}`,"\u304A\u3081\u3067\u3068\u3046\u3054\u3056\u3044\u307E\u3059\uFF08\uFF1F\uFF09"),Ti()}var yl=0;function on(n,e){let t=ue("eventBanner");t.innerHTML="";let i=document.createElement("b");i.textContent=n;let s=document.createElement("span");s.textContent=e||"",t.append(i,s),t.classList.add("on"),yl=3.2,lo(n,!0)}function Wb(){let n=su.slice().sort(()=>Math.random()-.5).slice(0,7),e=ue("tickerTxt");e.textContent=n.join("\u3000\u3000\u3000")+"\u3000\u3000\u3000",e.style.animation="none",e.offsetWidth,e.style.animation=""}function Xb(n,e,t){let i=Qe.userData.sky.material.uniforms;i.top.value.setHex(n),i.mid.value.setHex(e),i.bot.value.setHex(t),Qe.fog.color.setHex(t)}function Ig(n){let e=0;for(let t of sn){if(e>=n)break;t.mode!==0||Math.hypot(t.x-E.pos.x,t.z-E.pos.z)<90||(t.mode=2,t.x=E.pos.x+oe(-70,70),t.z=E.pos.z+oe(-70,70),t.y=60+Math.random()*120,t.vx=oe(-4,4),t.vz=oe(-4,4),t.vy=0,t.wx=oe(-5,5),t.wz=oe(-5,5),t.wy=oe(-3,3),e++)}}var mi=[{n:"\u91CD\u529B\u3055\u3093\u304C\u6709\u7D66\u3092\u53D6\u308A\u307E\u3057\u305F",s:"\u30B8\u30E3\u30F3\u30D7\u304C\u8EFD\u3044\u3002\u547D\u3082\u8EFD\u3044\u3002",d:18,on(){H.grav=5},off(){H.grav=26}},{n:"\u672C\u65E5\u306E\u5929\u6C17\uFF1A\u304F\u308B\u307E",s:"\u5098\uFF08\u9244\u677F\uFF09\u3092\u3054\u7528\u610F\u304F\u3060\u3055\u3044",d:12,on(){Ig(36)}},{n:"\u4F4F\u4EBA\u304C\u6210\u9577\u671F\u306B\u5165\u308A\u307E\u3057\u305F",s:"\u3067\u304B\u3044\u3002\u3053\u308F\u3044\u3002\u3067\u304B\u3044\u3002",d:16,on(){H.npcScale=3},off(){H.npcScale=1}},{n:"\u5168\u4F4F\u4EBA\u304C\u3042\u306A\u305F\u306B\u7528\u304C\u3042\u308A\u307E\u3059",s:"\u3054\u7528\u4EF6\u306F\u300C\u898B\u3064\u3081\u308B\u300D\u3067\u3059",d:16,on(){H.follow=!0},off(){H.follow=!1}},{n:"\u5F37\u5236\u30C0\u30F3\u30B9\u30BF\u30A4\u30E0",s:"\u8E0A\u308C\u3002\u7406\u7531\u306F\u306A\u3044\u3002",d:14,on(){H.dance=!0},off(){H.dance=!1}},{n:"\u8857\u304C\u547C\u5438\u3092\u306F\u3058\u3081\u307E\u3057\u305F",s:"\u3059\u30FC\u2026\u2026\u306F\u30FC\u2026\u2026\uFF08\u30D3\u30EB\uFF09",d:16,on(){H.breath=1},off(){H.breath=0;for(let n of op)n.scale.y=1}},{n:"\u7A7A\u306E\u8272\u3092\u9593\u9055\u3048\u307E\u3057\u305F",s:"\u62C5\u5F53\u8005\u306F\u73FE\u5728\u30BD\u30FC\u30BB\u30FC\u30B8\u3067\u3059",d:20,on(){let n=Mt([[408362,3791242,16121722],[3801136,16727972,8055295],[0,5898240,16722474],[16777215,16769658,8048895]]);H.skyHold=!0,Xb(n[0],n[1],n[2])},off(){H.skyHold=!1}},{n:"\u3042\u306A\u305F\u306E\u8DB3\u304C\u672C\u6C17\u3092\u51FA\u3057\u307E\u3057\u305F",s:"\u6642\u901F\u304C\u304A\u304B\u3057\u3044",d:14,on(){H.speedMul=2.8},off(){H.speedMul=1}},{n:"\u4F4F\u4EBA\u304C\u4E00\u6589\u306B\u96E2\u9678\u3057\u307E\u3059",s:"\u30B7\u30FC\u30C8\u30D9\u30EB\u30C8\u3092\u304A\u7DE0\u3081\u304F\u3060\u3055\u3044",d:6,on(){for(let n of jt)n.st===0&&(n.st=1,n.vx=oe(-3,3),n.vz=oe(-3,3),n.vy=14+Math.random()*16,n.wx=oe(-8,8),n.b=2);Mr()}},{n:"\u30D3\u30EB\u304C\u81EA\u4E3B\u7684\u306B\u9000\u8077\u3057\u307E\u3059",s:"\u304A\u4E16\u8A71\u306B\u306A\u308A\u307E\u3057\u305F\uFF08\u8F5F\u97F3\uFF09",d:8,on(){let n=0;for(yr(E.pos.x,E.pos.z,e=>{n<5&&!e.tower&&Math.random()<.5&&(Zt.push(e,99999),n++)});Zt.length;){let e=Zt.pop(),t=Zt.pop();Fn(t,e)}}}],Si=null,Md=22,jd=0;function Pg(n){Si&&Si.off&&Si.off(),Si=mi[n===void 0?Math.floor(Math.random()*mi.length):n],jd=Si.d,Si.on(),on(Si.n,Si.s),Vn(),ue("hudEvent").textContent="\u26A0 "+Si.n}var vd=0,Sd=0;function qb(n,e){if(Pb(n),Lb(n),Bb(n,e),e1(n,e),i1(n,e),s1(n),o1(n,e),h1(n,e),g1(n,e),M1(n,e),A1(n,e),R1(n,e),I1(n),N1(n,e),U1(n),K1(n,e),eE(n,e),iE(n),tE(n),kb(n),H.breath){let t=1+Math.sin(e*2.2)*.07;for(let i of op)i.scale.y=t}if(yl>0&&(yl-=n,yl<=0&&ue("eventBanner").classList.remove("on")),ct==="play"&&(Zb(n),Yb(),t1(n),E1(n),J1(n),rE(n),Si?(jd-=n,jd<=0&&(Si.off&&Si.off(),Si=null,Md=20+Math.random()*18,ue("hudEvent").textContent="")):(Md-=n,Md<=0&&Pg()),Sd-=n,Sd<=0&&(Sd=45,Wb()),vd-=n,vd<=0)){if(vd=.2,ue("chaos").textContent=`\u30AB\u30AA\u30B9\u5EA6 ${Math.floor(H.chaos).toLocaleString()}`,ue("rank").textContent=Wh[dl][1],ue("hudStat").textContent=`\u5D29\u58CA ${H.destroyed} \u68DF \u30FB \u3075\u3063\u3068\u3070\u3057 ${dr} \u4EBA`,H.chaos>pl){pl=H.chaos;try{localStorage.setItem("gc_best",String(Math.floor(pl)))}catch{}}ue("hudBest").textContent=`\u6700\u9AD8 ${Math.floor(pl).toLocaleString()} \u30FB \u96FB\u6CE2Lv.${yt.lv}`,ue("tCar").textContent=me.car||Y.ride||ns||O.ride?"\u964D\u308A\u308B":"\u4E57\u308B",k1()}}ue("tCar").addEventListener("pointerdown",n=>{n.stopPropagation(),ct==="play"&&Xs()});var bd=new ht,Ed=new ht;function El(n){let e=-(pn-.3)*1.15;Ed.set(-Math.sin(lt)*Math.cos(e),Math.sin(e),-Math.cos(lt)*Math.cos(e)),bd.set(E.pos.x,E.pos.y+1.25*Bn+sa,E.pos.z);let t=90;for(let i=3;i<90;i+=2)if(n.copy(bd).addScaledVector(Ed,i),n.y<.1||ts(n.x,n.y,n.z,0)){t=i;break}return n.copy(bd).addScaledVector(Ed,t)}var Nh=new ht;function Yb(){El(Nh).project($t);let n=ue("cross");if(Nh.z>1){n.style.display="none";return}n.style.display="block",n.style.transform=`translate(-50%,-50%) translate(${((Nh.x+1)/2*window.innerWidth).toFixed(1)}px,${((1-Nh.y)/2*window.innerHeight).toFixed(1)}px)`}var Lg=()=>(O.ride?Math.abs(O.v):Y.ride?Y.sp:me.car?Math.abs(me.v):Math.hypot(E.vel.x,E.vel.z))*3.6,Ng=0,j0=[{t:n=>`\u30D3\u30EB\u3092${n}\u68DF\u3001\u9000\u8077\u3055\u305B\u308D`,n:[2,3,5],time:45,get:()=>H.destroyed},{t:n=>`\u4F4F\u4EBA\u3092${n}\u4EBA\u3001\u96E2\u9678\u3055\u305B\u308D`,n:[8,15,25],time:35,get:()=>dr},{t:n=>`\u8ECA\u3092${n}\u53F0\u3001\u7A7A\u3078\u8FD4\u305B`,n:[3,5,8],time:40,get:()=>H.carBoom},{t:n=>`\u6642\u901F${n}km\u3092\u51FA\u305B\uFF08\u624B\u6BB5\u306F\u554F\u308F\u306A\u3044\uFF09`,n:[110,150,190],time:45,abs:!0,get:Lg},{t:n=>`\u30AB\u30AA\u30B9\u5EA6\u3092${n}\u7A3C\u3052\uFF08\u7A0E\u8FBC\uFF09`,n:[1500,3e3,6e3],time:40,get:()=>H.chaos},{t:n=>`\u2605\u3092${n}\u500B\u3001\u4FDD\u8B77\u3057\u308D`,n:[1,2],time:70,get:()=>vl},{t:n=>`\u5408\u8A08${n}\u79D2\u3001\u5730\u9762\u3068\u8DDD\u96E2\u3092\u7F6E\u3051`,n:[3,5,8],time:40,get:()=>Ng}],Kb=["\u304A\u984C\u30AF\u30EA\u30A2\uFF01\u3048\u3089\u3044\uFF01\u3053\u308F\u3044\uFF01","\u9054\u6210\u3002\u4E0A\u53F8\uFF08\u6982\u5FF5\uFF09\u3082\u559C\u3093\u3067\u3044\u307E\u3059","\u30AF\u30EA\u30A2\uFF01\u5831\u916C\u306F\u300C\u305F\u306E\u3057\u3044\u300D\u3067\u3059","\u3088\u304F\u3067\u304D\u307E\u3057\u305F\uFF08\u82B1\u4E38\uFF09\uFF08\u7206\u767A\uFF09"],$b=["\u304A\u984C\u5931\u6557\uFF08\u8AB0\u3082\u6012\u3063\u3066\u306A\u3044\uFF09","\u6642\u9593\u5207\u308C\u3002\u6642\u9593\u306E\u307B\u3046\u304C\u60AA\u3044","\u5931\u6557\u3002\u3067\u3082\u541B\u306F\u60AA\u304F\u306A\u3044\u3002\u8857\u304C\u60AA\u3044"],At={cur:null,base:0,goal:0,left:0,wait:8,combo:0,done:0};function Zb(n){(!E.onGround&&!me.car||me.car&&me.car.y>.4||Y.ride&&Y.y>6)&&(Ng+=n);let e=ue("mission");if(!At.cur){if(At.wait-=n,At.wait>0)return;let s=j0[Math.floor(Math.random()*j0.length)];At.cur=s,At.goal=s.n[Math.min(s.n.length-1,Math.floor(Math.random()*(1+At.done/3)))],At.base=s.abs?0:s.get(),At.left=s.time,on("\u304A\u984C\uFF1A"+s.t(At.goal),`\u5236\u9650\u6642\u9593 ${s.time}\u79D2`),Vn(),e.style.display="block"}let t=At.cur;At.left-=n;let i=Math.max(0,Math.floor(t.get()-At.base));if(i>=At.goal){At.combo++,At.done++;let s=600*At.combo;Wt(s),on(Mt(Kb),`+${s}\u3000\u30B3\u30F3\u30DC \xD7${At.combo}`),Ti(),At.cur=null,At.wait=7,e.style.display="none";return}if(At.left<=0){At.combo=0,on(Mt($b),"\u30B3\u30F3\u30DC\u304C\u6982\u5FF5\u306B\u9084\u308A\u307E\u3057\u305F"),At.cur=null,At.wait=9,e.style.display="none";return}e.textContent=`\u304A\u984C\uFF1A${t.t(At.goal)}\u3000${Math.min(i,At.goal)} / ${At.goal}\u3000\u6B8B\u308A${Math.ceil(At.left)}\u79D2${At.combo?"\u3000\u30B3\u30F3\u30DC\xD7"+At.combo:""}`}setInterval(()=>{if(ct!=="play")return;let n=xr.find(i=>i.got);if(!n)return;let e=Math.floor(Math.random()*(Ut+1)),t=oe(-de+20,de-20);Math.random()<.5?n.p.set(t,1.5,Hs(e)):n.p.set(Hs(e),1.5,t),n.got=!1},3e4);var jh=Ei?5:10,Qr=null,to=1,mn=[],Jb=["\u7740\u5E2D\u306E\u307E\u307E\u5931\u793C\u3057\u307E\u3059","\u30A4\u30B9\u306F\u8DB3\u3067\u3059","\u7ACB\u3063\u305F\u3089\u8CA0\u3051\u3060\u3068\u601D\u3063\u3066\u3044\u308B","\u3059\u30FC\u30FC\u30FC\u30FC\u3063\uFF08\u79FB\u52D5\u97F3\uFF09","\u6211\u3005\u306F\u5EA7\u3063\u3066\u3044\u308B\u3002\u3042\u306A\u305F\u306F\uFF1F","\u5217\u3092\u4E71\u3059\u306A\uFF08\u5EA7\u308C\uFF09","\u3053\u306E\u30A4\u30B9\u3001\u308F\u305F\u3057\u304B\u3089\u751F\u3048\u3066\u307E\u3059","\u5EA7\u6A19\u3054\u3068\u5EA7\u3063\u3066\u307E\u3059"],jb=["\u6B62\u307E\u308A\u306A\u3055\u3044\uFF08\u6982\u5FF5\u7684\u306B\uFF09","\u8077\u52D9\u8CEA\u554F\u3067\u3059\u3002\u3042\u306A\u305F\u306F\u4F55\u89D2\u5F62\u3067\u3059\u304B","\u902E\u6355\u3057\u307E\u3059\uFF08\u6C17\u6301\u3061\u306E\u4E0A\u3067\uFF09","\u30D4\u30FC\u30DD\u30FC\uFF08\u53E3\u3067\u8A00\u3063\u3066\u308B\uFF09","\u514D\u8A31\u8A3C\u3068\u5EA7\u6A19\u3092\u898B\u305B\u306A\u3055\u3044","\u516C\u52D9\u57F7\u884C\u59A8\u5BB3\uFF08\u516C\u52D9\u306F\u672A\u5B9A\uFF09","\u7F72\u307E\u3067\u6765\u3044\u3002\u7F72\u306F\u306A\u3044"];function Qb(){let n=E.seatMesh&&E.seatMesh.children&&E.seatMesh.children[0];if(!n||!n.isMesh)return!1;Qr=new fn(n.geometry,n.material,jh),Qr.frustumCulled=!1,Qr.castShadow=!0,Qe.add(Qr);for(let e=0;e<jh;e++)mn.push({k:e,x:E.pos.x+30+e*2.6,y:0,z:E.pos.z+40,yaw:0,st:0,vx:0,vy:0,vz:0,rx:0,rz:0,wx:0,wz:0,t:0,sc:1,ty:0});return!0}function ys(n,e,t,i){n.st!==1&&(n.st=1,n.vx=e,n.vy=t,n.vz=i,n.wx=oe(-9,9),n.wz=oe(-9,9),H.chairHit++,Wt(80),Math.random()<.6&&Jt(n,Mt(["\u5EA7\u3063\u305F\u307E\u307E\u98DB\u3093\u3067\u307E\u3059","\u30A4\u30B9\u3054\u3068\u3044\u3063\u305F","\u7740\u5E2D\u7387100%\u3092\u7DAD\u6301","\u7A7A\u3067\u3082\u5EA7\u308B"]),2.4),Mr())}function Q0(n,e,t,i,s,r){let a=e-n.x,o=t-n.z,l=Math.hypot(a,o);if(l>.01&&(n.yaw=Math.atan2(a,o)),l<=s)return;let c=Math.min(l-s,i*r),h=n.x+a/l*c,u=n.z+o/l*c;ts(h,1,u,.5)?ts(h,1,n.z,.5)?ts(n.x,1,u,.5)?(n.x+=(Math.random()-.5)*.4,n.z+=(Math.random()-.5)*.4):n.z=u:n.x=h:(n.x=h,n.z=u)}var Td=3;function e1(n,e){if(!Qr&&(!E.seatMesh||!Qb()))return;let t=E.pos.x,i=E.pos.z;Td-=n;for(let s=0;s<jh;s++){let r=mn[s];if(r.st===1)r.vy-=H.grav*n,r.x+=r.vx*n,r.y+=r.vy*n,r.z+=r.vz*n,r.rx+=r.wx*n,r.rz+=r.wz*n,r.bomb&&oE(r,n),r.y<=0&&r.vy<0&&(r.y=0,r.vy<-6?(r.vy*=-.4,r.vx*=.6,r.vz*=.6):(r.st=2,r.t=2));else if(r.st===2)r.t-=n,r.rx*=.9,r.rz*=.9,r.t<=0&&(r.st=0,r.rx=r.rz=0);else{let o=Math.hypot(t-r.x,i-r.z);if(o>170){let l=Math.random()*6.283;r.x=t+Math.cos(l)*60,r.z=i+Math.sin(l)*60}s===0||mn[s-1].st!==0?Q0(r,t,i,o>40?16:6.5,4.5,n):Q0(r,mn[s-1].x,mn[s-1].z,18,2.3*to,n),r.y=Gi(r.x,r.z),me.car&&Math.abs(me.v)>3&&Math.hypot(me.car.x-r.x,me.car.z-r.z)<2.2&&ys(r,Math.sin(me.car.yaw)*me.v*.8,9+Math.random()*6,Math.cos(me.car.yaw)*me.v*.8)}r.sc=to;let a=.82*to;qt.position.set(r.x,r.y+.95*a+(r.st===0?Math.sin(e*9+s)*.015:.2),r.z),qt.rotation.set(r.rx,r.yaw,r.rz),qt.scale.setScalar(a),qt.updateMatrix(),Qr.setMatrixAt(s,qt.matrix)}if(qt.scale.setScalar(1),Qr.instanceMatrix.needsUpdate=!0,Td<=0&&ct==="play"){Td=4+Math.random()*5;let s=mn[Math.floor(Math.random()*jh)];s.st===0&&Math.hypot(t-s.x,i-s.z)<30&&Jt(s,Mt(Jb),3)}}mi.push({n:"\u30A4\u30B9\u306E\u3072\u3068\u304C\u80B2\u3061\u307E\u3057\u305F",s:"\u5EA7\u9AD8\u304C\u3001\u30D3\u30EB",d:16,on(){to=3.2},off(){to=1}},{n:"\u8B66\u5BDF\uFF08\u6982\u5FF5\uFF09\u304C\u672C\u6C17\u3092\u51FA\u3057\u307E\u3057\u305F",s:"\u5168\u54E1T\u5B57\u3067\u6765\u307E\u3059",d:18,on(){H.heat=6},off(){}});H.heat=0;var wd=0;function t1(n){H.heat=Math.max(0,Math.min(6,H.heat-n*.045));let e=Math.min(5,Math.floor(H.heat));if(wd-=n,e&&wd<=0){wd=1.2;let t=0;for(let i of jt)i.ty===12&&i.st===0&&t++;if(t<e*3){let i=jt[Math.floor(Math.random()*is)];i.ty!==12&&i.st===0&&Math.hypot(i.x-E.pos.x,i.z-E.pos.z)>30&&(Zd=!0,Gh(i,!1),Zd=!1)}}ue("wanted").textContent=e?"\u6307\u540D\u624B\u914D "+"\u2605".repeat(e)+"\u2606".repeat(5-e):""}function ru(n){let e=new Ft;for(let[i,s,r,a,o,l,c]of n.parts){let h=new Ne(new vt(i,s,r),typeof c=="number"?Tg[c]:new ft({color:c}));h.position.set(a,o,l),h.castShadow=!0,e.add(h)}let t=new St;t.position.set(0,.06,n.muz),e.add(t),n.mesh=e,n.muzzle=t}function Dg(n,e){for(let t of jt)t.st===0&&Math.hypot(t.x-n.x,t.z-n.z)<e&&di(t,oe(-2,2),15+Math.random()*12,oe(-2,2));for(let t of sn)t.mode!==1&&t.mode!==2&&Math.hypot(t.x-n.x,t.z-n.z)<e&&(Ws(t,0,0,!0),t.vy=16+Math.random()*10);for(let t of mn)t.st!==1&&Math.hypot(t.x-n.x,t.z-n.z)<e&&ys(t,oe(-2,2),18,oe(-2,2));!me.car&&Math.hypot(E.pos.x-n.x,E.pos.z-n.z)<e*.6&&(E.vy=17,E.onGround=!1),Ot(n,e*.5,10124543,.7),Ot(n,e*.25,16777215,.4),Vn()}var pr=[],eg=new li(1,20,14);function n1(n){let e=pr.find(t=>t.t<=0);if(!e){if(pr.length>=3)return;let t=new Ne(eg,new ft({color:0})),i=new Ne(eg,new ft({color:10502399,transparent:!0,opacity:.35,blending:fs,depthWrite:!1,side:Ln}));i.scale.setScalar(1.6),t.add(i),Qe.add(t),e={m:t,t:0,p:new ht},pr.push(e)}e.p.copy(n),e.p.y=Math.max(6,n.y+5),e.t=4.5,e.m.visible=!0,e.m.position.copy(e.p),on("\u30D6\u30E9\u30C3\u30AF\u30DB\u30FC\u30EB\u3001\u958B\u5E97","\u5438\u3044\u8FBC\u307F\u653E\u984C\uFF084.5\u79D2\uFF09"),gn(.5)}function no(n,e,t){let i=e.p.x-n.x,s=e.p.y-n.y,r=e.p.z-n.z,a=Math.hypot(i,s,r)||1;return n.vx=i/a*t,n.vy=s/a*t,n.vz=r/a*t,a}function i1(n,e){for(let t of pr){if(t.t<=0)continue;t.t-=n;let i=34,s=2+(4.5-t.t)*.9+Math.sin(e*20)*.2;t.m.scale.setScalar(s),t.m.rotation.y+=n*5;for(let r of jt)r.st!==2&&Math.hypot(r.x-t.p.x,r.z-t.p.z)<i&&(r.st===0&&di(r,0,6,0),no(r,t,16),r.b=0);for(let r of sn)r.mode!==1&&Math.hypot(r.x-t.p.x,r.z-t.p.z)<i&&(r.mode!==2&&Ws(r,0,0,!0),no(r,t,18));for(let r of mn)Math.hypot(r.x-t.p.x,r.z-t.p.z)<i&&(r.st!==1&&ys(r,0,6,0),no(r,t,16));if(!me.car){let r=t.p.x-E.pos.x,a=t.p.z-E.pos.z,o=Math.hypot(r,a);o<i&&o>1&&(E.vel.x+=r/o*26*n,E.vel.z+=a/o*26*n)}for(Math.random()<n*4&&yr(t.p.x,t.p.z,r=>{let a=Math.max(r.x0,Math.min(t.p.x,r.x1)),o=Math.max(r.z0,Math.min(t.p.z,r.z1));Math.hypot(t.p.x-a,t.p.z-o)<22&&Zt.push(r,9)});Zt.length;){let r=Zt.pop(),a=Zt.pop();Fn(a,r)}He=Math.max(He,.12),t.t<=0&&(t.m.visible=!1,Ot(t.p,16,10502399,.7),Ot(t.p,9,16777215,.4),Jn(t.p.x,2,t.p.z,22,90),Wt(400,"\u30D6\u30E9\u30C3\u30AF\u30DB\u30FC\u30EB\u300C\u3054\u3061\u305D\u3046\u3055\u307E\u3067\u3057\u305F\u300D"))}}var pp=[],Qh=0,Xh=0;for(let n=0;n<6;n++){let e=new Ne(new Or(3.2,1),new ft({color:16742954}));e.visible=!1,Qe.add(e),pp.push({m:e,v:new ht,on:!1})}function Ug(){let n=pp.find(e=>!e.on);n&&(n.on=!0,n.m.visible=!0,n.m.position.set(E.pos.x+oe(-100,100),240,E.pos.z+oe(-100,100)),n.v.set(oe(-18,18),-85,oe(-18,18)))}function s1(n){Qh>0&&(Xh-=n,Xh<=0&&(Xh=Qh,Ug()));for(let e of pp){if(!e.on)continue;let t=e.m.position;t.addScaledVector(e.v,n),e.m.rotation.x+=n*4,e.m.rotation.z+=n*3,Math.random()<n*25&&Ot(t,3.5,16756832,.35),(t.y<=2||Gn(t.x,t.y,t.z,1))&&(e.on=!1,e.m.visible=!1,$n.set(t.x,Math.max(2,t.y),t.z),Ot($n,14,16747056,.6),Ot($n,8,16771488,.4),Jn(t.x,Math.max(1,t.y),t.z,20,130),Wt(100))}}mi.push({n:"\u7A7A\u304B\u3089\u8ACB\u6C42\u66F8\uFF08\u9695\u77F3\uFF09\u304C\u5C4A\u304D\u307E\u3059",s:"\u304A\u652F\u6255\u3044\u306F\u7206\u767A\u3067",d:15,on(){Qh=1,Xh=0},off(){Qh=0}});{let n=[{n:"\u91CD\u529B\u9283",rate:.55,auto:!1,speed:75,spread:0,pel:1,plasma:!0,snd:[150,.4,0],c:10124543,dmg:0,parts:[[.09,.09,.45,0,.06,.12,3],[.16,.04,.16,0,.06,.42,10124543],[.04,.16,.16,0,.06,.42,10124543],[.05,.12,.06,0,-.05,0,1]],muz:.55,onHit(e){Dg(e,15)}},{n:"\u4F4F\u4EBA\u5C04\u51FA\u7832",rate:.17,auto:!0,speed:1,spread:0,pel:1,snd:[420,.16,.6],c:16747216,dmg:0,parts:[[.2,.2,.7,0,.1,.2,2],[.26,.26,.08,0,.1,.56,16747216],[.05,.12,.06,0,-.04,0,1]],muz:.65,shoot(e,t){for(let i=0;i<20;i++){let s=jt[Math.floor(Math.random()*is)];if(!(s.st!==0||s.ty===4)){s.x=e.x+t.x*1.5,s.y=e.y-.9*s.sc,s.z=e.z+t.z*1.5,di(s,t.x*46,t.y*46+3,t.z*46),s.bullet=!0;return}}}},{n:"\u30D6\u30E9\u30C3\u30AF\u30DB\u30FC\u30EB\u7832",rate:2.4,auto:!1,speed:42,spread:0,pel:1,plasma:!0,snd:[90,.7,.3],c:8003839,dmg:0,parts:[[.12,.12,.6,0,.08,.15,0],[.2,.2,.2,0,.08,.5,0],[.24,.03,.24,0,.08,.5,10502399],[.05,.12,.06,0,-.03,0,1]],muz:.65,onHit(e){n1(e)}}];for(let e of n)ru(e),Dn.push(e)}var tg=["\u308F\u305F\u3057\u306F\u30D3\u30EB\u3067\u306F\u306A\u3044\u3002\u5E02\u9577\u3060\u3002\u30D3\u30EB\u3060\u304C","\u5E02\u6C11\u306E\u307F\u306A\u3055\u3093\u3001\u843D\u3061\u7740\u3044\u3066\u5D29\u58CA\u3057\u3066\u304F\u3060\u3055\u3044","\u5897\u7A0E\u3057\u307E\u3059\uFF08\u7269\u7406\uFF09","\u516C\u7D04\uFF1A\u5168\u90E8\u3053\u308F\u3059\u3002\u5168\u90E8\u306A\u304A\u3059\u3002\u5168\u90E8\u3053\u308F\u3059","\u907A\u61BE\u306E\u610F\uFF08\u30B9\u30C8\u30F3\u30D7\uFF09","\u3053\u306E\u8857\u306F\u308F\u305F\u3057\u3060\u3002\u3064\u307E\u308A\u308F\u305F\u3057\u306F\u6E0B\u6EDE\u3060","\u8A18\u8005\u4F1A\u898B\u3092\u3072\u3089\u304D\u307E\u3059\uFF08\u8DB3\u3067\uFF09","\u6483\u3064\u306A\u3002\u56FA\u5B9A\u8CC7\u7523\u3060\u305E","\u7A93\u304B\u3089\u3042\u306A\u305F\u3092\u898B\u3066\u3044\u307E\u3059\u3002\u5168\u90E8\u306E\u7A93\u304B\u3089"],se={on:!1,x:0,y:0,z:0,yaw:0,hp:0,max:0,gen:0,t:55,stompT:3,crushT:0,talkT:2,flash:0,dying:0,ph:0,sc:27,ty:0,st:0,grp:null};function r1(){let n=new Ft,e=Ml.office.clone();e.vertexColors=!1,e.color.setHex(16771544);let t=new vt(14,40,14);{let m=t.attributes.uv;for(let _=0;_<m.count;_++)m.setY(_,m.getY(_)*2.2)}let i=new Ne(t,e);i.position.y=34,i.castShadow=!0,n.add(i);let s=new dt({color:2762288,roughness:.8}),r=new vt(4.2,15,4.2).translate(0,-7.5,0),a=new vt(3,18,3).translate(0,-9,0),o=(m,_,p)=>{let g=new Ne(m,s);return g.position.set(_,p,0),g.castShadow=!0,n.add(g),g};se.legL=o(r,-3.6,15),se.legR=o(r,3.6,15),se.armL=o(a,-8.6,46),se.armR=o(a,8.6,46);let l=new ft({color:16777215}),c=new ft({color:0}),h=new ft({color:16722506});for(let m of[-3.2,3.2]){let _=new Ne(new vt(3.6,3.6,.4),l);_.position.set(m,46,7.1),n.add(_);let p=new Ne(new vt(1.4,1.4,.3),c);p.position.set(m,46,7.4),n.add(p),(se.pupils=se.pupils||[]).push(p)}se.mouth=new Ne(new vt(7,1.2,.4),h),se.mouth.position.set(0,39.5,7.1),n.add(se.mouth);let u=new Ne(new oi(4.5,4.5,7,12),s);u.position.y=58,n.add(u);let f=new Ne(new oi(7.5,7.5,.8,16),s);f.position.y=54.6,n.add(f);let d=new Ne(new vt(2.2,9,.4),h);d.position.set(0,30,7.1),n.add(d),se.body=i,se.bm=e,se.grp=n,n.visible=!1,Qe.add(n)}function Fg(){se.grp||r1();let n=Math.random()*6.283,[e,t]=ho(E.pos.x+Math.cos(n)*150,E.pos.z+Math.sin(n)*150);se.x=e,se.z=t,se.y=0,se.gen++,se.max=se.hp=500*Math.pow(1.45,se.gen-1),se.on=!0,se.dying=0,se.grp.visible=!0,se.grp.rotation.set(0,0,0),se.grp.position.set(e,0,t),on(`\u7B2C${se.gen}\u4EE3\u5E02\u9577\u3001\u51FA\u52E4`,"\u30D3\u30EB\u306B\u64EC\u614B\u3057\u3066\u3044\u307E\u3059\uFF08\u30D0\u30EC\u3066\u3044\u307E\u3059\uFF09"),gn(.8),He=Math.max(He,.5),ue("bossBar").style.display="block"}function a1(n,e){return!se.on||se.dying||Math.abs(n.x-se.x)>8||Math.abs(n.z-se.z)>8||n.y>62?!1:(ao(Math.max(1,e)),!0)}function ao(n){if(!(!se.on||se.dying)&&(se.hp-=n,se.flash=.12,se.hp<=0)){se.dying=.001;let e=Math.round(6e3*Math.pow(1.3,se.gen-1));Wt(e),on(`\u7B2C${se.gen}\u4EE3\u5E02\u9577\u3001\u8F9E\u4EFB\uFF08\u7206\u767A\uFF09`,`+${e.toLocaleString()}\u3000\u795D\u8CC0\u306E\u8ECA\u304C\u964D\u308A\u307E\u3059`),Il(se.x,4,se.z,40,9,50),gn(1),He=1.6,Ig(12),Ti()}}var Ad=0;function o1(n,e){if(ct!=="play")return;if(!se.on){se.t-=n,se.t<=0&&Fg();return}let t=se.grp,i=E.pos.x,s=E.pos.z;if(se.dying){se.dying+=n/3,t.rotation.x=se.dying*1.3,t.position.y=-se.dying*30,t.position.x=se.x+Math.sin(e*60)*.5,Math.random()<n*12&&($n.set(se.x+oe(-8,8),oe(2,40),se.z+oe(-8,8)),Ot($n,6,16756832,.5)),se.dying>=1&&(se.on=!1,t.visible=!1,se.t=70+Math.random()*40,ue("bossBar").style.display="none");return}let r=i-se.x,a=s-se.z,o=Math.hypot(r,a);se.yaw=Math.atan2(r,a);let l=Math.min(11,5+se.gen*.8)*(o>120?2.5:1);if(o>16&&(se.x+=r/o*l*n,se.z+=a/o*l*n,se.ph+=n*l*.35),se.crushT-=n,se.crushT<=0){se.crushT=.45;let h=Gn(se.x,3,se.z,7);h&&!h.tower&&Fn(h,90),Jn(se.x,1,se.z,9,0,!0)}se.stompT-=n,o<34&&se.stompT<=0&&(se.stompT=4.2,Jn(se.x,1,se.z,28,0),He=Math.max(He,.9),Ot($n.set(se.x,1,se.z),20,16773312,.5),me.car||(E.vy=14,E.onGround=!1,E.vel.x+=r/(o||1)*12,E.vel.z+=a/(o||1)*12),Jt(se,Mt(tg),3)),se.talkT-=n,se.talkT<=0&&o<140&&(se.talkT=5+Math.random()*4,Jt(se,Mt(tg),3.2)),me.car&&o<10&&Math.abs(me.v)>8&&(ao(Math.abs(me.v)*1.6),me.v*=-.5,He=Math.max(He,.6),gn(.4));for(let h of pr)h.t>0&&Math.hypot(h.p.x-se.x,h.p.z-se.z)<36&&ao(40*n);let c=Math.sin(se.ph);if(se.legL.rotation.x=c*.6,se.legR.rotation.x=-c*.6,se.armL.rotation.x=-c*.5,se.armR.rotation.x=c*.5,se.armL.rotation.z=-.15-(se.stompT>3.6?1.2:0),se.armR.rotation.z=.15+(se.stompT>3.6?1.2:0),se.mouth.scale.y=1+Math.abs(Math.sin(e*9))*(se.talkT>3?2.5:.2),t.position.set(se.x,Math.abs(Math.cos(se.ph))*1.2,se.z),t.rotation.y=se.yaw,se.flash>0?(se.flash-=n,se.bm.emissiveIntensity=4):se.bm.emissiveIntensity=1.15,Ad-=n,Ad<=0){Ad=.2;let h=Math.max(0,Math.round(se.hp/se.max*14));ue("bossBar").textContent=`\u7B2C${se.gen}\u4EE3\u5E02\u9577 ${"\u2588".repeat(h)}${"\u2591".repeat(14-h)} \u8DDD\u96E2${Math.round(o)}m`}}var Y={x:14,y:1.3,z:34,vx:0,vy:0,vz:0,sp:0,ride:!1,beam:!1,grp:new Ft,beamMesh:null,lights:null};{let n=new Ne(new li(3.4,24,12),new dt({color:12107980,roughness:.25,metalness:.9}));n.scale.y=.28,n.castShadow=!0,Y.grp.add(n);let e=new Ne(new li(1.5,16,10,0,6.283,0,1.6),new dt({color:8057087,roughness:.1,metalness:.3,transparent:!0,opacity:.6,emissive:1728624}));e.position.y=.5,Y.grp.add(e),Y.lights=new Ft;for(let t=0;t<10;t++){let i=new Ne(new li(.22,6,4),new ft({color:t%2?16730832:4915136})),s=t/10*6.283;i.position.set(Math.cos(s)*3.1,-.15,Math.sin(s)*3.1),Y.lights.add(i)}Y.grp.add(Y.lights),Y.beamMesh=new Ne(new oi(1.2,7,1,20,1,!0).translate(0,-.5,0),new ft({color:8060864,transparent:!0,opacity:.28,blending:fs,depthWrite:!1,side:Nn})),Y.beamMesh.visible=!1,Y.grp.add(Y.beamMesh),Y.grp.position.set(Y.x,Y.y,Y.z),Qe.add(Y.grp)}var l1=["UFO\u300C\u4E57\u308C\u3002\u7406\u7531\u306F\u805E\u304F\u306A\u300D","UFO\u3092\u547C\u3093\u3060\uFF08\u6765\u305F\uFF09\uFF08\u65E9\u3044\uFF09","UFO\u300C\u99D0\u8ECA\u5834\u4EE3\u306F\u6982\u5FF5\u3067\u6255\u3048\u300D"],ng=Xs;Xs=function(){if(Y.ride){Y.ride=!1,Y.beam=!1,E.group.visible=!0,E.pos.set(Y.x,Y.y-1.2,Y.z),E.vel.set(Y.vx,0,Y.vz),E.vy=2,E.onGround=!1,pt("UFO\u304B\u3089\u964D\u308A\u305F\uFF08\u843D\u3061\u3066\u308B\uFF09"),ue("tCar").classList.remove("on");return}if(me.car)return ng();if(Math.hypot(Y.x-E.pos.x,Y.z-E.pos.z)<9&&Math.abs(Y.y-E.pos.y)<40){Y.ride=!0,E.group.visible=!1,Vn(),on("UFO\u306B\u642D\u4E57","Space\uFF1A\u4E0A\u6607\u3000X\uFF1A\u4E0B\u964D\u3000\u6483\u3064\u30DC\u30BF\u30F3\uFF1A\u5438\u3044\u4E0A\u3052\u30D3\u30FC\u30E0"),ue("tCar").classList.add("on");return}if(Rg(6))return ng();Y.x=E.pos.x+Math.sin(E.facing)*5,Y.z=E.pos.z+Math.cos(E.facing)*5,Y.y=E.pos.y+14,Y.vx=Y.vz=0,Vn(),pt(Mt(l1))};function c1(n,e,t,i){let s=(i?70:34)*H.speedMul,r=-Math.sin(lt),a=-Math.cos(lt),o=Math.cos(lt),l=-Math.sin(lt),c=(r*t+o*e)*s,h=(a*t+l*e)*s;Y.vx+=(c-Y.vx)*Math.min(1,n*2.5),Y.vz+=(h-Y.vz)*Math.min(1,n*2.5);let u=(Xt.Space?1:0)-(Xt.KeyX||Xt.ControlLeft?1:0);Y.vy+=(u*22-Y.vy)*Math.min(1,n*3),Gs=!1,Y.x+=Y.vx*n,Y.y+=Y.vy*n,Y.z+=Y.vz*n,Y.y=Math.max(2.2,Math.min(330,Y.y)),ke.set(Y.x,Y.y,Y.z),Vs(ke,3.6),(ke.x!==Y.x||ke.z!==Y.z)&&(Y.vx*=.3,Y.vz*=.3,Y.x=ke.x,Y.z=ke.z),Y.x=Math.max(-de-200,Math.min(de+200,Y.x)),Y.z=Math.max(-de-200,Math.min(de+200,Y.z)),Y.sp=Math.hypot(Y.vx,Y.vz),E.pos.set(Y.x,Y.y,Y.z),E.vel.set(0,0,0),E.vy=0,E.onGround=!0,Y.sp>1&&(E.facing=Math.atan2(Y.vx,Y.vz)),Y.beam=_t.firing}var Dh={p:new ht};function h1(n,e){let t=Y.grp;if(!Y.ride){let i=Gi(Y.x,Y.z)+1.3+Math.sin(e*2)*.15;Y.y+=(i-Y.y)*Math.min(1,n*.8),Y.vx*=.9,Y.vz*=.9,Y.beam=!1}if(t.position.set(Y.x,Y.y,Y.z),t.rotation.z=-Y.vx*.008,t.rotation.x=Y.vz*.008,Y.lights.rotation.y+=n*3,Y.beamMesh.visible=Y.beam,Y.beam){let i=Y.y;Y.beamMesh.scale.set(1,i,1),Y.beamMesh.material.opacity=.2+Math.sin(e*30)*.08,Dh.p.set(Y.x,Y.y-1,Y.z);let s=7.5;for(let a of jt){if(a.st===2)continue;Math.hypot(a.x-Y.x,a.z-Y.z)<s&&a.y<Y.y&&(a.st===0&&di(a,0,5,0),no(a,Dh,15)<3&&(a.vx=oe(-25,25),a.vy=10,a.vz=oe(-25,25),a.x+=a.vx*.2,a.z+=a.vz*.2,Wt(40)),a.b=1)}for(let a of sn){if(a.mode===1)continue;Math.hypot(a.x-Y.x,a.z-Y.z)<s&&a.y<Y.y&&(a.mode!==2&&Ws(a,0,0,!0),no(a,Dh,14)<4&&(a.vx=oe(-30,30),a.vy=8,a.vz=oe(-30,30),a.x+=a.vx*.2,a.z+=a.vz*.2))}for(let a of mn)Math.hypot(a.x-Y.x,a.z-Y.z)<s&&a.y<Y.y&&(a.st!==1&&ys(a,0,5,0),no(a,Dh,15)<3&&(a.vx=oe(-25,25),a.vz=oe(-25,25),a.x+=a.vx*.2,a.z+=a.vz*.2));let r=Gn(Y.x,2,Y.z,3);r&&!r.tower&&Fn(r,45*n),se.on&&Math.hypot(se.x-Y.x,se.z-Y.z)<12&&ao(60*n)}}var eu=Ei?8:16,Hn=[],Tl=1,ea=!1,Rd=0,Cd=4,ns=null,sa=0;H.sgSmash=0;var u1=["\u308F\u305F\u3057\u306F\u8D70\u308B\u4EBA\u3067\u3059\uFF08\u30BD\u30FC\u30BB\u30FC\u30B8\uFF09","\u52A0\u5DE5\u3055\u308C\u307E\u3057\u305F","\u76AE\u304C\u30D1\u30EA\u30C3\u3068\u3057\u3066\u3044\u307E\u3059","\u624B\u8DB3\uFF1F\u3000\u6700\u521D\u304B\u3089\u306A\u304B\u3063\u305F\u304C\uFF1F","\u8D70\u308B\u4EBA\u3060\u3063\u305F\u8A18\u61B6\u304C\u3042\u308B\u2026\u2026\u3046\u3063\u3059\u3089","\u30DC\u30A4\u30EB\u3057\u306A\u3044\u3067","\u7C97\u633D\u304D\u3067\u3059\uFF08\u6027\u683C\u304C\uFF09","\u30E2\u30C7\u30EB\u306E\u8AAD\u307F\u8FBC\u307F\u306B\u5931\u6557\u3057\u305F\u8005\u306E\u672B\u8DEF","\u9B5A\u8089\u3058\u3083\u306A\u3044\u3002\u4FE1\u3058\u3066","\u30B1\u30C1\u30E3\u30C3\u30D7\u306F\u8840\u3067\u306F\u3042\u308A\u307E\u305B\u3093","\u8CDE\u5473\u671F\u9650\u306F\u6628\u65E5\u3067\u3059","\u8178\u8A70\u3081\u306E\u8A87\u308A\u3092\u5FD8\u308C\u308B\u306A"],f1=["\u30D1\u30EA\u30C3","\u4E2D\u8EAB\u304C\u51FA\u308B\uFF01\uFF01\uFF08\u51FA\u306A\u3044\uFF09","\u713C\u304B\u308C\u308B\u3088\u308A\u30DE\u30B7","\u30B8\u30E5\u30FC\u30B7\u30FC\u306B\u98DB\u3073\u307E\u3059","\u5F01\u5F53\u306B\u5165\u308A\u305F\u304B\u3063\u305F","\u76AE\u4E00\u679A\u3067\u3064\u306A\u304C\u3063\u3066\u307E\u3059"],d1=(()=>{let n=new La(.42,1.15,6,14).translate(0,.995,0),e=n.attributes.position;for(let r=0;r<e.count;r++)e.setZ(r,e.getZ(r)-Math.sin(e.getY(r)/1.99*Math.PI)*.22);let t=new li(.12,8,6).translate(0,2.02,0),i=new li(.12,8,6).translate(0,-.03,0),s=wh([n,t,i]);return s.computeVertexNormals(),s})(),oo=new fn(d1,new dt({color:16777215,roughness:.32,metalness:.05}),eu);oo.frustumCulled=!1;oo.castShadow=!0;Qe.add(oo);function Qd(n,e){let t=Math.random()*6.283,i=e?18+Math.random()*90:70+Math.random()*70,[s,r]=ho(E.pos.x+Math.cos(t)*i,E.pos.z+Math.sin(t)*i);n.x=s,n.z=r,n.y=0,n.st=0,n.rx=0,n.yaw=Math.floor(Math.random()*4)*Math.PI/2,n.sp=7+Math.random()*6,n.t=2+Math.random()*4}{let n=[12866106,14182730,15769744,9058850,15249546,12075052],e=new De;for(let t=0;t<eu;t++)Hn.push({k:t,x:0,y:0,z:0,vx:0,vy:0,vz:0,yaw:0,st:0,t:0,ph:Math.random()*6,rx:0,wx:0,sp:8,sc:.95+Math.random()*.5,ty:0}),e.setHex(n[t%n.length]),oo.setColorAt(t,e)}var ig=!1;function ks(n,e,t,i){n.st!==1&&(n.st=1,n.vx=e,n.vy=t,n.vz=i,n.wx=oe(-13,13),H.sgHit++,Wt(60),Math.random()<.7&&Jt(n,Mt(f1),2.4),Mr())}function p1(n,e){for(let t of Hn){if(t.st===1||t.st===3)continue;let i=t.sc*Tl;if(Math.abs(n.x-t.x)<.6*i+.15&&Math.abs(n.z-t.z)<.6*i+.15&&n.y>t.y&&n.y<t.y+2.1*i){let s=e.length()||1;return ks(t,e.x/s*11,9+Math.random()*8,e.z/s*11),!0}}return!1}function m1(n,e,t){if(!ea)for(let i of Hn){if(i.st===1||i.st===3)continue;let s=i.x-n,r=i.z-e,a=Math.hypot(s,r);a<t+1&&ks(i,s/(a||1)*10,10+Math.random()*9,r/(a||1)*10)}}function g1(n,e){if(!ig){ig=!0;for(let a of Hn)Qd(a,!0)}let t=E.pos.x,i=E.pos.z,s=!me.car&&!Y.ride&&!O.ride,r=s?Math.hypot(E.vel.x,E.vel.z):0;Rd-=n,Cd-=n;for(let a=0;a<eu;a++){let o=Hn[a],l=o.sc*Tl*(o.st===3?1.5:1),c=0,h=o.rx,u=0;if(o.st===3){if(Y.ride||me.car){Og();continue}let f=r,d=Math.sin(E.facing),m=Math.cos(E.facing);if(o.x=E.pos.x,o.z=E.pos.z,o.y=E.pos.y,o.yaw=E.facing,o.ph+=n*(4+f*1.1),c=E.onGround?Math.abs(Math.sin(o.ph))*(f>1?.5:.06)*l:0,h=Math.min(.45,f*.022),u=Math.sin(o.ph)*.1,sa=1.9*l+c,E.group.position.y=E.pos.y+sa,f>5){let _=.9*l+.4;for(let p of jt)p.st===0&&Math.abs(p.x-o.x)<_&&Math.abs(p.z-o.z)<_&&di(p,d*f+oe(-3,3),8+Math.random()*7,m*f+oe(-3,3));for(let p of sn)(p.mode===0||p.mode===3)&&Math.abs(p.x-o.x)<_+1.6&&Math.abs(p.z-o.z)<_+1.6&&Ws(p,d*10,m*10);for(let p of mn)p.st!==1&&Math.hypot(p.x-o.x,p.z-o.z)<_+.5&&ys(p,d*f*.8,10,m*f*.8);for(let p of Hn)p!==o&&p.st!==1&&Math.hypot(p.x-o.x,p.z-o.z)<_+.6*p.sc&&ks(p,d*f,10,m*f);for(yr(o.x,o.z,p=>{if(p.tower||p.dead||o.y>p.h)return;let g=Math.max(p.x0,Math.min(o.x,p.x1)),y=Math.max(p.z0,Math.min(o.z,p.z1));Math.hypot(o.x-g,o.z-y)<_+.6&&Zt.push(p,f*6*n)});Zt.length;){let p=Zt.pop(),g=Zt.pop();g.dead||(Fn(g,p),He=Math.max(He,.15),g.dead&&(H.sgSmash++,Jt(o,Mt(["\u3054\u3061\u305D\u3046\u3055\u307E\u3067\u3057\u305F","\u30D3\u30EB\u306F\u98F2\u307F\u7269","\u8178\u8A70\u3081\u306E\u529B\u3092\u601D\u3044\u77E5\u308C"]),2.2)))}}}else if(o.st===1)o.vy-=H.grav*n,o.x+=o.vx*n,o.y+=o.vy*n,o.z+=o.vz*n,o.rx+=o.wx*n,h=o.rx,o.shot>0&&B1(o,n),o.y<=0&&o.vy<0&&(o.y=0,o.vy<-7?(o.vy*=-.5,o.vx*=.7,o.vz*=.7):(o.st=2,o.t=1.5+Math.random()*2));else if(o.st===2)o.t-=n,h=Math.PI/2,c=.4*l,o.yaw+=n*2,o.t<=0&&(o.st=0,o.rx=0);else{let f=t-o.x,d=i-o.z,m=Math.hypot(f,d);if(m>200&&!ea){Qd(o,!1);continue}let _=o.sp;o.t-=n,ea?(_=21,o.t<=0&&(o.yaw=Math.atan2(f,d)+oe(-.25,.25),o.t=m<14?2.2:.4)):o.t<=0&&(o.t=2+Math.random()*5,o.yaw+=Mt([0,0,Math.PI/2,-Math.PI/2,Math.PI]));let p=o.x+Math.sin(o.yaw)*_*n,g=o.z+Math.cos(o.yaw)*_*n;if(ea){o.x=p,o.z=g;let S=Gn(o.x,1,o.z,.5*l);S&&!S.tower&&Fn(S,240*n)}else Math.abs(p)>de-3||Math.abs(g)>de-3||ts(p,1,g,.5)?(o.yaw+=Math.random()<.5?Math.PI/2:-Math.PI/2,ts(o.x,1,o.z,0)&&ks(o,oe(-6,6),18,oe(-6,6))):(o.x=p,o.z=g);o.y=Gi(o.x,o.z),o.ph+=n*_*1.5,c=Math.abs(Math.sin(o.ph))*.55*l,h=.28,u=Math.sin(o.ph)*.22;let y=.75*l;for(let S of jt)S.st!==0||Math.abs(S.x-o.x)>y||Math.abs(S.z-o.z)>y||(S.st=1,S.vx=Math.sin(o.yaw)*_*.8+oe(-3,3),S.vy=7+Math.random()*6,S.vz=Math.cos(o.yaw)*_*.8+oe(-3,3),S.wx=oe(-14,14),S.b=2,Math.random()<.15&&Jt(S,Mt(Cg),2));o.g>0?o.g-=n:m<.6+.55*l&&Math.abs(E.pos.y-o.y)<2.2*l&&(me.car?Math.abs(me.v)>3&&ks(o,Math.sin(me.car.yaw)*me.v*.9,10+Math.random()*6,Math.cos(me.car.yaw)*me.v*.9):s&&r>9&&!ea?ks(o,E.vel.x,9+Math.random()*5,E.vel.z):s&&Rd<=0&&(Rd=1.2,E.vy=10+l*2,E.onGround=!1,E.vel.x+=Math.sin(o.yaw)*_,E.vel.z+=Math.cos(o.yaw)*_,He=Math.max(He,.4),Mr(),pt(Mt(["\u30BD\u30FC\u30BB\u30FC\u30B8\u306B\u8F62\u304B\u308C\u305F\uFF08\u52A0\u5DE5\u3055\u308C\u305F\uFF09","\u30BD\u30FC\u30BB\u30FC\u30B8\u300C\u524D\u3092\u898B\u3066\u6B69\u3051\uFF08\u304A\u524D\u304C\uFF09\u300D","\u8178\u8A70\u3081\u306E\u4F53\u5F53\u305F\u308A"]))))}qt.position.set(o.x,o.y+c,o.z),qt.rotation.set(h,o.yaw,u),qt.scale.setScalar(l),qt.updateMatrix(),oo.setMatrixAt(a,qt.matrix)}if(qt.scale.setScalar(1),oo.instanceMatrix.needsUpdate=!0,Cd<=0&&ct==="play"){Cd=3+Math.random()*4;let a=Hn[Math.floor(Math.random()*eu)];a.st===0&&Math.hypot(t-a.x,i-a.z)<34&&Jt(a,Mt(u1),3)}}function Og(){let n=ns;n&&(ns=null,sa=0,n.st=0,n.g=1.5,n.t=2,n.rx=0,n.y=Gi(n.x,n.z),n.sp=7+Math.random()*6,ue("tCar").classList.remove("on"))}var x1=Xs;Xs=function(){if(ns){Og(),E.vy=7,E.onGround=!1,pt("\u30BD\u30FC\u30BB\u30FC\u30B8\u304B\u3089\u964D\u308A\u305F\uFF08\u53CB\u60C5\u306F\u6B8B\u3063\u305F\uFF09");return}if(!Y.ride&&!me.car){let n=null,e=3.4;for(let t of Hn){if(t.st===1)continue;let i=Math.hypot(t.x-E.pos.x,t.z-E.pos.z)-.5*t.sc*Tl;i<e&&Math.abs(t.y-E.pos.y)<5&&(e=i,n=t)}if(n){ns=n,n.st=3,n.rx=0,ue("tCar").classList.add("on"),Mr(),on("\u30BD\u30FC\u30BB\u30FC\u30B8\u306B\u9A0E\u4E57","\u30C0\u30C3\u30B7\u30E5\u3067\u7A81\u9032\u3002\u30D3\u30EB\u306F\u4F53\u5F53\u305F\u308A\u3067\u58CA\u305B\u307E\u3059"),Jt(n,Mt(["\u4E57\u308B\u306A\uFF08\u4E57\u3063\u3066\u3044\u3044\uFF09","\u91CD\u3044\u3002\u6982\u5FF5\u304C\u91CD\u3044","\u8D70\u308B\u4EBA\u306E\u4E0A\u306B\u8D70\u308B\u4EBA\u304C","\u978D\u306F\u3042\u308A\u307E\u305B\u3093"]),2.6);return}}return x1()};mi.push({n:"\u30BD\u30FC\u30BB\u30FC\u30B8\u306E\u5927\u79FB\u52D5",s:"\u5143\u30FB\u8D70\u308B\u4EBA\u305F\u3061\u304C\u901A\u308A\u307E\u3059\uFF08\u30D3\u30EB\u3054\u3068\uFF09",d:15,on(){ea=!0,Tl=2.6;let n=Math.random()*6.283;for(let e of Hn)e!==ns&&(e.st=0,e.rx=0,e.t=0,e.y=0,e.x=Math.max(-de+4,Math.min(de-4,E.pos.x+Math.cos(n)*95+oe(-16,16))),e.z=Math.max(-de+4,Math.min(de-4,E.pos.z+Math.sin(n)*95+oe(-16,16))));gn(.6)},off(){ea=!1,Tl=1;for(let n of Hn)n.st===0&&ts(n.x,1,n.z,.3)&&Qd(n,!1)}});var _1=["\u6708\u300C\u8FD1\u304F\u3067\u898B\u305F\u3044\u3063\u3066\u8A00\u3063\u305F\u3088\u306D\uFF1F\u300D","\u6708\u300C\u3055\u307F\u3057\u304B\u3063\u305F\u306E\u3067\u6765\u307E\u3057\u305F\u300D","\u6708\u300C\u3046\u3055\u304E\u306F\u89E3\u96C7\u3057\u307E\u3057\u305F\u300D","\u6708\u300C\u91CD\u529B\uFF1F\u3000\u3042\u308C\u306F\u79C1\u306E\u8DA3\u5473\u300D","\u6708\u300C\u3053\u306E\u8857\u3001\u4E38\u304F\u306A\u3044\u306D\u3002\u76F4\u3059\u306D\u300D","\u6708\u300C\u6E80\u3061\u305F\u308A\u6B20\u3051\u305F\u308A\u3001\u60C5\u7DD2\u304C\u300D","\u6708\u300C\u898B\u3066\u308B\u3088\u3002\u305A\u3063\u3068\u898B\u3066\u305F\u3088\u300D"],ae={ph:0,t:0,x:0,y:0,z:0,tx:0,tz:0,sx:0,sy:0,sz:0,hp:0,max:0,R:46,m:null,mat:null,talkT:0,flash:0,sc:0,ty:0,st:0,n:0,cp:null,assist:!0};{let n=document.createElement("canvas");n.width=512,n.height=256;let e=n.getContext("2d");e.fillStyle="#f3ecd0",e.fillRect(0,0,512,256);for(let s=0;s<46;s++){let r=4+Math.random()*20;e.fillStyle=`rgba(150,140,110,${.12+Math.random()*.2})`,e.beginPath(),e.arc(Math.random()*512,Math.random()*256,r,0,6.283),e.fill()}let t=128;e.fillStyle="#fff";for(let s of[-1,1])e.beginPath(),e.ellipse(t+s*30,104,17,26,0,0,6.283),e.fill();e.fillStyle="#141018";for(let s of[-1,1])e.beginPath(),e.arc(t+s*30,110,8,0,6.283),e.fill();e.strokeStyle="#a02040",e.lineWidth=7,e.lineCap="round",e.beginPath(),e.arc(t,140,36,.2,Math.PI-.2),e.stroke();let i=new Zi(n);i.colorSpace=Gt,ae.mat=new ft({map:i,fog:!1}),ae.m=new Ne(new li(1,40,24),ae.mat),ae.m.scale.setScalar(ae.R),ae.m.frustumCulled=!1,Qe.add(ae.m)}function ep(n){return n.set($t.position.x-480,620,$t.position.z-860)}var hr=new ht;function zg(){if(ae.ph!==0)return;ae.ph=1,ae.t=0,ae.n++,ae.max=ae.hp=200*Math.pow(1.35,ae.n-1),ep(hr),ae.sx=hr.x,ae.sy=hr.y,ae.sz=hr.z;let n=lt+Math.PI+oe(-.5,.5);ae.tx=Math.max(-de+50,Math.min(de-50,E.pos.x+Math.sin(n)*85)),ae.tz=Math.max(-de+50,Math.min(de-50,E.pos.z+Math.cos(n)*85)),ae.talkT=1.5,ae.assist=!0}function tp(){let n=ae.m.position;ae.ph=3,ae.t=0,ae.sx=n.x,ae.sy=n.y,ae.sz=n.z}function y1(n,e){if(ae.ph!==1&&ae.ph!==2)return!1;let t=ae.m.position;if(Math.hypot(n.x-t.x,n.y-t.y,n.z-t.z)>ae.R+.5)return!1;if(ae.hp-=Math.max(1,e),ae.flash=.1,ae.hp<=0&&ae.ph===1){tp(),H.moonRep++;let i=Math.round(3e3*Math.pow(1.25,ae.n-1));Wt(i),on("\u6708\u3092\u8FFD\u3044\u8FD4\u3057\u305F",`\u6708\u300C\u3044\u305F\u3044\u3002\u5E30\u308B\u3002\u899A\u3048\u3066\u308D\u300D\u3000+${i.toLocaleString()}`),Ti()}return!0}function M1(n,e){let t=ae.m,i=t.position;if(ae.flash>0?(ae.flash-=n,ae.mat.color.setHex(16744576)):ae.mat.color.setHex(16777215),ae.ph===0)ep(i);else if(ae.t+=n,ae.talkT-=n,ae.talkT<=0&&ae.ph<3&&(ae.talkT=3.5,Jt(ae,Mt(_1),3)),ae.ph===1){let r=Math.min(1,ae.t/13),a=r*r;if(i.set(ae.sx+(ae.tx-ae.sx)*r,ae.sy+(ae.R*.72-ae.sy)*a,ae.sz+(ae.tz-ae.sz)*r),He=Math.max(He,r*.25),r>=1&&(ae.ph=2,ae.t=0,Jn(ae.tx,1,ae.tz,62,420),Il(ae.tx,2,ae.tz,40,40,30),He=2,gn(1),Wt(1500),on("\u6708\u3001\u7740\u5730","\u6708\u300C\u304A\u3058\u3083\u307E\u3057\u307E\u3059\uFF08\u8F5F\u97F3\uFF09\u300D"),!me.car&&!Y.ride)){let o=E.pos.x-ae.tx,l=E.pos.z-ae.tz,c=Math.hypot(o,l)||1;E.vy=22,E.onGround=!1,E.vel.x+=o/c*24,E.vel.z+=l/c*24}}else if(ae.ph===2)i.y=ae.R*.72+Math.sin(ae.t*3)*1.2,Math.random()<n*1.5&&Jn(ae.tx,1,ae.tz,52,60,!0),ae.hp<=0?(tp(),H.moonRep++,Wt(2e3),on("\u6708\u304C\u9003\u3052\u305F","\u6708\u300C\u3053\u306E\u8857\u3001\u3053\u308F\u3044\u300D"),Ti()):ae.t>6&&(tp(),pt("\u6708\u300C\u6E80\u8DB3\u3057\u305F\u3002\u5E30\u308B\u300D"));else{let r=Math.min(1,ae.t/7),a=r*r*(3-2*r);ep(hr),i.set(ae.sx+(hr.x-ae.sx)*a,ae.sy+(hr.y-ae.sy)*a,ae.sz+(hr.z-ae.sz)*a),r>=1&&(ae.ph=0)}ae.x=i.x,ae.y=i.y-ae.R*.5,ae.z=i.z;let s=ae.ph===1&&ae.t>3||ae.ph===2;fi.id!==null&&(ae.assist=!1),s&&ae.assist?(ae.cp===null&&(ae.cp=pn),pn+=(-.17-pn)*Math.min(1,n*1.4)):!s&&ae.cp!==null&&(ae.assist&&(pn+=(ae.cp-pn)*Math.min(1,n*1.4)),(!ae.assist||Math.abs(pn-ae.cp)<.01)&&(ae.cp=null)),t.lookAt($t.position),t.rotateZ(Math.sin(e*.7)*.12)}mi.push({n:"\u6708\u304C\u8FD1\u3044\u3067\u3059",s:"\u6483\u3066\u3070\u5E30\u308A\u307E\u3059\u3002\u6483\u305F\u306A\u3044\u3068\u6765\u307E\u3059",d:21,on(){zg()},off(){}});var v1=["\u306B\u3087\u304D","\u30D3\u30EB\u300C\u547C\u3093\u3060\uFF1F\u300D","\u5EFA\u7BC9\u78BA\u8A8D\u3001\u7701\u7565","\u80B2\u3061\u3056\u304B\u308A","\u30D3\u30EB\u304C\u53CD\u6297\u671F\uFF08\u4E0A\u65B9\u5411\uFF09","\u56FA\u5B9A\u8CC7\u7523\u7A0E\u304C\u4F38\u3073\u3066\u3044\u307E\u3059","\u65E5\u7167\u6A29\u304C\u6B7B\u306B\u307E\u3057\u305F"];function mp(n,e){if(!n||n.tower||n.dead||n.growing||!n.acc)return!1;let t=n.f||1,i=(n.h-n.base)/t,s=Math.min(t*e,Math.max(t,300/i));return s<t*1.05?!1:(n.f=s,n.h=n.base+i*s,n.growing=!0,Jr.push({r:n,t:0,f0:t}),!0)}function S1(n){let e=0;for(let t of jr){let i=t.r;Math.hypot((i.x0+i.x1)/2-n.x,(i.z0+i.z1)/2-n.z)<34&&(t.t=Math.random()*.5,t.boost=!0,e++)}mp(Gn(n.x,Math.max(.5,n.y-.5),n.z,1.2),1.6)&&e++,Ot(n,5,7012250,.5),H.sprout+=e,e?(Wt(90*e,Mt(v1)),Vn()):pt("\u751F\u3084\u3059\u3082\u306E\u304C\u306A\u3044\uFF08\u66F4\u5730\u306F\u66F4\u5730\uFF09")}function b1(n,e){let t=null,i=0;for(let r=0;r<40;r++){let a=sn[Math.floor(Math.random()*sn.length)];if(a.mode!==0)continue;let o=Math.hypot(a.x-E.pos.x,a.z-E.pos.z);o>i&&(i=o,t=a)}if(!t){pt("\u8ECA\u304C\u54C1\u5207\u308C\u3067\u3059\uFF08\u5168\u90E8\u98DB\u3093\u3067\u308B\uFF09");return}let s=t;s.mode=2,s.shell=!0,s.burnt=!1,s.x=n.x+e.x*3.2,s.y=Math.max(.6,n.y-.6+e.y*3.2),s.z=n.z+e.z*3.2,s.vx=e.x*62,s.vy=e.y*62+5,s.vz=e.z*62,s.yaw=Math.atan2(e.x,e.z),s.rx=s.rz=0,s.wx=9,s.wz=0,s.wy=0,H.carShot++,Wt(20),He=Math.max(He,.25)}{let n=[{n:"\u8ECA\u5C04\u51FA\u7832",rate:.5,auto:!0,speed:1,spread:0,pel:1,snd:[70,.5,.9],c:16760896,dmg:0,parts:[[.26,.26,.8,0,.12,.25,3],[.34,.34,.1,0,.12,.66,16760896],[.3,.08,.3,0,.28,0,2],[.05,.14,.06,0,-.05,0,1]],muz:.75,shoot(e,t){b1(e,t)}},{n:"\u30D3\u30EB\u751F\u3084\u3057\u9283",rate:.45,auto:!1,speed:80,spread:0,pel:1,plasma:!0,snd:[520,.3,0],c:7012250,dmg:0,parts:[[.1,.1,.5,0,.06,.12,0],[.06,.22,.06,0,.2,.3,7012250],[.14,.14,.14,0,.34,.3,7012250],[.05,.12,.06,0,-.05,0,1]],muz:.5,onHit(e){S1(e)}}];for(let e of n)ru(e),Dn.push(e)}mi.push({n:"\u5EFA\u7BC9\u30E9\u30C3\u30B7\u30E5\uFF08\u7121\u8A31\u53EF\uFF09",s:"\u30D3\u30EB\u3082\u304C\u308C\u304D\u3082\u3001\u4F38\u3073\u307E\u3059\u3002\u7406\u7531\u306F\u306A\u3044",d:10,on(){for(let n of jr)n.t=Math.random()*4,n.boost=!0;yr(E.pos.x,E.pos.z,n=>{Math.random()<.3&&mp(n,1.3+Math.random()*.9)}),gn(.5)},off(){}});Object.assign(H,{sgHit:0,chairHit:0,arrests:0,moonRep:0,sprout:0,carShot:0,towerDown:!1});var np=0,sg=()=>se.gen-(se.on?1:0),rn=[["d1","\u306F\u3058\u3081\u3066\u306E\u9000\u8077\u5C4A","\u30D3\u30EB\u30921\u68DF\u3001\u9000\u8077\u3055\u305B\u308B",()=>H.destroyed>=1],["d50","\u89E3\u4F53\u696D\uFF08\u7121\u514D\u8A31\uFF09","\u30D3\u30EB\u309250\u68DF\u3053\u308F\u3059",()=>H.destroyed>=50],["d300","\u66F4\u5730\u306E\u738B","\u30D3\u30EB\u3092300\u68DF\u3053\u308F\u3059",()=>H.destroyed>=300],["f10","\u96E2\u9678\u8A31\u53EF","\u4F4F\u4EBA\u309210\u4EBA\u3075\u3063\u3068\u3070\u3059",()=>dr>=10],["f300","\u4EBA\u9593\u7BA1\u5236\u5854","\u4F4F\u4EBA\u3092300\u4EBA\u3075\u3063\u3068\u3070\u3059",()=>dr>=300],["c30","\u4EA4\u901A\u5B89\u5168\uFF08\u9006\uFF09","\u8ECA\u309230\u53F0\u3075\u3063\u3068\u3070\u3059",()=>H.carBoom>=30],["tw","\u30BF\u30EF\u30FC\u306E\u8B1D\u7F6A\u4F1A\u898B","\u4E2D\u592E\u306E\u30BF\u30EF\u30FC\u3092\u5012\u3059",()=>H.towerDown],["b1","\u5E02\u9577\u3001\u8F9E\u4EFB","\u5E02\u9577\uFF08\u6B69\u304F\u30D3\u30EB\uFF09\u3092\u5012\u3059",()=>sg()>=1],["b3","\u653F\u6A29\u4EA4\u4EE3\u30DE\u30CB\u30A2","\u5E02\u9577\u30923\u4EE3\u305F\u304A\u3059",()=>sg()>=3],["u1","\u672A\u78BA\u8A8D\u98DB\u884C\uFF08\u78BA\u8A8D\u6E08\uFF09","UFO\u306B\u4E57\u308B",()=>Y.ride],["u2","\u6210\u5C64\u570F\u3067\u6DF1\u547C\u5438","UFO\u3067\u9AD8\u5EA6300m\u3092\u3053\u3048\u308B",()=>Y.ride&&Y.y>300],["m1","\u6708\u306B\u8E0F\u307E\u308C\u305F\u8857","\u6708\u306E\u7740\u5730\u3092\u898B\u5C4A\u3051\u308B",()=>ae.ph===2],["m2","\u6708\u3001\u5E30\u5B85","\u6708\u3092\u6483\u3063\u3066\u8FFD\u3044\u8FD4\u3059",()=>H.moonRep>=1],["h5","\u6307\u540D\u624B\u914D\u2605\u2605\u2605\u2605\u2605","\u6307\u540D\u624B\u914D\u3092\u26055\u306B\u3059\u308B",()=>H.heat>=5],["ar","\u524D\u79D1\uFF080.2\u79D2\uFF09","\u8B66\u5BDF\uFF08\u6982\u5FF5\uFF09\u306B\u902E\u6355\u3055\u308C\u308B",()=>H.arrests>=1],["sg","\u30D1\u30EA\u30C3","\u30BD\u30FC\u30BB\u30FC\u30B8\u65CF\u309210\u672C\u3075\u3063\u3068\u3070\u3059",()=>H.sgHit>=10],["ch","\u7740\u5E2D\u59A8\u5BB3","\u30A4\u30B9\u306E\u3072\u3068\u309210\u56DE\u3075\u3063\u3068\u3070\u3059",()=>H.chairHit>=10],["sp","\u6642\u901F200km\u306E\u4EBA","\u6642\u901F200km\u3092\u51FA\u3059\uFF08\u624B\u6BB5\u306F\u554F\u308F\u306A\u3044\uFF09",()=>Lg()>=200],["st","\u661F\u306E\u4FDD\u8B77\u8005","\u2605\u309210\u500B\u3042\u3064\u3081\u308B",()=>vl>=10],["bh","\u30D6\u30E9\u30C3\u30AF\u30DB\u30FC\u30EB\u958B\u5E97","\u30D6\u30E9\u30C3\u30AF\u30DB\u30FC\u30EB\u3092\u958B\u304F",()=>pr.some(n=>n.t>0)],["gr","\u65E5\u7167\u6A29\u306E\u6575","\u30D3\u30EB\u751F\u3084\u3057\u9283\u306720\u56DE\u751F\u3084\u3059",()=>H.sprout>=20],["cs","\u8ECA\u306F\u5F3E\u4E38","\u8ECA\u5C04\u51FA\u7832\u306730\u53F0\u6483\u3064",()=>H.carShot>=30],["co","\u304A\u984C\u306E\u5974\u96B7","\u304A\u984C\u30923\u9023\u7D9A\u3067\u9054\u6210\u3059\u308B",()=>At.combo>=3],["k1","\u3084\u3084\u96FB\u6CE2","\u30AB\u30AA\u30B9\u5EA6 1,000",()=>H.chaos>=1e3],["k2","\u6B69\u304F\u81EA\u7136\u707D\u5BB3","\u30AB\u30AA\u30B9\u5EA6 10,000",()=>H.chaos>=1e4],["k3","\u30D0\u30B0\u305D\u306E\u3082\u306E","\u30AB\u30AA\u30B9\u5EA6 80,000",()=>H.chaos>=8e4],["k4","\u5B87\u5B99\u306E\u4ED5\u69D8\u5909\u66F4","\u30AB\u30AA\u30B9\u5EA6 600,000",()=>H.chaos>=6e5],["t10","\u5B9A\u6642\u3067\u5E30\u3089\u306A\u3044","10\u5206\u3042\u305D\u3073\u7D9A\u3051\u308B",()=>np>=600],["t30","\u3053\u306E\u8857\u306B\u4F4F\u3093\u3067\u3044\u308B","30\u5206\u3042\u305D\u3073\u7D9A\u3051\u308B",()=>np>=1800]],mr=new Set;try{for(let n of JSON.parse(localStorage.getItem("gc_ach")||"[]"))mr.add(n)}catch{}var Id=[],Pd=1;function Bg(){ue("btnAch").textContent=`\u5B9F\u7E3E ${mr.size} / ${rn.length} (B)`}function kg(){let n=ue("achList");n.textContent="";for(let[e,t,i]of rn){let s=mr.has(e),r=document.createElement("div");r.className="ach"+(s?" got":"");let a=document.createElement("b");a.textContent=(s?"\u25C6 ":"\u25C7 ")+(s?t:"\uFF1F\uFF1F\uFF1F");let o=document.createElement("span");o.textContent=i,r.append(a,o),n.appendChild(r)}ue("achHead").textContent=`\u5B9F\u7E3E ${mr.size} / ${rn.length}\uFF08\u3053\u306E\u30D6\u30E9\u30A6\u30B6\u306B\u4FDD\u5B58\u3055\u308C\u307E\u3059\uFF09`,ue("lifeStat").textContent=$1()}function au(n){let e=ue("achPanel"),t=n!==void 0?n:e.classList.contains("hide");e.classList.toggle("hide",!t),t&&kg()}function E1(n){if(np+=n,Pd-=n,Pd<=0){Pd=.5;for(let e of rn)if(!(mr.has(e[0])||!e[3]())){mr.add(e[0]),Id.push(e);try{localStorage.setItem("gc_ach",JSON.stringify([...mr]))}catch{}Bg(),ue("achPanel").classList.contains("hide")||kg()}}if(Id.length&&yl<=.3){let e=Id.shift();on(`\u5B9F\u7E3E\uFF1A${e[1]}`,`${e[2]}\u3000+500`),Wt(500),Ti()}}ue("btnAch").addEventListener("click",()=>au());ue("achClose").addEventListener("click",()=>au(!1));addEventListener("keydown",n=>{n.code==="KeyB"&&ct==="play"&&!n.repeat&&au()});var T1=["\u624B\u300C\u3053\u3053\u3001\u30D0\u30B0\u3063\u3066\u307E\u3059\u306D\u300D","\u624B\u300C\u76F4\u3057\u307E\u3059\uFF08\u3053\u308F\u3057\u307E\u3059\uFF09\u300D","\u624B\u300C\u4ED5\u69D8\u3067\u3059\u300D","\u624B\u300C\u30C7\u30D0\u30C3\u30B0\u4E2D\u3067\u3059\u3002\u52D5\u304B\u306A\u3044\u3067\u300D","\u624B\u300C\u3053\u306E\u30D3\u30EB\u3001\u6D88\u3057\u5FD8\u308C\u300D","\u624B\u300C\u4E0A\u306E\u8005\u3067\u3059\u300D","\u624B\u300C\u518D\u73FE\u6027\u304C\u306A\u3044\u306E\u3067\u62BC\u3057\u307E\u3059\u300D","\u624B\u300C\u4FDD\u5B58\u305B\u305A\u306B\u7D42\u4E86\u3057\u307E\u3059\u304B\uFF1F\u300D"];Object.assign(H,{poked:0,handRep:0});var j={ph:0,t:0,x:0,y:0,z:0,tx:0,tz:0,hp:0,max:0,n:0,pokes:0,k:0,flash:0,sc:0,ty:0,st:0,grp:new Ft,mat:null,ring:null,own:null,hov:24,cp:null,assist:!0};{j.mat=new dt({color:15845797,roughness:.65});let n=(t,i,s,r,a,o,l)=>{let c=new Ne(new vt(t,i,s),j.mat);return c.position.set(r,a,o),l&&(c.rotation.z=l),c.castShadow=!0,j.grp.add(c),c};n(3,14,3,0,7,0),n(12.5,11,4.2,4.6,19.5,0);for(let t=0;t<3;t++)n(2.9,5.2,4.6,3.3+t*3.2,12.2,1.2);n(3,7.5,3.2,-3.4,17.5,.6,.55),n(9,150,3.8,4.6,100,0);let e=new Ne(new vt(2.4,3,.3),new dt({color:16771552,roughness:.3}));e.position.set(0,2.2,-1.55),j.grp.add(e),j.grp.visible=!1,j.grp.position.y=400,Qe.add(j.grp),j.ring=new Ne(new oi(1,1,1,20,1,!0).translate(0,.5,0),new ft({color:16724048,transparent:!0,opacity:.4,blending:fs,depthWrite:!1,fog:!1,side:Nn})),j.ring.visible=!1,Qe.add(j.ring)}var ip=24;function Hg(){if(j.k++,j.own=null,j.hov=ip,j.k%3!==0){let n=lt+Math.PI+oe(-.55,.55),e=oe(24,62);j.tx=Math.max(-de+6,Math.min(de-6,E.pos.x+Math.sin(n)*e)),j.tz=Math.max(-de+6,Math.min(de-6,E.pos.z+Math.cos(n)*e));let t=Gn(j.tx,4,j.tz,0);j.own=!0,t&&(j.hov=Math.max(ip,t.h+6))}else j.tx=E.pos.x,j.tz=E.pos.z;j.ph=1,j.t=0}function Gg(n){if(j.ph!==0){j.pokes+=n;return}j.n++,j.max=j.hp=170*Math.pow(1.3,j.n-1),j.pokes=n,j.k=0,j.grp.visible=!0,j.grp.position.set(E.pos.x,300,E.pos.z),j.assist=!0,Hg()}function w1(n,e){if(j.ph===0||j.ph===5)return!1;let t=j.grp.position;if(n.y<t.y||n.y>t.y+170||Math.hypot(n.x-t.x,n.z-t.z)>(n.y<t.y+14?3:9))return!1;if(j.hp-=Math.max(1,e),j.flash=.1,j.hp<=0){j.ph=5,j.t=0,j.pokes=0,H.handRep++;let i=Math.round(2500*Math.pow(1.25,j.n-1));Wt(i),on("\u624B\u3092\u8FFD\u3044\u6255\u3063\u305F",`\u624B\u300C\u52B4\u707D\u304A\u308A\u307E\u3059\u300D\u3000+${i.toLocaleString()}`),Ti()}return!0}function A1(n,e){let t=j.ph>=1&&j.ph<=4;if(fi.id!==null&&(j.assist=!1),t&&j.assist?(j.cp===null&&(j.cp=pn),pn+=(-.08-pn)*Math.min(1,n*1.4)):!t&&j.cp!==null&&(j.assist&&(pn+=(j.cp-pn)*Math.min(1,n*1.4)),(!j.assist||Math.abs(pn-j.cp)<.01)&&(j.cp=null)),j.ph===0)return;let i=j.grp.position;if(j.t+=n,j.flash>0?(j.flash-=n,j.mat.emissive.setHex(16719904)):j.mat.emissive.setHex(0),j.grp.rotation.y=Math.atan2($t.position.x-i.x,$t.position.z-i.z)+Math.PI,j.ph===1){!j.own&&j.t<.9&&(j.tx=E.pos.x,j.tz=E.pos.z);let s=Math.min(1,n*4);i.x+=(j.tx-i.x)*s,i.z+=(j.tz-i.z)*s,i.y+=(j.hov+Math.sin(e*5)*1.5-i.y)*s;let r=Math.min(1,j.t/1.5);j.ring.visible=!0,j.ring.position.set(j.tx,0,j.tz),j.ring.scale.set(3.4-r*2.2,Math.max(1,i.y),3.4-r*2.2),j.ring.material.opacity=.3+r*.25+Math.sin(e*25)*.12,j.t>1.5&&(j.ph=2,j.t=0,i.x=j.tx,i.z=j.tz)}else if(j.ph===2){if(i.y=Math.max(0,j.hov*(1-j.t/.16)),j.t>=.16){j.ph=3,j.t=0,j.ring.visible=!1;let s=Gn(j.tx,4,j.tz,2.5);s&&!s.tower&&Fn(s,99999),Jn(j.tx,1,j.tz,14,220),Il(j.tx,1,j.tz,18,8,12),$n.set(j.tx,1.5,j.tz),Ot($n,12,16773312,.4),He=Math.max(He,1.1),gn(.8),Wt(120),!me.car&&!Y.ride&&Math.hypot(E.pos.x-j.tx,E.pos.z-j.tz)<6&&(E.vy=27,E.onGround=!1,H.poked++,pt("\u3064\u3064\u304B\u308C\u305F\uFF08\u4FEE\u6B63\u3055\u308C\u305F\uFF09")),Jt(j,Mt(T1),2.6)}}else j.ph===3?(i.y=Math.abs(Math.sin(j.t*14))*.6*Math.max(0,1-j.t*2),j.t>.7&&(j.ph=4,j.t=0)):j.ph===4?(i.y+=(ip-i.y)*Math.min(1,n*5),j.t>.7&&(--j.pokes>0?Hg():(j.ph=5,j.t=0,pt("\u624B\u300C\u4FEE\u6B63\u5B8C\u4E86\u3002\u3042\u3068\u306F\u4ED5\u69D8\u3067\u3059\u300D")))):(j.ring.visible=!1,i.y+=n*(40+j.t*160),i.y>420&&(j.ph=0,j.grp.visible=!1));j.x=i.x,j.y=i.y+9,j.z=i.z}mi.push({n:"\u904B\u55B6\u306E\u624B\u304C\u5165\u308A\u307E\u3059",s:"\u76F4\u3057\u307E\u3059\uFF08\u3053\u308F\u3057\u307E\u3059\uFF09\u3002\u6483\u3064\u3068\u5E30\u308A\u307E\u3059",d:17,on(){Gg(6)},off(){j.ph!==0&&j.ph!==5&&(j.pokes=Math.min(j.pokes,1))}});rn.push(["sr","\u8178\u8A70\u3081\u306E\u9A0E\u58EB","\u30BD\u30FC\u30BB\u30FC\u30B8\u306B\u4E57\u3063\u3066\u30D3\u30EB\u30921\u68DF\u3053\u308F\u3059",()=>H.sgSmash>=1],["hd1","\u4E0A\u306E\u8005\u306B\u4F1A\u3063\u305F","\u300C\u624B\u300D\u306B\u3064\u3064\u304B\u308C\u308B",()=>H.poked>=1],["hd2","\u52B4\u707D\u7533\u8ACB","\u300C\u624B\u300D\u3092\u6483\u3063\u3066\u8FFD\u3044\u6255\u3046",()=>H.handRep>=1]);Object.assign(H,{surfed:0,washed:0});var ur=55,Ld=46,Xe={on:!1,axis:0,dir:1,w:0,end:0,id:0,surf:0,hitP:!1,m:new Ft};{let n=ki+500,e=new Ne(new vt(14,ur,n),new dt({color:2788607,transparent:!0,opacity:.74,roughness:.15,metalness:.2,emissive:1069232,emissiveIntensity:.9}));e.position.y=ur/2;let t=new Ne(new vt(19,6,n),new ft({color:15398911}));t.position.y=ur+1;let i=new Ne(new vt(8,3,n),new ft({color:16777215}));i.position.set(-9,ur-3,0),Xe.m.add(e,t,i),Xe.m.visible=!1,Qe.add(Xe.m)}function Vg(){if(Xe.on)return;let n=-Math.sin(lt),e=-Math.cos(lt);Xe.axis=Math.abs(n)>Math.abs(e)?0:1;let t=Xe.axis===0?n:e,i=Xe.axis===0?E.pos.x:E.pos.z;Xe.dir=t>0?-1:1,Xe.w=i-Xe.dir*440,Xe.end=i+Xe.dir*340,Xe.on=!0,Xe.id++,Xe.hitP=!1,Xe.surf=0,Xe.m.visible=!0,Xe.m.rotation.y=(Xe.axis===0?0:-Math.PI/2)+(Xe.dir>0?Math.PI:0),gn(.7)}function R1(n,e){if(!Xe.on)return;let t=Xe.axis,i=Xe.w;Xe.w+=Xe.dir*Ld*n;let s=Xe.w,r=Math.min(i,s)-6,a=Math.max(i,s)+6,o=t===0?Xe.dir*Ld*.7:0,l=t===1?Xe.dir*Ld*.7:0;t===0?Xe.m.position.set(s,0,0):Xe.m.position.set(0,0,s),Xe.m.scale.y=1+Math.sin(e*3)*.05;let c=d=>{let m=t===0?d.x:d.z;return m>r&&m<a&&d.y<ur};for(let d of jt)d.st===0&&c(d)&&(d.st=1,d.vx=o*oe(.5,1)+oe(-4,4),d.vy=9+Math.random()*12,d.vz=l*oe(.5,1)+oe(-4,4),d.wx=oe(-14,14),d.b=2,Math.random()<.06&&Jt(d,Mt(["\u6CF3\u3052\u307E\u305B\u3093\uFF08\u9678\u3067\u3082\uFF09","\u6CE2\u301C\u301C\u301C","\u5869\u5206\uFF01\uFF01","\u30B5\u30FC\u30D5\u30A3\u30F3\u5354\u4F1A\u306B\u5165\u308A\u307E\u3059"]),2.2));for(let d of sn)(d.mode===0||d.mode===3)&&c(d)&&(d.mode=2,d.vx=o*oe(.5,1),d.vy=7+Math.random()*9,d.vz=l*oe(.5,1),d.wx=oe(-5,5),d.wz=oe(-5,5),d.wy=oe(-3,3));for(let d of mn)d.st!==1&&c(d)&&(d.st=1,d.vx=o*.8,d.vy=10+Math.random()*8,d.vz=l*.8,d.wx=oe(-9,9),d.wz=oe(-9,9));for(let d of Hn)d.st!==1&&d.st!==3&&c(d)&&(d.st=1,d.vx=o*.8,d.vy=10+Math.random()*9,d.vz=l*.8,d.wx=oe(-13,13));let h=Math.floor((s+de-An)/Un),u=t===0?E.pos.z:E.pos.x;if(h>=0&&h<Ut)for(let d=0;d<Ut;d++)for(let m of(t===0?pi[h][d]:pi[d][h]).rects){let _=t===0?m.x0:m.z0,p=t===0?m.x1:m.z1,g=t===0?(m.z0+m.z1)/2:(m.x0+m.x1)/2;m.tower||m.wv===Xe.id||s<_||s>p||Math.abs(g-u)>280||(m.wv=Xe.id,Zt.push(m,30+Math.random()*45))}for(H.quiet=!0;Zt.length;){let d=Zt.pop(),m=Zt.pop();Fn(m,d)}H.quiet=!1;let f=t===0?E.pos.x:E.pos.z;!Xe.hitP&&f>r&&f<a&&(Xe.hitP=!0,Vn(),gn(.8),He=Math.max(He,.9),H.quiet=!0,Wt(1500),H.quiet=!1,Y.ride?pt(Y.y>ur?"UFO\u304B\u3089\u6D25\u6CE2\u3092\u898B\u4E0B\u308D\u3057\u305F\uFF08\u512A\u8D8A\u611F\uFF09":"UFO\u3054\u3068\u6D17\u308F\u308C\u305F"):me.car?(me.vy=15,pt("\u8ECA\u3054\u3068\u6D41\u3055\u308C\u305F\uFF08\u6D17\u8ECA\u7121\u6599\uFF09"),H.washed++):!E.onGround&&E.pos.y<ur+8?(Xe.surf=3.6,H.surfed++,Wt(2e3),on("\u6CE2\u306B\u4E57\u3063\u305F","\u30B5\u30FC\u30D5\u30A3\u30F3\u5354\u4F1A\u304C\u56F0\u60D1\u3057\u3066\u3044\u307E\u3059\u3000+2,000"),Ti()):(E.vy=18,E.onGround=!1,E.vel.x+=o*1.3,E.vel.z+=l*1.3,H.washed++,pt("\u6D41\u3055\u308C\u305F\uFF08\u6982\u5FF5\u7684\u306B\uFF09"))),Xe.surf>0&&(Xe.surf-=n,Y.ride||me.car?Xe.surf=0:(t===0?E.pos.x=s:E.pos.z=s,E.pos.y+=(ur+4.2-E.pos.y)*Math.min(1,n*6),E.vy=0,E.onGround=!1,E.vel.x=o/.7*(t===0?1:0)+E.vel.x*(t===0?0:1),E.vel.z=l/.7*(t===1?1:0)+E.vel.z*(t===1?0:1),E.facing=t===0?Xe.dir>0?Math.PI/2:-Math.PI/2:Xe.dir>0?0:Math.PI,Xe.surf<=0&&(E.vy=9,pt("\u6CE2\u304B\u3089\u964D\u308A\u305F\uFF08\u6295\u3052\u51FA\u3055\u308C\u305F\uFF09")))),(Xe.w-Xe.end)*Xe.dir>0&&(Xe.on=!1,Xe.m.visible=!1,Xe.surf=0)}mi.push({n:"\u6D25\u6CE2\uFF08\u6982\u5FF5\uFF09\u304C\u6765\u307E\u3059",s:"\u30B8\u30E3\u30F3\u30D7\u3067\u4E57\u308C\u307E\u3059\u3002\u4E57\u308C\u306A\u3051\u308C\u3070\u6D41\u308C\u307E\u3059",d:18,on(){Vg()},off(){}});rn.push(["wv1","\u6CE2\u4E57\u308A\uFF08\u6982\u5FF5\uFF09","\u6D25\u6CE2\u306B\u30B8\u30E3\u30F3\u30D7\u3067\u4E57\u308B",()=>H.surfed>=1],["wv2","\u6D17\u308F\u308C\u305F\u5E02\u6C11","\u6D25\u6CE2\u306B3\u56DE\u6D41\u3055\u308C\u308B",()=>H.washed>=3]);H.nights=0;var Ja=[{n:"\u5915\u65B9",top:1778e3,mid:8018586,bot:15769726,hemi:1.7,sun:2.6,sc:16759178,exp:1.25,emi:1.15,sd:[-.7,.12,-.7],say:["\u3010\u6642\u5831\u3011\u5915\u65B9\u3067\u3059\u3002\u5E30\u308C\u307E\u305B\u3093","\u7A7A\u304C\u7167\u308C\u3066\u3044\u307E\u3059\uFF08\u5915\u713C\u3051\uFF09","\u5915\u713C\u3051\u306F\u6628\u65E5\u306E\u4F7F\u3044\u56DE\u3057\u3067\u3059"]},{n:"\u591C",top:66058,mid:725040,bot:2370656,hemi:.85,sun:.55,sc:9414911,exp:1.2,emi:1.7,sd:[0,-1,0],say:["\u3010\u6642\u5831\u3011\u591C\u306B\u306A\u308A\u307E\u3057\u305F\uFF08\u4E88\u544A\u306A\u3057\uFF09\u3002\u6DF1\u591C\u624B\u5F53\u3067\u30AB\u30AA\u30B9\u5EA61.5\u500D","\u592A\u967D\u304C\u65E9\u9000\u3057\u307E\u3057\u305F\u3002\u591C\u9593\u306F\u30AB\u30AA\u30B9\u5EA61.5\u500D","\u7A7A\u306E\u96FB\u6C17\u3092\u6D88\u3057\u307E\u3057\u305F\uFF08\u7BC0\u96FB\uFF09\u3002\u6DF1\u591C\u624B\u5F53\u3064\u304D\u307E\u3059"]},{n:"\u671D",top:4159704,mid:16759208,bot:16770736,hemi:1.9,sun:2.4,sc:16767408,exp:1.2,emi:.7,sd:[.7,.12,.7],say:["\u3010\u6642\u5831\u3011\u671D\u3067\u3059\u3002\u6628\u65E5\u306E\u7D9A\u304D\u3067\u3059","\u592A\u967D\u304C\u51FA\u52E4\u3057\u307E\u3057\u305F\uFF08\u9045\u523B\uFF09","\u671D\u304C\u6765\u307E\u3057\u305F\u3002\u983C\u3093\u3067\u306A\u3044\u306E\u306B"]},{n:"\u663C",top:2061567,mid:8372479,bot:14085375,hemi:2.3,sun:3.2,sc:16777215,exp:1.1,emi:.35,sd:[-.4,.85,-.3],say:["\u3010\u6642\u5831\u3011\u663C\u3067\u3059\u3002\u5F71\u304C\u77ED\u3044\u3002\u547D\u3082\u77ED\u3044","\u592A\u967D\u304C\u672C\u6C17\u3092\u51FA\u3057\u3066\u3044\u307E\u3059","\u663C\u306B\u306A\u308A\u307E\u3057\u305F\u3002\u591C\u3060\u3063\u305F\u4EBA\u306F\u8D77\u304D\u3066\u304F\u3060\u3055\u3044"]}],ui={cur:0,t:75,emi:1.15,hemi:Qe.children.find(n=>n.isHemisphereLight)},Uh=new De,C1=new ht;function Wg(n){let e=Ja[ui.cur],t=Qe.userData.sky.material.uniforms;H.skyHold||(t.top.value.lerp(Uh.setHex(e.top),n),t.mid.value.lerp(Uh.setHex(e.mid),n),t.bot.value.lerp(Uh.setHex(e.bot),n),Qe.fog.color.copy(t.bot.value)),t.sun.value.lerp(C1.set(e.sd[0],e.sd[1],e.sd[2]).normalize(),n),t.sun.value.lengthSq()>1e-6&&t.sun.value.normalize(),ui.hemi.intensity+=(e.hemi-ui.hemi.intensity)*n,Bi.intensity+=(e.sun-Bi.intensity)*n,Bi.color.lerp(Uh.setHex(e.sc),n),Hi.toneMappingExposure+=(e.exp-Hi.toneMappingExposure)*n,ui.emi+=(e.emi-ui.emi)*n;for(let i in Ml)Ml[i].emissiveIntensity=ui.emi}function Xg(n,e){ui.cur=n,ui.t=70+Math.random()*45,n===1&&H.nights++,ue("hudTod").textContent=Ja[n].n+(n===1?"\uFF08\xD71.5\uFF09":""),e&&Wg(1)}function I1(n){if(ct==="play"&&(ui.t-=n,ui.t<=0)){let e=(ui.cur+1)%Ja.length,t=null;Math.random()<.14&&(e=(ui.cur+2+Math.floor(Math.random()*2))%Ja.length,t=`\u6642\u9593\u306E\u9806\u756A\u3092\u9593\u9055\u3048\u307E\u3057\u305F \u2192 ${Ja[e].n}${e===1?"\uFF08\u30AB\u30AA\u30B9\u5EA61.5\u500D\uFF09":""}`),Xg(e),pt(t||Mt(Ja[e].say))}Wg(1-Math.exp(-n*.6))}rn.push(["dn","\u5FB9\u591C\uFF083\u56DE\uFF09","\u591C\u30923\u56DE\u3080\u304B\u3048\u308B",()=>H.nights>=3]);Object.assign(H,{dayKills:0,weeks:0,slow:1,fri:!1});var wl=[{k:"\u6708",col:"#27408b",ink:"#cfd8ff",sp:6,hp:1.2,say:["\u6708\u66DC\u65E5\u3067\u3059\u3002\u9003\u3052\u3066\u3082\u6765\u307E\u3059","\u304A\u306F\u3088\u3046\u3054\u3056\u3044\u307E\u3059\uFF08\u7D76\u671B\uFF09","\u9031\u306E\u59CB\u307E\u308A\u3067\u3059\u3002\u7D42\u308F\u308A\u306E\u59CB\u307E\u308A\u3067\u3059","\u51FA\u793E\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u6982\u5FF5\u3067\u3082\u3044\u3044\u306E\u3067"],aura:"\u6708\u66DC\u65E5\u304C\u8FD1\u3044\uFF1A\u3084\u308B\u6C17\uFF08\u901F\u5EA6\uFF09\u304C\u51FA\u307E\u305B\u3093"},{k:"\u706B",col:"#b3261e",ink:"#ffe0b0",sp:9,hp:.8,say:["\u706B\u66DC\u65E5\u306F\u71C3\u3048\u308B\u30B4\u30DF\u306E\u65E5\u3067\u3059\uFF08\u8857\u3054\u3068\uFF09","\u307E\u3060\u706B\u66DC\u65E5\u3067\u3059","\u71C3\u3084\u3057\u307E\u3059\u3002\u4E88\u5B9A\u3092"],aura:"\u706B\u66DC\u65E5\u304C\u8FD1\u3044\uFF1A\u71C3\u3048\u308B\u30B4\u30DF\uFF08\u8857\uFF09\u306E\u65E5\u3067\u3059"},{k:"\u6C34",col:"#0e7fae",ink:"#d6f6ff",sp:8,hp:.8,say:["\u6C34\u66DC\u65E5\u3002\u9031\u306E\u771F\u3093\u4E2D\u3067\u6D6E\u3044\u3066\u304F\u3060\u3055\u3044","\u3042\u306A\u305F\u306E\u4E88\u5B9A\u3001\u6D6E\u3044\u3066\u307E\u3059\u3088","\u30CE\u30FC\u6B8B\u696D\u30C7\u30FC\u3067\u3059\uFF08\u6B8B\u696D\uFF09"],aura:"\u6C34\u66DC\u65E5\u304C\u8FD1\u3044\uFF1A\u307F\u3093\u306A\u6D6E\u304D\u307E\u3059"},{k:"\u6728",col:"#2c7a3a",ink:"#e2ffd8",sp:8,hp:.9,say:["\u6728\u66DC\u65E5\u306F\u4F38\u3073\u307E\u3059\u3002\u4F1A\u8B70\u3068\u30D3\u30EB\u304C","\u6728\u3067\u3059\uFF08\u6728\u3067\u306F\u306A\u3044\uFF09","\u3042\u3068\u4E00\u65E5\u3060\u3068\u601D\u3063\u305F\u3067\u3057\u3087\u3046"],aura:"\u6728\u66DC\u65E5\u304C\u8FD1\u3044\uFF1A\u30D3\u30EB\u304C\u4F38\u3073\u307E\u3059"},{k:"\u91D1",col:"#c9a227",ink:"#fff8d0",sp:12,hp:1,say:["\u83EF\u91D1\u3067\u3059\uFF01\uFF01\uFF01\u30AB\u30AA\u30B9\u5EA62\u500D\uFF01\uFF01\uFF01","\u91D1\u66DC\u65E5\u306F\u5B9F\u8CEA\u4F11\u65E5\uFF08\u51FA\u52E4\uFF09","\u4ECA\u591C\u306F\u5E30\u3057\u307E\u305B\u3093\uFF08\u6982\u5FF5\uFF09"],aura:"\u83EF\u91D1\uFF1A\u8FD1\u304F\u306B\u3044\u308B\u9593\u30AB\u30AA\u30B9\u5EA62\u500D"},{k:"\u571F",col:"#7a5a3a",ink:"#ffe9c8",sp:0,hp:1.6,say:["Zzz\u2026\u2026","\u8D77\u3053\u3055\u306A\u3044\u3067\u304F\u3060\u3055\u3044\u3002\u571F\u66DC\u306A\u306E\u3067","\u2026\u2026\u663C\u307E\u3067\u5BDD\u308B\u2026\u2026"],aura:"\u571F\u66DC\u65E5\u306F\u5BDD\u3066\u3044\u307E\u3059\uFF08\u4ECA\u306E\u3046\u3061\uFF09"},{k:"\u65E5",col:"#e06a1b",ink:"#fff4d8",sp:7,hp:1.3,say:["\u65E5\u66DC\u65E5\u3067\u3059\u3002\u660E\u65E5\u304C\u6765\u307E\u3059","\u3082\u3046\u5915\u65B9\u3067\u3059\u3088","\u6708\u66DC\u65E5\u304C\u3001\u3059\u3050\u305D\u3053\u306B"],aura:"\u65E5\u66DC\u65E5\u304C\u8FD1\u3044\uFF1A\u7D42\u308F\u308A\uFF08\u9695\u77F3\uFF09\u304C\u964D\u308A\u307E\u3059"}],ee={on:!1,k:0,x:0,y:0,z:0,hp:0,max:0,t:100,flash:0,dying:0,fx:0,talkT:3,auraT:0,sc:0,ty:0,st:0,m:null,cv:null,tex:null,bar:null};ee.cv=document.createElement("canvas"),ee.cv.width=ee.cv.height=256,ee.tex=new Zi(ee.cv),ee.tex.colorSpace=Gt,ee.m=new Ne(new vt(16,16,16),new dt({map:ee.tex,emissiveMap:ee.tex,emissive:16777215,emissiveIntensity:.75,roughness:.6})),ee.m.castShadow=!0,ee.m.visible=!1,Qe.add(ee.m),ee.bar=document.createElement("div"),ee.bar.id="dayBar",ue("bossBar").after(ee.bar);function P1(){let n=wl[ee.k],e=ee.cv.getContext("2d");e.fillStyle=n.col,e.fillRect(0,0,256,256),e.fillStyle="rgba(0,0,0,.25)",e.fillRect(0,0,256,46),e.fillStyle=n.ink,e.font="700 26px sans-serif",e.textAlign="center",e.textBaseline="middle",e.fillText(`\u7B2C${H.weeks+1}\u9031`,128,24),e.font='900 170px "Hiragino Sans","Yu Gothic","Noto Sans JP",sans-serif',e.fillText(n.k,128,152),e.strokeStyle=n.ink,e.lineWidth=8,e.strokeRect(6,6,244,244),ee.tex.needsUpdate=!0}function qg(){let n=Math.random()*6.283,e=wl[ee.k],[t,i]=ho(E.pos.x+Math.cos(n)*130,E.pos.z+Math.sin(n)*130);ee.x=t,ee.z=i,ee.y=11.5,ee.on=!0,ee.dying=0,ee.flash=0,ee.max=ee.hp=240*Math.pow(1.5,H.weeks)*e.hp,P1(),ee.m.visible=!0,ee.m.scale.setScalar(1),ee.m.position.set(t,11.5,i),on(`${e.k}\u66DC\u65E5\u304C\u6765\u307E\u3059`,e.say[0]),gn(.6),ee.bar.style.display="block"}function Al(n){if(!ee.on||ee.dying||(ee.hp-=n,ee.flash=.1,ee.hp>0))return;let e=wl[ee.k],t=ee.k===6;ee.dying=.001,H.dayKills++;let i=Math.round((t?12e3:2500)*Math.pow(1.3,H.weeks));t&&H.weeks++,Wt(i),Ti(),gn(.9),He=Math.max(He,1.2),on(t?"\u4E00\u9031\u9593\u3092\u5012\u3057\u305F":`${e.k}\u66DC\u65E5\u3092\u5012\u3057\u305F`,t?`\u6765\u9031\u304C\u6765\u307E\u3059\uFF08\u5F37\u304F\u306A\u3063\u3066\uFF09\u3000+${i.toLocaleString()}`:`\u6B21\u306F${wl[ee.k+1].k}\u66DC\u65E5\u3067\u3059\u3000+${i.toLocaleString()}`),Il(ee.x,ee.y,ee.z,30,8,10)}function L1(n,e){return!ee.on||ee.dying||Math.abs(n.x-ee.x)>8.4||Math.abs(n.z-ee.z)>8.4||Math.abs(n.y-ee.y)>8.4?!1:(Al(Math.max(1,e)),!0)}var Nd=0;function N1(n,e){if(H.slow=1,H.fri=!1,ct!=="play")return;if(!ee.on){ee.t-=n,ee.t<=0&&qg();return}let t=ee.m,i=wl[ee.k];if(ee.dying){ee.dying+=n/1.6,t.scale.setScalar(Math.max(.01,1-ee.dying)),t.rotation.y+=n*14,t.position.y+=n*12,Math.random()<n*14&&($n.set(ee.x+oe(-8,8),ee.y+oe(-8,8),ee.z+oe(-8,8)),Ot($n,5,16771488,.4)),ee.dying>=1&&(ee.on=!1,t.visible=!1,ee.k=(ee.k+1)%7,ee.t=22+Math.random()*14,ee.bar.style.display="none");return}let s=E.pos.x-ee.x,r=E.pos.z-ee.z,a=Math.hypot(s,r),o=a<48;if(a>14&&i.sp){let l=i.sp*(a>150?3:1);ee.x+=s/a*l*n,ee.z+=r/a*l*n}if(ee.y=11.5+Math.sin(e*1.3)*2,t.position.set(ee.x,ee.y,ee.z),t.rotation.y+=n*(ee.k===5?.1:.5),t.rotation.z=ee.k===5?.35:Math.sin(e*.9)*.08,t.material.emissiveIntensity=ee.flash>0?3:.75,ee.flash>0&&(ee.flash-=n),ee.fx-=n,o){if(ee.k===0){if(H.slow=.45,ee.fx<=0){ee.fx=1.5;for(let l of jt)l.st===0&&l.ty!==12&&Math.hypot(l.x-ee.x,l.z-ee.z)<40&&Math.random()<.3&&(l.st=2,l.t=3+Math.random()*3)}}else if(ee.k===1&&ee.fx<=0){ee.fx=1.1;let l=ee.x+oe(-26,26),c=ee.z+oe(-26,26);$n.set(l,2,c),Ot($n,9,16742954,.5),H.quiet=!0,Jn(l,1,c,10,55),H.quiet=!1}else if(ee.k===2&&ee.fx<=0)ee.fx=2.6,$n.set(ee.x,1,ee.z),Dg($n,30);else if(ee.k===3&&ee.fx<=0){ee.fx=1.4;let l=0;yr(ee.x,ee.z,c=>{l<2&&Math.random()<.15&&mp(c,1.5)&&l++})}else ee.k===4?H.fri=!0:ee.k===6&&ee.fx<=0&&(ee.fx=2.2,Ug());ee.auraT-=n,ee.auraT<=0&&(ee.auraT=9,pt(i.aura))}else ee.auraT=Math.min(ee.auraT,1);ee.talkT-=n,ee.talkT<=0&&a<120&&(ee.talkT=4.5+Math.random()*3,Jt(ee,Mt(i.say),3));for(let l of pr)l.t>0&&Math.hypot(l.p.x-ee.x,l.p.z-ee.z)<34&&Al(35*n);if(Y.ride&&Y.beam&&Math.hypot(Y.x-ee.x,Y.z-ee.z)<12&&Al(50*n),Nd-=n,Nd<=0){Nd=.2;let l=Math.max(0,Math.round(ee.hp/ee.max*14));ee.bar.textContent=`${i.k}\u66DC\u65E5\uFF08\u7B2C${H.weeks+1}\u9031\uFF09 ${"\u2588".repeat(l)}${"\u2591".repeat(14-l)} \u8DDD\u96E2${Math.round(a)}m`}}rn.push(["wk1","\u6708\u66DC\u65E5\u3092\u5012\u3057\u305F","\u66DC\u65E5\u30DC\u30B9\u30921\u4F53\u305F\u304A\u3059",()=>H.dayKills>=1],["wk7","\u4E00\u9031\u9593\u3092\u5012\u3057\u305F","\u6708\u301C\u65E5\u306E7\u4F53\u3092\u5012\u3057\u304D\u308B",()=>H.weeks>=1]);H.stomp=0;var Bn=1,_s=0,Dd=0,D1=7;function Yg(){_s<=0&&on("\u2605\u306E\u529B\u3067\u5DE8\u5927\u5316","\u6B69\u304F\u3060\u3051\u3067\u707D\u5BB3\u3067\u3059\uFF08\u7D049\u79D2\uFF09"),_s=Math.max(_s,9),Vn()}function U1(n){_s>0&&(_s-=n,_s<=0&&pt("\u5143\u306E\u30B5\u30A4\u30BA\u306B\u623B\u308A\u307E\u3057\u305F\uFF08\u6C17\u6301\u3061\u306F\u5927\u304D\u3044\u307E\u307E\uFF09"));let e=_s>0?D1:1;if(Bn+=(e-Bn)*Math.min(1,n*(e>Bn?2.2:3.5)),Math.abs(Bn-e)<.01&&(Bn=e),E.group.scale.setScalar(Bn),Bn<2||Y.ride||me.car||ct!=="play")return;let t=Math.hypot(E.vel.x,E.vel.z),i=E.pos.x,s=E.pos.z,r=.55*Bn;if(E.pos.y>Bn*2)return;let a=Math.sin(E.facing),o=Math.cos(E.facing);for(let l of jt)l.st===0&&Math.abs(l.x-i)<r&&Math.abs(l.z-s)<r&&di(l,a*(6+t)+oe(-4,4),9+Math.random()*9,o*(6+t)+oe(-4,4));for(let l of sn)(l.mode===0||l.mode===3)&&Math.abs(l.x-i)<r+1.4&&Math.abs(l.z-s)<r+1.4&&Ws(l,a*12,o*12);for(let l of mn)l.st!==1&&Math.hypot(l.x-i,l.z-s)<r+.5&&ys(l,a*9,11,o*9);for(let l of Hn)l.st!==1&&l.st!==3&&Math.hypot(l.x-i,l.z-s)<r+.6&&ks(l,a*10,11,o*10);for(yr(i,s,l=>{if(l.tower||l.dead||E.pos.y>l.h)return;let c=Math.max(l.x0,Math.min(i,l.x1)),h=Math.max(l.z0,Math.min(s,l.z1));Math.hypot(i-c,s-h)<r+.8&&Zt.push(l,(60+t*10)*n)});Zt.length;){let l=Zt.pop(),c=Zt.pop();c.dead||(Fn(c,l),c.dead&&H.stomp++)}t>2&&E.onGround&&(Dd-=n*(.6+t*.05),Dd<=0&&(Dd=.34,He=Math.max(He,.28),gn(.18)))}mi.push({n:"\u3042\u306A\u305F\u304C\u6210\u9577\u671F\u306B\u5165\u308A\u307E\u3057\u305F",s:"\u6B69\u304F\u3060\u3051\u3067\u707D\u5BB3\u3067\u3059\u3002\u30D3\u30EB\u306F\u8E0F\u3081\u307E\u3059",d:18,on(){_s=Math.max(_s,18),Vn()},off(){}});rn.push(["gi","\u6B69\u304F\u707D\u5BB3\uFF08\u7269\u7406\uFF09","\u5DE8\u5927\u5316\u3057\u3066\u30D3\u30EB\u30925\u68DF\u3075\u307F\u3064\u3076\u3059",()=>H.stomp>=5]);H.sgShot=0;var F1=["\u767A\u5C04\u3055\u308C\u307E\u3057\u305F\uFF08\u540C\u610F\u306A\u3057\uFF09","\u3044\u3063\u3066\u304D\u307E\u3059","\u5F3E\u306E\u6C17\u6301\u3061\u3092\u8003\u3048\u305F\u3053\u3068\u306F","\u76F4\u7DDA\u306F\u82E6\u624B\u3067\u3059","\u7740\u5F3E\u3057\u305F\u3089\u8D77\u3053\u3057\u3066","\u52B4\u707D\u304A\u308A\u307E\u3059\u304B","\u9283\u53E3\u3001\u3042\u3063\u305F\u304B\u304B\u3063\u305F"],O1=["\u7740\u5F3E\u3057\u307E\u3057\u305F\uFF08\u672C\u4EBA\u8AC7\uFF09","\u30D3\u30EB\u306F\u56FA\u3044","\u305F\u3060\u3044\u307E","\u713C\u304D\u76EE\u304C\u3064\u304D\u307E\u3057\u305F","\u4ECA\u306E\u306F\u4E8B\u6545\u3067\u3059","\u76AE\u304C\u30D1\u30EA\u30C3\u3068\u3057\u305F"];function z1(n,e){let t=null,i=-1;for(let r of Hn){if(r.st!==0&&r.st!==2)continue;let a=Math.hypot(r.x-E.pos.x,r.z-E.pos.z);a>i&&(i=a,t=r)}if(!t){pt("\u30BD\u30FC\u30BB\u30FC\u30B8\u304C\u54C1\u5207\u308C\u3067\u3059\uFF08\u5168\u90E8\u98DB\u3093\u3067\u308B\uFF09");return}let s=t;s.st=1,s.shot=6,s.g=0,s.x=n.x+e.x*2.6,s.y=Math.max(.4,n.y-1+e.y*2.6),s.z=n.z+e.z*2.6,s.vx=e.x*58,s.vy=e.y*58+4,s.vz=e.z*58,s.yaw=Math.atan2(e.x,e.z),s.wx=17,H.sgShot++,Wt(15),Math.random()<.45&&Jt(s,Mt(F1),2),Mr(),He=Math.max(He,.12)}function B1(n,e){n.shot-=e;let t=n.y>.5?Gn(n.x,n.y+.8,n.z,.6):null;if(!t&&!(n.y<=.25&&n.vy<0))return;n.shot=0;let i=Math.max(1,n.y);ke.set(n.x,i,n.z),Ot(ke,7,16751226,.45),Ot(ke,3.5,16773328,.3),Jn(n.x,i,n.z,9,70),t&&(n.vx*=-.3,n.vz*=-.3,n.x+=n.vx*e*2,n.z+=n.vz*e*2),n.vy=Math.max(n.vy,7+Math.random()*6),Math.random()<.6&&Jt(n,Mt(O1),2.2)}{let n={n:"\u30BD\u30FC\u30BB\u30FC\u30B8\u9283",rate:.26,auto:!0,speed:1,spread:0,pel:1,snd:[150,.22,.35],c:16747114,dmg:0,parts:[[.17,.17,.72,0,.1,.22,14248266],[.21,.21,.07,0,.1,.6,16765104],[.21,.21,.07,0,.1,-.14,16765104],[.05,.14,.06,0,-.05,0,1]],muz:.66,shoot(e,t){z1(e,t)}};ru(n),Dn.push(n)}rn.push(["sg3","\u8178\u8A70\u3081\u5F3E\u9053\u5B66","\u30BD\u30FC\u30BB\u30FC\u30B8\u9283\u306720\u672C\u3046\u3064",()=>H.sgShot>=20]);var rg=!1;if(Ei){document.body.classList.add("touch");let n=ue("hud"),e=document.createElement("div");e.id="lcol";let t=n.querySelector(".tl");t.before(e),e.append(t,ue("bossBar")),ue("dayBar")&&e.append(ue("dayBar")),ue("btnMap").textContent="\u30DE\u30C3\u30D7";let i=document.createElement("div");i.id="wsw",i.innerHTML='<button id="wPrev">\u25C0</button><button id="wCur">\u6B66\u5668</button><button id="wNext">\u25B6</button>',n.appendChild(i);let s=(a,o)=>ue(a).addEventListener("pointerdown",l=>{l.stopPropagation(),l.preventDefault(),ct==="play"&&o()});s("wPrev",()=>fr(_t.i-1)),s("wNext",()=>fr(_t.i+1)),s("wCur",()=>{ue("weapons").classList.toggle("open")}),document.addEventListener("pointerdown",a=>{(!a.target.closest||!a.target.closest("#weapons,#wsw"))&&ue("weapons").classList.remove("open")},!0);let r=document.createElement("button");r.id="tDown",r.textContent="\u4E0B\u964D",r.className="hide",n.appendChild(r),r.addEventListener("pointerdown",a=>{a.stopPropagation(),Xt.KeyX=!0,r.classList.add("on")});for(let a of["pointerup","pointercancel","pointerleave"])r.addEventListener(a,()=>{Xt.KeyX=!1,r.classList.remove("on")})}function k1(){if(!Ei)return;let n=!!Y.ride;n!==rg&&(rg=n,ue("tDown").classList.toggle("hide",!n),ue("tJump").textContent=n?"\u4E0A\u6607":"JUMP",n||(Xt.KeyX=!1))}Object.assign(H,{tankKill:0,tankJump:0,tankShot:0});var H1=["\u6226\u8ECA\u300C\u8EFD\u81EA\u52D5\u8ECA\u3067\u3059\u300D","\u6226\u8ECA\u300C\u8ECA\u691C\u306F\u901A\u3063\u3066\u307E\u3059\uFF08\u6C17\u6301\u3061\u306F\uFF09\u300D","\u6226\u8ECA\u300C\u71C3\u8CBB\uFF1F \u30EA\u30C3\u30BF\u30FC300\u30E1\u30FC\u30C8\u30EB\u3067\u3059\u300D","\u6226\u8ECA\u300C\u30A8\u30B3\u30AB\u30FC\u6E1B\u7A0E\u306E\u5BFE\u8C61\u306E\u306F\u305A\u300D","\u6226\u8ECA\u300C\u4E57\u3063\u3066\u3002\u514D\u8A31\u306F\u5FC3\u306B\u3042\u308B\u3067\u3057\u3087\u300D","\u6226\u8ECA\u300C\u8DEF\u99D0\u3058\u3083\u306A\u3044\u3067\u3059\u3002\u5F85\u6A5F\u3067\u3059\u300D","\u6226\u8ECA\u300C\u4E3B\u7832\uFF1F \u3053\u308C\u306F\u30A6\u30A4\u30F3\u30AB\u30FC\u3067\u3059\u300D","\u6226\u8ECA\u300C\u5C0F\u56DE\u308A\u304C\u304D\u304F\u306E\u304C\u81EA\u6162\u3067\u3059\uFF08\u304D\u304B\u306A\u3044\uFF09\u300D"],G1=["\u6226\u8ECA\u300C\u3044\u307E\u306E\u3001\u30A6\u30A4\u30F3\u30AB\u30FC\u3067\u3059\u300D","\u6226\u8ECA\u300C\u8ECA\u7DDA\u5909\u66F4\u3057\u307E\u3057\u305F\uFF08\u30D3\u30EB\u3054\u3068\uFF09\u300D","\u6226\u8ECA\u300C\u30B4\u30FC\u30EB\u30C9\u514D\u8A31\u3067\u3059\u300D","\u6226\u8ECA\u300C\u5F53\u305F\u3063\u3066\u307E\u305B\u3093\u3002\u5411\u3053\u3046\u304C\u6765\u307E\u3057\u305F\u300D","\u6226\u8ECA\u300C\u8EFD\u306A\u306E\u3067\u88AB\u5BB3\u3082\u8EFD\u3044\u306F\u305A\u300D"],V1=["\u7740\u5730\uFF08\u9707\u5EA6\u3042\u308A\uFF09","\u8EFD\u81EA\u52D5\u8ECA\u306F\u3001\u8DF3\u306D\u308B\uFF08\u8DF3\u306D\u306A\u3044\uFF09","\u30B5\u30B9\u30DA\u30F3\u30B7\u30E7\u30F3\u304C\u6CE3\u3044\u3066\u3044\u307E\u3059","\u9053\u8DEF\u300C\u3084\u3081\u3066\u300D"],hl={n:"\u6226\u8ECA\u7832",rate:.75,speed:95,rocket:!0,splash:15,dmg:260,c:16760928,snd:[55,.6,1]},O={x:-6.5,y:0,z:12,yaw:2.4,v:0,vy:0,cd:0,ride:!1,sc:1.7,talk:5,kick:0,grp:new Ft,tur:new Ft,bar:new Ft,mz:new St,beacon:null};{let n=h=>new dt({color:h,roughness:.8,metalness:.2}),e=(h,u,f,d,m,_,p,g)=>{let y=new Ne(new vt(h,u,f),n(p));return y.position.set(d,m,_),y.castShadow=!0,(g||O.grp).add(y),y};e(3.2,1,5.2,0,1.05,0,6123322),e(3,.5,1.3,0,.9,2.85,5596474).rotation.x=-.5,e(.85,.95,5.6,-1.75,.5,0,2303263),e(.85,.95,5.6,1.75,.5,0,2303263),O.tur.position.set(0,1.55,-.2),e(2.2,.8,2.5,0,.4,0,6847041,O.tur),e(.6,.3,.6,.55,.95,-.45,3951141,O.tur),O.bar.position.set(0,.45,1.1);let t=new Ne(new oi(.15,.2,3.4,10).rotateX(Math.PI/2).translate(0,0,1.7),n(3951141));t.castShadow=!0,O.bar.add(t),O.mz.position.set(0,0,3.5),O.bar.add(O.mz),O.tur.add(O.bar),O.grp.add(O.tur);let i=document.createElement("canvas");i.width=256,i.height=52;let s=i.getContext("2d");s.fillStyle="#ffe14a",s.fillRect(0,0,256,52),s.fillStyle="#16101f",s.font="900 36px sans-serif",s.textAlign="center",s.textBaseline="middle",s.fillText("\u8EFD\u81EA\u52D5\u8ECA\u3067\u3059",128,28);let r=new Zi(i);r.colorSpace=Gt;for(let h of[-1,1]){let u=new Ne(new ls(2.8,.56),new ft({map:r}));u.position.set(h*1.62,1.26,0),u.rotation.y=h*Math.PI/2,O.grp.add(u)}let a=document.createElement("canvas");a.width=a.height=64;let o=a.getContext("2d");for(let[h,u,f]of[["#ffd400",6,32],["#2bb24c",58,32]])o.fillStyle=h,o.beginPath(),o.moveTo(32,14),o.lineTo(u,4),o.lineTo(u,40),o.lineTo(32,60),o.closePath(),o.fill();let l=new Zi(a);l.colorSpace=Gt;let c=new Ne(new ls(.8,.8),new ft({map:l,transparent:!0}));c.position.set(.9,1.1,-2.62),c.rotation.y=Math.PI,O.grp.add(c),O.beacon=new Ne(new oi(.5,.5,70,8,1,!0),new ft({color:10157914,transparent:!0,opacity:.4,blending:fs,depthWrite:!1,side:Nn})),O.beacon.position.y=38,O.grp.add(O.beacon),O.grp.position.set(O.x,O.y,O.z),O.grp.rotation.y=O.yaw,Qe.add(O.grp)}function W1(){O.ride=!0,sa=1.5,E.group.visible=!1,ue("tCar").classList.add("on"),Vn(),on("\u6226\u8ECA\u306B\u642D\u4E57\uFF08\u81EA\u79F0\u30FB\u8EFD\u81EA\u52D5\u8ECA\uFF09","\u6483\u3064\uFF1A\u4E3B\u7832\u3000JUMP\uFF1A\u6226\u8ECA\u30B8\u30E3\u30F3\u30D7\u3000\u4F53\u5F53\u305F\u308A\uFF1A\u30D3\u30EB\u304C\u6298\u308C\u308B")}var X1=Xs;Xs=function(){if(O.ride){O.ride=!1,sa=0,E.group.visible=!0,ke.set(O.x+Math.cos(O.yaw)*3.8,O.y,O.z-Math.sin(O.yaw)*3.8),Vs(ke,.6),E.pos.set(ke.x,O.y+.3,ke.z),E.vel.set(0,0,0),E.vy=3,E.onGround=!1,ue("tCar").classList.remove("on"),pt("\u6226\u8ECA\u304B\u3089\u964D\u308A\u305F\uFF08\u8DEF\u99D0\uFF09");return}if(!me.car&&!Y.ride&&!ns&&Math.hypot(O.x-E.pos.x,O.z-E.pos.z)<6.5&&Math.abs(O.y-E.pos.y)<6){W1();return}return X1()};var Zr=new ht,ag=new ht,ul=new ht;function q1(){let n=nu.find(e=>e.life<=0);n&&(O.cd=hl.rate,O.kick=1,O.mz.getWorldPosition(Zr),El(ag),ul.copy(ag).sub(Zr).normalize(),n.m.position.copy(Zr),n.v.copy(ul).multiplyScalar(hl.speed),n.life=2.4,n.g=hl,n.m.visible=!0,n.m.material.color.setHex(hl.c),n.m.scale.set(.42,.42,1.5),n.m.lookAt(Zr.x+ul.x,Zr.y+ul.y,Zr.z+ul.z),es.position.copy(Zr),es.scale.setScalar(3.6),es.material.color.setHex(16771488),es.visible=!0,xl=.07,Yd(hl),He=Math.max(He,.35),O.v-=3,H.tankShot++)}function Y1(n,e,t,i){let s=(i?25:15)*H.speedMul,r=-Math.sin(lt),a=-Math.cos(lt),o=Math.cos(lt),l=-Math.sin(lt),c=r*t+o*e,h=a*t+l*e,u=Math.min(1,Math.hypot(c,h));if(u>.1){let y=Math.atan2(c,h),S=Math.atan2(Math.sin(y-O.yaw),Math.cos(y-O.yaw));O.yaw+=Math.max(-2.4*n,Math.min(2.4*n,S)),O.v+=(s*u*Math.max(0,Math.cos(S))-O.v)*Math.min(1,n*1.8)}else O.v-=O.v*Math.min(1,n*2.5);let f=Math.sin(O.yaw),d=Math.cos(O.yaw);O.x+=f*O.v*n,O.z+=d*O.v*n;let m=Gi(O.x,O.z);Gs&&O.y<=m+.02&&(O.vy=13,H.tankJump++,Mr()),Gs=!1,O.vy-=H.grav*n,O.y+=O.vy*n,O.y<=m&&(O.vy<-8&&(Jn(O.x,1,O.z,11,150),pt(Mt(V1))),O.y=m,O.vy=0),ke.set(O.x,O.y,O.z);let _=O.x,p=O.z;if(Vs(ke,2.4),Math.abs(ke.x-_)+Math.abs(ke.z-p)>.001){let y=Math.sign(O.v||1),S=Gn(_+f*3.2*y,O.y+.6,p+d*3.2*y,1.6);S&&!S.tower&&!S.dead&&(Fn(S,(130+Math.abs(O.v)*30)*n),He=Math.max(He,.2),gn(.25),S.dead&&(H.tankKill++,Jt(O,Mt(G1),2.4))),O.x=ke.x,O.z=ke.z,O.v*=1-Math.min(1,n*3)}O.x=Math.max(-de+3,Math.min(de-3,O.x)),O.z=Math.max(-de+3,Math.min(de-3,O.z));let g=Math.abs(O.v);if(g>2||O.y>m+.5){for(let y of sn){if(y.mode===1||y.mode===2)continue;let S=y.x-O.x,M=y.z-O.z;Math.abs(S)<4.2&&Math.abs(M)<4.2&&Math.hypot(S,M)<4&&Math.abs(y.y-O.y)<2.5&&(Ws(y,f*O.v*1.2,d*O.v*1.2,!1),He=Math.max(He,.25))}for(let y of jt){if(y.st!==0)continue;let S=y.x-O.x,M=y.z-O.z;Math.abs(S)<4&&Math.abs(M)<4&&Math.hypot(S,M)<2.7+.5*y.sc&&y.y-O.y<3&&di(y,f*O.v*.8+oe(-5,5),7+g*.4,d*O.v*.8+oe(-5,5))}for(let y of mn)y.st!==1&&Math.hypot(y.x-O.x,y.z-O.z)<3.2&&ys(y,f*O.v+oe(-4,4),9+g*.3,d*O.v+oe(-4,4));for(let y of Hn)y.st!==0&&y.st!==2||Math.hypot(y.x-O.x,y.z-O.z)<3.4&&ks(y,f*O.v+oe(-4,4),10+g*.3,d*O.v+oe(-4,4))}E.pos.set(O.x,O.y,O.z),E.vel.set(0,0,0),E.vy=0,E.onGround=!0,E.facing=O.yaw}function K1(n,e){if(O.cd-=n,O.kick=Math.max(0,O.kick-n*5),O.ride){let i=Math.max(-.12,Math.min(.7,-(pn-.3)*1.15)),s=lt+Math.PI-O.yaw-O.tur.rotation.y;O.tur.rotation.y+=Math.atan2(Math.sin(s),Math.cos(s))*Math.min(1,n*7),O.bar.rotation.x+=(-i-O.bar.rotation.x)*Math.min(1,n*8),ct==="play"&&_t.firing&&O.cd<=0&&q1()}else{O.v=0;let i=Gi(O.x,O.z);O.y>i?(O.vy-=H.grav*n,O.y=Math.max(i,O.y+O.vy*n)):(O.y=i,O.vy=0);let s=Math.hypot(O.x-E.pos.x,O.z-E.pos.z);if(ct==="play"&&s>170){let r=lt+Math.PI+oe(-.5,.5),a=ho(E.pos.x+Math.sin(r)*46,E.pos.z+Math.cos(r)*46);ke.set(a[0]+3.5,0,a[1]+3.5),Vs(ke,2.8),O.x=ke.x,O.z=ke.z,O.yaw=oe(0,6.28),O.y=Gi(O.x,O.z)}O.talk-=n,O.talk<=0&&s<18&&ct==="play"&&(O.talk=6+Math.random()*6,Jt(O,Mt(H1),3))}O.beacon.visible=!O.ride,O.beacon.material.opacity=.4+Math.sin(e*3)*.15,O.bar.position.z=1.1-O.kick*.5;let t=O.grp;t.position.set(O.x,O.y,O.z),t.rotation.y=O.yaw}mi.push({n:"\u7D0D\u8ECA\u306E\u304A\u77E5\u3089\u305B\uFF08\u983C\u3093\u3067\u306A\u3044\uFF09",s:"\u6226\u8ECA\u304C\u5C4A\u304D\u307E\u3057\u305F\u3002\u672C\u4EBA\u306F\u8EFD\u81EA\u52D5\u8ECA\u3060\u3068\u8A00\u3063\u3066\u3044\u307E\u3059",d:12,on(){if(O.ride){pt("\u6226\u8ECA\u300C\u3082\u3046\u4E57\u3063\u3066\u308B\u3067\u3057\u3087\u300D");return}let n=lt+Math.PI;ke.set(E.pos.x+Math.sin(n)*7,0,E.pos.z+Math.cos(n)*7),Vs(ke,2.8),O.x=ke.x,O.z=ke.z,O.y=Gi(O.x,O.z)+30,O.vy=0,O.yaw=n,O.talk=1.5,Vn()},off(){}});su.push("\u3010\u4EA4\u901A\u3011\u6226\u8ECA\u3001\u8EFD\u81EA\u52D5\u8ECA\u3068\u3057\u3066\u8ECA\u691C\u306B\u6311\u307F\u3001\u691C\u67FB\u5834\u304C\u534A\u58CA","\u3010\u901F\u5831\u3011\u8DEF\u4E0A\u99D0\u8ECA\u306E\u6226\u8ECA\u3001\u300C\u5F85\u6A5F\u3067\u3059\u300D\u3068\u4F9B\u8FF0","\u3010\u7D4C\u6E08\u3011\u8EFD\u81EA\u52D5\u8ECA\u7A0E\u3001\u6226\u8ECA\u306B\u3082\u9069\u7528\u304B\u3002\u672C\u4EBA\u306F\u6B53\u8FCE");rn.push(["tk1","\u8EFD\u81EA\u52D5\u8ECA\uFF08\u81EA\u79F0\uFF09","\u6226\u8ECA\u306B\u4E57\u308B",()=>O.ride]);rn.push(["tk2","\u8ECA\u7DDA\u5909\u66F4\uFF08\u5EFA\u7269\u3054\u3068\uFF09","\u6226\u8ECA\u306E\u4F53\u5F53\u305F\u308A\u3067\u30D3\u30EB\u30925\u68DF\u305F\u304A\u3059",()=>H.tankKill>=5]);rn.push(["tk3","\u7A7A\u98DB\u3076\u8EFD\u81EA\u52D5\u8ECA","\u6226\u8ECA\u306710\u56DE\u30B8\u30E3\u30F3\u30D7\u3059\u308B",()=>H.tankJump>=10]);var Ud=["\u570F\u5916","\u30A2\u30F3\u30C6\u30CA1\u672C","\u30A2\u30F3\u30C6\u30CA3\u672C","\u6DF7\u7DDA\u6C17\u5473","\u30E9\u30B8\u30AA\u304C\u52DD\u624B\u306B\u9CF4\u308B","\u6BD2\u96FB\u6CE2","\u602A\u96FB\u6CE2","\u6B69\u304F\u57FA\u5730\u5C40","\u96FB\u6CE2\u5854\uFF08\u672C\u4EBA\uFF09","\u5468\u6CE2\u6570\u305D\u306E\u3082\u306E","\u6982\u5FF5","\u904B\u55B6\u5074"],yt={chaos:0,destroyed:0,flung:0,sec:0,runs:0,kin:0,lv:0,mul:1};try{let n=JSON.parse(localStorage.getItem("gc_life")||"null");if(n)for(let e of["chaos","destroyed","flung","sec","runs","kin"])Number.isFinite(n[e])&&(yt[e]=n[e])}catch{}var Kg=n=>Math.floor(Math.sqrt(Math.max(0,n)/1500)),$g=n=>n<Ud.length?Ud[n]:`\u904B\u55B6\u5074\uFF08${n-Ud.length+2}\u5468\u76EE\uFF09`;function Zg(n){yt.lv=n,yt.mul=1+Math.min(50,n)*.03}Zg(Kg(yt.chaos));var Fd=0,Od=0,zd=0,Bd=5,og=!1,Fh=0,kd=0;function Rl(){try{localStorage.setItem("gc_life",JSON.stringify({chaos:Math.floor(yt.chaos),destroyed:yt.destroyed,flung:yt.flung,sec:Math.floor(yt.sec),runs:yt.runs,kin:yt.kin}))}catch{}}addEventListener("pagehide",Rl);document.addEventListener("visibilitychange",()=>{document.hidden&&Rl()});function $1(){return`\u96FB\u6CE2Lv.${yt.lv}\u300C${$g(yt.lv)}\u300D\u30AB\u30AA\u30B9\u500D\u7387 \xD7${yt.mul.toFixed(2)} \uFF0F \u7D2F\u8A08\uFF1A\u30AB\u30AA\u30B9 ${Math.floor(yt.chaos).toLocaleString()} \u30FB \u5D29\u58CA ${yt.destroyed.toLocaleString()} \u68DF \u30FB \u3075\u3063\u3068\u3070\u3057 ${yt.flung.toLocaleString()} \u4EBA \u30FB \u91D1 ${yt.kin} \u500B \u30FB ${Math.floor(yt.sec/60)} \u5206 \u30FB \u6765\u8A2A ${yt.runs} \u56DE`}var lg=[16730832,4915136,16769354,8042751,16742970];function Z1(){let n=lt+Math.PI+oe(-.6,.6),e=16+Math.random()*22;ke.set(E.pos.x+Math.sin(n)*e,E.pos.y+5+Math.random()*12,E.pos.z+Math.cos(n)*e),Ot(ke,3+Math.random()*3,lg[Math.floor(Math.random()*lg.length)],.7),Ot(ke,1.5,16777215,.35)}function J1(n){og||(og=!0,yt.runs++,Fd=H.chaos,Od=H.destroyed,zd=dr,yt.runs>1&&setTimeout(()=>pt(`\u304A\u304B\u3048\u308A\u306A\u3055\u3044\uFF08${yt.runs}\u56DE\u76EE\uFF09\u96FB\u6CE2Lv.${yt.lv}`),2600)),yt.sec+=n,yt.chaos+=Math.max(0,H.chaos-Fd),Fd=H.chaos,yt.destroyed+=Math.max(0,H.destroyed-Od),Od=H.destroyed,yt.flung+=Math.max(0,dr-zd),zd=dr;let e=Kg(yt.chaos);e>yt.lv&&(Zg(e),on(`\u96FB\u6CE2\u30EC\u30D9\u30EB ${e}\uFF1A${$g(e)}`,`\u30AB\u30AA\u30B9\u500D\u7387 \xD7${yt.mul.toFixed(2)}\uFF08\u30EA\u30ED\u30FC\u30C9\u3057\u3066\u3082\u6B8B\u308A\u307E\u3059\uFF09`),Ti(),kd=9,Fh=0,Rl()),kd>0&&(Fh-=n,Fh<=0&&(Fh=.22,kd--,Z1())),Bd-=n,Bd<=0&&(Bd=6,Rl())}rn.push(["lv3","\u53D7\u4FE1\u611F\u5EA6\u826F\u597D","\u96FB\u6CE2\u30EC\u30D9\u30EB3\u306B\u306A\u308B\uFF08\u7D2F\u8A08\u30AB\u30AA\u30B9\u3067\u4E0A\u304C\u308B\uFF09",()=>yt.lv>=3]);rn.push(["lv8","\u96FB\u6CE2\u5854\uFF08\u672C\u4EBA\uFF09","\u96FB\u6CE2\u30EC\u30D9\u30EB8\u306B\u306A\u308B",()=>yt.lv>=8]);H.kin=0;var sp=["\u96E8","\u7121","\u96FB","\u6CE2","\u865A","\u7A0E"],tu=Ei?26:56,cg=10,j1=["\u300C\u7A0E\u300D\u304C\u964D\u3063\u3066\u304D\u305F\u3002\u3088\u3051\u3066","\u8AAD\u3081\u308B\u96E8\u3001\u306F\u3058\u3081\u3066","\u5098\u306B\u300C\u7121\u300D\u304C\u7A4D\u3082\u308B","\u4ECA\u65E5\u306E\u964D\u6C34\u78BA\u7387\u306F\u6F22\u5B57\u3067\u3059","\u300C\u865A\u300D\u304C\u76EE\u306B\u5165\u3063\u305F","\u6D17\u6FEF\u7269\u304C\u6587\u7AE0\u306B\u306A\u3063\u305F","\u96E8\u3060\u3068\u601D\u3063\u305F\u3089\u6587\u5B57\u3002\u6587\u5B57\u3060\u3068\u601D\u3063\u305F\u3089\u7A0E","\u300C\u6CE2\u300D\u306B\u6253\u305F\u308C\u3066\u53D7\u4FE1\u611F\u5EA6\u304C\u4E0A\u304C\u3063\u305F"],Q1=["\u91D1\u3092\u62FE\u3063\u305F\uFF08\u6982\u5FF5\uFF09","\u300C\u91D1\u300D\u306F\u8AAD\u3080\u3082\u306E\u3067\u306F\u306A\u3044\u3002\u62FE\u3046\u3082\u306E\u3060","\u91D1\uFF08\u304D\u3093\uFF09\u304B\u91D1\uFF08\u304B\u306D\uFF09\u304B\u306F\u6C17\u5206","\u62FE\u5F97\u7269\u306F\u5C4A\u3051\u307E\u3057\u3087\u3046\uFF08\u5C4A\u3051\u306A\u3044\uFF09","\u8CA1\u5E03\u304C\u91CD\u3044\uFF08\u6C17\u304C\u3059\u308B\uFF09"],Rt={t:0,k:0,next:55,say:2,drops:[],kin:[],meshes:[],kinMesh:null};{let n=(e,t,i,s,r)=>{let a=document.createElement("canvas");a.width=a.height=64;let o=a.getContext("2d");o.font="900 50px sans-serif",o.textAlign="center",o.textBaseline="middle",o.shadowColor=i,o.shadowBlur=8,o.fillStyle=t,o.fillText(e,32,35);let l=new Zi(a);l.colorSpace=Gt;let c=new fn(new ls(r,r),new ft({map:l,transparent:!0,depthWrite:!1,side:Nn}),s);return c.frustumCulled=!1,c.visible=!1,c.count=0,Qe.add(c),c};for(let e of sp)Rt.meshes.push(n(e,"#e8f6ff","#3ad0ff",tu,1.5));Rt.kinMesh=n("\u91D1","#ffd84a","#ff9a00",cg,2.3);for(let e=0;e<sp.length*tu;e++)Rt.drops.push({x:1e6,y:0,z:0,v:0});for(let e=0;e<cg;e++)Rt.kin.push({x:0,y:0,z:0,t:0,on:!1})}var Bs=new St;function gp(n){Rt.t=Math.max(Rt.t,n)}function eE(n,e){Rt.t-=n,ct==="play"&&(Rt.next-=n,Rt.next<=0&&(Rt.next=150+Math.random()*150,gp(35),pt("\u5929\u6C17\uFF1A\u6F22\u5B57\uFF08\u3068\u3053\u308D\u306B\u3088\u308A\u91D1\uFF09"))),Rt.k+=((Rt.t>0?1:0)-Rt.k)*Math.min(1,n*.8);let t=Rt.k>.02;for(let l of Rt.meshes)l.visible=t;if(Rt.kinMesh.visible=t||Rt.kin.some(l=>l.on),!Rt.kinMesh.visible)return;let i=$t.position.x,s=$t.position.z,r=t?Math.floor(tu*Rt.k):0;Bs.rotation.set(0,lt,0);for(let l=0;l<sp.length;l++){let c=Rt.meshes[l];c.count=r;for(let h=0;h<r;h++){let u=Rt.drops[l*tu+h];u.y-=u.v*n;let f=Math.abs(u.x-i)>34||Math.abs(u.z-s)>34;(u.y<0||f)&&(u.x=i+oe(-32,32),u.z=s+oe(-32,32),u.y=f?Math.random()*34:28+Math.random()*8,u.v=11+Math.random()*8),Bs.position.set(u.x,u.y,u.z),Bs.updateMatrix(),c.setMatrixAt(h,Bs.matrix)}c.instanceMatrix.needsUpdate=!0}let a=0,o=(O.ride||me.car||Y.ride?4.6:2.5)*Bn;for(let l of Rt.kin){if(!l.on){if(Rt.t>0&&ct==="play"&&Math.random()<n*.25){let h=Math.random()*6.28,u=8+Math.random()*30;ke.set(E.pos.x+Math.sin(h)*u,0,E.pos.z+Math.cos(h)*u),Vs(ke,1.6),l.on=!0,l.x=ke.x,l.z=ke.z,l.y=40,l.t=10}continue}if(l.y>1.4)l.y=Math.max(1.4,l.y-10*n);else if(l.t-=n,l.t<=0){l.on=!1;continue}if(ct==="play"&&Math.hypot(l.x-E.pos.x,l.z-E.pos.z)<o&&l.y-E.pos.y<4+o){l.on=!1,H.kin++,yt.kin++,Wt(300,Mt(Q1)),Ti(),ke.set(l.x,l.y,l.z),Ot(ke,2.2,16767050,.4);continue}let c=l.t<2.5&&Math.sin(e*22)>0?.01:1;Bs.position.set(l.x,l.y+Math.sin(e*4+l.x)*.15,l.z),Bs.scale.setScalar(c),Bs.updateMatrix(),Rt.kinMesh.setMatrixAt(a++,Bs.matrix)}if(Bs.scale.setScalar(1),Rt.kinMesh.count=a,Rt.kinMesh.instanceMatrix.needsUpdate=!0,Rt.t>0&&ct==="play"&&(Rt.say-=n,Rt.say<=0)){Rt.say=2.6;for(let l=0;l<12;l++){let c=jt[Math.floor(Math.random()*is)];if(c.st===0&&Math.hypot(c.x-E.pos.x,c.z-E.pos.z)<26){Jt(c,Mt(j1),3);break}}}}mi.push({n:"\u6F22\u5B57\u304C\u964D\u3063\u3066\u304D\u307E\u3059",s:"\u96E8\u306E\u4EE3\u308F\u308A\u3067\u3059\u3002\u91D1\u8272\u306E\u300C\u91D1\u300D\u306F\u62FE\u3048\u307E\u3059",d:30,on(){gp(30)},off(){}});su.push("\u3010\u5929\u6C17\u3011\u672C\u65E5\u306F\u6F22\u5B57\u3001\u3068\u3053\u308D\u306B\u3088\u308A\u91D1\u3002\u5098\u306F\u8AAD\u3081\u308B\u3082\u306E\u3092","\u3010\u7D4C\u6E08\u3011\u300C\u91D1\u300D\u304C\u964D\u3063\u305F\u5730\u57DF\u3067\u5730\u4FA1\u304C\u610F\u5473\u3092\u5931\u3046","\u3010\u793E\u4F1A\u3011\u964D\u3063\u3066\u304D\u305F\u300C\u7A0E\u300D\u3092\u7D0D\u3081\u3088\u3046\u3068\u3057\u305F\u7537\u6027\u3001\u7A93\u53E3\u3067\u56F0\u3089\u308C\u308B");rn.push(["kn1","\u91D1\uFF08\u6982\u5FF5\uFF09","\u964D\u3063\u3066\u304D\u305F\u300C\u91D1\u300D\u30921\u500B\u3072\u308D\u3046",()=>H.kin>=1]);rn.push(["kn2","\u91D1\u306E\u4EA1\u8005\uFF08\u8AAD\u307F\u65B9\u306F\u81EA\u7531\uFF09","\u300C\u91D1\u300D\u309215\u500B\u3072\u308D\u3046",()=>H.kin>=15]);var wn={ok:typeof speechSynthesis!="undefined"&&typeof SpeechSynthesisUtterance!="undefined",on:!0,v:null,chat:8,n:0};try{localStorage.getItem("gc_voice")==="0"&&(wn.on=!1)}catch{}function hg(){try{wn.v=speechSynthesis.getVoices().find(n=>/^ja/i.test(n.lang))||null}catch{}}if(wn.ok){hg();try{speechSynthesis.addEventListener("voiceschanged",hg)}catch{}}function lo(n,e){if(!(!wn.ok||!wn.on||!n))try{if(speechSynthesis.speaking||speechSynthesis.pending){if(!e)return;speechSynthesis.cancel()}let t=String(n),i=t.match(/^[^「]{0,10}「([^」]+)」/);if(i&&(t=i[1]),t=t.replace(/[（(]/g,"\u3001").replace(/[）)【】★◆◇「」]/g," ").replace(/[…・：]/g,"\u3001").trim(),!t)return;let s=new SpeechSynthesisUtterance(t.slice(0,64));s.lang="ja-JP",wn.v&&(s.voice=wn.v),s.pitch=.3+Math.random()*1.7,s.rate=.85+Math.random()*.65,s.volume=.85,speechSynthesis.speak(s),wn.n++}catch{wn.ok=!1}}function tE(n){wn.chat-=n}if(wn.ok){let n=document.createElement("button");n.className="pill",n.id="btnVoice",ue("btnRow").appendChild(n);let e=()=>{n.textContent=wn.on?"\u30DC\u30A4\u30B9 ON":"\u30DC\u30A4\u30B9 OFF"};e(),n.addEventListener("click",()=>{wn.on=!wn.on,e();try{localStorage.setItem("gc_voice",wn.on?"1":"0")}catch{}if(wn.on)lo("\u96FB\u6CE2\u3001\u53D7\u4FE1\u3057\u307E\u3057\u305F",!0);else try{speechSynthesis.cancel()}catch{}}),ue("startBtn").addEventListener("click",()=>lo("\u3088\u3046\u3053\u305D\u3002\u3053\u3053\u306F\u3001\u3060\u3044\u305F\u3044\u8857\u3067\u3059",!0))}H.slid=0;var nE=["\u5730\u9762\u304C\u659C\u3081\u3067\u3059","\u3059\u3079\u308B\u3002\u5168\u54E1\u3059\u3079\u308B","\u53F3\u306B\u5BC4\u3063\u3066\u307E\u3059\uFF08\u5168\u54E1\uFF09","\u6C34\u5E73\u3068\u3044\u3046\u6982\u5FF5\u304C\u8F9E\u4EFB\u3057\u307E\u3057\u305F","\u9774\u306E\u88CF\u304C\u4FE1\u7528\u3067\u304D\u306A\u3044","\u5742\u9053\u767A\u9032\u306E\u7DF4\u7FD2\u3067\u3059","\u3042\u3001\u3042\u3001\u3042\u3001\u3042\uFF08\u3059\u3079\u3063\u3066\u3044\u308B\uFF09","\u8857\u304C\u9996\u3092\u304B\u3057\u3052\u3066\u3044\u307E\u3059"],Tt={t:0,k:0,dx:1,dz:0,slip:0,say:1,roll:0};function Jg(n){let e=Math.random()*6.283;Tt.dx=Math.sin(e),Tt.dz=Math.cos(e),Tt.t=Math.max(Tt.t,n)}function iE(n){if(Tt.t-=n,Tt.k+=((Tt.t>0?1:0)-Tt.k)*Math.min(1,n*1.6),Tt.k<.01){Tt.roll=0;return}if(Tt.roll=-.3*Tt.k*(Tt.dx*Math.cos(lt)-Tt.dz*Math.sin(lt)),ct==="play"){if(!me.car&&!Y.ride&&!O.ride&&E.onGround){let e=(E.seated?7.5:4.5)*Tt.k;ke.set(E.pos.x+Tt.dx*e*n,E.pos.y,E.pos.z+Tt.dz*e*n),Vs(ke,.5),E.pos.x=Math.max(-de+2,Math.min(de-2,ke.x)),E.pos.z=Math.max(-de+2,Math.min(de-2,ke.z)),H.slid+=e*n}if(!(Tt.t<=0)){if(Tt.slip-=n,Tt.slip<=0){Tt.slip=.22,H.quiet=!0;for(let i=0,s=0;i<30&&s<3;i++){let r=jt[Math.floor(Math.random()*is)];r.st===0&&Math.hypot(r.x-E.pos.x,r.z-E.pos.z)<60&&(di(r,Tt.dx*oe(7,13),oe(2.5,5),Tt.dz*oe(7,13)),s++)}let e=mn[Math.floor(Math.random()*mn.length)];e&&e.st!==1&&Math.random()<.3&&ys(e,Tt.dx*14,4,Tt.dz*14);let t=Hn[Math.floor(Math.random()*Hn.length)];t&&(t.st===0||t.st===2)&&Math.random()<.3&&ks(t,Tt.dx*13,5,Tt.dz*13),H.quiet=!1}if(Tt.say-=n,Tt.say<=0){Tt.say=2.4;for(let e=0;e<12;e++){let t=jt[Math.floor(Math.random()*is)];if(Math.hypot(t.x-E.pos.x,t.z-E.pos.z)<26){Jt(t,Mt(nE),2.8);break}}}}}}mi.push({n:"\u5730\u9762\u304C\u659C\u3081\u3067\u3059",s:"\u6C34\u5E73\u304C\u8F9E\u4EFB\u3057\u307E\u3057\u305F\u3002\u5168\u54E1\u3059\u3079\u308A\u307E\u3059",d:16,on(){Jg(16),gn(.5)},off(){}});su.push("\u3010\u5730\u7406\u3011\u8857\u304C\u7D0417\u5EA6\u304B\u305F\u3080\u304F\u3002\u5E02\u306F\u300C\u898B\u308B\u5074\u306E\u554F\u984C\u300D\u3068\u8AAC\u660E","\u3010\u4EA4\u901A\u3011\u5742\u9053\u767A\u9032\u306E\u8B1B\u7FD2\u3001\u8857\u5168\u4F53\u3067\u5F37\u5236\u958B\u50AC");rn.push(["tl1","\u5742\u9053\u306E\u4F4F\u4EBA","\u659C\u3081\u306B\u306A\u3063\u305F\u8857\u3067\u5408\u8A08100m\u3059\u3079\u308B",()=>H.slid>=100]);H.comboMax=0;var Hd=[[5,"\u3084\u3084\u9023\u9396"],[10,"\u9023\u9396\uFF08\u6545\u610F\uFF09"],[20,"\u3084\u308A\u3059\u304E"],[35,"\u707D\u5BB3\u306E\u81EA\u899A\u3042\u308A"],[50,"\u3082\u306F\u3084\u5929\u6C17"],[75,"\u904B\u55B6\u304C\u898B\u3066\u3044\u307E\u3059"],[100,"\u6982\u5FF5\u304C\u5272\u308C\u307E\u3057\u305F"],[150,"\u8857\u300C\u3082\u3046\u3044\u3044\u3067\u3059\u300D"],[250,"\u6570\u3048\u308B\u306E\u3092\u3084\u3081\u307E\u3057\u305F"]],Pt={n:0,t:0,tier:-1,pulse:0,ann:null},jg=()=>1+Math.min(Pt.n,100)*.02;function sE(){Pt.n++,Pt.t=2.6,Pt.pulse=1,Pt.n>H.comboMax&&(H.comboMax=Pt.n);let n=-1;for(let e=0;e<Hd.length;e++)Pt.n>=Hd[e][0]&&(n=e);return n>Pt.tier&&(Pt.tier=n,Pt.ann=Hd[n]),jg()}function rE(n){if(Pt.ann&&(pt(`${Pt.ann[0]}\u9023\u9396\uFF1A${Pt.ann[1]}`),lo(Pt.ann[1]),Ti(),Pt.ann=null),Pt.n>0&&(Pt.t-=n,Pt.t<=0)){if(Pt.n>=10){let i=Pt.n*20;H.chaos+=i,pt(`${Pt.n}\u9023\u9396\u304A\u308F\u308A\uFF08\u30DC\u30FC\u30CA\u30B9 +${i.toLocaleString()}\uFF09`)}Pt.n=0,Pt.tier=-1}Pt.pulse=Math.max(0,Pt.pulse-n*4);let e=ue("hudCombo"),t=Pt.n>=2?`\u9023\u9396 ${Pt.n} \xD7${jg().toFixed(2)}`:"";e.textContent!==t&&(e.textContent=t),e.style.transform=Pt.pulse>0?`scale(${(1+Pt.pulse*.3).toFixed(2)})`:""}rn.push(["cb1","\u3084\u308A\u3059\u304E","20\u9023\u9396\u3059\u308B\uFF082.6\u79D2\u4EE5\u5185\u306B\u6B21\u3092\u3075\u3063\u3068\u3070\u3059\uFF09",()=>H.comboMax>=20]);rn.push(["cb2","\u904B\u55B6\u304C\u898B\u3066\u3044\u307E\u3059","80\u9023\u9396\u3059\u308B",()=>H.comboMax>=80]);rn.push(["cb3","\u8857\u300C\u3082\u3046\u3044\u3044\u3067\u3059\u300D","200\u9023\u9396\u3059\u308B",()=>H.comboMax>=200]);H.chairBomb=0;var aE=["\u547C\u3070\u308C\u305F\u306E\u3067\u98DB\u3073\u307E\u3059","\u7740\u5E2D\u306E\u307E\u307E\u53C2\u308A\u307E\u3059","\u96C6\u5408\u5834\u6240\u3001\u7A7A\u306A\u3093\u3067\u3059\u306D","\u7B1B\u306E\u97F3\u304C\u3057\u305F\u6C17\u304C\u3057\u3066","\u3059\u30FC\u30FC\u30FC\u30FC\u3063\uFF08\u4E0A\u65B9\u5411\uFF09"],ug=new ht;function Qg(n){if(!mn.length){pt("\u30A4\u30B9\u304C\u307E\u3060\u51FA\u52E4\u3057\u3066\u3044\u307E\u305B\u3093");return}let e=0;for(let t of mn){if(t.st===1)continue;let i=n.x-t.x,s=n.z-t.z;if(Math.hypot(i,s)>280)continue;let r=1.15+e*.14;t.st=1,t.bomb=!0,t.y=Math.max(t.y,.3),t.vx=i/r,t.vz=s/r,t.vy=(n.y-t.y)/r+.5*H.grav*r,t.wx=oe(-6,6),t.wz=oe(-6,6),e<2&&Jt(t,Mt(aE),2.2),e++}e?(pt(`\u30A4\u30B9\u3001\u96C6\u5408\uFF08${e}\u811A\u30FB\u7A7A\u304B\u3089\uFF09`),Vn()):pt("\u30A4\u30B9\u306F\u5168\u54E1\u3001\u7A7A\u306B\u3044\u307E\u3059")}function oE(n,e){let t=n.y>.5&&n.vy<0?Gn(n.x,n.y+.5,n.z,.4):null;if(!t&&!(n.y<=.3&&n.vy<0))return;n.bomb=!1,H.chairBomb++;let i=Math.max(1,n.y);ke.set(n.x,i,n.z),Ot(ke,7,8042751,.45),Ot(ke,3,16777215,.3),Jn(n.x,i,n.z,10,110),t&&(n.vx*=-.4,n.vz*=-.4,n.x+=n.vx*e*2,n.z+=n.vz*e*2,n.vy=6)}{let n={n:"\u30A4\u30B9\u53EC\u559A\u7B1B",rate:2.4,auto:!1,speed:1,spread:0,pel:1,snd:[990,.45,0],c:8042751,dmg:0,parts:[[.07,.07,.34,0,.1,.12,8042751],[.11,.11,.1,0,.1,.3,16777215],[.05,.1,.06,0,0,.05,1]],muz:.36,shoot(){El(ug),Qg(ug)}};ru(n),Dn.push(n)}rn.push(["cw1","\u7740\u5E2D\u7206\u6483","\u30A4\u30B9\u53EC\u559A\u7B1B\u3067\u547C\u3093\u3060\u30A4\u30B9\u309220\u811A\u7740\u5F3E\u3055\u305B\u308B",()=>H.chairBomb>=20]);Bg();requestAnimationFrame(Ag);window.__gc={combo:Pt,callChairs:Qg,voice:wn,denpaSay:lo,tilt:Tt,startTilt:Jg,life:yt,rain:Rt,startRain:gp,saveLife:Rl,tank:O,setGiant(n){_s=n},starPower:Yg,get giantS(){return Bn},day:ee,spawnDay:qg,hurtDay:Al,tod:ui,setTod:Xg,get sgRide(){return ns},wave:Xe,startWave:Vg,hand:j,startHand:Gg,achGot:mr,ACH:rn,toggleAch:au,setCam(n,e){lt=n,pn=e},snapToRoad:ho,moon:ae,startMoon:zg,sausages:Hn,ufo:Y,boss:se,spawnBoss:Fg,hurtBoss:ao,EVENTS:mi,holes:pr,chairs:mn,ruins:jr,growing:Jr,mission:At,world:H,drive:me,cars:sn,npcs:jt,damage:Fn,blast:Jn,toggleCar:Xs,startEvent:Pg,weapon:_t,GUNS:Dn,equip:fr,player:E,camera:$t,blocks:pi,stars:xr,get state(){return ct}};})();
