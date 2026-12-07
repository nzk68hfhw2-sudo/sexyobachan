(()=>{var Zm=0,xf=1,Jm=2;var aa=1,jm=2,io=3,bs=0,Vn=1,Ln=2,oa=0,so=1,as=2,yf=3,_f=4,Qm=5;var la=100,e0=101,t0=102,n0=103,i0=104,s0=200,r0=201,a0=202,o0=203,Mf=204,vf=205,l0=206,c0=207,h0=208,u0=209,f0=210,d0=211,p0=212,m0=213,g0=214,Ic=0,Pc=1,Lc=2,Ha=3,Nc=4,Dc=5,Uc=6,zc=7,Sf=0,x0=1,y0=2,Es=0,bf=1,Ef=2,Tf=3,_l=4,wf=5,Af=6,Rf=7,rf="attached",_0="detached",Cf=300,ca=301,ro=302,th=303,nh=304,ss=1e3,Gi=1001,Ga=1002,pn=1003,ih=1004;var ha=1005;var In=1006,ao=1007;var Xi=1008;var Ei=1009,If=1010,Pf=1011,oo=1012,sh=1013,os=1014,Di=1015,ls=1016,rh=1017,ah=1018,ua=1020,Lf=35902,Nf=35899,Df=1021,Uf=1022,qi=1023,Ws=1026,js=1027,oh=1028,lh=1029,Sr=1030,ch=1031;var hh=1033,Ml=33776,vl=33777,Sl=33778,bl=33779,uh=35840,fh=35841,dh=35842,ph=35843,mh=36196,gh=37492,xh=37496,yh=37488,_h=37489,El=37490,Mh=37491,vh=37808,Sh=37809,bh=37810,Eh=37811,Th=37812,wh=37813,Ah=37814,Rh=37815,Ch=37816,Ih=37817,Ph=37818,Lh=37819,Nh=37820,Dh=37821,Uh=36492,zh=36494,Fh=36495,Oh=36283,Bh=36284,Tl=36285,kh=36286;var $r=2300,Kr=2301,Rc=2302,af=2303,of=2400,lf=2401,cf=2402,M0=2500;var zf=0,wl=1,lo=2,v0=3200;var Hh=0,S0=1,Qs="",qt="srgb",di="srgb-linear",Yo="linear",Ht="srgb";var Cc=7680;var b0=519,E0=512,T0=513,w0=514,Ff=515,A0=516,R0=517,Of=518,Bf=519,kf=35044;var Hf="300 es",Vi=2e3,Va=2001;function sy(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function ry(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}function Wa(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function C0(){let n=Wa("canvas");return n.style.display="block",n}var hm={},Xa=null;function $o(...n){let e="THREE."+n.shift();Xa?Xa("log",e,...n):console.log(e,...n)}function I0(n){let e=n[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=n[1];t&&t.isStackTrace?n[0]+=" "+t.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function He(...n){n=I0(n);let e="THREE."+n.shift();if(Xa)Xa("warn",e,...n);else{let t=n[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...n)}}function je(...n){n=I0(n);let e="THREE."+n.shift();if(Xa)Xa("error",e,...n);else{let t=n[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...n)}}function Yr(...n){let e=n.join(" ");e in hm||(hm[e]=!0,He(...n))}function P0(n,e,t){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:i()}}setTimeout(r,t)})}var L0={[Ic]:Ic,[Lc]:Uc,[Nc]:Nc,[Ha]:Dc,[Pc]:Pc,[Uc]:Lc,[zc]:zc,[Dc]:Ha},_s=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){let i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){let i=this._listeners;if(i===void 0)return;let s=i[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let i=t[e.type];if(i!==void 0){e.target=this;let s=i.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},ri=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],um=1234567,Xo=Math.PI/180,Zr=180/Math.PI;function Ts(){let n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(ri[n&255]+ri[n>>8&255]+ri[n>>16&255]+ri[n>>24&255]+"-"+ri[e&255]+ri[e>>8&255]+"-"+ri[e>>16&15|64]+ri[e>>24&255]+"-"+ri[t&63|128]+ri[t>>8&255]+"-"+ri[t>>16&255]+ri[t>>24&255]+ri[i&255]+ri[i>>8&255]+ri[i>>16&255]+ri[i>>24&255]).toLowerCase()}function Mt(n,e,t){return Math.max(e,Math.min(t,n))}function Gf(n,e){return(n%e+e)%e}function ay(n,e,t,i,s){return i+(n-e)*(s-i)/(t-e)}function oy(n,e,t){return n!==e?(t-n)/(e-n):0}function qo(n,e,t){return(1-t)*n+t*e}function ly(n,e,t,i){return qo(n,e,1-Math.exp(-t*i))}function cy(n,e=1){return e-Math.abs(Gf(n,e*2)-e)}function hy(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*(3-2*n))}function uy(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*n*(n*(n*6-15)+10))}function fy(n,e){return n+Math.floor(Math.random()*(e-n+1))}function dy(n,e){return n+Math.random()*(e-n)}function py(n){return n*(.5-Math.random())}function my(n){n!==void 0&&(um=n);let e=um+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function gy(n){return n*Xo}function xy(n){return n*Zr}function yy(n){return n>0&&Number.isInteger(n)&&2**Math.round(Math.log2(n))===n}function _y(n){return Math.pow(2,Math.ceil(Math.log(n)/Math.LN2))}function Vf(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function My(n,e,t,i,s){let r=Math.cos,a=Math.sin,o=r(t/2),l=a(t/2),c=r((e+i)/2),h=a((e+i)/2),u=r((e-i)/2),f=a((e-i)/2),d=r((i-e)/2),m=a((i-e)/2);switch(s){case"XYX":n.set(o*h,l*u,l*f,o*c);break;case"YZY":n.set(l*f,o*h,l*u,o*c);break;case"ZXZ":n.set(l*u,l*f,o*h,o*c);break;case"XZX":n.set(o*h,l*m,l*d,o*c);break;case"YXY":n.set(l*d,o*h,l*m,o*c);break;case"ZYZ":n.set(l*m,l*d,o*h,o*c);break;default:He("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Gh(n){switch(n.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Wf(n,e){if(e.constructor===Float32Array)return n;let t=Gh(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(n/t,-1)}function Xf(n,e){if(e.constructor===Float32Array)return n;let t=Gh(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(n*t)}var Vh={DEG2RAD:Xo,RAD2DEG:Zr,generateUUID:Ts,clamp:Mt,euclideanModulo:Gf,mapLinear:ay,inverseLerp:oy,lerp:qo,damp:ly,pingpong:cy,smoothstep:hy,smootherstep:uy,randInt:fy,randFloat:dy,randFloatSpread:py,seededRandom:my,degToRad:gy,radToDeg:xy,isPowerOfTwo:yy,ceilPowerOfTwo:_y,floorPowerOfTwo:Vf,setQuaternionFromProperEuler:My,normalize:Xf,denormalize:Wf},Zf=class Zf{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,i=this.y,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6],this.y=s[1]*t+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Mt(this.x,e.x,t.x),this.y=Mt(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Mt(this.x,e,t),this.y=Mt(this.y,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Mt(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(Mt(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let i=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*i-a*s+e.x,this.y=r*s+a*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Zf.prototype.isVector2=!0;var rt=Zf,pi=class{constructor(e=0,t=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=s}static slerpFlat(e,t,i,s,r,a,o){let l=i[s+0],c=i[s+1],h=i[s+2],u=i[s+3],f=r[a+0],d=r[a+1],m=r[a+2],y=r[a+3];if(u!==y||l!==f||c!==d||h!==m){let p=l*f+c*d+h*m+u*y;p<0&&(f=-f,d=-d,m=-m,y=-y,p=-p);let g=1-o;if(p<.9995){let _=Math.acos(p),b=Math.sin(_);g=Math.sin(g*_)/b,o=Math.sin(o*_)/b,l=l*g+f*o,c=c*g+d*o,h=h*g+m*o,u=u*g+y*o}else{l=l*g+f*o,c=c*g+d*o,h=h*g+m*o,u=u*g+y*o;let _=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=_,c*=_,h*=_,u*=_}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,i,s,r,a){let o=i[s],l=i[s+1],c=i[s+2],h=i[s+3],u=r[a],f=r[a+1],d=r[a+2],m=r[a+3];return e[t]=o*m+h*u+l*d-c*f,e[t+1]=l*m+h*f+c*u-o*d,e[t+2]=c*m+h*d+o*f-l*u,e[t+3]=h*m-o*u-l*f-c*d,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,s){return this._x=e,this._y=t,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let i=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(i/2),h=o(s/2),u=o(r/2),f=l(i/2),d=l(s/2),m=l(r/2);switch(a){case"XYZ":this._x=f*h*u+c*d*m,this._y=c*d*u-f*h*m,this._z=c*h*m+f*d*u,this._w=c*h*u-f*d*m;break;case"YXZ":this._x=f*h*u+c*d*m,this._y=c*d*u-f*h*m,this._z=c*h*m-f*d*u,this._w=c*h*u+f*d*m;break;case"ZXY":this._x=f*h*u-c*d*m,this._y=c*d*u+f*h*m,this._z=c*h*m+f*d*u,this._w=c*h*u-f*d*m;break;case"ZYX":this._x=f*h*u-c*d*m,this._y=c*d*u+f*h*m,this._z=c*h*m-f*d*u,this._w=c*h*u+f*d*m;break;case"YZX":this._x=f*h*u+c*d*m,this._y=c*d*u+f*h*m,this._z=c*h*m-f*d*u,this._w=c*h*u-f*d*m;break;case"XZY":this._x=f*h*u-c*d*m,this._y=c*d*u-f*h*m,this._z=c*h*m+f*d*u,this._w=c*h*u+f*d*m;break;default:He("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let i=t/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,i=t[0],s=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],h=t[6],u=t[10],f=i+o+u;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(h-l)*d,this._y=(r-c)*d,this._z=(a-s)*d}else if(i>o&&i>u){let d=2*Math.sqrt(1+i-o-u);this._w=(h-l)/d,this._x=.25*d,this._y=(s+a)/d,this._z=(r+c)/d}else if(o>u){let d=2*Math.sqrt(1+o-i-u);this._w=(r-c)/d,this._x=(s+a)/d,this._y=.25*d,this._z=(l+h)/d}else{let d=2*Math.sqrt(1+u-i-o);this._w=(a-s)/d,this._x=(r+c)/d,this._y=(l+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Mt(this.dot(e),-1,1)))}rotateTowards(e,t){let i=this.angleTo(e);if(i===0)return this;let s=Math.min(1,t/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let i=e._x,s=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,h=t._w;return this._x=i*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-i*c,this._z=r*h+a*c+i*l-s*o,this._w=a*h-i*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){let i=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(i=-i,s=-s,r=-r,a=-a,o=-o);let l=1-t;if(o<.9995){let c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,t=Math.sin(t*c)/h,this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this._onChangeCallback()}else this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},Jf=class Jf{constructor(e=0,t=0,i=0){this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(fm.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(fm.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6]*s,this.y=r[1]*t+r[4]*i+r[7]*s,this.z=r[2]*t+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*i+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*i+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*i+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,i=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*i),h=2*(o*t-r*s),u=2*(r*i-a*t);return this.x=t+l*c+a*u-o*h,this.y=i+l*h+o*c-r*u,this.z=s+l*u+r*h-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*s,this.y=r[1]*t+r[5]*i+r[9]*s,this.z=r[2]*t+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Mt(this.x,e.x,t.x),this.y=Mt(this.y,e.y,t.y),this.z=Mt(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Mt(this.x,e,t),this.y=Mt(this.y,e,t),this.z=Mt(this.z,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Mt(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let i=e.x,s=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=s*l-r*o,this.y=r*a-i*l,this.z=i*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return Du.copy(this).projectOnVector(e),this.sub(Du)}reflect(e){return this.sub(Du.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(Mt(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return t*t+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){let s=Math.sin(t)*e;return this.x=s*Math.sin(i),this.y=Math.cos(t)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Jf.prototype.isVector3=!0;var z=Jf,Du=new z,fm=new pi,jf=class jf{constructor(e,t,i,s,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,l,c)}set(e,t,i,s,r,a,o,l,c){let h=this.elements;return h[0]=e,h[1]=s,h[2]=o,h[3]=t,h[4]=r,h[5]=l,h[6]=i,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],h=i[4],u=i[7],f=i[2],d=i[5],m=i[8],y=s[0],p=s[3],g=s[6],_=s[1],b=s[4],v=s[7],A=s[2],w=s[5],x=s[8];return r[0]=a*y+o*_+l*A,r[3]=a*p+o*b+l*w,r[6]=a*g+o*v+l*x,r[1]=c*y+h*_+u*A,r[4]=c*p+h*b+u*w,r[7]=c*g+h*v+u*x,r[2]=f*y+d*_+m*A,r[5]=f*p+d*b+m*w,r[8]=f*g+d*v+m*x,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8];return t*a*h-t*o*c-i*r*h+i*o*l+s*r*c-s*a*l}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=h*a-o*c,f=o*l-h*r,d=c*r-a*l,m=t*u+i*f+s*d;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let y=1/m;return e[0]=u*y,e[1]=(s*c-h*i)*y,e[2]=(o*i-s*a)*y,e[3]=f*y,e[4]=(h*t-s*l)*y,e[5]=(s*r-o*t)*y,e[6]=d*y,e[7]=(i*l-c*t)*y,e[8]=(a*t-i*r)*y,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return Yr("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Uu.makeScale(e,t)),this}rotate(e){return Yr("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Uu.makeRotation(-e)),this}translate(e,t){return Yr("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Uu.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<9;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}};jf.prototype.isMatrix3=!0;var et=jf,Uu=new et,dm=new et().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),pm=new et().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function vy(){let n={enabled:!0,workingColorSpace:di,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===Ht&&(s.r=Vs(s.r),s.g=Vs(s.g),s.b=Vs(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Ht&&(s.r=ka(s.r),s.g=ka(s.g),s.b=ka(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Qs?Yo:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[di]:{primaries:e,whitePoint:i,transfer:Yo,toXYZ:dm,fromXYZ:pm,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:qt},outputColorSpaceConfig:{drawingBufferColorSpace:qt}},[qt]:{primaries:e,whitePoint:i,transfer:Ht,toXYZ:dm,fromXYZ:pm,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:qt}}}),n}var mt=vy();function Vs(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function ka(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var wa,Fc=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement=="undefined")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{wa===void 0&&(wa=Wa("canvas")),wa.width=e.width,wa.height=e.height;let s=wa.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),i=wa}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement!="undefined"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement!="undefined"&&e instanceof HTMLCanvasElement||typeof ImageBitmap!="undefined"&&e instanceof ImageBitmap){let t=Wa("canvas");t.width=e.width,t.height=e.height;let i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Vs(r[a]/255)*255;return i.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(Vs(t[i]/255)*255):t[i]=Vs(t[i]);return{data:t,width:e.width,height:e.height}}else return He("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Sy=0,qa=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Sy++}),this.uuid=Ts(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement!="undefined"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame!="undefined"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(zu(s[a].image)):r.push(zu(s[a]))}else r=zu(s);i.url=r}return t||(e.images[this.uuid]=i),i}};function zu(n){return typeof HTMLImageElement!="undefined"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement!="undefined"&&n instanceof HTMLCanvasElement||typeof ImageBitmap!="undefined"&&n instanceof ImageBitmap?Fc.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(He("Texture: Unable to serialize Texture."),{})}var by=0,Fu=new z,Pn=class n extends _s{constructor(e=n.DEFAULT_IMAGE,t=n.DEFAULT_MAPPING,i=Gi,s=Gi,r=In,a=Xi,o=qi,l=Ei,c=n.DEFAULT_ANISOTROPY,h=Qs){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:by++}),this.uuid=Ts(),this.name="",this.source=new qa(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new rt(0,0),this.repeat=new rt(1,1),this.center=new rt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new et,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Fu).x}get height(){return this.source.getSize(Fu).y}get depth(){return this.source.getSize(Fu).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let i=e[t];if(i===void 0){He(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){He(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Cf)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case ss:e.x=e.x-Math.floor(e.x);break;case Gi:e.x=e.x<0?0:1;break;case Ga:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case ss:e.y=e.y-Math.floor(e.y);break;case Gi:e.y=e.y<0?0:1;break;case Ga:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Pn.DEFAULT_IMAGE=null;Pn.DEFAULT_MAPPING=Cf;Pn.DEFAULT_ANISOTROPY=1;var Qf=class Qf{constructor(e=0,t=0,i=0,s=1){this.x=e,this.y=t,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,s){return this.x=e,this.y=t,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*i+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*i+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*i+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*i+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,s,r,l=e.elements,c=l[0],h=l[4],u=l[8],f=l[1],d=l[5],m=l[9],y=l[2],p=l[6],g=l[10];if(Math.abs(h-f)<.01&&Math.abs(u-y)<.01&&Math.abs(m-p)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+y)<.1&&Math.abs(m+p)<.1&&Math.abs(c+d+g-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let b=(c+1)/2,v=(d+1)/2,A=(g+1)/2,w=(h+f)/4,x=(u+y)/4,T=(m+p)/4;return b>v&&b>A?b<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(b),s=w/i,r=x/i):v>A?v<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(v),i=w/s,r=T/s):A<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(A),i=x/r,s=T/r),this.set(i,s,r,t),this}let _=Math.sqrt((p-m)*(p-m)+(u-y)*(u-y)+(f-h)*(f-h));return Math.abs(_)<.001&&(_=1),this.x=(p-m)/_,this.y=(u-y)/_,this.z=(f-h)/_,this.w=Math.acos((c+d+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Mt(this.x,e.x,t.x),this.y=Mt(this.y,e.y,t.y),this.z=Mt(this.z,e.z,t.z),this.w=Mt(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Mt(this.x,e,t),this.y=Mt(this.y,e,t),this.z=Mt(this.z,e,t),this.w=Mt(this.w,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Mt(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Qf.prototype.isVector4=!0;var Xt=Qf,Oc=class extends _s{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:In,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new Xt(0,0,e,t),this.scissorTest=!1,this.viewport=new Xt(0,0,e,t),this.textures=[];let s=i.count;for(let r=0;r<s;r++)this.textures[r]=new Pn({width:e,height:t,depth:i.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:In,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=i,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new qa(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Pi=class extends Oc{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}},Ko=class extends Pn{constructor(e=null,t=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=pn,this.minFilter=pn,this.wrapR=Gi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Bc=class extends Pn{constructor(e=null,t=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=pn,this.minFilter=pn,this.wrapR=Gi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var eh=class eh{constructor(e,t,i,s,r,a,o,l,c,h,u,f,d,m,y,p){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,l,c,h,u,f,d,m,y,p)}set(e,t,i,s,r,a,o,l,c,h,u,f,d,m,y,p){let g=this.elements;return g[0]=e,g[4]=t,g[8]=i,g[12]=s,g[1]=r,g[5]=a,g[9]=o,g[13]=l,g[2]=c,g[6]=h,g[10]=u,g[14]=f,g[3]=d,g[7]=m,g[11]=y,g[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new eh().fromArray(this.elements)}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){let t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),i.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,i=e.elements,s=1/Aa.setFromMatrixColumn(e,0).length(),r=1/Aa.setFromMatrixColumn(e,1).length(),a=1/Aa.setFromMatrixColumn(e,2).length();return t[0]=i[0]*s,t[1]=i[1]*s,t[2]=i[2]*s,t[3]=0,t[4]=i[4]*r,t[5]=i[5]*r,t[6]=i[6]*r,t[7]=0,t[8]=i[8]*a,t[9]=i[9]*a,t[10]=i[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,i=e.x,s=e.y,r=e.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let f=a*h,d=a*u,m=o*h,y=o*u;t[0]=l*h,t[4]=-l*u,t[8]=c,t[1]=d+m*c,t[5]=f-y*c,t[9]=-o*l,t[2]=y-f*c,t[6]=m+d*c,t[10]=a*l}else if(e.order==="YXZ"){let f=l*h,d=l*u,m=c*h,y=c*u;t[0]=f+y*o,t[4]=m*o-d,t[8]=a*c,t[1]=a*u,t[5]=a*h,t[9]=-o,t[2]=d*o-m,t[6]=y+f*o,t[10]=a*l}else if(e.order==="ZXY"){let f=l*h,d=l*u,m=c*h,y=c*u;t[0]=f-y*o,t[4]=-a*u,t[8]=m+d*o,t[1]=d+m*o,t[5]=a*h,t[9]=y-f*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){let f=a*h,d=a*u,m=o*h,y=o*u;t[0]=l*h,t[4]=m*c-d,t[8]=f*c+y,t[1]=l*u,t[5]=y*c+f,t[9]=d*c-m,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){let f=a*l,d=a*c,m=o*l,y=o*c;t[0]=l*h,t[4]=y-f*u,t[8]=m*u+d,t[1]=u,t[5]=a*h,t[9]=-o*h,t[2]=-c*h,t[6]=d*u+m,t[10]=f-y*u}else if(e.order==="XZY"){let f=a*l,d=a*c,m=o*l,y=o*c;t[0]=l*h,t[4]=-u,t[8]=c*h,t[1]=f*u+y,t[5]=a*h,t[9]=d*u-m,t[2]=m*u-d,t[6]=o*h,t[10]=y*u+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Ey,e,Ty)}lookAt(e,t,i){let s=this.elements;return Ci.subVectors(e,t),Ci.lengthSq()===0&&(Ci.z=1),Ci.normalize(),fr.crossVectors(i,Ci),fr.lengthSq()===0&&(Math.abs(i.z)===1?Ci.x+=1e-4:Ci.z+=1e-4,Ci.normalize(),fr.crossVectors(i,Ci)),fr.normalize(),ic.crossVectors(Ci,fr),s[0]=fr.x,s[4]=ic.x,s[8]=Ci.x,s[1]=fr.y,s[5]=ic.y,s[9]=Ci.y,s[2]=fr.z,s[6]=ic.z,s[10]=Ci.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],h=i[1],u=i[5],f=i[9],d=i[13],m=i[2],y=i[6],p=i[10],g=i[14],_=i[3],b=i[7],v=i[11],A=i[15],w=s[0],x=s[4],T=s[8],I=s[12],C=s[1],U=s[5],B=s[9],X=s[13],N=s[2],$=s[6],J=s[10],Y=s[14],me=s[3],Z=s[7],le=s[11],fe=s[15];return r[0]=a*w+o*C+l*N+c*me,r[4]=a*x+o*U+l*$+c*Z,r[8]=a*T+o*B+l*J+c*le,r[12]=a*I+o*X+l*Y+c*fe,r[1]=h*w+u*C+f*N+d*me,r[5]=h*x+u*U+f*$+d*Z,r[9]=h*T+u*B+f*J+d*le,r[13]=h*I+u*X+f*Y+d*fe,r[2]=m*w+y*C+p*N+g*me,r[6]=m*x+y*U+p*$+g*Z,r[10]=m*T+y*B+p*J+g*le,r[14]=m*I+y*X+p*Y+g*fe,r[3]=_*w+b*C+v*N+A*me,r[7]=_*x+b*U+v*$+A*Z,r[11]=_*T+b*B+v*J+A*le,r[15]=_*I+b*X+v*Y+A*fe,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],h=e[2],u=e[6],f=e[10],d=e[14],m=e[3],y=e[7],p=e[11],g=e[15],_=l*d-c*f,b=o*d-c*u,v=o*f-l*u,A=a*d-c*h,w=a*f-l*h,x=a*u-o*h;return t*(y*_-p*b+g*v)-i*(m*_-p*A+g*w)+s*(m*b-y*A+g*x)-r*(m*v-y*w+p*x)}determinantAffine(){let e=this.elements,t=e[0],i=e[4],s=e[8],r=e[1],a=e[5],o=e[9],l=e[2],c=e[6],h=e[10];return t*(a*h-o*c)-i*(r*h-o*l)+s*(r*c-a*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=i),this}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=e[9],f=e[10],d=e[11],m=e[12],y=e[13],p=e[14],g=e[15],_=t*o-i*a,b=t*l-s*a,v=t*c-r*a,A=i*l-s*o,w=i*c-r*o,x=s*c-r*l,T=h*y-u*m,I=h*p-f*m,C=h*g-d*m,U=u*p-f*y,B=u*g-d*y,X=f*g-d*p,N=_*X-b*B+v*U+A*C-w*I+x*T;if(N===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let $=1/N;return e[0]=(o*X-l*B+c*U)*$,e[1]=(s*B-i*X-r*U)*$,e[2]=(y*x-p*w+g*A)*$,e[3]=(f*w-u*x-d*A)*$,e[4]=(l*C-a*X-c*I)*$,e[5]=(t*X-s*C+r*I)*$,e[6]=(p*v-m*x-g*b)*$,e[7]=(h*x-f*v+d*b)*$,e[8]=(a*B-o*C+c*T)*$,e[9]=(i*C-t*B-r*T)*$,e[10]=(m*w-y*v+g*_)*$,e[11]=(u*v-h*w-d*_)*$,e[12]=(o*I-a*U-l*T)*$,e[13]=(t*U-i*I+s*T)*$,e[14]=(y*b-m*A-p*_)*$,e[15]=(h*A-u*b+f*_)*$,this}scale(e){let t=this.elements,i=e.x,s=e.y,r=e.z;return t[0]*=i,t[4]*=s,t[8]*=r,t[1]*=i,t[5]*=s,t[9]*=r,t[2]*=i,t[6]*=s,t[10]*=r,t[3]*=i,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,s))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let i=Math.cos(t),s=Math.sin(t),r=1-i,a=e.x,o=e.y,l=e.z,c=r*a,h=r*o;return this.set(c*a+i,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+i,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,s,r,a){return this.set(1,i,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,i){let s=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,h=a+a,u=o+o,f=r*c,d=r*h,m=r*u,y=a*h,p=a*u,g=o*u,_=l*c,b=l*h,v=l*u,A=i.x,w=i.y,x=i.z;return s[0]=(1-(y+g))*A,s[1]=(d+v)*A,s[2]=(m-b)*A,s[3]=0,s[4]=(d-v)*w,s[5]=(1-(f+g))*w,s[6]=(p+_)*w,s[7]=0,s[8]=(m+b)*x,s[9]=(p-_)*x,s[10]=(1-(f+y))*x,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,i){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return i.set(1,1,1),t.identity(),this;let a=Aa.set(s[0],s[1],s[2]).length(),o=Aa.set(s[4],s[5],s[6]).length(),l=Aa.set(s[8],s[9],s[10]).length();r<0&&(a=-a),es.copy(this);let c=1/a,h=1/o,u=1/l;return es.elements[0]*=c,es.elements[1]*=c,es.elements[2]*=c,es.elements[4]*=h,es.elements[5]*=h,es.elements[6]*=h,es.elements[8]*=u,es.elements[9]*=u,es.elements[10]*=u,t.setFromRotationMatrix(es),i.x=a,i.y=o,i.z=l,this}makePerspective(e,t,i,s,r,a,o=Vi,l=!1){let c=this.elements,h=2*r/(t-e),u=2*r/(i-s),f=(t+e)/(t-e),d=(i+s)/(i-s),m,y;if(l)m=r/(a-r),y=a*r/(a-r);else if(o===Vi)m=-(a+r)/(a-r),y=-2*a*r/(a-r);else if(o===Va)m=-a/(a-r),y=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=f,c[12]=0,c[1]=0,c[5]=u,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=m,c[14]=y,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,i,s,r,a,o=Vi,l=!1){let c=this.elements,h=2/(t-e),u=2/(i-s),f=-(t+e)/(t-e),d=-(i+s)/(i-s),m,y;if(l)m=1/(a-r),y=a/(a-r);else if(o===Vi)m=-2/(a-r),y=-(a+r)/(a-r);else if(o===Va)m=-1/(a-r),y=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=f,c[1]=0,c[5]=u,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=m,c[14]=y,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<16;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}};eh.prototype.isMatrix4=!0;var Qe=eh,Aa=new z,es=new Qe,Ey=new z(0,0,0),Ty=new z(1,1,1),fr=new z,ic=new z,Ci=new z,mm=new Qe,gm=new pi,rs=class n{constructor(e=0,t=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,s=this._order){return this._x=e,this._y=t,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],u=s[2],f=s[6],d=s[10];switch(t){case"XYZ":this._y=Math.asin(Mt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Mt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(Mt(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Mt(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Mt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-Mt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:He("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return mm.makeRotationFromQuaternion(e),this.setFromRotationMatrix(mm,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return gm.setFromEuler(this),this.setFromQuaternion(gm,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};rs.DEFAULT_ORDER="XYZ";var Zo=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},wy=0,xm=new z,Ra=new pi,Fs=new Qe,sc=new z,zo=new z,Ay=new z,Ry=new pi,ym=new z(1,0,0),_m=new z(0,1,0),Mm=new z(0,0,1),vm={type:"added"},Cy={type:"removed"},Ca={type:"childadded",child:null},Ou={type:"childremoved",child:null},It=class n extends _s{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:wy++}),this.uuid=Ts(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let e=new z,t=new rs,i=new pi,s=new z(1,1,1);function r(){i.setFromEuler(t,!1)}function a(){t.setFromQuaternion(i,void 0,!1)}t._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Qe},normalMatrix:{value:new et}}),this.matrix=new Qe,this.matrixWorld=new Qe,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Zo,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Ra.setFromAxisAngle(e,t),this.quaternion.multiply(Ra),this}rotateOnWorldAxis(e,t){return Ra.setFromAxisAngle(e,t),this.quaternion.premultiply(Ra),this}rotateX(e){return this.rotateOnAxis(ym,e)}rotateY(e){return this.rotateOnAxis(_m,e)}rotateZ(e){return this.rotateOnAxis(Mm,e)}translateOnAxis(e,t){return xm.copy(e).applyQuaternion(this.quaternion),this.position.add(xm.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(ym,e)}translateY(e){return this.translateOnAxis(_m,e)}translateZ(e){return this.translateOnAxis(Mm,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Fs.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?sc.copy(e):sc.set(e,t,i);let s=this.parent;this.updateWorldMatrix(!0,!1),zo.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Fs.lookAt(zo,sc,this.up):Fs.lookAt(sc,zo,this.up),this.quaternion.setFromRotationMatrix(Fs),s&&(Fs.extractRotation(s.matrixWorld),Ra.setFromRotationMatrix(Fs),this.quaternion.premultiply(Ra.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(je("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(vm),Ca.child=e,this.dispatchEvent(Ca),Ca.child=null):je("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Cy),Ou.child=e,this.dispatchEvent(Ou),Ou.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Fs.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Fs.multiply(e.parent.matrixWorld)),e.applyMatrix4(Fs),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(vm),Ca.child=e,this.dispatchEvent(Ca),Ca.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,s=this.children.length;i<s;i++){let a=this.children[i].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(zo,e,Ay),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(zo,Ry,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,i=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*i-r[8]*s,r[13]+=i-r[1]*t-r[5]*i-r[9]*s,r[14]+=s-r[2]*t-r[6]*i-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t,i=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),t===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,i)}}toJSON(e){let t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(e.shapes,u)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(e.animations,l))}}if(t){let o=a(e.geometries),l=a(e.materials),c=a(e.textures),h=a(e.images),u=a(e.shapes),f=a(e.skeletons),d=a(e.animations),m=a(e.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),u.length>0&&(i.shapes=u),f.length>0&&(i.skeletons=f),d.length>0&&(i.animations=d),m.length>0&&(i.nodes=m)}return i.object=s,i;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){let s=e.children[i];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};It.DEFAULT_UP=new z(0,1,0);It.DEFAULT_MATRIX_AUTO_UPDATE=!0;It.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Yt=class extends It{constructor(){super(),this.isGroup=!0,this.type="Group"}},Iy={type:"move"},Ya=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Yt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Yt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new z,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new z),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Yt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new z,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new z,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(let y of e.hand.values()){let p=t.getJointPose(y,i),g=this._getHandJoint(c,y);p!==null&&(g.matrix.fromArray(p.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=p.radius),g.visible=p!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],f=h.position.distanceTo(u.position),d=.02,m=.005;c.inputState.pinching&&f>d+m?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&f<=d-m&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(s=t.getPose(e.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Iy)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let i=new Yt;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}},N0={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},dr={h:0,s:0,l:0},rc={h:0,s:0,l:0};function Bu(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}var Oe=class{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=qt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,mt.colorSpaceToWorking(this,t),this}setRGB(e,t,i,s=mt.workingColorSpace){return this.r=e,this.g=t,this.b=i,mt.colorSpaceToWorking(this,s),this}setHSL(e,t,i,s=mt.workingColorSpace){if(e=Gf(e,1),t=Mt(t,0,1),i=Mt(i,0,1),t===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+t):i+t-i*t,a=2*i-r;this.r=Bu(a,r,e+1/3),this.g=Bu(a,r,e),this.b=Bu(a,r,e-1/3)}return mt.colorSpaceToWorking(this,s),this}setStyle(e,t=qt){function i(r){r!==void 0&&parseFloat(r)<1&&He("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:He("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);He("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=qt){let i=N0[e.toLowerCase()];return i!==void 0?this.setHex(i,t):He("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Vs(e.r),this.g=Vs(e.g),this.b=Vs(e.b),this}copyLinearToSRGB(e){return this.r=ka(e.r),this.g=ka(e.g),this.b=ka(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=qt){return mt.workingToColorSpace(ai.copy(this),e),Math.round(Mt(ai.r*255,0,255))*65536+Math.round(Mt(ai.g*255,0,255))*256+Math.round(Mt(ai.b*255,0,255))}getHexString(e=qt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=mt.workingColorSpace){mt.workingToColorSpace(ai.copy(this),t);let i=ai.r,s=ai.g,r=ai.b,a=Math.max(i,s,r),o=Math.min(i,s,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case i:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-i)/u+2;break;case r:l=(i-s)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=mt.workingColorSpace){return mt.workingToColorSpace(ai.copy(this),t),e.r=ai.r,e.g=ai.g,e.b=ai.b,e}getStyle(e=qt){mt.workingToColorSpace(ai.copy(this),e);let t=ai.r,i=ai.g,s=ai.b;return e!==qt?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,t,i){return this.getHSL(dr),this.setHSL(dr.h+e,dr.s+t,dr.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(dr),e.getHSL(rc);let i=qo(dr.h,rc.h,t),s=qo(dr.s,rc.s,t),r=qo(dr.l,rc.l,t);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*i+r[6]*s,this.g=r[1]*t+r[4]*i+r[7]*s,this.b=r[2]*t+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},ai=new Oe;Oe.NAMES=N0;var Jo=class n{constructor(e,t=25e-5){this.isFogExp2=!0,this.name="",this.color=new Oe(e),this.density=t}clone(){return new n(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}};var jo=class extends It{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new rs,this.environmentIntensity=1,this.environmentRotation=new rs,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__!="undefined"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},ts=new z,Os=new z,ku=new z,Bs=new z,Ia=new z,Pa=new z,Sm=new z,Hu=new z,Gu=new z,Vu=new z,Wu=new Xt,Xu=new Xt,qu=new Xt,yr=class n{constructor(e=new z,t=new z,i=new z){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,s){s.subVectors(i,t),ts.subVectors(e,t),s.cross(ts);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,i,s,r){ts.subVectors(s,t),Os.subVectors(i,t),ku.subVectors(e,t);let a=ts.dot(ts),o=ts.dot(Os),l=ts.dot(ku),c=Os.dot(Os),h=Os.dot(ku),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;let f=1/u,d=(c*l-o*h)*f,m=(a*h-o*l)*f;return r.set(1-d-m,m,d)}static containsPoint(e,t,i,s){return this.getBarycoord(e,t,i,s,Bs)===null?!1:Bs.x>=0&&Bs.y>=0&&Bs.x+Bs.y<=1}static getInterpolation(e,t,i,s,r,a,o,l){return this.getBarycoord(e,t,i,s,Bs)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Bs.x),l.addScaledVector(a,Bs.y),l.addScaledVector(o,Bs.z),l)}static getInterpolatedAttribute(e,t,i,s,r,a){return Wu.setScalar(0),Xu.setScalar(0),qu.setScalar(0),Wu.fromBufferAttribute(e,t),Xu.fromBufferAttribute(e,i),qu.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(Wu,r.x),a.addScaledVector(Xu,r.y),a.addScaledVector(qu,r.z),a}static isFrontFacing(e,t,i,s){return ts.subVectors(i,t),Os.subVectors(e,t),ts.cross(Os).dot(s)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,s){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,i,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return ts.subVectors(this.c,this.b),Os.subVectors(this.a,this.b),ts.cross(Os).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return n.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return n.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,s,r){return n.getInterpolation(e,this.a,this.b,this.c,t,i,s,r)}containsPoint(e){return n.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return n.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let i=this.a,s=this.b,r=this.c,a,o;Ia.subVectors(s,i),Pa.subVectors(r,i),Hu.subVectors(e,i);let l=Ia.dot(Hu),c=Pa.dot(Hu);if(l<=0&&c<=0)return t.copy(i);Gu.subVectors(e,s);let h=Ia.dot(Gu),u=Pa.dot(Gu);if(h>=0&&u<=h)return t.copy(s);let f=l*u-h*c;if(f<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),t.copy(i).addScaledVector(Ia,a);Vu.subVectors(e,r);let d=Ia.dot(Vu),m=Pa.dot(Vu);if(m>=0&&d<=m)return t.copy(r);let y=d*c-l*m;if(y<=0&&c>=0&&m<=0)return o=c/(c-m),t.copy(i).addScaledVector(Pa,o);let p=h*m-d*u;if(p<=0&&u-h>=0&&d-m>=0)return Sm.subVectors(r,s),o=(u-h)/(u-h+(d-m)),t.copy(s).addScaledVector(Sm,o);let g=1/(p+y+f);return a=y*g,o=f*g,t.copy(i).addScaledVector(Ia,a).addScaledVector(Pa,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Li=class{constructor(e=new z(1/0,1/0,1/0),t=new z(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(ns.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(ns.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let i=ns.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let r=i.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,ns):ns.fromBufferAttribute(r,a),ns.applyMatrix4(e.matrixWorld),this.expandByPoint(ns);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),ac.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),ac.copy(i.boundingBox)),ac.applyMatrix4(e.matrixWorld),this.union(ac)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,ns),ns.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Fo),oc.subVectors(this.max,Fo),La.subVectors(e.a,Fo),Na.subVectors(e.b,Fo),Da.subVectors(e.c,Fo),pr.subVectors(Na,La),mr.subVectors(Da,Na),Vr.subVectors(La,Da);let t=[0,-pr.z,pr.y,0,-mr.z,mr.y,0,-Vr.z,Vr.y,pr.z,0,-pr.x,mr.z,0,-mr.x,Vr.z,0,-Vr.x,-pr.y,pr.x,0,-mr.y,mr.x,0,-Vr.y,Vr.x,0];return!Yu(t,La,Na,Da,oc)||(t=[1,0,0,0,1,0,0,0,1],!Yu(t,La,Na,Da,oc))?!1:(lc.crossVectors(pr,mr),t=[lc.x,lc.y,lc.z],Yu(t,La,Na,Da,oc))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,ns).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(ns).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(ks[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),ks[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),ks[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),ks[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),ks[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),ks[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),ks[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),ks[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(ks),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},ks=[new z,new z,new z,new z,new z,new z,new z,new z],ns=new z,ac=new Li,La=new z,Na=new z,Da=new z,pr=new z,mr=new z,Vr=new z,Fo=new z,oc=new z,lc=new z,Wr=new z;function Yu(n,e,t,i,s){for(let r=0,a=n.length-3;r<=a;r+=3){Wr.fromArray(n,r);let o=s.x*Math.abs(Wr.x)+s.y*Math.abs(Wr.y)+s.z*Math.abs(Wr.z),l=e.dot(Wr),c=t.dot(Wr),h=i.dot(Wr);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var Sn=new z,cc=new rt,Py=0,bn=class extends _s{constructor(e,t,i=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Py++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=kf,this.updateRanges=[],this.gpuType=Di,this.version=0,this._normalizationScale=e!==void 0?Gh(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)cc.fromBufferAttribute(this,t),cc.applyMatrix3(e),this.setXY(t,cc.x,cc.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)Sn.fromBufferAttribute(this,t),Sn.applyMatrix3(e),this.setXYZ(t,Sn.x,Sn.y,Sn.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)Sn.fromBufferAttribute(this,t),Sn.applyMatrix4(e),this.setXYZ(t,Sn.x,Sn.y,Sn.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)Sn.fromBufferAttribute(this,t),Sn.applyNormalMatrix(e),this.setXYZ(t,Sn.x,Sn.y,Sn.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)Sn.fromBufferAttribute(this,t),Sn.transformDirection(e),this.setXYZ(t,Sn.x,Sn.y,Sn.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=this._denormalize(i)),i}setComponent(e,t,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Wf(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):Xf(e,this.array)}};var Jr=class extends bn{constructor(e,t,i){super(new Uint16Array(e),t,i)}};var Qo=class extends bn{constructor(e,t,i){super(new Uint32Array(e),t,i)}};var gt=class extends bn{constructor(e,t,i){super(new Float32Array(e),t,i)}},Ly=new Li,Oo=new z,$u=new z,Mi=class{constructor(e=new z,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let i=this.center;t!==void 0?i.copy(t):Ly.setFromPoints(e).getCenter(i);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Oo.subVectors(e,this.center);let t=Oo.lengthSq();if(t>this.radius*this.radius){let i=Math.sqrt(t),s=(i-this.radius)*.5;this.center.addScaledVector(Oo,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):($u.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Oo.copy(e.center).add($u)),this.expandByPoint(Oo.copy(e.center).sub($u))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Ny=0,Hi=new Qe,Ku=new It,Ua=new z,Ii=new Li,Bo=new Li,Gn=new z,hn=class n extends _s{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Ny++}),this.uuid=Ts(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(sy(e)?Qo:Jr)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new et().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Hi.makeRotationFromQuaternion(e),this.applyMatrix4(Hi),this}rotateX(e){return Hi.makeRotationX(e),this.applyMatrix4(Hi),this}rotateY(e){return Hi.makeRotationY(e),this.applyMatrix4(Hi),this}rotateZ(e){return Hi.makeRotationZ(e),this.applyMatrix4(Hi),this}translate(e,t,i){return Hi.makeTranslation(e,t,i),this.applyMatrix4(Hi),this}scale(e,t,i){return Hi.makeScale(e,t,i),this.applyMatrix4(Hi),this}lookAt(e){return Ku.lookAt(e),Ku.updateMatrix(),this.applyMatrix4(Ku.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ua).negate(),this.translate(Ua.x,Ua.y,Ua.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let i=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new gt(i,3))}else{let i=Math.min(e.length,t.count);for(let s=0;s<i;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&He("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Li);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){je("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new z(-1/0,-1/0,-1/0),new z(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,s=t.length;i<s;i++){let r=t[i];Ii.setFromBufferAttribute(r),this.morphTargetsRelative?(Gn.addVectors(this.boundingBox.min,Ii.min),this.boundingBox.expandByPoint(Gn),Gn.addVectors(this.boundingBox.max,Ii.max),this.boundingBox.expandByPoint(Gn)):(this.boundingBox.expandByPoint(Ii.min),this.boundingBox.expandByPoint(Ii.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&je('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Mi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){je("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new z,1/0);return}if(e){let i=this.boundingSphere.center;if(Ii.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];Bo.setFromBufferAttribute(o),this.morphTargetsRelative?(Gn.addVectors(Ii.min,Bo.min),Ii.expandByPoint(Gn),Gn.addVectors(Ii.max,Bo.max),Ii.expandByPoint(Gn)):(Ii.expandByPoint(Bo.min),Ii.expandByPoint(Bo.max))}Ii.getCenter(i);let s=0;for(let r=0,a=e.count;r<a;r++)Gn.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(Gn));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Gn.fromBufferAttribute(o,c),l&&(Ua.fromBufferAttribute(e,c),Gn.add(Ua)),s=Math.max(s,i.distanceToSquared(Gn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&je('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){je("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=t.position,s=t.normal,r=t.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==i.count)&&(a=new bn(new Float32Array(4*i.count),4),this.setAttribute("tangent",a));let o=[],l=[],c=new Uint8Array(i.count);for(let I=0;I<i.count;I++)o[I]=new z,l[I]=new z;let h=new z,u=new z,f=new z,d=new rt,m=new rt,y=new rt,p=new z,g=new z;function _(I,C,U){c[I]=c[C]=c[U]=1,h.fromBufferAttribute(i,I),u.fromBufferAttribute(i,C),f.fromBufferAttribute(i,U),d.fromBufferAttribute(r,I),m.fromBufferAttribute(r,C),y.fromBufferAttribute(r,U),u.sub(h),f.sub(h),m.sub(d),y.sub(d);let B=1/(m.x*y.y-y.x*m.y);isFinite(B)&&(p.copy(u).multiplyScalar(y.y).addScaledVector(f,-m.y).multiplyScalar(B),g.copy(f).multiplyScalar(m.x).addScaledVector(u,-y.x).multiplyScalar(B),o[I].add(p),o[C].add(p),o[U].add(p),l[I].add(g),l[C].add(g),l[U].add(g))}let b=this.groups;b.length===0&&(b=[{start:0,count:e.count}]);for(let I=0,C=b.length;I<C;++I){let U=b[I],B=U.start,X=U.count;for(let N=B,$=B+X;N<$;N+=3)_(e.getX(N+0),e.getX(N+1),e.getX(N+2))}let v=new z,A=new z,w=new z,x=new z;function T(I){w.fromBufferAttribute(s,I),x.copy(w);let C=o[I];v.copy(C),v.sub(w.multiplyScalar(w.dot(C))).normalize(),A.crossVectors(x,C);let B=A.dot(l[I])<0?-1:1;a.setXYZW(I,v.x,v.y,v.z,B)}for(let I=0,C=i.count;I<C;++I)c[I]&&T(I);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==t.count)i=new bn(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let f=0,d=i.count;f<d;f++)i.setXYZ(f,0,0,0);let s=new z,r=new z,a=new z,o=new z,l=new z,c=new z,h=new z,u=new z;if(e)for(let f=0,d=e.count;f<d;f+=3){let m=e.getX(f+0),y=e.getX(f+1),p=e.getX(f+2);s.fromBufferAttribute(t,m),r.fromBufferAttribute(t,y),a.fromBufferAttribute(t,p),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),o.fromBufferAttribute(i,m),l.fromBufferAttribute(i,y),c.fromBufferAttribute(i,p),o.add(h),l.add(h),c.add(h),i.setXYZ(m,o.x,o.y,o.z),i.setXYZ(y,l.x,l.y,l.z),i.setXYZ(p,c.x,c.y,c.z)}else for(let f=0,d=t.count;f<d;f+=3)s.fromBufferAttribute(t,f+0),r.fromBufferAttribute(t,f+1),a.fromBufferAttribute(t,f+2),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),i.setXYZ(f+0,h.x,h.y,h.z),i.setXYZ(f+1,h.x,h.y,h.z),i.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)Gn.fromBufferAttribute(e,t),Gn.normalize(),e.setXYZ(t,Gn.x,Gn.y,Gn.z)}toNonIndexed(){function e(o,l){let c=o.array,h=o.itemSize,u=o.normalized,f=new c.constructor(l.length*h),d=0,m=0;for(let y=0,p=l.length;y<p;y++){o.isInterleavedBufferAttribute?d=l[y]*o.data.stride+o.offset:d=l[y]*h;for(let g=0;g<h;g++)f[m++]=c[d++]}return new bn(f,h,u)}if(this.index===null)return He("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new n,i=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=e(l,i);t.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){let f=c[h],d=e(f,i);l.push(d)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let i=this.attributes;for(let l in i){let c=i[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,f=c.length;u<f;u++){let d=c[u];h.push(d.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone());let s=e.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(t))}let r=e.morphAttributes;for(let c in r){let h=[],u=r[c];for(let f=0,d=u.length;f<d;f++)h.push(u[f].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let c=0,h=a.length;c<h;c++){let u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},$a=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=kf,this.updateRanges=[],this.version=0,this.uuid=Ts()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,i){e*=this.stride,i*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[i+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=bm(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let i=new this.array.constructor(e.arrayBuffers[t]),s=new this.constructor(i,this.stride);return s.setUsage(this.usage),s}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=bm(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let i={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return i.usage=this.usage,i}};function bm(n){return n.buffer._uuid===void 0&&(n.buffer._uuid=Ts()),n.byteOffset===0&&n.byteLength===n.buffer.byteLength?n.buffer._uuid:n.buffer._uuid+":"+n.byteOffset+":"+n.byteLength}var fi=new z,Ka=class n{constructor(e,t,i,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=i,this.normalized=s,this._normalizationScale=e!==void 0?Gh(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,i=this.data.count;t<i;t++)fi.fromBufferAttribute(this,t),fi.applyMatrix4(e),this.setXYZ(t,fi.x,fi.y,fi.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)fi.fromBufferAttribute(this,t),fi.applyNormalMatrix(e),this.setXYZ(t,fi.x,fi.y,fi.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)fi.fromBufferAttribute(this,t),fi.transformDirection(e),this.setXYZ(t,fi.x,fi.y,fi.z);return this}getComponent(e,t){let i=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(i=this._denormalize(i)),i}setComponent(e,t,i){return this.normalized&&(i=this._normalize(i)),this.data.array[e*this.data.stride+this.offset+t]=i,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=i,this}setXYZ(e,t,i,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){$o("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new bn(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new n(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){$o("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Wf(e,this.data.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):Xf(e,this.data.array)}},Zu=new z,Dy=new z,Uy=new et,is=class{constructor(e=new z(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,s){return this.normal.set(e,t,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){let s=Zu.subVectors(i,t).cross(Dy.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,i=!0){let s=e.delta(Zu),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/r;return i===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(s,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let i=t||Uy.getNormalMatrix(e),s=this.coplanarPoint(Zu).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},zy=0,vi=class extends _s{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:zy++}),this.uuid=Ts(),this.name="",this.type="Material",this.blending=so,this.side=bs,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Mf,this.blendDst=vf,this.blendEquation=la,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Oe(0,0,0),this.blendAlpha=0,this.depthFunc=Ha,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=b0,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Cc,this.stencilZFail=Cc,this.stencilZPass=Cc,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let i=e[t];if(i===void 0){He(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){He(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector2&&i&&i.isVector2||s&&s.isEuler&&i&&i.isEuler||s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Oe().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(i=>new is().fromJSON(i))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let i=e.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new rt().fromArray(i)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new rt().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,i=null;if(t!==null){let s=t.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=t[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}};var Hs=new z,Ju=new z,hc=new z,uc=new z,jr=class{constructor(e=new z,t=new z(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Hs)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Hs.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Hs.copy(this.origin).addScaledVector(this.direction,t),Hs.distanceToSquared(e))}distanceSqToSegment(e,t,i,s){Ju.copy(e).add(t).multiplyScalar(.5),hc.copy(t).sub(e).normalize(),uc.copy(this.origin).sub(Ju);let r=e.distanceTo(t)*.5,a=-this.direction.dot(hc),o=uc.dot(this.direction),l=-uc.dot(hc),c=uc.lengthSq(),h=Math.abs(1-a*a),u,f,d,m;if(h>0)if(u=a*l-o,f=a*o-l,m=r*h,u>=0)if(f>=-m)if(f<=m){let y=1/h;u*=y,f*=y,d=u*(u+a*f+2*o)+f*(a*u+f+2*l)+c}else f=r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;else f=-r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;else f<=-m?(u=Math.max(0,-(-a*r+o)),f=u>0?-r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c):f<=m?(u=0,f=Math.min(Math.max(-r,-l),r),d=f*(f+2*l)+c):(u=Math.max(0,-(a*r+o)),f=u>0?r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c);else f=a>0?-r:r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(Ju).addScaledVector(hc,f),d}intersectSphere(e,t){if(e.radius<0)return null;Hs.subVectors(e.center,this.origin);let i=Hs.dot(this.direction),s=Hs.dot(Hs)-i*i,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){let i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,s,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return c>=0?(i=(e.min.x-f.x)*c,s=(e.max.x-f.x)*c):(i=(e.max.x-f.x)*c,s=(e.min.x-f.x)*c),h>=0?(r=(e.min.y-f.y)*h,a=(e.max.y-f.y)*h):(r=(e.max.y-f.y)*h,a=(e.min.y-f.y)*h),i>a||r>s||((r>i||isNaN(i))&&(i=r),(a<s||isNaN(s))&&(s=a),u>=0?(o=(e.min.z-f.z)*u,l=(e.max.z-f.z)*u):(o=(e.max.z-f.z)*u,l=(e.min.z-f.z)*u),i>l||o>s)||((o>i||i!==i)&&(i=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,t)}intersectsBox(e){return this.intersectBox(e,Hs)!==null}intersectTriangle(e,t,i,s,r){let a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,u=e.x-a.x,f=e.y-a.y,d=e.z-a.z,m=t.x-a.x,y=t.y-a.y,p=t.z-a.z,g=i.x-a.x,_=i.y-a.y,b=i.z-a.z,v=Math.abs(l),A=Math.abs(c),w=Math.abs(h),x,T,I,C,U,B,X,N,$,J,Y,me;if(v>=A&&v>=w?(I=l,B=u,$=m,me=g,l>=0?(x=c,T=h,C=f,U=d,X=y,N=p,J=_,Y=b):(x=h,T=c,C=d,U=f,X=p,N=y,J=b,Y=_)):A>=w?(I=c,B=f,$=y,me=_,c>=0?(x=h,T=l,C=d,U=u,X=p,N=m,J=b,Y=g):(x=l,T=h,C=u,U=d,X=m,N=p,J=g,Y=b)):(I=h,B=d,$=p,me=b,h>=0?(x=l,T=c,C=u,U=f,X=m,N=y,J=g,Y=_):(x=c,T=l,C=f,U=u,X=y,N=m,J=_,Y=g)),I===0)return null;let Z=x/I,le=T/I,fe=1/I,Be=C-Z*B,it=U-le*B,ne=X-Z*$,Ce=N-le*$,Ue=J-Z*me,Ye=Y-le*me,Ie=Ue*Ce-Ye*ne,ot=Be*Ye-it*Ue,Mn=ne*it-Ce*Be;if(s){if(Ie<0||ot<0||Mn<0)return null}else if((Ie<0||ot<0||Mn<0)&&(Ie>0||ot>0||Mn>0))return null;let Ke=Ie+ot+Mn;if(Ke===0)return null;let Vt=fe*(Ie*B+ot*$+Mn*me);return(Ke>0?Vt<0:Vt>0)?null:this.at(Vt/Ke,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ht=class extends vi{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Oe(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new rs,this.combine=Sf,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Em=new Qe,Xr=new jr,fc=new Mi,Tm=new z,dc=new z,pc=new z,mc=new z,ju=new z,gc=new z,wm=new z,xc=new z,Le=class extends It{constructor(e=new hn,t=new ht){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){let i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,a=i.morphTargetsRelative;t.fromBufferAttribute(s,e);let o=this.morphTargetInfluences;if(r&&o){gc.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=o[l],u=r[l];h!==0&&(ju.fromBufferAttribute(u,e),a?gc.addScaledVector(ju,h):gc.addScaledVector(ju.sub(t),h))}t.add(gc)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),fc.copy(i.boundingSphere),fc.applyMatrix4(r),Xr.copy(e.ray).recast(e.near),!(fc.containsPoint(Xr.origin)===!1&&(Xr.intersectSphere(fc,Tm)===null||Xr.origin.distanceToSquared(Tm)>(e.far-e.near)**2))&&(Em.copy(r).invert(),Xr.copy(e.ray).applyMatrix4(Em),!(i.boundingBox!==null&&Xr.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,Xr)))}_computeIntersections(e,t,i){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,f=r.groups,d=r.drawRange;if(o!==null)if(Array.isArray(a))for(let m=0,y=f.length;m<y;m++){let p=f[m],g=a[p.materialIndex],_=Math.max(p.start,d.start),b=Math.min(o.count,Math.min(p.start+p.count,d.start+d.count));for(let v=_,A=b;v<A;v+=3){let w=o.getX(v),x=o.getX(v+1),T=o.getX(v+2);s=yc(this,g,e,i,c,h,u,w,x,T),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=p.materialIndex,t.push(s))}}else{let m=Math.max(0,d.start),y=Math.min(o.count,d.start+d.count);for(let p=m,g=y;p<g;p+=3){let _=o.getX(p),b=o.getX(p+1),v=o.getX(p+2);s=yc(this,a,e,i,c,h,u,_,b,v),s&&(s.faceIndex=Math.floor(p/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let m=0,y=f.length;m<y;m++){let p=f[m],g=a[p.materialIndex],_=Math.max(p.start,d.start),b=Math.min(l.count,Math.min(p.start+p.count,d.start+d.count));for(let v=_,A=b;v<A;v+=3){let w=v,x=v+1,T=v+2;s=yc(this,g,e,i,c,h,u,w,x,T),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=p.materialIndex,t.push(s))}}else{let m=Math.max(0,d.start),y=Math.min(l.count,d.start+d.count);for(let p=m,g=y;p<g;p+=3){let _=p,b=p+1,v=p+2;s=yc(this,a,e,i,c,h,u,_,b,v),s&&(s.faceIndex=Math.floor(p/3),t.push(s))}}}};function Fy(n,e,t,i,s,r,a,o){let l;if(e.side===Vn?l=i.intersectTriangle(a,r,s,!0,o):l=i.intersectTriangle(s,r,a,e.side===bs,o),l===null)return null;xc.copy(o),xc.applyMatrix4(n.matrixWorld);let c=t.ray.origin.distanceTo(xc);return c<t.near||c>t.far?null:{distance:c,point:xc.clone(),object:n}}function yc(n,e,t,i,s,r,a,o,l,c){n.getVertexPosition(o,dc),n.getVertexPosition(l,pc),n.getVertexPosition(c,mc);let h=Fy(n,e,t,i,dc,pc,mc,wm);if(h){let u=new z;yr.getBarycoord(wm,dc,pc,mc,u),s&&(h.uv=yr.getInterpolatedAttribute(s,o,l,c,u,new rt)),r&&(h.uv1=yr.getInterpolatedAttribute(r,o,l,c,u,new rt)),a&&(h.normal=yr.getInterpolatedAttribute(a,o,l,c,u,new z),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let f={a:o,b:l,c,normal:new z,materialIndex:0};yr.getNormal(dc,pc,mc,f.normal),h.face=f,h.barycoord=u}return h}var ko=new Xt,Am=new Xt,Rm=new Xt,Oy=new Xt,Cm=new Qe,_c=new z,Qu=new Mi,Im=new Qe,ef=new jr,Qr=class extends Le{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=rf,this.bindMatrix=new Qe,this.bindMatrixInverse=new Qe,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new Li),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let i=0;i<t.count;i++)this.getVertexPosition(i,_c),this.boundingBox.expandByPoint(_c)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new Mi),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let i=0;i<t.count;i++)this.getVertexPosition(i,_c),this.boundingSphere.expandByPoint(_c)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}raycast(e,t){let i=this.material,s=this.matrixWorld;i!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Qu.copy(this.boundingSphere),Qu.applyMatrix4(s),e.ray.intersectsSphere(Qu)!==!1&&(Im.copy(s).invert(),ef.copy(e.ray).applyMatrix4(Im),!(this.boundingBox!==null&&ef.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,ef)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new Xt,t=this.geometry.attributes.skinWeight;for(let i=0,s=t.count;i<s;i++){e.fromBufferAttribute(t,i);let r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(i,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===rf?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===_0?this.bindMatrixInverse.copy(this.bindMatrix).invert():He("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let i=this.skeleton,s=this.geometry;Am.fromBufferAttribute(s.attributes.skinIndex,e),Rm.fromBufferAttribute(s.attributes.skinWeight,e),t.isVector4?(ko.copy(t),t.set(0,0,0,0)):(ko.set(t.x,t.y,t.z,1),t.set(0,0,0)),ko.applyMatrix4(this.bindMatrix);for(let r=0;r<4;r++){let a=Rm.getComponent(r);if(a!==0){let o=Am.getComponent(r);Cm.multiplyMatrices(i.bones[o].matrixWorld,i.boneInverses[o]),t.addScaledVector(Oy.copy(ko).applyMatrix4(Cm),a)}}return t.isVector4&&(t.w=ko.w),t.applyMatrix4(this.bindMatrixInverse)}},_r=class extends It{constructor(){super(),this.isBone=!0,this.type="Bone"}},Za=class extends Pn{constructor(e=null,t=1,i=1,s,r,a,o,l,c=pn,h=pn,u,f){super(null,a,o,l,c,h,s,r,u,f),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Pm=new Qe,By=new Qe,ea=class n{constructor(e=[],t=[]){this.uuid=Ts(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){He("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let i=0,s=this.bones.length;i<s;i++)this.boneInverses.push(new Qe)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let i=new Qe;this.bones[e]&&i.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(i)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let i=this.bones[e];i&&i.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let i=this.bones[e];i&&(i.parent&&i.parent.isBone?(i.matrix.copy(i.parent.matrixWorld).invert(),i.matrix.multiply(i.matrixWorld)):i.matrix.copy(i.matrixWorld),i.matrix.decompose(i.position,i.quaternion,i.scale))}}update(){let e=this.bones,t=this.boneInverses,i=this.boneMatrices,s=this.boneTexture;for(let r=0,a=e.length;r<a;r++){let o=e[r]?e[r].matrixWorld:By;Pm.multiplyMatrices(o,t[r]),Pm.toArray(i,r*16)}s!==null&&(s.needsUpdate=!0)}clone(){return new n(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let i=new Za(t,e,e,qi,Di);return i.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=i,this}getBoneByName(e){for(let t=0,i=this.bones.length;t<i;t++){let s=this.bones[t];if(s.name===e)return s}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let i=0,s=e.bones.length;i<s;i++){let r=e.bones[i],a=t[r];a===void 0&&(He("Skeleton: No bone found with UUID:",r),a=new _r),this.bones.push(a),this.boneInverses.push(new Qe().fromArray(e.boneInverses[i]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,i=this.boneInverses;for(let s=0,r=t.length;s<r;s++){let a=t[s];e.bones.push(a.uuid);let o=i[s];e.boneInverses.push(o.toArray())}return e}},Xs=class extends bn{constructor(e,t,i,s=1){super(e,t,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},za=new Qe,Lm=new Qe,Mc=[],Nm=new Li,ky=new Qe,Ho=new Le,Go=new Mi,mn=class extends Le{constructor(e,t,i){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Xs(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,ky)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Li),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,za),Nm.copy(e.boundingBox).applyMatrix4(za),this.boundingBox.union(Nm)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Mi),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,za),Go.copy(e.boundingSphere).applyMatrix4(za),this.boundingSphere.union(Go)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let i=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,a=e*r+1;for(let o=0;o<i.length;o++)i[o]=s[a+o]}raycast(e,t){let i=this.matrixWorld,s=this.count;if(Ho.geometry=this.geometry,Ho.material=this.material,Ho.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Go.copy(this.boundingSphere),Go.applyMatrix4(i),e.ray.intersectsSphere(Go)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,za),Lm.multiplyMatrices(i,za),Ho.matrixWorld=Lm,Ho.raycast(e,Mc);for(let a=0,o=Mc.length;a<o;a++){let l=Mc[a];l.instanceId=r,l.object=this,t.push(l)}Mc.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new Xs(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let i=t.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new Za(new Float32Array(s*this.count),s,this.count,oh,Di));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<i.length;c++)a+=i[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=s*e;return r[l]=o,r.set(i,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},qr=new Mi,Hy=new rt(.5,.5),vc=new z,Mr=class{constructor(e=new is,t=new is,i=new is,s=new is,r=new is,a=new is){this.planes=[e,t,i,s,r,a]}set(e,t,i,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(i),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=Vi,i=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],u=r[5],f=r[6],d=r[7],m=r[8],y=r[9],p=r[10],g=r[11],_=r[12],b=r[13],v=r[14],A=r[15];if(s[0].setComponents(c-a,d-h,g-m,A-_).normalize(),s[1].setComponents(c+a,d+h,g+m,A+_).normalize(),s[2].setComponents(c+o,d+u,g+y,A+b).normalize(),s[3].setComponents(c-o,d-u,g-y,A-b).normalize(),i)s[4].setComponents(l,f,p,v).normalize(),s[5].setComponents(c-l,d-f,g-p,A-v).normalize();else if(s[4].setComponents(c-l,d-f,g-p,A-v).normalize(),t===Vi)s[5].setComponents(c+l,d+f,g+p,A+v).normalize();else if(t===Va)s[5].setComponents(l,f,p,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),qr.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),qr.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(qr)}intersectsSprite(e){qr.center.set(0,0,0);let t=Hy.distanceTo(e.center);return qr.radius=.7071067811865476+t,qr.applyMatrix4(e.matrixWorld),this.intersectsSphere(qr)}intersectsSphere(e){let t=this.planes,i=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let i=0;i<6;i++){let s=t[i];if(vc.x=s.normal.x>0?e.max.x:e.min.x,vc.y=s.normal.y>0?e.max.y:e.min.y,vc.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(vc)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Dm=new Qe,kc=class n{constructor(){this.coordinateSystem=Vi,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,i=this._frustums;for(let s=0;s<t.length;s++){let r=t[s];Dm.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),i[s]===void 0&&(i[s]=new Mr),i[s].setFromProjectionMatrix(Dm,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,i=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new Mr),t[s].copy(i[s]);return this._count=e._count,this}clone(){return new n().copy(this)}};var Ja=class extends vi{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Oe(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Hc=new z,Gc=new z,Um=new Qe,Vo=new jr,Sc=new Mi,tf=new z,zm=new z,ta=class extends It{constructor(e=new hn,t=new Ja){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[0];for(let s=1,r=t.count;s<r;s++)Hc.fromBufferAttribute(t,s-1),Gc.fromBufferAttribute(t,s),i[s]=i[s-1],i[s]+=Hc.distanceTo(Gc);e.setAttribute("lineDistance",new gt(i,1))}else He("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let i=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Sc.copy(i.boundingSphere),Sc.applyMatrix4(s),Sc.radius+=r,e.ray.intersectsSphere(Sc)===!1)return;Um.copy(s).invert(),Vo.copy(e.ray).applyMatrix4(Um);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,h=i.index,f=i.attributes.position;if(h!==null){let d=Math.max(0,a.start),m=Math.min(h.count,a.start+a.count);for(let y=d,p=m-1;y<p;y+=c){let g=h.getX(y),_=h.getX(y+1),b=bc(this,e,Vo,l,g,_,y);b&&t.push(b)}if(this.isLineLoop){let y=h.getX(m-1),p=h.getX(d),g=bc(this,e,Vo,l,y,p,m-1);g&&t.push(g)}}else{let d=Math.max(0,a.start),m=Math.min(f.count,a.start+a.count);for(let y=d,p=m-1;y<p;y+=c){let g=bc(this,e,Vo,l,y,y+1,y);g&&t.push(g)}if(this.isLineLoop){let y=bc(this,e,Vo,l,m-1,d,m-1);y&&t.push(y)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function bc(n,e,t,i,s,r,a){let o=n.geometry.attributes.position;if(Hc.fromBufferAttribute(o,s),Gc.fromBufferAttribute(o,r),t.distanceSqToSegment(Hc,Gc,tf,zm)>i)return;tf.applyMatrix4(n.matrixWorld);let c=e.ray.origin.distanceTo(tf);if(!(c<e.near||c>e.far))return{distance:c,point:zm.clone().applyMatrix4(n.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:n}}var Fm=new z,Om=new z,el=class extends ta{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[];for(let s=0,r=t.count;s<r;s+=2)Fm.fromBufferAttribute(t,s),Om.fromBufferAttribute(t,s+1),i[s]=s===0?0:i[s-1],i[s+1]=i[s]+Fm.distanceTo(Om);e.setAttribute("lineDistance",new gt(i,1))}else He("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},tl=class extends ta{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}},ja=class extends vi{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Oe(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Bm=new Qe,hf=new jr,Ec=new Mi,Tc=new z,nl=class extends It{constructor(e=new hn,t=new ja){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let i=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Ec.copy(i.boundingSphere),Ec.applyMatrix4(s),Ec.radius+=r,e.ray.intersectsSphere(Ec)===!1)return;Bm.copy(s).invert(),hf.copy(e.ray).applyMatrix4(Bm);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=i.index,u=i.attributes.position;if(c!==null){let f=Math.max(0,a.start),d=Math.min(c.count,a.start+a.count);for(let m=f,y=d;m<y;m++){let p=c.getX(m);Tc.fromBufferAttribute(u,p),km(Tc,p,l,s,e,t,this)}}else{let f=Math.max(0,a.start),d=Math.min(u.count,a.start+a.count);for(let m=f,y=d;m<y;m++)Tc.fromBufferAttribute(u,m),km(Tc,m,l,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function km(n,e,t,i,s,r,a){let o=hf.distanceSqToPoint(n);if(o<t){let l=new z;hf.closestPointToPoint(n,l),l.applyMatrix4(i);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var il=class extends Pn{constructor(e=[],t=ca,i,s,r,a,o,l,c,h){super(e,t,i,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Ni=class extends Pn{constructor(e,t,i,s,r,a,o,l,c){super(e,t,i,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var qs=class extends Pn{constructor(e,t,i=os,s,r,a,o=pn,l=pn,c,h=Ws,u=1){if(h!==Ws&&h!==js)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:e,height:t,depth:u};super(f,s,r,a,o,l,h,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new qa(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},sl=class extends qs{constructor(e,t=os,i=ca,s,r,a=pn,o=pn,l,c=Ws){let h={width:e,height:e,depth:1},u=[h,h,h,h,h,h];super(e,e,t,i,s,r,a,o,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},rl=class extends Pn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},vt=class n extends hn{constructor(e=1,t=1,i=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],u=[],f=0,d=0;m("z","y","x",-1,-1,i,t,e,a,r,0),m("z","y","x",1,-1,i,t,-e,a,r,1),m("x","z","y",1,1,e,i,t,s,a,2),m("x","z","y",1,-1,e,i,-t,s,a,3),m("x","y","z",1,-1,e,t,i,s,r,4),m("x","y","z",-1,-1,e,t,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new gt(c,3)),this.setAttribute("normal",new gt(h,3)),this.setAttribute("uv",new gt(u,2));function m(y,p,g,_,b,v,A,w,x,T,I){let C=v/x,U=A/T,B=v/2,X=A/2,N=w/2,$=x+1,J=T+1,Y=0,me=0,Z=new z;for(let le=0;le<J;le++){let fe=le*U-X;for(let Be=0;Be<$;Be++){let it=Be*C-B;Z[y]=it*_,Z[p]=fe*b,Z[g]=N,c.push(Z.x,Z.y,Z.z),Z[y]=0,Z[p]=0,Z[g]=w>0?1:-1,h.push(Z.x,Z.y,Z.z),u.push(Be/x),u.push(1-le/T),Y+=1}}for(let le=0;le<T;le++)for(let fe=0;fe<x;fe++){let Be=f+fe+$*le,it=f+fe+$*(le+1),ne=f+(fe+1)+$*(le+1),Ce=f+(fe+1)+$*le;l.push(Be,it,Ce),l.push(it,ne,Ce),me+=6}o.addGroup(d,me,I),d+=me,f+=Y}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}},Qa=class n extends hn{constructor(e=1,t=1,i=4,s=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:e,height:t,capSegments:i,radialSegments:s,heightSegments:r},t=Math.max(0,t),i=Math.max(1,Math.floor(i)),s=Math.max(3,Math.floor(s)),r=Math.max(1,Math.floor(r));let a=[],o=[],l=[],c=[],h=t/2,u=Math.PI/2*e,f=t,d=2*u+f,m=i*2+r,y=s+1,p=new z,g=new z;for(let _=0;_<=m;_++){let b=0,v=0,A=0,w=0;if(_<=i){let I=_/i,C=I*Math.PI/2;v=-h-e*Math.cos(C),A=e*Math.sin(C),w=-e*Math.cos(C),b=I*u}else if(_<=i+r){let I=(_-i)/r;v=-h+I*t,A=e,w=0,b=u+I*f}else{let I=(_-i-r)/i,C=I*Math.PI/2;v=h+e*Math.sin(C),A=e*Math.cos(C),w=e*Math.sin(C),b=u+f+I*u}let x=Math.max(0,Math.min(1,b/d)),T=0;_===0?T=.5/s:_===m&&(T=-.5/s);for(let I=0;I<=s;I++){let C=I/s,U=C*Math.PI*2,B=Math.sin(U),X=Math.cos(U);g.x=-A*X,g.y=v,g.z=A*B,o.push(g.x,g.y,g.z),p.set(-A*X,w,A*B),p.normalize(),l.push(p.x,p.y,p.z),c.push(C+T,x)}if(_>0){let I=(_-1)*y;for(let C=0;C<s;C++){let U=I+C,B=I+C+1,X=_*y+C,N=_*y+C+1;a.push(U,B,X),a.push(B,N,X)}}}this.setIndex(a),this.setAttribute("position",new gt(o,3)),this.setAttribute("normal",new gt(l,3)),this.setAttribute("uv",new gt(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.height,e.capSegments,e.radialSegments,e.heightSegments)}},al=class n extends hn{constructor(e=1,t=32,i=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:i,thetaLength:s},t=Math.max(3,t);let r=[],a=[],o=[],l=[],c=new z,h=new rt;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let u=0,f=3;u<=t;u++,f+=3){let d=i+u/t*s;c.x=e*Math.cos(d),c.y=e*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[f]/e+1)/2,h.y=(a[f+1]/e+1)/2,l.push(h.x,h.y)}for(let u=1;u<=t;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new gt(a,3)),this.setAttribute("normal",new gt(o,3)),this.setAttribute("uv",new gt(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.segments,e.thetaStart,e.thetaLength)}},oi=class n extends hn{constructor(e=1,t=1,i=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],f=[],d=[],m=0,y=[],p=i/2,g=0;_(),a===!1&&(e>0&&b(!0),t>0&&b(!1)),this.setIndex(h),this.setAttribute("position",new gt(u,3)),this.setAttribute("normal",new gt(f,3)),this.setAttribute("uv",new gt(d,2));function _(){let v=new z,A=new z,w=0,x=(t-e)/i;for(let T=0;T<=r;T++){let I=[],C=T/r,U=C*(t-e)+e;for(let B=0;B<=s;B++){let X=B/s,N=X*l+o,$=Math.sin(N),J=Math.cos(N);A.x=U*$,A.y=-C*i+p,A.z=U*J,u.push(A.x,A.y,A.z),v.set($,x,J).normalize(),f.push(v.x,v.y,v.z),d.push(X,1-C),I.push(m++)}y.push(I)}for(let T=0;T<s;T++)for(let I=0;I<r;I++){let C=y[I][T],U=y[I+1][T],B=y[I+1][T+1],X=y[I][T+1];(e>0||I!==0)&&(h.push(C,U,X),w+=3),(t>0||I!==r-1)&&(h.push(U,B,X),w+=3)}c.addGroup(g,w,0),g+=w}function b(v){let A=m,w=new rt,x=new z,T=0,I=v===!0?e:t,C=v===!0?1:-1;for(let B=1;B<=s;B++)u.push(0,p*C,0),f.push(0,C,0),d.push(.5,.5),m++;let U=m;for(let B=0;B<=s;B++){let N=B/s*l+o,$=Math.cos(N),J=Math.sin(N);x.x=I*J,x.y=p*C,x.z=I*$,u.push(x.x,x.y,x.z),f.push(0,C,0),w.x=$*.5+.5,w.y=J*.5*C+.5,d.push(w.x,w.y),m++}for(let B=0;B<s;B++){let X=A+B,N=U+B;v===!0?h.push(N,N+1,X):h.push(N+1,N,X),T+=3}c.addGroup(g,T,v===!0?1:2),g+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var ol=class n extends hn{constructor(e=[],t=[],i=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:i,detail:s};let r=[],a=[];o(s),c(i),h(),this.setAttribute("position",new gt(r,3)),this.setAttribute("normal",new gt(r.slice(),3)),this.setAttribute("uv",new gt(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(_){let b=new z,v=new z,A=new z;for(let w=0;w<t.length;w+=3)d(t[w+0],b),d(t[w+1],v),d(t[w+2],A),l(b,v,A,_)}function l(_,b,v,A){let w=A+1,x=[];for(let T=0;T<=w;T++){x[T]=[];let I=_.clone().lerp(v,T/w),C=b.clone().lerp(v,T/w),U=w-T;for(let B=0;B<=U;B++)B===0&&T===w?x[T][B]=I:x[T][B]=I.clone().lerp(C,B/U)}for(let T=0;T<w;T++)for(let I=0;I<2*(w-T)-1;I++){let C=Math.floor(I/2);I%2===0?(f(x[T][C+1]),f(x[T+1][C]),f(x[T][C])):(f(x[T][C+1]),f(x[T+1][C+1]),f(x[T+1][C]))}}function c(_){let b=new z;for(let v=0;v<r.length;v+=3)b.x=r[v+0],b.y=r[v+1],b.z=r[v+2],b.normalize().multiplyScalar(_),r[v+0]=b.x,r[v+1]=b.y,r[v+2]=b.z}function h(){let _=new z;for(let b=0;b<r.length;b+=3){_.x=r[b+0],_.y=r[b+1],_.z=r[b+2];let v=p(_)/2/Math.PI+.5,A=g(_)/Math.PI+.5;a.push(v,1-A)}m(),u()}function u(){for(let _=0;_<a.length;_+=6){let b=a[_+0],v=a[_+2],A=a[_+4],w=Math.max(b,v,A),x=Math.min(b,v,A);w>.9&&x<.1&&(b<.2&&(a[_+0]+=1),v<.2&&(a[_+2]+=1),A<.2&&(a[_+4]+=1))}}function f(_){r.push(_.x,_.y,_.z)}function d(_,b){let v=_*3;b.x=e[v+0],b.y=e[v+1],b.z=e[v+2]}function m(){let _=new z,b=new z,v=new z,A=new z,w=new rt,x=new rt,T=new rt;for(let I=0,C=0;I<r.length;I+=9,C+=6){_.set(r[I+0],r[I+1],r[I+2]),b.set(r[I+3],r[I+4],r[I+5]),v.set(r[I+6],r[I+7],r[I+8]),w.set(a[C+0],a[C+1]),x.set(a[C+2],a[C+3]),T.set(a[C+4],a[C+5]),A.copy(_).add(b).add(v).divideScalar(3);let U=p(A);y(w,C+0,_,U),y(x,C+2,b,U),y(T,C+4,v,U)}}function y(_,b,v,A){A<0&&_.x===1&&(a[b]=_.x-1),v.x===0&&v.z===0&&(a[b]=A/2/Math.PI+.5)}function p(_){return Math.atan2(_.z,-_.x)}function g(_){return Math.atan2(-_.y,Math.sqrt(_.x*_.x+_.z*_.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.vertices,e.indices,e.radius,e.detail)}};var na=class n extends ol{constructor(e=1,t=0){let i=(1+Math.sqrt(5))/2,s=[-1,i,0,1,i,0,-1,-i,0,1,-i,0,0,-1,i,0,1,i,0,-1,-i,0,1,-i,i,0,-1,i,0,1,-i,0,-1,-i,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new n(e.radius,e.detail)}};var ll=class n extends ol{constructor(e=1,t=0){let i=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(i,s,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new n(e.radius,e.detail)}},Ms=class n extends hn{constructor(e=1,t=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(i),l=Math.floor(s),c=o+1,h=l+1,u=e/o,f=t/l,d=[],m=[],y=[],p=[];for(let g=0;g<h;g++){let _=g*f-a;for(let b=0;b<c;b++){let v=b*u-r;m.push(v,-_,0),y.push(0,0,1),p.push(b/o),p.push(1-g/l)}}for(let g=0;g<l;g++)for(let _=0;_<o;_++){let b=_+c*g,v=_+c*(g+1),A=_+1+c*(g+1),w=_+1+c*g;d.push(b,v,w),d.push(v,A,w)}this.setIndex(d),this.setAttribute("position",new gt(m,3)),this.setAttribute("normal",new gt(y,3)),this.setAttribute("uv",new gt(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.widthSegments,e.heightSegments)}};var Si=class n extends hn{constructor(e=1,t=32,i=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));let l=Math.min(a+o,Math.PI),c=0,h=[],u=new z,f=new z,d=[],m=[],y=[],p=[];for(let g=0;g<=i;g++){let _=[],b=g/i,v=a+b*o,A=e*Math.cos(v),w=Math.sqrt(e*e-A*A),x=0;g===0&&a===0?x=.5/t:g===i&&l===Math.PI&&(x=-.5/t);for(let T=0;T<=t;T++){let I=T/t,C=s+I*r;u.x=-w*Math.cos(C),u.y=A,u.z=w*Math.sin(C),m.push(u.x,u.y,u.z),f.copy(u).normalize(),y.push(f.x,f.y,f.z),p.push(I+x,1-b),_.push(c++)}h.push(_)}for(let g=0;g<i;g++)for(let _=0;_<t;_++){let b=h[g][_+1],v=h[g][_],A=h[g+1][_],w=h[g+1][_+1];(g!==0||a>0)&&d.push(b,v,w),(g!==i-1||l<Math.PI)&&d.push(v,A,w)}this.setIndex(d),this.setAttribute("position",new gt(m,3)),this.setAttribute("normal",new gt(y,3)),this.setAttribute("uv",new gt(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var cl=class n extends hn{constructor(e=1,t=.4,i=12,s=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:i,tubularSegments:s,arc:r,thetaStart:a,thetaLength:o},i=Math.floor(i),s=Math.floor(s);let l=[],c=[],h=[],u=[],f=new z,d=new z,m=new z;for(let y=0;y<=i;y++){let p=a+y/i*o;for(let g=0;g<=s;g++){let _=g/s*r;d.x=(e+t*Math.cos(p))*Math.cos(_),d.y=(e+t*Math.cos(p))*Math.sin(_),d.z=t*Math.sin(p),c.push(d.x,d.y,d.z),f.x=e*Math.cos(_),f.y=e*Math.sin(_),m.subVectors(d,f).normalize(),h.push(m.x,m.y,m.z),u.push(g/s),u.push(y/i)}}for(let y=1;y<=i;y++)for(let p=1;p<=s;p++){let g=(s+1)*y+p-1,_=(s+1)*(y-1)+p-1,b=(s+1)*(y-1)+p,v=(s+1)*y+p;l.push(g,_,v),l.push(_,b,v)}this.setIndex(l),this.setAttribute("position",new gt(c,3)),this.setAttribute("normal",new gt(h,3)),this.setAttribute("uv",new gt(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc,e.thetaStart,e.thetaLength)}};function fa(n){let e={};for(let t in n){e[t]={};for(let i in n[t]){let s=n[t][i];if(Hm(s))s.isRenderTargetTexture?(He("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=s.clone();else if(Array.isArray(s))if(Hm(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();e[t][i]=r}else e[t][i]=s.slice();else e[t][i]=s}}return e}function li(n){let e={};for(let t=0;t<n.length;t++){let i=fa(n[t]);for(let s in i)e[s]=i[s]}return e}function Hm(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function Gy(n){let e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function qf(n){let e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:mt.workingColorSpace}var D0={clone:fa,merge:li},Vy=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Wy=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Wi=class extends vi{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Vy,this.fragmentShader=Wy,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=fa(e.uniforms),this.uniformsGroups=Gy(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let i in e.uniforms){let s=e.uniforms[i];switch(this.uniforms[i]={},s.type){case"t":this.uniforms[i].value=t[s.value]||null;break;case"c":this.uniforms[i].value=new Oe().setHex(s.value);break;case"v2":this.uniforms[i].value=new rt().fromArray(s.value);break;case"v3":this.uniforms[i].value=new z().fromArray(s.value);break;case"v4":this.uniforms[i].value=new Xt().fromArray(s.value);break;case"m3":this.uniforms[i].value=new et().fromArray(s.value);break;case"m4":this.uniforms[i].value=new Qe().fromArray(s.value);break;default:this.uniforms[i].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let i in e.extensions)this.extensions[i]=e.extensions[i];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Vc=class extends Wi{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},xt=class extends vi{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Oe(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Oe(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Hh,this.normalScale=new rt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new rs,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},mi=class extends xt{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new rt(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return Mt(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new Oe(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Oe(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Oe(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(e){this._diffuseRoughness>0!=e>0&&this.version++,this._diffuseRoughness=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){this._retroreflectivity>0!=e>0&&this.version++,this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}get iridescenceThicknessRange(){return Yr('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(e){Yr('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),this.iridescenceThicknessMinimum=e[0],this.iridescenceThicknessMaximum=e[1]}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.diffuseRoughness=e.diffuseRoughness,this.diffuseRoughnessMap=e.diffuseRoughnessMap,this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum,this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};var Wc=class extends vi{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=v0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Xc=class extends vi{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function xr(n,e){return!n||n.constructor===e?n:typeof e.BYTES_PER_ELEMENT=="number"?new e(n):Array.prototype.slice.call(n)}function Wo(n){return n!==void 0&&n.inTangents!==void 0&&n.outTangents!==void 0}function Xy(n){function e(s,r){return n[s]-n[r]}let t=n.length,i=new Array(t);for(let s=0;s!==t;++s)i[s]=s;return i.sort(e),i}function Gm(n,e,t){let i=n.length,s=new n.constructor(i);for(let r=0,a=0;a!==i;++r){let o=t[r]*e;for(let l=0;l!==e;++l)s[a++]=n[o+l]}return s}function qy(n,e,t,i){let s=1,r=n[0];for(;r!==void 0&&r[i]===void 0;)r=n[s++];if(r===void 0)return;let a=r[i];if(a!==void 0)if(Array.isArray(a))do a=r[i],a!==void 0&&(e.push(r.time),t.push(...a)),r=n[s++];while(r!==void 0);else if(a.toArray!==void 0)do a=r[i],a!==void 0&&(e.push(r.time),a.toArray(t,t.length)),r=n[s++];while(r!==void 0);else do a=r[i],a!==void 0&&(e.push(r.time),t.push(a)),r=n[s++];while(r!==void 0)}var vs=class{constructor(e,t,i,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(i),this.sampleValues=t,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,i=this._cachedIndex,s=t[i],r=t[i-1];n:{e:{let a;t:{i:if(!(e<s)){for(let o=i+2;;){if(s===void 0){if(e<r)break i;return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(r=s,s=t[++i],e<s)break e}a=t.length;break t}if(!(e>=r)){let o=t[1];e<o&&(i=2,r=o);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(s=r,r=t[--i-1],e>=r)break e}a=i,i=0;break t}break n}for(;i<a;){let o=i+a>>>1;e<t[o]?a=o:i=o+1}if(s=t[i],r=t[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=i[r+a];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},qc=class extends vs{constructor(e,t,i,s){super(e,t,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:of,endingEnd:of}}intervalChanged_(e,t,i){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case lf:r=e,o=2*t-i;break;case cf:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=i}if(l===void 0)switch(this.getSettings_().endingEnd){case lf:a=e,l=2*i-t;break;case cf:a=1,l=i+s[1]-s[0];break;default:a=e-1,l=t}let c=(i-t)*.5,h=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-i),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,d=this._weightNext,m=(i-t)/(s-t),y=m*m,p=y*m,g=-f*p+2*f*y-f*m,_=(1+f)*p+(-1.5-2*f)*y+(-.5+f)*m+1,b=(-1-d)*p+(1.5+d)*y+.5*m,v=d*p-d*y;for(let A=0;A!==o;++A)r[A]=g*a[h+A]+_*a[c+A]+b*a[l+A]+v*a[u+A];return r}},Yc=class extends vs{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=(i-t)/(s-t),u=1-h;for(let f=0;f!==o;++f)r[f]=a[c+f]*u+a[l+f]*h;return r}},$c=class extends vs{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e){return this.copySampleValue_(e-1)}},Kc=class extends vs{interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this.inTangents,u=this.outTangents;if(!h||!u){let m=(i-t)/(s-t),y=1-m;for(let p=0;p!==o;++p)r[p]=a[c+p]*y+a[l+p]*m;return r}let f=o*2,d=e-1;for(let m=0;m!==o;++m){let y=a[c+m],p=a[l+m],g=d*f+m*2,_=u[g],b=u[g+1],v=e*f+m*2,A=h[v],w=h[v+1],x=$y(i,t,_,A,s);r[m]=U0(x,y,b,w,p)}return r}};function U0(n,e,t,i,s){let r=1-n;return r*r*r*e+3*r*r*n*t+3*r*n*n*i+n*n*n*s}function Yy(n,e,t,i,s){let r=1-n;return 3*r*r*(t-e)+6*r*n*(i-t)+3*n*n*(s-i)}function $y(n,e,t,i,s){let r=(n-e)/(s-e);for(let a=0;a<8;a++){let o=U0(r,e,t,i,s)-n;if(Math.abs(o)<1e-10)break;let l=Yy(r,e,t,i,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-o/l))}return r}var bi=class{constructor(e,t,i,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=xr(t,this.TimeBufferType),this.values=xr(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,i;if(t.toJSON!==this.toJSON)i=t.toJSON(e);else{i={name:e.name,times:xr(e.times,Array),values:xr(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(i.interpolation=s),Wo(e.settings)&&(i.settings={inTangents:xr(e.settings.inTangents,Array),outTangents:xr(e.settings.outTangents,Array)})}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new $c(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Yc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new qc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Kc(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case $r:t=this.InterpolantFactoryMethodDiscrete;break;case Kr:t=this.InterpolantFactoryMethodLinear;break;case Rc:t=this.InterpolantFactoryMethodSmooth;break;case af:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return He("KeyframeTrack:",i),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return $r;case this.InterpolantFactoryMethodLinear:return Kr;case this.InterpolantFactoryMethodSmooth:return Rc;case this.InterpolantFactoryMethodBezier:return af}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]+=e;Wo(this.settings)&&(Vm(this.settings.inTangents,e),Vm(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]*=e;Wo(this.settings)&&(Wm(this.settings.inTangents,e),Wm(this.settings.outTangents,e))}return this}trim(e,t){let i=this.times,s=i.length,r=0,a=s-1;for(;r!==s&&i[r]<e;)++r;for(;a!==-1&&i[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=i.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(je("KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,s=this.values,r=i.length;r===0&&(je("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let l=i[o];if(typeof l=="number"&&isNaN(l)){je("KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){je("KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(s!==void 0&&ry(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){je("KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===Rc,r=e.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=e[o],h=e[o+1];if(c!==h&&(o!==1||c!==e[0]))if(s)l=!0;else{let u=o*i,f=u-i,d=u+i;for(let m=0;m!==i;++m){let y=t[u+m];if(y!==t[f+m]||y!==t[d+m]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];let u=o*i,f=a*i;for(let d=0;d!==i;++d)t[f+d]=t[u+d]}++a}}if(r>0){e[a]=e[r];for(let o=r*i,l=a*i,c=0;c!==i;++c)t[l+c]=t[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*i)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),i=this.constructor,s=new i(this.name,e,t);return s.createInterpolant=this.createInterpolant,Wo(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function Vm(n,e){for(let t=0,i=n.length;t!==i;t+=2)n[t]+=e}function Wm(n,e){for(let t=0,i=n.length;t!==i;t+=2)n[t]*=e}bi.prototype.ValueTypeName="";bi.prototype.TimeBufferType=Float32Array;bi.prototype.ValueBufferType=Float32Array;bi.prototype.DefaultInterpolation=Kr;var Ys=class extends bi{constructor(e,t,i){super(e,t,i)}};Ys.prototype.ValueTypeName="bool";Ys.prototype.ValueBufferType=Array;Ys.prototype.DefaultInterpolation=$r;Ys.prototype.InterpolantFactoryMethodLinear=void 0;Ys.prototype.InterpolantFactoryMethodSmooth=void 0;var hl=class extends bi{constructor(e,t,i,s){super(e,t,i,s)}};hl.prototype.ValueTypeName="color";var $s=class extends bi{constructor(e,t,i,s){super(e,t,i,s)}};$s.prototype.ValueTypeName="number";var Zc=class extends vs{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(i-t)/(s-t),c=e*o;for(let h=c+o;c!==h;c+=4)pi.slerpFlat(r,0,a,c-o,a,c,l);return r}},Ks=class extends bi{constructor(e,t,i,s){super(e,t,i,s)}InterpolantFactoryMethodLinear(e){return new Zc(this.times,this.values,this.getValueSize(),e)}};Ks.prototype.ValueTypeName="quaternion";Ks.prototype.InterpolantFactoryMethodSmooth=void 0;var Zs=class extends bi{constructor(e,t,i){super(e,t,i)}};Zs.prototype.ValueTypeName="string";Zs.prototype.ValueBufferType=Array;Zs.prototype.DefaultInterpolation=$r;Zs.prototype.InterpolantFactoryMethodLinear=void 0;Zs.prototype.InterpolantFactoryMethodSmooth=void 0;var vr=class extends bi{constructor(e,t,i,s){super(e,t,i,s)}};vr.prototype.ValueTypeName="vector";var ul=class{constructor(e="",t=-1,i=[],s=M0){this.name=e,this.tracks=i,this.duration=t,this.blendMode=s,this.uuid=Ts(),this.userData={},this.duration<0&&this.resetDuration()}static parse(e){let t=[],i=e.tracks,s=1/(e.fps||1);for(let a=0,o=i.length;a!==o;++a)t.push(Zy(i[a]).scale(s));let r=new this(e.name,e.duration,t,e.blendMode);return r.uuid=e.uuid,r.userData=JSON.parse(e.userData||"{}"),r}static toJSON(e){let t=[],i=e.tracks,s={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode,userData:JSON.stringify(e.userData)};for(let r=0,a=i.length;r!==a;++r)t.push(bi.toJSON(i[r]));return s}static CreateFromMorphTargetSequence(e,t,i,s){let r=t.length,a=[];for(let o=0;o<r;o++){let l=[],c=[];l.push((o+r-1)%r,o,(o+1)%r),c.push(0,1,0);let h=Xy(l);l=Gm(l,1,h),c=Gm(c,1,h),!s&&l[0]===0&&(l.push(r),c.push(c[0])),a.push(new $s(".morphTargetInfluences["+t[o].name+"]",l,c).scale(1/i))}return new this(e,-1,a)}static findByName(e,t){let i=e;if(!Array.isArray(e)){let s=e;i=s.geometry&&s.geometry.animations||s.animations}for(let s=0;s<i.length;s++)if(i[s].name===t)return i[s];return null}static CreateClipsFromMorphTargetSequences(e,t,i){let s={},r=/^([\w-]*?)([\d]+)$/;for(let o=0,l=e.length;o<l;o++){let c=e[o],h=c.name.match(r);if(h&&h.length>1){let u=h[1],f=s[u];f||(s[u]=f=[]),f.push(c)}}let a=[];for(let o in s)a.push(this.CreateFromMorphTargetSequence(o,s[o],t,i));return a}resetDuration(){let e=this.tracks,t=0;for(let i=0,s=e.length;i!==s;++i){let r=this.tracks[i];t=Math.max(t,r.times[r.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let i=0;i<this.tracks.length;i++)e.push(this.tracks[i].clone());let t=new this.constructor(this.name,this.duration,e,this.blendMode);return t.userData=JSON.parse(JSON.stringify(this.userData)),t}toJSON(){return this.constructor.toJSON(this)}};function Ky(n){switch(n.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return $s;case"vector":case"vector2":case"vector3":case"vector4":return vr;case"color":return hl;case"quaternion":return Ks;case"bool":case"boolean":return Ys;case"string":return Zs}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+n)}function Zy(n){if(n.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let e=Ky(n.type);if(n.times===void 0){let i=[],s=[];qy(n.keys,i,s,"value"),n.times=i,n.values=s}let t;return e.parse!==void 0?t=e.parse(n):t=new e(n.name,n.times,n.values,n.interpolation),Wo(n.settings)&&(t.settings={inTangents:xr(n.settings.inTangents,Float32Array),outTangents:xr(n.settings.outTangents,Float32Array)}),t}var ys={enabled:!1,files:{},add:function(n,e){this.enabled!==!1&&(Xm(n)||(this.files[n]=e))},get:function(n){if(this.enabled!==!1&&!Xm(n))return this.files[n]},remove:function(n){delete this.files[n]},clear:function(){this.files={}}};function Xm(n){try{let e=n.slice(n.indexOf(":")+1);return new URL(e).protocol==="blob:"}catch{return!1}}var Jc=class{constructor(e,t,i){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=i,this._abortController=null,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,f=c.length;u<f;u+=2){let d=c[u],m=c[u+1];if(d.global&&(d.lastIndex=0),d.test(h))return m}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},z0=new Jc,Ss=class{constructor(e){this.manager=e!==void 0?e:z0,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__!="undefined"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let i=this;return new Promise(function(s,r){i.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};Ss.DEFAULT_MATERIAL_NAME="__DEFAULT";var Gs={},uf=class extends Error{constructor(e,t){super(e),this.response=t}},eo=class extends Ss{constructor(e){super(e),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(e,t,i,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=ys.get(`file:${e}`);if(r!==void 0){this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0);return}if(Gs[e]!==void 0){Gs[e].push({onLoad:t,onProgress:i,onError:s});return}Gs[e]=[],Gs[e].push({onLoad:t,onProgress:i,onError:s});let a=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",priority:this.priority,cache:this.cache,signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),o=this.mimeType,l=this.responseType;fetch(a).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&He("FileLoader: HTTP Status 0 received."),typeof ReadableStream=="undefined"||c.body===void 0||c.body.getReader===void 0)return c;let h=Gs[e],u=c.body.getReader(),f=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),d=f?parseInt(f):0,m=d!==0,y=0,p=new ReadableStream({start(g){_();function _(){u.read().then(({done:b,value:v})=>{if(b)g.close();else{y+=v.byteLength;let A=new ProgressEvent("progress",{lengthComputable:m,loaded:y,total:d});for(let w=0,x=h.length;w<x;w++){let T=h[w];T.onProgress&&T.onProgress(A)}g.enqueue(v),_()}},b=>{g.error(b)})}}});return new Response(p)}else throw new uf(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(h=>new DOMParser().parseFromString(h,o));case"json":return c.json();default:if(o==="")return c.text();{let u=/charset="?([^;"\s]*)"?/i.exec(o),f=u&&u[1]?u[1].toLowerCase():void 0,d=new TextDecoder(f);return c.arrayBuffer().then(m=>d.decode(m))}}}).then(c=>{ys.add(`file:${e}`,c);let h=Gs[e];delete Gs[e];for(let u=0,f=h.length;u<f;u++){let d=h[u];d.onLoad&&d.onLoad(c)}}).catch(c=>{let h=Gs[e];if(h===void 0)throw this.manager.itemError(e),c;delete Gs[e];for(let u=0,f=h.length;u<f;u++){let d=h[u];d.onError&&d.onError(c)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var Fa=new WeakMap,jc=class extends Ss{constructor(e){super(e)}load(e,t,i,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=ys.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0);else{let u=Fa.get(a);u===void 0&&(u=[],Fa.set(a,u)),u.push({onLoad:t,onError:s})}return a}let o=Wa("img");function l(){h(),t&&t(this);let u=Fa.get(this)||[];for(let f=0;f<u.length;f++){let d=u[f];d.onLoad&&d.onLoad(this)}Fa.delete(this),r.manager.itemEnd(e)}function c(u){h(),s&&s(u),ys.remove(`image:${e}`);let f=Fa.get(this)||[];for(let d=0;d<f.length;d++){let m=f[d];m.onError&&m.onError(u)}Fa.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function h(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),ys.add(`image:${e}`,o),r.manager.itemStart(e),o.fetchPriority=this.priority,o.src=e,o}};var fl=class extends Ss{constructor(e){super(e)}load(e,t,i,s){let r=new Pn,a=new jc(this.manager);return a.setPriority(this.priority),a.setCache(this.cache),a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){r.image=o,r.needsUpdate=!0,t!==void 0&&t(r)},i,s),r}},ia=class extends It{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Oe(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},dl=class extends ia{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(It.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Oe(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},nf=new Qe,qm=new z,Ym=new z,to=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new rt(512,512),this.mapType=Ei,this.map=null,this.mapPass=null,this.matrix=new Qe,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Mr,this._frameExtents=new rt(1,1),this._viewportCount=1,this._viewports=[new Xt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;qm.setFromMatrixPosition(e.matrixWorld),t.position.copy(qm),Ym.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Ym),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,i,s){nf.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),i.setFromProjectionMatrix(nf,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;e.coordinateSystem===Va||e.reversedDepth?t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(nf)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},wc=new z,Ac=new pi,xs=new z,pl=class extends It{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Qe,this.projectionMatrix=new Qe,this.projectionMatrixInverse=new Qe,this.coordinateSystem=Vi,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(wc,Ac,xs),xs.x===1&&xs.y===1&&xs.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(wc,Ac,xs.set(1,1,1)).invert()}updateWorldMatrix(e,t,i=!1){super.updateWorldMatrix(e,t,i),this.matrixWorld.decompose(wc,Ac,xs),xs.x===1&&xs.y===1&&xs.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(wc,Ac,xs.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},gr=new z,$m=new rt,Km=new rt,Cn=class extends pl{constructor(e=50,t=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Zr*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Xo*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Zr*2*Math.atan(Math.tan(Xo*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){gr.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(gr.x,gr.y).multiplyScalar(-e/gr.z),gr.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(gr.x,gr.y).multiplyScalar(-e/gr.z)}getViewSize(e,t){return this.getViewBounds(e,$m,Km),t.subVectors(Km,$m)}setViewOffset(e,t,i,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Xo*.5*this.fov)/this.zoom,i=2*t,s=this.aspect*i,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,t-=a.offsetY*i/c,s*=a.width/l,i*=a.height/c}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},ff=class extends to{constructor(){super(new Cn(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,i=Zr*2*e.angle*this.focus,s=this.mapSize.width/this.mapSize.height*this.aspect,r=e.distance||t.far;(i!==t.fov||s!==t.aspect||r!==t.far)&&(t.fov=i,t.aspect=s,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this.aspect=e.aspect,this}toJSON(){let e=super.toJSON();return e.focus=this.focus,e.aspect=this.aspect,e}},ml=class extends ia{constructor(e,t,i=0,s=Math.PI/3,r=0,a=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(It.DEFAULT_UP),this.updateMatrix(),this.target=new It,this.distance=i,this.angle=s,this.penumbra=r,this.decay=a,this.map=null,this.shadow=new ff}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture&&(t.object.map=this.map.toJSON(e).uuid),t.object.shadow=this.shadow.toJSON(),t}},df=class extends to{constructor(){super(new Cn(90,1,.5,500)),this.isPointLightShadow=!0}},gl=class extends ia{constructor(e,t,i=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=i,this.decay=s,this.shadow=new df}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},sa=class extends pl{constructor(e=-1,t=1,i=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-e,a=i+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},pf=class extends to{constructor(){super(new sa(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},ra=class extends ia{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(It.DEFAULT_UP),this.updateMatrix(),this.target=new It,this.shadow=new pf}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}};var Js=class{static extractUrlBase(e){let t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}};var sf=new WeakMap,xl=class extends Ss{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap=="undefined"&&He("ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch=="undefined"&&He("ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(e){return this.options=e,this}load(e,t,i,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=ys.get(`image-bitmap:${e}`);if(a!==void 0){if(r.manager.itemStart(e),a.then){a.then(c=>{sf.has(a)===!0?(s&&s(sf.get(a)),r.manager.itemError(e),r.manager.itemEnd(e)):(t&&t(c),r.manager.itemEnd(e))});return}setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0);return}let o={};o.credentials=this.withCredentials||this.crossOrigin!=="anonymous"?"include":"same-origin",o.headers=this.requestHeader,o.priority=this.priority,o.cache=this.cache,o.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let l=fetch(e,o).then(function(c){return c.blob()}).then(function(c){return createImageBitmap(c,Object.assign({},r.options,{colorSpaceConversion:"none"}))}).then(function(c){return ys.add(`image-bitmap:${e}`,c),t&&t(c),r.manager.itemEnd(e),c}).catch(function(c){s&&s(c),sf.set(l,c),ys.remove(`image-bitmap:${e}`),r.manager.itemError(e),r.manager.itemEnd(e)});ys.add(`image-bitmap:${e}`,l),r.manager.itemStart(e)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var Oa=-90,Ba=1,no=class extends It{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Cn(Oa,Ba,e,t);s.layers=this.layers,this.add(s);let r=new Cn(Oa,Ba,e,t);r.layers=this.layers,this.add(r);let a=new Cn(Oa,Ba,e,t);a.layers=this.layers,this.add(a);let o=new Cn(Oa,Ba,e,t);o.layers=this.layers,this.add(o);let l=new Cn(Oa,Ba,e,t);l.layers=this.layers,this.add(l);let c=new Cn(Oa,Ba,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[i,s,r,a,o,l]=t;for(let c of t)this.remove(c);if(e===Vi)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Va)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,u=e.getRenderTarget(),f=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),m=e.xr.enabled;e.xr.enabled=!1;let y=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let p=!1;e.isWebGLRenderer===!0?p=e.state.buffers.depth.getReversed():p=e.reversedDepthBuffer,e.setRenderTarget(i,0,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(i,1,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(i,2,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(i,3,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(i,4,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),i.texture.mipmapsAutoUpdate=y,e.setRenderTarget(i,5,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(u,f,d),e.xr.enabled=m,i.texture.needsPMREMUpdate=!0}},Qc=class extends Cn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}};var Yf="\\[\\]\\.:\\/",Jy=new RegExp("["+Yf+"]","g"),$f="[^"+Yf+"]",jy="[^"+Yf.replace("\\.","")+"]",Qy=/((?:WC+[\/:])*)/.source.replace("WC",$f),e_=/(WCOD+)?/.source.replace("WCOD",jy),t_=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",$f),n_=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",$f),i_=new RegExp("^"+Qy+e_+t_+n_+"$"),s_=["material","materials","bones","map"],mf=class{constructor(e,t,i){let s=i||Jt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(e,t)}setValue(e,t){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].unbind()}},Jt=class n{constructor(e,t,i){this.path=t,this.parsedPath=i||n.parseTrackName(t),this.node=n.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,i){return e&&e.isAnimationObjectGroup?new n.Composite(e,t,i):new n(e,t,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Jy,"")}static parseTrackName(e){let t=i_.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);s_.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(t);if(i!==void 0)return i}if(e.children){let i=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let l=i(o.children);if(l)return l}return null},s=i(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)e[t++]=i[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,i=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=n.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){He("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=t.objectIndex;switch(i){case"materials":if(!e.material){je("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){je("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){je("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){je("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){je("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){je("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(c!==void 0){if(e[c]===void 0){je("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let a=e[s];if(a===void 0){let c=t.nodeName;je("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){je("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){je("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Jt.Composite=mf;Jt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Jt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Jt.prototype.GetterByBindingType=[Jt.prototype._getValue_direct,Jt.prototype._getValue_array,Jt.prototype._getValue_arrayElement,Jt.prototype._getValue_toArray];Jt.prototype.SetterByBindingTypeAndVersioning=[[Jt.prototype._setValue_direct,Jt.prototype._setValue_direct_setNeedsUpdate,Jt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Jt.prototype._setValue_array,Jt.prototype._setValue_array_setNeedsUpdate,Jt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Jt.prototype._setValue_arrayElement,Jt.prototype._setValue_arrayElement_setNeedsUpdate,Jt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Jt.prototype._setValue_fromArray,Jt.prototype._setValue_fromArray_setNeedsUpdate,Jt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var VT=new Float32Array(1);var yl=class{constructor(e=!0){this.autoStart=e,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1,He("Clock: This module has been deprecated. Please use THREE.Timer instead.")}start(){this.startTime=performance.now(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let e=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){let t=performance.now();e=(t-this.oldTime)/1e3,this.oldTime=t,this.elapsedTime+=e}return e}};var ed=class ed{constructor(e,t,i,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,i,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let i=0;i<4;i++)this.elements[i]=e[i+t];return this}set(e,t,i,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=i,r[3]=s,this}};ed.prototype.isMatrix2=!0;var gf=ed;function Kf(n,e,t,i){let s=r_(i);switch(t){case Df:return n*e;case oh:return n*e/s.components*s.byteLength;case lh:return n*e/s.components*s.byteLength;case Sr:return n*e*2/s.components*s.byteLength;case ch:return n*e*2/s.components*s.byteLength;case Uf:return n*e*3/s.components*s.byteLength;case qi:return n*e*4/s.components*s.byteLength;case hh:return n*e*4/s.components*s.byteLength;case Ml:case vl:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case Sl:case bl:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case fh:case ph:return Math.max(n,16)*Math.max(e,8)/4;case uh:case dh:return Math.max(n,8)*Math.max(e,8)/2;case mh:case gh:case yh:case _h:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case xh:case El:case Mh:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case vh:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Sh:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case bh:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case Eh:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case Th:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case wh:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case Ah:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case Rh:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case Ch:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case Ih:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case Ph:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case Lh:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case Nh:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case Dh:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case Uh:case zh:case Fh:return Math.ceil(n/4)*Math.ceil(e/4)*16;case Oh:case Bh:return Math.ceil(n/4)*Math.ceil(e/4)*8;case Tl:case kh:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function r_(n){switch(n){case Ei:case If:return{byteLength:1,components:1};case oo:case Pf:case ls:return{byteLength:2,components:1};case rh:case ah:return{byteLength:2,components:4};case os:case sh:case Di:return{byteLength:4,components:1};case Lf:case Nf:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__!="undefined"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window!="undefined"&&(window.__THREE__?He("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");function sg(){let n=null,e=!1,t=null,i=null;function s(r,a){i=n.requestAnimationFrame(s),t(r,a)}return{start:function(){e!==!0&&t!==null&&n!==null&&(i=n.requestAnimationFrame(s),e=!0)},stop:function(){n!==null&&n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){n=r}}}function o_(n){let e=new WeakMap;function t(o,l){let c=o.array,h=o.usage,u=c.byteLength,f=n.createBuffer();n.bindBuffer(l,f),n.bufferData(l,c,h),o.onUploadCallback();let d;if(c instanceof Float32Array)d=n.FLOAT;else if(typeof Float16Array!="undefined"&&c instanceof Float16Array)d=n.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?d=n.HALF_FLOAT:d=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=n.SHORT;else if(c instanceof Uint32Array)d=n.UNSIGNED_INT;else if(c instanceof Int32Array)d=n.INT;else if(c instanceof Int8Array)d=n.BYTE;else if(c instanceof Uint8Array)d=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:u}}function i(o,l,c){let h=l.array,u=l.updateRanges;if(n.bindBuffer(c,o),u.length===0)n.bufferSubData(c,0,h);else{u.sort((d,m)=>d.start-m.start);let f=0;for(let d=1;d<u.length;d++){let m=u[f],y=u[d];y.start<=m.start+m.count+1?m.count=Math.max(m.count,y.start+y.count-m.start):(++f,u[f]=y)}u.length=f+1;for(let d=0,m=u.length;d<m;d++){let y=u[d];n.bufferSubData(c,y.start*h.BYTES_PER_ELEMENT,h,y.start,y.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=e.get(o);l&&(n.deleteBuffer(l.buffer),e.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let h=e.get(o);(!h||h.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}var l_=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,c_=`#ifdef USE_ALPHAHASH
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
#endif`,h_=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,u_=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,f_=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,d_=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,p_=`#ifdef USE_AOMAP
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
#endif`,m_=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,g_=`#ifdef USE_BATCHING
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
#endif`,x_=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,y_=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,__=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,M_=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,v_=`#ifdef USE_IRIDESCENCE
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
#endif`,S_=`#ifdef USE_BUMPMAP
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
#endif`,b_=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,E_=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,T_=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,w_=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,A_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,R_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,C_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,I_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,P_=`#define PI 3.141592653589793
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
} // validated`,L_=`vec3 transformedNormal = objectNormal;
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
#endif`,N_=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,D_=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,U_=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,z_=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,F_="gl_FragColor = linearToOutputTexel( gl_FragColor );",O_=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,B_=`#ifdef USE_ENVMAP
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
#endif`,k_=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,H_=`#ifdef USE_ENVMAP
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
#endif`,G_=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,V_=`#ifdef USE_ENVMAP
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
#endif`,W_=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,X_=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,q_=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Y_=`#ifdef USE_FOG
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
}`,K_=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Z_=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,J_=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,j_=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,Q_=`#ifdef USE_ENVMAP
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
#endif`,eM=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,tM=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,nM=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,iM=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,sM=`PhysicalMaterial material;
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
#endif`,rM=`uniform sampler2D dfgLUT;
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
}`,aM=`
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
#endif`,oM=`#if defined( RE_IndirectDiffuse )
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
#endif`,lM=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,cM=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,hM=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,uM=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,fM=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,dM=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,pM=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,mM=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,gM=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,xM=`#if defined( USE_POINTS_UV )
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
#endif`,yM=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,_M=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,MM=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,vM=`#if defined( USE_MORPHCOLORS )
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
#endif`,SM=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,bM=`#ifdef USE_MORPHTARGETS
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
#endif`,EM=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,TM=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,wM=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,AM=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,RM=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,CM=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,IM=`#ifdef USE_NORMALMAP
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
#endif`,PM=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,LM=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,NM=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,DM=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,UM=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,zM=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,FM=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,OM=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,BM=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,kM=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,HM=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,GM=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,VM=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,WM=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,XM=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,qM=`float getShadowMask() {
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
}`,YM=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,$M=`#ifdef USE_SKINNING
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
#endif`,KM=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,ZM=`#ifdef USE_SKINNING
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
#endif`,JM=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,jM=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,QM=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,ev=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,tv=`#ifdef USE_TRANSMISSION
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
#endif`,nv=`#ifdef USE_TRANSMISSION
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
#endif`,iv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,sv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,rv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,av=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,ov=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,lv=`uniform sampler2D t2D;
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
}`,cv=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,hv=`uniform float backgroundBlurriness;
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
}`,uv=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,fv=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,dv=`#include <common>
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
}`,pv=`#if DEPTH_PACKING == 3200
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
}`,mv=`#define DISTANCE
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
}`,gv=`#define DISTANCE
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
}`,xv=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,yv=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,_v=`uniform float scale;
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
}`,Mv=`uniform vec3 diffuse;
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
}`,vv=`#include <common>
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
}`,Sv=`uniform vec3 diffuse;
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
}`,bv=`#define LAMBERT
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
}`,Ev=`#define LAMBERT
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
}`,Tv=`#define MATCAP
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
}`,wv=`#define MATCAP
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
}`,Av=`#define NORMAL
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
}`,Rv=`#define NORMAL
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
}`,Cv=`#define PHONG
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
}`,Iv=`#define PHONG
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
}`,Pv=`#define STANDARD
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
}`,Lv=`#define STANDARD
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
}`,Nv=`#define TOON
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
}`,Dv=`#define TOON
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
}`,Uv=`uniform float size;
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
}`,zv=`uniform vec3 diffuse;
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
}`,Fv=`#include <common>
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
}`,Ov=`uniform vec3 color;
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
}`,Bv=`uniform float rotation;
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
}`,kv=`uniform vec3 diffuse;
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
}`,pt={alphahash_fragment:l_,alphahash_pars_fragment:c_,alphamap_fragment:h_,alphamap_pars_fragment:u_,alphatest_fragment:f_,alphatest_pars_fragment:d_,aomap_fragment:p_,aomap_pars_fragment:m_,batching_pars_vertex:g_,batching_vertex:x_,begin_vertex:y_,beginnormal_vertex:__,bsdfs:M_,iridescence_fragment:v_,bumpmap_pars_fragment:S_,clipping_planes_fragment:b_,clipping_planes_pars_fragment:E_,clipping_planes_pars_vertex:T_,clipping_planes_vertex:w_,color_fragment:A_,color_pars_fragment:R_,color_pars_vertex:C_,color_vertex:I_,common:P_,defaultnormal_vertex:L_,displacementmap_pars_vertex:N_,displacementmap_vertex:D_,emissivemap_fragment:U_,emissivemap_pars_fragment:z_,colorspace_fragment:F_,colorspace_pars_fragment:O_,envmap_fragment:B_,envmap_common_pars_fragment:k_,envmap_pars_fragment:H_,envmap_pars_vertex:G_,envmap_physical_pars_fragment:Q_,envmap_vertex:V_,fog_vertex:W_,fog_pars_vertex:X_,fog_fragment:q_,fog_pars_fragment:Y_,gradientmap_pars_fragment:$_,lightmap_pars_fragment:K_,lights_lambert_fragment:Z_,lights_lambert_pars_fragment:J_,lights_pars_begin:j_,lights_toon_fragment:eM,lights_toon_pars_fragment:tM,lights_phong_fragment:nM,lights_phong_pars_fragment:iM,lights_physical_fragment:sM,lights_physical_pars_fragment:rM,lights_fragment_begin:aM,lights_fragment_maps:oM,lights_fragment_end:lM,lightprobes_pars_fragment:cM,logdepthbuf_fragment:hM,logdepthbuf_pars_fragment:uM,logdepthbuf_pars_vertex:fM,logdepthbuf_vertex:dM,map_fragment:pM,map_pars_fragment:mM,map_particle_fragment:gM,map_particle_pars_fragment:xM,metalnessmap_fragment:yM,metalnessmap_pars_fragment:_M,morphinstance_vertex:MM,morphcolor_vertex:vM,morphnormal_vertex:SM,morphtarget_pars_vertex:bM,morphtarget_vertex:EM,normal_fragment_begin:TM,normal_fragment_maps:wM,normal_pars_fragment:AM,normal_pars_vertex:RM,normal_vertex:CM,normalmap_pars_fragment:IM,clearcoat_normal_fragment_begin:PM,clearcoat_normal_fragment_maps:LM,clearcoat_pars_fragment:NM,iridescence_pars_fragment:DM,opaque_fragment:UM,packing:zM,premultiplied_alpha_fragment:FM,project_vertex:OM,dithering_fragment:BM,dithering_pars_fragment:kM,roughnessmap_fragment:HM,roughnessmap_pars_fragment:GM,shadowmap_pars_fragment:VM,shadowmap_pars_vertex:WM,shadowmap_vertex:XM,shadowmask_pars_fragment:qM,skinbase_vertex:YM,skinning_pars_vertex:$M,skinning_vertex:KM,skinnormal_vertex:ZM,specularmap_fragment:JM,specularmap_pars_fragment:jM,tonemapping_fragment:QM,tonemapping_pars_fragment:ev,transmission_fragment:tv,transmission_pars_fragment:nv,uv_pars_fragment:iv,uv_pars_vertex:sv,uv_vertex:rv,worldpos_vertex:av,background_vert:ov,background_frag:lv,backgroundCube_vert:cv,backgroundCube_frag:hv,cube_vert:uv,cube_frag:fv,depth_vert:dv,depth_frag:pv,distance_vert:mv,distance_frag:gv,equirect_vert:xv,equirect_frag:yv,linedashed_vert:_v,linedashed_frag:Mv,meshbasic_vert:vv,meshbasic_frag:Sv,meshlambert_vert:bv,meshlambert_frag:Ev,meshmatcap_vert:Tv,meshmatcap_frag:wv,meshnormal_vert:Av,meshnormal_frag:Rv,meshphong_vert:Cv,meshphong_frag:Iv,meshphysical_vert:Pv,meshphysical_frag:Lv,meshtoon_vert:Nv,meshtoon_frag:Dv,points_vert:Uv,points_frag:zv,shadow_vert:Fv,shadow_frag:Ov,sprite_vert:Bv,sprite_frag:kv},Re={common:{diffuse:{value:new Oe(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new et},alphaMap:{value:null},alphaMapTransform:{value:new et},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new et}},envmap:{envMap:{value:null},envMapRotation:{value:new et},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new et}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new et}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new et},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new et},normalScale:{value:new rt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new et},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new et}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new et}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new et}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Oe(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Oe(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new et},alphaTest:{value:0},uvTransform:{value:new et}},sprite:{diffuse:{value:new Oe(16777215)},opacity:{value:1},center:{value:new rt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new et},alphaMap:{value:null},alphaMapTransform:{value:new et},alphaTest:{value:0}}},As={basic:{uniforms:li([Re.common,Re.specularmap,Re.envmap,Re.aomap,Re.lightmap,Re.fog]),vertexShader:pt.meshbasic_vert,fragmentShader:pt.meshbasic_frag},lambert:{uniforms:li([Re.common,Re.specularmap,Re.envmap,Re.aomap,Re.lightmap,Re.emissivemap,Re.bumpmap,Re.normalmap,Re.displacementmap,Re.fog,Re.lights,{emissive:{value:new Oe(0)},envMapIntensity:{value:1}}]),vertexShader:pt.meshlambert_vert,fragmentShader:pt.meshlambert_frag},phong:{uniforms:li([Re.common,Re.specularmap,Re.envmap,Re.aomap,Re.lightmap,Re.emissivemap,Re.bumpmap,Re.normalmap,Re.displacementmap,Re.fog,Re.lights,{emissive:{value:new Oe(0)},specular:{value:new Oe(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:pt.meshphong_vert,fragmentShader:pt.meshphong_frag},standard:{uniforms:li([Re.common,Re.envmap,Re.aomap,Re.lightmap,Re.emissivemap,Re.bumpmap,Re.normalmap,Re.displacementmap,Re.roughnessmap,Re.metalnessmap,Re.fog,Re.lights,{emissive:{value:new Oe(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:pt.meshphysical_vert,fragmentShader:pt.meshphysical_frag},toon:{uniforms:li([Re.common,Re.aomap,Re.lightmap,Re.emissivemap,Re.bumpmap,Re.normalmap,Re.displacementmap,Re.gradientmap,Re.fog,Re.lights,{emissive:{value:new Oe(0)}}]),vertexShader:pt.meshtoon_vert,fragmentShader:pt.meshtoon_frag},matcap:{uniforms:li([Re.common,Re.bumpmap,Re.normalmap,Re.displacementmap,Re.fog,{matcap:{value:null}}]),vertexShader:pt.meshmatcap_vert,fragmentShader:pt.meshmatcap_frag},points:{uniforms:li([Re.points,Re.fog]),vertexShader:pt.points_vert,fragmentShader:pt.points_frag},dashed:{uniforms:li([Re.common,Re.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:pt.linedashed_vert,fragmentShader:pt.linedashed_frag},depth:{uniforms:li([Re.common,Re.displacementmap]),vertexShader:pt.depth_vert,fragmentShader:pt.depth_frag},normal:{uniforms:li([Re.common,Re.bumpmap,Re.normalmap,Re.displacementmap,{opacity:{value:1}}]),vertexShader:pt.meshnormal_vert,fragmentShader:pt.meshnormal_frag},sprite:{uniforms:li([Re.sprite,Re.fog]),vertexShader:pt.sprite_vert,fragmentShader:pt.sprite_frag},background:{uniforms:{uvTransform:{value:new et},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:pt.background_vert,fragmentShader:pt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new et}},vertexShader:pt.backgroundCube_vert,fragmentShader:pt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:pt.cube_vert,fragmentShader:pt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:pt.equirect_vert,fragmentShader:pt.equirect_frag},distance:{uniforms:li([Re.common,Re.displacementmap,{referencePosition:{value:new z},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:pt.distance_vert,fragmentShader:pt.distance_frag},shadow:{uniforms:li([Re.lights,Re.fog,{color:{value:new Oe(0)},opacity:{value:1}}]),vertexShader:pt.shadow_vert,fragmentShader:pt.shadow_frag}};As.physical={uniforms:li([As.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new et},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new et},clearcoatNormalScale:{value:new rt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new et},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new et},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new et},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new et},sheen:{value:0},sheenColor:{value:new Oe(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new et},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new et},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new et},transmissionSamplerSize:{value:new rt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new et},attenuationDistance:{value:0},attenuationColor:{value:new Oe(0)},specularColor:{value:new Oe(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new et},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new et},anisotropyVector:{value:new rt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new et}}]),vertexShader:pt.meshphysical_vert,fragmentShader:pt.meshphysical_frag};var Wh={r:0,b:0,g:0},Hv=new Qe,rg=new et;rg.set(-1,0,0,0,1,0,0,0,1);function Gv(n,e,t,i,s,r){let a=new Oe(0),o=s===!0?0:1,l,c,h=null,u=0,f=null;function d(_){let b=_.isScene===!0?_.background:null;if(b&&b.isTexture){let v=_.backgroundBlurriness>0;b=e.get(b,v)}return b}function m(_){let b=!1,v=d(_);v===null?p(a,o):v&&v.isColor&&(p(v,1),b=!0);let A=n.xr.getEnvironmentBlendMode();A==="additive"?t.buffers.color.setClear(0,0,0,1,r):A==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(n.autoClear||b)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function y(_,b){let v=d(b);v&&v.isCubeTexture?(c===void 0&&(c=new Le(new vt(1,1,1),new Wi({name:"BackgroundCubeMaterial",uniforms:fa(As.backgroundCube.uniforms),vertexShader:As.backgroundCube.vertexShader,fragmentShader:As.backgroundCube.fragmentShader,side:Vn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(A,w,x){this.matrixWorld.copyPosition(x.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=v,c.material.uniforms.backgroundBlurriness.value=b.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Hv.makeRotationFromEuler(b.backgroundRotation)).transpose(),v.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(rg),c.material.toneMapped=mt.getTransfer(v.colorSpace)!==Ht,(h!==v||u!==v.version||f!==n.toneMapping)&&(c.material.needsUpdate=!0,h=v,u=v.version,f=n.toneMapping),c.layers.enableAll(),_.unshift(c,c.geometry,c.material,0,0,null)):v&&v.isTexture&&(l===void 0&&(l=new Le(new Ms(2,2),new Wi({name:"BackgroundMaterial",uniforms:fa(As.background.uniforms),vertexShader:As.background.vertexShader,fragmentShader:As.background.fragmentShader,side:bs,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=v,l.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,l.material.toneMapped=mt.getTransfer(v.colorSpace)!==Ht,v.matrixAutoUpdate===!0&&v.updateMatrix(),l.material.uniforms.uvTransform.value.copy(v.matrix),(h!==v||u!==v.version||f!==n.toneMapping)&&(l.material.needsUpdate=!0,h=v,u=v.version,f=n.toneMapping),l.layers.enableAll(),_.unshift(l,l.geometry,l.material,0,0,null))}function p(_,b){_.getRGB(Wh,qf(n)),t.buffers.color.setClear(Wh.r,Wh.g,Wh.b,b,r)}function g(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(_,b=1){a.set(_),o=b,p(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(_){o=_,p(a,o)},render:m,addToRenderList:y,dispose:g}}function Vv(n,e){let t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=f(null),r=s,a=!1;function o(U,B,X,N,$){let J=!1,Y=u(U,N,X,B);r!==Y&&(r=Y,c(r.object)),J=d(U,N,X,$),J&&m(U,N,X,$),$!==null&&e.update($,n.ELEMENT_ARRAY_BUFFER),(J||a)&&(a=!1,v(U,B,X,N),$!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get($).buffer))}function l(){return n.createVertexArray()}function c(U){return n.bindVertexArray(U)}function h(U){return n.deleteVertexArray(U)}function u(U,B,X,N){let $=N.wireframe===!0,J=i[B.id];J===void 0&&(J={},i[B.id]=J);let Y=U.isInstancedMesh===!0?U.id:0,me=J[Y];me===void 0&&(me={},J[Y]=me);let Z=me[X.id];Z===void 0&&(Z={},me[X.id]=Z);let le=Z[$];return le===void 0&&(le=f(l()),Z[$]=le),le}function f(U){let B=[],X=[],N=[];for(let $=0;$<t;$++)B[$]=0,X[$]=0,N[$]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:B,enabledAttributes:X,attributeDivisors:N,object:U,attributes:{},index:null}}function d(U,B,X,N){let $=r.attributes,J=B.attributes,Y=0,me=X.getAttributes();for(let Z in me)if(me[Z].location>=0){let fe=$[Z],Be=J[Z];if(Be===void 0&&(Z==="instanceMatrix"&&U.instanceMatrix&&(Be=U.instanceMatrix),Z==="instanceColor"&&U.instanceColor&&(Be=U.instanceColor)),fe===void 0||fe.attribute!==Be||Be&&fe.data!==Be.data)return!0;Y++}return r.attributesNum!==Y||r.index!==N}function m(U,B,X,N){let $={},J=B.attributes,Y=0,me=X.getAttributes();for(let Z in me)if(me[Z].location>=0){let fe=J[Z];fe===void 0&&(Z==="instanceMatrix"&&U.instanceMatrix&&(fe=U.instanceMatrix),Z==="instanceColor"&&U.instanceColor&&(fe=U.instanceColor));let Be={};Be.attribute=fe,fe&&fe.data&&(Be.data=fe.data),$[Z]=Be,Y++}r.attributes=$,r.attributesNum=Y,r.index=N}function y(){let U=r.newAttributes;for(let B=0,X=U.length;B<X;B++)U[B]=0}function p(U){g(U,0)}function g(U,B){let X=r.newAttributes,N=r.enabledAttributes,$=r.attributeDivisors;X[U]=1,N[U]===0&&(n.enableVertexAttribArray(U),N[U]=1),$[U]!==B&&(n.vertexAttribDivisor(U,B),$[U]=B)}function _(){let U=r.newAttributes,B=r.enabledAttributes;for(let X=0,N=B.length;X<N;X++)B[X]!==U[X]&&(n.disableVertexAttribArray(X),B[X]=0)}function b(U,B,X,N,$,J,Y){Y===!0?n.vertexAttribIPointer(U,B,X,$,J):n.vertexAttribPointer(U,B,X,N,$,J)}function v(U,B,X,N){y();let $=N.attributes,J=X.getAttributes(),Y=B.defaultAttributeValues;for(let me in J){let Z=J[me];if(Z.location>=0){let le=$[me];if(le===void 0&&(me==="instanceMatrix"&&U.instanceMatrix&&(le=U.instanceMatrix),me==="instanceColor"&&U.instanceColor&&(le=U.instanceColor)),le!==void 0){let fe=le.normalized,Be=le.itemSize,it=e.get(le);if(it===void 0)continue;let ne=it.buffer,Ce=it.type,Ue=it.bytesPerElement,Ye=Ce===n.INT||Ce===n.UNSIGNED_INT||le.gpuType===sh;if(le.isInterleavedBufferAttribute){let Ie=le.data,ot=Ie.isInterleavedBuffer===!0?Ie.stride:Ie.itemSize,Mn=le.offset;if(Ie.isInstancedInterleavedBuffer||Ie.isInstancedBufferAttribute){for(let Ke=0;Ke<Z.locationSize;Ke++)g(Z.location+Ke,Ie.meshPerAttribute);U.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=Ie.meshPerAttribute*Ie.count)}else for(let Ke=0;Ke<Z.locationSize;Ke++)p(Z.location+Ke);n.bindBuffer(n.ARRAY_BUFFER,ne);for(let Ke=0;Ke<Z.locationSize;Ke++)b(Z.location+Ke,Be/Z.locationSize,Ce,fe,ot*Ue,(Mn+Be/Z.locationSize*Ke)*Ue,Ye)}else{if(le.isInstancedBufferAttribute){for(let Ie=0;Ie<Z.locationSize;Ie++)g(Z.location+Ie,le.meshPerAttribute);U.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=le.meshPerAttribute*le.count)}else for(let Ie=0;Ie<Z.locationSize;Ie++)p(Z.location+Ie);n.bindBuffer(n.ARRAY_BUFFER,ne);for(let Ie=0;Ie<Z.locationSize;Ie++)b(Z.location+Ie,Be/Z.locationSize,Ce,fe,Be*Ue,Be/Z.locationSize*Ie*Ue,Ye)}}else if(Y!==void 0){let fe=Y[me];if(fe!==void 0)switch(fe.length){case 2:n.vertexAttrib2fv(Z.location,fe);break;case 3:n.vertexAttrib3fv(Z.location,fe);break;case 4:n.vertexAttrib4fv(Z.location,fe);break;default:n.vertexAttrib1fv(Z.location,fe)}}}}_()}function A(){I();for(let U in i){let B=i[U];for(let X in B){let N=B[X];for(let $ in N){let J=N[$];for(let Y in J)h(J[Y].object),delete J[Y];delete N[$]}}delete i[U]}}function w(U){if(i[U.id]===void 0)return;let B=i[U.id];for(let X in B){let N=B[X];for(let $ in N){let J=N[$];for(let Y in J)h(J[Y].object),delete J[Y];delete N[$]}}delete i[U.id]}function x(U){for(let B in i){let X=i[B];for(let N in X){let $=X[N];if($[U.id]===void 0)continue;let J=$[U.id];for(let Y in J)h(J[Y].object),delete J[Y];delete $[U.id]}}}function T(U){for(let B in i){let X=i[B],N=U.isInstancedMesh===!0?U.id:0,$=X[N];if($!==void 0){for(let J in $){let Y=$[J];for(let me in Y)h(Y[me].object),delete Y[me];delete $[J]}delete X[N],Object.keys(X).length===0&&delete i[B]}}}function I(){C(),a=!0,r!==s&&(r=s,c(r.object))}function C(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:I,resetDefaultState:C,dispose:A,releaseStatesOfGeometry:w,releaseStatesOfObject:T,releaseStatesOfProgram:x,initAttributes:y,enableAttribute:p,disableUnusedAttributes:_}}function Wv(n,e,t){let i;function s(l){i=l}function r(l,c){n.drawArrays(i,l,c),t.update(c,i,1)}function a(l,c,h){h!==0&&(n.drawArraysInstanced(i,l,c,h),t.update(c,i,h))}function o(l,c,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,h);let f=0;for(let d=0;d<h;d++)f+=c[d];t.update(f,i,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function Xv(n,e,t,i){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let x=e.get("EXT_texture_filter_anisotropic");s=n.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(x){return!(x!==qi&&i.convert(x)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(x){let T=x===ls&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(x!==Ei&&x!==Di&&!T&&i.convert(x)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE))}function l(x){if(x==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";x="mediump"}return x==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",h=l(c);h!==c&&(He("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),f=t.logarithmicDepthBuffer===!0&&u===!1;t.reversedDepthBuffer===!0&&u===!1&&He("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&u===!0&&He("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let d=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),m=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),y=n.getParameter(n.MAX_TEXTURE_SIZE),p=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),g=n.getParameter(n.MAX_VERTEX_ATTRIBS),_=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),b=n.getParameter(n.MAX_VARYING_VECTORS),v=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),A=n.getParameter(n.MAX_SAMPLES),w=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:f,reversedDepthBuffer:u,maxTextures:d,maxVertexTextures:m,maxTextureSize:y,maxCubemapSize:p,maxAttributes:g,maxVertexUniforms:_,maxVaryings:b,maxFragmentUniforms:v,maxSamples:A,samples:w}}function qv(n){let e=this,t=null,i=0,s=!1,r=!1,a=new is,o=new et,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){let d=u.length!==0||f||i!==0||s;return s=f,i=u.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){t=h(u,f,0)},this.setState=function(u,f,d){let m=u.clippingPlanes,y=u.clipIntersection,p=u.clipShadows,g=n.get(u);if(!s||m===null||m.length===0||r&&!p)r?h(null):c();else{let _=r?0:i,b=_*4,v=g.clippingState||null;l.value=v,v=h(m,f,b,d);for(let A=0;A!==b;++A)v[A]=t[A];g.clippingState=v,this.numIntersection=y?this.numPlanes:0,this.numPlanes+=_}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function h(u,f,d,m){let y=u!==null?u.length:0,p=null;if(y!==0){if(p=l.value,m!==!0||p===null){let g=d+y*4,_=f.matrixWorldInverse;o.getNormalMatrix(_),(p===null||p.length<g)&&(p=new Float32Array(g));for(let b=0,v=d;b!==y;++b,v+=4)a.copy(u[b]).applyMatrix4(_,o),a.normal.toArray(p,v),p[v+3]=a.constant}l.value=p,l.needsUpdate=!0}return e.numPlanes=y,e.numIntersection=0,p}}var Cl=class extends Pi{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];this.texture=new il(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new vt(5,5,5),r=new Wi({name:"CubemapFromEquirect",uniforms:fa(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Vn,blending:oa});r.uniforms.tEquirect.value=t;let a=new Le(s,r),o=t.minFilter;return t.minFilter===Xi&&(t.minFilter=In),new no(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,i=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,i,s);e.setRenderTarget(r)}},F0=256,Yv=3,$v=20,ag=256,og=16,Kv=3,Zv=new z,Jv=new Oe,qh=class n{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new no(1,10,null),this._boxMesh=new Le(new vt(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,i=.1,s=100,r={}){let{size:a=256,position:o=Zv}=r,l=this._renderer;this._setSize(a);let c=this._allocateTarget(),h=this._getSourceTarget(!0);t>0&&(h.texture.mipmapsAutoUpdate=!1);let u=l.autoClear,f=l.autoClearColor,d=l.autoClearDepth,m=l.autoClearStencil,y=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,y===null&&(e.background=l.getClearColor(Jv));let p=new no(i,s,h);return p.position.copy(o),p.update(l,e),l.autoClear=u,l.autoClearColor=f,l.autoClearDepth=d,l.autoClearStencil=m,e.background=y,t>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=k0(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=B0(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(F0,Vf(e))}_fromTexture(e,t){e.mapping===ca||e.mapping===ro?this._setSize(e.image.length===0?F0:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let i=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(i),i}_allocateTarget(){let e=this._cubeSize,t=O0(e,!1,!1),i=Math.log2(e)-Yv;for(let s=0;s<=i;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==t||e&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=O0(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,i){let s=this._boxMesh,r=this._cubeCamera;s.material=i,r.renderTarget=e,r.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===ca||e.mapping===ro?(this._cubemapMaterial===null&&(this._cubemapMaterial=k0()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=B0()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=jv(),this._integrationMaterial=Qv());let t=this._cubeSize,i=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/og);for(let a=0;a<=i;a++){let o=n.lodToRoughness(a,i);if(a>i-Kv)r.roughness.value=o,this._renderCube(e,a,this._integrationMaterial);else{let l=o>0?Math.log2(t)+.5*Math.log2(6/(ag*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=l,this._renderCube(e,a,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=eS());let i=this._blurMaterial,s=i.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._renderCube(e,0,i),s.envMap.value=e.texture,this._renderCube(r,0,i)}};function O0(n,e,t){return new Cl(n,{minFilter:Xi,generateMipmaps:e,type:ls,colorSpace:di,depthBuffer:t})}function Il(n,e,t){return new Wi({name:n,uniforms:e,vertexShader:pt.cube_vert,fragmentShader:t,side:Vn,blending:oa,depthTest:!1,depthWrite:!1})}function jv(){return Il("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${ag}u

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
	`)}function Qv(){return Il("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:og}},`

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
	`)}function eS(){return Il("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${$v}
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
	`)}function B0(){return Il("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function k0(){return Il("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function tS(n){let e=new WeakMap,t=new WeakMap,i=null;function s(f,d=!1){return f==null?null:d?a(f):r(f)}function r(f){if(f&&f.isTexture){let d=f.mapping;if(d===th||d===nh)if(e.has(f)){let m=e.get(f).texture;return o(m,f.mapping)}else{let m=f.image;if(m&&m.height>0){let y=new Cl(m.height);return y.fromEquirectangularTexture(n,f),e.set(f,y),f.addEventListener("dispose",c),o(y.texture,f.mapping)}else return null}}return f}function a(f){if(f&&f.isTexture&&f.isPMREMTexture!==!0){let d=f.mapping,m=d===th||d===nh,y=d===ca||d===ro;if(m||y){let p=t.get(f),g=p!==void 0?p.texture.pmremVersion:0;if(f.isRenderTargetTexture&&f.pmremVersion!==g)return i===null&&(i=new qh(n)),p=m?i.fromEquirectangular(f,p):i.fromCubemap(f,p),p.texture.pmremVersion=f.pmremVersion,t.set(f,p),p.texture;if(p!==void 0)return p.texture;{let _=f.image;return m&&_&&_.height>0||y&&_&&l(_)?(i===null&&(i=new qh(n)),p=m?i.fromEquirectangular(f):i.fromCubemap(f),p.texture.pmremVersion=f.pmremVersion,t.set(f,p),f.addEventListener("dispose",h),p.texture):null}}}return f}function o(f,d){return d===th?f.mapping=ca:d===nh&&(f.mapping=ro),f}function l(f){let d=0,m=6;for(let y=0;y<m;y++)f[y]!==void 0&&d++;return d===m}function c(f){let d=f.target;d.removeEventListener("dispose",c);let m=e.get(d);m!==void 0&&(e.delete(d),m.dispose())}function h(f){let d=f.target;d.removeEventListener("dispose",h);let m=t.get(d);m!==void 0&&(t.delete(d),m.dispose())}function u(){e=new WeakMap,t=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:s,dispose:u}}function nS(n){let e={};function t(i){if(e[i]!==void 0)return e[i];let s=n.getExtension(i);return e[i]=s,s}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){let s=t(i);return s===null&&Yr("WebGLRenderer: "+i+" extension not supported."),s}}}function iS(n,e,t,i){let s={},r=new WeakMap,a=new FinalizationRegistry(m=>delete s[m]);function o(m){l(m.target)}function l(m){m.index!==null&&e.remove(m.index);for(let p in m.attributes)e.remove(m.attributes[p]);m.removeEventListener("dispose",o),delete s[m.id],a.unregister(m);let y=r.get(m);y&&(e.remove(y),r.delete(m)),i.releaseStatesOfGeometry(m),m.isInstancedBufferGeometry===!0&&delete m._maxInstanceCount,t.memory.geometries--}function c(m,y){return s[y.id]!==void 0||(y.addEventListener("dispose",o),s[y.id]=new WeakRef(y),a.register(y,y.id,y),t.memory.geometries++),y}function h(m){let y=m.attributes;for(let p in y)e.update(y[p],n.ARRAY_BUFFER)}function u(m){let y=m.index,p=m.attributes.position,g=0;if(p===void 0)return;let _=y!==null?y.array.length:p.array.length/3-1,b=p.count>=65535?Qo:Jr,v=new b(Math.ceil(_/3)*6,1),A=v.array;if(y!==null){let x=y.array;g=y.version;for(let T=0,I=0;T<_;T+=3){let C=x[T+0],U=x[T+1],B=x[T+2];A[I++]=C,A[I++]=U,A[I++]=U,A[I++]=B,A[I++]=B,A[I++]=C}}else{g=p.version;for(let x=0,T=0;x<_;x+=3){let I=x+0,C=x+1,U=x+2;A[T++]=I,A[T++]=C,A[T++]=C,A[T++]=U,A[T++]=U,A[T++]=I}}v.version=g;let w=r.get(m);w&&e.remove(w),r.set(m,v)}function f(m){let y=r.get(m);if(y){let p=m.index;p!==null&&y.version<p.version&&u(m)}else u(m);return r.get(m)}function d(){for(let m in s){let y=s[m].deref();y!==void 0&&l(y)}}return{get:c,update:h,getWireframeAttribute:f,dispose:d}}function sS(n,e,t){let i;function s(u){i=u}let r,a;function o(u){r=u.type,a=u.bytesPerElement}function l(u,f){n.drawElements(i,f,r,u*a),t.update(f,i,1)}function c(u,f,d){d!==0&&(n.drawElementsInstanced(i,f,r,u*a,d),t.update(f,i,d))}function h(u,f,d){if(d===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,f,0,r,u,0,d);let y=0;for(let p=0;p<d;p++)y+=f[p];t.update(y,i,1)}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function rS(n){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(t.calls++,a){case n.TRIANGLES:t.triangles+=o*(r/3);break;case n.LINES:t.lines+=o*(r/2);break;case n.LINE_STRIP:t.lines+=o*(r-1);break;case n.LINE_LOOP:t.lines+=o*r;break;case n.POINTS:t.points+=o*r;break;default:je("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:i}}function aS(n,e,t){let i=new WeakMap,s=new Xt;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0,f=i.get(o);if(f===void 0||f.count!==u){let I=function(){x.dispose(),i.delete(o),o.removeEventListener("dispose",I)};f!==void 0&&f.texture.dispose();let d=o.morphAttributes.position!==void 0,m=o.morphAttributes.normal!==void 0,y=o.morphAttributes.color!==void 0,p=o.morphAttributes.position||[],g=o.morphAttributes.normal||[],_=o.morphAttributes.color||[],b=0;d===!0&&(b=1),m===!0&&(b=2),y===!0&&(b=3);let v=o.attributes.position.count*b,A=1;v>e.maxTextureSize&&(A=Math.ceil(v/e.maxTextureSize),v=e.maxTextureSize);let w=new Float32Array(v*A*4*u),x=new Ko(w,v,A,u);x.type=Di,x.needsUpdate=!0;let T=b*4;for(let C=0;C<u;C++){let U=p[C],B=g[C],X=_[C],N=v*A*4*C;for(let $=0;$<U.count;$++){let J=$*T;d===!0&&(s.fromBufferAttribute(U,$),w[N+J+0]=s.x,w[N+J+1]=s.y,w[N+J+2]=s.z,w[N+J+3]=0),m===!0&&(s.fromBufferAttribute(B,$),w[N+J+4]=s.x,w[N+J+5]=s.y,w[N+J+6]=s.z,w[N+J+7]=0),y===!0&&(s.fromBufferAttribute(X,$),w[N+J+8]=s.x,w[N+J+9]=s.y,w[N+J+10]=s.z,w[N+J+11]=X.itemSize===4?s.w:1)}}f={count:u,texture:x,size:new rt(v,A)},i.set(o,f),o.addEventListener("dispose",I)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",a.morphTexture,t);else{let d=0;for(let y=0;y<c.length;y++)d+=c[y];let m=o.morphTargetsRelative?1:1-d;l.getUniforms().setValue(n,"morphTargetBaseInfluence",m),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",f.texture,t),l.getUniforms().setValue(n,"morphTargetsTextureSize",f.size)}return{update:r}}function oS(n,e,t,i,s){let r=new WeakMap;function a(c){let h=s.render.frame,u=c.geometry,f=e.get(c,u);if(r.get(f)!==h&&(e.update(f),r.set(f,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(t.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,n.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let d=c.skeleton;r.get(d)!==h&&(d.update(),r.set(d,h))}return f}function o(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),i.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:a,dispose:o}}var lS={[bf]:"LINEAR_TONE_MAPPING",[Ef]:"REINHARD_TONE_MAPPING",[Tf]:"CINEON_TONE_MAPPING",[_l]:"ACES_FILMIC_TONE_MAPPING",[Af]:"AGX_TONE_MAPPING",[Rf]:"NEUTRAL_TONE_MAPPING",[wf]:"CUSTOM_TONE_MAPPING"};function cS(n,e,t,i,s,r){let a=new Pi(e,t,{type:n,depthBuffer:s,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=null,h=new hn;h.setAttribute("position",new gt([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new gt([0,2,0,0,2,0],2));let u=new Vc({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),f=new Le(h,u),d=new sa(-1,1,1,-1,0,1),m=null,y=null,p=!1,g,_=null,b=[],v=!1;this.setSize=function(A,w){a.setSize(A,w),o!==null&&o.setSize(A,w),l!==null&&l.setSize(A,w);for(let x=0;x<b.length;x++){let T=b[x];T.setSize&&T.setSize(A,w)}},this.setEffects=function(A){b=A,v=b.length>0&&b[0].isRenderPass===!0;let w=a.width,x=a.height;b.length>0&&o===null&&(o=new Pi(w,x,{type:ls,depthBuffer:!1,stencilBuffer:!1}),l=new Pi(w,x,{type:ls,depthBuffer:!1,stencilBuffer:!1}));let T=s===!0&&b.some(I=>I.needsDepthTexture===!0);T!==(a.depthTexture!==null)&&(T===!0&&c===null&&(c=new qs(w,x),r===!0&&(c.format=js,c.type=ua)),a.dispose(),a.depthTexture=T?c:null,a.resolveDepthBuffer=T,a.storeMultisampledDepthBuffer=T);for(let I=0;I<b.length;I++){let C=b[I];C.setSize&&C.setSize(w,x),T&&C.needsDepthTexture===!0&&C.setDepthTexture&&C.setDepthTexture(c)}},this.begin=function(A,w){if(p||A.toneMapping===Es&&b.length===0)return!1;if(_=w,w!==null){let x=w.width,T=w.height;(a.width!==x||a.height!==T)&&this.setSize(x,T)}return v===!1&&A.setRenderTarget(a),g=A.toneMapping,A.toneMapping=Es,!0},this.hasRenderPass=function(){return v},this.end=function(A,w){A.toneMapping=g,p=!0;let x=a,T=o;for(let I=0;I<b.length;I++){let C=b[I];C.enabled!==!1&&(C.render(A,T,x,w),C.needsSwap!==!1&&(x=T,T=T===o?l:o))}if(m!==A.outputColorSpace||y!==A.toneMapping){m=A.outputColorSpace,y=A.toneMapping,u.defines={},mt.getTransfer(m)===Ht&&(u.defines.SRGB_TRANSFER="");let I=lS[y];I&&(u.defines[I]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=x.texture,A.setRenderTarget(_),A.render(f,d),_=null,p=!1},this.isCompositing=function(){return p},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),h.dispose(),u.dispose()}}var lg=new Pn,cg=new qs(1,1),hg=new sl(1),ug=new Ko,fg=new Bc,dg=new il,H0=[],G0=[],V0=new Float32Array(16),W0=new Float32Array(9),X0=new Float32Array(4);function ho(n,e,t){let i=n[0];if(i<=0||i>0)return n;let s=e*t,r=H0[s];if(r===void 0&&(r=new Float32Array(s),H0[s]=r),e!==0){i.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,n[a].toArray(r,o)}return r}function Nn(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function Dn(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function $h(n,e){let t=G0[e];t===void 0&&(t=new Int32Array(e),G0[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function hS(n,e){let t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function uS(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Nn(t,e))return;n.uniform2fv(this.addr,e),Dn(t,e)}}function fS(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Nn(t,e))return;n.uniform3fv(this.addr,e),Dn(t,e)}}function dS(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Nn(t,e))return;n.uniform4fv(this.addr,e),Dn(t,e)}}function pS(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Nn(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),Dn(t,e)}else{if(Nn(t,i))return;X0.set(i),n.uniformMatrix2fv(this.addr,!1,X0),Dn(t,i)}}function mS(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Nn(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),Dn(t,e)}else{if(Nn(t,i))return;W0.set(i),n.uniformMatrix3fv(this.addr,!1,W0),Dn(t,i)}}function gS(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Nn(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),Dn(t,e)}else{if(Nn(t,i))return;V0.set(i),n.uniformMatrix4fv(this.addr,!1,V0),Dn(t,i)}}function xS(n,e){let t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function yS(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Nn(t,e))return;n.uniform2iv(this.addr,e),Dn(t,e)}}function _S(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Nn(t,e))return;n.uniform3iv(this.addr,e),Dn(t,e)}}function MS(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Nn(t,e))return;n.uniform4iv(this.addr,e),Dn(t,e)}}function vS(n,e){let t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function SS(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Nn(t,e))return;n.uniform2uiv(this.addr,e),Dn(t,e)}}function bS(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Nn(t,e))return;n.uniform3uiv(this.addr,e),Dn(t,e)}}function ES(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Nn(t,e))return;n.uniform4uiv(this.addr,e),Dn(t,e)}}function Kh(n){return n.version===0&&(n.compareFunction=Bf,n.needsUpdate=!0),n}function TS(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?r=Kh(cg):r=lg,t.setTexture2D(e||r,s)}function wS(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture3D(e||fg,s)}function AS(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_CUBE_SHADOW?r=Kh(hg):r=dg,t.setTextureCube(e||r,s)}function RS(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture2DArray(e||ug,s)}function CS(n){switch(n){case 5126:return hS;case 35664:return uS;case 35665:return fS;case 35666:return dS;case 35674:return pS;case 35675:return mS;case 35676:return gS;case 5124:case 35670:return xS;case 35667:case 35671:return yS;case 35668:case 35672:return _S;case 35669:case 35673:return MS;case 5125:return vS;case 36294:return SS;case 36295:return bS;case 36296:return ES;case 35678:case 36198:case 36298:case 36306:case 35682:return TS;case 35679:case 36299:case 36307:return wS;case 35680:case 36300:case 36308:case 36293:return AS;case 36289:case 36303:case 36311:case 36292:return RS}}function IS(n,e){n.uniform1fv(this.addr,e)}function PS(n,e){let t=ho(e,this.size,2);n.uniform2fv(this.addr,t)}function LS(n,e){let t=ho(e,this.size,3);n.uniform3fv(this.addr,t)}function NS(n,e){let t=ho(e,this.size,4);n.uniform4fv(this.addr,t)}function DS(n,e){let t=ho(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function US(n,e){let t=ho(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function zS(n,e){let t=ho(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function FS(n,e){n.uniform1iv(this.addr,e)}function OS(n,e){n.uniform2iv(this.addr,e)}function BS(n,e){n.uniform3iv(this.addr,e)}function kS(n,e){n.uniform4iv(this.addr,e)}function HS(n,e){n.uniform1uiv(this.addr,e)}function GS(n,e){n.uniform2uiv(this.addr,e)}function VS(n,e){n.uniform3uiv(this.addr,e)}function WS(n,e){n.uniform4uiv(this.addr,e)}function XS(n,e,t){let i=this.cache,s=e.length,r=$h(t,s);Nn(i,r)||(n.uniform1iv(this.addr,r),Dn(i,r));let a;this.type===n.SAMPLER_2D_SHADOW?a=Kh(cg):a=lg;for(let o=0;o!==s;++o)t.setTexture2D(e[o]||a,r[o])}function qS(n,e,t){let i=this.cache,s=e.length,r=$h(t,s);Nn(i,r)||(n.uniform1iv(this.addr,r),Dn(i,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||fg,r[a])}function YS(n,e,t){let i=this.cache,s=e.length,r=$h(t,s);Nn(i,r)||(n.uniform1iv(this.addr,r),Dn(i,r));let a;this.type===n.SAMPLER_CUBE_SHADOW?a=Kh(hg):a=dg;for(let o=0;o!==s;++o)t.setTextureCube(e[o]||a,r[o])}function $S(n,e,t){let i=this.cache,s=e.length,r=$h(t,s);Nn(i,r)||(n.uniform1iv(this.addr,r),Dn(i,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||ug,r[a])}function KS(n){switch(n){case 5126:return IS;case 35664:return PS;case 35665:return LS;case 35666:return NS;case 35674:return DS;case 35675:return US;case 35676:return zS;case 5124:case 35670:return FS;case 35667:case 35671:return OS;case 35668:case 35672:return BS;case 35669:case 35673:return kS;case 5125:return HS;case 36294:return GS;case 36295:return VS;case 36296:return WS;case 35678:case 36198:case 36298:case 36306:case 35682:return XS;case 35679:case 36299:case 36307:return qS;case 35680:case 36300:case 36308:case 36293:return YS;case 36289:case 36303:case 36311:case 36292:return $S}}var id=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=CS(t.type)}},sd=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=KS(t.type)}},rd=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],i)}}},td=/(\w+)(\])?(\[|\.)?/g;function q0(n,e){n.seq.push(e),n.map[e.id]=e}function ZS(n,e,t){let i=n.name,s=i.length;for(td.lastIndex=0;;){let r=td.exec(i),a=td.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){q0(t,c===void 0?new id(o,n,e):new sd(o,n,e));break}else{let u=t.map[o];u===void 0&&(u=new rd(o),q0(t,u)),t=u}}}var co=class{constructor(e,t){this.seq=[],this.map={};let i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<i;++a){let o=e.getActiveUniform(t,a),l=e.getUniformLocation(t,o.name);ZS(o,l,this)}let s=[],r=[];for(let a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,i,s){let r=this.map[t];r!==void 0&&r.setValue(e,i,s)}setOptional(e,t,i){let s=t[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,t,i,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],l=i[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){let i=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&i.push(a)}return i}};function Y0(n,e,t){let i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}var JS=37297,jS=0;function QS(n,e){let t=n.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;i.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return i.join(`
`)}var $0=new et;function e1(n){mt._getMatrix($0,mt.workingColorSpace,n);let e=`mat3( ${$0.elements.map(t=>t.toFixed(4))} )`;switch(mt.getTransfer(n)){case Yo:return[e,"LinearTransferOETF"];case Ht:return[e,"sRGBTransferOETF"];default:return He("WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function K0(n,e,t){let i=n.getShaderParameter(e,n.COMPILE_STATUS),r=(n.getShaderInfoLog(e)||"").trim();if(i&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+QS(n.getShaderSource(e),o)}else return r}function t1(n,e){let t=e1(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var n1={[bf]:"Linear",[Ef]:"Reinhard",[Tf]:"Cineon",[_l]:"ACESFilmic",[Af]:"AgX",[Rf]:"Neutral",[wf]:"Custom"};function i1(n,e){let t=n1[e];return t===void 0?(He("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Xh=new z;function s1(){mt.getLuminanceCoefficients(Xh);let n=Xh.x.toFixed(4),e=Xh.y.toFixed(4),t=Xh.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function r1(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Rl).join(`
`)}function a1(n){let e=[];for(let t in n){let i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function o1(n,e){let t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(e,s),a=r.name,o=1;r.type===n.FLOAT_MAT2&&(o=2),r.type===n.FLOAT_MAT3&&(o=3),r.type===n.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:n.getAttribLocation(e,a),locationSize:o}}return t}function Rl(n){return n!==""}function Z0(n,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function J0(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var l1=/^[ \t]*#include +<([\w\d./]+)>/gm;function ad(n){return n.replace(l1,c1)}function c1(n,e){let t=pt[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return ad(t)}var h1=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function j0(n){return n.replace(h1,u1)}function u1(n,e,t,i){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Q0(n){let e=`precision ${n.precision} float;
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
#define LOW_PRECISION`),e}var f1={[aa]:"SHADOWMAP_TYPE_PCF",[io]:"SHADOWMAP_TYPE_VSM"};function d1(n){return f1[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var p1={[ro]:"ENVMAP_MODE_REFRACTION"};function m1(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":p1[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}var g1={[Sf]:"ENVMAP_BLENDING_MULTIPLY",[x0]:"ENVMAP_BLENDING_MIX",[y0]:"ENVMAP_BLENDING_ADD"};function x1(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":g1[n.combine]||"ENVMAP_BLENDING_NONE"}function y1(n,e,t,i){let s=n.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,l=d1(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=m1(t),u=x1(t),f=r1(t),d=a1(r),m=s.createProgram(),y,p,g=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(y=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d].filter(Rl).join(`
`),y.length>0&&(y+=`
`),p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d].filter(Rl).join(`
`),p.length>0&&(p+=`
`)):(y=[Q0(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Rl).join(`
`),p=[Q0(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Es?"#define TONE_MAPPING":"",t.toneMapping!==Es?pt.tonemapping_pars_fragment:"",t.toneMapping!==Es?i1("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",pt.colorspace_pars_fragment,t1("linearToOutputTexel",t.outputColorSpace),s1(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Rl).join(`
`)),a=ad(a),a=Z0(a,t),a=J0(a,t),o=ad(o),o=Z0(o,t),o=J0(o,t),a=j0(a),o=j0(o),t.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,y=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+y,p=["#define varying in",t.glslVersion===Hf?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Hf?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let _=g+y+a,b=g+p+o,v=Y0(s,s.VERTEX_SHADER,_),A=Y0(s,s.FRAGMENT_SHADER,b);s.attachShader(m,v),s.attachShader(m,A),t.index0AttributeName!==void 0?s.bindAttribLocation(m,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(m,0,"position"),s.linkProgram(m);function w(C){if(n.debug.checkShaderErrors){let U=s.getProgramInfoLog(m)||"",B=s.getShaderInfoLog(v)||"",X=s.getShaderInfoLog(A)||"",N=U.trim(),$=B.trim(),J=X.trim(),Y=!0,me=!0;if(s.getProgramParameter(m,s.LINK_STATUS)===!1)if(Y=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,m,v,A);else{let Z=K0(s,v,"vertex"),le=K0(s,A,"fragment");je("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(m,s.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+N+`
`+Z+`
`+le)}else N!==""?He("WebGLProgram: Program Info Log:",N):($===""||J==="")&&(me=!1);me&&(C.diagnostics={runnable:Y,programLog:N,vertexShader:{log:$,prefix:y},fragmentShader:{log:J,prefix:p}})}s.deleteShader(v),s.deleteShader(A),x=new co(s,m),T=o1(s,m)}let x;this.getUniforms=function(){return x===void 0&&w(this),x};let T;this.getAttributes=function(){return T===void 0&&w(this),T};let I=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return I===!1&&(I=s.getProgramParameter(m,JS)),I},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(m),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=jS++,this.cacheKey=e,this.usedTimes=1,this.program=m,this.vertexShader=v,this.fragmentShader=A,this}var _1=0,od=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,i){let s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(i)===!1&&(s.add(i),i.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){let t=this.shaderCache,i=t.get(e);return i===void 0&&(i=new ld(e),t.set(e,i)),i}},ld=class{constructor(e){this.id=_1++,this.code=e,this.usedTimes=0}};function M1(n){return n===Sr||n===El||n===Tl}function v1(n,e,t,i,s,r){let a=new Zo,o=new od,l=new Set,c=[],h=new Map,u=i.logarithmicDepthBuffer,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(x){return l.add(x),x===0?"uv":`uv${x}`}function m(x,T,I,C,U,B){let X=C.fog,N=U.geometry,$=x.isMeshStandardMaterial||x.isMeshLambertMaterial||x.isMeshPhongMaterial?C.environment:null,J=x.isMeshStandardMaterial||x.isMeshLambertMaterial&&!x.envMap||x.isMeshPhongMaterial&&!x.envMap,Y=e.get(x.envMap||$,J),me=f[x.type],Z=i.precision;x.precision!==null&&(Z=i.getMaxPrecision(x.precision),Z!==x.precision&&He("WebGLProgram.getParameters:",x.precision,"not supported, using",Z,"instead."));let le=N.morphAttributes.position||N.morphAttributes.normal||N.morphAttributes.color,fe=le!==void 0?le.length:0,Be=0;N.morphAttributes.position!==void 0&&(Be=1),N.morphAttributes.normal!==void 0&&(Be=2),N.morphAttributes.color!==void 0&&(Be=3);let it,ne,Ce,Ue;if(me){let Ae=As[me];it=Ae.vertexShader,ne=Ae.fragmentShader}else{it=x.vertexShader,ne=x.fragmentShader;let Ae=o.getVertexShaderStage(x),Wt=o.getFragmentShaderStage(x);o.update(x,Ae,Wt),Ce=Ae.id,Ue=Wt.id}let Ye=n.getRenderTarget(),Ie=n.state.buffers.depth.getReversed(),ot=U.isInstancedMesh===!0,Mn=U.isBatchedMesh===!0,Ke=!!x.map,Vt=!!x.matcap,Kt=!!Y,Et=Kt&&Y.isPMREMTexture===!0,Jn=!!x.aoMap,An=!!x.lightMap,_i=!!x.bumpMap&&x.wireframe===!1,ln=!!x.normalMap,gs=!!x.displacementMap,Bn=!!x.emissiveMap,Fi=!!x.metalnessMap,Oi=!!x.roughnessMap,Bi=x.anisotropy>0,F=x.clearcoat>0,ki=x.diffuseRoughness>0,rn=x.dispersion>0,an=x.retroreflectivity>0,we=x.iridescence>0,Rn=x.sheen>0,$e=x.transmission>0,tt=Bi&&!!x.anisotropyMap,R=F&&!!x.clearcoatMap,S=F&&!!x.clearcoatNormalMap,H=F&&!!x.clearcoatRoughnessMap,pe=ki&&!!x.diffuseRoughnessMap,re=we&&!!x.iridescenceMap,_e=we&&!!x.iridescenceThicknessMap,Ee=Rn&&!!x.sheenColorMap,j=Rn&&!!x.sheenRoughnessMap,ee=!!x.specularMap,ve=!!x.specularColorMap,L=!!x.specularIntensityMap,ie=$e&&!!x.transmissionMap,K=$e&&!!x.thicknessMap,Se=!!x.gradientMap,ye=!!x.alphaMap,Me=x.alphaTest>0,Ge=!!x.alphaHash,dt=!!x.extensions,ge=Es;x.toneMapped&&(Ye===null||Ye.isXRRenderTarget===!0)&&(ge=n.toneMapping);let We=Et?Y.isCompressedCubeTexture?Y.image[0].mipmaps:Y.mipmaps:null,ct={shaderID:me,shaderType:x.type,shaderName:x.name,vertexShader:it,fragmentShader:ne,defines:x.defines,customVertexShaderID:Ce,customFragmentShaderID:Ue,isRawShaderMaterial:x.isRawShaderMaterial===!0,glslVersion:x.glslVersion,precision:Z,batching:Mn,batchingColor:Mn&&U._colorsTexture!==null,instancing:ot,instancingColor:ot&&U.instanceColor!==null,instancingMorph:ot&&U.morphTexture!==null,outputColorSpace:Ye===null?n.outputColorSpace:Ye.isXRRenderTarget===!0?Ye.texture.colorSpace:mt.workingColorSpace,alphaToCoverage:!!x.alphaToCoverage,map:Ke,matcap:Vt,envMap:Kt,envMapMode:Kt&&Y.mapping,envMapPMREM:Et,envMapMaxLod:Et?We.length-1:null,envMapSize:Et?We[0].width:null,aoMap:Jn,lightMap:An,bumpMap:_i,normalMap:ln,displacementMap:gs,emissiveMap:Bn,normalMapObjectSpace:ln&&x.normalMapType===S0,normalMapTangentSpace:ln&&x.normalMapType===Hh,packedNormalMap:ln&&x.normalMapType===Hh&&M1(x.normalMap.format),metalnessMap:Fi,roughnessMap:Oi,anisotropy:Bi,anisotropyMap:tt,clearcoat:F,clearcoatMap:R,clearcoatNormalMap:S,clearcoatRoughnessMap:H,diffuseRoughness:ki,diffuseRoughnessMap:pe,dispersion:rn,retroreflection:an,iridescence:we,iridescenceMap:re,iridescenceThicknessMap:_e,sheen:Rn,sheenColorMap:Ee,sheenRoughnessMap:j,specularMap:ee,specularColorMap:ve,specularIntensityMap:L,transmission:$e,transmissionMap:ie,thicknessMap:K,gradientMap:Se,opaque:x.transparent===!1&&x.blending===so&&x.alphaToCoverage===!1,alphaMap:ye,alphaTest:Me,alphaHash:Ge,combine:x.combine,mapUv:Ke&&d(x.map.channel),aoMapUv:Jn&&d(x.aoMap.channel),lightMapUv:An&&d(x.lightMap.channel),bumpMapUv:_i&&d(x.bumpMap.channel),normalMapUv:ln&&d(x.normalMap.channel),displacementMapUv:gs&&d(x.displacementMap.channel),emissiveMapUv:Bn&&d(x.emissiveMap.channel),metalnessMapUv:Fi&&d(x.metalnessMap.channel),roughnessMapUv:Oi&&d(x.roughnessMap.channel),anisotropyMapUv:tt&&d(x.anisotropyMap.channel),clearcoatMapUv:R&&d(x.clearcoatMap.channel),clearcoatNormalMapUv:S&&d(x.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:H&&d(x.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:pe&&d(x.diffuseRoughnessMap.channel),iridescenceMapUv:re&&d(x.iridescenceMap.channel),iridescenceThicknessMapUv:_e&&d(x.iridescenceThicknessMap.channel),sheenColorMapUv:Ee&&d(x.sheenColorMap.channel),sheenRoughnessMapUv:j&&d(x.sheenRoughnessMap.channel),specularMapUv:ee&&d(x.specularMap.channel),specularColorMapUv:ve&&d(x.specularColorMap.channel),specularIntensityMapUv:L&&d(x.specularIntensityMap.channel),transmissionMapUv:ie&&d(x.transmissionMap.channel),thicknessMapUv:K&&d(x.thicknessMap.channel),alphaMapUv:ye&&d(x.alphaMap.channel),vertexTangents:!!N.attributes.tangent&&(ln||Bi),vertexNormals:!!N.attributes.normal,vertexColors:x.vertexColors,vertexAlphas:x.vertexColors===!0&&!!N.attributes.color&&N.attributes.color.itemSize===4,pointsUvs:U.isPoints===!0&&!!N.attributes.uv&&(Ke||ye),fog:!!X,useFog:x.fog===!0,fogExp2:!!X&&X.isFogExp2,flatShading:x.wireframe===!1&&(x.flatShading===!0||N.attributes.normal===void 0&&ln===!1&&(x.isMeshLambertMaterial||x.isMeshPhongMaterial||x.isMeshStandardMaterial||x.isMeshPhysicalMaterial)),sizeAttenuation:x.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:Ie,skinning:U.isSkinnedMesh===!0,hasPositionAttribute:N.attributes.position!==void 0,morphTargets:N.morphAttributes.position!==void 0,morphNormals:N.morphAttributes.normal!==void 0,morphColors:N.morphAttributes.color!==void 0,morphTargetsCount:fe,morphTextureStride:Be,numSunLights:T.sun.length,numDirLights:T.directional.length,numPointLights:T.point.length,numSpotLights:T.spot.length,numSpotLightMaps:T.spotLightMap.length,numRectAreaLights:T.rectArea.length,numHemiLights:T.hemi.length,numSunLightShadows:T.sunShadowMap.length,numDirLightShadows:T.directionalShadowMap.length,numPointLightShadows:T.pointShadowMap.length,numSpotLightShadows:T.spotShadowMap.length,numSpotLightShadowsWithMaps:T.numSpotLightShadowsWithMaps,numLightProbes:T.numLightProbes,numLightProbeGrids:B.filter(Ae=>Ae.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:x.dithering,shadowMapEnabled:n.shadowMap.enabled&&I.length>0,shadowMapType:n.shadowMap.type,toneMapping:ge,decodeVideoTexture:Ke&&x.map.isVideoTexture===!0&&mt.getTransfer(x.map.colorSpace)===Ht,decodeVideoTextureEmissive:Bn&&x.emissiveMap.isVideoTexture===!0&&mt.getTransfer(x.emissiveMap.colorSpace)===Ht,premultipliedAlpha:x.premultipliedAlpha,doubleSided:x.side===Ln,flipSided:x.side===Vn,useDepthPacking:x.depthPacking>=0,depthPacking:x.depthPacking||0,index0AttributeName:x.index0AttributeName,extensionClipCullDistance:dt&&x.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(dt&&x.extensions.multiDraw===!0||Mn)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:x.customProgramCacheKey()};return ct.vertexUv1s=l.has(1),ct.vertexUv2s=l.has(2),ct.vertexUv3s=l.has(3),l.clear(),ct}function y(x){let T=[];if(x.shaderID?T.push(x.shaderID):(T.push(x.customVertexShaderID),T.push(x.customFragmentShaderID)),x.defines!==void 0)for(let I in x.defines)T.push(I),T.push(x.defines[I]);return x.isRawShaderMaterial===!1&&(p(T,x),g(T,x),T.push(n.outputColorSpace)),T.push(x.customProgramCacheKey),T.join()}function p(x,T){x.push(T.precision),x.push(T.outputColorSpace),x.push(T.envMapMode),x.push(T.envMapPMREM),x.push(T.envMapMaxLod),x.push(T.envMapSize),x.push(T.mapUv),x.push(T.alphaMapUv),x.push(T.lightMapUv),x.push(T.aoMapUv),x.push(T.bumpMapUv),x.push(T.normalMapUv),x.push(T.displacementMapUv),x.push(T.emissiveMapUv),x.push(T.metalnessMapUv),x.push(T.roughnessMapUv),x.push(T.anisotropyMapUv),x.push(T.clearcoatMapUv),x.push(T.clearcoatNormalMapUv),x.push(T.clearcoatRoughnessMapUv),x.push(T.diffuseRoughnessMapUv),x.push(T.iridescenceMapUv),x.push(T.iridescenceThicknessMapUv),x.push(T.sheenColorMapUv),x.push(T.sheenRoughnessMapUv),x.push(T.specularMapUv),x.push(T.specularColorMapUv),x.push(T.specularIntensityMapUv),x.push(T.transmissionMapUv),x.push(T.thicknessMapUv),x.push(T.combine),x.push(T.fogExp2),x.push(T.sizeAttenuation),x.push(T.morphTargetsCount),x.push(T.numSunLights),x.push(T.numDirLights),x.push(T.numPointLights),x.push(T.numSpotLights),x.push(T.numSpotLightMaps),x.push(T.numHemiLights),x.push(T.numRectAreaLights),x.push(T.numSunLightShadows),x.push(T.numDirLightShadows),x.push(T.numPointLightShadows),x.push(T.numSpotLightShadows),x.push(T.numSpotLightShadowsWithMaps),x.push(T.numLightProbes),x.push(T.numLightProbeGrids),x.push(T.shadowMapType),x.push(T.toneMapping),x.push(T.numClippingPlanes),x.push(T.numClipIntersection),x.push(T.depthPacking)}function g(x,T){a.disableAll(),T.instancing&&a.enable(0),T.instancingColor&&a.enable(1),T.instancingMorph&&a.enable(2),T.matcap&&a.enable(3),T.envMap&&a.enable(4),T.normalMapObjectSpace&&a.enable(5),T.normalMapTangentSpace&&a.enable(6),T.clearcoat&&a.enable(7),T.iridescence&&a.enable(8),T.alphaTest&&a.enable(9),T.vertexColors&&a.enable(10),T.vertexAlphas&&a.enable(11),T.vertexUv1s&&a.enable(12),T.vertexUv2s&&a.enable(13),T.vertexUv3s&&a.enable(14),T.vertexTangents&&a.enable(15),T.anisotropy&&a.enable(16),T.alphaHash&&a.enable(17),T.batching&&a.enable(18),T.dispersion&&a.enable(19),T.retroreflection&&a.enable(24),T.diffuseRoughness&&a.enable(25),T.batchingColor&&a.enable(20),T.gradientMap&&a.enable(21),T.packedNormalMap&&a.enable(22),T.vertexNormals&&a.enable(23),x.push(a.mask),a.disableAll(),T.fog&&a.enable(0),T.useFog&&a.enable(1),T.flatShading&&a.enable(2),T.logarithmicDepthBuffer&&a.enable(3),T.reversedDepthBuffer&&a.enable(4),T.skinning&&a.enable(5),T.morphTargets&&a.enable(6),T.morphNormals&&a.enable(7),T.morphColors&&a.enable(8),T.premultipliedAlpha&&a.enable(9),T.shadowMapEnabled&&a.enable(10),T.doubleSided&&a.enable(11),T.flipSided&&a.enable(12),T.useDepthPacking&&a.enable(13),T.dithering&&a.enable(14),T.transmission&&a.enable(15),T.sheen&&a.enable(16),T.opaque&&a.enable(17),T.pointsUvs&&a.enable(18),T.decodeVideoTexture&&a.enable(19),T.decodeVideoTextureEmissive&&a.enable(20),T.alphaToCoverage&&a.enable(21),T.numLightProbeGrids>0&&a.enable(22),T.hasPositionAttribute&&a.enable(23),x.push(a.mask)}function _(x){let T=f[x.type],I;if(T){let C=As[T];I=D0.clone(C.uniforms)}else I=x.uniforms;return I}function b(x,T){let I=h.get(T);return I!==void 0?++I.usedTimes:(I=new y1(n,T,x,s),c.push(I),h.set(T,I)),I}function v(x){if(--x.usedTimes===0){let T=c.indexOf(x);c[T]=c[c.length-1],c.pop(),h.delete(x.cacheKey),x.destroy()}}function A(x){o.remove(x)}function w(){o.dispose()}return{getParameters:m,getProgramCacheKey:y,getUniforms:_,acquireProgram:b,releaseProgram:v,releaseShaderCache:A,programs:c,dispose:w}}function S1(){let n=new WeakMap;function e(a){return n.has(a)}function t(a){let o=n.get(a);return o===void 0&&(o={},n.set(a,o)),o}function i(a){n.delete(a)}function s(a,o,l){n.get(a)[o]=l}function r(){n=new WeakMap}return{has:e,get:t,remove:i,update:s,dispose:r}}function b1(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.materialVariant!==e.materialVariant?n.materialVariant-e.materialVariant:n.z!==e.z?n.z-e.z:n.id-e.id}function eg(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function tg(){let n=[],e=0,t=[],i=[],s=[];function r(){e=0,t.length=0,i.length=0,s.length=0}function a(f){let d=0;return f.isInstancedMesh&&(d+=2),f.isSkinnedMesh&&(d+=1),d}function o(f,d,m,y,p,g){let _=n[e];return _===void 0?(_={id:f.id,object:f,geometry:d,material:m,materialVariant:a(f),groupOrder:y,renderOrder:f.renderOrder,z:p,group:g},n[e]=_):(_.id=f.id,_.object=f,_.geometry=d,_.material=m,_.materialVariant=a(f),_.groupOrder=y,_.renderOrder=f.renderOrder,_.z=p,_.group=g),e++,_}function l(f,d,m,y,p,g,_){_.reversedDepth===!0&&(p=-p);let b=o(f,d,m,y,p,g);m.transmission>0?i.push(b):m.transparent===!0?s.push(b):t.push(b)}function c(f,d,m,y,p,g){let _=o(f,d,m,y,p,g);m.transmission>0?i.unshift(_):m.transparent===!0?s.unshift(_):t.unshift(_)}function h(f,d){t.length>1&&t.sort(f||b1),i.length>1&&i.sort(d||eg),s.length>1&&s.sort(d||eg)}function u(){for(let f=e,d=n.length;f<d;f++){let m=n[f];if(m.id===null)break;m.id=null,m.object=null,m.geometry=null,m.material=null,m.group=null}}return{opaque:t,transmissive:i,transparent:s,init:r,push:l,unshift:c,finish:u,sort:h}}function E1(){let n=new WeakMap;function e(i,s){let r=n.get(i),a;return r===void 0?(a=new tg,n.set(i,[a])):s>=r.length?(a=new tg,r.push(a)):a=r[s],a}function t(){n=new WeakMap}return{get:e,dispose:t}}function T1(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new z,color:new Oe};break;case"SpotLight":t={position:new z,direction:new z,color:new Oe,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new z,color:new Oe,distance:0,decay:0};break;case"HemisphereLight":t={direction:new z,skyColor:new Oe,groundColor:new Oe};break;case"RectAreaLight":t={color:new Oe,position:new z,halfWidth:new z,halfHeight:new z};break}return n[e.id]=t,t}}}function w1(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new rt};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new rt};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new rt,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}var A1=0;function R1(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function C1(n){let e=new T1,t=w1(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new z);let s=new z,r=new Qe,a=new Qe;function o(c){let h=0,u=0,f=0;for(let B=0;B<9;B++)i.probe[B].set(0,0,0);let d=0,m=0,y=0,p=0,g=0,_=0,b=0,v=0,A=0,w=0,x=0,T=0,I=0,C=0;c.sort(R1);for(let B=0,X=c.length;B<X;B++){let N=c[B],$=N.color,J=N.intensity,Y=N.distance,me=null;if(N.shadow&&N.shadow.map&&(N.shadow.map.texture.format===Sr?me=N.shadow.map.texture:me=N.shadow.map.depthTexture||N.shadow.map.texture),N.isAmbientLight)h+=$.r*J,u+=$.g*J,f+=$.b*J;else if(N.isLightProbe){for(let Z=0;Z<9;Z++)i.probe[Z].addScaledVector(N.sh.coefficients[Z],J);C++}else if(N.isSunLight){let Z=e.get(N);if(Z.color.copy(N.color).multiplyScalar(N.intensity),N.castShadow){let le=N.shadow,fe=t.get(N);fe.shadowIntensity=le.intensity,fe.shadowBias=le.bias,fe.shadowNormalBias=le.normalBias,fe.shadowRadius=le.radius,fe.shadowMapSize.copy(le.mapSize).multiply(le.getFrameExtents()),i.sunShadow[m]=fe,i.sunShadowMap[m]=me;let Be=le.getViewportCount();for(let it=0;it<Be;it++)i.sunShadowMatrix[y+it]=le.getMatrix(it),i.sunShadowCascade[y+it]=le._cascadeData[it];y+=Be,m++}i.sun[d]=Z,d++}else if(N.isDirectionalLight){let Z=e.get(N);if(Z.color.copy(N.color).multiplyScalar(N.intensity),N.castShadow){let le=N.shadow,fe=t.get(N);fe.shadowIntensity=le.intensity,fe.shadowBias=le.bias,fe.shadowNormalBias=le.normalBias,fe.shadowRadius=le.radius,fe.shadowMapSize=le.mapSize,i.directionalShadow[p]=fe,i.directionalShadowMap[p]=me,i.directionalShadowMatrix[p]=N.shadow.matrix,A++}i.directional[p]=Z,p++}else if(N.isSpotLight){let Z=e.get(N);Z.position.setFromMatrixPosition(N.matrixWorld),Z.color.copy($).multiplyScalar(J),Z.distance=Y,Z.coneCos=Math.cos(N.angle),Z.penumbraCos=Math.cos(N.angle*(1-N.penumbra)),Z.decay=N.decay,i.spot[_]=Z;let le=N.shadow;if(N.map&&(i.spotLightMap[T]=N.map,T++,le.updateMatrices(N),N.castShadow&&I++),i.spotLightMatrix[_]=le.matrix,N.castShadow){let fe=t.get(N);fe.shadowIntensity=le.intensity,fe.shadowBias=le.bias,fe.shadowNormalBias=le.normalBias,fe.shadowRadius=le.radius,fe.shadowMapSize=le.mapSize,i.spotShadow[_]=fe,i.spotShadowMap[_]=me,x++}_++}else if(N.isRectAreaLight){let Z=e.get(N);Z.color.copy($).multiplyScalar(J),Z.halfWidth.set(N.width*.5,0,0),Z.halfHeight.set(0,N.height*.5,0),i.rectArea[b]=Z,b++}else if(N.isPointLight){let Z=e.get(N);if(Z.color.copy(N.color).multiplyScalar(N.intensity),Z.distance=N.distance,Z.decay=N.decay,N.castShadow){let le=N.shadow,fe=t.get(N);fe.shadowIntensity=le.intensity,fe.shadowBias=le.bias,fe.shadowNormalBias=le.normalBias,fe.shadowRadius=le.radius,fe.shadowMapSize=le.mapSize,fe.shadowCameraNear=le.camera.near,fe.shadowCameraFar=le.camera.far,i.pointShadow[g]=fe,i.pointShadowMap[g]=me,i.pointShadowMatrix[g]=N.shadow.matrix,w++}i.point[g]=Z,g++}else if(N.isHemisphereLight){let Z=e.get(N);Z.skyColor.copy(N.color).multiplyScalar(J),Z.groundColor.copy(N.groundColor).multiplyScalar(J),i.hemi[v]=Z,v++}}b>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=Re.LTC_FLOAT_1,i.rectAreaLTC2=Re.LTC_FLOAT_2):(i.rectAreaLTC1=Re.LTC_HALF_1,i.rectAreaLTC2=Re.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=u,i.ambient[2]=f;let U=i.hash;(U.sunLength!==d||U.directionalLength!==p||U.pointLength!==g||U.spotLength!==_||U.rectAreaLength!==b||U.hemiLength!==v||U.numSunShadows!==m||U.numDirectionalShadows!==A||U.numPointShadows!==w||U.numSpotShadows!==x||U.numSpotMaps!==T||U.numLightProbes!==C)&&(i.sun.length=d,i.directional.length=p,i.spot.length=_,i.rectArea.length=b,i.point.length=g,i.hemi.length=v,i.sunShadow.length=m,i.sunShadowMap.length=m,i.sunShadowMatrix.length=y,i.sunShadowCascade.length=y,i.directionalShadow.length=A,i.directionalShadowMap.length=A,i.directionalShadowMatrix.length=A,i.pointShadow.length=w,i.pointShadowMap.length=w,i.pointShadowMatrix.length=w,i.spotShadow.length=x,i.spotShadowMap.length=x,i.spotLightMatrix.length=x+T-I,i.spotLightMap.length=T,i.numSpotLightShadowsWithMaps=I,i.numLightProbes=C,U.sunLength=d,U.directionalLength=p,U.pointLength=g,U.spotLength=_,U.rectAreaLength=b,U.hemiLength=v,U.numSunShadows=m,U.numDirectionalShadows=A,U.numPointShadows=w,U.numSpotShadows=x,U.numSpotMaps=T,U.numLightProbes=C,i.version=A1++)}function l(c,h){let u=0,f=0,d=0,m=0,y=0,p=0,g=h.matrixWorldInverse;for(let _=0,b=c.length;_<b;_++){let v=c[_];if(v.isSunLight){let A=i.sun[u];A.direction.setFromMatrixPosition(v.matrixWorld),A.direction.transformDirection(g),u++}else if(v.isDirectionalLight){let A=i.directional[f];A.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),A.direction.sub(s),A.direction.transformDirection(g),f++}else if(v.isSpotLight){let A=i.spot[m];A.position.setFromMatrixPosition(v.matrixWorld),A.position.applyMatrix4(g),A.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),A.direction.sub(s),A.direction.transformDirection(g),m++}else if(v.isRectAreaLight){let A=i.rectArea[y];A.position.setFromMatrixPosition(v.matrixWorld),A.position.applyMatrix4(g),a.identity(),r.copy(v.matrixWorld),r.premultiply(g),a.extractRotation(r),A.halfWidth.set(v.width*.5,0,0),A.halfHeight.set(0,v.height*.5,0),A.halfWidth.applyMatrix4(a),A.halfHeight.applyMatrix4(a),y++}else if(v.isPointLight){let A=i.point[d];A.position.setFromMatrixPosition(v.matrixWorld),A.position.applyMatrix4(g),d++}else if(v.isHemisphereLight){let A=i.hemi[p];A.direction.setFromMatrixPosition(v.matrixWorld),A.direction.transformDirection(g),p++}}}return{setup:o,setupView:l,state:i}}function ng(n){let e=new C1(n),t=[],i=[],s=[];function r(u){h.camera=u,t.length=0,i.length=0,s.length=0}function a(u){u.isLightProbeGrid?s.push(u):t.push(u)}function o(u){i.push(u)}function l(){e.setup(t),s.sort((u,f)=>u.priority-f.priority||u.id-f.id)}function c(u){e.setupView(t,u)}let h={lightsArray:t,shadowsArray:i,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function I1(n){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new ng(n),e.set(s,[o])):r>=a.length?(o=new ng(n),a.push(o)):o=a[r],o}function i(){e=new WeakMap}return{get:t,dispose:i}}var P1=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,L1=`uniform sampler2D shadow_pass;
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
}`,N1=[new z(1,0,0),new z(-1,0,0),new z(0,1,0),new z(0,-1,0),new z(0,0,1),new z(0,0,-1)],D1=[new z(0,-1,0),new z(0,-1,0),new z(0,0,1),new z(0,0,-1),new z(0,-1,0),new z(0,-1,0)],ig=new Qe,Al=new z,nd=new z;function U1(n,e,t){let i=new Mr,s=new rt,r=new rt,a=new Xt,o=new Wc,l=new Xc,c={},h=t.maxTextureSize,u={[bs]:Vn,[Vn]:bs,[Ln]:Ln},f=new Wi({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new rt},radius:{value:4}},vertexShader:P1,fragmentShader:L1}),d=f.clone();d.defines.HORIZONTAL_PASS=1;let m=new hn;m.setAttribute("position",new bn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let y=new Le(m,f),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=aa;let g=this.type;this.render=function(w,x,T){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||w.length===0)return;this.type===jm&&(He("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=aa);let I=n.getRenderTarget(),C=n.getActiveCubeFace(),U=n.getActiveMipmapLevel(),B=n.state;B.setBlending(oa),B.buffers.depth.getReversed()===!0?B.buffers.color.setClear(0,0,0,0):B.buffers.color.setClear(1,1,1,1),B.buffers.depth.setTest(!0),B.setScissorTest(!1);let X=g!==this.type;X&&x.traverse(function(N){N.material&&(Array.isArray(N.material)?N.material.forEach($=>$.needsUpdate=!0):N.material.needsUpdate=!0)});for(let N=0,$=w.length;N<$;N++){let J=w[N],Y=J.shadow;if(Y===void 0){He("WebGLShadowMap:",J,"has no shadow.");continue}if(Y.autoUpdate===!1&&Y.needsUpdate===!1)continue;s.copy(Y.mapSize);let me=Y.getFrameExtents();s.multiply(me),r.copy(Y.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/me.x),s.x=r.x*me.x,Y.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/me.y),s.y=r.y*me.y,Y.mapSize.y=r.y));let Z=n.state.buffers.depth.getReversed();if(Y.camera._reversedDepth=Z,Y.map===null||X===!0){if(Y.map!==null&&(Y.map.depthTexture!==null&&(Y.map.depthTexture.dispose(),Y.map.depthTexture=null),Y.map.dispose()),this.type===io){if(J.isPointLight){He("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}Y.map=new Pi(s.x,s.y,{format:Sr,type:ls,minFilter:In,magFilter:In,generateMipmaps:!1}),Y.map.texture.name=J.name+".shadowMap",Y.map.depthTexture=new qs(s.x,s.y,Di),Y.map.depthTexture.name=J.name+".shadowMapDepth",Y.map.depthTexture.format=Ws,Y.map.depthTexture.compareFunction=null,Y.map.depthTexture.minFilter=pn,Y.map.depthTexture.magFilter=pn}else J.isPointLight?(Y.map=new Cl(s.x),Y.map.depthTexture=new sl(s.x,os)):(Y.map=new Pi(s.x,s.y),Y.map.depthTexture=new qs(s.x,s.y,os)),Y.map.depthTexture.name=J.name+".shadowMap",Y.map.depthTexture.format=Ws,this.type===aa?(Y.map.depthTexture.compareFunction=Z?Of:Ff,Y.map.depthTexture.minFilter=In,Y.map.depthTexture.magFilter=In):(Y.map.depthTexture.compareFunction=null,Y.map.depthTexture.minFilter=pn,Y.map.depthTexture.magFilter=pn);Y.camera.updateProjectionMatrix()}Y.map.isWebGLCubeRenderTarget!==!0&&(Y.map.width!==s.x||Y.map.height!==s.y)&&Y.map.setSize(s.x,s.y);let le=Y.map.isWebGLCubeRenderTarget?6:Y.getViewportCount();J.isPointLight!==!0&&Y.updateMatrices(J,T);let fe=(Y.camera.layers.mask&4294967294)!==0?Y.camera.layers:T.layers;for(let Be=0;Be<le;Be++){let it=Y.getCamera(Be);if(J.isPointLight){let ne=Y.camera,Ce=Y.matrix,Ue=J.distance||ne.far;Ue!==ne.far&&(ne.far=Ue,ne.updateProjectionMatrix()),Al.setFromMatrixPosition(J.matrixWorld),ne.position.copy(Al),nd.copy(ne.position),nd.add(N1[Be]),ne.up.copy(D1[Be]),ne.lookAt(nd),ne.updateMatrixWorld(),Ce.makeTranslation(-Al.x,-Al.y,-Al.z),ig.multiplyMatrices(ne.projectionMatrix,ne.matrixWorldInverse),Y._frustum.setFromProjectionMatrix(ig,ne.coordinateSystem,ne.reversedDepth)}if(Y.map.isWebGLCubeRenderTarget)n.setRenderTarget(Y.map,Be),n.clear();else{Be===0&&(n.setRenderTarget(Y.map),n.clear());let ne=Y.getViewport(Be);a.set(r.x*ne.x,r.y*ne.y,r.x*ne.z,r.y*ne.w),B.viewport(a)}i=Y.getFrustum(Be),v(x,T,it,J,fe,this.type)}Y.isPointLightShadow!==!0&&this.type===io&&_(Y,T),Y.needsUpdate=!1}g=this.type,p.needsUpdate=!1,n.setRenderTarget(I,C,U)};function _(w,x){let T=e.update(y);f.defines.VSM_SAMPLES!==w.blurSamples&&(f.defines.VSM_SAMPLES=w.blurSamples,d.defines.VSM_SAMPLES=w.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),w.mapPass===null?w.mapPass=new Pi(s.x,s.y,{format:Sr,type:ls}):(w.mapPass.width!==w.map.width||w.mapPass.height!==w.map.height)&&w.mapPass.setSize(w.map.width,w.map.height),f.uniforms.shadow_pass.value=w.map.depthTexture,f.uniforms.resolution.value.set(w.map.width,w.map.height),f.uniforms.radius.value=w.radius,n.setRenderTarget(w.mapPass),n.clear(),n.renderBufferDirect(x,null,T,f,y,null),d.uniforms.shadow_pass.value=w.mapPass.texture,d.uniforms.resolution.value.set(w.map.width,w.map.height),d.uniforms.radius.value=w.radius,n.setRenderTarget(w.map),n.clear(),n.renderBufferDirect(x,null,T,d,y,null)}function b(w,x,T,I){let C=null,U=T.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(U!==void 0)C=U;else if(C=T.isPointLight===!0?l:o,n.localClippingEnabled&&x.clipShadows===!0&&Array.isArray(x.clippingPlanes)&&x.clippingPlanes.length!==0||x.displacementMap&&x.displacementScale!==0||x.alphaMap&&x.alphaTest>0||x.map&&x.alphaTest>0||x.alphaToCoverage===!0){let B=C.uuid,X=x.uuid,N=c[B];N===void 0&&(N={},c[B]=N);let $=N[X];$===void 0&&($=C.clone(),N[X]=$,x.addEventListener("dispose",A)),C=$}if(C.visible=x.visible,C.wireframe=x.wireframe,I===io?C.side=x.shadowSide!==null?x.shadowSide:x.side:C.side=x.shadowSide!==null?x.shadowSide:u[x.side],C.alphaMap=x.alphaMap,C.alphaTest=x.alphaToCoverage===!0?.5:x.alphaTest,C.map=x.map,C.clipShadows=x.clipShadows,C.clippingPlanes=x.clippingPlanes,C.clipIntersection=x.clipIntersection,C.displacementMap=x.displacementMap,C.displacementScale=x.displacementScale,C.displacementBias=x.displacementBias,C.wireframeLinewidth=x.wireframeLinewidth,C.linewidth=x.linewidth,T.isPointLight===!0&&C.isMeshDistanceMaterial===!0){let B=n.properties.get(C);B.light=T}return C}function v(w,x,T,I,C,U){if(w.visible===!1)return;if(w.layers.test(C)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&U===io)&&(!w.frustumCulled||w.intersectsFrustum(i))){w.modelViewMatrix.multiplyMatrices(T.matrixWorldInverse,w.matrixWorld);let N=e.update(w),$=w.material;if(Array.isArray($)){let J=N.groups;for(let Y=0,me=J.length;Y<me;Y++){let Z=J[Y],le=$[Z.materialIndex];if(le&&le.visible){let fe=b(w,le,I,U);w.onBeforeShadow(n,w,x,T,N,fe,Z),n.renderBufferDirect(T,null,N,fe,w,Z),w.onAfterShadow(n,w,x,T,N,fe,Z)}}}else if($.visible){let J=b(w,$,I,U);w.onBeforeShadow(n,w,x,T,N,J,null),n.renderBufferDirect(T,null,N,J,w,null),w.onAfterShadow(n,w,x,T,N,J,null)}}let X=w.children;for(let N=0,$=X.length;N<$;N++)v(X[N],x,T,I,C,U)}function A(w){w.target.removeEventListener("dispose",A);for(let T in c){let I=c[T],C=w.target.uuid;C in I&&(I[C].dispose(),delete I[C])}}}function z1(n,e){function t(){let L=!1,ie=new Xt,K=null,Se=new Xt(0,0,0,0);return{setMask:function(ye){K!==ye&&!L&&(n.colorMask(ye,ye,ye,ye),K=ye)},setLocked:function(ye){L=ye},setClear:function(ye,Me,Ge,dt,ge){ge===!0&&(ye*=dt,Me*=dt,Ge*=dt),ie.set(ye,Me,Ge,dt),Se.equals(ie)===!1&&(n.clearColor(ye,Me,Ge,dt),Se.copy(ie))},reset:function(){L=!1,K=null,Se.set(-1,0,0,0)}}}function i(){let L=!1,ie=!1,K=null,Se=null,ye=null;return{setReversed:function(Me){if(ie!==Me){let Ge=e.get("EXT_clip_control");Me?Ge.clipControlEXT(Ge.LOWER_LEFT_EXT,Ge.ZERO_TO_ONE_EXT):Ge.clipControlEXT(Ge.LOWER_LEFT_EXT,Ge.NEGATIVE_ONE_TO_ONE_EXT),ie=Me;let dt=ye;ye=null,this.setClear(dt)}},getReversed:function(){return ie},setTest:function(Me){Me?Ie(n.DEPTH_TEST):ot(n.DEPTH_TEST)},setMask:function(Me){K!==Me&&!L&&(n.depthMask(Me),K=Me)},setFunc:function(Me){if(ie&&(Me=L0[Me]),Se!==Me){switch(Me){case Ic:n.depthFunc(n.NEVER);break;case Pc:n.depthFunc(n.ALWAYS);break;case Lc:n.depthFunc(n.LESS);break;case Ha:n.depthFunc(n.LEQUAL);break;case Nc:n.depthFunc(n.EQUAL);break;case Dc:n.depthFunc(n.GEQUAL);break;case Uc:n.depthFunc(n.GREATER);break;case zc:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}Se=Me}},setLocked:function(Me){L=Me},setClear:function(Me){ye!==Me&&(ye=Me,ie&&(Me=1-Me),n.clearDepth(Me))},reset:function(){L=!1,K=null,Se=null,ye=null,ie=!1}}}function s(){let L=!1,ie=null,K=null,Se=null,ye=null,Me=null,Ge=null,dt=null,ge=null;return{setTest:function(We){L||(We?Ie(n.STENCIL_TEST):ot(n.STENCIL_TEST))},setMask:function(We){ie!==We&&!L&&(n.stencilMask(We),ie=We)},setFunc:function(We,ct,Ae){(K!==We||Se!==ct||ye!==Ae)&&(n.stencilFunc(We,ct,Ae),K=We,Se=ct,ye=Ae)},setOp:function(We,ct,Ae){(Me!==We||Ge!==ct||dt!==Ae)&&(n.stencilOp(We,ct,Ae),Me=We,Ge=ct,dt=Ae)},setLocked:function(We){L=We},setClear:function(We){ge!==We&&(n.clearStencil(We),ge=We)},reset:function(){L=!1,ie=null,K=null,Se=null,ye=null,Me=null,Ge=null,dt=null,ge=null}}}let r=new t,a=new i,o=new s,l={},c=new WeakMap,h={},u={},f={},d=new WeakMap,m=[],y=null,p=!1,g=null,_=null,b=null,v=null,A=null,w=null,x=null,T=new Oe(0,0,0),I=0,C=!1,U=null,B=null,X=null,N=null,$=null,J=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),Y=!1,me=0,Z=n.getParameter(n.VERSION);Z.indexOf("WebGL")!==-1?(me=parseFloat(/^WebGL (\d)/.exec(Z)[1]),Y=me>=1):Z.indexOf("OpenGL ES")!==-1&&(me=parseFloat(/^OpenGL ES (\d)/.exec(Z)[1]),Y=me>=2);let le=null,fe={},Be=n.getParameter(n.SCISSOR_BOX),it=n.getParameter(n.VIEWPORT),ne=new Xt().fromArray(Be),Ce=new Xt().fromArray(it);function Ue(L,ie,K,Se){let ye=new Uint8Array(4),Me=n.createTexture();n.bindTexture(L,Me),n.texParameteri(L,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(L,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Ge=0;Ge<K;Ge++)L===n.TEXTURE_3D||L===n.TEXTURE_2D_ARRAY?n.texImage3D(ie,0,n.RGBA,1,1,Se,0,n.RGBA,n.UNSIGNED_BYTE,ye):n.texImage2D(ie+Ge,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,ye);return Me}let Ye={};Ye[n.TEXTURE_2D]=Ue(n.TEXTURE_2D,n.TEXTURE_2D,1),Ye[n.TEXTURE_CUBE_MAP]=Ue(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),Ye[n.TEXTURE_2D_ARRAY]=Ue(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),Ye[n.TEXTURE_3D]=Ue(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),Ie(n.DEPTH_TEST),a.setFunc(Ha),_i(!1),ln(xf),Ie(n.CULL_FACE),Jn(oa);function Ie(L){h[L]!==!0&&(n.enable(L),h[L]=!0)}function ot(L){h[L]!==!1&&(n.disable(L),h[L]=!1)}function Mn(L,ie){return f[L]!==ie?(n.bindFramebuffer(L,ie),f[L]=ie,L===n.DRAW_FRAMEBUFFER&&(f[n.FRAMEBUFFER]=ie),L===n.FRAMEBUFFER&&(f[n.DRAW_FRAMEBUFFER]=ie),!0):!1}function Ke(L,ie){let K=m,Se=!1;if(L){K=d.get(ie),K===void 0&&(K=[],d.set(ie,K));let ye=L.textures;if(K.length!==ye.length||K[0]!==n.COLOR_ATTACHMENT0){for(let Me=0,Ge=ye.length;Me<Ge;Me++)K[Me]=n.COLOR_ATTACHMENT0+Me;K.length=ye.length,Se=!0}}else K[0]!==n.BACK&&(K[0]=n.BACK,Se=!0);Se&&n.drawBuffers(K)}function Vt(L){return y!==L?(n.useProgram(L),y=L,!0):!1}let Kt={[la]:n.FUNC_ADD,[e0]:n.FUNC_SUBTRACT,[t0]:n.FUNC_REVERSE_SUBTRACT};Kt[n0]=n.MIN,Kt[i0]=n.MAX;let Et={[s0]:n.ZERO,[r0]:n.ONE,[a0]:n.SRC_COLOR,[Mf]:n.SRC_ALPHA,[f0]:n.SRC_ALPHA_SATURATE,[h0]:n.DST_COLOR,[l0]:n.DST_ALPHA,[o0]:n.ONE_MINUS_SRC_COLOR,[vf]:n.ONE_MINUS_SRC_ALPHA,[u0]:n.ONE_MINUS_DST_COLOR,[c0]:n.ONE_MINUS_DST_ALPHA,[d0]:n.CONSTANT_COLOR,[p0]:n.ONE_MINUS_CONSTANT_COLOR,[m0]:n.CONSTANT_ALPHA,[g0]:n.ONE_MINUS_CONSTANT_ALPHA};function Jn(L,ie,K,Se,ye,Me,Ge,dt,ge,We){if(L===oa){p===!0&&(ot(n.BLEND),p=!1);return}if(p===!1&&(Ie(n.BLEND),p=!0),L!==Qm){if(L!==g||We!==C){if((_!==la||A!==la)&&(n.blendEquation(n.FUNC_ADD),_=la,A=la),We)switch(L){case so:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case as:n.blendFunc(n.ONE,n.ONE);break;case yf:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case _f:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:je("WebGLState: Invalid blending: ",L);break}else switch(L){case so:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case as:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case yf:je("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case _f:je("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:je("WebGLState: Invalid blending: ",L);break}b=null,v=null,w=null,x=null,T.set(0,0,0),I=0,g=L,C=We}return}ye=ye||ie,Me=Me||K,Ge=Ge||Se,(ie!==_||ye!==A)&&(n.blendEquationSeparate(Kt[ie],Kt[ye]),_=ie,A=ye),(K!==b||Se!==v||Me!==w||Ge!==x)&&(n.blendFuncSeparate(Et[K],Et[Se],Et[Me],Et[Ge]),b=K,v=Se,w=Me,x=Ge),(dt.equals(T)===!1||ge!==I)&&(n.blendColor(dt.r,dt.g,dt.b,ge),T.copy(dt),I=ge),g=L,C=!1}function An(L,ie){L.side===Ln?ot(n.CULL_FACE):Ie(n.CULL_FACE);let K=L.side===Vn;ie&&(K=!K),_i(K),L.blending===so&&L.transparent===!1?Jn(oa):Jn(L.blending,L.blendEquation,L.blendSrc,L.blendDst,L.blendEquationAlpha,L.blendSrcAlpha,L.blendDstAlpha,L.blendColor,L.blendAlpha,L.premultipliedAlpha),a.setFunc(L.depthFunc),a.setTest(L.depthTest),a.setMask(L.depthWrite),r.setMask(L.colorWrite);let Se=L.stencilWrite;o.setTest(Se),Se&&(o.setMask(L.stencilWriteMask),o.setFunc(L.stencilFunc,L.stencilRef,L.stencilFuncMask),o.setOp(L.stencilFail,L.stencilZFail,L.stencilZPass)),Bn(L.polygonOffset,L.polygonOffsetFactor,L.polygonOffsetUnits),L.alphaToCoverage===!0?Ie(n.SAMPLE_ALPHA_TO_COVERAGE):ot(n.SAMPLE_ALPHA_TO_COVERAGE)}function _i(L){U!==L&&(L?n.frontFace(n.CW):n.frontFace(n.CCW),U=L)}function ln(L){L!==Zm?(Ie(n.CULL_FACE),L!==B&&(L===xf?n.cullFace(n.BACK):L===Jm?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):ot(n.CULL_FACE),B=L}function gs(L){L!==X&&(Y&&n.lineWidth(L),X=L)}function Bn(L,ie,K){L?(Ie(n.POLYGON_OFFSET_FILL),(N!==ie||$!==K)&&(N=ie,$=K,a.getReversed()&&(ie=-ie,K=-K),n.polygonOffset(ie,K))):ot(n.POLYGON_OFFSET_FILL)}function Fi(L){L?Ie(n.SCISSOR_TEST):ot(n.SCISSOR_TEST)}function Oi(L){L===void 0&&(L=n.TEXTURE0+J-1),le!==L&&(n.activeTexture(L),le=L)}function Bi(L,ie,K){K===void 0&&(le===null?K=n.TEXTURE0+J-1:K=le);let Se=fe[K];Se===void 0&&(Se={type:void 0,texture:void 0},fe[K]=Se),(Se.type!==L||Se.texture!==ie)&&(le!==K&&(n.activeTexture(K),le=K),n.bindTexture(L,ie||Ye[L]),Se.type=L,Se.texture=ie)}function F(){let L=fe[le];L!==void 0&&L.type!==void 0&&(n.bindTexture(L.type,null),L.type=void 0,L.texture=void 0)}function ki(){try{n.compressedTexImage2D(...arguments)}catch(L){je("WebGLState:",L)}}function rn(){try{n.compressedTexImage3D(...arguments)}catch(L){je("WebGLState:",L)}}function an(){try{n.texSubImage2D(...arguments)}catch(L){je("WebGLState:",L)}}function we(){try{n.texSubImage3D(...arguments)}catch(L){je("WebGLState:",L)}}function Rn(){try{n.compressedTexSubImage2D(...arguments)}catch(L){je("WebGLState:",L)}}function $e(){try{n.compressedTexSubImage3D(...arguments)}catch(L){je("WebGLState:",L)}}function tt(){try{n.texStorage2D(...arguments)}catch(L){je("WebGLState:",L)}}function R(){try{n.texStorage3D(...arguments)}catch(L){je("WebGLState:",L)}}function S(){try{n.texImage2D(...arguments)}catch(L){je("WebGLState:",L)}}function H(){try{n.texImage3D(...arguments)}catch(L){je("WebGLState:",L)}}function pe(L){return u[L]!==void 0?u[L]:n.getParameter(L)}function re(L,ie){u[L]!==ie&&(n.pixelStorei(L,ie),u[L]=ie)}function _e(L){ne.equals(L)===!1&&(n.scissor(L.x,L.y,L.z,L.w),ne.copy(L))}function Ee(L){Ce.equals(L)===!1&&(n.viewport(L.x,L.y,L.z,L.w),Ce.copy(L))}function j(L,ie){let K=c.get(ie);K===void 0&&(K=new WeakMap,c.set(ie,K));let Se=K.get(L);Se===void 0&&(Se=n.getUniformBlockIndex(ie,L.name),n.uniformBlockBinding(ie,Se,Se),K.set(L,Se))}function ee(L,ie,K){let ye=c.get(ie).get(L);l[ye]!==K&&(n.bindBufferBase(n.UNIFORM_BUFFER,ye,K),l[ye]=K)}function ve(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),n.pixelStorei(n.PACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.pixelStorei(n.PACK_ROW_LENGTH,0),n.pixelStorei(n.PACK_SKIP_PIXELS,0),n.pixelStorei(n.PACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_ROW_LENGTH,0),n.pixelStorei(n.UNPACK_IMAGE_HEIGHT,0),n.pixelStorei(n.UNPACK_SKIP_PIXELS,0),n.pixelStorei(n.UNPACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_SKIP_IMAGES,0),h={},u={},le=null,fe={},f={},l={},d=new WeakMap,m=[],y=null,p=!1,g=null,_=null,b=null,v=null,A=null,w=null,x=null,T=new Oe(0,0,0),I=0,C=!1,U=null,B=null,X=null,N=null,$=null,ne.set(0,0,n.canvas.width,n.canvas.height),Ce.set(0,0,n.canvas.width,n.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:Ie,disable:ot,bindFramebuffer:Mn,drawBuffers:Ke,useProgram:Vt,setBlending:Jn,setMaterial:An,setFlipSided:_i,setCullFace:ln,setLineWidth:gs,setPolygonOffset:Bn,setScissorTest:Fi,activeTexture:Oi,bindTexture:Bi,unbindTexture:F,compressedTexImage2D:ki,compressedTexImage3D:rn,texImage2D:S,texImage3D:H,pixelStorei:re,getParameter:pe,updateUBOMapping:j,uniformBlockBinding:ee,texStorage2D:tt,texStorage3D:R,texSubImage2D:an,texSubImage3D:we,compressedTexSubImage2D:Rn,compressedTexSubImage3D:$e,scissor:_e,viewport:Ee,reset:ve}}function F1(n,e,t,i,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator=="undefined"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new rt,h=new WeakMap,u=new Set,f,d=new WeakMap,m=new Set,y=new FinalizationRegistry(R=>m.delete(R)),p=!1;try{p=typeof OffscreenCanvas!="undefined"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(R,S){return p?new OffscreenCanvas(R,S):Wa("canvas")}function _(R,S,H){let pe=1,re=tt(R);if((re.width>H||re.height>H)&&(pe=H/Math.max(re.width,re.height)),pe<1)if(typeof HTMLImageElement!="undefined"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement!="undefined"&&R instanceof HTMLCanvasElement||typeof ImageBitmap!="undefined"&&R instanceof ImageBitmap||typeof VideoFrame!="undefined"&&R instanceof VideoFrame){let _e=Math.floor(pe*re.width),Ee=Math.floor(pe*re.height);f===void 0&&(f=g(_e,Ee));let j=S?g(_e,Ee):f;return j.width=_e,j.height=Ee,j.getContext("2d").drawImage(R,0,0,_e,Ee),He("WebGLRenderer: Texture has been resized from ("+re.width+"x"+re.height+") to ("+_e+"x"+Ee+")."),j}else return"data"in R&&He("WebGLRenderer: Image in DataTexture is too big ("+re.width+"x"+re.height+")."),R;return R}function b(R){return R.generateMipmaps}function v(R){n.generateMipmap(R)}function A(R){return R.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:R.isWebGL3DRenderTarget?n.TEXTURE_3D:R.isWebGLArrayRenderTarget||R.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function w(R,S,H,pe,re,_e=!1){if(R!==null){if(n[R]!==void 0)return n[R];He("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let Ee;pe&&(Ee=e.get("EXT_texture_norm16"),Ee||He("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let j=S;if(S===n.RED&&(H===n.FLOAT&&(j=n.R32F),H===n.HALF_FLOAT&&(j=n.R16F),H===n.UNSIGNED_BYTE&&(j=n.R8),H===n.UNSIGNED_SHORT&&Ee&&(j=Ee.R16_EXT),H===n.SHORT&&Ee&&(j=Ee.R16_SNORM_EXT)),S===n.RED_INTEGER&&(H===n.UNSIGNED_BYTE&&(j=n.R8UI),H===n.UNSIGNED_SHORT&&(j=n.R16UI),H===n.UNSIGNED_INT&&(j=n.R32UI),H===n.BYTE&&(j=n.R8I),H===n.SHORT&&(j=n.R16I),H===n.INT&&(j=n.R32I)),S===n.RG&&(H===n.FLOAT&&(j=n.RG32F),H===n.HALF_FLOAT&&(j=n.RG16F),H===n.UNSIGNED_BYTE&&(j=n.RG8),H===n.UNSIGNED_SHORT&&Ee&&(j=Ee.RG16_EXT),H===n.SHORT&&Ee&&(j=Ee.RG16_SNORM_EXT)),S===n.RG_INTEGER&&(H===n.UNSIGNED_BYTE&&(j=n.RG8UI),H===n.UNSIGNED_SHORT&&(j=n.RG16UI),H===n.UNSIGNED_INT&&(j=n.RG32UI),H===n.BYTE&&(j=n.RG8I),H===n.SHORT&&(j=n.RG16I),H===n.INT&&(j=n.RG32I)),S===n.RGB_INTEGER&&(H===n.UNSIGNED_BYTE&&(j=n.RGB8UI),H===n.UNSIGNED_SHORT&&(j=n.RGB16UI),H===n.UNSIGNED_INT&&(j=n.RGB32UI),H===n.BYTE&&(j=n.RGB8I),H===n.SHORT&&(j=n.RGB16I),H===n.INT&&(j=n.RGB32I)),S===n.RGBA_INTEGER&&(H===n.UNSIGNED_BYTE&&(j=n.RGBA8UI),H===n.UNSIGNED_SHORT&&(j=n.RGBA16UI),H===n.UNSIGNED_INT&&(j=n.RGBA32UI),H===n.BYTE&&(j=n.RGBA8I),H===n.SHORT&&(j=n.RGBA16I),H===n.INT&&(j=n.RGBA32I)),S===n.RGB&&(H===n.UNSIGNED_SHORT&&Ee&&(j=Ee.RGB16_EXT),H===n.SHORT&&Ee&&(j=Ee.RGB16_SNORM_EXT),H===n.UNSIGNED_INT_5_9_9_9_REV&&(j=n.RGB9_E5),H===n.UNSIGNED_INT_10F_11F_11F_REV&&(j=n.R11F_G11F_B10F)),S===n.RGBA){let ee=_e?Yo:mt.getTransfer(re);H===n.FLOAT&&(j=n.RGBA32F),H===n.HALF_FLOAT&&(j=n.RGBA16F),H===n.UNSIGNED_BYTE&&(j=ee===Ht?n.SRGB8_ALPHA8:n.RGBA8),H===n.UNSIGNED_SHORT&&Ee&&(j=Ee.RGBA16_EXT),H===n.SHORT&&Ee&&(j=Ee.RGBA16_SNORM_EXT),H===n.UNSIGNED_SHORT_4_4_4_4&&(j=n.RGBA4),H===n.UNSIGNED_SHORT_5_5_5_1&&(j=n.RGB5_A1)}return(j===n.R16F||j===n.R32F||j===n.RG16F||j===n.RG32F||j===n.RGBA16F||j===n.RGBA32F)&&e.get("EXT_color_buffer_float"),j}function x(R,S){let H;return R?S===null||S===os||S===ua?H=n.DEPTH24_STENCIL8:S===Di?H=n.DEPTH32F_STENCIL8:S===oo&&(H=n.DEPTH24_STENCIL8,He("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):S===null||S===os||S===ua?H=n.DEPTH_COMPONENT24:S===Di?H=n.DEPTH_COMPONENT32F:S===oo&&(H=n.DEPTH_COMPONENT16),H}function T(R,S){return b(R)===!0||R.isFramebufferTexture&&R.minFilter!==pn&&R.minFilter!==In?Math.log2(Math.max(S.width,S.height))+1:R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?S.mipmaps.length:1}function I(R){let S=new WeakRef(R);i.get(R).__ref=S,m.add(S),y.register(R,S,S)}function C(R){let S=i.get(R).__ref;S!==void 0&&(m.delete(S),y.unregister(S))}function U(R){X(R.target)}function B(R){N(R.target)}function X(R){R.removeEventListener("dispose",U),C(R),J(R),R.isVideoTexture&&h.delete(R),R.isHTMLTexture&&u.delete(R)}function N(R){R.removeEventListener("dispose",B),C(R),me(R)}function $(){for(let R of m){let S=R.deref();S!==void 0&&(S.isRenderTarget===!0?N(S):X(S))}m.clear(),u.clear()}function J(R){let S=i.get(R);if(S.__webglInit===void 0)return;let H=R.source,pe=d.get(H);if(pe){let re=pe[S.__cacheKey];re.usedTimes--,re.usedTimes===0&&Y(R),Object.keys(pe).length===0&&d.delete(H)}i.remove(R)}function Y(R){let S=i.get(R);n.deleteTexture(S.__webglTexture);let H=R.source,pe=d.get(H);delete pe[S.__cacheKey],a.memory.textures--}function me(R){let S=i.get(R);S.__depthDisposeCallback&&S.__depthDisposeCallback();let H=R.depthTexture;if(H&&H.renderTarget===R&&X(H),R.isWebGLCubeRenderTarget)for(let re=0;re<6;re++){if(Array.isArray(S.__webglFramebuffer[re]))for(let _e=0;_e<S.__webglFramebuffer[re].length;_e++)n.deleteFramebuffer(S.__webglFramebuffer[re][_e]);else n.deleteFramebuffer(S.__webglFramebuffer[re]);S.__webglDepthbuffer&&n.deleteRenderbuffer(S.__webglDepthbuffer[re])}else{if(Array.isArray(S.__webglFramebuffer))for(let re=0;re<S.__webglFramebuffer.length;re++)n.deleteFramebuffer(S.__webglFramebuffer[re]);else n.deleteFramebuffer(S.__webglFramebuffer);if(S.__webglDepthbuffer&&n.deleteRenderbuffer(S.__webglDepthbuffer),S.__webglMultisampledFramebuffer&&n.deleteFramebuffer(S.__webglMultisampledFramebuffer),S.__webglColorRenderbuffer)for(let re=0;re<S.__webglColorRenderbuffer.length;re++)S.__webglColorRenderbuffer[re]&&n.deleteRenderbuffer(S.__webglColorRenderbuffer[re]);S.__webglDepthRenderbuffer&&n.deleteRenderbuffer(S.__webglDepthRenderbuffer)}let pe=R.textures;for(let re=0,_e=pe.length;re<_e;re++){let Ee=i.get(pe[re]);Ee.__webglTexture&&(n.deleteTexture(Ee.__webglTexture),a.memory.textures--),i.remove(pe[re])}i.remove(R)}let Z=0;function le(){Z=0}function fe(){return Z}function Be(R){Z=R}function it(){let R=Z;return R>=s.maxTextures&&He("WebGLTextures: Trying to use "+(R+1)+" texture units while this GPU supports only "+s.maxTextures),Z+=1,R}function ne(R){let S=[];return S.push(R.wrapS),S.push(R.wrapT),S.push(R.wrapR||0),S.push(R.magFilter),S.push(R.minFilter),S.push(R.anisotropy),S.push(R.internalFormat),S.push(R.format),S.push(R.type),S.push(R.generateMipmaps),S.push(R.mipmapsAutoUpdate),S.push(R.premultiplyAlpha),S.push(R.flipY),S.push(R.unpackAlignment),S.push(R.colorSpace),S.join()}function Ce(R,S){let H=i.get(R);if(R.isVideoTexture&&Rn(R),R.isRenderTargetTexture===!1&&R.isExternalTexture!==!0&&R.version>0&&H.__version!==R.version){let pe=R.image;if(pe===null)He("WebGLRenderer: Texture marked for update but no image data found.");else if(pe.complete===!1)He("WebGLRenderer: Texture marked for update but image is incomplete");else{An(H,R,S);return}}else R.isExternalTexture&&(H.__webglTexture=R.sourceTexture?R.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,H.__webglTexture,n.TEXTURE0+S)}function Ue(R,S){let H=i.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&H.__version!==R.version){An(H,R,S);return}else R.isExternalTexture&&(H.__webglTexture=R.sourceTexture?R.sourceTexture:null);t.bindTexture(n.TEXTURE_2D_ARRAY,H.__webglTexture,n.TEXTURE0+S)}function Ye(R,S){let H=i.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&H.__version!==R.version){An(H,R,S);return}t.bindTexture(n.TEXTURE_3D,H.__webglTexture,n.TEXTURE0+S)}function Ie(R,S){let H=i.get(R);if(R.version>0&&H.__version!==R.version){_i(H,R,S);return}t.bindTexture(n.TEXTURE_CUBE_MAP,H.__webglTexture,n.TEXTURE0+S)}let ot={[ss]:n.REPEAT,[Gi]:n.CLAMP_TO_EDGE,[Ga]:n.MIRRORED_REPEAT},Mn={[pn]:n.NEAREST,[ih]:n.NEAREST_MIPMAP_NEAREST,[ha]:n.NEAREST_MIPMAP_LINEAR,[In]:n.LINEAR,[ao]:n.LINEAR_MIPMAP_NEAREST,[Xi]:n.LINEAR_MIPMAP_LINEAR},Ke={[E0]:n.NEVER,[Bf]:n.ALWAYS,[T0]:n.LESS,[Ff]:n.LEQUAL,[w0]:n.EQUAL,[Of]:n.GEQUAL,[A0]:n.GREATER,[R0]:n.NOTEQUAL};function Vt(R,S){if(S.type===Di&&e.has("OES_texture_float_linear")===!1&&(S.magFilter===In||S.magFilter===ao||S.magFilter===ha||S.magFilter===Xi||S.minFilter===In||S.minFilter===ao||S.minFilter===ha||S.minFilter===Xi)&&He("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(R,n.TEXTURE_WRAP_S,ot[S.wrapS]),n.texParameteri(R,n.TEXTURE_WRAP_T,ot[S.wrapT]),(R===n.TEXTURE_3D||R===n.TEXTURE_2D_ARRAY)&&n.texParameteri(R,n.TEXTURE_WRAP_R,ot[S.wrapR]),n.texParameteri(R,n.TEXTURE_MAG_FILTER,Mn[S.magFilter]),n.texParameteri(R,n.TEXTURE_MIN_FILTER,Mn[S.minFilter]),S.compareFunction&&(n.texParameteri(R,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(R,n.TEXTURE_COMPARE_FUNC,Ke[S.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(S.magFilter===pn||S.minFilter!==ha&&S.minFilter!==Xi||S.type===Di&&e.has("OES_texture_float_linear")===!1)return;if(S.anisotropy>1||i.get(S).__currentAnisotropy){let H=e.get("EXT_texture_filter_anisotropic");n.texParameterf(R,H.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(S.anisotropy,s.getMaxAnisotropy())),i.get(S).__currentAnisotropy=S.anisotropy}}}function Kt(R,S){let H=!1;R.__webglInit===void 0&&(R.__webglInit=!0,S.addEventListener("dispose",U),I(S));let pe=S.source,re=d.get(pe);re===void 0&&(re={},d.set(pe,re));let _e=ne(S);if(_e!==R.__cacheKey){re[_e]===void 0&&(re[_e]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,H=!0),re[_e].usedTimes++;let Ee=re[R.__cacheKey];Ee!==void 0&&(re[R.__cacheKey].usedTimes--,Ee.usedTimes===0&&Y(S)),R.__cacheKey=_e,R.__webglTexture=re[_e].texture}return H}function Et(R,S,H){return Math.floor(Math.floor(R/H)/S)}function Jn(R,S,H,pe){let _e=R.updateRanges;if(_e.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,S.width,S.height,H,pe,S.data);else{_e.sort((L,ie)=>L.start-ie.start);let Ee=0;for(let L=1;L<_e.length;L++){let ie=_e[Ee],K=_e[L],Se=ie.start+ie.count,ye=Et(K.start,S.width,4),Me=Et(ie.start,S.width,4);K.start<=Se+1&&ye===Me&&Et(K.start+K.count-1,S.width,4)===ye?ie.count=Math.max(ie.count,K.start+K.count-ie.start):(++Ee,_e[Ee]=K)}_e.length=Ee+1;let j=t.getParameter(n.UNPACK_ROW_LENGTH),ee=t.getParameter(n.UNPACK_SKIP_PIXELS),ve=t.getParameter(n.UNPACK_SKIP_ROWS);t.pixelStorei(n.UNPACK_ROW_LENGTH,S.width);for(let L=0,ie=_e.length;L<ie;L++){let K=_e[L],Se=Math.floor(K.start/4),ye=Math.ceil(K.count/4),Me=Se%S.width,Ge=Math.floor(Se/S.width),dt=ye,ge=1;t.pixelStorei(n.UNPACK_SKIP_PIXELS,Me),t.pixelStorei(n.UNPACK_SKIP_ROWS,Ge),t.texSubImage2D(n.TEXTURE_2D,0,Me,Ge,dt,ge,H,pe,S.data)}R.clearUpdateRanges(),t.pixelStorei(n.UNPACK_ROW_LENGTH,j),t.pixelStorei(n.UNPACK_SKIP_PIXELS,ee),t.pixelStorei(n.UNPACK_SKIP_ROWS,ve)}}function An(R,S,H){let pe=n.TEXTURE_2D;(S.isDataArrayTexture||S.isCompressedArrayTexture)&&(pe=n.TEXTURE_2D_ARRAY),S.isData3DTexture&&(pe=n.TEXTURE_3D);let re=Kt(R,S),_e=S.source;t.bindTexture(pe,R.__webglTexture,n.TEXTURE0+H);let Ee=i.get(_e);if(_e.version!==Ee.__version||re===!0){if(t.activeTexture(n.TEXTURE0+H),(typeof ImageBitmap!="undefined"&&S.image instanceof ImageBitmap)===!1){let ge=mt.getPrimaries(mt.workingColorSpace),We=S.colorSpace===Qs?null:mt.getPrimaries(S.colorSpace),ct=S.colorSpace===Qs||ge===We?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,S.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,ct)}t.pixelStorei(n.UNPACK_ALIGNMENT,S.unpackAlignment);let ee=_(S.image,!1,s.maxTextureSize);ee=$e(S,ee);let ve=r.convert(S.format,S.colorSpace),L=r.convert(S.type),ie=w(S.internalFormat,ve,L,S.normalized,S.colorSpace,S.isVideoTexture);Vt(pe,S);let K,Se=S.mipmaps,ye=S.isVideoTexture!==!0,Me=Ee.__version===void 0||re===!0,Ge=_e.dataReady,dt=T(S,ee);if(S.isDepthTexture)ie=x(S.format===js,S.type),Me&&(ye?t.texStorage2D(n.TEXTURE_2D,1,ie,ee.width,ee.height):t.texImage2D(n.TEXTURE_2D,0,ie,ee.width,ee.height,0,ve,L,null));else if(S.isDataTexture)if(Se.length>0){ye&&Me&&t.texStorage2D(n.TEXTURE_2D,dt,ie,Se[0].width,Se[0].height);for(let ge=0,We=Se.length;ge<We;ge++)K=Se[ge],ye?Ge&&t.texSubImage2D(n.TEXTURE_2D,ge,0,0,K.width,K.height,ve,L,K.data):t.texImage2D(n.TEXTURE_2D,ge,ie,K.width,K.height,0,ve,L,K.data);S.generateMipmaps=!1}else ye?(Me&&t.texStorage2D(n.TEXTURE_2D,dt,ie,ee.width,ee.height),Ge&&Jn(S,ee,ve,L)):t.texImage2D(n.TEXTURE_2D,0,ie,ee.width,ee.height,0,ve,L,ee.data);else if(S.isCompressedTexture)if(S.isCompressedArrayTexture){ye&&Me&&t.texStorage3D(n.TEXTURE_2D_ARRAY,dt,ie,Se[0].width,Se[0].height,ee.depth);for(let ge=0,We=Se.length;ge<We;ge++)if(K=Se[ge],S.format!==qi)if(ve!==null)if(ye){if(Ge)if(S.layerUpdates.size>0){let ct=Kf(K.width,K.height,S.format,S.type);for(let Ae of S.layerUpdates){let Wt=K.data.subarray(Ae*ct/K.data.BYTES_PER_ELEMENT,(Ae+1)*ct/K.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,ge,0,0,Ae,K.width,K.height,1,ve,Wt)}}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,ge,0,0,0,K.width,K.height,ee.depth,ve,K.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,ge,ie,K.width,K.height,ee.depth,0,K.data,0,0);else He("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ye?Ge&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,ge,0,0,0,K.width,K.height,ee.depth,ve,L,K.data):t.texImage3D(n.TEXTURE_2D_ARRAY,ge,ie,K.width,K.height,ee.depth,0,ve,L,K.data);S.layerUpdates.size>0&&S.clearLayerUpdates()}else{ye&&Me&&t.texStorage2D(n.TEXTURE_2D,dt,ie,Se[0].width,Se[0].height);for(let ge=0,We=Se.length;ge<We;ge++)K=Se[ge],S.format!==qi?ve!==null?ye?Ge&&t.compressedTexSubImage2D(n.TEXTURE_2D,ge,0,0,K.width,K.height,ve,K.data):t.compressedTexImage2D(n.TEXTURE_2D,ge,ie,K.width,K.height,0,K.data):He("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ye?Ge&&t.texSubImage2D(n.TEXTURE_2D,ge,0,0,K.width,K.height,ve,L,K.data):t.texImage2D(n.TEXTURE_2D,ge,ie,K.width,K.height,0,ve,L,K.data)}else if(S.isDataArrayTexture)if(ye){if(Me&&t.texStorage3D(n.TEXTURE_2D_ARRAY,dt,ie,ee.width,ee.height,ee.depth),Ge)if(S.layerUpdates.size>0){let ge=Kf(ee.width,ee.height,S.format,S.type);for(let We of S.layerUpdates){let ct=ee.data.subarray(We*ge/ee.data.BYTES_PER_ELEMENT,(We+1)*ge/ee.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,We,ee.width,ee.height,1,ve,L,ct)}S.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,ee.width,ee.height,ee.depth,ve,L,ee.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,ie,ee.width,ee.height,ee.depth,0,ve,L,ee.data);else if(S.isData3DTexture)ye?(Me&&t.texStorage3D(n.TEXTURE_3D,dt,ie,ee.width,ee.height,ee.depth),Ge&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,ee.width,ee.height,ee.depth,ve,L,ee.data)):t.texImage3D(n.TEXTURE_3D,0,ie,ee.width,ee.height,ee.depth,0,ve,L,ee.data);else if(S.isFramebufferTexture){if(Me)if(ye)t.texStorage2D(n.TEXTURE_2D,dt,ie,ee.width,ee.height);else{let ge=ee.width,We=ee.height;for(let ct=0;ct<dt;ct++)t.texImage2D(n.TEXTURE_2D,ct,ie,ge,We,0,ve,L,null),ge>>=1,We>>=1}}else if(S.isHTMLTexture){if("texElementImage2D"in n){let ge=n.canvas;if(ge.hasAttribute("layoutsubtree")||ge.setAttribute("layoutsubtree","true"),ee.parentNode!==ge){ge.appendChild(ee),u.add(S),ge.onpaint=We=>{let ct=We.changedElements;for(let Ae of u)ct.includes(Ae.image)&&(Ae.needsUpdate=!0)},ge.requestPaint();return}if(n.texElementImage2D.length===3)n.texElementImage2D(n.TEXTURE_2D,n.RGBA8,ee);else{let ct=n.RGBA,Ae=n.RGBA,Wt=n.UNSIGNED_BYTE;n.texElementImage2D(n.TEXTURE_2D,0,ct,Ae,Wt,ee)}n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE)}}else if(Se.length>0){if(ye&&Me){let ge=tt(Se[0]);t.texStorage2D(n.TEXTURE_2D,dt,ie,ge.width,ge.height)}for(let ge=0,We=Se.length;ge<We;ge++)K=Se[ge],ye?Ge&&t.texSubImage2D(n.TEXTURE_2D,ge,0,0,ve,L,K):t.texImage2D(n.TEXTURE_2D,ge,ie,ve,L,K);S.generateMipmaps=!1}else if(ye){if(Me){let ge=tt(ee);t.texStorage2D(n.TEXTURE_2D,dt,ie,ge.width,ge.height)}Ge&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,ve,L,ee)}else t.texImage2D(n.TEXTURE_2D,0,ie,ve,L,ee);b(S)&&S.mipmapsAutoUpdate===!0&&v(pe),Ee.__version=_e.version,S.onUpdate&&S.onUpdate(S)}R.__version=S.version}function _i(R,S,H){if(S.image.length!==6)return;let pe=Kt(R,S),re=S.source;t.bindTexture(n.TEXTURE_CUBE_MAP,R.__webglTexture,n.TEXTURE0+H);let _e=i.get(re);if(re.version!==_e.__version||pe===!0){t.activeTexture(n.TEXTURE0+H);let Ee=mt.getPrimaries(mt.workingColorSpace),j=S.colorSpace===Qs?null:mt.getPrimaries(S.colorSpace),ee=S.colorSpace===Qs||Ee===j?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,S.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),t.pixelStorei(n.UNPACK_ALIGNMENT,S.unpackAlignment),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,ee);let ve=S.isCompressedTexture||S.image[0].isCompressedTexture,L=S.image[0]&&S.image[0].isDataTexture,ie=[];for(let Ae=0;Ae<6;Ae++)!ve&&!L?ie[Ae]=_(S.image[Ae],!0,s.maxCubemapSize):ie[Ae]=L?S.image[Ae].image:S.image[Ae],ie[Ae]=$e(S,ie[Ae]);let K=ie[0],Se=r.convert(S.format,S.colorSpace),ye=r.convert(S.type),Me=w(S.internalFormat,Se,ye,S.normalized,S.colorSpace),Ge=S.isVideoTexture!==!0,dt=_e.__version===void 0||pe===!0,ge=re.dataReady,We=T(S,K);Vt(n.TEXTURE_CUBE_MAP,S);let ct;if(S.isDepthTexture){if(Me=x(S.format===js,S.type),dt)if(Ge)t.texStorage2D(n.TEXTURE_CUBE_MAP,1,Me,K.width,K.height);else for(let Ae=0;Ae<6;Ae++)t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,0,Me,K.width,K.height,0,Se,ye,null)}else if(ve){Ge&&dt&&t.texStorage2D(n.TEXTURE_CUBE_MAP,We,Me,K.width,K.height);for(let Ae=0;Ae<6;Ae++){ct=ie[Ae].mipmaps;for(let Wt=0;Wt<ct.length;Wt++){let kn=ct[Wt];S.format!==qi?Se!==null?Ge?ge&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,Wt,0,0,kn.width,kn.height,Se,kn.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,Wt,Me,kn.width,kn.height,0,kn.data):He("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Ge?ge&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,Wt,0,0,kn.width,kn.height,Se,ye,kn.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,Wt,Me,kn.width,kn.height,0,Se,ye,kn.data)}}}else{if(ct=S.mipmaps,Ge&&dt){ct.length>0&&We++;let Ae=tt(ie[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,We,Me,Ae.width,Ae.height)}for(let Ae=0;Ae<6;Ae++)if(L){Ge?ge&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,0,0,0,ie[Ae].width,ie[Ae].height,Se,ye,ie[Ae].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,0,Me,ie[Ae].width,ie[Ae].height,0,Se,ye,ie[Ae].data);for(let Wt=0;Wt<ct.length;Wt++){let hr=ct[Wt].image[Ae].image;Ge?ge&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,Wt+1,0,0,hr.width,hr.height,Se,ye,hr.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,Wt+1,Me,hr.width,hr.height,0,Se,ye,hr.data)}}else{Ge?ge&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,0,0,0,Se,ye,ie[Ae]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,0,Me,Se,ye,ie[Ae]);for(let Wt=0;Wt<ct.length;Wt++){let kn=ct[Wt];Ge?ge&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,Wt+1,0,0,Se,ye,kn.image[Ae]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,Wt+1,Me,Se,ye,kn.image[Ae])}}}b(S)&&S.mipmapsAutoUpdate===!0&&v(n.TEXTURE_CUBE_MAP),_e.__version=re.version,S.onUpdate&&S.onUpdate(S)}R.__version=S.version}function ln(R,S,H,pe,re,_e){let Ee=r.convert(H.format,H.colorSpace),j=r.convert(H.type),ee=w(H.internalFormat,Ee,j,H.normalized,H.colorSpace),ve=i.get(S),L=i.get(H);if(L.__renderTarget=S,!ve.__hasExternalTextures){let ie=Math.max(1,S.width>>_e),K=Math.max(1,S.height>>_e);re===n.TEXTURE_3D||re===n.TEXTURE_2D_ARRAY?t.texImage3D(re,_e,ee,ie,K,S.depth,0,Ee,j,null):t.texImage2D(re,_e,ee,ie,K,0,Ee,j,null)}t.bindFramebuffer(n.FRAMEBUFFER,R),we(S)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,pe,re,L.__webglTexture,0,an(S)):(re===n.TEXTURE_2D||re>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&re<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,pe,re,L.__webglTexture,_e),t.bindFramebuffer(n.FRAMEBUFFER,null)}function gs(R,S,H){if(n.bindRenderbuffer(n.RENDERBUFFER,R),S.depthBuffer){let pe=S.depthTexture,re=pe&&pe.isDepthTexture?pe.type:null,_e=x(S.stencilBuffer,re),Ee=S.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;we(S)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,an(S),_e,S.width,S.height):H?n.renderbufferStorageMultisample(n.RENDERBUFFER,an(S),_e,S.width,S.height):n.renderbufferStorage(n.RENDERBUFFER,_e,S.width,S.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,Ee,n.RENDERBUFFER,R)}else{let pe=S.textures;for(let re=0;re<pe.length;re++){let _e=pe[re],Ee=r.convert(_e.format,_e.colorSpace),j=r.convert(_e.type),ee=w(_e.internalFormat,Ee,j,_e.normalized,_e.colorSpace);we(S)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,an(S),ee,S.width,S.height):H?n.renderbufferStorageMultisample(n.RENDERBUFFER,an(S),ee,S.width,S.height):n.renderbufferStorage(n.RENDERBUFFER,ee,S.width,S.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Bn(R,S,H){let pe=S.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(n.FRAMEBUFFER,R),!(S.depthTexture&&S.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let re=i.get(S.depthTexture);re.__renderTarget=S;let _e=pe?S.depthTexture.image[0]:S.depthTexture.image;(!re.__webglTexture||_e.width!==S.width||_e.height!==S.height)&&(_e.width=S.width,_e.height=S.height,S.depthTexture.needsUpdate=!0),pe?Ie(S.depthTexture,0):Ce(S.depthTexture,0);let Ee=re.__webglTexture,j=an(S),ee=pe?n.TEXTURE_CUBE_MAP_POSITIVE_X+H:n.TEXTURE_2D,ve=S.depthTexture.format===js?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(S.depthTexture.format===Ws)we(S)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ve,ee,Ee,0,j):n.framebufferTexture2D(n.FRAMEBUFFER,ve,ee,Ee,0);else if(S.depthTexture.format===js)we(S)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ve,ee,Ee,0,j):n.framebufferTexture2D(n.FRAMEBUFFER,ve,ee,Ee,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Fi(R){let S=i.get(R),H=R.isWebGLCubeRenderTarget===!0;if(S.__boundDepthTexture!==R.depthTexture){let pe=R.depthTexture;if(S.__depthDisposeCallback&&S.__depthDisposeCallback(),pe){let re=()=>{delete S.__boundDepthTexture,delete S.__depthDisposeCallback,pe.removeEventListener("dispose",re)};pe.addEventListener("dispose",re),S.__depthDisposeCallback=re}S.__boundDepthTexture=pe}if(R.depthTexture&&!S.__autoAllocateDepthBuffer)if(H)for(let pe=0;pe<6;pe++)Bn(S.__webglFramebuffer[pe],R,pe);else R.texture.mipmaps.length>0?Bn(S.__webglFramebuffer[0],R,0):Bn(S.__webglFramebuffer,R,0);else if(H){S.__webglDepthbuffer=[];for(let pe=0;pe<6;pe++)if(t.bindFramebuffer(n.FRAMEBUFFER,S.__webglFramebuffer[pe]),S.__webglDepthbuffer[pe]===void 0)S.__webglDepthbuffer[pe]=n.createRenderbuffer(),gs(S.__webglDepthbuffer[pe],R,!1);else{let re=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,_e=S.__webglDepthbuffer[pe];n.bindRenderbuffer(n.RENDERBUFFER,_e),n.framebufferRenderbuffer(n.FRAMEBUFFER,re,n.RENDERBUFFER,_e)}}else if(R.texture.mipmaps.length>0?t.bindFramebuffer(n.FRAMEBUFFER,S.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,S.__webglFramebuffer),S.__webglDepthbuffer===void 0)S.__webglDepthbuffer=n.createRenderbuffer(),gs(S.__webglDepthbuffer,R,!1);else{let re=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,_e=S.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,_e),n.framebufferRenderbuffer(n.FRAMEBUFFER,re,n.RENDERBUFFER,_e)}t.bindFramebuffer(n.FRAMEBUFFER,null)}function Oi(R,S,H){let pe=i.get(R);S!==void 0&&ln(pe.__webglFramebuffer,R,R.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),H!==void 0&&Fi(R)}function Bi(R){let S=R.texture,H=i.get(R),pe=i.get(S);R.addEventListener("dispose",B),I(R);let re=R.textures,_e=R.isWebGLCubeRenderTarget===!0,Ee=re.length>1;if(Ee||(pe.__webglTexture===void 0&&(pe.__webglTexture=n.createTexture()),pe.__version=S.version,a.memory.textures++),_e){H.__webglFramebuffer=[];for(let j=0;j<6;j++)if(S.mipmaps.length>0){H.__webglFramebuffer[j]=[];for(let ee=0;ee<S.mipmaps.length;ee++)H.__webglFramebuffer[j][ee]=n.createFramebuffer()}else H.__webglFramebuffer[j]=n.createFramebuffer()}else{if(S.mipmaps.length>0){H.__webglFramebuffer=[];for(let j=0;j<S.mipmaps.length;j++)H.__webglFramebuffer[j]=n.createFramebuffer()}else H.__webglFramebuffer=n.createFramebuffer();if(Ee)for(let j=0,ee=re.length;j<ee;j++){let ve=i.get(re[j]);ve.__webglTexture===void 0&&(ve.__webglTexture=n.createTexture(),a.memory.textures++)}if(R.samples>0&&we(R)===!1){H.__webglMultisampledFramebuffer=n.createFramebuffer(),H.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,H.__webglMultisampledFramebuffer);for(let j=0;j<re.length;j++){let ee=re[j];H.__webglColorRenderbuffer[j]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,H.__webglColorRenderbuffer[j]);let ve=r.convert(ee.format,ee.colorSpace),L=r.convert(ee.type),ie=w(ee.internalFormat,ve,L,ee.normalized,ee.colorSpace,R.isXRRenderTarget===!0),K=an(R);n.renderbufferStorageMultisample(n.RENDERBUFFER,K,ie,R.width,R.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+j,n.RENDERBUFFER,H.__webglColorRenderbuffer[j])}n.bindRenderbuffer(n.RENDERBUFFER,null),R.depthBuffer&&(H.__webglDepthRenderbuffer=n.createRenderbuffer(),gs(H.__webglDepthRenderbuffer,R,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(_e){t.bindTexture(n.TEXTURE_CUBE_MAP,pe.__webglTexture),Vt(n.TEXTURE_CUBE_MAP,S);for(let j=0;j<6;j++)if(S.mipmaps.length>0)for(let ee=0;ee<S.mipmaps.length;ee++)ln(H.__webglFramebuffer[j][ee],R,S,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+j,ee);else ln(H.__webglFramebuffer[j],R,S,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+j,0);b(S)?v(n.TEXTURE_CUBE_MAP):S.mipmaps.length>0&&n.texParameteri(n.TEXTURE_CUBE_MAP,n.TEXTURE_MAX_LEVEL,S.mipmaps.length-1),t.unbindTexture()}else if(Ee){for(let j=0,ee=re.length;j<ee;j++){let ve=re[j],L=i.get(ve),ie=n.TEXTURE_2D;(R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(ie=R.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(ie,L.__webglTexture),Vt(ie,ve),ln(H.__webglFramebuffer,R,ve,n.COLOR_ATTACHMENT0+j,ie,0),b(ve)&&v(ie)}t.unbindTexture()}else{let j=n.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(j=R.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(j,pe.__webglTexture),Vt(j,S),S.mipmaps.length>0)for(let ee=0;ee<S.mipmaps.length;ee++)ln(H.__webglFramebuffer[ee],R,S,n.COLOR_ATTACHMENT0,j,ee);else ln(H.__webglFramebuffer,R,S,n.COLOR_ATTACHMENT0,j,0);b(S)?v(j):S.mipmaps.length>0&&n.texParameteri(j,n.TEXTURE_MAX_LEVEL,S.mipmaps.length-1),t.unbindTexture()}R.depthBuffer&&Fi(R)}function F(R){let S=R.textures;for(let H=0,pe=S.length;H<pe;H++){let re=S[H];if(b(re)&&re.mipmapsAutoUpdate===!0){let _e=A(R),Ee=i.get(re).__webglTexture;t.bindTexture(_e,Ee),v(_e),t.unbindTexture()}}}let ki=[];function rn(R){if(R.samples>0){if(we(R)===!1){let S=R.textures,H=R.width,pe=R.height,re=n.COLOR_BUFFER_BIT,_e=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Ee=i.get(R),j=S.length>1;if(j)for(let ve=0;ve<S.length;ve++)t.bindFramebuffer(n.FRAMEBUFFER,Ee.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ve,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,Ee.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+ve,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,Ee.__webglMultisampledFramebuffer),R.texture.mipmaps.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ee.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ee.__webglFramebuffer);for(let ve=0;ve<S.length;ve++){if(R.resolveDepthBuffer&&(R.depthBuffer&&(re|=n.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&(re|=n.STENCIL_BUFFER_BIT)),j){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,Ee.__webglColorRenderbuffer[ve]);let L=i.get(S[ve]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,L,0)}n.blitFramebuffer(0,0,H,pe,0,0,H,pe,re,n.NEAREST),l===!0&&(ki.length=0,ki.push(n.COLOR_ATTACHMENT0+ve),R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&ki.push(_e),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,ki))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),j)for(let ve=0;ve<S.length;ve++){t.bindFramebuffer(n.FRAMEBUFFER,Ee.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ve,n.RENDERBUFFER,Ee.__webglColorRenderbuffer[ve]);let L=i.get(S[ve]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,Ee.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+ve,n.TEXTURE_2D,L,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ee.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&l){let S=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[S])}}}function an(R){return Math.min(s.maxSamples,R.samples)}function we(R){let S=i.get(R);return R.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&S.__useRenderToTexture!==!1}function Rn(R){let S=a.render.frame;h.get(R)!==S&&(h.set(R,S),R.update())}function $e(R,S){let H=R.colorSpace,pe=R.format,re=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||H!==di&&H!==Qs&&(mt.getTransfer(H)===Ht?(pe!==qi||re!==Ei)&&He("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):je("WebGLTextures: Unsupported texture color space:",H)),S}function tt(R){return typeof HTMLImageElement!="undefined"&&R instanceof HTMLImageElement?(c.width=R.naturalWidth||R.width,c.height=R.naturalHeight||R.height):typeof VideoFrame!="undefined"&&R instanceof VideoFrame?(c.width=R.displayWidth,c.height=R.displayHeight):(c.width=R.width,c.height=R.height),c}this.allocateTextureUnit=it,this.resetTextureUnits=le,this.getTextureUnits=fe,this.setTextureUnits=Be,this.setTexture2D=Ce,this.setTexture2DArray=Ue,this.setTexture3D=Ye,this.setTextureCube=Ie,this.rebindTextures=Oi,this.setupRenderTarget=Bi,this.updateRenderTargetMipmap=F,this.updateMultisampleRenderTarget=rn,this.setupDepthRenderbuffer=Fi,this.setupFrameBufferTexture=ln,this.useMultisampledRTT=we,this.dispose=$}function O1(n,e){function t(i,s=Qs){let r,a=mt.getTransfer(s);if(i===Ei)return n.UNSIGNED_BYTE;if(i===rh)return n.UNSIGNED_SHORT_4_4_4_4;if(i===ah)return n.UNSIGNED_SHORT_5_5_5_1;if(i===Lf)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===Nf)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===If)return n.BYTE;if(i===Pf)return n.SHORT;if(i===oo)return n.UNSIGNED_SHORT;if(i===sh)return n.INT;if(i===os)return n.UNSIGNED_INT;if(i===Di)return n.FLOAT;if(i===ls)return n.HALF_FLOAT;if(i===Df)return n.ALPHA;if(i===Uf)return n.RGB;if(i===qi)return n.RGBA;if(i===Ws)return n.DEPTH_COMPONENT;if(i===js)return n.DEPTH_STENCIL;if(i===oh)return n.RED;if(i===lh)return n.RED_INTEGER;if(i===Sr)return n.RG;if(i===ch)return n.RG_INTEGER;if(i===hh)return n.RGBA_INTEGER;if(i===Ml||i===vl||i===Sl||i===bl)if(a===Ht)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===Ml)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===vl)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Sl)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===bl)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===Ml)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===vl)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Sl)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===bl)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===uh||i===fh||i===dh||i===ph)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===uh)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===fh)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===dh)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===ph)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===mh||i===gh||i===xh||i===yh||i===_h||i===El||i===Mh)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(i===mh||i===gh)return a===Ht?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===xh)return a===Ht?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===yh)return r.COMPRESSED_R11_EAC;if(i===_h)return r.COMPRESSED_SIGNED_R11_EAC;if(i===El)return r.COMPRESSED_RG11_EAC;if(i===Mh)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===vh||i===Sh||i===bh||i===Eh||i===Th||i===wh||i===Ah||i===Rh||i===Ch||i===Ih||i===Ph||i===Lh||i===Nh||i===Dh)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(i===vh)return a===Ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Sh)return a===Ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===bh)return a===Ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Eh)return a===Ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Th)return a===Ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===wh)return a===Ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Ah)return a===Ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Rh)return a===Ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Ch)return a===Ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Ih)return a===Ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Ph)return a===Ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Lh)return a===Ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===Nh)return a===Ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Dh)return a===Ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Uh||i===zh||i===Fh)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(i===Uh)return a===Ht?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===zh)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Fh)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Oh||i===Bh||i===Tl||i===kh)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(i===Oh)return r.COMPRESSED_RED_RGTC1_EXT;if(i===Bh)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Tl)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===kh)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===ua?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}var B1=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,k1=`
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

}`,cd=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let i=new rl(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,i=new Wi({vertexShader:B1,fragmentShader:k1,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Le(new Ms(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},hd=class extends _s{constructor(e,t){super();let i=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,f=null,d=null,m=null,y=typeof XRWebGLBinding!="undefined",p=new cd,g={},_=t.getContextAttributes(),b=null,v=null,A=[],w=[],x=new rt,T=null,I=null,C=new Cn;C.viewport=new Xt;let U=new Cn;U.viewport=new Xt;let B=[C,U],X=new Qc,N=null,$=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(ne){let Ce=A[ne];return Ce===void 0&&(Ce=new Ya,A[ne]=Ce),Ce.getTargetRaySpace()},this.getControllerGrip=function(ne){let Ce=A[ne];return Ce===void 0&&(Ce=new Ya,A[ne]=Ce),Ce.getGripSpace()},this.getHand=function(ne){let Ce=A[ne];return Ce===void 0&&(Ce=new Ya,A[ne]=Ce),Ce.getHandSpace()};function J(ne){let Ce=w.indexOf(ne.inputSource);if(Ce===-1)return;let Ue=A[Ce];Ue!==void 0&&(Ue.update(ne.inputSource,ne.frame,c||a),Ue.dispatchEvent({type:ne.type,data:ne.inputSource}))}function Y(){s.removeEventListener("select",J),s.removeEventListener("selectstart",J),s.removeEventListener("selectend",J),s.removeEventListener("squeeze",J),s.removeEventListener("squeezestart",J),s.removeEventListener("squeezeend",J),s.removeEventListener("end",Y),s.removeEventListener("inputsourceschange",me);for(let ne=0;ne<A.length;ne++){let Ce=w[ne];Ce!==null&&(w[ne]=null,A[ne].disconnect(Ce))}N=null,$=null,p.reset();for(let ne in g)delete g[ne];if(e.setRenderTarget(b),d=null,f=null,u=null,s=null,v=null,it.stop(),i.isPresenting=!1,e.setPixelRatio(T),e.setSize(x.width,x.height,!1),I!==null){let ne=I.camera;ne.fov=I.fov,ne.zoom=I.zoom,ne.updateProjectionMatrix(),I=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(ne){r=ne,i.isPresenting===!0&&He("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(ne){o=ne,i.isPresenting===!0&&He("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(ne){c=ne},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return u===null&&y&&(u=new XRWebGLBinding(s,t)),u},this.getFrame=function(){return m},this.getSession=function(){return s},this.setSession=async function(ne){if(s=ne,s!==null){if(b=e.getRenderTarget(),s.addEventListener("select",J),s.addEventListener("selectstart",J),s.addEventListener("selectend",J),s.addEventListener("squeeze",J),s.addEventListener("squeezestart",J),s.addEventListener("squeezeend",J),s.addEventListener("end",Y),s.addEventListener("inputsourceschange",me),_.xrCompatible!==!0&&await t.makeXRCompatible(),T=e.getPixelRatio(),e.getSize(x),y&&"createProjectionLayer"in XRWebGLBinding.prototype){let Ue=null,Ye=null,Ie=null;_.depth&&(Ie=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Ue=_.stencil?js:Ws,Ye=_.stencil?ua:os);let ot={colorFormat:t.RGBA8,depthFormat:Ie,scaleFactor:r};u=this.getBinding(),f=u.createProjectionLayer(ot),s.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),v=new Pi(f.textureWidth,f.textureHeight,{format:qi,type:Ei,depthTexture:new qs(f.textureWidth,f.textureHeight,Ye,void 0,void 0,void 0,void 0,void 0,void 0,Ue),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{let Ue={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,t,Ue),s.updateRenderState({baseLayer:d}),e.setPixelRatio(1),e.setSize(d.framebufferWidth,d.framebufferHeight,!1),v=new Pi(d.framebufferWidth,d.framebufferHeight,{format:qi,type:Ei,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}v.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),it.setContext(s),it.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return p.getDepthTexture()};function me(ne){for(let Ce=0;Ce<ne.removed.length;Ce++){let Ue=ne.removed[Ce],Ye=w.indexOf(Ue);Ye>=0&&(w[Ye]=null,A[Ye].disconnect(Ue))}for(let Ce=0;Ce<ne.added.length;Ce++){let Ue=ne.added[Ce],Ye=w.indexOf(Ue);if(Ye===-1){for(let ot=0;ot<A.length;ot++)if(ot>=w.length){w.push(Ue),Ye=ot;break}else if(w[ot]===null){w[ot]=Ue,Ye=ot;break}if(Ye===-1)break}let Ie=A[Ye];Ie&&Ie.connect(Ue)}}function Z(ne,Ce){Ce===null?ne.matrixWorld.copy(ne.matrix):ne.matrixWorld.multiplyMatrices(Ce.matrixWorld,ne.matrix),ne.matrixWorldInverse.copy(ne.matrixWorld).invert()}this.updateCamera=function(ne){if(s===null)return;let Ce=ne.near,Ue=ne.far;p.texture!==null&&(p.depthNear>0&&(Ce=p.depthNear),p.depthFar>0&&(Ue=p.depthFar)),X.near=U.near=C.near=Ce,X.far=U.far=C.far=Ue,(N!==X.near||$!==X.far)&&(s.updateRenderState({depthNear:X.near,depthFar:X.far}),N=X.near,$=X.far),X.layers.mask=ne.layers.mask|6,C.layers.mask=X.layers.mask&-5,U.layers.mask=X.layers.mask&-3;let Ye=ne.parent,Ie=X.cameras;Z(X,Ye);for(let ot=0;ot<Ie.length;ot++)Z(Ie[ot],Ye);X.projectionMatrix.copy(C.projectionMatrix),X.projectionMatrixInverse.copy(C.projectionMatrixInverse),I===null&&ne.isPerspectiveCamera&&(I={camera:ne,fov:ne.fov,zoom:ne.zoom}),le(ne,X,Ye)};function le(ne,Ce,Ue){Ue===null?ne.matrix.copy(Ce.matrixWorld):(ne.matrix.copy(Ue.matrixWorld),ne.matrix.invert(),ne.matrix.multiply(Ce.matrixWorld)),ne.matrix.decompose(ne.position,ne.quaternion,ne.scale),ne.updateMatrixWorld(!0),ne.projectionMatrix.copy(Ce.projectionMatrix),ne.projectionMatrixInverse.copy(Ce.projectionMatrixInverse),ne.isPerspectiveCamera&&(ne.fov=Zr*2*Math.atan(1/ne.projectionMatrix.elements[5]),ne.zoom=1)}this.getCamera=function(){return X},this.getFoveation=function(){if(!(f===null&&d===null))return l},this.setFoveation=function(ne){l=ne,f!==null&&(f.fixedFoveation=ne),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=ne)},this.hasDepthSensing=function(){return p.texture!==null},this.getDepthSensingMesh=function(){return p.getMesh(X)},this.getCameraTexture=function(ne){return g[ne]};let fe=null;function Be(ne,Ce){if(h=Ce.getViewerPose(c||a),m=Ce,h!==null){let Ue=h.views;d!==null&&(e.setRenderTargetFramebuffer(v,d.framebuffer),e.setRenderTarget(v));let Ye=!1;Ue.length!==X.cameras.length&&(X.cameras.length=0,Ye=!0);for(let Ke=0;Ke<Ue.length;Ke++){let Vt=Ue[Ke],Kt=null;if(d!==null)Kt=d.getViewport(Vt);else{let Jn=u.getViewSubImage(f,Vt);Kt=Jn.viewport,Ke===0&&(e.setRenderTargetTextures(v,Jn.colorTexture,Jn.depthStencilTexture),e.setRenderTarget(v))}let Et=B[Ke];Et===void 0&&(Et=new Cn,Et.layers.enable(Ke),Et.viewport=new Xt,B[Ke]=Et),Et.matrix.fromArray(Vt.transform.matrix),Et.matrix.decompose(Et.position,Et.quaternion,Et.scale),Et.projectionMatrix.fromArray(Vt.projectionMatrix),Et.projectionMatrixInverse.copy(Et.projectionMatrix).invert(),Et.viewport.set(Kt.x,Kt.y,Kt.width,Kt.height),Ke===0&&(X.matrix.copy(Et.matrix),X.matrix.decompose(X.position,X.quaternion,X.scale)),Ye===!0&&X.cameras.push(Et)}let Ie=s.enabledFeatures;if(Ie&&Ie.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&y){u=i.getBinding();let Ke=u.getDepthInformation(Ue[0]);Ke&&Ke.isValid&&Ke.texture&&p.init(Ke,s.renderState)}if(Ie&&Ie.includes("camera-access")&&y){e.state.unbindTexture(),u=i.getBinding();for(let Ke=0;Ke<Ue.length;Ke++){let Vt=Ue[Ke].camera;if(Vt){let Kt=g[Vt];Kt||(Kt=new rl,g[Vt]=Kt);let Et=u.getCameraImage(Vt);Kt.sourceTexture=Et}}}}for(let Ue=0;Ue<A.length;Ue++){let Ye=w[Ue],Ie=A[Ue];Ye!==null&&Ie!==void 0&&Ie.update(Ye,Ce,c||a)}fe&&fe(ne,Ce),Ce.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:Ce}),m=null}let it=new sg;it.setAnimationLoop(Be),this.setAnimationLoop=function(ne){fe=ne},this.dispose=function(){}}},H1=new Qe,pg=new et;pg.set(-1,0,0,0,1,0,0,0,1);function G1(n,e){function t(p,g){p.matrixAutoUpdate===!0&&p.updateMatrix(),g.value.copy(p.matrix)}function i(p,g){g.color.getRGB(p.fogColor.value,qf(n)),g.isFog?(p.fogNear.value=g.near,p.fogFar.value=g.far):g.isFogExp2&&(p.fogDensity.value=g.density)}function s(p,g,_,b,v){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(p,g):g.isMeshLambertMaterial?(r(p,g),g.envMap&&(p.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(p,g),u(p,g)):g.isMeshPhongMaterial?(r(p,g),h(p,g),g.envMap&&(p.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(p,g),f(p,g),g.isMeshPhysicalMaterial&&d(p,g,v)):g.isMeshMatcapMaterial?(r(p,g),m(p,g)):g.isMeshDepthMaterial?r(p,g):g.isMeshDistanceMaterial?(r(p,g),y(p,g)):g.isMeshNormalMaterial?r(p,g):g.isLineBasicMaterial?(a(p,g),g.isLineDashedMaterial&&o(p,g)):g.isPointsMaterial?l(p,g,_,b):g.isSpriteMaterial?c(p,g):g.isShadowMaterial?(p.color.value.copy(g.color),p.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(p,g){p.opacity.value=g.opacity,g.color&&p.diffuse.value.copy(g.color),g.emissive&&p.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(p.map.value=g.map,t(g.map,p.mapTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,t(g.alphaMap,p.alphaMapTransform)),g.bumpMap&&(p.bumpMap.value=g.bumpMap,t(g.bumpMap,p.bumpMapTransform),p.bumpScale.value=g.bumpScale,g.side===Vn&&(p.bumpScale.value*=-1)),g.normalMap&&(p.normalMap.value=g.normalMap,t(g.normalMap,p.normalMapTransform),p.normalScale.value.copy(g.normalScale),g.side===Vn&&p.normalScale.value.negate()),g.displacementMap&&(p.displacementMap.value=g.displacementMap,t(g.displacementMap,p.displacementMapTransform),p.displacementScale.value=g.displacementScale,p.displacementBias.value=g.displacementBias),g.emissiveMap&&(p.emissiveMap.value=g.emissiveMap,t(g.emissiveMap,p.emissiveMapTransform)),g.specularMap&&(p.specularMap.value=g.specularMap,t(g.specularMap,p.specularMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest);let _=e.get(g),b=_.envMap,v=_.envMapRotation;b&&(p.envMap.value=b,p.envMapRotation.value.setFromMatrix4(H1.makeRotationFromEuler(v)).transpose(),b.isCubeTexture&&b.isRenderTargetTexture===!1&&p.envMapRotation.value.premultiply(pg),p.reflectivity.value=g.reflectivity,p.ior.value=g.ior,p.refractionRatio.value=g.refractionRatio),g.lightMap&&(p.lightMap.value=g.lightMap,p.lightMapIntensity.value=g.lightMapIntensity,t(g.lightMap,p.lightMapTransform)),g.aoMap&&(p.aoMap.value=g.aoMap,p.aoMapIntensity.value=g.aoMapIntensity,t(g.aoMap,p.aoMapTransform))}function a(p,g){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,g.map&&(p.map.value=g.map,t(g.map,p.mapTransform))}function o(p,g){p.dashSize.value=g.dashSize,p.totalSize.value=g.dashSize+g.gapSize,p.scale.value=g.scale}function l(p,g,_,b){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,p.size.value=g.size*_,p.scale.value=b*.5,g.map&&(p.map.value=g.map,t(g.map,p.uvTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,t(g.alphaMap,p.alphaMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest)}function c(p,g){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,p.rotation.value=g.rotation,g.map&&(p.map.value=g.map,t(g.map,p.mapTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,t(g.alphaMap,p.alphaMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest)}function h(p,g){p.specular.value.copy(g.specular),p.shininess.value=Math.max(g.shininess,1e-4)}function u(p,g){g.gradientMap&&(p.gradientMap.value=g.gradientMap)}function f(p,g){p.metalness.value=g.metalness,g.metalnessMap&&(p.metalnessMap.value=g.metalnessMap,t(g.metalnessMap,p.metalnessMapTransform)),p.roughness.value=g.roughness,g.roughnessMap&&(p.roughnessMap.value=g.roughnessMap,t(g.roughnessMap,p.roughnessMapTransform)),g.envMap&&(p.envMapIntensity.value=g.envMapIntensity)}function d(p,g,_){p.ior.value=g.ior,g.diffuseRoughness>0&&(p.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(p.diffuseRoughnessMap.value=g.diffuseRoughnessMap,t(g.diffuseRoughnessMap,p.diffuseRoughnessMapTransform))),g.sheen>0&&(p.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),p.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(p.sheenColorMap.value=g.sheenColorMap,t(g.sheenColorMap,p.sheenColorMapTransform)),g.sheenRoughnessMap&&(p.sheenRoughnessMap.value=g.sheenRoughnessMap,t(g.sheenRoughnessMap,p.sheenRoughnessMapTransform))),g.clearcoat>0&&(p.clearcoat.value=g.clearcoat,p.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(p.clearcoatMap.value=g.clearcoatMap,t(g.clearcoatMap,p.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,t(g.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(p.clearcoatNormalMap.value=g.clearcoatNormalMap,t(g.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===Vn&&p.clearcoatNormalScale.value.negate())),g.dispersion>0&&(p.dispersion.value=g.dispersion),g.retroreflectivity>0&&(p.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(p.iridescence.value=g.iridescence,p.iridescenceIOR.value=g.iridescenceIOR,p.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,p.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(p.iridescenceMap.value=g.iridescenceMap,t(g.iridescenceMap,p.iridescenceMapTransform)),g.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=g.iridescenceThicknessMap,t(g.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),g.transmission>0&&(p.transmission.value=g.transmission,p.transmissionSamplerMap.value=_.texture,p.transmissionSamplerSize.value.set(_.width,_.height),g.transmissionMap&&(p.transmissionMap.value=g.transmissionMap,t(g.transmissionMap,p.transmissionMapTransform)),p.thickness.value=g.thickness,g.thicknessMap&&(p.thicknessMap.value=g.thicknessMap,t(g.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=g.attenuationDistance,p.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(p.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(p.anisotropyMap.value=g.anisotropyMap,t(g.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=g.specularIntensity,p.specularColor.value.copy(g.specularColor),g.specularColorMap&&(p.specularColorMap.value=g.specularColorMap,t(g.specularColorMap,p.specularColorMapTransform)),g.specularIntensityMap&&(p.specularIntensityMap.value=g.specularIntensityMap,t(g.specularIntensityMap,p.specularIntensityMapTransform))}function m(p,g){g.matcap&&(p.matcap.value=g.matcap)}function y(p,g){let _=e.get(g).light;p.referencePosition.value.setFromMatrixPosition(_.matrixWorld),p.nearDistance.value=_.shadow.camera.near,p.farDistance.value=_.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function V1(n,e,t,i){let s={},r={};function a(_,b){let v=b.program;i.uniformBlockBinding(_,v,s[_.id])}function o(_,b){let v=s[_.id];v===void 0&&(m(_),v=l(_),s[_.id]=v,_.addEventListener("dispose",p));let A=b.program;i.updateUBOMapping(_,A);let w=e.render.frame;r[_.id]!==w&&(c(_),r[_.id]=w)}function l(_){let b=n.createBuffer(),v=_.__size,A=_.usage;return n.bindBuffer(n.UNIFORM_BUFFER,b),n.bufferData(n.UNIFORM_BUFFER,v,A),n.bindBuffer(n.UNIFORM_BUFFER,null),b}function c(_){let b=s[_.id],v=_.uniforms,A=_.__cache;n.bindBuffer(n.UNIFORM_BUFFER,b);for(let w=0,x=v.length;w<x;w++){let T=v[w];if(Array.isArray(T))for(let I=0,C=T.length;I<C;I++)h(T[I],w,I,A);else h(T,w,0,A)}n.bindBuffer(n.UNIFORM_BUFFER,null)}function h(_,b,v,A){if(f(_,b,v,A)===!0){let w=_.__offset,x=_.value;if(Array.isArray(x)){let T=0;for(let I=0;I<x.length;I++){let C=x[I],U=y(C,!0);u(C,_.__data,T),T+=U.storage/Float32Array.BYTES_PER_ELEMENT}}else u(x,_.__data,0);n.bufferSubData(n.UNIFORM_BUFFER,w,_.__data)}}function u(_,b,v){typeof _=="number"||typeof _=="boolean"?b[v]=_:_.isMatrix3?(b[v]=_.elements[0],b[v+1]=_.elements[1],b[v+2]=_.elements[2],b[v+3]=0,b[v+4]=_.elements[3],b[v+5]=_.elements[4],b[v+6]=_.elements[5],b[v+7]=0,b[v+8]=_.elements[6],b[v+9]=_.elements[7],b[v+10]=_.elements[8],b[v+11]=0):ArrayBuffer.isView(_)?b.set(_.subarray(0,b.length-v),v):_.toArray(b,v)}function f(_,b,v,A){let w=_.value,x=b+"_"+v;if(Array.isArray(w)){A[x]===void 0&&(A[x]=[]);let T=A[x],I=!1;for(let C=0;C<w.length;C++)d(w[C],T,C)===!0&&(I=!0);return I}return d(w,A,x)}function d(_,b,v){if(b[v]===void 0)return typeof _=="number"||typeof _=="boolean"?b[v]=_:ArrayBuffer.isView(_)?b[v]=_.slice():b[v]=_.clone(),!0;{let A=b[v];if(typeof _=="number"||typeof _=="boolean"){if(A!==_)return b[v]=_,!0}else{if(ArrayBuffer.isView(_))return!0;if(A.equals(_)===!1)return A.copy(_),!0}}return!1}function m(_){let b=_.uniforms,v=0,A=16;for(let x=0,T=b.length;x<T;x++){let I=Array.isArray(b[x])?b[x]:[b[x]];for(let C=0,U=I.length;C<U;C++){let B=I[C],X=Array.isArray(B.value)?B.value:[B.value],N=Array.isArray(b[x])||Array.isArray(B.value),$=v;for(let Y=0,me=X.length;Y<me;Y++){let Z=X[Y],le=y(Z,N),fe=v%A,Be=fe%le.boundary,it=fe+Be;v+=Be,it!==0&&A-it<le.storage&&(v+=A-it),Y===0&&($=v),v+=le.storage}let J=B.type==="int"?Int32Array:B.type==="uint"?Uint32Array:Float32Array;B.__data=new J((v-$)/Float32Array.BYTES_PER_ELEMENT),B.__offset=$}}let w=v%A;return w>0&&(v+=A-w),_.__size=v,_.__cache={},this}function y(_,b){let v={boundary:0,storage:0};return typeof _=="number"||typeof _=="boolean"?(v.boundary=4,v.storage=4):_.isVector2?(v.boundary=8,v.storage=8):_.isVector3||_.isColor?(v.boundary=16,v.storage=12):_.isVector4?(v.boundary=16,v.storage=16):_.isMatrix3?(v.boundary=16,v.storage=48):_.isMatrix4?(v.boundary=16,v.storage=64):_.isTexture?He("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(_)?(v.boundary=16,v.storage=_.byteLength):He("WebGLRenderer: Unsupported uniform value type.",_),b===!0&&(v.boundary=16,v.storage=Math.ceil(v.storage/16)*16),v}function p(_){let b=_.target;b.removeEventListener("dispose",p),n.deleteBuffer(s[b.id]),delete s[b.id],delete r[b.id]}function g(){for(let _ in s)n.deleteBuffer(s[_]);s={},r={}}return{bind:a,update:o,dispose:g}}var W1=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),ws=null;function X1(){return ws===null&&(ws=new Za(W1,16,16,Sr,ls),ws.name="DFG_LUT",ws.minFilter=In,ws.magFilter=In,ws.wrapS=Gi,ws.wrapT=Gi,ws.generateMipmaps=!1,ws.needsUpdate=!0),ws}var Yh=class{constructor(e={}){let{canvas:t=C0(),context:i=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:f=!1,outputBufferType:d=Ei}=e;this.isWebGLRenderer=!0;let m;if(i!==null){if(typeof WebGLRenderingContext!="undefined"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");m=i.getContextAttributes().alpha}else m=a;let y=d,p=new Set([hh,ch,lh]),g=new Set([Ei,os,oo,ua,rh,ah]),_=new Uint32Array(4),b=new Int32Array(4),v={textures:[],min:[],max:[],resolution:[]},A=null,w=null,x=[],T=[],I=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Es,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let C=this,U=!1,B=null,X=null,N=null,$=null;this._outputColorSpace=qt;let J=0,Y=0,me=null,Z=-1,le=null,fe=new Xt,Be=new Xt,it=null,ne=new Oe(0),Ce=0,Ue=t.width,Ye=t.height,Ie=1,ot=null,Mn=null,Ke=new Xt(0,0,Ue,Ye),Vt=new Xt(0,0,Ue,Ye),Kt=!1,Et=new Mr,Jn=new kc,An=!1,_i=!1,ln=new Qe,gs=new z,Bn=new Xt,Fi={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Oi=!1;function Bi(){return me===null?Ie:1}let F=i;function ki(E,D){return t.getContext(E,D)}let rn,an,we,Rn,$e,tt,R,S,H,pe,re,_e,Ee,j,ee,ve,L,ie,K,Se,ye,Me,Ge;try{let E={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"187"}`),t.addEventListener("webglcontextlost",We,!1),t.addEventListener("webglcontextrestored",ct,!1),t.addEventListener("webglcontextcreationerror",Ae,!1),F===null){let D="webgl2";if(F=ki(D,E),F===null)throw ki(D)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}dt()}catch(E){throw t.removeEventListener("webglcontextlost",We,!1),t.removeEventListener("webglcontextrestored",ct,!1),t.removeEventListener("webglcontextcreationerror",Ae,!1),je("WebGLRenderer: "+E.message),E}function dt(){rn=new nS(F),rn.init(),ye=new O1(F,rn),an=new Xv(F,rn,e,ye),we=new z1(F,rn),an.reversedDepthBuffer&&f&&we.buffers.depth.setReversed(!0),X=F.createFramebuffer(),N=F.createFramebuffer(),$=F.createFramebuffer(),Rn=new rS(F),$e=new S1,tt=new F1(F,rn,we,$e,an,ye,Rn),R=new tS(C),S=new o_(F),Me=new Vv(F,S),H=new iS(F,S,Rn,Me),pe=new oS(F,H,S,Me,Rn),ie=new aS(F,an,tt),ee=new qv($e),re=new v1(C,R,rn,an,Me,ee),_e=new G1(C,$e),Ee=new E1,j=new I1(rn),L=new Gv(C,R,we,pe,m,l),ve=new U1(C,pe,an),Ge=new V1(F,Rn,an,we),K=new Wv(F,rn,Rn),Se=new sS(F,rn,Rn),Rn.programs=re.programs,C.capabilities=an,C.extensions=rn,C.properties=$e,C.renderLists=Ee,C.shadowMap=ve,C.state=we,C.info=Rn}y!==Ei&&(I=new cS(y,t.width,t.height,o,s,r));let ge=new hd(C,F);this.xr=ge,this.getContext=function(){return F},this.getContextAttributes=function(){return F.getContextAttributes()},this.forceContextLoss=function(){let E=rn.get("WEBGL_lose_context");E&&E.loseContext()},this.forceContextRestore=function(){let E=rn.get("WEBGL_lose_context");E&&E.restoreContext()},this.getPixelRatio=function(){return Ie},this.setPixelRatio=function(E){E!==void 0&&(Ie=E,this.setSize(Ue,Ye,!1))},this.getSize=function(E){return E.set(Ue,Ye)},this.setSize=function(E,D,V=!0){if(ge.isPresenting){He("WebGLRenderer: Can't change size while VR device is presenting.");return}Ue=E,Ye=D,t.width=Math.floor(E*Ie),t.height=Math.floor(D*Ie),V===!0&&(t.style.width=E+"px",t.style.height=D+"px"),I!==null&&I.setSize(t.width,t.height),this.setViewport(0,0,E,D)},this.getDrawingBufferSize=function(E){return E.set(Ue*Ie,Ye*Ie).floor()},this.setDrawingBufferSize=function(E,D,V){Ue=E,Ye=D,Ie=V,t.width=Math.floor(E*V),t.height=Math.floor(D*V),this.setViewport(0,0,E,D)},this.setEffects=function(E){if(y===Ei){je("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(E){for(let D=0;D<E.length;D++)if(E[D].isOutputPass===!0){He("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}I.setEffects(E||[])},this.getCurrentViewport=function(E){return E.copy(fe)},this.getViewport=function(E){return E.copy(Ke)},this.setViewport=function(E,D,V,k){E.isVector4?Ke.set(E.x,E.y,E.z,E.w):Ke.set(E,D,V,k),we.viewport(fe.copy(Ke).multiplyScalar(Bi()).round())},this.getScissor=function(E){return E.copy(Vt)},this.setScissor=function(E,D,V,k){E.isVector4?Vt.set(E.x,E.y,E.z,E.w):Vt.set(E,D,V,k),we.scissor(Be.copy(Vt).multiplyScalar(Bi()).round())},this.getScissorTest=function(){return Kt},this.setScissorTest=function(E){we.setScissorTest(Kt=E)},this.setOpaqueSort=function(E){ot=E},this.setTransparentSort=function(E){Mn=E},this.getClearColor=function(E){return E.copy(L.getClearColor())},this.setClearColor=function(){L.setClearColor(...arguments)},this.getClearAlpha=function(){return L.getClearAlpha()},this.setClearAlpha=function(){L.setClearAlpha(...arguments)},this.clear=function(E=!0,D=!0,V=!0){let k=0;if(E){let G=!1;if(me!==null){let Te=me.texture.format;G=p.has(Te)}if(G){let Te=me.texture.type,Ne=g.has(Te),be=L.getClearColor(),Pe=L.getClearAlpha(),ke=be.r,st=be.g,Tt=be.b;Ne?(_[0]=ke,_[1]=st,_[2]=Tt,_[3]=Pe,F.clearBufferuiv(F.COLOR,0,_)):(b[0]=ke,b[1]=st,b[2]=Tt,b[3]=Pe,F.clearBufferiv(F.COLOR,0,b))}else k|=F.COLOR_BUFFER_BIT}D&&(k|=F.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),V&&(k|=F.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),k!==0&&F.clear(k)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(E){E.setRenderer(this),B=E},this.dispose=function(){t.removeEventListener("webglcontextlost",We,!1),t.removeEventListener("webglcontextrestored",ct,!1),t.removeEventListener("webglcontextcreationerror",Ae,!1),L.dispose(),Ee.dispose(),j.dispose(),tt.dispose(),$e.dispose(),R.dispose(),pe.dispose(),H.dispose(),Me.dispose(),Ge.dispose(),re.dispose(),ge.dispose(),ge.removeEventListener("sessionstart",em),ge.removeEventListener("sessionend",tm),kr.stop()};function We(E){E.preventDefault(),$o("WebGLRenderer: Context Lost."),U=!0}function ct(){$o("WebGLRenderer: Context Restored."),U=!1;let E=Rn.autoReset,D=ve.enabled,V=ve.autoUpdate,k=ve.needsUpdate,G=ve.type;dt(),Rn.autoReset=E,ve.enabled=D,ve.autoUpdate=V,ve.needsUpdate=k,ve.type=G}function Ae(E){je("WebGLRenderer: A WebGL context could not be created. Reason: ",E.statusMessage)}function Wt(E){let D=E.target;D.removeEventListener("dispose",Wt),kn(D)}function kn(E){hr(E),$e.remove(E)}function hr(E){let D=$e.get(E).programs;D!==void 0&&(D.forEach(function(V){re.releaseProgram(V)}),E.isShaderMaterial&&re.releaseShaderCache(E))}this.renderBufferDirect=function(E,D,V,k,G,Te){D===null&&(D=Fi);let Ne=G.isMesh&&G.matrixWorld.determinantAffine()<0,be=ty(E,D,V,k,G);we.setMaterial(k,Ne);let Pe=V.index,ke=1;if(k.wireframe===!0){if(Pe=H.getWireframeAttribute(V),Pe===void 0)return;ke=2}let st=V.drawRange,Tt=V.attributes.position,ze=st.start*ke,wt=(st.start+st.count)*ke;Te!==null&&(ze=Math.max(ze,Te.start*ke),wt=Math.min(wt,(Te.start+Te.count)*ke)),Pe!==null?(ze=Math.max(ze,0),wt=Math.min(wt,Pe.count)):Tt!=null&&(ze=Math.max(ze,0),wt=Math.min(wt,Tt.count));let vn=wt-ze;if(vn<0||vn===1/0)return;Me.setup(G,k,be,V,Pe);let jt,Zt=K;if(Pe!==null&&(jt=S.get(Pe),Zt=Se,Zt.setIndex(jt)),G.isMesh)k.wireframe===!0?(we.setLineWidth(k.wireframeLinewidth*Bi()),Zt.setMode(F.LINES)):Zt.setMode(F.TRIANGLES);else if(G.isLine){let ii=k.linewidth;ii===void 0&&(ii=1),we.setLineWidth(ii*Bi()),G.isLineSegments?Zt.setMode(F.LINES):G.isLineLoop?Zt.setMode(F.LINE_LOOP):Zt.setMode(F.LINE_STRIP)}else G.isPoints?Zt.setMode(F.POINTS):G.isSprite&&Zt.setMode(F.TRIANGLES);if(G.isBatchedMesh)if(rn.get("WEBGL_multi_draw"))Zt.renderMultiDraw(G._multiDrawStarts,G._multiDrawCounts,G._multiDrawCount);else{let ii=G._multiDrawStarts,Fe=G._multiDrawCounts,ui=G._multiDrawCount,Ut=Pe?S.get(Pe).bytesPerElement:1,Hr=$e.get(k).currentProgram.getUniforms();for(let si=0;si<ui;si++)Hr.setValue(F,"_gl_DrawID",si),Zt.render(ii[si]/Ut,Fe[si])}else if(G.isInstancedMesh)Zt.renderInstances(ze,vn,G.count);else if(V.isInstancedBufferGeometry){let ii=V._maxInstanceCount!==void 0?V._maxInstanceCount:1/0,Fe=Math.min(V.instanceCount,ii);Zt.renderInstances(ze,vn,Fe)}else Zt.render(ze,vn)};function Qp(E,D,V,k){B!==null&&E.isNodeMaterial&&B.setObject(k,E),An===!0&&ee.setState(E,V,!1),E.transparent===!0&&E.side===Ln&&E.forceSinglePass===!1?(E.side=Vn,E.needsUpdate=!0,Uo(E,D,k),E.side=bs,E.needsUpdate=!0,Uo(E,D,k),E.side=Ln):Uo(E,D,k)}this.compile=function(E,D,V=null){V===null&&(V=E),B!==null&&B.renderStart(E,D,V),w=j.get(V),w.init(D),T.push(w),V.traverseVisible(function(G){G.isLight&&G.layers.test(D.layers)&&(w.pushLight(G),G.castShadow&&w.pushShadow(G))}),E!==V&&E.traverseVisible(function(G){G.isLight&&G.layers.test(D.layers)&&(w.pushLight(G),G.castShadow&&w.pushShadow(G))}),w.setupLights(),B!==null&&B.updateLights(w.state.lightsArray),_i=this.localClippingEnabled,An=ee.init(this.clippingPlanes,_i),An===!0&&ee.setGlobalState(this.clippingPlanes,D),B!==null&&ve.render(w.state.shadowsArray,V,D);let k=new Set;return E.traverse(function(G){if(!(G.isMesh||G.isPoints||G.isLine||G.isSprite))return;let Te=G.material;if(Te)if(Array.isArray(Te))for(let Ne=0;Ne<Te.length;Ne++){let be=Te[Ne];Qp(be,V,D,G),k.add(be)}else Qp(Te,V,D,G),k.add(Te)}),w=T.pop(),B!==null&&B.renderEnd(),k},this.compileAsync=function(E,D,V=null){let k=this.compile(E,D,V);return new Promise(G=>{function Te(){if(k.forEach(function(Ne){let Pe=$e.get(Ne).currentProgram;(Pe===void 0||Pe.isReady())&&k.delete(Ne)}),k.size===0){G(E);return}setTimeout(Te,10)}rn.get("KHR_parallel_shader_compile")!==null?Te():setTimeout(Te,10)})};let Lu=null;function Qx(E){Lu&&Lu(E)}function em(){kr.stop()}function tm(){kr.start()}let kr=new sg;kr.setAnimationLoop(Qx),typeof self!="undefined"&&kr.setContext(self),this.setAnimationLoop=function(E){Lu=E,ge.setAnimationLoop(E),E===null?kr.stop():kr.start()},ge.addEventListener("sessionstart",em),ge.addEventListener("sessionend",tm),this.render=function(E,D){if(D!==void 0&&D.isCamera!==!0){je("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(U===!0)return;B!==null&&B.renderStart(E,D);let V=ge.enabled===!0&&ge.isPresenting===!0,k=I!==null&&(me===null||V)&&I.begin(C,me);if(E.matrixWorldAutoUpdate===!0&&E.updateMatrixWorld(),D.parent===null&&D.matrixWorldAutoUpdate===!0&&D.updateMatrixWorld(),ge.enabled===!0&&ge.isPresenting===!0&&(I===null||I.isCompositing()===!1)&&(ge.cameraAutoUpdate===!0&&ge.updateCamera(D),D=ge.getCamera()),E.isScene===!0&&E.onBeforeRender(C,E,D,me),w=j.get(E,T.length),w.init(D),w.state.textureUnits=tt.getTextureUnits(),T.push(w),ln.multiplyMatrices(D.projectionMatrix,D.matrixWorldInverse),D.isArrayCamera?Jn.setFromArrayCamera(D):Et.setFromProjectionMatrix(ln,Vi,D.reversedDepth),_i=this.localClippingEnabled,An=ee.init(this.clippingPlanes,_i),A=Ee.get(E,x.length),A.init(),x.push(A),this.info.render.frame++,ge.enabled===!0&&ge.isPresenting===!0){let Ne=C.xr.getDepthSensingMesh();Ne!==null&&Nu(Ne,D,-1/0,C.sortObjects)}Nu(E,D,0,C.sortObjects),A.finish(),B!==null&&B.updateLights(w.state.lightsArray),C.sortObjects===!0&&A.sort(ot,Mn),Oi=ge.enabled===!1||ge.isPresenting===!1||ge.hasDepthSensing()===!1,Oi&&L.addToRenderList(A,E),this.info.autoReset===!0&&this.info.reset(),An===!0&&ee.beginShadows();let G=w.state.shadowsArray;if(ve.render(G,E,D),An===!0&&ee.endShadows(),(k&&I.hasRenderPass())===!1){let Ne=A.opaque,be=A.transmissive;if(w.setupLights(),D.isArrayCamera){let Pe=D.cameras;if(be.length>0)for(let ke=0,st=Pe.length;ke<st;ke++){let Tt=Pe[ke];im(Ne,be,E,Tt)}Oi&&L.render(E);for(let ke=0,st=Pe.length;ke<st;ke++){let Tt=Pe[ke];nm(A,E,Tt,Tt.viewport)}}else be.length>0&&im(Ne,be,E,D),Oi&&L.render(E),nm(A,E,D)}me!==null&&Y===0&&(tt.updateMultisampleRenderTarget(me),tt.updateRenderTargetMipmap(me)),k&&I.end(C),E.isScene===!0&&E.onAfterRender(C,E,D),Me.resetDefaultState(),Z=-1,le=null,T.pop(),T.length>0?(w=T[T.length-1],tt.setTextureUnits(w.state.textureUnits),An===!0&&ee.setGlobalState(C.clippingPlanes,w.state.camera)):w=null,x.pop(),x.length>0?A=x[x.length-1]:A=null,B!==null&&B.renderEnd()};function Nu(E,D,V,k){if(E.visible===!1)return;if(E.layers.test(D.layers)){if(E.isGroup)V=E.renderOrder;else if(E.isLOD)E.autoUpdate===!0&&E.update(D);else if(E.isLight)w.pushLight(E),E.castShadow&&w.pushShadow(E);else if(E.isSprite){let Ne=D.isArrayCamera?Jn:Et;if(!E.frustumCulled||E.intersectsFrustum(Ne)){k&&Bn.setFromMatrixPosition(E.matrixWorld).applyMatrix4(ln);let be=pe.update(E),Pe=E.material;Pe.visible&&A.push(E,be,Pe,V,Bn.z,null,D)}}else if(E.isMesh||E.isLine||E.isPoints){let Ne=D.isArrayCamera?Jn:Et;if(!E.frustumCulled||E.intersectsFrustum(Ne)){let be=pe.update(E),Pe=E.material;if(k&&(E.boundingSphere!==void 0?(E.boundingSphere===null&&E.computeBoundingSphere(),Bn.copy(E.boundingSphere.center)):(be.boundingSphere===null&&be.computeBoundingSphere(),Bn.copy(be.boundingSphere.center)),Bn.applyMatrix4(E.matrixWorld).applyMatrix4(ln)),Array.isArray(Pe)){let ke=be.groups;for(let st=0,Tt=ke.length;st<Tt;st++){let ze=ke[st],wt=Pe[ze.materialIndex];wt&&wt.visible&&A.push(E,be,wt,V,Bn.z,ze,D)}}else Pe.visible&&A.push(E,be,Pe,V,Bn.z,null,D)}}}let Te=E.children;for(let Ne=0,be=Te.length;Ne<be;Ne++)Nu(Te[Ne],D,V,k)}function nm(E,D,V,k){let{opaque:G,transmissive:Te,transparent:Ne}=E;w.setupLightsView(V),An===!0&&ee.setGlobalState(C.clippingPlanes,V),k&&we.viewport(fe.copy(k)),G.length>0&&tc(G,D,V),Te.length>0&&tc(Te,D,V),Ne.length>0&&tc(Ne,D,V),we.buffers.depth.setTest(!0),we.buffers.depth.setMask(!0),we.buffers.color.setMask(!0),we.setPolygonOffset(!1)}function im(E,D,V,k){if((V.isScene===!0?V.overrideMaterial:null)!==null)return;if(w.state.transmissionRenderTarget[k.id]===void 0){let ze=rn.has("EXT_color_buffer_half_float")||rn.has("EXT_color_buffer_float");w.state.transmissionRenderTarget[k.id]=new Pi(1,1,{generateMipmaps:!0,type:ze?ls:Ei,minFilter:Xi,samples:Math.max(4,an.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:mt.workingColorSpace})}let Te=w.state.transmissionRenderTarget[k.id],Ne=k.viewport||fe;Te.setSize(Ne.z*C.transmissionResolutionScale,Ne.w*C.transmissionResolutionScale);let be=C.getRenderTarget(),Pe=C.getActiveCubeFace(),ke=C.getActiveMipmapLevel();C.setRenderTarget(Te),C.getClearColor(ne),Ce=C.getClearAlpha(),Ce<1&&C.setClearColor(16777215,.5),C.clear(),Oi&&L.render(V);let st=C.toneMapping;C.toneMapping=Es;let Tt=k.viewport;if(k.viewport!==void 0&&(k.viewport=void 0),w.setupLightsView(k),An===!0&&ee.setGlobalState(C.clippingPlanes,k),tc(E,V,k),tt.updateMultisampleRenderTarget(Te),tt.updateRenderTargetMipmap(Te),rn.has("WEBGL_multisampled_render_to_texture")===!1){let ze=!1;for(let wt=0,vn=D.length;wt<vn;wt++){let jt=D[wt],{object:Zt,geometry:ii,material:Fe,group:ui}=jt;if(Fe.side===Ln&&Zt.layers.test(k.layers)){let Ut=Fe.side;Fe.side=Vn,Fe.needsUpdate=!0,sm(Zt,V,k,ii,Fe,ui),Fe.side=Ut,Fe.needsUpdate=!0,ze=!0}}ze===!0&&(tt.updateMultisampleRenderTarget(Te),tt.updateRenderTargetMipmap(Te))}C.setRenderTarget(be,Pe,ke),C.setClearColor(ne,Ce),Tt!==void 0&&(k.viewport=Tt),C.toneMapping=st}function tc(E,D,V){let k=D.isScene===!0?D.overrideMaterial:null;for(let G=0,Te=E.length;G<Te;G++){let Ne=E[G],{object:be,geometry:Pe,group:ke}=Ne,st=Ne.material;st.allowOverride===!0&&k!==null&&(st=k),be.layers.test(V.layers)&&sm(be,D,V,Pe,st,ke)}}function sm(E,D,V,k,G,Te){B!==null&&G.isNodeMaterial&&B.setObject(E,G),E.onBeforeRender(C,D,V,k,G,Te),E.modelViewMatrix.multiplyMatrices(V.matrixWorldInverse,E.matrixWorld),E.normalMatrix.getNormalMatrix(E.modelViewMatrix),G.onBeforeRender(C,D,V,k,E,Te),G.transparent===!0&&G.side===Ln&&G.forceSinglePass===!1?(G.side=Vn,G.needsUpdate=!0,C.renderBufferDirect(V,D,k,G,E,Te),G.side=bs,G.needsUpdate=!0,C.renderBufferDirect(V,D,k,G,E,Te),G.side=Ln):C.renderBufferDirect(V,D,k,G,E,Te),E.onAfterRender(C,D,V,k,G,Te)}function rm(E){let D=0;for(let V of E)V.texture!==null&&D++;return D}function Uo(E,D,V){D.isScene!==!0&&(D=Fi);let k=$e.get(E),G=w.state.lights,Te=w.state.shadowsArray,Ne=G.state.version,be=re.getParameters(E,G.state,Te,D,V,w.state.lightProbeGridArray),Pe=re.getProgramCacheKey(be),ke=k.programs;k.environment=E.isMeshStandardMaterial||E.isMeshLambertMaterial||E.isMeshPhongMaterial?D.environment:null,k.fog=D.fog;let st=E.isMeshStandardMaterial||E.isMeshLambertMaterial&&!E.envMap||E.isMeshPhongMaterial&&!E.envMap;k.envMap=R.get(E.envMap||k.environment,st),k.envMapRotation=k.environment!==null&&E.envMap===null?D.environmentRotation:E.envMapRotation,ke===void 0&&(E.addEventListener("dispose",Wt),ke=new Map,k.programs=ke,k.programVariants=new Map);let Tt=ke.get(Pe);if(Tt!==void 0){if(k.currentProgram===Tt&&k.lightsStateVersion===Ne)return om(E,be),Tt}else be.uniforms=re.getUniforms(E),B!==null&&E.isNodeMaterial&&B.build(E,V,be),E.onBeforeCompile(be,C),Tt=re.acquireProgram(be,Pe),ke.set(Pe,Tt),k.uniforms=be.uniforms;let ze=k.uniforms;return(!E.isShaderMaterial&&!E.isRawShaderMaterial||E.clipping===!0)&&(ze.clippingPlanes=ee.uniform),om(E,be),k.needsLights=iy(E),k.lightsStateVersion=Ne,k.needsLights&&(ze.ambientLightColor.value=G.state.ambient,ze.lightProbe.value=G.state.probe,ze.sunLights.value=G.state.sun,ze.sunLightShadows.value=G.state.sunShadow,ze.directionalLights.value=G.state.directional,ze.directionalLightShadows.value=G.state.directionalShadow,ze.spotLights.value=G.state.spot,ze.spotLightShadows.value=G.state.spotShadow,ze.rectAreaLights.value=G.state.rectArea,ze.ltc_1.value=G.state.rectAreaLTC1,ze.ltc_2.value=G.state.rectAreaLTC2,ze.pointLights.value=G.state.point,ze.pointLightShadows.value=G.state.pointShadow,ze.hemisphereLights.value=G.state.hemi,ze.sunShadowMatrix.value=G.state.sunShadowMatrix,ze.sunShadowCascade.value=G.state.sunShadowCascade,ze.directionalShadowMatrix.value=G.state.directionalShadowMatrix,ze.spotLightMatrix.value=G.state.spotLightMatrix,ze.spotLightMap.value=G.state.spotLightMap,ze.pointShadowMatrix.value=G.state.pointShadowMatrix),k.numLightProbeGrids=rm(w.state.lightProbeGridArray),k.currentProgram=Tt,k.uniformsList=null,Tt}function ey(E,D,V,k,G){let Te=$e.get(E),Ne=Te.currentProgram.id+","+k+","+G,be=Te.programVariants.get(Ne);return be===void 0?(be=Uo(E,D,V),Te.programVariants.set(Ne,be)):(Te.currentProgram=be,Te.uniformsList=null,Te.outputColorSpace=k,Te.toneMapping=G),be}function am(E){if(E.uniformsList===null){let D=E.currentProgram.getUniforms();E.uniformsList=co.seqWithValue(D.seq,E.uniforms)}return E.uniformsList}function om(E,D){let V=$e.get(E);V.outputColorSpace=D.outputColorSpace,V.batching=D.batching,V.batchingColor=D.batchingColor,V.instancing=D.instancing,V.instancingColor=D.instancingColor,V.instancingMorph=D.instancingMorph,V.skinning=D.skinning,V.morphTargets=D.morphTargets,V.morphNormals=D.morphNormals,V.morphColors=D.morphColors,V.morphTargetsCount=D.morphTargetsCount,V.numClippingPlanes=D.numClippingPlanes,V.numIntersection=D.numClipIntersection,V.vertexAlphas=D.vertexAlphas,V.vertexTangents=D.vertexTangents,V.toneMapping=D.toneMapping}function ty(E,D,V,k,G){D.isScene!==!0&&(D=Fi),tt.resetTextureUnits();let Te=D.fog,Ne=k.isMeshStandardMaterial||k.isMeshLambertMaterial||k.isMeshPhongMaterial?D.environment:null,be=me===null?C.outputColorSpace:me.isXRRenderTarget===!0?me.texture.colorSpace:mt.workingColorSpace,Pe=k.isMeshStandardMaterial||k.isMeshLambertMaterial&&!k.envMap||k.isMeshPhongMaterial&&!k.envMap,ke=R.get(k.envMap||Ne,Pe),st=k.vertexColors===!0&&!!V.attributes.color&&V.attributes.color.itemSize===4,Tt=!!V.attributes.tangent&&(!!k.normalMap||k.anisotropy>0),ze=!!V.morphAttributes.position,wt=!!V.morphAttributes.normal,vn=!!V.morphAttributes.color,jt=Es;k.toneMapped&&(me===null||me.isXRRenderTarget===!0)&&(jt=C.toneMapping);let Zt=V.morphAttributes.position||V.morphAttributes.normal||V.morphAttributes.color,ii=Zt!==void 0?Zt.length:0,Fe=$e.get(k),ui=w.state.lights;if(An===!0&&(_i===!0||E!==le)){let cn=E===le&&k.id===Z;ee.setState(k,E,cn)}let Ut=!1,Hr=!1;k.version===Fe.__version?Fe.needsLights&&Fe.lightsStateVersion!==ui.state.version||G.isBatchedMesh&&Fe.batching===!1||!G.isBatchedMesh&&Fe.batching===!0||G.isBatchedMesh&&Fe.batchingColor===!0&&G._colorsTexture===null||G.isBatchedMesh&&Fe.batchingColor===!1&&G._colorsTexture!==null||G.isInstancedMesh&&Fe.instancing===!1||!G.isInstancedMesh&&Fe.instancing===!0||G.isSkinnedMesh&&Fe.skinning===!1||!G.isSkinnedMesh&&Fe.skinning===!0||G.isInstancedMesh&&Fe.instancingColor===!0&&G.instanceColor===null||G.isInstancedMesh&&Fe.instancingColor===!1&&G.instanceColor!==null||G.isInstancedMesh&&Fe.instancingMorph===!0&&G.morphTexture===null||G.isInstancedMesh&&Fe.instancingMorph===!1&&G.morphTexture!==null||Fe.envMap!==ke||k.fog===!0&&Fe.fog!==Te||Fe.numClippingPlanes!==void 0&&(Fe.numClippingPlanes!==ee.numPlanes||Fe.numIntersection!==ee.numIntersection)||Fe.vertexAlphas!==st||Fe.vertexTangents!==Tt||Fe.morphTargets!==ze||Fe.morphNormals!==wt||Fe.morphColors!==vn||Fe.morphTargetsCount!==ii||Fe.numLightProbeGrids!==rm(w.state.lightProbeGridArray)?Ut=!0:(Fe.outputColorSpace!==be||Fe.toneMapping!==jt)&&(Hr=!0):(Ut=!0,Fe.__version=k.version);let si=Fe.currentProgram;(Ut===!0||Hr===!0)&&(si=Hr===!0?ey(k,D,G,be,jt):Uo(k,D,G),B&&k.isNodeMaterial&&B.onUpdateProgram(k,si,Fe));let nc=!1,ur=!1,Gr=!1,Lt=si.getUniforms(),jn=Fe.uniforms;if(we.useProgram(si.program)&&(nc=!0,ur=!0,Gr=!0),k.id!==Z&&(Z=k.id,ur=!0),nc||le!==E){we.buffers.depth.getReversed()&&E.reversedDepth!==!0&&(E._reversedDepth=!0,E.updateProjectionMatrix()),Lt.setValue(F,"projectionMatrix",E.projectionMatrix),Lt.setValue(F,"viewMatrix",E.matrixWorldInverse);let Hn=Lt.map.cameraPosition;Hn!==void 0&&Hn.setValue(F,gs.setFromMatrixPosition(E.matrixWorld)),an.logarithmicDepthBuffer&&Lt.setValue(F,"logDepthBufFC",2/(Math.log(E.far+1)/Math.LN2)),(k.isMeshPhongMaterial||k.isMeshToonMaterial||k.isMeshLambertMaterial||k.isMeshBasicMaterial||k.isMeshStandardMaterial||k.isShaderMaterial)&&Lt.setValue(F,"isOrthographic",E.isOrthographicCamera===!0),le!==E&&(le=E,ur=!0,Gr=!0)}if(Fe.needsLights&&(ui.state.sunShadowMap.length>0&&Lt.setValue(F,"sunShadowMap",ui.state.sunShadowMap,tt),ui.state.directionalShadowMap.length>0&&Lt.setValue(F,"directionalShadowMap",ui.state.directionalShadowMap,tt),ui.state.spotShadowMap.length>0&&Lt.setValue(F,"spotShadowMap",ui.state.spotShadowMap,tt),ui.state.pointShadowMap.length>0&&Lt.setValue(F,"pointShadowMap",ui.state.pointShadowMap,tt)),G.isSkinnedMesh){Lt.setOptional(F,G,"bindMatrix"),Lt.setOptional(F,G,"bindMatrixInverse");let cn=G.skeleton;cn&&(cn.boneTexture===null&&cn.computeBoneTexture(),Lt.setValue(F,"boneTexture",cn.boneTexture,tt))}G.isBatchedMesh&&(Lt.setOptional(F,G,"batchingTexture"),Lt.setValue(F,"batchingTexture",G._matricesTexture,tt),Lt.setOptional(F,G,"batchingIdTexture"),Lt.setValue(F,"batchingIdTexture",G._indirectTexture,tt),Lt.setOptional(F,G,"batchingColorTexture"),G._colorsTexture!==null&&Lt.setValue(F,"batchingColorTexture",G._colorsTexture,tt));let Qi=V.morphAttributes;if((Qi.position!==void 0||Qi.normal!==void 0||Qi.color!==void 0)&&ie.update(G,V,si),(ur||Fe.receiveShadow!==G.receiveShadow)&&(Fe.receiveShadow=G.receiveShadow,Lt.setValue(F,"receiveShadow",G.receiveShadow)),(k.isMeshStandardMaterial||k.isMeshLambertMaterial||k.isMeshPhongMaterial)&&k.envMap===null&&D.environment!==null&&(jn.envMapIntensity.value=D.environmentIntensity),jn.dfgLUT!==void 0&&(jn.dfgLUT.value=X1()),ur){if(Lt.setValue(F,"toneMappingExposure",C.toneMappingExposure),Fe.needsLights&&ny(jn,Gr),Te&&k.fog===!0&&_e.refreshFogUniforms(jn,Te),_e.refreshMaterialUniforms(jn,k,Ie,Ye,w.state.transmissionRenderTarget[E.id]),Fe.needsLights&&Fe.numLightProbeGrids>0){let cn=v,Hn=0;for(let zs of w.state.lightProbeGridArray)zs.texture!==null&&(cn.textures[Hn]=zs.texture,cn.min[Hn]=zs.boundingBox.min,cn.max[Hn]=zs.boundingBox.max,cn.resolution[Hn]=zs.resolution,Hn++);for(let zs in cn)cn[zs].length=Hn;jn.probesSH.value=cn.textures,jn.probesMin.value=cn.min,jn.probesMax.value=cn.max,jn.probesResolution.value=cn.resolution}co.upload(F,am(Fe),jn,tt)}if(k.isShaderMaterial&&k.uniformsNeedUpdate===!0&&(co.upload(F,am(Fe),jn,tt),k.uniformsNeedUpdate=!1),k.isSpriteMaterial&&Lt.setValue(F,"center",G.center),Lt.setValue(F,"modelViewMatrix",G.modelViewMatrix),Lt.setValue(F,"normalMatrix",G.normalMatrix),Lt.setValue(F,"modelMatrix",G.matrixWorld),k.uniformsGroups!==void 0){let cn=k.uniformsGroups;for(let Hn=0,zs=cn.length;Hn<zs;Hn++){let cm=cn[Hn];Ge.update(cm,si),Ge.bind(cm,si)}}return si}function ny(E,D){E.ambientLightColor.needsUpdate=D,E.lightProbe.needsUpdate=D,E.sunLights.needsUpdate=D,E.sunLightShadows.needsUpdate=D,E.directionalLights.needsUpdate=D,E.directionalLightShadows.needsUpdate=D,E.pointLights.needsUpdate=D,E.pointLightShadows.needsUpdate=D,E.spotLights.needsUpdate=D,E.spotLightShadows.needsUpdate=D,E.rectAreaLights.needsUpdate=D,E.hemisphereLights.needsUpdate=D}function iy(E){return E.isMeshLambertMaterial||E.isMeshToonMaterial||E.isMeshPhongMaterial||E.isMeshStandardMaterial||E.isShadowMaterial||E.isShaderMaterial&&E.lights===!0}this.getActiveCubeFace=function(){return J},this.getActiveMipmapLevel=function(){return Y},this.getRenderTarget=function(){return me},this.setRenderTargetTextures=function(E,D,V){let k=$e.get(E);k.__autoAllocateDepthBuffer=E.resolveDepthBuffer===!1,k.__autoAllocateDepthBuffer===!1&&(k.__useRenderToTexture=!1),$e.get(E.texture).__webglTexture=D,$e.get(E.depthTexture).__webglTexture=k.__autoAllocateDepthBuffer?void 0:V,k.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(E,D){let V=$e.get(E);V.__webglFramebuffer=D,V.__useDefaultFramebuffer=D===void 0},this.setRenderTarget=function(E,D=0,V=0){me=E,J=D,Y=V;let k=null,G=!1,Te=!1;if(E){let be=$e.get(E);if(be.__useDefaultFramebuffer!==void 0){we.bindFramebuffer(F.FRAMEBUFFER,be.__webglFramebuffer),fe.copy(E.viewport),Be.copy(E.scissor),it=E.scissorTest,we.viewport(fe),we.scissor(Be),we.setScissorTest(it),Z=-1;return}else if(be.__webglFramebuffer===void 0)tt.setupRenderTarget(E);else if(be.__hasExternalTextures)tt.rebindTextures(E,$e.get(E.texture).__webglTexture,$e.get(E.depthTexture).__webglTexture);else if(E.depthBuffer){let st=E.depthTexture;if(be.__boundDepthTexture!==st){if(st!==null&&$e.has(st)&&(E.width!==st.image.width||E.height!==st.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");tt.setupDepthRenderbuffer(E)}}let Pe=E.texture;(Pe.isData3DTexture||Pe.isDataArrayTexture||Pe.isCompressedArrayTexture)&&(Te=!0);let ke=$e.get(E).__webglFramebuffer;E.isWebGLCubeRenderTarget?(Array.isArray(ke[D])?k=ke[D][V]:k=ke[D],G=!0):E.samples>0&&tt.useMultisampledRTT(E)===!1?k=$e.get(E).__webglMultisampledFramebuffer:Array.isArray(ke)?k=ke[V]:k=ke,fe.copy(E.viewport),Be.copy(E.scissor),it=E.scissorTest}else fe.copy(Ke).multiplyScalar(Ie).floor(),Be.copy(Vt).multiplyScalar(Ie).floor(),it=Kt;if(V!==0&&(k=X),we.bindFramebuffer(F.FRAMEBUFFER,k)&&we.drawBuffers(E,k),we.viewport(fe),we.scissor(Be),we.setScissorTest(it),G){let be=$e.get(E.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_CUBE_MAP_POSITIVE_X+D,be.__webglTexture,V)}else if(Te){let be=D;for(let Pe=0;Pe<E.textures.length;Pe++){let ke=$e.get(E.textures[Pe]);F.framebufferTextureLayer(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0+Pe,ke.__webglTexture,V,be)}}else if(E!==null&&V!==0){let be=$e.get(E.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,be.__webglTexture,V)}Z=-1};function lm(E){let D=$e.get(E);return(D.__readFormat!==E.format||D.__readType!==E.type)&&(D.__readFormat=E.format,D.__readType=E.type,D.__formatReadable=an.textureFormatReadable(E.format),D.__typeReadable=an.textureTypeReadable(E.type)),D}this.readRenderTargetPixels=function(E,D,V,k,G,Te,Ne,be=0){if(!(E&&E.isWebGLRenderTarget)){je("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Pe=$e.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&Ne!==void 0&&(Pe=Pe[Ne],Array.isArray(Pe)&&(Pe=Pe[0])),Pe){we.bindFramebuffer(F.FRAMEBUFFER,Pe);try{let ke=E.textures[be],st=ke.format,Tt=ke.type;E.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+be);let ze=lm(ke);if(ze.__formatReadable===!1){je("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(ze.__typeReadable===!1){je("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}D>=0&&D<=E.width-k&&V>=0&&V<=E.height-G&&F.readPixels(D,V,k,G,ye.convert(st),ye.convert(Tt),Te)}finally{let ke=me!==null?$e.get(me).__webglFramebuffer:null;we.bindFramebuffer(F.FRAMEBUFFER,ke)}}},this.readRenderTargetPixelsAsync=async function(E,D,V,k,G,Te,Ne,be=0){if(!(E&&E.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Pe=$e.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&Ne!==void 0&&(Pe=Pe[Ne],Array.isArray(Pe)&&(Pe=Pe[0])),Pe)if(D>=0&&D<=E.width-k&&V>=0&&V<=E.height-G){we.bindFramebuffer(F.FRAMEBUFFER,Pe);let ke=E.textures[be],st=ke.format,Tt=ke.type;E.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+be);let ze=lm(ke);if(ze.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(ze.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let wt=F.createBuffer();F.bindBuffer(F.PIXEL_PACK_BUFFER,wt),F.bufferData(F.PIXEL_PACK_BUFFER,Te.byteLength,F.STREAM_READ),F.readPixels(D,V,k,G,ye.convert(st),ye.convert(Tt),0),F.bindBuffer(F.PIXEL_PACK_BUFFER,null);let vn=me!==null?$e.get(me).__webglFramebuffer:null;we.bindFramebuffer(F.FRAMEBUFFER,vn);let jt=F.fenceSync(F.SYNC_GPU_COMMANDS_COMPLETE,0);return F.flush(),await P0(F,jt,4),F.bindBuffer(F.PIXEL_PACK_BUFFER,wt),F.getBufferSubData(F.PIXEL_PACK_BUFFER,0,Te),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),F.deleteBuffer(wt),F.deleteSync(jt),Te}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(E,D=null,V=0){let k=Math.pow(2,-V),G=Math.floor(E.image.width*k),Te=Math.floor(E.image.height*k),Ne=D!==null?D.x:0,be=D!==null?D.y:0;tt.setTexture2D(E,0),F.copyTexSubImage2D(F.TEXTURE_2D,V,0,0,Ne,be,G,Te),we.unbindTexture()},this.copyTextureToTexture=function(E,D,V=null,k=null,G=0,Te=0){let Ne,be,Pe,ke,st,Tt,ze,wt,vn,jt=E.isCompressedTexture?E.mipmaps[Te]:E.image;if(V!==null)Ne=V.max.x-V.min.x,be=V.max.y-V.min.y,Pe=V.isBox3?V.max.z-V.min.z:1,ke=V.min.x,st=V.min.y,Tt=V.isBox3?V.min.z:0;else{let Lt=Math.pow(2,-G);Ne=Math.floor(jt.width*Lt),be=Math.floor(jt.height*Lt),E.isDataArrayTexture?Pe=jt.depth:E.isData3DTexture?Pe=Math.floor(jt.depth*Lt):Pe=1,ke=0,st=0,Tt=0}k!==null?(ze=k.x,wt=k.y,vn=k.z):(ze=0,wt=0,vn=0);let Zt=ye.convert(D.format),ii=ye.convert(D.type),Fe;D.isData3DTexture?(tt.setTexture3D(D,0),Fe=F.TEXTURE_3D):D.isDataArrayTexture||D.isCompressedArrayTexture?(tt.setTexture2DArray(D,0),Fe=F.TEXTURE_2D_ARRAY):(tt.setTexture2D(D,0),Fe=F.TEXTURE_2D),we.activeTexture(F.TEXTURE0),we.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,D.flipY),we.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,D.premultiplyAlpha),we.pixelStorei(F.UNPACK_ALIGNMENT,D.unpackAlignment);let ui=we.getParameter(F.UNPACK_ROW_LENGTH),Ut=we.getParameter(F.UNPACK_IMAGE_HEIGHT),Hr=we.getParameter(F.UNPACK_SKIP_PIXELS),si=we.getParameter(F.UNPACK_SKIP_ROWS),nc=we.getParameter(F.UNPACK_SKIP_IMAGES);we.pixelStorei(F.UNPACK_ROW_LENGTH,jt.width),we.pixelStorei(F.UNPACK_IMAGE_HEIGHT,jt.height),we.pixelStorei(F.UNPACK_SKIP_PIXELS,ke),we.pixelStorei(F.UNPACK_SKIP_ROWS,st),we.pixelStorei(F.UNPACK_SKIP_IMAGES,Tt);let ur=E.isDataArrayTexture||E.isData3DTexture,Gr=D.isDataArrayTexture||D.isData3DTexture;if(E.isDepthTexture){let Lt=$e.get(E),jn=$e.get(D),Qi=$e.get(Lt.__renderTarget),cn=$e.get(jn.__renderTarget);we.bindFramebuffer(F.READ_FRAMEBUFFER,Qi.__webglFramebuffer),we.bindFramebuffer(F.DRAW_FRAMEBUFFER,cn.__webglFramebuffer);for(let Hn=0;Hn<Pe;Hn++)ur&&(F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,$e.get(E).__webglTexture,G,Tt+Hn),F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,$e.get(D).__webglTexture,Te,vn+Hn)),F.blitFramebuffer(ke,st,ke+Ne,st+be,ze,wt,ze+Ne,wt+be,F.DEPTH_BUFFER_BIT,F.NEAREST);we.bindFramebuffer(F.READ_FRAMEBUFFER,null),we.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else if(G!==0||E.isRenderTargetTexture||$e.has(E)){let Lt=$e.get(E),jn=$e.get(D);we.bindFramebuffer(F.READ_FRAMEBUFFER,N),we.bindFramebuffer(F.DRAW_FRAMEBUFFER,$);for(let Qi=0;Qi<Pe;Qi++)ur?F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Lt.__webglTexture,G,Tt+Qi):F.framebufferTexture2D(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,Lt.__webglTexture,G),Gr?F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,jn.__webglTexture,Te,vn+Qi):F.framebufferTexture2D(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,jn.__webglTexture,Te),G!==0?F.blitFramebuffer(ke,st,ke+Ne,st+be,ze,wt,ze+Ne,wt+be,F.COLOR_BUFFER_BIT,F.NEAREST):Gr?F.copyTexSubImage3D(Fe,Te,ze,wt,vn+Qi,ke,st,Ne,be):F.copyTexSubImage2D(Fe,Te,ze,wt,ke,st,Ne,be);we.bindFramebuffer(F.READ_FRAMEBUFFER,null),we.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else Gr?E.isDataTexture||E.isData3DTexture?F.texSubImage3D(Fe,Te,ze,wt,vn,Ne,be,Pe,Zt,ii,jt.data):D.isCompressedArrayTexture?F.compressedTexSubImage3D(Fe,Te,ze,wt,vn,Ne,be,Pe,Zt,jt.data):F.texSubImage3D(Fe,Te,ze,wt,vn,Ne,be,Pe,Zt,ii,jt):E.isDataTexture?F.texSubImage2D(F.TEXTURE_2D,Te,ze,wt,Ne,be,Zt,ii,jt.data):E.isCompressedTexture?F.compressedTexSubImage2D(F.TEXTURE_2D,Te,ze,wt,jt.width,jt.height,Zt,jt.data):F.texSubImage2D(F.TEXTURE_2D,Te,ze,wt,Ne,be,Zt,ii,jt);we.pixelStorei(F.UNPACK_ROW_LENGTH,ui),we.pixelStorei(F.UNPACK_IMAGE_HEIGHT,Ut),we.pixelStorei(F.UNPACK_SKIP_PIXELS,Hr),we.pixelStorei(F.UNPACK_SKIP_ROWS,si),we.pixelStorei(F.UNPACK_SKIP_IMAGES,nc),Te===0&&D.generateMipmaps===!0&&D.mipmapsAutoUpdate===!0&&F.generateMipmap(Fe),we.unbindTexture()},this.initRenderTarget=function(E){$e.get(E).__webglFramebuffer===void 0&&tt.setupRenderTarget(E)},this.initTexture=function(E){E.isCubeTexture?tt.setTextureCube(E,0):E.isData3DTexture?tt.setTexture3D(E,0):E.isDataArrayTexture||E.isCompressedArrayTexture?tt.setTexture2DArray(E,0):tt.setTexture2D(E,0),we.unbindTexture()},this.resetState=function(){J=0,Y=0,me=null,we.reset(),Me.reset()},typeof __THREE_DEVTOOLS__!="undefined"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Vi}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=mt._getDrawingBufferColorSpace(e),t.unpackColorSpace=mt._getUnpackColorSpace()}};function Zh(n,e=!1){let t=n[0].index!==null,i=new Set(Object.keys(n[0].attributes)),s=new Set(Object.keys(n[0].morphAttributes)),r={},a={},o=n[0].morphTargetsRelative,l=new hn;l.morphTargetsRelative=o;let c=0;for(let h=0;h<n.length;++h){let u=n[h],f=0,d=0;if(t!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let m in u.attributes){if(!i.has(m))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+m+'" attribute exists among all geometries, or in none of them.'),null;r[m]===void 0&&(r[m]=[]),r[m].push(u.attributes[m]),f++}if(f!==i.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(o!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let m in u.morphAttributes){if(!s.has(m))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;if(u.morphAttributes[m].length!==n[0].morphAttributes[m].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have the same number of morph targets for the "'+m+'" morph attribute.'),null;a[m]===void 0&&(a[m]=[]),a[m].push(u.morphAttributes[m]),d++}if(d!==s.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of morph attributes."),null;if(e){let m;if(t)m=u.index.count;else if(u.attributes.position!==void 0)m=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,m,h),c+=m}}if(t){let h=0,u=[];for(let f=0;f<n.length;++f){let d=n[f].index;for(let m=0;m<d.count;++m)u.push(d.getX(m)+h);h+=n[f].attributes.position.count}l.setIndex(u)}for(let h in r){let u=mg(r[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,u)}for(let h in a){let u=a[h][0].length;if(u!==0){l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let f=0;f<u;++f){let d=[];for(let y=0;y<a[h].length;++y)d.push(a[h][y][f]);let m=mg(d);if(!m)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(m)}}}return l}function mg(n){let e,t,i,s=-1,r=0;for(let c=0;c<n.length;++c){let h=n[c];if(e===void 0&&(e=h.array.constructor),e!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=h.itemSize),t!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(i===void 0&&(i=h.normalized),i!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(s===-1&&(s=h.gpuType),s!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*t}let a=new e(r),o=new bn(a,t,i),l=0;for(let c=0;c<n.length;++c){let h=n[c];if(h.isInterleavedBufferAttribute){let u=l/t;for(let f=0,d=h.count;f<d;f++)for(let m=0;m<t;m++){let y=h.getComponent(f,m);o.setComponent(f+u,m,y)}}else a.set(h.array,l);l+=h.count*t}return s!==void 0&&(o.gpuType=s),o}function ud(n,e){if(e===zf)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),n;if(e===lo||e===wl){let t=n.getIndex();if(t===null){let r=[],a=n.getAttribute("position");if(a!==void 0){for(let o=0;o<a.count;o++)r.push(o);n.setIndex(r),t=n.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),n}let i=t.count-2,s=[];if(e===lo)for(let r=1;r<=i;r++)s.push(t.getX(0)),s.push(t.getX(r)),s.push(t.getX(r+1));else for(let r=0;r<i;r++)r%2===0?(s.push(t.getX(r)),s.push(t.getX(r+1)),s.push(t.getX(r+2))):(s.push(t.getX(r+2)),s.push(t.getX(r+1)),s.push(t.getX(r)));return s.length/3!==i&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles."),n.setIndex(s),n.clearGroups(),n}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),n}function gg(n){let e=new Map,t=new Map,i=n.clone();return xg(n,i,function(s,r){e.set(r,s),t.set(s,r)}),i.traverse(function(s){if(!s.isSkinnedMesh)return;let r=s,a=e.get(s),o=a.skeleton.bones;r.skeleton=a.skeleton.clone(),r.bindMatrix.copy(a.bindMatrix),r.skeleton.bones=o.map(function(l){return t.get(l)}),r.bind(r.skeleton,r.bindMatrix)}),i}function xg(n,e,t){t(n,e);for(let i=0;i<n.children.length;i++)xg(n.children[i],e.children[i],t)}var Jh=class extends Ss{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new yd(t)}),this.register(function(t){return new _d(t)}),this.register(function(t){return new Md(t)}),this.register(function(t){return new Cd(t)}),this.register(function(t){return new Id(t)}),this.register(function(t){return new Pd(t)}),this.register(function(t){return new Sd(t)}),this.register(function(t){return new bd(t)}),this.register(function(t){return new Ed(t)}),this.register(function(t){return new Td(t)}),this.register(function(t){return new xd(t)}),this.register(function(t){return new wd(t)}),this.register(function(t){return new vd(t)}),this.register(function(t){return new Rd(t)}),this.register(function(t){return new Ad(t)}),this.register(function(t){return new md(t)}),this.register(function(t){return new jh(t,yt.EXT_MESHOPT_COMPRESSION)}),this.register(function(t){return new jh(t,yt.KHR_MESHOPT_COMPRESSION)}),this.register(function(t){return new Ld(t)})}load(e,t,i,s){let r=this,a;if(this.resourcePath!=="")a=this.resourcePath;else if(this.path!==""){let c=Js.extractUrlBase(e);a=Js.resolveURL(c,this.path)}else a=Js.extractUrlBase(e);this.manager.itemStart(e);let o=function(c){s?s(c):console.error(c),r.manager.itemError(e),r.manager.itemEnd(e)},l=new eo(this.manager);l.setPriority(this.priority),l.setCache(this.cache),l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(this.withCredentials),l.load(e,function(c){try{r.parse(c,a,function(h){t(h),r.manager.itemEnd(e)},o)}catch(h){o(h)}},i,o)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,i,s){let r,a={},o={},l=new TextDecoder;if(typeof e=="string")r=JSON.parse(e);else if(e instanceof ArrayBuffer)if(l.decode(new Uint8Array(e,0,4))===Sg){try{a[yt.KHR_BINARY_GLTF]=new Nd(e)}catch(u){s&&s(u);return}r=JSON.parse(a[yt.KHR_BINARY_GLTF].content)}else r=JSON.parse(l.decode(e));else r=e;if(r.asset===void 0||r.asset.version[0]<2){s&&s(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let c=new kd(r,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,priority:this.priority,cache:this.cache,withCredentials:this.withCredentials,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let h=0;h<this.pluginCallbacks.length;h++){let u=this.pluginCallbacks[h](c);u.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),o[u.name]=u,a[u.name]=!0}if(r.extensionsUsed)for(let h=0;h<r.extensionsUsed.length;++h){let u=r.extensionsUsed[h],f=r.extensionsRequired||[];switch(u){case yt.KHR_MATERIALS_UNLIT:a[u]=new gd;break;case yt.KHR_DRACO_MESH_COMPRESSION:a[u]=new Dd(r,this.dracoLoader);break;case yt.KHR_TEXTURE_TRANSFORM:a[u]=new Ud;break;case yt.KHR_MESH_QUANTIZATION:a[u]=new zd;break;default:f.indexOf(u)>=0&&o[u]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+u+'".')}}c.setExtensions(a),c.setPlugins(o),c.parse(i,s)}parseAsync(e,t){let i=this;return new Promise(function(s,r){i.parse(e,t,s,r)})}};function Y1(){let n={};return{get:function(e){return n[e]},add:function(e,t){n[e]=t},remove:function(e){delete n[e]},removeAll:function(){n={}}}}function un(n,e,t){let i=n.json.materials[e];return i.extensions&&i.extensions[t]?i.extensions[t]:null}var yt={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DIFFUSE_ROUGHNESS:"KHR_materials_diffuse_roughness",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",KHR_MESHOPT_COMPRESSION:"KHR_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},md=class{constructor(e){this.parser=e,this.name=yt.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let i=0,s=t.length;i<s;i++){let r=t[i];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){let t=this.parser,i="light:"+e,s=t.cache.get(i);if(s)return s;let r=t.json,l=((r.extensions&&r.extensions[this.name]||{}).lights||[])[e],c,h=new Oe(16777215);l.color!==void 0&&h.setRGB(l.color[0],l.color[1],l.color[2],di);let u=l.range!==void 0?l.range:0;switch(l.type){case"directional":c=new ra(h),c.target.position.set(0,0,-1),c.add(c.target);break;case"point":c=new gl(h),c.distance=u;break;case"spot":c=new ml(h),c.distance=u,l.spot=l.spot||{},l.spot.innerConeAngle=l.spot.innerConeAngle!==void 0?l.spot.innerConeAngle:0,l.spot.outerConeAngle=l.spot.outerConeAngle!==void 0?l.spot.outerConeAngle:Math.PI/4,c.angle=l.spot.outerConeAngle,c.penumbra=1-l.spot.innerConeAngle/l.spot.outerConeAngle,c.target.position.set(0,0,-1),c.add(c.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+l.type)}return c.position.set(0,0,0),Rs(c,l),l.intensity!==void 0&&(c.intensity=l.intensity),c.name=t.createUniqueName(l.name||"light_"+e),s=Promise.resolve(c),t.cache.add(i,s),s}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){let t=this,i=this.parser,r=i.json.nodes[e],o=(r.extensions&&r.extensions[this.name]||{}).light;return o===void 0?null:this._loadLight(o).then(function(l){return i._getNodeRef(t.cache,o,l)})}},gd=class{constructor(){this.name=yt.KHR_MATERIALS_UNLIT}getMaterialType(){return ht}extendParams(e,t,i){let s=[];e.color=new Oe(1,1,1),e.opacity=1;let r=t.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){let a=r.baseColorFactor;e.color.setRGB(a[0],a[1],a[2],di),e.opacity=a[3]}r.baseColorTexture!==void 0&&s.push(i.assignTexture(e,"map",r.baseColorTexture,qt))}return Promise.all(s)}},xd=class{constructor(e){this.parser=e,this.name=yt.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let i=un(this.parser,e,this.name);return i===null||i.emissiveStrength!==void 0&&(t.emissiveIntensity=i.emissiveStrength),Promise.resolve()}},yd=class{constructor(e){this.parser=e,this.name=yt.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){return un(this.parser,e,this.name)!==null?mi:null}extendMaterialParams(e,t){let i=un(this.parser,e,this.name);if(i===null)return Promise.resolve();let s=[];if(i.clearcoatFactor!==void 0&&(t.clearcoat=i.clearcoatFactor),i.clearcoatTexture!==void 0&&s.push(this.parser.assignTexture(t,"clearcoatMap",i.clearcoatTexture)),i.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=i.clearcoatRoughnessFactor),i.clearcoatRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"clearcoatRoughnessMap",i.clearcoatRoughnessTexture)),i.clearcoatNormalTexture!==void 0&&(s.push(this.parser.assignTexture(t,"clearcoatNormalMap",i.clearcoatNormalTexture)),i.clearcoatNormalTexture.scale!==void 0)){let r=i.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new rt(r,r)}return Promise.all(s)}},_d=class{constructor(e){this.parser=e,this.name=yt.KHR_MATERIALS_DIFFUSE_ROUGHNESS}getMaterialType(e){return un(this.parser,e,this.name)!==null?mi:null}extendMaterialParams(e,t){let i=un(this.parser,e,this.name);if(i===null)return Promise.resolve();let s=[];return t.diffuseRoughness=i.diffuseRoughnessFactor!==void 0?i.diffuseRoughnessFactor:0,i.diffuseRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"diffuseRoughnessMap",i.diffuseRoughnessTexture)),Promise.all(s)}},Md=class{constructor(e){this.parser=e,this.name=yt.KHR_MATERIALS_DISPERSION}getMaterialType(e){return un(this.parser,e,this.name)!==null?mi:null}extendMaterialParams(e,t){let i=un(this.parser,e,this.name);return i===null||(t.dispersion=i.dispersion!==void 0?i.dispersion:0),Promise.resolve()}},vd=class{constructor(e){this.parser=e,this.name=yt.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){return un(this.parser,e,this.name)!==null?mi:null}extendMaterialParams(e,t){let i=un(this.parser,e,this.name);if(i===null)return Promise.resolve();let s=[];return i.iridescenceFactor!==void 0&&(t.iridescence=i.iridescenceFactor),i.iridescenceTexture!==void 0&&s.push(this.parser.assignTexture(t,"iridescenceMap",i.iridescenceTexture)),i.iridescenceIor!==void 0&&(t.iridescenceIOR=i.iridescenceIor),i.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessMinimum=i.iridescenceThicknessMinimum),i.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessMaximum=i.iridescenceThicknessMaximum),i.iridescenceThicknessTexture!==void 0&&s.push(this.parser.assignTexture(t,"iridescenceThicknessMap",i.iridescenceThicknessTexture)),Promise.all(s)}},Sd=class{constructor(e){this.parser=e,this.name=yt.KHR_MATERIALS_SHEEN}getMaterialType(e){return un(this.parser,e,this.name)!==null?mi:null}extendMaterialParams(e,t){let i=un(this.parser,e,this.name);if(i===null)return Promise.resolve();let s=[];if(t.sheenColor=new Oe(0,0,0),t.sheenRoughness=0,t.sheen=1,i.sheenColorFactor!==void 0){let r=i.sheenColorFactor;t.sheenColor.setRGB(r[0],r[1],r[2],di)}return i.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=i.sheenRoughnessFactor),i.sheenColorTexture!==void 0&&s.push(this.parser.assignTexture(t,"sheenColorMap",i.sheenColorTexture,qt)),i.sheenRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"sheenRoughnessMap",i.sheenRoughnessTexture)),Promise.all(s)}},bd=class{constructor(e){this.parser=e,this.name=yt.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){return un(this.parser,e,this.name)!==null?mi:null}extendMaterialParams(e,t){let i=un(this.parser,e,this.name);if(i===null)return Promise.resolve();let s=[];return i.transmissionFactor!==void 0&&(t.transmission=i.transmissionFactor),i.transmissionTexture!==void 0&&s.push(this.parser.assignTexture(t,"transmissionMap",i.transmissionTexture)),Promise.all(s)}},Ed=class{constructor(e){this.parser=e,this.name=yt.KHR_MATERIALS_VOLUME}getMaterialType(e){return un(this.parser,e,this.name)!==null?mi:null}extendMaterialParams(e,t){let i=un(this.parser,e,this.name);if(i===null)return Promise.resolve();let s=[];t.thickness=i.thicknessFactor!==void 0?i.thicknessFactor:0,i.thicknessTexture!==void 0&&s.push(this.parser.assignTexture(t,"thicknessMap",i.thicknessTexture)),t.attenuationDistance=i.attenuationDistance||1/0;let r=i.attenuationColor||[1,1,1];return t.attenuationColor=new Oe().setRGB(r[0],r[1],r[2],di),Promise.all(s)}},Td=class{constructor(e){this.parser=e,this.name=yt.KHR_MATERIALS_IOR}getMaterialType(e){return un(this.parser,e,this.name)!==null?mi:null}extendMaterialParams(e,t){let i=un(this.parser,e,this.name);return i===null||(t.ior=i.ior!==void 0?i.ior:1.5,t.ior===0&&(t.ior=1e3)),Promise.resolve()}},wd=class{constructor(e){this.parser=e,this.name=yt.KHR_MATERIALS_SPECULAR}getMaterialType(e){return un(this.parser,e,this.name)!==null?mi:null}extendMaterialParams(e,t){let i=un(this.parser,e,this.name);if(i===null)return Promise.resolve();let s=[];t.specularIntensity=i.specularFactor!==void 0?i.specularFactor:1,i.specularTexture!==void 0&&s.push(this.parser.assignTexture(t,"specularIntensityMap",i.specularTexture));let r=i.specularColorFactor||[1,1,1];return t.specularColor=new Oe().setRGB(r[0],r[1],r[2],di),i.specularColorTexture!==void 0&&s.push(this.parser.assignTexture(t,"specularColorMap",i.specularColorTexture,qt)),Promise.all(s)}},Ad=class{constructor(e){this.parser=e,this.name=yt.EXT_MATERIALS_BUMP}getMaterialType(e){return un(this.parser,e,this.name)!==null?mi:null}extendMaterialParams(e,t){let i=un(this.parser,e,this.name);if(i===null)return Promise.resolve();let s=[];return t.bumpScale=i.bumpFactor!==void 0?i.bumpFactor:1,i.bumpTexture!==void 0&&s.push(this.parser.assignTexture(t,"bumpMap",i.bumpTexture)),Promise.all(s)}},Rd=class{constructor(e){this.parser=e,this.name=yt.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){return un(this.parser,e,this.name)!==null?mi:null}extendMaterialParams(e,t){let i=un(this.parser,e,this.name);if(i===null)return Promise.resolve();let s=[];return i.anisotropyStrength!==void 0&&(t.anisotropy=i.anisotropyStrength),i.anisotropyRotation!==void 0&&(t.anisotropyRotation=i.anisotropyRotation),i.anisotropyTexture!==void 0&&s.push(this.parser.assignTexture(t,"anisotropyMap",i.anisotropyTexture)),Promise.all(s)}},Cd=class{constructor(e){this.parser=e,this.name=yt.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,i=t.json,s=i.textures[e];if(!s.extensions||!s.extensions[this.name])return null;let r=s.extensions[this.name],a=t.options.ktx2Loader;if(!a){if(i.extensionsRequired&&i.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,r.source,a)}},Id=class{constructor(e){this.parser=e,this.name=yt.EXT_TEXTURE_WEBP}loadTexture(e){let t=this.name,i=this.parser,s=i.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let a=r.extensions[t],o=s.images[a.source],l=i.textureLoader;if(o.uri){let c=i.options.manager.getHandler(o.uri);c!==null&&(l=c)}return i.loadTextureImage(e,a.source,l)}},Pd=class{constructor(e){this.parser=e,this.name=yt.EXT_TEXTURE_AVIF}loadTexture(e){let t=this.name,i=this.parser,s=i.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let a=r.extensions[t],o=s.images[a.source],l=i.textureLoader;if(o.uri){let c=i.options.manager.getHandler(o.uri);c!==null&&(l=c)}return i.loadTextureImage(e,a.source,l)}},jh=class{constructor(e,t){this.name=t,this.parser=e}loadBufferView(e){let t=this.parser.json,i=t.bufferViews[e];if(i.extensions&&i.extensions[this.name]){let s=i.extensions[this.name],r=this.parser.getDependency("buffer",s.buffer),a=this.parser.options.meshoptDecoder;if(!a||!a.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(o){let l=s.byteOffset||0,c=s.byteLength||0,h=s.count,u=s.byteStride,f=new Uint8Array(o,l,c);return a.decodeGltfBufferAsync?a.decodeGltfBufferAsync(h,u,f,s.mode,s.filter).then(function(d){return d.buffer}):a.ready.then(function(){let d=new ArrayBuffer(h*u);return a.decodeGltfBuffer(new Uint8Array(d),h,u,f,s.mode,s.filter),d})})}else return null}},Ld=class{constructor(e){this.name=yt.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,i=t.nodes[e];if(!i.extensions||!i.extensions[this.name]||i.mesh===void 0)return null;let s=t.meshes[i.mesh];for(let c of s.primitives)if(c.mode!==Yi.TRIANGLES&&c.mode!==Yi.TRIANGLE_STRIP&&c.mode!==Yi.TRIANGLE_FAN&&c.mode!==void 0)return null;let a=i.extensions[this.name].attributes,o=[],l={};for(let c in a)o.push(this.parser.getDependency("accessor",a[c]).then(h=>(l[c]=h,l[c])));return o.length<1?null:(o.push(this.parser.createNodeMesh(e)),Promise.all(o).then(c=>{let h=c.pop(),u=h.isGroup?h.children:[h],f=c[0].count,d=[];for(let m of u){let y=new Qe,p=new z,g=new pi,_=new z(1,1,1),b=new mn(m.geometry,m.material,f);for(let A=0;A<f;A++)l.TRANSLATION&&p.fromBufferAttribute(l.TRANSLATION,A),l.ROTATION&&g.fromBufferAttribute(l.ROTATION,A),l.SCALE&&_.fromBufferAttribute(l.SCALE,A),b.setMatrixAt(A,y.compose(p,g,_));let v=null;for(let A in l)if(A==="_COLOR_0"){let w=l[A];b.instanceColor=new Xs(w.array,w.itemSize,w.normalized)}else if(A!=="TRANSLATION"&&A!=="ROTATION"&&A!=="SCALE"){if(v===null){let x=b.geometry;v=new hn,v.name=x.name;for(let T in x.attributes)v.setAttribute(T,x.attributes[T]);for(let T in x.morphAttributes)v.morphAttributes[T]=x.morphAttributes[T];x.index!==null&&v.setIndex(x.index),v.morphTargetsRelative=x.morphTargetsRelative;for(let T of x.groups)v.addGroup(T.start,T.count,T.materialIndex);x.boundingBox!==null&&(v.boundingBox=x.boundingBox.clone()),x.boundingSphere!==null&&(v.boundingSphere=x.boundingSphere.clone()),v.drawRange.start=x.drawRange.start,v.drawRange.count=x.drawRange.count,v.userData=Object.assign({},x.userData),b.geometry=v}let w=l[A];v.setAttribute(A,new Xs(w.array,w.itemSize,w.normalized))}It.prototype.copy.call(b,m),this.parser.assignFinalMaterial(b),d.push(b)}return h.isGroup?(h.clear(),h.add(...d),h):d[0]}))}},Sg="glTF",Pl=12,yg={JSON:1313821514,BIN:5130562},Nd=class{constructor(e){this.name=yt.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,Pl),i=new TextDecoder;if(this.header={magic:i.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==Sg)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let s=this.header.length-Pl,r=new DataView(e,Pl),a=0;for(;a<s;){let o=r.getUint32(a,!0);a+=4;let l=r.getUint32(a,!0);if(a+=4,l===yg.JSON){let c=new Uint8Array(e,Pl+a,o);this.content=i.decode(c)}else if(l===yg.BIN){let c=Pl+a;this.body=e.slice(c,c+o)}a+=o}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},Dd=class{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=yt.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let i=this.json,s=this.dracoLoader,r=e.extensions[this.name].bufferView,a=e.extensions[this.name].attributes,o={},l={},c={};for(let h in a){let u=Od[h]||h.toLowerCase();o[u]=a[h]}for(let h in e.attributes){let u=Od[h]||h.toLowerCase();if(a[h]!==void 0){let f=i.accessors[e.attributes[h]],d=uo[f.componentType];c[u]=d.name,l[u]=f.normalized===!0}}return t.getDependency("bufferView",r).then(function(h){return new Promise(function(u,f){s.decodeDracoFile(h,function(d){for(let m in d.attributes){let y=d.attributes[m],p=l[m];p!==void 0&&(y.normalized=p)}u(d)},o,c,di,f)})})}},Ud=class{constructor(){this.name=yt.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){if((t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0)return e;if(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),t.rotation!==void 0){let i=Math.cos(e.rotation),s=Math.sin(e.rotation);e.matrix.set(e.repeat.x*i,e.repeat.y*s,e.offset.x,-e.repeat.x*s,e.repeat.y*i,e.offset.y,0,0,1),e.matrixAutoUpdate=!1}return e.needsUpdate=!0,e}},zd=class{constructor(){this.name=yt.KHR_MESH_QUANTIZATION}},Qh=class extends vs{constructor(e,t,i,s){super(e,t,i,s)}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=e*s*3+s;for(let a=0;a!==s;a++)t[a]=i[r+a];return t}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=o*2,c=o*3,h=s-t,u=(i-t)/h,f=u*u,d=f*u,m=e*c,y=m-c,p=-2*d+3*f,g=d-f,_=1-p,b=g-f+u;for(let v=0;v!==o;v++){let A=a[y+v+o],w=a[y+v+l]*h,x=a[m+v+o],T=a[m+v]*h;r[v]=_*A+b*w+p*x+g*T}return r}},$1=new pi,Fd=class extends Qh{interpolate_(e,t,i,s){let r=super.interpolate_(e,t,i,s);return $1.fromArray(r).normalize().toArray(r),r}},Yi={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},uo={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},_g={9728:pn,9729:In,9984:ih,9985:ao,9986:ha,9987:Xi},Mg={33071:Gi,33648:Ga,10497:ss},fd={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},Od={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},br={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},K1={CUBICSPLINE:void 0,LINEAR:Kr,STEP:$r},dd={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function Z1(n){return n.DefaultMaterial===void 0&&(n.DefaultMaterial=new xt({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:bs})),n.DefaultMaterial}function da(n,e,t){for(let i in t.extensions)n[i]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[i]=t.extensions[i])}function Rs(n,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(n.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function J1(n,e,t){let i=!1,s=!1,r=!1;for(let c=0,h=e.length;c<h;c++){let u=e[c];if(u.POSITION!==void 0&&(i=!0),u.NORMAL!==void 0&&(s=!0),u.COLOR_0!==void 0&&(r=!0),i&&s&&r)break}if(!i&&!s&&!r)return Promise.resolve(n);let a=[],o=[],l=[];for(let c=0,h=e.length;c<h;c++){let u=e[c];if(i){let f=u.POSITION!==void 0?t.getDependency("accessor",u.POSITION):n.attributes.position;a.push(f)}if(s){let f=u.NORMAL!==void 0?t.getDependency("accessor",u.NORMAL):n.attributes.normal;o.push(f)}if(r){let f=u.COLOR_0!==void 0?t.getDependency("accessor",u.COLOR_0):n.attributes.color;l.push(f)}}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(l)]).then(function(c){let h=c[0],u=c[1],f=c[2];return i&&(n.morphAttributes.position=h),s&&(n.morphAttributes.normal=u),r&&(n.morphAttributes.color=f),n.morphTargetsRelative=!0,n})}function j1(n,e){if(n.updateMorphTargets(),e.weights!==void 0)for(let t=0,i=e.weights.length;t<i;t++)n.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){let t=e.extras.targetNames;if(n.morphTargetInfluences.length===t.length){n.morphTargetDictionary={};for(let i=0,s=t.length;i<s;i++)n.morphTargetDictionary[t[i]]=i}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function Q1(n){let e,t=n.extensions&&n.extensions[yt.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+pd(t.attributes):e=n.indices+":"+pd(n.attributes)+":"+n.mode,n.targets!==void 0)for(let i=0,s=n.targets.length;i<s;i++)e+=":"+pd(n.targets[i]);return e}function pd(n){let e="",t=Object.keys(n).sort();for(let i=0,s=t.length;i<s;i++)e+=t[i]+":"+n[t[i]]+";";return e}function Bd(n){switch(n){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function eb(n){return n.search(/\.jpe?g($|\?)/i)>0||n.search(/^data\:image\/jpeg/)===0?"image/jpeg":n.search(/\.webp($|\?)/i)>0||n.search(/^data\:image\/webp/)===0?"image/webp":n.search(/\.ktx2($|\?)/i)>0||n.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var tb=new Qe,kd=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new Y1,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let i=!1,s=-1,r=!1,a=-1;if(typeof navigator!="undefined"&&typeof navigator.userAgent!="undefined"){let o=navigator.userAgent;i=/^((?!chrome|android).)*safari/i.test(o)===!0;let l=o.match(/Version\/(\d+)/);s=i&&l?parseInt(l[1],10):-1,r=o.indexOf("Firefox")>-1,a=r?o.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap=="undefined"||i&&s<17||r&&a<98?(this.textureLoader=new fl(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)):(this.textureLoader=new xl(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setWithCredentials(this.options.withCredentials),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new eo(this.options.manager),this.fileLoader.setPriority(this.options.priority),this.fileLoader.setCache(this.options.cache),this.fileLoader.setResponseType("arraybuffer"),(this.options.withCredentials||this.options.crossOrigin==="use-credentials")&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let i=this,s=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(a){return a._markDefs&&a._markDefs()}),Promise.all(this._invokeAll(function(a){return a.beforeRoot&&a.beforeRoot()})).then(function(){return Promise.all([i.getDependencies("scene"),i.getDependencies("animation"),i.getDependencies("camera")])}).then(function(a){let o={scene:a[0][s.scene||0],scenes:a[0],animations:a[1],cameras:a[2],asset:s.asset,parser:i,userData:{}};return da(r,o,s),Rs(o,s),Promise.all(i._invokeAll(function(l){return l.afterRoot&&l.afterRoot(o)})).then(function(){for(let l of o.scenes)l.updateMatrixWorld();e(o)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],i=this.json.meshes||[];for(let s=0,r=t.length;s<r;s++){let a=t[s].joints;for(let o=0,l=a.length;o<l;o++)e[a[o]].isBone=!0}for(let s=0,r=e.length;s<r;s++){let a=e[s];a.mesh!==void 0&&(this._addNodeRef(this.meshCache,a.mesh),a.skin!==void 0&&(i[a.mesh].isSkinnedMesh=!0)),a.camera!==void 0&&this._addNodeRef(this.cameraCache,a.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,i){if(e.refs[t]<=1)return i;let s=i.clone(),r=(a,o)=>{let l=this.associations.get(a);l!=null&&this.associations.set(o,l);for(let[c,h]of a.children.entries())r(h,o.children[c])};return r(i,s),s.name+="_instance_"+e.uses[t]++,s}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let i=0;i<t.length;i++){let s=e(t[i]);if(s)return s}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let i=[];for(let s=0;s<t.length;s++){let r=e(t[s]);r&&i.push(r)}return i}getDependency(e,t){let i=e+":"+t,s=this.cache.get(i);if(!s){switch(e){case"scene":s=this.loadScene(t);break;case"node":s=this._invokeOne(function(r){return r.loadNode&&r.loadNode(t)});break;case"mesh":s=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(t)});break;case"accessor":s=this.loadAccessor(t);break;case"bufferView":s=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(t)});break;case"buffer":s=this.loadBuffer(t);break;case"material":s=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(t)});break;case"texture":s=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(t)});break;case"skin":s=this.loadSkin(t);break;case"animation":s=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(t)});break;case"camera":s=this.loadCamera(t);break;default:if(s=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(e,t)}),!s)throw new Error("Unknown type: "+e);break}this.cache.add(i,s)}return s}getDependencies(e){let t=this.cache.get(e);if(!t){let i=this,s=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(s.map(function(r,a){return i.getDependency(e,a)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],i=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[yt.KHR_BINARY_GLTF].body);let s=this.options;return new Promise(function(r,a){i.load(Js.resolveURL(t.uri,s.path),r,void 0,function(){a(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(i){let s=t.byteLength||0,r=t.byteOffset||0;return i.slice(r,r+s)})}loadAccessor(e){let t=this,i=this.json,s=this.json.accessors[e];if(s.bufferView===void 0&&s.sparse===void 0){let a=fd[s.type],o=uo[s.componentType],l=s.normalized===!0,c=new o(s.count*a);return Promise.resolve(new bn(c,a,l))}let r=[];return s.bufferView!==void 0?r.push(this.getDependency("bufferView",s.bufferView)):r.push(null),s.sparse!==void 0&&(r.push(this.getDependency("bufferView",s.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",s.sparse.values.bufferView))),Promise.all(r).then(function(a){let o=a[0],l=fd[s.type],c=uo[s.componentType],h=c.BYTES_PER_ELEMENT,u=h*l,f=s.byteOffset||0,d=s.bufferView!==void 0?i.bufferViews[s.bufferView].byteStride:void 0,m=s.normalized===!0,y,p;if(d&&d!==u){let g=Math.floor(f/d),_="InterleavedBuffer:"+s.bufferView+":"+s.componentType+":"+g+":"+s.count,b=t.cache.get(_);b||(y=new c(o,g*d,s.count*d/h),b=new $a(y,d/h),t.cache.add(_,b)),p=new Ka(b,l,f%d/h,m)}else o===null?y=new c(s.count*l):y=new c(o,f,s.count*l),p=new bn(y,l,m);if(s.sparse!==void 0){let g=fd.SCALAR,_=uo[s.sparse.indices.componentType],b=s.sparse.indices.byteOffset||0,v=s.sparse.values.byteOffset||0,A=new _(a[1],b,s.sparse.count*g),w=new c(a[2],v,s.sparse.count*l);o!==null&&(p=new bn(p.array.slice(),p.itemSize,p.normalized)),p.normalized=!1;for(let x=0,T=A.length;x<T;x++){let I=A[x];if(p.setX(I,w[x*l]),l>=2&&p.setY(I,w[x*l+1]),l>=3&&p.setZ(I,w[x*l+2]),l>=4&&p.setW(I,w[x*l+3]),l>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}p.normalized=m}return p})}loadTexture(e){let t=this.json,i=this.options,r=t.textures[e].source,a=t.images[r],o=this.textureLoader;if(a.uri){let l=i.manager.getHandler(a.uri);l!==null&&(o=l)}return this.loadTextureImage(e,r,o)}loadTextureImage(e,t,i){let s=this,r=this.json,a=r.textures[e],o=r.images[t],l=(o.uri||o.bufferView)+":"+a.sampler;if(this.textureCache[l])return this.textureCache[l];let c=this.loadImageSource(t,i).then(function(h){h.flipY=!1,h.name=a.name||o.name||"",h.name===""&&typeof o.uri=="string"&&o.uri.startsWith("data:image/")===!1&&(h.name=o.uri);let f=(r.samplers||{})[a.sampler]||{};return h.magFilter=_g[f.magFilter]||In,h.minFilter=_g[f.minFilter]||Xi,h.wrapS=Mg[f.wrapS]||ss,h.wrapT=Mg[f.wrapT]||ss,h.generateMipmaps=!h.isCompressedTexture&&h.minFilter!==pn&&h.minFilter!==In,s.associations.set(h,{textures:e}),h}).catch(function(){return null});return this.textureCache[l]=c,c}loadImageSource(e,t){let i=this,s=this.json,r=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(f=>f.clone());let a=s.images[e],o=self.URL||self.webkitURL,l=a.uri||"",c=!1,h;if(t.isKTX2Loader===!0&&a.bufferView!==void 0)h=i.getDependency("bufferView",a.bufferView).then(function(f){return new Promise(function(d,m){t.parse(f,d,m)})});else{if(a.bufferView!==void 0)l=i.getDependency("bufferView",a.bufferView).then(function(f){c=!0;let d=new Blob([f],{type:a.mimeType});return l=o.createObjectURL(d),l});else if(a.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");h=Promise.resolve(l).then(function(f){return new Promise(function(d,m){let y=d;t.isImageBitmapLoader===!0&&(y=function(p){let g=new Pn(p);g.needsUpdate=!0,d(g)}),t.load(Js.resolveURL(f,r.path),y,void 0,m)})})}let u=h.then(function(f){return c===!0&&o.revokeObjectURL(l),Rs(f,a),f.userData.mimeType=a.mimeType||eb(a.uri),f}).catch(function(f){throw console.error("THREE.GLTFLoader: Couldn't load texture",l),f});return this.sourceCache[e]=u,u}assignTexture(e,t,i,s){let r=this;return this.getDependency("texture",i.index).then(function(a){if(!a)return null;if(i.texCoord!==void 0&&i.texCoord>0&&(a=a.clone(),a.channel=i.texCoord),r.extensions[yt.KHR_TEXTURE_TRANSFORM]){let o=i.extensions!==void 0?i.extensions[yt.KHR_TEXTURE_TRANSFORM]:void 0;if(o){let l=r.associations.get(a);a=r.extensions[yt.KHR_TEXTURE_TRANSFORM].extendTexture(a,o),r.associations.set(a,l)}}return s!==void 0&&(a.colorSpace=s),e[t]=a,a})}assignFinalMaterial(e){let t=e.geometry,i=e.material,s=t.attributes.tangent===void 0,r=t.attributes.color!==void 0,a=t.attributes.normal===void 0;if(e.isPoints){let o="PointsMaterial:"+i.uuid,l=this.cache.get(o);l||(l=new ja,vi.prototype.copy.call(l,i),l.color.copy(i.color),l.map=i.map,l.sizeAttenuation=!1,this.cache.add(o,l)),i=l}else if(e.isLine){let o="LineBasicMaterial:"+i.uuid,l=this.cache.get(o);l||(l=new Ja,vi.prototype.copy.call(l,i),l.color.copy(i.color),l.map=i.map,this.cache.add(o,l)),i=l}if(s||r||a){let o="ClonedMaterial:"+i.uuid+":";s&&(o+="derivative-tangents:"),r&&(o+="vertex-colors:"),a&&(o+="flat-shading:");let l=this.cache.get(o);l||(l=i.clone(),r&&(l.vertexColors=!0),a&&(l.flatShading=!0),s&&(l.normalScale&&(l.normalScale.y*=-1),l.clearcoatNormalScale&&(l.clearcoatNormalScale.y*=-1)),this.cache.add(o,l),this.associations.set(l,this.associations.get(i))),i=l}e.material=i}getMaterialType(){return xt}loadMaterial(e){let t=this,i=this.json,s=this.extensions,r=i.materials[e],a,o={},l=r.extensions||{},c=[];if(l[yt.KHR_MATERIALS_UNLIT]){let u=s[yt.KHR_MATERIALS_UNLIT];a=u.getMaterialType(),c.push(u.extendParams(o,r,t))}else{let u=r.pbrMetallicRoughness||{};if(o.color=new Oe(1,1,1),o.opacity=1,Array.isArray(u.baseColorFactor)){let f=u.baseColorFactor;o.color.setRGB(f[0],f[1],f[2],di),o.opacity=f[3]}u.baseColorTexture!==void 0&&c.push(t.assignTexture(o,"map",u.baseColorTexture,qt)),o.metalness=u.metallicFactor!==void 0?u.metallicFactor:1,o.roughness=u.roughnessFactor!==void 0?u.roughnessFactor:1,u.metallicRoughnessTexture!==void 0&&(c.push(t.assignTexture(o,"metalnessMap",u.metallicRoughnessTexture)),c.push(t.assignTexture(o,"roughnessMap",u.metallicRoughnessTexture))),a=this._invokeOne(function(f){return f.getMaterialType&&f.getMaterialType(e)}),c.push(Promise.all(this._invokeAll(function(f){return f.extendMaterialParams&&f.extendMaterialParams(e,o)})))}r.doubleSided===!0&&(o.side=Ln);let h=r.alphaMode||dd.OPAQUE;if(h===dd.BLEND?(o.transparent=!0,o.depthWrite=!1):(o.transparent=!1,h===dd.MASK&&(o.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&a!==ht&&(c.push(t.assignTexture(o,"normalMap",r.normalTexture)),o.normalScale=new rt(1,1),r.normalTexture.scale!==void 0)){let u=r.normalTexture.scale;o.normalScale.set(u,u)}if(r.occlusionTexture!==void 0&&a!==ht&&(c.push(t.assignTexture(o,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(o.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&a!==ht){let u=r.emissiveFactor;o.emissive=new Oe().setRGB(u[0],u[1],u[2],di)}return r.emissiveTexture!==void 0&&a!==ht&&c.push(t.assignTexture(o,"emissiveMap",r.emissiveTexture,qt)),Promise.all(c).then(function(){let u=new a(o);return r.name&&(u.name=r.name),Rs(u,r),t.associations.set(u,{materials:e}),r.extensions&&da(s,u,r),u})}createUniqueName(e){let t=Jt.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){let t=this,i=this.extensions,s=this.primitiveCache;function r(o){return i[yt.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(o,t).then(function(l){return vg(l,o,t)})}let a=[];for(let o=0,l=e.length;o<l;o++){let c=e[o],h=Q1(c),u=s[h];if(u)a.push(u.promise);else{let f;c.extensions&&c.extensions[yt.KHR_DRACO_MESH_COMPRESSION]?f=r(c):f=vg(new hn,c,t),c.mode===Yi.TRIANGLE_STRIP?f=f.then(d=>ud(d,wl)):c.mode===Yi.TRIANGLE_FAN&&(f=f.then(d=>ud(d,lo))),s[h]={primitive:c,promise:f},a.push(f)}}return Promise.all(a)}loadMesh(e){let t=this,i=this.json,s=this.extensions,r=i.meshes[e],a=r.primitives,o=[];for(let l=0,c=a.length;l<c;l++){let h=a[l].material===void 0?Z1(this.cache):this.getDependency("material",a[l].material);o.push(h)}return o.push(t.loadGeometries(a)),Promise.all(o).then(async function(l){let c=l.slice(0,l.length-1),h=l[l.length-1],u=[];for(let d=0,m=h.length;d<m;d++){let y=h[d],p=a[d],g,_=c[d];if(p.mode===Yi.TRIANGLES||p.mode===Yi.TRIANGLE_STRIP||p.mode===Yi.TRIANGLE_FAN||p.mode===void 0){let b=r.isSkinnedMesh===!0,v=y.hasAttribute("skinIndex")&&y.hasAttribute("skinWeight");b&&v===!1&&console.warn("THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled."),g=b&&v?new Qr(y,_):new Le(y,_),g.isSkinnedMesh===!0&&g.normalizeSkinWeights()}else if(p.mode===Yi.LINES)g=new el(y,_);else if(p.mode===Yi.LINE_STRIP)g=new ta(y,_);else if(p.mode===Yi.LINE_LOOP)g=new tl(y,_);else if(p.mode===Yi.POINTS)g=new nl(y,_);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+p.mode);Object.keys(g.geometry.morphAttributes).length>0&&j1(g,r),g.name=t.createUniqueName(r.name||"mesh_"+e),Rs(g,r),p.extensions&&da(s,g,p),t.assignFinalMaterial(g),u.push(g)}for(let d=0,m=u.length;d<m;d++)t.associations.set(u[d],{meshes:e,primitives:d});if(u.length===1)return r.extensions&&da(s,u[0],r),u[0];let f=new Yt;r.extensions&&da(s,f,r),t.associations.set(f,{meshes:e});for(let d=0,m=u.length;d<m;d++)f.add(u[d]);return f})}loadCamera(e){let t,i=this.json.cameras[e],s=i[i.type];if(!s){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return i.type==="perspective"?t=new Cn(Vh.radToDeg(s.yfov),s.aspectRatio||1,s.znear||1,s.zfar||2e6):i.type==="orthographic"&&(t=new sa(-s.xmag,s.xmag,s.ymag,-s.ymag,s.znear,s.zfar)),i.name&&(t.name=this.createUniqueName(i.name)),Rs(t,i),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],i=[];for(let s=0,r=t.joints.length;s<r;s++)i.push(this._loadNodeShallow(t.joints[s]));return t.inverseBindMatrices!==void 0?i.push(this.getDependency("accessor",t.inverseBindMatrices)):i.push(null),Promise.all(i).then(function(s){let r=s.pop(),a=s,o=[],l=[];for(let c=0,h=a.length;c<h;c++){let u=a[c];if(u){o.push(u);let f=new Qe;r!==null&&f.fromArray(r.array,c*16),l.push(f)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[c])}return new ea(o,l)})}loadAnimation(e){let t=this.json,i=this,s=t.animations[e],r=s.name?s.name:"animation_"+e,a=[],o=[],l=[],c=[],h=[];for(let u=0,f=s.channels.length;u<f;u++){let d=s.channels[u],m=s.samplers[d.sampler],y=d.target,p=y.node,g=s.parameters!==void 0?s.parameters[m.input]:m.input,_=s.parameters!==void 0?s.parameters[m.output]:m.output;y.node!==void 0&&(a.push(this.getDependency("node",p)),o.push(this.getDependency("accessor",g)),l.push(this.getDependency("accessor",_)),c.push(m),h.push(y))}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(l),Promise.all(c),Promise.all(h)]).then(function(u){let f=u[0],d=u[1],m=u[2],y=u[3],p=u[4],g=[];for(let b=0,v=f.length;b<v;b++){let A=f[b],w=d[b],x=m[b],T=y[b],I=p[b];if(A===void 0)continue;A.updateMatrix&&A.updateMatrix();let C=i._createAnimationTracks(A,w,x,T,I);if(C)for(let U=0;U<C.length;U++)g.push(C[U])}let _=new ul(r,void 0,g);return Rs(_,s),_})}createNodeMesh(e){let t=this.json,i=this,s=t.nodes[e];return s.mesh===void 0?null:i.getDependency("mesh",s.mesh).then(function(r){let a=i._getNodeRef(i.meshCache,s.mesh,r);return s.weights!==void 0&&a.traverse(function(o){if(o.isMesh)for(let l=0,c=s.weights.length;l<c;l++)o.morphTargetInfluences[l]=s.weights[l]}),a})}loadNode(e){let t=this.json,i=this,s=t.nodes[e],r=i._loadNodeShallow(e),a=[],o=s.children||[];for(let c=0,h=o.length;c<h;c++)a.push(i.getDependency("node",o[c]));let l=s.skin===void 0?Promise.resolve(null):i.getDependency("skin",s.skin);return Promise.all([r,Promise.all(a),l]).then(function(c){let h=c[0],u=c[1],f=c[2];f!==null&&h.traverse(function(d){d.isSkinnedMesh&&d.bind(f,tb)});for(let d=0,m=u.length;d<m;d++)h.add(u[d]);if(h.userData.pivot!==void 0&&u.length>0){let d=h.userData.pivot,m=u[0];h.pivot=new z().fromArray(d),h.position.x-=d[0],h.position.y-=d[1],h.position.z-=d[2],m.position.set(0,0,0),delete h.userData.pivot}return h})}_loadNodeShallow(e){let t=this.json,i=this.extensions,s=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let r=t.nodes[e],a=r.name?s.createUniqueName(r.name):"",o=[],l=s._invokeOne(function(c){return c.createNodeMesh&&c.createNodeMesh(e)});return l&&o.push(l),r.camera!==void 0&&o.push(s.getDependency("camera",r.camera).then(function(c){return s._getNodeRef(s.cameraCache,r.camera,c)})),s._invokeAll(function(c){return c.createNodeAttachment&&c.createNodeAttachment(e)}).forEach(function(c){o.push(c)}),this.nodeCache[e]=Promise.all(o).then(function(c){let h;if(r.isBone===!0?h=new _r:c.length>1?h=new Yt:c.length===1?h=c[0]:h=new It,h!==c[0])for(let u=0,f=c.length;u<f;u++)h.add(c[u]);if(r.name&&(h.userData.name=r.name,h.name=a),Rs(h,r),r.extensions&&da(i,h,r),r.matrix!==void 0){let u=new Qe;u.fromArray(r.matrix),h.applyMatrix4(u)}else r.translation!==void 0&&h.position.fromArray(r.translation),r.rotation!==void 0&&h.quaternion.fromArray(r.rotation),r.scale!==void 0&&h.scale.fromArray(r.scale);if(!s.associations.has(h))s.associations.set(h,{});else if(r.mesh!==void 0&&s.meshCache.refs[r.mesh]>1){let u=s.associations.get(h);s.associations.set(h,{...u})}return s.associations.get(h).nodes=e,h}),this.nodeCache[e]}loadScene(e){let t=this.extensions,i=this.json.scenes[e],s=this,r=new Yt;i.name&&(r.name=s.createUniqueName(i.name)),Rs(r,i),i.extensions&&da(t,r,i);let a=i.nodes||[],o=[];for(let l=0,c=a.length;l<c;l++)o.push(s.getDependency("node",a[l]));return Promise.all(o).then(function(l){for(let h=0,u=l.length;h<u;h++){let f=l[h];f.parent!==null?r.add(gg(f)):r.add(f)}let c=h=>{let u=new Map;for(let[f,d]of s.associations)(f instanceof vi||f instanceof Pn)&&u.set(f,d);return h.traverse(f=>{let d=s.associations.get(f);d!=null&&u.set(f,d)}),u};return s.associations=c(r),r})}_createAnimationTracks(e,t,i,s,r){let a=[],o=e.name?e.name:e.uuid,l=[];function c(d){d.morphTargetInfluences&&l.push(d.name?d.name:d.uuid)}br[r.path]===br.weights?(c(e),e.isGroup&&e.children.forEach(c)):l.push(o);let h;switch(br[r.path]){case br.weights:h=$s;break;case br.rotation:h=Ks;break;case br.translation:case br.scale:h=vr;break;default:i.itemSize===1?h=$s:h=vr;break}let u=s.interpolation!==void 0?K1[s.interpolation]:Kr,f=this._getArrayFromAccessor(i);for(let d=0,m=l.length;d<m;d++){let y=new h(l[d]+"."+br[r.path],t.array,f,u);s.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(y),a.push(y)}return a}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let i=Bd(t.constructor),s=new Float32Array(t.length);for(let r=0,a=t.length;r<a;r++)s[r]=t[r]*i;t=s}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(i){let s=this instanceof Ks?Fd:Qh;return new s(this.times,this.values,this.getValueSize()/3,i)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function nb(n,e,t){let i=e.attributes,s=new Li;if(i.POSITION!==void 0){let o=t.json.accessors[i.POSITION],l=o.min,c=o.max;if(l!==void 0&&c!==void 0){if(s.set(new z(l[0],l[1],l[2]),new z(c[0],c[1],c[2])),o.normalized){let h=Bd(uo[o.componentType]);s.min.multiplyScalar(h),s.max.multiplyScalar(h)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let r=e.targets;if(r!==void 0){let o=new z,l=new z;for(let c=0,h=r.length;c<h;c++){let u=r[c];if(u.POSITION!==void 0){let f=t.json.accessors[u.POSITION],d=f.min,m=f.max;if(d!==void 0&&m!==void 0){if(l.setX(Math.max(Math.abs(d[0]),Math.abs(m[0]))),l.setY(Math.max(Math.abs(d[1]),Math.abs(m[1]))),l.setZ(Math.max(Math.abs(d[2]),Math.abs(m[2]))),f.normalized){let y=Bd(uo[f.componentType]);l.multiplyScalar(y)}o.max(l)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}s.expandByVector(o)}n.boundingBox=s;let a=new Mi;s.getCenter(a.center),a.radius=s.min.distanceTo(s.max)/2,n.boundingSphere=a}function vg(n,e,t){let i=e.attributes,s=[];function r(a,o){return t.getDependency("accessor",a).then(function(l){n.setAttribute(o,l)})}for(let a in i){let o=Od[a]||a.toLowerCase();o in n.attributes||s.push(r(i[a],o))}if(e.indices!==void 0&&!n.index){let a=t.getDependency("accessor",e.indices).then(function(o){n.setIndex(o)});s.push(a)}return mt.workingColorSpace!==di&&"COLOR_0"in i&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${mt.workingColorSpace}" not supported.`),Rs(n,e),nb(n,e,t),Promise.all(s).then(function(){return e.targets!==void 0?J1(n,e.targets,t):n})}var ce=n=>document.getElementById(n),Ai=matchMedia("(pointer:coarse)").matches||"ontouchstart"in window,_t=z;window.addEventListener("error",n=>{let e=document.createElement("div");e.id="err",e.textContent="\u30A8\u30E9\u30FC: "+(n.message||n)+`
`+(n.filename||"")+":"+(n.lineno||""),document.body.appendChild(e)});function bg(n,e){let t=new Audio;return t.src=n,t.loop=!0,t.preload="auto",t.volume=e,t.setAttribute("playsinline",""),t.setAttribute("webkit-playsinline",""),t.addEventListener("ended",()=>{t.currentTime=0,Fr()}),t}var gp={title:bg("assets/title.mp3",.9),game:bg("assets/bgm.mp3",.6)},Hd="title",Dr=gp.title,xo=!0,ut=null;function ib(){try{if(!ut){let n=window.AudioContext||window.webkitAudioContext;n&&(ut=new n)}ut&&ut.state==="suspended"&&ut.resume().catch(()=>{})}catch{}}function sb(n){n!==Hd&&(gp[Hd].pause(),Hd=n,Dr=gp[n],Dr.currentTime=0),Fr()}function Fr(){try{navigator.audioSession&&(navigator.audioSession.type="playback")}catch{}if(ib(),!!xo&&Dr.paused){let n=Dr.play();n&&n.catch&&n.catch(()=>{})}}["pointerdown","touchend","mousedown","click","keydown"].forEach(n=>window.addEventListener(n,Fr,{capture:!0,passive:!0}));document.addEventListener("visibilitychange",()=>{document.hidden?Dr.pause():Op&&Fr()});try{let n=Dr.play();n&&n.catch&&n.catch(()=>{})}catch{}function Zn(){if(!ut)return;let n=ut.currentTime;[988,1319,1976].forEach((e,t)=>{let i=ut.createOscillator(),s=ut.createGain();i.type="triangle",i.frequency.value=e;let r=n+t*.07;s.gain.setValueAtTime(1e-4,r),s.gain.exponentialRampToValueAtTime(.22,r+.01),s.gain.exponentialRampToValueAtTime(1e-4,r+.4),i.connect(s),s.connect(ut.destination),i.start(r),i.stop(r+.45)})}function yn(){if(!ut)return;let n=ut.currentTime,e=ut.createOscillator(),t=ut.createGain();e.type="sine",e.frequency.setValueAtTime(200,n),e.frequency.exponentialRampToValueAtTime(1400,n+.35),t.gain.setValueAtTime(1e-4,n),t.gain.exponentialRampToValueAtTime(.2,n+.05),t.gain.exponentialRampToValueAtTime(1e-4,n+.5),e.connect(t),t.connect(ut.destination),e.start(n),e.stop(n+.55)}var ji=new Yh({antialias:!Ai,powerPreference:"high-performance"});ji.setPixelRatio(Math.min(window.devicePixelRatio||1,Ai?1.5:2));ji.setSize(window.innerWidth,window.innerHeight);ji.shadowMap.enabled=!0;ji.shadowMap.type=aa;ji.toneMapping=_l;ji.toneMappingExposure=1.25;ce("app").appendChild(ji.domElement);var Je=new jo,Qg=new Oe(15769726);Je.fog=new Jo(Qg.getHex(),85e-5);var sn=new Cn(60,window.innerWidth/window.innerHeight,.1,4e3);{let n=new Si(3e3,32,16),e=new Wi({side:Vn,depthWrite:!1,fog:!1,uniforms:{top:{value:new Oe(1778e3)},mid:{value:new Oe(8018586)},bot:{value:Qg},sun:{value:new _t(-.7,.12,-.7).normalize()}},vertexShader:"varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",fragmentShader:`uniform vec3 top; uniform vec3 mid; uniform vec3 bot; uniform vec3 sun; varying vec3 vP;
      void main(){ float h = vP.y; vec3 c = mix(bot, mid, smoothstep(0.0, 0.18, h)); c = mix(c, top, smoothstep(0.15, 0.6, h));
      if(h<0.0) c = mix(bot, vec3(0.35,0.25,0.3), smoothstep(0.0,-0.2,h));
      float s = max(dot(vP, sun), 0.0); c += vec3(1.0,0.6,0.35)*pow(s, 60.0)*1.2 + vec3(1.0,0.5,0.3)*pow(s,6.0)*0.25;
      gl_FragColor = vec4(c,1.0); }`}),t=new Le(n,e);t.renderOrder=-1,t.frustumCulled=!1,Je.add(t),Je.userData.sky=t}Je.add(new dl(11122926,5915968,1.7));var Zi=new ra(16759178,2.6),rb=new _t(-.7,.42,-.58).normalize();Zi.castShadow=!0;Zi.shadow.mapSize.set(Ai?1024:2048,Ai?1024:2048);var No=Zi.shadow.camera;No.left=-70;No.right=70;No.top=70;No.bottom=-70;No.near=1;No.far=1200;Zi.shadow.bias=-6e-4;Zi.shadow.normalBias=.04;Je.add(Zi,Zi.target);var fo=20261207;function en(){fo|=0,fo=fo+1831565813|0;let n=Math.imul(fo^fo>>>15,1|fo);return n=n+Math.imul(n^n>>>7,61|n)^n,((n^n>>>14)>>>0)/4294967296}var $i=n=>n[Math.floor(en()*n.length)],Un=(n,e)=>n+(e-n)*en(),Bt=21,Dt=70,On=18,qn=Dt+On,Ji=Bt*qn+On,ue=Ji/2,To=(Bt-1)/2,hi=.25,nr=n=>-ue+On+n*qn,ir=n=>-ue+On/2+n*qn,Ri=[],ab={plaza:"\u30BB\u30F3\u30C8\u30E9\u30EB\u30D7\u30E9\u30B6",down:"\u30C0\u30A6\u30F3\u30BF\u30A6\u30F3",mid:"\u30DF\u30C3\u30C9\u30BF\u30A6\u30F3",res:"\u4F4F\u5B85\u8857",harbor:"\u30CF\u30FC\u30D0\u30FC\u5730\u533A",park:"\u516C\u5712"};for(let n=0;n<Bt;n++){Ri.push([]);for(let e=0;e<Bt;e++){let t=Math.hypot(n-To,e-To),i=t<.5?"plaza":t<=3.2?"down":t<=6.5?"mid":t<=9.3?"res":"harbor";i!=="plaza"&&i!=="harbor"&&en()<(i==="down"?.05:.1)&&(i="park"),Ri[n].push({i:n,j:e,kind:i,r:t,rects:[]})}}function ob(n,e){let t=n+ue-On,i=e+ue-On,s=Math.floor(t/qn),r=Math.floor(i/qn);if(s<0||r<0||s>=Bt||r>=Bt)return null;let a=t-s*qn,o=i-r*qn;return{b:Ri[s][r],inside:a<Dt&&o<Dt,fx:a,fz:o}}function ex(n,e){let t=n+ue-On/2,i=e+ue-On/2,s=Math.min(Bt-1,Math.max(0,Math.floor(t/qn))),r=Math.min(Bt-1,Math.max(0,Math.floor(i/qn)));return ab[Ri[s][r].kind]}function lb(n){let t=document.createElement("canvas"),i=document.createElement("canvas");t.width=t.height=i.width=i.height=512;let s=t.getContext("2d"),r=i.getContext("2d"),a={glass:"#3d4f66",office:"#c9c3b8",brick:"#9a5a45",ware:"#8c8f93"}[n];if(s.fillStyle=a,s.fillRect(0,0,512,512),r.fillStyle="#000",r.fillRect(0,0,512,512),n==="brick")for(let c=0;c<512;c+=8)for(let h=c/8%2?0:8;h<512;h+=16)s.fillStyle=`rgba(${60+en()*40},${20+en()*20},10,.18)`,s.fillRect(h,c,15,7);let o=64;for(let c=0;c<8;c++)for(let h=0;h<8;h++){let u=h*o,f=c*o,d,m,y,p;if(n==="glass"?(d=u+3,m=f+4,y=o-6,p=o-8):n==="ware"?(d=u+18,m=f+22,y=o-36,p=14):(d=u+14,m=f+14,y=o-28,p=o-26),en()<(n==="ware"?.15:.32)){let _=$i(["#ffd9a0","#ffe8c2","#fff4dc","#ffc978","#cfe6ff"]);s.fillStyle=_,s.fillRect(d,m,y,p),r.fillStyle=_,r.fillRect(d,m,y,p),r.globalAlpha=.5,r.fillStyle="#000",r.fillRect(d,m+p*(.3+en()*.5),y,p),r.globalAlpha=1}else{let _=s.createLinearGradient(d,m,d+y,m+p);n==="glass"?(_.addColorStop(0,"#1d3550"),_.addColorStop(.5,"#4a7195"),_.addColorStop(1,"#22344a")):(_.addColorStop(0,"#1e2430"),_.addColorStop(1,"#3a4356")),s.fillStyle=_,s.fillRect(d,m,y,p)}}s.fillStyle=a,s.fillRect(0,0,3,3);let l=c=>{let h=new Ni(c);return h.wrapS=h.wrapT=ss,h.colorSpace=qt,h.anisotropy=4,h};return{map:l(t),emi:l(i)}}var Up=["glass","office","brick","ware"],ql={};for(let n of Up){let e=lb(n);ql[n]=new xt({map:e.map,emissiveMap:e.emi,emissive:16777215,emissiveIntensity:1.15,vertexColors:!0,roughness:n==="glass"?.35:.85,metalness:n==="glass"?.35:0})}var wo=class{constructor(){this.p=[],this.n=[],this.u=[],this.c=[],this.i=[]}quad(e,t,i,s,r,a,o){let l=this.p.length/3;for(let c of[e,t,i,s])this.p.push(c[0],c[1],c[2]),this.n.push(r[0],r[1],r[2]),this.c.push(o.r,o.g,o.b);this.u.push(...a),this.i.push(l,l+1,l+2,l,l+2,l+3)}box(e,t,i,s,r,a,o,l,c=28){let h=s-e,u=a-i,f=Math.max(1,Math.round(h/(c/8)))/8,d=Math.max(1,Math.round(u/(c/8)))/8,m=t/c,y=r/c;this.quad([e,t,a],[s,t,a],[s,r,a],[e,r,a],[0,0,1],[0,m,f,m,f,y,0,y],o),this.quad([s,t,i],[e,t,i],[e,r,i],[s,r,i],[0,0,-1],[0,m,f,m,f,y,0,y],o),this.quad([s,t,a],[s,t,i],[s,r,i],[s,r,a],[1,0,0],[0,m,d,m,d,y,0,y],o),this.quad([e,t,i],[e,t,a],[e,r,a],[e,r,i],[-1,0,0],[0,m,d,m,d,y,0,y],o);let p=.001;this.quad([e,r,a],[s,r,a],[s,r,i],[e,r,i],[0,1,0],[p,p,p,p,p,p,p,p],l||o)}geometry(){let e=new hn;return e.setAttribute("position",new gt(this.p,3)),e.setAttribute("normal",new gt(this.n,3)),e.setAttribute("uv",new gt(this.u,2)),e.setAttribute("color",new gt(this.c,3)),e.setIndex(this.i),e.computeBoundingSphere(),e}},Ki=n=>new Oe(n),xp=4,yp=Math.ceil(Bt/xp),zp=[];for(let n=0;n<yp*yp;n++){let e={};for(let t of Up)e[t]=new wo;zp.push(e)}var ou=new wo,vo=[],lu=[],Eg=Ki(9276038),Tg=Ki(5212732),wg=Ki(14206888);function cb(n){let e={glass:[16777215,14214911,13168872,15261951],office:[16777215,15787736,14673646,15326411,13620937],brick:[16777215,14268584,15782064,13213840,15261912],ware:[16777215,13687008,14733504,12109e3]}[n];return Ki($i(e))}function hb(n,e,t,i,s,r,a){let l=zp[Math.floor(n.i/xp)*yp+Math.floor(n.j/xp)][a],c=l.p.length/3,h=cb(a),u=h.clone().multiplyScalar(.55),f=hi;if(r>45&&i-e>14&&s-t>14&&en()<.8){let y=r*Un(.55,.75);l.box(e,f,t,i,f+y,s,h,u);let p=(i-e)*Un(.12,.22),g=(s-t)*Un(.12,.22);if(l.box(e+p,f+y,t+g,i-p,f+r,s-g,h,u),r>130){let _=(e+i)/2,b=(t+s)/2;l.box(_-1.2,f+r,b-1.2,_+1.2,f+r+r*.12,b+1.2,u,u)}}else l.box(e,f,t,i,f+r,s,h,u);let d=Math.floor(en()*3);for(let y=0;y<d;y++){let p=Un(2,5),g=Un(2,5),_=Un(e+2,Math.max(e+2,i-2-p)),b=Un(t+2,Math.max(t+2,s-2-g));r<45&&l.box(_,f+r,b,_+p,f+r+Un(1.5,3),b+g,u,u)}let m=10+Math.cbrt((i-e)*(s-t)*r)*2.2;n.rects.push({x0:e,x1:i,z0:t,z1:s,h:f+r,base:f,acc:l,v0:c,v1:l.p.length/3,hp:m,max:m,b:n})}for(let n=0;n<Bt;n++)for(let e=0;e<Bt;e++){let t=Ri[n][e],i=nr(n),s=nr(e);ou.box(i,0,s,i+Dt,hi,s+Dt,Eg,Eg,1e3);for(let[m,y]of[[1.2,1.2],[Dt-1.2,1.2],[1.2,Dt-1.2],[Dt-1.2,Dt-1.2],[Dt/2,1.2],[Dt/2,Dt-1.2],[1.2,Dt/2],[Dt-1.2,Dt/2]])lu.push([i+m,s+y]);if(t.kind==="park"){ou.box(i+4,hi,s+4,i+Dt-4,hi+.06,s+Dt-4,Tg,Tg,1e3);for(let m=0;m<26;m++)vo.push([i+Un(7,Dt-7),s+Un(7,Dt-7),Un(.8,1.5)]);continue}if(t.kind==="plaza"){ou.box(i+4,hi,s+4,i+Dt-4,hi+.03,s+Dt-4,wg,wg,1e3);continue}if(t.kind==="res"||t.kind==="mid")for(let m=10;m<Dt-8;m+=14)en()<.6&&vo.push([i+m,s+2.6,.7]),en()<.6&&vo.push([i+m,s+Dt-2.6,.7]);let r=5,a=i+r,o=s+r,l=Dt-2*r,c=3,h,u;t.kind==="down"?(h=$i([1,2,2]),u=$i([1,2])):t.kind==="mid"?(h=$i([2,2,3]),u=$i([1,2,3])):t.kind==="res"?(h=$i([3,3,4]),u=$i([2,3])):(h=$i([1,2]),u=$i([1,2]));let f=(l-c*(h-1))/h,d=(l-c*(u-1))/u;for(let m=0;m<h;m++)for(let y=0;y<u;y++){let p=a+m*(f+c),g=o+y*(d+c),_=p+f,b=g+d,v=t.kind==="down"?Un(0,1.5):Un(.5,3);p+=v,g+=v,_-=v,b-=v;let A,w;if(t.kind==="down")A=(55+Math.pow(en(),1.6)*170)*(1.25-t.r/3.2*.45),w=en()<.62?"glass":"office";else if(t.kind==="mid")A=16+Math.pow(en(),1.3)*60,w=$i(["office","office","glass","brick"]);else if(t.kind==="res"){if(A=7+en()*14,w=en()<.7?"brick":"office",en()<.12)continue}else A=8+en()*9,w="ware";hb(t,p,g,_,b,A,w)}}var Tr=new Yt;{let n=Ri[To][To],e=new xt({color:16051944,roughness:.5,metalness:.05,emissive:3811888}),t=new ht({color:16760944}),i=[[11,9,60],[9,7,60],[7,5,70],[5,3.2,60],[3.2,.4,90]],s=hi;for(let[l,c,h]of i){let u=new Le(new oi(c,l,h,8),e);u.position.y=s+h/2,u.castShadow=!0,u.receiveShadow=!0,Tr.add(u);let f=new Le(new oi(c+.6,c+.6,1.2,8),t);f.position.y=s+h,Tr.add(f),s+=h}let r=new Le(new Si(1.4,12,8),new ht({color:16724804}));r.position.y=s+1,Tr.add(r),Tr.userData.beacon=r;let a=new Le(new cl(15,.6,8,40),new xt({color:12563616,roughness:.8}));a.rotation.x=Math.PI/2,a.position.y=hi+.5,Je.add(a);let o=new Le(new al(15,40),new xt({color:5214136,roughness:.1,metalness:.3}));o.rotation.x=-Math.PI/2,o.position.y=hi+.35,Je.add(o),Je.add(Tr),n.rects.push({x0:-11.5,x1:11.5,z0:-11.5,z1:11.5,h:400,base:hi,tower:!0,hp:1800,max:1800,b:n})}var Fp=[];for(let n of zp)for(let e of Up){let t=n[e];if(!t.p.length)continue;let i=new Le(t.geometry(),ql[e]);i.castShadow=!0,i.receiveShadow=!0,Je.add(i),t.mesh=i,t.orig=i.geometry.attributes.position.array.slice(),t.ocol=i.geometry.attributes.color.array.slice(),Fp.push(i)}{let n=new Le(ou.geometry(),new xt({vertexColors:!0,roughness:.95}));n.receiveShadow=!0,Je.add(n);let e=new Le(new vt(Ji,4,Ji),new xt({color:5066584,roughness:.9}));e.position.y=-2,e.receiveShadow=!0,Je.add(e);let t=new Le(new Ms(9e3,9e3),new xt({color:2969464,roughness:.15,metalness:.5}));t.rotation.x=-Math.PI/2,t.position.y=-1.6,Je.add(t);let i=document.createElement("canvas");i.width=64,i.height=4;let s=i.getContext("2d");s.fillStyle="#fff",s.fillRect(0,0,36,4);let r=new Ni(i);r.wrapS=ss;let a=new wo,o=.18,l=Ji/7,c=.03,h=Ki(16777215);for(let y=0;y<=Bt;y++){let p=ir(y);a.quad([-ue,c,p+o],[ue,c,p+o],[ue,c,p-o],[-ue,c,p-o],[0,1,0],[0,0,l,0,l,1,0,1],h),a.quad([p-o,c+.002,ue],[p+o,c+.002,ue],[p+o,c+.002,-ue],[p-o,c+.002,-ue],[0,1,0],[0,0,0,1,l,1,l,0],h)}let u=new Le(a.geometry(),new ht({map:r,color:15327944,transparent:!0,alphaTest:.5,depthWrite:!1}));Je.add(u);let f=new wo,d=Ki(14605008);for(let y=0;y<=Bt;y++)for(let p=0;p<Bt;p++){let g=ir(y),_=nr(p);for(let b of[_+1.6,_+Dt-1.6])if(!(b<-ue+2||b>ue-2))for(let v=-On/2+1.5;v<On/2-1;v+=1.6)f.quad([g+v,.025,b+1.2],[g+v+.8,.025,b+1.2],[g+v+.8,.025,b-1.2],[g+v,.025,b-1.2],[0,1,0],[0,0,0,0,0,0,0,0],d),f.quad([b-1.2,.025,g+v+.8],[b+1.2,.025,g+v+.8],[b+1.2,.025,g+v],[b-1.2,.025,g+v],[0,1,0],[0,0,0,0,0,0,0,0],d)}let m=new Le(f.geometry(),new xt({vertexColors:!0,roughness:.9,polygonOffset:!0,polygonOffsetFactor:-2}));m.receiveShadow=!0,Je.add(m)}{let n=new oi(.14,.24,2.6,6);n.translate(0,1.3,0);let e=new na(1.9,0);e.translate(0,3.8,0);let t=new mn(n,new xt({color:5914155,roughness:1}),vo.length),i=new mn(e,new xt({color:16777215,roughness:.9,flatShading:!0}),vo.length),s=new It,r=new Oe;vo.forEach(([a,o,l],c)=>{s.position.set(a,hi,o),s.rotation.y=en()*6,s.scale.setScalar(l),s.updateMatrix(),t.setMatrixAt(c,s.matrix),i.setMatrixAt(c,s.matrix),r.setHSL(Un(.22,.33),Un(.35,.55),Un(.25,.38)),i.setColorAt(c,r)}),i.castShadow=!0,t.castShadow=!0,Je.add(t,i)}{let n=new oi(.07,.1,6,5);n.translate(0,3,0);let e=new vt(.5,.25,.5);e.translate(0,6.1,0);let t=new mn(n,new xt({color:2763827,roughness:.6,metalness:.5}),lu.length),i=new mn(e,new ht({color:16769704}),lu.length),s=new It;lu.forEach(([r,a],o)=>{s.position.set(r,hi,a),s.updateMatrix(),t.setMatrixAt(o,s.matrix),i.setMatrixAt(o,s.matrix)}),Je.add(t,i)}var Ur=[],Bl,Yl=0;{for(let e=0;e<40;e++){let t,i;if(en()<.75){let s=Math.floor(en()*(Bt+1)),r=Un(-ue+20,ue-20);en()<.5?(t=r,i=ir(s)):(t=ir(s),i=r)}else{let s=Ri[Math.floor(en()*Bt)][Math.floor(en()*Bt)];t=nr(s.i)+2.5,i=nr(s.j)+Un(5,Dt-5)}Ur.push({p:new _t(t,1.5,i),got:!1})}let n=new ll(.75,0);n.scale(1,1.3,.45),Bl=new mn(n,new xt({color:16765002,emissive:16753920,emissiveIntensity:1.2,metalness:.5,roughness:.3}),Ur.length),Bl.frustumCulled=!1,Je.add(Bl)}function ub(n){for(let e=0;e<Ur.length;e++){let t=Ur[e];if(Ot.position.copy(t.p),Ot.position.y+=Math.sin(n*2+e)*.25,Ot.rotation.set(0,n*2+e,0),Ot.scale.setScalar(t.got?0:1),Ot.updateMatrix(),Bl.setMatrixAt(e,Ot.matrix),!t.got&&at==="play"){let i=M.pos.x-t.p.x,s=M.pos.z-t.p.z,r=M.pos.y+1-t.p.y;i*i+s*s<2.6&&Math.abs(r)<1.8&&(t.got=!0,Yl++,Zn(),tx(),qe(`\u2605 \u30B9\u30BF\u30FC\u30B2\u30C3\u30C8\uFF01 ${Yl}\u500B\u3081`),ft(200),Yp())}}Ot.scale.setScalar(1),Bl.instanceMatrix.needsUpdate=!0}function tx(){ce("stars").textContent=`\u2605 ${Yl}`}var Ag=0;function qe(n){let e=ce("toast");e.textContent=n,e.classList.add("on"),clearTimeout(Ag),Ag=setTimeout(()=>e.classList.remove("on"),1800)}function Us(n,e,t){let i=n+ue-On,s=e+ue-On,r=Math.floor(i/qn),a=Math.floor(s/qn);for(let o=r-1;o<=r+1;o++)for(let l=a-1;l<=a+1;l++){if(o<0||l<0||o>=Bt||l>=Bt)continue;let c=Ri[o][l].rects;for(let h=0;h<c.length;h++)t(c[h])}}function rr(n,e){Us(n.x,n.z,t=>{if(n.y>t.h)return;let i=Math.max(t.x0,Math.min(n.x,t.x1)),s=Math.max(t.z0,Math.min(n.z,t.z1)),r=n.x-i,a=n.z-s,o=r*r+a*a;if(!(o>e*e))if(o>1e-8){let l=Math.sqrt(o);n.x=i+r/l*e,n.z=s+a/l*e}else{let l=[n.x-t.x0,t.x1-n.x,n.z-t.z0,t.z1-n.z],c=Math.min(...l);c===l[0]?n.x=t.x0-e:c===l[1]?n.x=t.x1+e:c===l[2]?n.z=t.z0-e:n.z=t.z1+e}})}function yi(n,e,t,i){let s=!1,r=n+ue-On,a=t+ue-On,o=Math.floor(r/qn),l=Math.floor(a/qn);if(o<0||l<0||o>=Bt||l>=Bt)return!1;let c=Ri[o][l].rects;for(let h=0;h<c.length&&!s;h++){let u=c[h];e<u.h+i&&n>u.x0-i&&n<u.x1+i&&t>u.z0-i&&t<u.z1+i&&(s=!0)}return s}function ni(n,e){let t=ob(n,e);return!t||!t.inside?0:t.b.kind==="park"&&t.fx>4&&t.fx<Dt-4&&t.fz>4&&t.fz<Dt-4?hi+.06:hi}function Or(n,e){n=Math.max(-ue+3,Math.min(ue-3,n)),e=Math.max(-ue+3,Math.min(ue-3,e));let t=Math.round((n+ue-On/2)/qn),i=Math.round((e+ue-On/2)/qn),s=ir(t),r=ir(i);return Math.abs(n-s)<Math.abs(e-r)?n=s:e=r,[n,e]}var M={seated:!1,seatMesh:null,pos:new _t(0,hi,26),vel:new _t,vy:0,onGround:!0,facing:0,phase:0,amp:0,rig:null,group:new Yt};Je.add(M.group);var po=(n,e,t)=>{let i=Math.max(0,Math.min(1,(t-n)/(e-n)));return i*i*(3-2*i)};function fb(n){let e=n.geometry,t={},i=[],s=(f,d,m,y,p)=>{let g=new _r;return g.name=f,g.userData.wp=new _t(d,m,y),p?(g.position.set(d-p.userData.wp.x,m-p.userData.wp.y,y-p.userData.wp.z),p.add(g)):g.position.set(d,m,y),g.userData.rest=g.position.clone(),t[f]=g,g.userData.idx=i.length,i.push(g),g};s("hips",0,-.06,-.01),s("spine",0,.18,-.02,t.hips),s("chest",0,.44,-.03,t.spine),s("head",0,.68,-.03,t.chest);for(let f of[1,-1]){let d=f>0?"L":"R";s("ua"+d,.19*f,.55,-.03,t.chest),s("fa"+d,.285*f,.25,-.02,t["ua"+d]),s("th"+d,.1*f,-.1,-.01,t.hips),s("sh"+d,.155*f,-.52,-.04,t["th"+d]),s("ft"+d,.18*f,-.86,-.04,t["sh"+d])}let r=e.attributes.position,a=r.count,o=new Uint16Array(a*4),l=new Float32Array(a*4),c=f=>t[f].userData.idx;for(let f=0;f<a;f++){let d=r.getX(f),m=r.getY(f),y=Math.abs(d),p=d>=0?"L":"R",g=new Map,_=(I,C)=>{C>1e-4&&g.set(c(I),(g.get(c(I))||0)+C)},b=I=>{if(m<-.02)_("hips",I);else if(m<.12){let C=(m+.02)/.14;_("hips",I*(1-C)),_("spine",I*C)}else if(m<.34)_("spine",I);else if(m<.5){let C=(m-.34)/.16;_("spine",I*(1-C)),_("chest",I*C)}else if(m<.63)_("chest",I);else if(m<.72){let C=(m-.63)/.09;_("chest",I*(1-C)),_("head",I*C)}else _("head",I)},v=0;if(m<-.22)v=0;else if(m<.42){let I=m>.3?.18:Math.min(.255,.18+(.3-m)*.25);v=y>I?1:0}else m<.66&&(v=po(.15,.22,y)*(1-po(.58,.66,m)));let A=v>.5?0:po(-.06,-.2,m);if(v>0){let I=po(.31,.2,m);_("ua"+p,v*(1-I)),_("fa"+p,v*I)}if(A>0){let I=po(-.46,-.58,m),C=po(-.82,-.9,m);_("th"+p,A*(1-I)),_("sh"+p,A*I*(1-C)),_("ft"+p,A*C)}let w=1-Math.min(1,v)-A;w>0&&b(w);let x=[...g.entries()].sort((I,C)=>C[1]-I[1]).slice(0,4),T=0;for(let I of x)T+=I[1];for(let I=0;I<4;I++)o[f*4+I]=x[I]?x[I][0]:0,l[f*4+I]=x[I]?x[I][1]/T:0}e.setAttribute("skinIndex",new Jr(o,4)),e.setAttribute("skinWeight",new gt(l,4));let h=new Qr(e,n.material);h.add(t.hips),h.updateMatrixWorld(!0);let u=new ea(i);return h.bind(u),h.castShadow=!0,h.receiveShadow=!0,h.frustumCulled=!1,{mesh:h,B:t}}function _p(){let n=new Qa(.3,1.2,4,8);return{mesh:new Le(n,new xt({color:14518357})),B:null}}function db(n,e,t,i){let s=at!=="play",r=s?-1.5:0,a=s?1.5:0;$l.position.x=r,Kl.position.x=a,$l.visible=s||!M.seated,Kl.visible=s||M.seated;let o=M.seatMesh;if(!o)return;let l=Math.min(1,e/7);M.lean=(M.lean||0)+(l-(M.lean||0))*Math.min(1,n*6),o.rotation.x=M.lean*.12,o.rotation.z=Math.sin(i*6.5)*.012*l,o.position.y=.95*.82+Math.sin(i*13)*.012*l+(s?Math.sin(i*1.5)*.008:0)}function pb(n,e,t,i){db(n,e,t,i);let s=M.rig;if(!s||!s.B)return;let r=s.B,a=t?.6:Math.min(1.15,e/6.5);M.amp+=(a-M.amp)*Math.min(1,n*8);let o=M.amp;t||(M.phase+=n*Math.PI*2*(e>.2?.95+e*.075:0));let l=M.phase,c=Math.sin(l),h=Math.cos(l),u=Math.sin(i*1.8),f=.85*o;r.thL.rotation.x=-c*f,r.thR.rotation.x=c*f,r.shL.rotation.x=o*(.15+1.25*Math.max(0,h)),r.shR.rotation.x=o*(.15+1.25*Math.max(0,-h)),r.ftL.rotation.x=-.3*o*Math.max(0,-c),r.ftR.rotation.x=-.3*o*Math.max(0,c),r.uaL.rotation.x=c*.9*o,r.uaR.rotation.x=-c*.9*o,r.uaL.rotation.z=.07*o+u*.012,r.uaR.rotation.z=-.07*o-u*.012,r.faL.rotation.x=-(.15+1.2*o)+Math.min(0,c)*.3*o,r.faR.rotation.x=-(.15+1.2*o)+Math.min(0,-c)*.3*o,r.spine.rotation.x=.16*o+u*.01,r.chest.rotation.y=c*.22*o,r.hips.rotation.y=-c*.14*o,r.head.rotation.x=-.1*o,r.head.rotation.y=-c*.12*o,r.hips.position.y=r.hips.userData.rest.y+(t?0:Math.abs(h)*.07*o-.03*o)+u*.004*(1-o),t&&(r.thL.rotation.x=-.7,r.thR.rotation.x=.35,r.shL.rotation.x=1,r.shR.rotation.x=.4,r.uaL.rotation.x=-.6,r.uaR.rotation.x=.7)}var nx=!1,Op=!1,at="gate";function Bp(n){let e=Math.round(n*100);ce("loadBar").style.width=e+"%",ce("loadTxt").textContent=e>=100?"\u6E96\u5099OK\uFF01":`\u8AAD\u307F\u8FBC\u307F\u4E2D\u2026 ${e}%`}Bp(.05);function ix(n,e,t){fetch(n).then(i=>{if(!i.ok)throw new Error(n+" "+i.status);return i.text()}).then(i=>{let s=atob(i.trim()),r=new Uint8Array(s.length);for(let a=0;a<s.length;a++)r[a]=s.charCodeAt(a);new Jh().parse(r.buffer,"",e,t)}).catch(t)}var mb=2,gu=()=>{--mb===0?gb():Bp(.6)},$l=new Yt,Kl=new Yt;M.group.add($l,Kl);ix("assets/player.glb.txt",n=>{let e=null;n.scene.traverse(t=>{t.isMesh&&!e&&(e=t)});try{M.rig=fb(e)}catch(t){console.error(t),M.rig=_p()}M.rig.mesh.position.y=.952,$l.add(M.rig.mesh),gu()},n=>{console.error(n),M.rig=_p(),M.rig.mesh.position.y=.9,$l.add(M.rig.mesh),gu()});ix("assets/seat.glb.txt",n=>{let e=null;n.scene.traverse(i=>{i.isMesh&&!e&&(e=i)}),e.material.side=Ln,e.castShadow=!0,e.receiveShadow=!0;let t=new Yt;t.add(e),t.scale.setScalar(.82),t.position.y=.95*.82,Kl.add(t),M.seatMesh=t,gu()},n=>{console.error(n);let e=_p().mesh;e.position.y=.9,Kl.add(e),M.seatMesh=e,gu()});function gb(){nx=!0,Bp(1);let n=ce("loginBtn");n.disabled=!1,n.textContent="\u30ED\u30B0\u30A4\u30F3"}ce("gate").addEventListener("click",()=>{Fr(),Op=!0,ce("gate").classList.add("hide"),ce("login").classList.remove("hide"),at="login";try{let n=localStorage.getItem("gc_name");n&&(ce("pname").value=n)}catch{}});var go=0,sx="A",rx=new _t,ax=new _t;ce("loginForm").addEventListener("submit",n=>{if(n.preventDefault(),!nx)return;Fr();let e=(ce("pname").value||"").trim()||"\u30B5\u30D0\u30A4\u30D0\u30FC";try{localStorage.setItem("gc_name",e)}catch{}ce("hudName").textContent=e,ce("login").classList.add("hide"),ce("select").classList.remove("hide"),document.activeElement&&document.activeElement.blur&&document.activeElement.blur(),at="select",yn(),ox("A")});function ox(n){sx=n,document.querySelectorAll("#select .card").forEach(e=>e.classList.toggle("on",e.dataset.c===n))}document.querySelectorAll("#select .card").forEach(n=>n.addEventListener("click",()=>{ox(n.dataset.c),yn()}));ce("startBtn").addEventListener("click",()=>{sb("game"),ce("select").classList.add("hide"),ce("hud").classList.remove("hide"),Ai&&(ce("joy").classList.remove("hide"),ce("tbtns").classList.remove("hide"),ce("help").classList.add("hide")),M.seated=sx==="B",rx.copy(sn.position),ax.copy(zl),at="play",go=0,M.facing=Math.PI,lt=0,fn=.28,_b(),Ir(0),yn(),tx(),qe(`\u3088\u3046\u3053\u305D\u3001${ce("hudName").textContent}\uFF01`)});var Qt={},lt=0,fn=.28,kl=7,mo=7;window.addEventListener("keydown",n=>{if(!(n.target&&n.target.tagName==="INPUT")){if(Qt[n.code]=!0,at==="play"&&n.code==="KeyE"&&!n.repeat&&lr(),at==="play"){let e=n.code.match(/^(?:Digit|Numpad)(\d)$/);e&&Ir((+e[1]+9)%10),(n.code==="KeyF"||n.code==="KeyG")&&(!n.repeat||Tn[At.i].auto)&&(At.firing=!0),n.code==="KeyR"&&Ir(At.i+1),n.code==="KeyT"&&Ir(At.i-1)}at==="play"&&(n.code==="KeyM"&&ec(),n.code==="Space"&&(sr=!0,n.preventDefault()))}});window.addEventListener("keyup",n=>{Qt[n.code]=!1,(n.code==="KeyF"||n.code==="KeyG")&&(At.firing=!1)});window.addEventListener("blur",()=>{for(let n in Qt)Qt[n]=!1});var sr=!1,cu=!1,ti={id:null,x:0,y:0,cx:0,cy:0},xi={id:null,x:0,y:0},Ea=ji.domElement;Ea.addEventListener("contextmenu",n=>n.preventDefault());Ea.addEventListener("pointerdown",n=>{if(at==="play"){if(n.pointerType==="mouse"&&n.button===0){At.firing=!0;return}if(xi.id===null){xi.id=n.pointerId,xi.x=n.clientX,xi.y=n.clientY;try{Ea.setPointerCapture(n.pointerId)}catch{}}}});Ea.addEventListener("pointermove",n=>{if(n.pointerId!==xi.id)return;let e=Ai?.006:.005;de.lastLook=yu.elapsedTime,lt-=(n.clientX-xi.x)*e,fn=Math.max(-.25,Math.min(1.2,fn+(n.clientY-xi.y)*e)),xi.x=n.clientX,xi.y=n.clientY});var lx=n=>{n.pointerId===xi.id&&(xi.id=null)};window.addEventListener("pointerup",n=>{n.pointerType==="mouse"&&n.button===0&&(At.firing=!1)});Ea.addEventListener("pointerup",lx);Ea.addEventListener("pointercancel",lx);Ea.addEventListener("wheel",n=>{kl=Math.max(3,Math.min(25,kl*(n.deltaY>0?1.1:.9)))},{passive:!0});var Ma=ce("joy"),cx=Ma.querySelector("i");Ma.addEventListener("pointerdown",n=>{ti.id=n.pointerId;let e=Ma.getBoundingClientRect();ti.cx=e.left+e.width/2,ti.cy=e.top+e.height/2,Ma.setPointerCapture(n.pointerId),ux(n)});Ma.addEventListener("pointermove",n=>{n.pointerId===ti.id&&ux(n)});var hx=n=>{n.pointerId===ti.id&&(ti.id=null,ti.x=ti.y=0,cx.style.transform="")};Ma.addEventListener("pointerup",hx);Ma.addEventListener("pointercancel",hx);function ux(n){let e=n.clientX-ti.cx,t=n.clientY-ti.cy,i=Math.hypot(e,t),s=55;i>s&&(e=e/i*s,t=t/i*s),ti.x=e/s,ti.y=t/s,cx.style.transform=`translate(${e}px,${t}px)`}ce("tFire").addEventListener("pointerdown",n=>{n.stopPropagation(),At.firing=!0});ce("tFire").addEventListener("pointerup",()=>{At.firing=!1});ce("tFire").addEventListener("pointercancel",()=>{At.firing=!1});ce("tJump").addEventListener("pointerdown",n=>{n.stopPropagation(),sr=!0,Qt.Space=!0});ce("tJump").addEventListener("pointerup",()=>{Qt.Space=!1});ce("tJump").addEventListener("pointercancel",()=>{Qt.Space=!1});ce("tDash").addEventListener("pointerdown",n=>{n.stopPropagation(),cu=!cu,ce("tDash").classList.toggle("on",cu)});ce("btnBgm").addEventListener("click",()=>{xo=!xo,ce("btnBgm").textContent=xo?"BGM ON":"BGM OFF",xo?Fr():Dr.pause()});ce("sound").addEventListener("click",()=>Fr());setInterval(()=>{ce("sound").classList.toggle("hide",!(Op&&xo&&Dr.paused))},700);var xu=1024,gn=xu/Ji,Ao=document.createElement("canvas");Ao.width=Ao.height=xu;{let n=Ao.getContext("2d");n.fillStyle="#3b3d45",n.fillRect(0,0,xu,xu);let e=t=>(t+ue)*gn;for(let t=0;t<Bt;t++)for(let i=0;i<Bt;i++){let s=Ri[t][i];n.fillStyle=s.kind==="park"?"#4f8a3c":s.kind==="plaza"?"#d8c7a8":"#8d8a86",n.fillRect(e(nr(t)),e(nr(i)),Dt*gn,Dt*gn);for(let r of s.rects){let a=Math.min(1,r.h/200);n.fillStyle=`rgb(${Math.round(200-a*120)},${Math.round(190-a*120)},${Math.round(205-a*90)})`,n.fillRect(e(r.x0),e(r.z0),(r.x1-r.x0)*gn,(r.z1-r.z0)*gn)}}n.fillStyle="#ff3344",n.beginPath(),n.arc(e(0),e(0),7,0,7),n.fill()}var kp=ce("mini"),nt=kp.getContext("2d"),fx=[];function xb(){let n=kp.width,e=300*1.6,t=(M.pos.x+ue)*gn,i=(M.pos.z+ue)*gn;nt.save(),nt.fillStyle="#2d4f78",nt.fillRect(0,0,n,n),nt.beginPath(),nt.arc(n/2,n/2,n/2,0,7),nt.clip(),nt.translate(n/2,n/2),nt.rotate(lt),nt.drawImage(Ao,t-e/2,i-e/2,e,e,-n/2,-n/2,n,n);let s=n/e;nt.fillStyle="#ffd04a";for(let r of Ur)if(!r.got){let a=((r.p.x+ue)*gn-t)*s,o=((r.p.z+ue)*gn-i)*s;Math.abs(a)<n/2&&Math.abs(o)<n/2&&(nt.beginPath(),nt.arc(a,o,6,0,7),nt.fill())}if(!O.ride){let r=((O.x+ue)*gn-t)*s,a=((O.z+ue)*gn-i)*s;Math.abs(r)<n/2&&Math.abs(a)<n/2&&(nt.fillStyle="#7dff5a",nt.strokeStyle="#000",nt.lineWidth=3,nt.strokeRect(r-7,a-7,14,14),nt.fillRect(r-7,a-7,14,14))}for(let r of fx)if(r.on){let a=((r.x+ue)*gn-t)*s,o=((r.z+ue)*gn-i)*s,l=Math.hypot(a,o),c=n/2-13;l>c&&(a*=c/l,o*=c/l),nt.fillStyle=r.c,nt.strokeStyle="#000",nt.lineWidth=3,nt.beginPath(),nt.moveTo(a,o-12),nt.lineTo(a+10,o),nt.lineTo(a,o+12),nt.lineTo(a-10,o),nt.closePath(),nt.stroke(),nt.fill()}nt.restore(),nt.save(),nt.translate(n/2,n/2),nt.rotate(-(M.facing-lt)+Math.PI),nt.fillStyle="#fff",nt.strokeStyle="#000",nt.lineWidth=3,nt.beginPath(),nt.moveTo(0,-16),nt.lineTo(11,12),nt.lineTo(0,6),nt.lineTo(-11,12),nt.closePath(),nt.stroke(),nt.fill(),nt.restore()}var Mp=ce("bigCanvas"),En=Mp.getContext("2d");function yb(){En.fillStyle="#2d4f78",En.fillRect(0,0,1024,1024);let n=40,e=1024-n*2;En.drawImage(Ao,n,n,e,e);let t=i=>n+(i+ue)/Ji*e;En.fillStyle="#ffd04a";for(let i of Ur)i.got||(En.beginPath(),En.arc(t(i.p.x),t(i.p.z),7,0,7),En.fill());En.fillStyle="#fff",En.strokeStyle="#e33",En.lineWidth=4,En.beginPath(),En.arc(t(M.pos.x),t(M.pos.z),11,0,7),En.fill(),En.stroke(),En.font="bold 26px sans-serif",En.fillStyle="#fff",En.textAlign="center",En.fillText("YOU",t(M.pos.x),t(M.pos.z)-18),En.fillText("HARBOR",512,30),En.fillText("DOWNTOWN",512,572)}function ec(n){let e=ce("bigmap"),t=n!==void 0?n:e.classList.contains("hide");e.classList.toggle("hide",!t),t&&yb()}ce("btnMap").addEventListener("click",()=>ec());kp.addEventListener("click",()=>ec(!0));ce("mapClose").addEventListener("click",()=>ec(!1));Mp.addEventListener("click",n=>{let e=Mp.getBoundingClientRect(),t=(n.clientX-e.left)/e.width*1024,i=(n.clientY-e.top)/e.height*1024,s=40,r=1024-s*2,a=(t-s)/r*Ji-ue,o=(i-s)/r*Ji-ue;[a,o]=Or(a,o),M.pos.set(a,0,o),M.vy=0,M.vel.set(0,0,0),yn(),ec(!1),qe("\u30EF\u30FC\u30D7\uFF01 "+ex(a,o))});var Tn=[{n:"\u30D4\u30B9\u30C8\u30EB",rate:.2,auto:!1,speed:160,spread:.004,pel:1,snd:[900,.12,.5],c:16769658,parts:[[.05,.07,.26,0,.05,.1,0],[.05,.13,.06,0,-.04,0,1],[.035,.035,.1,0,.03,.27,0]],muz:.33},{n:"\u30EA\u30DC\u30EB\u30D0\u30FC",rate:.42,auto:!1,speed:170,spread:.003,pel:1,snd:[500,.2,.9],c:16765040,parts:[[.045,.06,.3,0,.06,.12,2],[.06,.07,.08,0,.05,.06,1],[.05,.14,.06,0,-.04,0,1],[.03,.03,.16,0,.05,.36,2]],muz:.46},{n:"\u30B5\u30D6\u30DE\u30B7\u30F3\u30AC\u30F3",rate:.055,auto:!0,speed:150,spread:.03,pel:1,snd:[1400,.07,.35],c:16769658,parts:[[.06,.1,.34,0,.05,.12,0],[.04,.2,.05,0,-.12,.1,1],[.05,.12,.06,0,-.04,-.02,1],[.03,.03,.14,0,.06,.35,2]],muz:.44},{n:"\u30A2\u30B5\u30EB\u30C8\u30E9\u30A4\u30D5\u30EB",rate:.09,auto:!0,speed:190,spread:.014,pel:1,snd:[1e3,.1,.55],c:16766042,parts:[[.06,.1,.55,0,.05,.2,0],[.05,.2,.06,0,-.12,.18,1],[.07,.13,.26,0,.03,-.2,1],[.03,.03,.3,0,.07,.6,2],[.04,.04,.12,0,.13,.22,2]],muz:.76},{n:"\u30B7\u30E7\u30C3\u30C8\u30AC\u30F3",rate:.75,auto:!1,speed:130,spread:.07,pel:9,snd:[380,.28,1],c:16760928,parts:[[.06,.08,.75,0,.05,.3,1],[.07,.06,.3,0,-.03,.38,0],[.07,.12,.22,0,0,-.2,1],[.04,.04,.1,0,.04,.78,2]],muz:.84},{n:"\u30B9\u30CA\u30A4\u30D1\u30FC",rate:1.1,auto:!1,speed:420,spread:5e-4,pel:1,snd:[300,.35,1],c:16773296,parts:[[.05,.08,1,0,.05,.35,0],[.06,.12,.3,0,.02,-.3,1],[.05,.05,.3,0,.13,.3,2],[.025,.025,.28,0,.07,1,2]],muz:1.15},{n:"\u30DF\u30CB\u30AC\u30F3",rate:.03,auto:!0,speed:170,spread:.05,pel:1,snd:[1100,.06,.4],c:16756800,parts:[[.1,.12,.3,0,.05,0,1],[.025,.025,.6,.04,.09,.4,2],[.025,.025,.6,-.04,.09,.4,2],[.025,.025,.6,0,.02,.4,2],[.07,.07,.05,0,.05,.7,0]],muz:.72},{n:"\u30ED\u30B1\u30C3\u30C8\u30E9\u30F3\u30C1\u30E3\u30FC",rate:1.3,auto:!1,speed:60,spread:0,pel:1,rocket:!0,snd:[200,.4,1],c:16742960,parts:[[.12,.12,.9,0,.08,.15,0],[.16,.16,.1,0,.08,.62,1],[.05,.1,.08,0,-.02,.05,1]],muz:.72},{n:"\u30EC\u30FC\u30B6\u30FC\u30AC\u30F3",rate:.13,auto:!0,speed:260,spread:.004,pel:1,laser:!0,snd:[1800,.15,0],c:4253951,parts:[[.06,.09,.4,0,.05,.15,3],[.04,.04,.22,0,.05,.42,4],[.05,.12,.06,0,-.04,0,1]],muz:.55},{n:"\u30D7\u30E9\u30BA\u30DE\u30AD\u30E3\u30CE\u30F3",rate:.55,auto:!1,speed:80,spread:.01,pel:1,plasma:!0,snd:[260,.3,0],c:11555071,parts:[[.1,.1,.5,0,.06,.15,3],[.14,.14,.12,0,.06,.5,4],[.05,.12,.06,0,-.05,0,1]],muz:.62}],dx=[new xt({color:2764084,roughness:.45,metalness:.7}),new xt({color:5913382,roughness:.8}),new xt({color:9344158,roughness:.3,metalness:.9}),new xt({color:3817293,roughness:.3,metalness:.6}),new ht({color:10483967})];Tn.forEach(n=>{let e=new Yt;for(let[i,s,r,a,o,l,c]of n.parts){let h=new Le(new vt(i,s,r),n.plasma&&c===4?new ht({color:14192895}):dx[c]);h.position.set(a,o,l),h.castShadow=!0,e.add(h)}let t=new It;t.position.set(0,.06,n.muz),e.add(t),n.mesh=e,n.muzzle=t});[2,5,1.2,2.2,1.6,16,1.4,70,2.6,28].forEach((n,e)=>{Tn[e].dmg=n});Tn[7].splash=11;Tn[9].splash=6;var At={i:0,cd:0,kick:0,firing:!1,holder:new Yt};M.group.add(At.holder);At.holder.position.set(.28,1.02,.32);var hs=new Le(new Si(.16,8,6),new ht({color:16771488,transparent:!0,opacity:.95,blending:as,depthWrite:!1}));hs.visible=!1;Je.add(hs);var Hl=0;function Ir(n){n=(n+Tn.length)%Tn.length,At.holder.remove(...At.holder.children),At.i=n,At.holder.add(Tn[n].mesh),At.cd=.15,document.querySelectorAll("#weapons button").forEach((t,i)=>t.classList.toggle("on",i===n));let e=ce("wCur");e&&(e.textContent=`${n+1}. ${Tn[n].n}`,ce("weapons").classList.remove("open")),at==="play"&&qe(`${n<10?(n+1)%10:"\u2605"}: ${Tn[n].n}`)}function _b(){let n=ce("weapons");n.childElementCount||Tn.forEach((e,t)=>{let i=document.createElement("button");i.innerHTML=`<i>${t<10?(t+1)%10:"\u2605"}</i>${e.n}`,i.addEventListener("pointerdown",s=>{s.stopPropagation(),Ir(t)}),n.appendChild(i)})}var wu=[],Hp=[],Mb=new vt(1,1,1),vb=new na(1,0);function px(n){return new ht({color:n,transparent:!0,opacity:.95,blending:as,depthWrite:!1})}for(let n=0;n<90;n++){let e=new Le(Mb,px(16769658));e.visible=!1,Je.add(e),wu.push({m:e,v:new _t,life:0,type:""})}for(let n=0;n<40;n++){let e=new Le(vb,px(16762976));e.visible=!1,Je.add(e),Hp.push({m:e,life:0,max:.3,r:1})}function Pt(n,e,t,i){let s=Hp.find(r=>r.life<=0);s&&(s.m.position.copy(n),s.m.material.color.setHex(t),s.life=s.max=i||.25,s.r=e,s.m.visible=!0)}var wr=null;function vp(n){if(!ut)return;let e=ut.currentTime,[t,i,s]=n.snd;if(!wr){wr=ut.createBuffer(1,ut.sampleRate*.6,ut.sampleRate);let l=wr.getChannelData(0);for(let c=0;c<l.length;c++)l[c]=Math.random()*2-1}let r=ut.createGain();if(r.gain.setValueAtTime(1e-4,e),r.gain.exponentialRampToValueAtTime(.5,e+.005),r.gain.exponentialRampToValueAtTime(1e-4,e+i),r.connect(ut.destination),s>0){let l=ut.createBufferSource();l.buffer=wr;let c=ut.createBiquadFilter();c.type="lowpass",c.frequency.setValueAtTime(t*4,e),c.frequency.exponentialRampToValueAtTime(t,e+i);let h=ut.createGain();h.gain.value=s,l.connect(c),c.connect(h),h.connect(r),l.start(e),l.stop(e+i+.05)}let a=ut.createOscillator();a.type=n.laser?"sawtooth":n.plasma?"square":"sine",a.frequency.setValueAtTime(n.laser?t:t*.4,e),a.frequency.exponentialRampToValueAtTime(n.laser?t*.25:40,e+i);let o=ut.createGain();o.gain.value=n.laser||n.plasma?.5:.8,a.connect(o),o.connect(r),a.start(e),a.stop(e+i+.05)}var er=new _t,eu=new _t,cs=new _t,ZR=new _t;function Sb(){let n=Tn[At.i];if(At.cd=n.rate,At.kick=1,n.muzzle.getWorldPosition(er),n.shoot){zr(eu),cs.copy(eu).sub(er).normalize(),n.shoot(er,cs),vp(n);return}zr(eu);for(let e=0;e<n.pel;e++){let t=wu.find(r=>r.life<=0);if(!t)break;cs.copy(eu).sub(er).normalize(),cs.x+=(Math.random()-.5)*n.spread*2,cs.y+=(Math.random()-.5)*n.spread*2,cs.z+=(Math.random()-.5)*n.spread*2,cs.normalize(),t.m.position.copy(er),t.v.copy(cs).multiplyScalar(n.speed),t.life=2.2,t.g=n,t.m.visible=!0,t.m.material.color.setHex(n.c);let i=n.rocket?.7:n.plasma?.5:n.laser?2.2:1.2,s=n.rocket?.22:n.plasma?.5:n.laser?.07:.045;t.m.scale.set(s,s,i),t.m.lookAt(er.x+cs.x,er.y+cs.y,er.z+cs.z)}hs.position.copy(er),hs.scale.setScalar(n.rocket?2.2:n.pel>1?1.8:1),hs.material.color.setHex(n.laser?7401727:n.plasma?12615935:16771488),hs.visible=!0,Hl=.05,vp(n)}function bb(n){At.cd-=n,At.kick=Math.max(0,At.kick-n*9),At.holder.position.z=.32-At.kick*.07,At.holder.rotation.x=-At.kick*.12,Hl>0&&(Hl-=n,Hl<=0&&(hs.visible=!1)),at==="play"&&At.firing&&At.cd<=0&&!q.ride&&!O.ride&&(Tn[At.i].auto||(At.firing=!1),Sb(),M.facing+=Math.atan2(Math.sin(lt+Math.PI-M.facing),Math.cos(lt+Math.PI-M.facing))*.5);for(let e of wu){if(e.life<=0)continue;e.life-=n;let t=Math.ceil(e.v.length()*n/1.5),i=n/t,s=e.life<=0;for(let r=0;r<t&&!s;r++){e.m.position.addScaledVector(e.v,i);let a=e.m.position,o=a.y<.15?null:$n(a.x,a.y,a.z,0);(a.y<.15||o||Fb(a,e.g,e.v))&&(s=!0,o&&e.g.dmg&&wn(o,e.g.dmg),e.g.onHit&&e.g.onHit(a),e.g.splash?(Pt(a,e.g.splash*.45,e.g.rocket?16751168:e.g.c,.45),Pt(a,e.g.splash*.25,16771488,.3),_n(a.x,a.y,a.z,e.g.splash,e.g.dmg)):Pt(a,.6,e.g.c,.25))}s&&(e.life=0,e.m.visible=!1)}for(let e of Hp){if(e.life<=0)continue;e.life-=n;let t=1-Math.max(0,e.life)/e.max;e.m.scale.setScalar(e.r*(.3+t)),e.m.material.opacity=.95*(1-t),e.life<=0&&(e.m.visible=!1)}}var yu=new yl,zl=new _t(0,1.5,26),Eb=new _t,Tb=new _t,Gd=0;function mx(){let n=Math.min(.05,yu.getDelta()),e=yu.elapsedTime,t=0,i=!1;if(at==="play"){let r=0,a=0;(Qt.KeyW||Qt.ArrowUp)&&(a+=1),(Qt.KeyS||Qt.ArrowDown)&&(a-=1),(Qt.KeyA||Qt.ArrowLeft)&&(r-=1),(Qt.KeyD||Qt.ArrowRight)&&(r+=1),Qt.KeyQ&&(lt+=n*2),Qt.KeyC&&(lt-=n*2),(ti.id!==null||ti.x||ti.y)&&(r+=ti.x,a-=ti.y);let o=Math.hypot(r,a);o>1&&(r/=o,a/=o);let l=Qt.ShiftLeft||Qt.ShiftRight||cu,c=(l?14:7)*P.speedMul*(us?1.8:1)*P.slow*(1+(Xn-1)*.22);if(q.ride)hE(n,r,a,l),t=q.sp;else if(O.ride)YE(n,r,a,l),t=Math.abs(O.v);else if(de.car)zb(n,r,a,l),t=Math.abs(de.v);else{let h=-Math.sin(lt),u=-Math.cos(lt),f=Math.cos(lt),d=-Math.sin(lt),m=(h*a+f*r)*c,y=(u*a+d*r)*c,p=M.onGround?12:4;M.vel.x+=(m-M.vel.x)*Math.min(1,n*p),M.vel.z+=(y-M.vel.z)*Math.min(1,n*p),sr&&M.onGround&&(M.vy=(l?11:9)*(us?1.6:1)*(1+(Xn-1)*.25),M.onGround=!1),sr=!1,M.vy-=P.grav*n,pT(n),M.pos.x+=M.vel.x*n,M.pos.z+=M.vel.z*n,M.pos.y+=M.vy*n,rr(M.pos,.42),Ub(),M.pos.x=Math.max(-ue+1,Math.min(ue-1,M.pos.x)),M.pos.z=Math.max(-ue+1,Math.min(ue-1,M.pos.z));let g=ni(M.pos.x,M.pos.z);if(M.pos.y<=g?(M.pos.y=g,M.vy=0,M.onGround=!0):M.pos.y-g>.3?M.onGround=!1:M.vy<=0&&(M.pos.y=g,M.vy=0,M.onGround=!0),i=!M.onGround,t=Math.hypot(M.vel.x,M.vel.z),t>.3){let b=Math.atan2(M.vel.x,M.vel.z)-M.facing;b=Math.atan2(Math.sin(b),Math.cos(b)),M.facing+=b*Math.min(1,n*12)}}}else M.pos.y=hi;M.group.position.copy(M.pos),M.group.rotation.y=M.facing,pb(n,t,i,e);let s=Eb.set(M.pos.x,M.pos.y+(de.car?.9:M.seated?1.25:1.55)*(1+(Xn-1)*.8)+Ta,M.pos.z);if(at==="play"){let r=Math.cos(fn),a=Tb.set(Math.sin(lt)*r,Math.sin(fn),Math.cos(lt)*r),o=(de.car||q.ride||O.ride?kl*1.9:us?kl*1.6:kl)*(1+(Xn-1)*.5),l=o;for(let u=1;u<=24;u++){let f=u/24*o;if(Xn<2&&yi(s.x+a.x*f,s.y+a.y*f,s.z+a.z*f,.35)){l=Math.max(1.2,f-.6);break}}mo+=(l-mo)*Math.min(1,n*(l<mo?20:3));let c=new _t(s.x+a.x*mo,Math.max(.5,s.y+a.y*mo),s.z+a.z*mo);go=Math.min(1,go+n/1.4);let h=go*go*(3-2*go);sn.position.lerpVectors(rx,c,h),zl.lerpVectors(ax,s,h),sn.lookAt(zl),Nt.roll&&sn.rotateZ(Nt.roll),Ab(n)}else{let r=Math.sin(e*.18)*.75,a=5.2+Math.sin(e*.11)*.6;sn.position.set(M.pos.x+Math.sin(r)*a,M.pos.y+1.6+Math.sin(e*.23)*.4,M.pos.z+Math.cos(r)*a);let o=at==="select",l=o?0:window.innerWidth>640?-1.1:0;zl.set(M.pos.x+Math.cos(r)*l,M.pos.y+(o?1.1:window.innerWidth>640?1.6:.9),M.pos.z-Math.sin(r)*l),o&&sn.position.set(M.pos.x+Math.sin(r*.3)*6.5,M.pos.y+1.6,M.pos.z+Math.cos(r*.3)*6.5),sn.lookAt(zl),M.facing=at==="select"?0:r*.4}Je.userData.sky.position.copy(sn.position),Zi.position.copy(M.pos).addScaledVector(rb,500),Zi.target.position.copy(M.pos),Db(n),bb(n),Yb(n,e),ub(e),Tr.userData.beacon.visible=Math.sin(e*4)>0,at==="play"&&(Gd-=n,Gd<=0&&(Gd=.15,ce("hudSpeed").textContent=Math.round(t*3.6),ce("hudArea").textContent=ex(M.pos.x,M.pos.z)),xb()),ji.render(Je,sn),requestAnimationFrame(mx)}function wb(){sn.aspect=window.innerWidth/window.innerHeight,sn.updateProjectionMatrix(),ji.setSize(window.innerWidth,window.innerHeight)}window.addEventListener("resize",wb);var P={grav:26,speedMul:1,npcScale:1,chaos:0,carBoom:0,follow:!1,dance:!1,breath:0,destroyed:0},De=0;function Ab(n){De>.001&&(sn.position.x+=(Math.random()-.5)*De,sn.position.y+=(Math.random()-.5)*De,sn.position.z+=(Math.random()-.5)*De,De*=Math.pow(.02,n))}function $n(n,e,t,i){let s=n+ue-On,r=t+ue-On,a=Math.floor(s/qn),o=Math.floor(r/qn);if(a<0||o<0||a>=Bt||o>=Bt)return null;let l=Ri[a][o].rects;for(let c=0;c<l.length;c++){let h=l[c];if(e<h.h+i&&n>h.x0-i&&n<h.x1+i&&t>h.z0-i&&t<h.z1+i)return h}return null}var hu=[],ya=[],xa=[],Rb=["\u30D3\u30EB\u304C\u751F\u3048\u3066\u304D\u307E\u3057\u305F\uFF08\u65EC\uFF09","\u30D3\u30EB\u300C\u623B\u308A\u307E\u3057\u305F\u3002\u304A\u571F\u7523\u306F\u3042\u308A\u307E\u305B\u3093\u300D","\u518D\u5EFA\u7BC9\uFF08\u7121\u8A31\u53EF\uFF09","\u306B\u3087\u304D","\u30D3\u30EB\u304C\u53CD\u7701\u3057\u3066\u623B\u3063\u3066\u304D\u305F","\u5EFA\u3066\u76F4\u3057\u307E\u3057\u305F\u3002\u9AD8\u3055\u306F\u6C17\u5206\u3067\u3059"],_u=Ao.getContext("2d");function uu(n,e){let t=n.acc;if(!t)return;let i=t.mesh.geometry.attributes.color,s=i.array,r=t.ocol;for(let a=n.v0*3;a<n.v1*3;a++)s[a]=r[a]*e;i.needsUpdate=!0}function wn(n,e){!n||n.dead||(n.hp-=e,n.hp<=0?Cb(n):uu(n,.3+.7*n.hp/n.max))}function nn(n){if(!ut)return;let e=ut.currentTime;if(!wr){wr=ut.createBuffer(1,ut.sampleRate*.6,ut.sampleRate);let r=wr.getChannelData(0);for(let a=0;a<r.length;a++)r[a]=Math.random()*2-1}let t=ut.createBufferSource();t.buffer=wr,t.loop=!0;let i=ut.createBiquadFilter();i.type="lowpass",i.frequency.setValueAtTime(500,e),i.frequency.exponentialRampToValueAtTime(60,e+1.4);let s=ut.createGain();s.gain.setValueAtTime(1e-4,e),s.gain.exponentialRampToValueAtTime(.7*n,e+.04),s.gain.exponentialRampToValueAtTime(1e-4,e+1.5),t.connect(i),i.connect(s),s.connect(ut.destination),t.start(e),t.stop(e+1.6)}var Er=null;function Cb(n){n.dead=!0,n.hp=0;let e=n.b.rects,t=e.indexOf(n);t>=0&&e.splice(t,1),P.destroyed++;let i=n.h-n.base,s=(n.x0+n.x1)/2,r=(n.z0+n.z1)/2,a=Math.max(n.x1-n.x0,n.z1-n.z0)/2,o=Math.hypot(s-M.pos.x,r-M.pos.z);if(o<260&&(nn(Math.min(1,.35+i/150)*Math.max(.2,1-o/260)),De=Math.max(De,Math.min(1.2,i/90)*Math.max(0,1-o/200))),_u.fillStyle="#463a36",_u.fillRect((n.x0+ue)*gn,(n.z0+ue)*gn,(n.x1-n.x0)*gn,(n.z1-n.z0)*gn),n.tower){Er={t:0},P.towerDown=!0,ft(5e3,"\u30BF\u30EF\u30FC\u300C\u3053\u306E\u305F\u3073\u306F\u3001\u8AA0\u306B\u3001\u7533\u3057\u8A33\u3054\u3056\u3044\u307E\u305B\u3093\u3067\u3057\u305F\u300D");return}if(hu.push({r:n,t:0,dur:Math.min(3.2,.9+i/60)}),ft(Math.round(40+i*4),i>60?Xe(Wb):null),ar(s,n.base,r,Math.min(36,8+i/4),a,Math.min(i,40)),_n(s,1,r,a+5,0,!0),i>45)for(let l of e.slice())l.dead||wn(l,i*.3)}function Ib(n){for(let e=hu.length-1;e>=0;e--){let t=hu[e];t.t+=n/t.dur;let i=Math.min(1,t.t),s=i*i,r=t.r,a=r.acc,o=a.mesh.geometry.attributes.position,l=o.array,c=a.orig,h=r.f||1,u=r.h-r.base,f=Math.min(1,1.3/u),d=(1-s*(1-f))*h,m=(1-i)*.45;for(let y=r.v0;y<r.v1;y++){let p=y*3;l[p+1]=r.base+(c[p+1]-r.base)*d,l[p]=c[p]+Math.sin(y*12.9898+t.t*90)*m,l[p+2]=c[p+2]+Math.cos(y*78.233+t.t*70)*m}o.needsUpdate=!0,Math.random()<n*14&&(ci.set(oe(r.x0,r.x1),r.base+u*d*Math.random(),oe(r.z0,r.z1)),Pt(ci,3+Math.random()*4,9076600,.7)),i>=1&&(hu.splice(e,1),uu(r,.28),ya.push({r,t:45+Math.random()*50}))}for(let e=ya.length-1;e>=0;e--){let t=ya[e];if(t.t-=n,t.t>0)continue;let i=t.r,s=de.car?de.car.x:M.pos.x,r=de.car?de.car.z:M.pos.z;if(s>i.x0-3&&s<i.x1+3&&r>i.z0-3&&r<i.z1+3){t.t=3;continue}ya.splice(e,1);let a=(i.h-i.base)/(i.f||1);i.f=t.boost?1.7+Math.random()*1.8:Math.random()<.5?1:.35+Math.random()*1.6,i.h=i.base+a*i.f,xa.push({r:i,t:0}),Math.hypot((i.x0+i.x1)/2-s,(i.z0+i.z1)/2-r)<150&&qe(Xe(Rb))}for(let e=xa.length-1;e>=0;e--){let t=xa[e];t.t+=n/2.6;let i=Math.min(1,t.t),s=1-(1-i)*(1-i),r=t.r,a=r.acc,o=a.mesh.geometry.attributes.position,l=o.array,c=a.orig;if(t.f0&&r.dead){xa.splice(e,1),r.growing=!1;continue}let h=((t.f0||0)+(r.f-(t.f0||0))*s)*(1+Math.sin(i*9)*.12*(1-i)),u=(1-i)*.3;for(let f=r.v0;f<r.v1;f++){let d=f*3;l[d+1]=r.base+(c[d+1]-r.base)*h,l[d]=c[d]+Math.sin(f*12.9898+t.t*60)*u,l[d+2]=c[d+2]+Math.cos(f*78.233+t.t*50)*u}if(o.needsUpdate=!0,t.f0||uu(r,.28+.72*i),i>=1){if(xa.splice(e,1),r.dead=!1,r.growing=!1,t.f0){let f=r.b.rects.indexOf(r);f>=0&&r.b.rects.splice(f,1),uu(r,1)}r.max=10+Math.cbrt((r.x1-r.x0)*(r.z1-r.z0)*(r.h-r.base))*2.2,r.hp=r.max,r.b.rects.push(r),_u.fillStyle="#b9b0c4",_u.fillRect((r.x0+ue)*gn,(r.z0+ue)*gn,(r.x1-r.x0)*gn,(r.z1-r.z0)*gn)}}if(Er){Er.t=Math.min(1,Er.t+n/3.5);let e=Er.t*Er.t;if(Tr.rotation.z=-e*1.5,Tr.position.y=-e*4,Er.t>=1){Er=null,De=2,nn(1);for(let t=14;t<345;t+=6){let i=$n(t,5,0,8)||$n(t,5,-9,4)||$n(t,5,9,4);i&&wn(i,99999),_n(t,2,0,12,0,!0)}}}}var ci=new _t,oe=(n,e)=>n+(e-n)*Math.random(),Xe=n=>n[Math.floor(Math.random()*n.length)],Au=Ai?140:280,Gp=[],Ro=new mn(new vt(1,1,1),new xt({color:10130572,roughness:.9}),Au);Ro.frustumCulled=!1;Ro.castShadow=!0;Je.add(Ro);{let n=new Qe().makeScale(0,0,0);for(let e=0;e<Au;e++)Gp.push({p:new _t,v:new _t,r:new _t,w:new _t,life:0,s:1}),Ro.setMatrixAt(e,n)}var Vd=0,Sp=0;function ar(n,e,t,i,s,r){for(let a=0;a<i;a++){let o=Gp[Vd];Vd=(Vd+1)%Au;let l=Math.random()*6.283,c=3+Math.random()*12;o.p.set(n+(Math.random()-.5)*s*1.6,e+Math.random()*r,t+(Math.random()-.5)*s*1.6),o.v.set(Math.cos(l)*c,3+Math.random()*13,Math.sin(l)*c),o.r.set(Math.random()*6,Math.random()*6,Math.random()*6),o.w.set(oe(-6,6),oe(-6,6),oe(-6,6)),o.life=2.5+Math.random()*2,o.s=.4+Math.random()*1.6}Sp=5}var Ll=new It;function Pb(n){if(!(Sp<=0)){Sp-=n;for(let e=0;e<Au;e++){let t=Gp[e];t.life<=0||(t.life-=n,t.v.y-=P.grav*n,t.p.addScaledVector(t.v,n),t.r.addScaledVector(t.w,n),t.p.y<t.s*.3&&t.v.y<0&&(t.p.y=t.s*.3,t.v.y*=-.35,t.v.x*=.6,t.v.z*=.6,t.w.multiplyScalar(.5)),Ll.position.copy(t.p),Ll.rotation.set(t.r.x,t.r.y,t.r.z),Ll.scale.setScalar(t.life<=0?0:t.s*Math.min(1,t.life)),Ll.updateMatrix(),Ro.setMatrixAt(e,Ll.matrix))}Ro.instanceMatrix.needsUpdate=!0}}function _n(n,e,t,i,s,r){i*=P.blastMul||1;for(let a of dn){if(a.mode===1||a.mode===2)continue;let o=a.x-n,l=a.z-t,c=Math.hypot(o,l);c<i+2&&Math.abs(a.y-e)<i+3&&or(a,o/(c||1)*10,l/(c||1)*10)}for(let a of St){if(a.st!==0)continue;let o=a.x-n,l=a.z-t,c=Math.hypot(o,l);c<i+1&&Math.abs(a.y-e)<i+4&&Fn(a,o/(c||1)*(6+Math.random()*10),8+Math.random()*12,l/(c||1)*(6+Math.random()*10))}for(let a of xn){if(a.st===1)continue;let o=a.x-n,l=a.z-t,c=Math.hypot(o,l);c<i+1&&ms(a,o/(c||1)*9,10+Math.random()*8,l/(c||1)*9)}if(gE(n,t,i),s>0){for(ae.on&&Math.hypot(ae.x-n,ae.z-t)<i+8&&Co(s*.7),te.on&&Math.hypot(te.x-n,te.z-t)<i+8&&Math.abs(te.y-e)<i+8&&Jl(s*.7),se.on&&Math.hypot(se.x-n,se.z-t)<i+7&&Math.abs(se.y-e)<i+6&&Kp(s*.7),W.on&&Math.hypot(W.x-n,W.z-t)<i+9&&Math.abs(W.y+11-e)<i+13&&Jp(s*.7),NT(n,e,t,i),Us(n,t,a=>{let o=Math.max(a.x0,Math.min(n,a.x1)),l=Math.max(a.z0,Math.min(t,a.z1)),c=Math.hypot(n-o,t-l);c<i&&e<a.h+i&&$t.push(a,s*(1-c/i*.6))});$t.length;){let a=$t.pop(),o=$t.pop();wn(o,a)}if(!de.car){let a=Math.hypot(M.pos.x-n,M.pos.z-t);a<i*.7&&Math.abs(M.pos.y-e)<i&&(M.vy=13,M.onGround=!1,M.vel.x+=(M.pos.x-n)/(a||1)*10,M.vel.z+=(M.pos.z-t)/(a||1)*10)}}r||(nn(.6),De=Math.max(De,.5))}var $t=[],dn=[],zi,Gl,Ot=new It,Ve=new _t,Lb=new Oe(1841689);{let n=(c,h)=>{let u=c.attributes.position.count,f=new Float32Array(u*3);for(let d=0;d<u;d++)f[d*3]=h.r,f[d*3+1]=h.g,f[d*3+2]=h.b;return c.setAttribute("color",new bn(f,3)),c},e=n(new vt(1.9,.75,4.4).translate(0,.65,0),Ki(16777215)),t=n(new vt(1.7,.62,2.3).translate(0,1.33,-.25),Ki(2765120)),i=n(new vt(2,.55,3).translate(0,.32,0),Ki(1381914)),s=Zh([e,t,i]),r=n(new vt(1.5,.2,.06).translate(0,.75,2.21),Ki(16774872)),a=n(new vt(1.5,.2,.06).translate(0,.75,-2.21),Ki(16722474)),o=Zh([r,a]),l=[14039610,15921906,1908518,3108822,15909424,9080729,3120490,16747069,6963158,12633292,16740544];for(let c=0;c<=Bt;c++)for(let h of[0,1])for(let u of[1,-1])for(let f=0;f<3;f++){let d=Un(9,15);dn.push({i:dn.length,r:c,axis:h,dir:u,s:-ue+(f+en())*(Ji/3),v:d,cur:d,lane:ir(c)+u*(h===0?3.6:-3.6),color:Ki($i(l)),wild:en()<.3,mode:0,x:0,y:0,z:0,yaw:0,rx:0,rz:0,vx:0,vy:0,vz:0,wx:0,wz:0,wy:0,timer:0})}zi=new mn(s,new xt({vertexColors:!0,roughness:.35,metalness:.4}),dn.length),Gl=new mn(o,new ht({vertexColors:!0}),dn.length),dn.forEach((c,h)=>zi.setColorAt(h,c.color)),zi.castShadow=!0,zi.frustumCulled=!1,Gl.frustumCulled=!1,Je.add(zi,Gl),Ot.rotation.order="YXZ"}function or(n,e,t,i){n.mode!==1&&(n.mode!==2&&(ft(i?60:150),P.carBoom++),n.mode=2,n.vx=e+oe(-3,3),n.vz=t+oe(-3,3),n.vy=(i?6:10)+Math.random()*9,n.wx=oe(-7,7),n.wz=oe(-7,7),n.wy=oe(-4,4),i||(zi.setColorAt(n.i,Lb),zi.instanceColor.needsUpdate=!0,Ve.set(n.x,n.y+1,n.z),Pt(Ve,4,16747056,.4),n.burnt=!0))}function Nb(n){n.mode=0,n.cur=n.v,n.rx=n.rz=0,n.y=0;for(let e=0;e<6;e++){n.s=oe(-ue,ue);let t=n.axis===0?n.s:n.lane,i=n.axis===0?n.lane:n.s;if(Math.hypot(t-M.pos.x,i-M.pos.z)>120)break}n.burnt&&(n.burnt=!1,zi.setColorAt(n.i,n.color),zi.instanceColor.needsUpdate=!0)}function Db(n){let e=M.pos.x,t=M.pos.z,i=!de.car;for(let s=0;s<dn.length;s++){let r=dn[s];if(r.mode===0){let a=r.axis===0?r.s:r.lane,o=r.axis===0?r.lane:r.s,l=e-a,c=t-o,h=(r.axis===0?l:c)*r.dir,u=r.axis===0?c:l,f=r.v;!r.wild&&Math.abs(u)<1.9&&h>0&&h<11&&M.pos.y<3&&(f=h<4.5?0:r.v*(h-4.5)/6.5),r.cur+=(f-r.cur)*Math.min(1,n*(f<r.cur?6:1.5)),r.s+=r.cur*r.dir*n,r.s>ue&&(r.s-=Ji),r.s<-ue&&(r.s+=Ji),r.x=r.axis===0?r.s:r.lane,r.z=r.axis===0?r.lane:r.s,r.y=0,r.yaw=r.axis===0?r.dir>0?Math.PI/2:-Math.PI/2:r.dir>0?0:Math.PI}else if(r.mode===2){r.vy-=P.grav*n,r.x+=r.vx*n,r.y+=r.vy*n,r.z+=r.vz*n,r.rx+=r.wx*n,r.rz+=r.wz*n,r.yaw+=r.wy*n;let a=r.y>.5?$n(r.x,r.y,r.z,0):null;a&&(wn(a,22),r.vx*=-.4,r.vz*=-.4,r.x+=r.vx*n*2,r.z+=r.vz*n*2),r.shell&&(a||r.y<=0&&r.vy<0)&&(r.shell=!1,Ve.set(r.x,Math.max(1,r.y),r.z),Pt(Ve,8,16747056,.5),Pt(Ve,4,16771488,.3),_n(r.x,Math.max(1,r.y),r.z,10,75)),r.y<=0&&r.vy<0&&(r.y=0,r.vy<-7?(r.vy*=-.35,r.vx*=.6,r.vz*=.6,r.wx*=.5,r.wz*=.5,Math.hypot(r.x-e,r.z-t)<60&&(nn(.25),De=Math.max(De,.2))):(r.mode=3,r.timer=9+Math.random()*8,r.rx=Math.round(r.rx/Math.PI)*Math.PI,r.rz=Math.round(r.rz/Math.PI)*Math.PI))}else r.mode===3&&(r.timer-=n,r.timer<=0&&Nb(r));Ot.position.set(r.x,r.y+(Math.abs(Math.sin(r.rx))+Math.abs(Math.sin(r.rz)))*.6+(Math.cos(r.rx)*Math.cos(r.rz)<0?1.6:0),r.z),Ot.rotation.set(r.rx,r.yaw,r.rz),Ot.updateMatrix(),zi.setMatrixAt(s,Ot.matrix),Gl.setMatrixAt(s,Ot.matrix)}zi.instanceMatrix.needsUpdate=!0,Gl.instanceMatrix.needsUpdate=!0}function Ub(){if(!(M.pos.y>1.8))for(let n of dn){if(n.mode===2)continue;let e=M.pos.x-n.x,t=M.pos.z-n.z;if(Math.abs(e)>3||Math.abs(t)>3)continue;let i=Math.hypot(e,t);i<1.9&&(n.mode===0&&n.cur>6?(M.vy=12,M.onGround=!1,M.vel.x=Math.sin(n.yaw)*n.cur*1.3,M.vel.z=Math.cos(n.yaw)*n.cur*1.3,ft(100,"\u306F\u306D\u3089\u308C\u305F\uFF08\u8EFD\u50B7\uFF09\uFF08\u7121\u50B7\uFF09\uFF08\u3080\u3057\u308D\u5143\u6C17\uFF09"),De=.6):(M.pos.x=n.x+e/(i||1)*1.9,M.pos.z=n.z+t/(i||1)*1.9))}}var de={car:null,v:0,vy:0,lastLook:0};function gx(n){let e=null,t=n;for(let i of dn){if(i.mode===2)continue;let s=Math.hypot(i.x-M.pos.x,i.z-M.pos.z);s<t&&(t=s,e=i)}return e}var lr=function(){if(de.car){let n=de.car;de.car=null,n.mode=3,n.timer=30,M.pos.set(n.x+Math.cos(n.yaw)*2.4,0,n.z-Math.sin(n.yaw)*2.4),M.vel.set(0,0,0),M.vy=4,M.onGround=!1,qe("\u964D\u308A\u305F")}else{let n=gx(6);if(!n){qe("\u8FD1\u304F\u306B\u8ECA\u304C\u306A\u3044\uFF08\u6982\u5FF5\u3068\u3057\u3066\u306F\u3042\u308B\uFF09");return}n.burnt&&(n.burnt=!1,zi.setColorAt(n.i,n.color),zi.instanceColor.needsUpdate=!0),n.mode=1,n.rx=n.rz=0,de.car=n,de.v=0,de.vy=0,yn(),qe("\u4E57\u3063\u305F\uFF08\u5C4B\u6839\u306B\uFF09")}ce("tCar").classList.toggle("on",!!de.car)};function zb(n,e,t,i){let s=de.car,r=(i?56:36)*P.speedMul;t>0?de.v+=22*t*n*(i?1.6:1):t<0?de.v+=34*t*n:de.v-=de.v*Math.min(1,n*.7),de.v=Math.max(-16,Math.min(r,de.v)),s.yaw-=e*n*2.4*Math.max(-1,Math.min(1,de.v/9));let a=Math.sin(s.yaw),o=Math.cos(s.yaw);s.x+=a*de.v*n,s.z+=o*de.v*n,sr&&s.y<=.01&&(de.vy=11),sr=!1,de.vy-=P.grav*n,s.y+=de.vy*n,s.y<=0&&(s.y=0,de.vy=0),Ve.set(s.x,s.y,s.z);let l=s.x,c=s.z;if(rr(Ve,1.7),Math.abs(Ve.x-l)+Math.abs(Ve.z-c)>.001){let u=$n(l+a*2.2*Math.sign(de.v||1),s.y+.5,c+o*2.2*Math.sign(de.v||1),1.2),f=Math.abs(de.v);f>7&&(u&&wn(u,f*1.3),De=Math.max(De,f/60),nn(Math.min(.5,f/80)),de.v*=-.3),s.x=Ve.x,s.z=Ve.z}s.x=Math.max(-ue+2,Math.min(ue-2,s.x)),s.z=Math.max(-ue+2,Math.min(ue-2,s.z));let h=Math.abs(de.v);for(let u of dn){if(u===s||u.mode===2)continue;let f=u.x-s.x,d=u.z-s.z;if(Math.abs(f)<3.4&&Math.abs(d)<3.4&&Math.hypot(f,d)<3.2&&Math.abs(u.y-s.y)<2)if(h>5)or(u,a*de.v*.9,o*de.v*.9,h<20),de.v*=.8,De=Math.max(De,.3);else{let m=Math.hypot(f,d)||1;s.x=u.x-f/m*3.2,s.z=u.z-d/m*3.2}}if(h>3)for(let u of St){if(u.st!==0)continue;let f=u.x-s.x,d=u.z-s.z;Math.abs(f)<3&&Math.abs(d)<3&&Math.hypot(f,d)<1.6+.5*u.sc&&u.y-s.y<2.5&&Fn(u,a*de.v*.7+oe(-4,4),6+h*.35,o*de.v*.7+oe(-4,4))}if(M.pos.set(s.x,s.y+1.62,s.z),M.vel.set(0,0,0),M.vy=0,M.onGround=!0,M.facing=s.yaw,xi.id===null&&h>2&&yu.elapsedTime-de.lastLook>1.2){let u=s.yaw+Math.PI+(de.v<0?Math.PI:0);lt+=Math.atan2(Math.sin(u-lt),Math.cos(u-lt))*Math.min(1,n*3)}}var ds=Ai?110:240,St=[],Vp=()=>new xt({color:16777215,roughness:.8}),va=new mn(new vt(.52,.62,.3),Vp(),ds),So=new mn(new vt(.36,.36,.36),Vp(),ds),Ar=new mn(new vt(.17,.72,.17).translate(0,-.36,0),Vp(),ds*4);for(let n of[va,So,Ar])n.frustumCulled=!1,n.castShadow=!0,Je.add(n);var Rg=[0,0,0,0,0,1,1,2,3,3,4,5,5,6,7,7,8,8,9,10,11,13,13,14,14,15,16],Cg=[15845797,14724222,13010498,9262372,16769213,8377983,9419007,16777215,16751317],Qn=new Oe;function bo(n,e){for(let r=0;r<6;r++){let a=Math.random()*6.283,o=e?8+Math.random()*125:45+Math.random()*85;if(n.x=Math.max(-ue+3,Math.min(ue-3,M.pos.x+Math.cos(a)*o)),n.z=Math.max(-ue+3,Math.min(ue-3,M.pos.z+Math.sin(a)*o)),!yi(n.x,1,n.z,.6))break}n.y=ni(n.x,n.z),n.ty=bp||Math.random()<Math.min(5,Math.floor(P.heat||0))*.11?12:Rg[Math.floor(Math.random()*Rg.length)];let t=n.i>0?St[n.i-1]:null;if(n.ty!==12&&t&&t.ty===15&&t.st===0&&Math.random()<.7){let r=t.x-Math.sin(t.yaw)*1.4,a=t.z-Math.cos(t.yaw)*1.4;yi(r,1,a,.5)||(n.ty=15,n.x=r,n.z=a,n.y=ni(r,a))}n.sc=n.ty===4?2.6+Math.random()*2.6:n.ty===5?.3+Math.random()*.2:.85+Math.random()*.35,n.sp=[1.4,6.5,0,3.2,1.8,4.5,.8,2.6,0,0,1.6,.5,8.5,1.7,7,2.3,0,0][n.ty]*(.8+Math.random()*.5),n.yaw=Math.floor(Math.random()*4)*Math.PI/2,n.ph=Math.random()*6,n.t=1+Math.random()*5,n.fan=!1,n.fanShot=!1,n.st=0,n.rx=0,n.hs=Math.random()<.1?6+Math.random()*10:0,n.hy=0,n.hz=Math.random()<.08?2.3:1;let i=n.i;Qn.setHSL(Math.random(),.55+Math.random()*.4,.4+Math.random()*.25),va.setColorAt(i,Qn),Qn.setHex(Cg[Math.floor(Math.random()*Cg.length)]),So.setColorAt(i,Qn);let s=Qn.clone();Qn.setHSL(Math.random(),.3,.2+Math.random()*.2),n.ty===12&&(n.hs=0,n.hz=1,Qn.setHex(1720272),va.setColorAt(i,Qn),Qn.setHex(16722474),So.setColorAt(i,Qn),Qn.setHex(793168),s.setHex(1720272)),Ar.setColorAt(i*4,Qn),Ar.setColorAt(i*4+1,Qn),Ar.setColorAt(i*4+2,s),Ar.setColorAt(i*4+3,s),Mu=!0}var Mu=!1,bp=!1;for(let n=0;n<ds;n++){let e={i:n,x:0,y:0,z:0,vx:0,vy:0,vz:0,wx:0,b:0};St.push(e)}var Ig=!1;function cr(){if(!ut)return;let n=ut.currentTime,e=ut.createOscillator(),t=ut.createGain();e.type="square",e.frequency.setValueAtTime(180+Math.random()*200,n),e.frequency.exponentialRampToValueAtTime(700+Math.random()*600,n+.18),t.gain.setValueAtTime(1e-4,n),t.gain.exponentialRampToValueAtTime(.12,n+.01),t.gain.exponentialRampToValueAtTime(1e-4,n+.25),e.connect(t),t.connect(ut.destination),e.start(n),e.stop(n+.3)}var Pr=0,Ep=0;function Fn(n,e,t,i){n.st!==1&&(n.st=1,n.vx=e,n.vy=t,n.vz=i,n.wx=oe(-14,14),n.b=2,Pr++,ft(30),Math.random()<.5&&bt(n,Xe(xx),2.2),Ep<=0&&(cr(),Ep=.06))}function Fb(n,e,t){if(oE(n,e.dmg)||ME(n,e.dmg)||wE(n,e.dmg)||LE(n,e.dmg)||uT(n,e.dmg)||_T(n,e.dmg)||Zx(n)||mE(n,t))return!0;for(let s of dn)if(!(s.mode===1||s.mode===2)&&Math.abs(n.x-s.x)<2.3&&Math.abs(n.z-s.z)<2.3&&n.y>s.y&&n.y<s.y+1.9){if(s.hp=(s.hp===void 0?4:s.hp)-e.dmg,s.hp<=0){s.hp=4;let r=t.length()||1;or(s,t.x/r*9,t.z/r*9)}return!0}for(let s of xn){if(s.st===1)continue;let r=Sa;if(Math.abs(n.x-s.x)<.5*r&&Math.abs(n.z-s.z)<.6*r&&n.y>s.y&&n.y<s.y+1.6*r){let a=t.length()||1;return ms(s,t.x/a*9,8+Math.random()*7,t.z/a*9),!0}}let i=P.npcScale;for(let s of St){if(s.st!==0)continue;let r=s.sc*i,a=n.x-s.x,o=n.z-s.z;if(Math.abs(a)<.5*r+.2&&Math.abs(o)<.5*r+.2&&n.y>s.y&&n.y<s.y+1.95*r){let l=t.length()||1,c=5+Math.min(14,e.dmg*2);return Fn(s,t.x/l*c,6+Math.random()*8+e.dmg*.3,t.z/l*c),!e.laser}}return!1}var fu=new Qe,gi=new It,yo=new Qe,Pg=new pi,Lg=new rs(0,0,0,"YXZ"),Ng=new _t,Is=new _t;function tu(n,e,t,i,s){gi.position.set(e,t,0),gi.rotation.set(i,0,s),gi.scale.set(1,t>1?.86:1,1),gi.updateMatrix(),yo.multiplyMatrices(fu,gi.matrix),Ar.setMatrixAt(n,yo)}function Ob(n,e){if(!Ig){Ig=!0;for(let a of St)bo(a,!0)}Ep-=n;let t=M.pos.x,i=M.pos.z,s=P.npcScale,r=de.car?0:Math.hypot(M.vel.x,M.vel.z);for(let a=0;a<ds;a++){let o=St[a],l=t-o.x,c=i-o.z,h=Math.hypot(l,c);if(h>155){bo(o,!1);continue}let u=0,f=0,d=0,m=0,y=0,p=o.rx,g=0,_=o.yaw;if(o.st===1){if(o.vy-=P.grav*n,o.x+=o.vx*n,o.y+=o.vy*n,o.z+=o.vz*n,o.rx+=o.wx*n,p=o.rx,u=Math.sin(e*22+a),f=Math.cos(e*19+a),d=3+Math.sin(e*25+a),m=3+Math.cos(e*23+a),o.bullet){let A=$n(o.x,o.y+.6,o.z,0);A&&(wn(A,o.fanShot?45:16),o.fanShot&&(o.fanShot=!1,P.fanHit++),o.vx*=-.3,o.vz*=-.3,o.bullet=!1,Is.set(o.x,o.y+.6,o.z),Pt(Is,1.6,16747216,.3))}let v=ni(o.x,o.z);o.y<=v&&o.vy<0&&(o.y=v,o.bullet=!1,o.fanShot&&(o.fanShot=!1,CT(o,v)),o.b-- >0&&o.vy<-5?(o.vy*=-.45,o.vx*=.6,o.vz*=.6):(o.st=2,o.t=1.2+Math.random()*2.5,o.rx=Math.PI/2)),g=.3}else if(o.st===2)o.t-=n,p=Math.PI/2,g=.25,o.t<=0&&(Math.random()<.6?(o.st=0,o.rx=0,o.t=2,Math.random()<.4&&bt(o,Xe(Vb),2.2)):bo(o,!1));else{let v=o.ty;v===12||(P.dance?v=8:P.follow&&v!==4&&(v=7));let A=o.sp,w=!0;if(o.t-=n,o.t<=0&&(o.t=2+Math.random()*6,o.yaw=Math.random()<.7?Math.floor(Math.random()*4)*Math.PI/2:Math.random()*6.283),v===2)o.yaw+=n*15,w=!1,y=1.25;else if(v===3)y=Math.PI/2;else if(v===7&&o.fan){let T=l+o.fx,I=c+o.fz,C=Math.hypot(T,I);C<.9?(w=!1,o.yaw=Math.atan2(l,c)):(o.yaw=Math.atan2(T,I),A=C>12?15:7.5),d=m=3.1,g=.14*Math.abs(Math.sin(e*9+a))}else if(v===7)o.yaw=Math.atan2(l,c),h<2.2+o.sc&&(w=!1),d=m=-1.5,P.follow&&(A=Math.max(A,5));else if(v===8)w=!1,o.ph+=n*9,d=3.1+Math.sin(o.ph)*.7,m=3.1-Math.sin(o.ph)*.7,g=Math.abs(Math.sin(o.ph))*.25,u=Math.sin(o.ph)*.3,f=-u,o.yaw+=n*1.5;else if(v===9)w=!1,o.yaw=Math.atan2(l,c),p=1.25+Math.sin(e*6+a)*.12,u=f=-1.5,d=m=-2.8,g=-.42;else if(v===6)p=Math.PI/2,g=1.6+Math.sin(e*1.3+o.ph)*1.1,d=m=Math.sin(e*2+a)*.4;else if(v===11)o.x+=(Math.random()-.5)*.12,o.z+=(Math.random()-.5)*.12,g=Math.random()*.06;else if(v===12)o.yaw=Math.atan2(l,c),y=Math.PI/2,o.t=5,Math.random()<n*.25&&h<30&&bt(o,Xe(Qb),2.6),h<1.3&&!de.car&&Math.abs(M.pos.y-o.y)<2&&(M.vy=15,M.onGround=!1,M.vel.x=oe(-8,8),M.vel.z=oe(-8,8),P.heat=Math.max(0,P.heat-1.5),De=.5,qe("\u902E\u6355\u3055\u308C\u307E\u3057\u305F \u2192 \u91C8\u653E\u3055\u308C\u307E\u3057\u305F\uFF080.2\u79D2\uFF09"),P.arrests++,Fn(o,oe(-5,5),12,oe(-5,5)));else if(v===17)w=!1,o.yaw=Math.atan2(l,c),d=3.1+Math.sin(e*9)*.35,g=.1*Math.abs(Math.sin(e*6));else if(v===13)p=Math.PI,g=1.9,d=3.1+Math.sin(o.ph)*.5,m=3.1-Math.sin(o.ph)*.5;else if(v===14)y=Math.PI/2;else if(v===15){let T=a>0?St[a-1]:null;if(T&&T.ty===15&&T.st===0){let I=T.x-o.x,C=T.z-o.z,U=Math.hypot(I,C);U<45&&(o.yaw=Math.atan2(I,C),o.t=3,U<1.3*o.sc*s+.2?w=!1:U>3&&(A=Math.max(A,6)))}d=m=-1.5}else if(v===16){w=!1,o.yaw=Math.atan2(l,c),o.ph+=n;let T=o.ph%5.5;T<.9?(d=m=3.1,g=.1*Math.abs(Math.sin(T*30)),!o.sh&&h<32&&at==="play"&&(o.sh=!0,kb(o,l,c,h))):o.sh=!1}else v===1&&(d=3.1+Math.sin(e*18+a)*.5,m=3.1-Math.sin(e*18+a)*.5);if(w&&A>0){let T=v===10?-1:1,I=v===14?Math.PI/2:0,C=o.x+Math.sin(o.yaw+I)*A*n*T,U=o.z+Math.cos(o.yaw+I)*A*n*T;if(Math.abs(C)>ue-3||Math.abs(U)>ue-3||yi(C,1,U,.4)?(o.yaw+=Math.random()<.5?Math.PI/2:-Math.PI/2,yi(o.x,1,o.z,0)&&Fn(o,oe(-6,6),20,oe(-6,6))):(o.x=C,o.z=U),v!==3&&v!==6&&v!==12){o.ph+=n*(3+A*2.2);let B=Math.min(1.1,.35+A*.12);u=Math.sin(o.ph)*B,f=-u,v!==1&&v!==7&&v!==13&&v!==15&&(d=-u*.8,m=u*.8)}}let x=ni(o.x,o.z);o.y+=(x-o.y)*Math.min(1,n*10),r>9&&h<.5+.45*o.sc*s&&Math.abs(M.pos.y-o.y)<2&&Fn(o,M.vel.x*.9,7+Math.random()*5,M.vel.z*.9)}let b=o.sc*s;Lg.set(p,_,0),Pg.setFromEuler(Lg),Is.set(o.x,o.y+g*b,o.z),Ng.set(b,b,b),fu.compose(Is,Pg,Ng),gi.position.set(0,1.07,0),gi.rotation.set(0,0,0),gi.scale.set(1,1,1),gi.updateMatrix(),yo.multiplyMatrices(fu,gi.matrix),va.setMatrixAt(a,yo),o.hs&&(o.hy+=o.hs*n),gi.position.set(0,1.57+(o.hz-1)*.18,0),gi.rotation.set(0,o.hy,0),gi.scale.setScalar(o.hz),gi.updateMatrix(),yo.multiplyMatrices(fu,gi.matrix),So.setMatrixAt(a,yo),tu(a*4,-.14,.76,u,0),tu(a*4+1,.14,.76,f,0),tu(a*4+2,-.35,1.36,d,-y),tu(a*4+3,.35,1.36,m,y)}va.instanceMatrix.needsUpdate=So.instanceMatrix.needsUpdate=Ar.instanceMatrix.needsUpdate=!0,Mu&&(Mu=!1,va.instanceColor.needsUpdate=So.instanceColor.needsUpdate=Ar.instanceColor.needsUpdate=!0)}P.shouted=0;var Bb=["\u3042\u3042\u3042\u3042\u3042\uFF01\uFF01\uFF08\u4E3B\u5F35\uFF09","\u3053\u3093\u306B\u3061\u306F\uFF01\uFF01\uFF01\uFF01\uFF01","\u805E\u3053\u3048\u307E\u3059\u304B\u30FC\u30FC\u30FC\uFF01\uFF01","\u58F0\u304C\u3001\u3067\u304B\u3044\uFF01\uFF01\uFF08\u81EA\u5DF1\u7D39\u4ECB\uFF09","\u3044\u307E\u4F55\u6642\u3067\u3059\u304B\u30FC\u30FC\uFF01\uFF01\uFF08\u77E5\u3063\u3066\u308B\uFF09","\u304A\u306A\u304B\u3059\u3044\u305F\u30FC\u30FC\uFF01\uFF01\uFF01","\u308F\u305F\u3057\u306F\u3053\u3053\u306B\u3044\u307E\u30FC\u30FC\u3059\uFF01\uFF01"];function kb(n,e,t,i){bt(n,Xe(Bb),2.2),Is.set(n.x,n.y+1.4,n.z),Pt(Is,4.5,16769354,.3),cr(),P.quiet=!0;for(let s of St){if(s===n||s.st!==0)continue;let r=s.x-n.x,a=s.z-n.z,o=Math.hypot(r,a);o<5.5&&Fn(s,r/(o||1)*7,6+Math.random()*4,a/(o||1)*7)}P.quiet=!1,i<5.5&&!de.car&&!q.ride&&!O.ride&&Math.abs(M.pos.y-n.y)<3&&(M.vel.x+=e/(i||1)*12,M.vel.z+=t/(i||1)*12,M.vy=7,M.onGround=!1,P.shouted++)}var vu=[];for(let n=0;n<6;n++){let e=document.createElement("div");e.className="bub",ce("bubbles").appendChild(e),vu.push({el:e,n:null,t:0})}function bt(n,e,t){let i=vu.find(s=>s.n===n&&s.t>0)||vu.find(s=>s.t<=0);i&&(i.n=n,i.t=t,i.el.textContent=e,i.el.style.display="block",zn.chat<=0&&at==="play"&&(zn.chat=10+Math.random()*10,Ds(e)))}var Wd=1,pa=new _t;function Hb(n){if(Wd-=n,Wd<=0&&at==="play"){Wd=.5+Math.random()*1.1;for(let i=0;i<12;i++){let s=St[Math.floor(Math.random()*ds)];if(s.st===0&&Math.hypot(s.x-M.pos.x,s.z-M.pos.z)<24){bt(s,Xe(Gb),3.2);break}}}let e=window.innerWidth,t=window.innerHeight;for(let i of vu){if(i.t<=0)continue;i.t-=n;let s=i.n;if(pa.set(s.x,s.y+2.15*s.sc*P.npcScale+(s.ty===6&&s.st===0?1.6:0),s.z).project(sn),i.t<=0||pa.z>1||Math.abs(pa.x)>1.1||Math.abs(pa.y)>1.1){i.el.style.display="none",i.t>0&&pa.z>1&&(i.t=0);continue}i.el.style.display="block",i.el.style.transform=`translate(-50%,-100%) translate(${((pa.x+1)/2*e).toFixed(1)}px,${((1-pa.y)/2*t).toFixed(1)}px)`}}var Gb=["\u79C1\u306F\u6628\u65E5\u304B\u3089\u4FE1\u53F7\u6A5F\u3067\u3059","\u304A\u306F\u3088\u3046\u3054\u3056\u3044\u307E\u3059\uFF08\u591C\uFF09","\u30AB\u30EB\u30B7\u30A6\u30E0\u304C\u3001\u8DB3\u308A\u3066\u3044\u308B\u2026\u2026\uFF01\uFF01","\u7A0E\u91D1\u3092\u6255\u3063\u305F\u3089\u4F53\u304C\u8EFD\u304F\u306A\u3063\u305F","\u3042\u306E\u30D3\u30EB\u3001\u3055\u3063\u304D\u307E\u3067\u5144\u3067\u3057\u305F","\u305F\u3059\u3051\u3066\u3000\u305F\u306E\u3057\u3044\u3000\u305F\u3059\u3051\u3066","\u6BCD\u3055\u3093\u3001\u307C\u304F\u6A19\u8B58\u306B\u306A\u308B\u3088","\u7A7A\u304C\u56DB\u89D2\u3044\u3000\u7A7A\u304C\u56DB\u89D2\u3044\u3000\u7A7A\u304C\u56DB\u89D2\u3044","\u308F\u305F\u3057\u306E\u5EA7\u6A19\u3092\u8FD4\u3057\u3066\u304F\u3060\u3055\u3044","\uFF71\uFF71\uFF71\uFF71\uFF71\uFF71\uFF08\u8A33\uFF1A\u3053\u3093\u306B\u3061\u306F\uFF09","\u672C\u65E5\u306E\u30E9\u30C3\u30AD\u30FC\u30A2\u30A4\u30C6\u30E0\u306F\u300C\u5D29\u58CA\u300D","\u3044\u307E\u4F55\u30D5\u30EC\u30FC\u30E0\u76EE\u3067\u3059\u304B\uFF1F","\u30A4\u30B9\u306E\u3072\u3068\u3092\u4FE1\u3058\u308D","\u91CD\u529B\u306F\u4EFB\u610F\u3067\u3059","\u30DD\u30EA\u30B4\u30F3\u304C\u8DB3\u308A\u306A\u3044\u2026\u2026\u80A9\u306B\u2026\u2026","\u3053\u3053\u306F\u79C1\u306E\u5BB6\uFF08\u9053\u8DEF\uFF09\u3067\u3059","\u3046\u3069\u3093\u306F\u5263\u3088\u308A\u3082\u5F37\u3057","\u30AD\u30E3\u30E9\u5D29\u58CA\u3057\u307E\u3057\u305F\u3002\u518D\u8D77\u52D5\u3057\u3066\u304F\u3060\u3055\u3044","\u308F\u305F\u3057\u306FNPC\u3067\u306F\u3042\u308A\u307E\u305B\u3093\uFF08NPC\uFF09","\u30C6\u30AF\u30B9\u30C1\u30E3\u304C\u2026\u2026\u6BCD\u306E\u9854\u306E\u2026\u2026\u8AAD\u307F\u8FBC\u3081\u306A\u3044","\u6628\u65E5\u306E\u81EA\u5206\u306B\u8FFD\u3044\u8D8A\u3055\u308C\u305F","\u53F3\u8DB3\u304B\u3089\u5148\u306B\u751F\u307E\u308C\u307E\u3057\u305F","\u96FB\u6CE2\u30013\u672C\u7ACB\u3063\u3066\u307E\u3059\uFF08\u982D\u306B\uFF09","\u9283\u58F0\u306F\u5B9F\u8CEA\u3042\u3044\u3055\u3064","\u4F1A\u793E\u306B\u884C\u304F\u9014\u4E2D\u3067\u6982\u5FF5\u306B\u306A\u3063\u305F","\u3059\u307F\u307E\u305B\u3093\u3001\u3053\u3053\u306F\u4F55\u6B21\u5143\u3067\u3059\u304B","\u7D0D\u8C46\u3068\u548C\u89E3\u305B\u3088","\u3053\u306E\u8857\u3001\u6708\u66DC\u65E5\u306B\u9589\u3058\u8FBC\u3081\u3089\u308C\u3066\u308B","\u304A\u308C\u306E\u5F71\u304C\u304A\u308C\u3088\u308A\u5148\u306B\u5E30\u3063\u305F","\u8D70\u308B\u4EBA\u3001\u30BD\u30FC\u30BB\u30FC\u30B8\u3060\u3063\u305F\u6642\u4EE3\u3092\u5FD8\u308C\u308B\u306A","\u6B69\u9053\u306F\u98F2\u307F\u7269","\u5E02\u9577\u306F\u5B9F\u5728\u3057\u306A\u3044\u3002\u3067\u3082\u6012\u3063\u3066\u308B","\u30D3\u30EB\u304C\u6CE3\u3044\u3066\u308B\u3088\u3000\u30D3\u30EB\u304C","\u5B9A\u6642\u3067\u5E30\u308A\u305F\u3044\uFF083\u5E74\u76EE\uFF09","\u5EA7\u6A19(0,0)\u306B\u771F\u5B9F\u304C\u3042\u308B","\u3042\u306A\u305F\u306E\u5F8C\u308D\u306B\u3001\u3042\u306A\u305F\u306E\u524D\u304C\u3044\u307E\u3059","\u4FE1\u3058\u3066\u3001\u308F\u305F\u3057\u306F\u56DB\u89D2\u3058\u3083\u306A\u3044","\uFF8B\uFF9F\uFF70\uFF70\uFF70\uFF70\uFF08\u4FDD\u7559\u97F3\uFF09","\u6D17\u6FEF\u7269\u304C\u6982\u5FF5\u7684\u306B\u4E7E\u304B\u306A\u3044","\u5168\u90E8\u3046\u305D\u3002\u305F\u3076\u3093\u5168\u90E8\u307B\u3093\u3068","\u306D\u3048\u77E5\u3063\u3066\u308B\uFF1F\u8ECA\u306F\u9CF4\u304F","\u5F0A\u793E\u306F\u305F\u3060\u3044\u307E\u7206\u767A\u3057\u3066\u304A\u308A\u307E\u3059","\u5922\u306E\u4E2D\u3067\u3082\u7D0D\u671F\u3060\u3063\u305F","T\u5B57\u3067\u751F\u304D\u308B\u3068\u6C7A\u3081\u305F\u3093\u3060","\u9996\u304C\u56DE\u308A\u307E\u3059\uFF08\u7269\u7406\uFF09","\u3053\u306E\u4F1A\u8A71\u306F\u9332\u97F3\u3055\u308C\u3066\u3044\u307E\u305B\u3093\uFF08\u3055\u308C\u3066\u308B\uFF09","\u9053\u306B\u8FF7\u3063\u305F\u3002\u9053\u306E\u307B\u3046\u304C","\u304A\u306A\u304B\u3059\u3044\u305F\u3002\u6708\u305F\u3079\u305F\u3044"],xx=["\u3042\u308A\u304C\u3068\u3046\u3054\u3056\u3044\u307E\u3059\uFF01\uFF01","\u52B4\u707D\uFF01\uFF01\uFF01","\u98DB\u3093\u3067\u308B\u3001\u308F\u305F\u3057\u98DB\u3093\u3067\u308B","\uFF71\uFF71\uFF70\uFF70\uFF70\uFF6F\uFF08\u6B53\u559C\uFF09","\u6709\u7D66\u6D88\u5316\u3057\u307E\u3059","\u5EA7\u6A19\u304C\u30FC\u30FC\u30FC","\u307E\u305F\u3053\u306E\u5C55\u958B","\u6BCD\u3055\u30FC\u30FC\u3093","\u91CD\u529B\u306B\u5ACC\u308F\u308C\u305F","\u7269\u7406\u6F14\u7B97\u3084\u3081\u3066","\u304A\u4E16\u8A71\u306B\u306A\u3063\u3066\u304A\u308A\u307E\u3059\uFF01\uFF01","\u6765\u4E16\u3067\u4F1A\u304A\u3046","\u4FDD\u967A\u306F\u2026\u2026\u304D\u304F\u306E\u304B\u2026\u2026","\u305F\u306E\u3057\u3044\uFF01\uFF01\uFF01\uFF08\u60B2\u9CF4\uFF09"],Vb=["\u7121\u50B7\u3067\u3059\uFF08\u5F53\u793E\u6BD4\uFF09","\u4F55\u4E8B\u3082\u306A\u304B\u3063\u305F\u3002\u3044\u3044\u306D\uFF1F","\u3044\u3044\u904B\u52D5\u306B\u306A\u3063\u305F","\u4ECA\u306E\u306F\u7DF4\u7FD2","\u30BB\u30FC\u30D6\u3057\u3066\u306A\u304B\u3063\u305F\u2026\u2026","\u305F\u3060\u3044\u307E\u5FA9\u65E7\u3057\u307E\u3057\u305F"],Wb=["\u30D3\u30EB\u300C\u5B9A\u6642\u306A\u306E\u3067\u5E30\u308A\u307E\u3059\u300D","\u30D3\u30EB\u304C\u571F\u306B\u9084\u308A\u307E\u3057\u305F","\u5EFA\u7BC9\u57FA\u6E96\u6CD5\u304C\u6CE3\u3044\u3066\u3044\u308B","\u56FA\u5B9A\u8CC7\u7523\u7A0E\u304C\u3001\u6D88\u3048\u305F\u2026\u2026","\u30D3\u30EB\u300C\u5B9F\u306F\u524D\u304B\u3089\u50BE\u3044\u3066\u305F\u300D","\u5D29\u58CA\u306F\u82B8\u8853\u3002\u82B8\u8853\u306F\u56FA\u5B9A\u8CC7\u7523","\u7BA1\u7406\u7D44\u5408\u306B\u9023\u7D61\u304C\u3044\u304D\u307E\u3057\u305F","\u30D3\u30EB\u306F\u661F\u306B\u306A\u308A\u307E\u3057\u305F\uFF08\u5730\u9762\uFF09"],ps=["\u3010\u901F\u5831\u3011\u5E02\u9577\u3001\u672C\u65E5\u3082\u30D3\u30EB\u306B\u64EC\u614B","\u3010\u5929\u6C17\u3011\u5348\u5F8C\u304B\u3089\u3068\u3053\u308D\u306B\u3088\u308A\u8ECA","\u3010\u4EA4\u901A\u3011\u4E2D\u592E\u901A\u308A\u306F\u73FE\u5728\u3001\u5B58\u5728\u3092\u4E00\u6642\u505C\u6B62\u3057\u3066\u3044\u307E\u3059","\u3010\u7D4C\u6E08\u3011\u5D29\u58CA\u95A2\u9023\u682A\u304C\u5168\u9762\u9AD8","\u3010\u304A\u77E5\u3089\u305B\u3011\u91CD\u529B\u306F\u4E88\u544A\u306A\u304F\u5909\u66F4\u3055\u308C\u308B\u5834\u5408\u304C\u3042\u308A\u307E\u3059","\u3010\u8A02\u6B63\u3011\u6628\u65E5\u306E\u6708\u66DC\u65E5\u306F\u706B\u66DC\u65E5\u3067\u3057\u305F","\u3010\u901F\u5831\u3011\u30A4\u30B9\u306E\u3072\u3068\u3001\u7740\u5E2D\u306E\u307E\u307E\u56FD\u5883\u3092\u8D8A\u3048\u308B","\u3010\u751F\u6D3B\u3011\u6B69\u9053\u306E\u8CDE\u5473\u671F\u9650\u304C\u5207\u308C\u3066\u3044\u307E\u3059","\u3010\u79D1\u5B66\u3011\u4F4F\u4EBA\u306E8\u5272\u304C\u30DD\u30EA\u30B4\u30F3\u4E0D\u8DB3\u3068\u5224\u660E","\u3010\u30B9\u30DD\u30FC\u30C4\u3011\u5168\u65E5\u672CT\u5B57\u9078\u624B\u6A29\u3001\u5168\u54E1\u512A\u52DD","\u3010\u8B66\u5831\u3011\u96FB\u6CE2\u6FC3\u5EA6\u304C\u57FA\u6E96\u5024\u306E400\u500D\u3067\u3059\u3002\u305F\u306E\u3057\u3044","\u3010\u793E\u4F1A\u3011\u30BD\u30FC\u30BB\u30FC\u30B8\u3060\u3063\u305F\u904E\u53BB\u3092\u6301\u3064\u7537\u6027\u3001\u4F1A\u898B\u3078","\u3010\u5360\u3044\u3011\u672C\u65E5\u306E\u904B\u52E2\uFF1A\u7206\u767A","\u3010\u901F\u5831\u3011\u30BF\u30EF\u30FC\u3001\u8B1D\u7F6A\u306E\u6E96\u5099\u3092\u9032\u3081\u308B","\u3010\u4EA4\u901A\u3011\u8ECA\u306E\u96E8\u306B\u5099\u3048\u3066\u5098\uFF08\u9244\u677F\uFF09\u3092\u304A\u6301\u3061\u304F\u3060\u3055\u3044","\u3010\u6587\u5316\u3011\u9283\u58F0\u3092\u5B63\u8A9E\u306B\u8A8D\u5B9A","\u3010\u901F\u5831\u3011\u6708\u3001\u5F53\u5E02\u3078\u306E\u63A5\u8FD1\u3092\u300C\u6563\u6B69\u300D\u3068\u8AAC\u660E","\u3010\u98DF\u54C1\u3011\u30BD\u30FC\u30BB\u30FC\u30B8\u65CF\u3001\u8D70\u308B\u4EBA\u3060\u3063\u305F\u904E\u53BB\u3092\u516C\u8868","\u3010\u4EA4\u901A\u3011\u5927\u79FB\u52D5\u306E\u305F\u3081\u672C\u65E5\u306F\u5168\u7DDA\u30BD\u30FC\u30BB\u30FC\u30B8\u3067\u3059","\u3010\u4EBA\u4E8B\u3011\u300C\u4E0A\u306E\u8005\u300D\u306E\u624B\u3001\u8857\u306E\u4FEE\u6B63\u306B\u7740\u624B\uFF08\u60AA\u5316\uFF09","\u3010\u6C17\u8C61\u3011\u5185\u9678\u306B\u6D25\u6CE2\uFF08\u6982\u5FF5\uFF09\u3002\u30B5\u30FC\u30D5\u30A3\u30F3\u5354\u4F1A\u304C\u7DCA\u6025\u4F1A\u898B","\u3010\u304A\u8A6B\u3073\u3011\u3053\u306E\u30CB\u30E5\u30FC\u30B9\u306F\u8AAD\u307F\u8FBC\u307F\u4E2D\u3067\u3059","\u3010\u901F\u5831\u3011\u4F4F\u4EBA\u300C\u308F\u305F\u3057\u306FNPC\u3067\u306F\u306A\u3044\u300D\u3001NPC\u5354\u4F1A\u304C\u5426\u5B9A"],du=[[0,"\u307E\u3060\u4EBA\u9593"],[300,"\u6319\u52D5\u4E0D\u5BE9"],[1e3,"\u3084\u3084\u96FB\u6CE2"],[2500,"\u56DE\u89A7\u677F\u306B\u8F09\u308B"],[5e3,"\u5E02\u6C11\u306E\u6575\uFF08\u6982\u5FF5\uFF09"],[1e4,"\u6B69\u304F\u81EA\u7136\u707D\u5BB3"],[2e4,"\u753A\u5185\u4F1A\u3092\u6C38\u4E45\u8FFD\u653E"],[4e4,"\u7269\u7406\u6CD5\u5247\u3068\u7D76\u4EA4"],[8e4,"\u30D0\u30B0\u305D\u306E\u3082\u306E"],[15e4,"\u795E\uFF08\u30C7\u30D0\u30C3\u30B0\u524D\uFF09"],[3e5,"\u4F1D\u8AAC\uFF08\u672A\u691C\u8A3C\uFF09"],[6e5,"\u5B87\u5B99\u306E\u4ED5\u69D8\u5909\u66F4"]],Fl=0,Ol=0;try{Ol=+localStorage.getItem("gc_best")||0}catch{}function ft(n,e){let t=!P.quiet&&n>=25;for(n*=Rt.mul*tn.mul,P.quiet?(n*=.2,e=null):(wi.cur===1&&(n*=1.5),P.fri&&(n*=2)),t&&(n*=sT()),P.chaos+=n,P.quiet||(P.heat=Math.min(6,(P.heat||0)+n/450)),e&&qe(e);Fl+1<du.length&&P.chaos>=du[Fl+1][0];)Fl++,kt(`\u79F0\u53F7\uFF1A${du[Fl][1]}`,"\u304A\u3081\u3067\u3068\u3046\u3054\u3056\u3044\u307E\u3059\uFF08\uFF1F\uFF09"),Zn()}var Vl=0;function kt(n,e){let t=ce("eventBanner");t.innerHTML="";let i=document.createElement("b");i.textContent=n;let s=document.createElement("span");s.textContent=e||"",t.append(i,s),t.classList.add("on"),Vl=3.2,Ds(n,!0)}function Xb(){let n=ps.slice().sort(()=>Math.random()-.5).slice(0,7),e=ce("tickerTxt");e.textContent=n.join("\u3000\u3000\u3000")+"\u3000\u3000\u3000",e.style.animation="none",e.offsetWidth,e.style.animation=""}function qb(n,e,t){let i=Je.userData.sky.material.uniforms;i.top.value.setHex(n),i.mid.value.setHex(e),i.bot.value.setHex(t),Je.fog.color.setHex(t)}function yx(n){let e=0;for(let t of dn){if(e>=n)break;t.mode!==0||Math.hypot(t.x-M.pos.x,t.z-M.pos.z)<90||(t.mode=2,t.x=M.pos.x+oe(-70,70),t.z=M.pos.z+oe(-70,70),t.y=60+Math.random()*120,t.vx=oe(-4,4),t.vz=oe(-4,4),t.vy=0,t.wx=oe(-5,5),t.wz=oe(-5,5),t.wy=oe(-3,3),e++)}}var Kn=[{n:"\u91CD\u529B\u3055\u3093\u304C\u6709\u7D66\u3092\u53D6\u308A\u307E\u3057\u305F",s:"\u30B8\u30E3\u30F3\u30D7\u304C\u8EFD\u3044\u3002\u547D\u3082\u8EFD\u3044\u3002",d:18,on(){P.grav=5},off(){P.grav=ei.grav}},{n:"\u672C\u65E5\u306E\u5929\u6C17\uFF1A\u304F\u308B\u307E",s:"\u5098\uFF08\u9244\u677F\uFF09\u3092\u3054\u7528\u610F\u304F\u3060\u3055\u3044",d:12,on(){yx(36)}},{n:"\u4F4F\u4EBA\u304C\u6210\u9577\u671F\u306B\u5165\u308A\u307E\u3057\u305F",s:"\u3067\u304B\u3044\u3002\u3053\u308F\u3044\u3002\u3067\u304B\u3044\u3002",d:16,on(){P.npcScale=3},off(){P.npcScale=ei.npcScale}},{n:"\u5168\u4F4F\u4EBA\u304C\u3042\u306A\u305F\u306B\u7528\u304C\u3042\u308A\u307E\u3059",s:"\u3054\u7528\u4EF6\u306F\u300C\u898B\u3064\u3081\u308B\u300D\u3067\u3059",d:16,on(){P.follow=!0},off(){P.follow=!1}},{n:"\u5F37\u5236\u30C0\u30F3\u30B9\u30BF\u30A4\u30E0",s:"\u8E0A\u308C\u3002\u7406\u7531\u306F\u306A\u3044\u3002",d:14,on(){P.dance=!0},off(){P.dance=!1}},{n:"\u8857\u304C\u547C\u5438\u3092\u306F\u3058\u3081\u307E\u3057\u305F",s:"\u3059\u30FC\u2026\u2026\u306F\u30FC\u2026\u2026\uFF08\u30D3\u30EB\uFF09",d:16,on(){P.breath=1},off(){P.breath=0;for(let n of Fp)n.scale.y=1}},{n:"\u7A7A\u306E\u8272\u3092\u9593\u9055\u3048\u307E\u3057\u305F",s:"\u62C5\u5F53\u8005\u306F\u73FE\u5728\u30BD\u30FC\u30BB\u30FC\u30B8\u3067\u3059",d:20,on(){let n=Xe([[408362,3791242,16121722],[3801136,16727972,8055295],[0,5898240,16722474],[16777215,16769658,8048895]]);P.skyHold=!0,qb(n[0],n[1],n[2])},off(){P.skyHold=!1}},{n:"\u3042\u306A\u305F\u306E\u8DB3\u304C\u672C\u6C17\u3092\u51FA\u3057\u307E\u3057\u305F",s:"\u6642\u901F\u304C\u304A\u304B\u3057\u3044",d:14,on(){P.speedMul=2.8},off(){P.speedMul=ei.speedMul}},{n:"\u4F4F\u4EBA\u304C\u4E00\u6589\u306B\u96E2\u9678\u3057\u307E\u3059",s:"\u30B7\u30FC\u30C8\u30D9\u30EB\u30C8\u3092\u304A\u7DE0\u3081\u304F\u3060\u3055\u3044",d:6,on(){for(let n of St)n.st===0&&(n.st=1,n.vx=oe(-3,3),n.vz=oe(-3,3),n.vy=14+Math.random()*16,n.wx=oe(-8,8),n.b=2);cr()}},{n:"\u30D3\u30EB\u304C\u81EA\u4E3B\u7684\u306B\u9000\u8077\u3057\u307E\u3059",s:"\u304A\u4E16\u8A71\u306B\u306A\u308A\u307E\u3057\u305F\uFF08\u8F5F\u97F3\uFF09",d:8,on(){let n=0;for(Us(M.pos.x,M.pos.z,e=>{n<5&&!e.tower&&Math.random()<.5&&($t.push(e,99999),n++)});$t.length;){let e=$t.pop(),t=$t.pop();wn(t,e)}}}],Ui=null,Xd=22,Tp=0;function _x(n){Ui&&Ui.off&&Ui.off(),Ui=Kn[n===void 0?Math.floor(Math.random()*Kn.length):n],Tp=Ui.d,Ui.on(),kt(Ui.n,Ui.s),yn(),ce("hudEvent").textContent="\u26A0 "+Ui.n}var qd=0,Yd=0;function Yb(n,e){if(Ib(n),Pb(n),Ob(n,e),tE(n,e),sE(n,e),rE(n),lE(n,e),uE(n,e),xE(n,e),vE(n,e),AE(n,e),RE(n,e),IE(n),NE(n,e),UE(n),$E(n,e),eT(n,e),iT(n),dT(n,e),xT(n,e),vT(n,e),DT(n),tT(n),Hb(n),P.breath){let t=1+Math.sin(e*2.2)*.07;for(let i of Fp)i.scale.y=t}if(Vl>0&&(Vl-=n,Vl<=0&&ce("eventBanner").classList.remove("on")),at==="play"&&(Jb(n),$b(),nE(n),EE(n),JE(n),rT(n),ST(n),ET(n),IT(n),GT(n,e),Ui?(Tp-=n,Tp<=0&&(Ui.off&&Ui.off(),Ui=null,Xd=20+Math.random()*18,ce("hudEvent").textContent="")):(Xd-=n,Xd<=0&&_x()),Yd-=n,Yd<=0&&(Yd=45,Xb()),qd-=n,qd<=0)){if(qd=.2,ce("chaos").textContent=`\u30AB\u30AA\u30B9\u5EA6 ${Math.floor(P.chaos).toLocaleString()}`,ce("rank").textContent=du[Fl][1],ce("hudStat").textContent=`\u5D29\u58CA ${P.destroyed} \u68DF \u30FB \u3075\u3063\u3068\u3070\u3057 ${Pr} \u4EBA${P.fans?` \u30FB \u652F\u6301\u8005 ${P.fans} \u4EBA`:""}`,P.chaos>Ol){Ol=P.chaos;try{localStorage.setItem("gc_best",String(Math.floor(Ol)))}catch{}}ce("hudBest").textContent=`\u6700\u9AD8 ${Math.floor(Ol).toLocaleString()} \u30FB \u96FB\u6CE2Lv.${Rt.lv}`,ce("tCar").textContent=de.car||q.ride||us||O.ride?"\u964D\u308A\u308B":"\u4E57\u308B",kE(),mT()}}ce("tCar").addEventListener("pointerdown",n=>{n.stopPropagation(),at==="play"&&lr()});var $d=new _t,Kd=new _t;function zr(n){let e=-(fn-.3)*1.15;Kd.set(-Math.sin(lt)*Math.cos(e),Math.sin(e),-Math.cos(lt)*Math.cos(e)),$d.set(M.pos.x,M.pos.y+1.25*Xn+Ta,M.pos.z);let t=90;for(let i=3;i<90;i+=2)if(n.copy($d).addScaledVector(Kd,i),n.y<.1||yi(n.x,n.y,n.z,0)){t=i;break}return n.copy($d).addScaledVector(Kd,t)}var nu=new _t;function $b(){zr(nu).project(sn);let n=ce("cross");if(nu.z>1){n.style.display="none";return}n.style.display="block",n.style.transform=`translate(-50%,-50%) translate(${((nu.x+1)/2*window.innerWidth).toFixed(1)}px,${((1-nu.y)/2*window.innerHeight).toFixed(1)}px)`}var Mx=()=>(O.ride?Math.abs(O.v):q.ride?q.sp:de.car?Math.abs(de.v):Math.hypot(M.vel.x,M.vel.z))*3.6,vx=0,Dg=[{t:n=>`\u30D3\u30EB\u3092${n}\u68DF\u3001\u9000\u8077\u3055\u305B\u308D`,n:[2,3,5],time:45,get:()=>P.destroyed},{t:n=>`\u4F4F\u4EBA\u3092${n}\u4EBA\u3001\u96E2\u9678\u3055\u305B\u308D`,n:[8,15,25],time:35,get:()=>Pr},{t:n=>`\u8ECA\u3092${n}\u53F0\u3001\u7A7A\u3078\u8FD4\u305B`,n:[3,5,8],time:40,get:()=>P.carBoom},{t:n=>`\u6642\u901F${n}km\u3092\u51FA\u305B\uFF08\u624B\u6BB5\u306F\u554F\u308F\u306A\u3044\uFF09`,n:[110,150,190],time:45,abs:!0,get:Mx},{t:n=>`\u30AB\u30AA\u30B9\u5EA6\u3092${n}\u7A3C\u3052\uFF08\u7A0E\u8FBC\uFF09`,n:[1500,3e3,6e3],time:40,get:()=>P.chaos},{t:n=>`\u2605\u3092${n}\u500B\u3001\u4FDD\u8B77\u3057\u308D`,n:[1,2],time:70,get:()=>Yl},{t:n=>`\u5408\u8A08${n}\u79D2\u3001\u5730\u9762\u3068\u8DDD\u96E2\u3092\u7F6E\u3051`,n:[3,5,8],time:40,get:()=>vx}],Kb=["\u304A\u984C\u30AF\u30EA\u30A2\uFF01\u3048\u3089\u3044\uFF01\u3053\u308F\u3044\uFF01","\u9054\u6210\u3002\u4E0A\u53F8\uFF08\u6982\u5FF5\uFF09\u3082\u559C\u3093\u3067\u3044\u307E\u3059","\u30AF\u30EA\u30A2\uFF01\u5831\u916C\u306F\u300C\u305F\u306E\u3057\u3044\u300D\u3067\u3059","\u3088\u304F\u3067\u304D\u307E\u3057\u305F\uFF08\u82B1\u4E38\uFF09\uFF08\u7206\u767A\uFF09"],Zb=["\u304A\u984C\u5931\u6557\uFF08\u8AB0\u3082\u6012\u3063\u3066\u306A\u3044\uFF09","\u6642\u9593\u5207\u308C\u3002\u6642\u9593\u306E\u307B\u3046\u304C\u60AA\u3044","\u5931\u6557\u3002\u3067\u3082\u541B\u306F\u60AA\u304F\u306A\u3044\u3002\u8857\u304C\u60AA\u3044"],zt={cur:null,base:0,goal:0,left:0,wait:8,combo:0,done:0};function Jb(n){(!M.onGround&&!de.car||de.car&&de.car.y>.4||q.ride&&q.y>6)&&(vx+=n);let e=ce("mission");if(!zt.cur){if(zt.wait-=n,zt.wait>0)return;let s=Dg[Math.floor(Math.random()*Dg.length)];zt.cur=s,zt.goal=s.n[Math.min(s.n.length-1,Math.floor(Math.random()*(1+zt.done/3)))],zt.base=s.abs?0:s.get(),zt.left=s.time,kt("\u304A\u984C\uFF1A"+s.t(zt.goal),`\u5236\u9650\u6642\u9593 ${s.time}\u79D2`),yn(),e.style.display="block"}let t=zt.cur;zt.left-=n;let i=Math.max(0,Math.floor(t.get()-zt.base));if(i>=zt.goal){zt.combo++,zt.done++;let s=600*zt.combo;ft(s),kt(Xe(Kb),`+${s}\u3000\u30B3\u30F3\u30DC \xD7${zt.combo}`),Zn(),zt.cur=null,zt.wait=7,e.style.display="none";return}if(zt.left<=0){zt.combo=0,kt(Xe(Zb),"\u30B3\u30F3\u30DC\u304C\u6982\u5FF5\u306B\u9084\u308A\u307E\u3057\u305F"),zt.cur=null,zt.wait=9,e.style.display="none";return}e.textContent=`\u304A\u984C\uFF1A${t.t(zt.goal)}\u3000${Math.min(i,zt.goal)} / ${zt.goal}\u3000\u6B8B\u308A${Math.ceil(zt.left)}\u79D2${zt.combo?"\u3000\u30B3\u30F3\u30DC\xD7"+zt.combo:""}`}setInterval(()=>{if(at!=="play")return;let n=Ur.find(i=>i.got);if(!n)return;let e=Math.floor(Math.random()*(Bt+1)),t=oe(-ue+20,ue-20);Math.random()<.5?n.p.set(t,1.5,ir(e)):n.p.set(ir(e),1.5,t),n.got=!1},3e4);var Su=Ai?5:10,Ps=null,Sa=1,xn=[],jb=["\u7740\u5E2D\u306E\u307E\u307E\u5931\u793C\u3057\u307E\u3059","\u30A4\u30B9\u306F\u8DB3\u3067\u3059","\u7ACB\u3063\u305F\u3089\u8CA0\u3051\u3060\u3068\u601D\u3063\u3066\u3044\u308B","\u3059\u30FC\u30FC\u30FC\u30FC\u3063\uFF08\u79FB\u52D5\u97F3\uFF09","\u6211\u3005\u306F\u5EA7\u3063\u3066\u3044\u308B\u3002\u3042\u306A\u305F\u306F\uFF1F","\u5217\u3092\u4E71\u3059\u306A\uFF08\u5EA7\u308C\uFF09","\u3053\u306E\u30A4\u30B9\u3001\u308F\u305F\u3057\u304B\u3089\u751F\u3048\u3066\u307E\u3059","\u5EA7\u6A19\u3054\u3068\u5EA7\u3063\u3066\u307E\u3059"],Qb=["\u6B62\u307E\u308A\u306A\u3055\u3044\uFF08\u6982\u5FF5\u7684\u306B\uFF09","\u8077\u52D9\u8CEA\u554F\u3067\u3059\u3002\u3042\u306A\u305F\u306F\u4F55\u89D2\u5F62\u3067\u3059\u304B","\u902E\u6355\u3057\u307E\u3059\uFF08\u6C17\u6301\u3061\u306E\u4E0A\u3067\uFF09","\u30D4\u30FC\u30DD\u30FC\uFF08\u53E3\u3067\u8A00\u3063\u3066\u308B\uFF09","\u514D\u8A31\u8A3C\u3068\u5EA7\u6A19\u3092\u898B\u305B\u306A\u3055\u3044","\u516C\u52D9\u57F7\u884C\u59A8\u5BB3\uFF08\u516C\u52D9\u306F\u672A\u5B9A\uFF09","\u7F72\u307E\u3067\u6765\u3044\u3002\u7F72\u306F\u306A\u3044"];function eE(){let n=M.seatMesh&&M.seatMesh.children&&M.seatMesh.children[0];if(!n||!n.isMesh)return!1;Ps=new mn(n.geometry,n.material,Su),Ps.frustumCulled=!1,Ps.castShadow=!0,Je.add(Ps);for(let e=0;e<Su;e++)xn.push({k:e,x:M.pos.x+30+e*2.6,y:0,z:M.pos.z+40,yaw:0,st:0,vx:0,vy:0,vz:0,rx:0,rz:0,wx:0,wz:0,t:0,sc:1,ty:0});return!0}function ms(n,e,t,i){n.st!==1&&(n.st=1,n.vx=e,n.vy=t,n.vz=i,n.wx=oe(-9,9),n.wz=oe(-9,9),P.chairHit++,ft(80),Math.random()<.6&&bt(n,Xe(["\u5EA7\u3063\u305F\u307E\u307E\u98DB\u3093\u3067\u307E\u3059","\u30A4\u30B9\u3054\u3068\u3044\u3063\u305F","\u7740\u5E2D\u7387100%\u3092\u7DAD\u6301","\u7A7A\u3067\u3082\u5EA7\u308B"]),2.4),cr())}function Ug(n,e,t,i,s,r){let a=e-n.x,o=t-n.z,l=Math.hypot(a,o);if(l>.01&&(n.yaw=Math.atan2(a,o)),l<=s)return;let c=Math.min(l-s,i*r),h=n.x+a/l*c,u=n.z+o/l*c;yi(h,1,u,.5)?yi(h,1,n.z,.5)?yi(n.x,1,u,.5)?(n.x+=(Math.random()-.5)*.4,n.z+=(Math.random()-.5)*.4):n.z=u:n.x=h:(n.x=h,n.z=u)}var Zd=3;function tE(n,e){if(!Ps&&(!M.seatMesh||!eE()))return;let t=M.pos.x,i=M.pos.z;Zd-=n;for(let s=0;s<Su;s++){let r=xn[s];if(r.st===1)r.vy-=P.grav*n,r.x+=r.vx*n,r.y+=r.vy*n,r.z+=r.vz*n,r.rx+=r.wx*n,r.rz+=r.wz*n,r.bomb&&oT(r,n),r.y<=0&&r.vy<0&&(r.y=0,r.vy<-6?(r.vy*=-.4,r.vx*=.6,r.vz*=.6):(r.st=2,r.t=2));else if(r.st===2)r.t-=n,r.rx*=.9,r.rz*=.9,r.t<=0&&(r.st=0,r.rx=r.rz=0);else{let o=Math.hypot(t-r.x,i-r.z);if(o>170){let l=Math.random()*6.283;r.x=t+Math.cos(l)*60,r.z=i+Math.sin(l)*60}s===0||xn[s-1].st!==0?Ug(r,t,i,o>40?16:6.5,4.5,n):Ug(r,xn[s-1].x,xn[s-1].z,18,2.3*Sa,n),r.y=ni(r.x,r.z),de.car&&Math.abs(de.v)>3&&Math.hypot(de.car.x-r.x,de.car.z-r.z)<2.2&&ms(r,Math.sin(de.car.yaw)*de.v*.8,9+Math.random()*6,Math.cos(de.car.yaw)*de.v*.8)}r.sc=Sa;let a=.82*Sa;Ot.position.set(r.x,r.y+.95*a+(r.st===0?Math.sin(e*9+s)*.015:.2),r.z),Ot.rotation.set(r.rx,r.yaw,r.rz),Ot.scale.setScalar(a),Ot.updateMatrix(),Ps.setMatrixAt(s,Ot.matrix)}if(Ot.scale.setScalar(1),Ps.instanceMatrix.needsUpdate=!0,Zd<=0&&at==="play"){Zd=4+Math.random()*5;let s=xn[Math.floor(Math.random()*Su)];s.st===0&&Math.hypot(t-s.x,i-s.z)<30&&bt(s,Xe(jb),3)}}Kn.push({n:"\u30A4\u30B9\u306E\u3072\u3068\u304C\u80B2\u3061\u307E\u3057\u305F",s:"\u5EA7\u9AD8\u304C\u3001\u30D3\u30EB",d:16,on(){Sa=3.2},off(){Sa=ei.chair}},{n:"\u8B66\u5BDF\uFF08\u6982\u5FF5\uFF09\u304C\u672C\u6C17\u3092\u51FA\u3057\u307E\u3057\u305F",s:"\u5168\u54E1T\u5B57\u3067\u6765\u307E\u3059",d:18,on(){P.heat=6},off(){}});P.heat=0;var Jd=0;function nE(n){P.heat=Math.max(0,Math.min(6,P.heat-n*.045));let e=Math.min(5,Math.floor(P.heat));if(Jd-=n,e&&Jd<=0){Jd=1.2;let t=0;for(let i of St)i.ty===12&&i.st===0&&t++;if(t<e*3){let i=St[Math.floor(Math.random()*ds)];i.ty!==12&&i.st===0&&Math.hypot(i.x-M.pos.x,i.z-M.pos.z)>30&&(bp=!0,bo(i,!1),bp=!1)}}ce("wanted").textContent=e?"\u6307\u540D\u624B\u914D "+"\u2605".repeat(e)+"\u2606".repeat(5-e):""}function Do(n){let e=new Yt;for(let[i,s,r,a,o,l,c]of n.parts){let h=new Le(new vt(i,s,r),typeof c=="number"?dx[c]:new ht({color:c}));h.position.set(a,o,l),h.castShadow=!0,e.add(h)}let t=new It;t.position.set(0,.06,n.muz),e.add(t),n.mesh=e,n.muzzle=t}function Sx(n,e){for(let t of St)t.st===0&&Math.hypot(t.x-n.x,t.z-n.z)<e&&Fn(t,oe(-2,2),15+Math.random()*12,oe(-2,2));for(let t of dn)t.mode!==1&&t.mode!==2&&Math.hypot(t.x-n.x,t.z-n.z)<e&&(or(t,0,0,!0),t.vy=16+Math.random()*10);for(let t of xn)t.st!==1&&Math.hypot(t.x-n.x,t.z-n.z)<e&&ms(t,oe(-2,2),18,oe(-2,2));!de.car&&Math.hypot(M.pos.x-n.x,M.pos.z-n.z)<e*.6&&(M.vy=17,M.onGround=!1),Pt(n,e*.5,10124543,.7),Pt(n,e*.25,16777215,.4),yn()}var Lr=[],zg=new Si(1,20,14);function iE(n){let e=Lr.find(t=>t.t<=0);if(!e){if(Lr.length>=3)return;let t=new Le(zg,new ht({color:0})),i=new Le(zg,new ht({color:10502399,transparent:!0,opacity:.35,blending:as,depthWrite:!1,side:Vn}));i.scale.setScalar(1.6),t.add(i),Je.add(t),e={m:t,t:0,p:new _t},Lr.push(e)}e.p.copy(n),e.p.y=Math.max(6,n.y+5),e.t=4.5,e.m.visible=!0,e.m.position.copy(e.p),kt("\u30D6\u30E9\u30C3\u30AF\u30DB\u30FC\u30EB\u3001\u958B\u5E97","\u5438\u3044\u8FBC\u307F\u653E\u984C\uFF084.5\u79D2\uFF09"),nn(.5)}function Eo(n,e,t){let i=e.p.x-n.x,s=e.p.y-n.y,r=e.p.z-n.z,a=Math.hypot(i,s,r)||1;return n.vx=i/a*t,n.vy=s/a*t,n.vz=r/a*t,a}function sE(n,e){for(let t of Lr){if(t.t<=0)continue;t.t-=n;let i=34,s=2+(4.5-t.t)*.9+Math.sin(e*20)*.2;t.m.scale.setScalar(s),t.m.rotation.y+=n*5;for(let r of St)r.st!==2&&Math.hypot(r.x-t.p.x,r.z-t.p.z)<i&&(r.st===0&&Fn(r,0,6,0),Eo(r,t,16),r.b=0);for(let r of dn)r.mode!==1&&Math.hypot(r.x-t.p.x,r.z-t.p.z)<i&&(r.mode!==2&&or(r,0,0,!0),Eo(r,t,18));for(let r of xn)Math.hypot(r.x-t.p.x,r.z-t.p.z)<i&&(r.st!==1&&ms(r,0,6,0),Eo(r,t,16));if(!de.car){let r=t.p.x-M.pos.x,a=t.p.z-M.pos.z,o=Math.hypot(r,a);o<i&&o>1&&(M.vel.x+=r/o*26*n,M.vel.z+=a/o*26*n)}for(Math.random()<n*4&&Us(t.p.x,t.p.z,r=>{let a=Math.max(r.x0,Math.min(t.p.x,r.x1)),o=Math.max(r.z0,Math.min(t.p.z,r.z1));Math.hypot(t.p.x-a,t.p.z-o)<22&&$t.push(r,9)});$t.length;){let r=$t.pop(),a=$t.pop();wn(a,r)}De=Math.max(De,.12),t.t<=0&&(t.m.visible=!1,Pt(t.p,16,10502399,.7),Pt(t.p,9,16777215,.4),_n(t.p.x,2,t.p.z,22,90),ft(400,"\u30D6\u30E9\u30C3\u30AF\u30DB\u30FC\u30EB\u300C\u3054\u3061\u305D\u3046\u3055\u307E\u3067\u3057\u305F\u300D"))}}var Wp=[],bu=0,pu=0;for(let n=0;n<6;n++){let e=new Le(new na(3.2,1),new ht({color:16742954}));e.visible=!1,Je.add(e),Wp.push({m:e,v:new _t,on:!1})}function bx(){let n=Wp.find(e=>!e.on);n&&(n.on=!0,n.m.visible=!0,n.m.position.set(M.pos.x+oe(-100,100),240,M.pos.z+oe(-100,100)),n.v.set(oe(-18,18),-85,oe(-18,18)))}function rE(n){bu>0&&(pu-=n,pu<=0&&(pu=bu,bx()));for(let e of Wp){if(!e.on)continue;let t=e.m.position;t.addScaledVector(e.v,n),e.m.rotation.x+=n*4,e.m.rotation.z+=n*3,Math.random()<n*25&&Pt(t,3.5,16756832,.35),(t.y<=2||$n(t.x,t.y,t.z,1))&&(e.on=!1,e.m.visible=!1,ci.set(t.x,Math.max(2,t.y),t.z),Pt(ci,14,16747056,.6),Pt(ci,8,16771488,.4),_n(t.x,Math.max(1,t.y),t.z,20,130),ft(100))}}Kn.push({n:"\u7A7A\u304B\u3089\u8ACB\u6C42\u66F8\uFF08\u9695\u77F3\uFF09\u304C\u5C4A\u304D\u307E\u3059",s:"\u304A\u652F\u6255\u3044\u306F\u7206\u767A\u3067",d:15,on(){bu=1,pu=0},off(){bu=0}});{let n=[{n:"\u91CD\u529B\u9283",rate:.55,auto:!1,speed:75,spread:0,pel:1,plasma:!0,snd:[150,.4,0],c:10124543,dmg:0,parts:[[.09,.09,.45,0,.06,.12,3],[.16,.04,.16,0,.06,.42,10124543],[.04,.16,.16,0,.06,.42,10124543],[.05,.12,.06,0,-.05,0,1]],muz:.55,onHit(e){Sx(e,15)}},{n:"\u4F4F\u4EBA\u5C04\u51FA\u7832",rate:.17,auto:!0,speed:1,spread:0,pel:1,snd:[420,.16,.6],c:16747216,dmg:0,parts:[[.2,.2,.7,0,.1,.2,2],[.26,.26,.08,0,.1,.56,16747216],[.05,.12,.06,0,-.04,0,1]],muz:.65,shoot(e,t){for(let i=0;i<20;i++){let s=St[Math.floor(Math.random()*ds)];if(!(s.st!==0||s.ty===4)){s.x=e.x+t.x*1.5,s.y=e.y-.9*s.sc,s.z=e.z+t.z*1.5,Fn(s,t.x*46,t.y*46+3,t.z*46),s.bullet=!0;return}}}},{n:"\u30D6\u30E9\u30C3\u30AF\u30DB\u30FC\u30EB\u7832",rate:2.4,auto:!1,speed:42,spread:0,pel:1,plasma:!0,snd:[90,.7,.3],c:8003839,dmg:0,parts:[[.12,.12,.6,0,.08,.15,0],[.2,.2,.2,0,.08,.5,0],[.24,.03,.24,0,.08,.5,10502399],[.05,.12,.06,0,-.03,0,1]],muz:.65,onHit(e){iE(e)}}];for(let e of n)Do(e),Tn.push(e)}var Fg=["\u308F\u305F\u3057\u306F\u30D3\u30EB\u3067\u306F\u306A\u3044\u3002\u5E02\u9577\u3060\u3002\u30D3\u30EB\u3060\u304C","\u5E02\u6C11\u306E\u307F\u306A\u3055\u3093\u3001\u843D\u3061\u7740\u3044\u3066\u5D29\u58CA\u3057\u3066\u304F\u3060\u3055\u3044","\u5897\u7A0E\u3057\u307E\u3059\uFF08\u7269\u7406\uFF09","\u516C\u7D04\uFF1A\u5168\u90E8\u3053\u308F\u3059\u3002\u5168\u90E8\u306A\u304A\u3059\u3002\u5168\u90E8\u3053\u308F\u3059","\u907A\u61BE\u306E\u610F\uFF08\u30B9\u30C8\u30F3\u30D7\uFF09","\u3053\u306E\u8857\u306F\u308F\u305F\u3057\u3060\u3002\u3064\u307E\u308A\u308F\u305F\u3057\u306F\u6E0B\u6EDE\u3060","\u8A18\u8005\u4F1A\u898B\u3092\u3072\u3089\u304D\u307E\u3059\uFF08\u8DB3\u3067\uFF09","\u6483\u3064\u306A\u3002\u56FA\u5B9A\u8CC7\u7523\u3060\u305E","\u7A93\u304B\u3089\u3042\u306A\u305F\u3092\u898B\u3066\u3044\u307E\u3059\u3002\u5168\u90E8\u306E\u7A93\u304B\u3089"],ae={on:!1,x:0,y:0,z:0,yaw:0,hp:0,max:0,gen:0,t:55,stompT:3,crushT:0,talkT:2,flash:0,dying:0,ph:0,sc:27,ty:0,st:0,grp:null};function aE(){let n=new Yt,e=ql.office.clone();e.vertexColors=!1,e.color.setHex(16771544);let t=new vt(14,40,14);{let m=t.attributes.uv;for(let y=0;y<m.count;y++)m.setY(y,m.getY(y)*2.2)}let i=new Le(t,e);i.position.y=34,i.castShadow=!0,n.add(i);let s=new xt({color:2762288,roughness:.8}),r=new vt(4.2,15,4.2).translate(0,-7.5,0),a=new vt(3,18,3).translate(0,-9,0),o=(m,y,p)=>{let g=new Le(m,s);return g.position.set(y,p,0),g.castShadow=!0,n.add(g),g};ae.legL=o(r,-3.6,15),ae.legR=o(r,3.6,15),ae.armL=o(a,-8.6,46),ae.armR=o(a,8.6,46);let l=new ht({color:16777215}),c=new ht({color:0}),h=new ht({color:16722506});for(let m of[-3.2,3.2]){let y=new Le(new vt(3.6,3.6,.4),l);y.position.set(m,46,7.1),n.add(y);let p=new Le(new vt(1.4,1.4,.3),c);p.position.set(m,46,7.4),n.add(p),(ae.pupils=ae.pupils||[]).push(p)}ae.mouth=new Le(new vt(7,1.2,.4),h),ae.mouth.position.set(0,39.5,7.1),n.add(ae.mouth);let u=new Le(new oi(4.5,4.5,7,12),s);u.position.y=58,n.add(u);let f=new Le(new oi(7.5,7.5,.8,16),s);f.position.y=54.6,n.add(f);let d=new Le(new vt(2.2,9,.4),h);d.position.set(0,30,7.1),n.add(d),ae.body=i,ae.bm=e,ae.grp=n,n.visible=!1,Je.add(n)}function Ex(){ae.grp||aE();let n=Math.random()*6.283,[e,t]=Or(M.pos.x+Math.cos(n)*150,M.pos.z+Math.sin(n)*150);ae.x=e,ae.z=t,ae.y=0,ae.gen++,ae.max=ae.hp=500*Math.pow(1.45,ae.gen-1),ae.on=!0,ae.dying=0,ae.grp.visible=!0,ae.grp.rotation.set(0,0,0),ae.grp.position.set(e,0,t),kt(`\u7B2C${ae.gen}\u4EE3\u5E02\u9577\u3001\u51FA\u52E4`,"\u30D3\u30EB\u306B\u64EC\u614B\u3057\u3066\u3044\u307E\u3059\uFF08\u30D0\u30EC\u3066\u3044\u307E\u3059\uFF09"),nn(.8),De=Math.max(De,.5),ce("bossBar").style.display="block"}function oE(n,e){return!ae.on||ae.dying||Math.abs(n.x-ae.x)>8||Math.abs(n.z-ae.z)>8||n.y>62?!1:(Co(Math.max(1,e)),!0)}function Co(n){if(!(!ae.on||ae.dying)&&(ae.hp-=n,ae.flash=.12,ae.hp<=0)){ae.dying=.001;let e=Math.round(6e3*Math.pow(1.3,ae.gen-1));ft(e),kt(`\u7B2C${ae.gen}\u4EE3\u5E02\u9577\u3001\u8F9E\u4EFB\uFF08\u7206\u767A\uFF09`,`+${e.toLocaleString()}\u3000\u795D\u8CC0\u306E\u8ECA\u304C\u964D\u308A\u307E\u3059`),ar(ae.x,4,ae.z,40,9,50),nn(1),De=1.6,yx(12),Zn()}}var jd=0;function lE(n,e){if(at!=="play")return;if(!ae.on){ae.t-=n,ae.t<=0&&Ex();return}let t=ae.grp,i=M.pos.x,s=M.pos.z;if(ae.dying){ae.dying+=n/3,t.rotation.x=ae.dying*1.3,t.position.y=-ae.dying*30,t.position.x=ae.x+Math.sin(e*60)*.5,Math.random()<n*12&&(ci.set(ae.x+oe(-8,8),oe(2,40),ae.z+oe(-8,8)),Pt(ci,6,16756832,.5)),ae.dying>=1&&(ae.on=!1,t.visible=!1,ae.t=70+Math.random()*40,ce("bossBar").style.display="none");return}let r=i-ae.x,a=s-ae.z,o=Math.hypot(r,a);ae.yaw=Math.atan2(r,a);let l=Math.min(11,5+ae.gen*.8)*(o>120?2.5:1);if(o>16&&(ae.x+=r/o*l*n,ae.z+=a/o*l*n,ae.ph+=n*l*.35),ae.crushT-=n,ae.crushT<=0){ae.crushT=.45;let h=$n(ae.x,3,ae.z,7);h&&!h.tower&&wn(h,90),_n(ae.x,1,ae.z,9,0,!0)}ae.stompT-=n,o<34&&ae.stompT<=0&&(ae.stompT=4.2,_n(ae.x,1,ae.z,28,0),De=Math.max(De,.9),Pt(ci.set(ae.x,1,ae.z),20,16773312,.5),de.car||(M.vy=14,M.onGround=!1,M.vel.x+=r/(o||1)*12,M.vel.z+=a/(o||1)*12),bt(ae,Xe(Fg),3)),ae.talkT-=n,ae.talkT<=0&&o<140&&(ae.talkT=5+Math.random()*4,bt(ae,Xe(Fg),3.2)),de.car&&o<10&&Math.abs(de.v)>8&&(Co(Math.abs(de.v)*1.6),de.v*=-.5,De=Math.max(De,.6),nn(.4));for(let h of Lr)h.t>0&&Math.hypot(h.p.x-ae.x,h.p.z-ae.z)<36&&Co(40*n);let c=Math.sin(ae.ph);if(ae.legL.rotation.x=c*.6,ae.legR.rotation.x=-c*.6,ae.armL.rotation.x=-c*.5,ae.armR.rotation.x=c*.5,ae.armL.rotation.z=-.15-(ae.stompT>3.6?1.2:0),ae.armR.rotation.z=.15+(ae.stompT>3.6?1.2:0),ae.mouth.scale.y=1+Math.abs(Math.sin(e*9))*(ae.talkT>3?2.5:.2),t.position.set(ae.x,Math.abs(Math.cos(ae.ph))*1.2,ae.z),t.rotation.y=ae.yaw,ae.flash>0?(ae.flash-=n,ae.bm.emissiveIntensity=4):ae.bm.emissiveIntensity=1.15,jd-=n,jd<=0){jd=.2;let h=Math.max(0,Math.round(ae.hp/ae.max*14));ce("bossBar").textContent=`\u7B2C${ae.gen}\u4EE3\u5E02\u9577 ${"\u2588".repeat(h)}${"\u2591".repeat(14-h)} \u8DDD\u96E2${Math.round(o)}m`}}var q={x:14,y:1.3,z:34,vx:0,vy:0,vz:0,sp:0,ride:!1,beam:!1,grp:new Yt,beamMesh:null,lights:null};{let n=new Le(new Si(3.4,24,12),new xt({color:12107980,roughness:.25,metalness:.9}));n.scale.y=.28,n.castShadow=!0,q.grp.add(n);let e=new Le(new Si(1.5,16,10,0,6.283,0,1.6),new xt({color:8057087,roughness:.1,metalness:.3,transparent:!0,opacity:.6,emissive:1728624}));e.position.y=.5,q.grp.add(e),q.lights=new Yt;for(let t=0;t<10;t++){let i=new Le(new Si(.22,6,4),new ht({color:t%2?16730832:4915136})),s=t/10*6.283;i.position.set(Math.cos(s)*3.1,-.15,Math.sin(s)*3.1),q.lights.add(i)}q.grp.add(q.lights),q.beamMesh=new Le(new oi(1.2,7,1,20,1,!0).translate(0,-.5,0),new ht({color:8060864,transparent:!0,opacity:.28,blending:as,depthWrite:!1,side:Ln})),q.beamMesh.visible=!1,q.grp.add(q.beamMesh),q.grp.position.set(q.x,q.y,q.z),Je.add(q.grp)}var cE=["UFO\u300C\u4E57\u308C\u3002\u7406\u7531\u306F\u805E\u304F\u306A\u300D","UFO\u3092\u547C\u3093\u3060\uFF08\u6765\u305F\uFF09\uFF08\u65E9\u3044\uFF09","UFO\u300C\u99D0\u8ECA\u5834\u4EE3\u306F\u6982\u5FF5\u3067\u6255\u3048\u300D"],Og=lr;lr=function(){if(q.ride){q.ride=!1,q.beam=!1,M.group.visible=!0,M.pos.set(q.x,q.y-1.2,q.z),M.vel.set(q.vx,0,q.vz),M.vy=2,M.onGround=!1,qe("UFO\u304B\u3089\u964D\u308A\u305F\uFF08\u843D\u3061\u3066\u308B\uFF09"),ce("tCar").classList.remove("on");return}if(de.car)return Og();if(Math.hypot(q.x-M.pos.x,q.z-M.pos.z)<9&&Math.abs(q.y-M.pos.y)<40){q.ride=!0,M.group.visible=!1,yn(),kt("UFO\u306B\u642D\u4E57","Space\uFF1A\u4E0A\u6607\u3000X\uFF1A\u4E0B\u964D\u3000\u6483\u3064\u30DC\u30BF\u30F3\uFF1A\u5438\u3044\u4E0A\u3052\u30D3\u30FC\u30E0"),ce("tCar").classList.add("on");return}if(gx(6))return Og();q.x=M.pos.x+Math.sin(M.facing)*5,q.z=M.pos.z+Math.cos(M.facing)*5,q.y=M.pos.y+14,q.vx=q.vz=0,yn(),qe(Xe(cE))};function hE(n,e,t,i){let s=(i?70:34)*P.speedMul,r=-Math.sin(lt),a=-Math.cos(lt),o=Math.cos(lt),l=-Math.sin(lt),c=(r*t+o*e)*s,h=(a*t+l*e)*s;q.vx+=(c-q.vx)*Math.min(1,n*2.5),q.vz+=(h-q.vz)*Math.min(1,n*2.5);let u=(Qt.Space?1:0)-(Qt.KeyX||Qt.ControlLeft?1:0);q.vy+=(u*22-q.vy)*Math.min(1,n*3),sr=!1,q.x+=q.vx*n,q.y+=q.vy*n,q.z+=q.vz*n,q.y=Math.max(2.2,Math.min(330,q.y)),Ve.set(q.x,q.y,q.z),rr(Ve,3.6),(Ve.x!==q.x||Ve.z!==q.z)&&(q.vx*=.3,q.vz*=.3,q.x=Ve.x,q.z=Ve.z),q.x=Math.max(-ue-200,Math.min(ue+200,q.x)),q.z=Math.max(-ue-200,Math.min(ue+200,q.z)),q.sp=Math.hypot(q.vx,q.vz),M.pos.set(q.x,q.y,q.z),M.vel.set(0,0,0),M.vy=0,M.onGround=!0,q.sp>1&&(M.facing=Math.atan2(q.vx,q.vz)),q.beam=At.firing}var iu={p:new _t};function uE(n,e){let t=q.grp;if(!q.ride){let i=ni(q.x,q.z)+1.3+Math.sin(e*2)*.15;q.y+=(i-q.y)*Math.min(1,n*.8),q.vx*=.9,q.vz*=.9,q.beam=!1}if(t.position.set(q.x,q.y,q.z),t.rotation.z=-q.vx*.008,t.rotation.x=q.vz*.008,q.lights.rotation.y+=n*3,q.beamMesh.visible=q.beam,q.beam){let i=q.y;q.beamMesh.scale.set(1,i,1),q.beamMesh.material.opacity=.2+Math.sin(e*30)*.08,iu.p.set(q.x,q.y-1,q.z);let s=7.5;for(let a of St){if(a.st===2)continue;Math.hypot(a.x-q.x,a.z-q.z)<s&&a.y<q.y&&(a.st===0&&Fn(a,0,5,0),Eo(a,iu,15)<3&&(a.vx=oe(-25,25),a.vy=10,a.vz=oe(-25,25),a.x+=a.vx*.2,a.z+=a.vz*.2,ft(40)),a.b=1)}for(let a of dn){if(a.mode===1)continue;Math.hypot(a.x-q.x,a.z-q.z)<s&&a.y<q.y&&(a.mode!==2&&or(a,0,0,!0),Eo(a,iu,14)<4&&(a.vx=oe(-30,30),a.vy=8,a.vz=oe(-30,30),a.x+=a.vx*.2,a.z+=a.vz*.2))}for(let a of xn)Math.hypot(a.x-q.x,a.z-q.z)<s&&a.y<q.y&&(a.st!==1&&ms(a,0,5,0),Eo(a,iu,15)<3&&(a.vx=oe(-25,25),a.vz=oe(-25,25),a.x+=a.vx*.2,a.z+=a.vz*.2));let r=$n(q.x,2,q.z,3);r&&!r.tower&&wn(r,45*n),ae.on&&Math.hypot(ae.x-q.x,ae.z-q.z)<12&&Co(60*n)}}var Eu=Ai?8:16,Yn=[],Io=1,_a=!1,Qd=0,ep=4,us=null,Ta=0;P.sgSmash=0;var fE=["\u308F\u305F\u3057\u306F\u8D70\u308B\u4EBA\u3067\u3059\uFF08\u30BD\u30FC\u30BB\u30FC\u30B8\uFF09","\u52A0\u5DE5\u3055\u308C\u307E\u3057\u305F","\u76AE\u304C\u30D1\u30EA\u30C3\u3068\u3057\u3066\u3044\u307E\u3059","\u624B\u8DB3\uFF1F\u3000\u6700\u521D\u304B\u3089\u306A\u304B\u3063\u305F\u304C\uFF1F","\u8D70\u308B\u4EBA\u3060\u3063\u305F\u8A18\u61B6\u304C\u3042\u308B\u2026\u2026\u3046\u3063\u3059\u3089","\u30DC\u30A4\u30EB\u3057\u306A\u3044\u3067","\u7C97\u633D\u304D\u3067\u3059\uFF08\u6027\u683C\u304C\uFF09","\u30E2\u30C7\u30EB\u306E\u8AAD\u307F\u8FBC\u307F\u306B\u5931\u6557\u3057\u305F\u8005\u306E\u672B\u8DEF","\u9B5A\u8089\u3058\u3083\u306A\u3044\u3002\u4FE1\u3058\u3066","\u30B1\u30C1\u30E3\u30C3\u30D7\u306F\u8840\u3067\u306F\u3042\u308A\u307E\u305B\u3093","\u8CDE\u5473\u671F\u9650\u306F\u6628\u65E5\u3067\u3059","\u8178\u8A70\u3081\u306E\u8A87\u308A\u3092\u5FD8\u308C\u308B\u306A"],dE=["\u30D1\u30EA\u30C3","\u4E2D\u8EAB\u304C\u51FA\u308B\uFF01\uFF01\uFF08\u51FA\u306A\u3044\uFF09","\u713C\u304B\u308C\u308B\u3088\u308A\u30DE\u30B7","\u30B8\u30E5\u30FC\u30B7\u30FC\u306B\u98DB\u3073\u307E\u3059","\u5F01\u5F53\u306B\u5165\u308A\u305F\u304B\u3063\u305F","\u76AE\u4E00\u679A\u3067\u3064\u306A\u304C\u3063\u3066\u307E\u3059"],pE=(()=>{let n=new Qa(.42,1.15,6,14).translate(0,.995,0),e=n.attributes.position;for(let r=0;r<e.count;r++)e.setZ(r,e.getZ(r)-Math.sin(e.getY(r)/1.99*Math.PI)*.22);let t=new Si(.12,8,6).translate(0,2.02,0),i=new Si(.12,8,6).translate(0,-.03,0),s=Zh([n,t,i]);return s.computeVertexNormals(),s})(),Po=new mn(pE,new xt({color:16777215,roughness:.32,metalness:.05}),Eu);Po.frustumCulled=!1;Po.castShadow=!0;Je.add(Po);function wp(n,e){let t=Math.random()*6.283,i=e?18+Math.random()*90:70+Math.random()*70,[s,r]=Or(M.pos.x+Math.cos(t)*i,M.pos.z+Math.sin(t)*i);n.x=s,n.z=r,n.y=0,n.st=0,n.rx=0,n.yaw=Math.floor(Math.random()*4)*Math.PI/2,n.sp=7+Math.random()*6,n.t=2+Math.random()*4}{let n=[12866106,14182730,15769744,9058850,15249546,12075052],e=new Oe;for(let t=0;t<Eu;t++)Yn.push({k:t,x:0,y:0,z:0,vx:0,vy:0,vz:0,yaw:0,st:0,t:0,ph:Math.random()*6,rx:0,wx:0,sp:8,sc:.95+Math.random()*.5,ty:0}),e.setHex(n[t%n.length]),Po.setColorAt(t,e)}var Bg=!1;function Ls(n,e,t,i){n.st!==1&&(n.st=1,n.vx=e,n.vy=t,n.vz=i,n.wx=oe(-13,13),P.sgHit++,ft(60),Math.random()<.7&&bt(n,Xe(dE),2.4),cr())}function mE(n,e){for(let t of Yn){if(t.st===1||t.st===3)continue;let i=t.sc*Io;if(Math.abs(n.x-t.x)<.6*i+.15&&Math.abs(n.z-t.z)<.6*i+.15&&n.y>t.y&&n.y<t.y+2.1*i){let s=e.length()||1;return Ls(t,e.x/s*11,9+Math.random()*8,e.z/s*11),!0}}return!1}function gE(n,e,t){if(!_a)for(let i of Yn){if(i.st===1||i.st===3)continue;let s=i.x-n,r=i.z-e,a=Math.hypot(s,r);a<t+1&&Ls(i,s/(a||1)*10,10+Math.random()*9,r/(a||1)*10)}}function xE(n,e){if(!Bg){Bg=!0;for(let a of Yn)wp(a,!0)}let t=M.pos.x,i=M.pos.z,s=!de.car&&!q.ride&&!O.ride,r=s?Math.hypot(M.vel.x,M.vel.z):0;Qd-=n,ep-=n;for(let a=0;a<Eu;a++){let o=Yn[a],l=o.sc*Io*(o.st===3?1.5:1),c=0,h=o.rx,u=0;if(o.st===3){if(q.ride||de.car){Tx();continue}let f=r,d=Math.sin(M.facing),m=Math.cos(M.facing);if(o.x=M.pos.x,o.z=M.pos.z,o.y=M.pos.y,o.yaw=M.facing,o.ph+=n*(4+f*1.1),c=M.onGround?Math.abs(Math.sin(o.ph))*(f>1?.5:.06)*l:0,h=Math.min(.45,f*.022),u=Math.sin(o.ph)*.1,Ta=1.9*l+c,M.group.position.y=M.pos.y+Ta,f>5){let y=.9*l+.4;for(let p of St)p.st===0&&Math.abs(p.x-o.x)<y&&Math.abs(p.z-o.z)<y&&Fn(p,d*f+oe(-3,3),8+Math.random()*7,m*f+oe(-3,3));for(let p of dn)(p.mode===0||p.mode===3)&&Math.abs(p.x-o.x)<y+1.6&&Math.abs(p.z-o.z)<y+1.6&&or(p,d*10,m*10);for(let p of xn)p.st!==1&&Math.hypot(p.x-o.x,p.z-o.z)<y+.5&&ms(p,d*f*.8,10,m*f*.8);for(let p of Yn)p!==o&&p.st!==1&&Math.hypot(p.x-o.x,p.z-o.z)<y+.6*p.sc&&Ls(p,d*f,10,m*f);for(Us(o.x,o.z,p=>{if(p.tower||p.dead||o.y>p.h)return;let g=Math.max(p.x0,Math.min(o.x,p.x1)),_=Math.max(p.z0,Math.min(o.z,p.z1));Math.hypot(o.x-g,o.z-_)<y+.6&&$t.push(p,f*6*n)});$t.length;){let p=$t.pop(),g=$t.pop();g.dead||(wn(g,p),De=Math.max(De,.15),g.dead&&(P.sgSmash++,bt(o,Xe(["\u3054\u3061\u305D\u3046\u3055\u307E\u3067\u3057\u305F","\u30D3\u30EB\u306F\u98F2\u307F\u7269","\u8178\u8A70\u3081\u306E\u529B\u3092\u601D\u3044\u77E5\u308C"]),2.2)))}}}else if(o.st===1)o.vy-=P.grav*n,o.x+=o.vx*n,o.y+=o.vy*n,o.z+=o.vz*n,o.rx+=o.wx*n,h=o.rx,o.shot>0&&BE(o,n),o.y<=0&&o.vy<0&&(o.y=0,o.vy<-7?(o.vy*=-.5,o.vx*=.7,o.vz*=.7):(o.st=2,o.t=1.5+Math.random()*2));else if(o.st===2)o.t-=n,h=Math.PI/2,c=.4*l,o.yaw+=n*2,o.t<=0&&(o.st=0,o.rx=0);else{let f=t-o.x,d=i-o.z,m=Math.hypot(f,d);if(m>200&&!_a){wp(o,!1);continue}let y=o.sp;o.t-=n,_a?(y=21,o.t<=0&&(o.yaw=Math.atan2(f,d)+oe(-.25,.25),o.t=m<14?2.2:.4)):o.t<=0&&(o.t=2+Math.random()*5,o.yaw+=Xe([0,0,Math.PI/2,-Math.PI/2,Math.PI]));let p=o.x+Math.sin(o.yaw)*y*n,g=o.z+Math.cos(o.yaw)*y*n;if(_a){o.x=p,o.z=g;let b=$n(o.x,1,o.z,.5*l);b&&!b.tower&&wn(b,240*n)}else Math.abs(p)>ue-3||Math.abs(g)>ue-3||yi(p,1,g,.5)?(o.yaw+=Math.random()<.5?Math.PI/2:-Math.PI/2,yi(o.x,1,o.z,0)&&Ls(o,oe(-6,6),18,oe(-6,6))):(o.x=p,o.z=g);o.y=ni(o.x,o.z),o.ph+=n*y*1.5,c=Math.abs(Math.sin(o.ph))*.55*l,h=.28,u=Math.sin(o.ph)*.22;let _=.75*l;for(let b of St)b.st!==0||Math.abs(b.x-o.x)>_||Math.abs(b.z-o.z)>_||(b.st=1,b.vx=Math.sin(o.yaw)*y*.8+oe(-3,3),b.vy=7+Math.random()*6,b.vz=Math.cos(o.yaw)*y*.8+oe(-3,3),b.wx=oe(-14,14),b.b=2,Math.random()<.15&&bt(b,Xe(xx),2));o.g>0?o.g-=n:m<.6+.55*l&&Math.abs(M.pos.y-o.y)<2.2*l&&(de.car?Math.abs(de.v)>3&&Ls(o,Math.sin(de.car.yaw)*de.v*.9,10+Math.random()*6,Math.cos(de.car.yaw)*de.v*.9):s&&r>9&&!_a?Ls(o,M.vel.x,9+Math.random()*5,M.vel.z):s&&Qd<=0&&(Qd=1.2,M.vy=10+l*2,M.onGround=!1,M.vel.x+=Math.sin(o.yaw)*y,M.vel.z+=Math.cos(o.yaw)*y,De=Math.max(De,.4),cr(),qe(Xe(["\u30BD\u30FC\u30BB\u30FC\u30B8\u306B\u8F62\u304B\u308C\u305F\uFF08\u52A0\u5DE5\u3055\u308C\u305F\uFF09","\u30BD\u30FC\u30BB\u30FC\u30B8\u300C\u524D\u3092\u898B\u3066\u6B69\u3051\uFF08\u304A\u524D\u304C\uFF09\u300D","\u8178\u8A70\u3081\u306E\u4F53\u5F53\u305F\u308A"]))))}Ot.position.set(o.x,o.y+c,o.z),Ot.rotation.set(h,o.yaw,u),Ot.scale.setScalar(l),Ot.updateMatrix(),Po.setMatrixAt(a,Ot.matrix)}if(Ot.scale.setScalar(1),Po.instanceMatrix.needsUpdate=!0,ep<=0&&at==="play"){ep=3+Math.random()*4;let a=Yn[Math.floor(Math.random()*Eu)];a.st===0&&Math.hypot(t-a.x,i-a.z)<34&&bt(a,Xe(fE),3)}}function Tx(){let n=us;n&&(us=null,Ta=0,n.st=0,n.g=1.5,n.t=2,n.rx=0,n.y=ni(n.x,n.z),n.sp=7+Math.random()*6,ce("tCar").classList.remove("on"))}var yE=lr;lr=function(){if(us){Tx(),M.vy=7,M.onGround=!1,qe("\u30BD\u30FC\u30BB\u30FC\u30B8\u304B\u3089\u964D\u308A\u305F\uFF08\u53CB\u60C5\u306F\u6B8B\u3063\u305F\uFF09");return}if(!q.ride&&!de.car){let n=null,e=3.4;for(let t of Yn){if(t.st===1)continue;let i=Math.hypot(t.x-M.pos.x,t.z-M.pos.z)-.5*t.sc*Io;i<e&&Math.abs(t.y-M.pos.y)<5&&(e=i,n=t)}if(n){us=n,n.st=3,n.rx=0,ce("tCar").classList.add("on"),cr(),kt("\u30BD\u30FC\u30BB\u30FC\u30B8\u306B\u9A0E\u4E57","\u30C0\u30C3\u30B7\u30E5\u3067\u7A81\u9032\u3002\u30D3\u30EB\u306F\u4F53\u5F53\u305F\u308A\u3067\u58CA\u305B\u307E\u3059"),bt(n,Xe(["\u4E57\u308B\u306A\uFF08\u4E57\u3063\u3066\u3044\u3044\uFF09","\u91CD\u3044\u3002\u6982\u5FF5\u304C\u91CD\u3044","\u8D70\u308B\u4EBA\u306E\u4E0A\u306B\u8D70\u308B\u4EBA\u304C","\u978D\u306F\u3042\u308A\u307E\u305B\u3093"]),2.6);return}}return yE()};Kn.push({n:"\u30BD\u30FC\u30BB\u30FC\u30B8\u306E\u5927\u79FB\u52D5",s:"\u5143\u30FB\u8D70\u308B\u4EBA\u305F\u3061\u304C\u901A\u308A\u307E\u3059\uFF08\u30D3\u30EB\u3054\u3068\uFF09",d:15,on(){_a=!0,Io=2.6;let n=Math.random()*6.283;for(let e of Yn)e!==us&&(e.st=0,e.rx=0,e.t=0,e.y=0,e.x=Math.max(-ue+4,Math.min(ue-4,M.pos.x+Math.cos(n)*95+oe(-16,16))),e.z=Math.max(-ue+4,Math.min(ue-4,M.pos.z+Math.sin(n)*95+oe(-16,16))));nn(.6)},off(){_a=!1,Io=ei.sg;for(let n of Yn)n.st===0&&yi(n.x,1,n.z,.3)&&wp(n,!1)}});var _E=["\u6708\u300C\u8FD1\u304F\u3067\u898B\u305F\u3044\u3063\u3066\u8A00\u3063\u305F\u3088\u306D\uFF1F\u300D","\u6708\u300C\u3055\u307F\u3057\u304B\u3063\u305F\u306E\u3067\u6765\u307E\u3057\u305F\u300D","\u6708\u300C\u3046\u3055\u304E\u306F\u89E3\u96C7\u3057\u307E\u3057\u305F\u300D","\u6708\u300C\u91CD\u529B\uFF1F\u3000\u3042\u308C\u306F\u79C1\u306E\u8DA3\u5473\u300D","\u6708\u300C\u3053\u306E\u8857\u3001\u4E38\u304F\u306A\u3044\u306D\u3002\u76F4\u3059\u306D\u300D","\u6708\u300C\u6E80\u3061\u305F\u308A\u6B20\u3051\u305F\u308A\u3001\u60C5\u7DD2\u304C\u300D","\u6708\u300C\u898B\u3066\u308B\u3088\u3002\u305A\u3063\u3068\u898B\u3066\u305F\u3088\u300D"],he={ph:0,t:0,x:0,y:0,z:0,tx:0,tz:0,sx:0,sy:0,sz:0,hp:0,max:0,R:46,m:null,mat:null,talkT:0,flash:0,sc:0,ty:0,st:0,n:0,cp:null,assist:!0};{let n=document.createElement("canvas");n.width=512,n.height=256;let e=n.getContext("2d");e.fillStyle="#f3ecd0",e.fillRect(0,0,512,256);for(let s=0;s<46;s++){let r=4+Math.random()*20;e.fillStyle=`rgba(150,140,110,${.12+Math.random()*.2})`,e.beginPath(),e.arc(Math.random()*512,Math.random()*256,r,0,6.283),e.fill()}let t=128;e.fillStyle="#fff";for(let s of[-1,1])e.beginPath(),e.ellipse(t+s*30,104,17,26,0,0,6.283),e.fill();e.fillStyle="#141018";for(let s of[-1,1])e.beginPath(),e.arc(t+s*30,110,8,0,6.283),e.fill();e.strokeStyle="#a02040",e.lineWidth=7,e.lineCap="round",e.beginPath(),e.arc(t,140,36,.2,Math.PI-.2),e.stroke();let i=new Ni(n);i.colorSpace=qt,he.mat=new ht({map:i,fog:!1}),he.m=new Le(new Si(1,40,24),he.mat),he.m.scale.setScalar(he.R),he.m.frustumCulled=!1,Je.add(he.m)}function Ap(n){return n.set(sn.position.x-480,620,sn.position.z-860)}var Rr=new _t;function wx(){if(he.ph!==0)return;he.ph=1,he.t=0,he.n++,he.max=he.hp=200*Math.pow(1.35,he.n-1),Ap(Rr),he.sx=Rr.x,he.sy=Rr.y,he.sz=Rr.z;let n=lt+Math.PI+oe(-.5,.5);he.tx=Math.max(-ue+50,Math.min(ue-50,M.pos.x+Math.sin(n)*85)),he.tz=Math.max(-ue+50,Math.min(ue-50,M.pos.z+Math.cos(n)*85)),he.talkT=1.5,he.assist=!0}function Rp(){let n=he.m.position;he.ph=3,he.t=0,he.sx=n.x,he.sy=n.y,he.sz=n.z}function ME(n,e){if(he.ph!==1&&he.ph!==2)return!1;let t=he.m.position;if(Math.hypot(n.x-t.x,n.y-t.y,n.z-t.z)>he.R+.5)return!1;if(he.hp-=Math.max(1,e),he.flash=.1,he.hp<=0&&he.ph===1){Rp(),P.moonRep++;let i=Math.round(3e3*Math.pow(1.25,he.n-1));ft(i),kt("\u6708\u3092\u8FFD\u3044\u8FD4\u3057\u305F",`\u6708\u300C\u3044\u305F\u3044\u3002\u5E30\u308B\u3002\u899A\u3048\u3066\u308D\u300D\u3000+${i.toLocaleString()}`),Zn()}return!0}function vE(n,e){let t=he.m,i=t.position;if(he.flash>0?(he.flash-=n,he.mat.color.setHex(16744576)):he.mat.color.setHex(16777215),he.ph===0)Ap(i);else if(he.t+=n,he.talkT-=n,he.talkT<=0&&he.ph<3&&(he.talkT=3.5,bt(he,Xe(_E),3)),he.ph===1){let r=Math.min(1,he.t/13),a=r*r;if(i.set(he.sx+(he.tx-he.sx)*r,he.sy+(he.R*.72-he.sy)*a,he.sz+(he.tz-he.sz)*r),De=Math.max(De,r*.25),r>=1&&(he.ph=2,he.t=0,_n(he.tx,1,he.tz,62,420),ar(he.tx,2,he.tz,40,40,30),De=2,nn(1),ft(1500),kt("\u6708\u3001\u7740\u5730","\u6708\u300C\u304A\u3058\u3083\u307E\u3057\u307E\u3059\uFF08\u8F5F\u97F3\uFF09\u300D"),!de.car&&!q.ride)){let o=M.pos.x-he.tx,l=M.pos.z-he.tz,c=Math.hypot(o,l)||1;M.vy=22,M.onGround=!1,M.vel.x+=o/c*24,M.vel.z+=l/c*24}}else if(he.ph===2)i.y=he.R*.72+Math.sin(he.t*3)*1.2,Math.random()<n*1.5&&_n(he.tx,1,he.tz,52,60,!0),he.hp<=0?(Rp(),P.moonRep++,ft(2e3),kt("\u6708\u304C\u9003\u3052\u305F","\u6708\u300C\u3053\u306E\u8857\u3001\u3053\u308F\u3044\u300D"),Zn()):he.t>6&&(Rp(),qe("\u6708\u300C\u6E80\u8DB3\u3057\u305F\u3002\u5E30\u308B\u300D"));else{let r=Math.min(1,he.t/7),a=r*r*(3-2*r);Ap(Rr),i.set(he.sx+(Rr.x-he.sx)*a,he.sy+(Rr.y-he.sy)*a,he.sz+(Rr.z-he.sz)*a),r>=1&&(he.ph=0)}he.x=i.x,he.y=i.y-he.R*.5,he.z=i.z;let s=he.ph===1&&he.t>3||he.ph===2;xi.id!==null&&(he.assist=!1),s&&he.assist?(he.cp===null&&(he.cp=fn),fn+=(-.17-fn)*Math.min(1,n*1.4)):!s&&he.cp!==null&&(he.assist&&(fn+=(he.cp-fn)*Math.min(1,n*1.4)),(!he.assist||Math.abs(fn-he.cp)<.01)&&(he.cp=null)),t.lookAt(sn.position),t.rotateZ(Math.sin(e*.7)*.12)}Kn.push({n:"\u6708\u304C\u8FD1\u3044\u3067\u3059",s:"\u6483\u3066\u3070\u5E30\u308A\u307E\u3059\u3002\u6483\u305F\u306A\u3044\u3068\u6765\u307E\u3059",d:21,on(){wx()},off(){}});var SE=["\u306B\u3087\u304D","\u30D3\u30EB\u300C\u547C\u3093\u3060\uFF1F\u300D","\u5EFA\u7BC9\u78BA\u8A8D\u3001\u7701\u7565","\u80B2\u3061\u3056\u304B\u308A","\u30D3\u30EB\u304C\u53CD\u6297\u671F\uFF08\u4E0A\u65B9\u5411\uFF09","\u56FA\u5B9A\u8CC7\u7523\u7A0E\u304C\u4F38\u3073\u3066\u3044\u307E\u3059","\u65E5\u7167\u6A29\u304C\u6B7B\u306B\u307E\u3057\u305F"];function Xp(n,e){if(!n||n.tower||n.dead||n.growing||!n.acc)return!1;let t=n.f||1,i=(n.h-n.base)/t,s=Math.min(t*e,Math.max(t,300/i));return s<t*1.05?!1:(n.f=s,n.h=n.base+i*s,n.growing=!0,xa.push({r:n,t:0,f0:t}),!0)}function bE(n){let e=0;for(let t of ya){let i=t.r;Math.hypot((i.x0+i.x1)/2-n.x,(i.z0+i.z1)/2-n.z)<34&&(t.t=Math.random()*.5,t.boost=!0,e++)}Xp($n(n.x,Math.max(.5,n.y-.5),n.z,1.2),1.6)&&e++,Pt(n,5,7012250,.5),P.sprout+=e,e?(ft(90*e,Xe(SE)),yn()):qe("\u751F\u3084\u3059\u3082\u306E\u304C\u306A\u3044\uFF08\u66F4\u5730\u306F\u66F4\u5730\uFF09")}function Ax(n,e){let t=null,i=0;for(let r=0;r<40;r++){let a=dn[Math.floor(Math.random()*dn.length)];if(a.mode!==0)continue;let o=Math.hypot(a.x-M.pos.x,a.z-M.pos.z);o>i&&(i=o,t=a)}if(!t){qe("\u8ECA\u304C\u54C1\u5207\u308C\u3067\u3059\uFF08\u5168\u90E8\u98DB\u3093\u3067\u308B\uFF09");return}let s=t;s.mode=2,s.shell=!0,s.burnt=!1,s.x=n.x+e.x*3.2,s.y=Math.max(.6,n.y-.6+e.y*3.2),s.z=n.z+e.z*3.2,s.vx=e.x*62,s.vy=e.y*62+5,s.vz=e.z*62,s.yaw=Math.atan2(e.x,e.z),s.rx=s.rz=0,s.wx=9,s.wz=0,s.wy=0,P.carShot++,ft(20),De=Math.max(De,.25)}{let n=[{n:"\u8ECA\u5C04\u51FA\u7832",rate:.5,auto:!0,speed:1,spread:0,pel:1,snd:[70,.5,.9],c:16760896,dmg:0,parts:[[.26,.26,.8,0,.12,.25,3],[.34,.34,.1,0,.12,.66,16760896],[.3,.08,.3,0,.28,0,2],[.05,.14,.06,0,-.05,0,1]],muz:.75,shoot(e,t){Ax(e,t)}},{n:"\u30D3\u30EB\u751F\u3084\u3057\u9283",rate:.45,auto:!1,speed:80,spread:0,pel:1,plasma:!0,snd:[520,.3,0],c:7012250,dmg:0,parts:[[.1,.1,.5,0,.06,.12,0],[.06,.22,.06,0,.2,.3,7012250],[.14,.14,.14,0,.34,.3,7012250],[.05,.12,.06,0,-.05,0,1]],muz:.5,onHit(e){bE(e)}}];for(let e of n)Do(e),Tn.push(e)}Kn.push({n:"\u5EFA\u7BC9\u30E9\u30C3\u30B7\u30E5\uFF08\u7121\u8A31\u53EF\uFF09",s:"\u30D3\u30EB\u3082\u304C\u308C\u304D\u3082\u3001\u4F38\u3073\u307E\u3059\u3002\u7406\u7531\u306F\u306A\u3044",d:10,on(){for(let n of ya)n.t=Math.random()*4,n.boost=!0;Us(M.pos.x,M.pos.z,n=>{Math.random()<.3&&Xp(n,1.3+Math.random()*.9)}),nn(.5)},off(){}});Object.assign(P,{sgHit:0,chairHit:0,arrests:0,moonRep:0,sprout:0,carShot:0,towerDown:!1});var Cp=0,kg=()=>ae.gen-(ae.on?1:0),Ct=[["d1","\u306F\u3058\u3081\u3066\u306E\u9000\u8077\u5C4A","\u30D3\u30EB\u30921\u68DF\u3001\u9000\u8077\u3055\u305B\u308B",()=>P.destroyed>=1],["d50","\u89E3\u4F53\u696D\uFF08\u7121\u514D\u8A31\uFF09","\u30D3\u30EB\u309250\u68DF\u3053\u308F\u3059",()=>P.destroyed>=50],["d300","\u66F4\u5730\u306E\u738B","\u30D3\u30EB\u3092300\u68DF\u3053\u308F\u3059",()=>P.destroyed>=300],["f10","\u96E2\u9678\u8A31\u53EF","\u4F4F\u4EBA\u309210\u4EBA\u3075\u3063\u3068\u3070\u3059",()=>Pr>=10],["f300","\u4EBA\u9593\u7BA1\u5236\u5854","\u4F4F\u4EBA\u3092300\u4EBA\u3075\u3063\u3068\u3070\u3059",()=>Pr>=300],["c30","\u4EA4\u901A\u5B89\u5168\uFF08\u9006\uFF09","\u8ECA\u309230\u53F0\u3075\u3063\u3068\u3070\u3059",()=>P.carBoom>=30],["tw","\u30BF\u30EF\u30FC\u306E\u8B1D\u7F6A\u4F1A\u898B","\u4E2D\u592E\u306E\u30BF\u30EF\u30FC\u3092\u5012\u3059",()=>P.towerDown],["b1","\u5E02\u9577\u3001\u8F9E\u4EFB","\u5E02\u9577\uFF08\u6B69\u304F\u30D3\u30EB\uFF09\u3092\u5012\u3059",()=>kg()>=1],["b3","\u653F\u6A29\u4EA4\u4EE3\u30DE\u30CB\u30A2","\u5E02\u9577\u30923\u4EE3\u305F\u304A\u3059",()=>kg()>=3],["u1","\u672A\u78BA\u8A8D\u98DB\u884C\uFF08\u78BA\u8A8D\u6E08\uFF09","UFO\u306B\u4E57\u308B",()=>q.ride],["u2","\u6210\u5C64\u570F\u3067\u6DF1\u547C\u5438","UFO\u3067\u9AD8\u5EA6300m\u3092\u3053\u3048\u308B",()=>q.ride&&q.y>300],["m1","\u6708\u306B\u8E0F\u307E\u308C\u305F\u8857","\u6708\u306E\u7740\u5730\u3092\u898B\u5C4A\u3051\u308B",()=>he.ph===2],["m2","\u6708\u3001\u5E30\u5B85","\u6708\u3092\u6483\u3063\u3066\u8FFD\u3044\u8FD4\u3059",()=>P.moonRep>=1],["h5","\u6307\u540D\u624B\u914D\u2605\u2605\u2605\u2605\u2605","\u6307\u540D\u624B\u914D\u3092\u26055\u306B\u3059\u308B",()=>P.heat>=5],["ar","\u524D\u79D1\uFF080.2\u79D2\uFF09","\u8B66\u5BDF\uFF08\u6982\u5FF5\uFF09\u306B\u902E\u6355\u3055\u308C\u308B",()=>P.arrests>=1],["sg","\u30D1\u30EA\u30C3","\u30BD\u30FC\u30BB\u30FC\u30B8\u65CF\u309210\u672C\u3075\u3063\u3068\u3070\u3059",()=>P.sgHit>=10],["ch","\u7740\u5E2D\u59A8\u5BB3","\u30A4\u30B9\u306E\u3072\u3068\u309210\u56DE\u3075\u3063\u3068\u3070\u3059",()=>P.chairHit>=10],["sp","\u6642\u901F200km\u306E\u4EBA","\u6642\u901F200km\u3092\u51FA\u3059\uFF08\u624B\u6BB5\u306F\u554F\u308F\u306A\u3044\uFF09",()=>Mx()>=200],["st","\u661F\u306E\u4FDD\u8B77\u8005","\u2605\u309210\u500B\u3042\u3064\u3081\u308B",()=>Yl>=10],["bh","\u30D6\u30E9\u30C3\u30AF\u30DB\u30FC\u30EB\u958B\u5E97","\u30D6\u30E9\u30C3\u30AF\u30DB\u30FC\u30EB\u3092\u958B\u304F",()=>Lr.some(n=>n.t>0)],["gr","\u65E5\u7167\u6A29\u306E\u6575","\u30D3\u30EB\u751F\u3084\u3057\u9283\u306720\u56DE\u751F\u3084\u3059",()=>P.sprout>=20],["cs","\u8ECA\u306F\u5F3E\u4E38","\u8ECA\u5C04\u51FA\u7832\u306730\u53F0\u6483\u3064",()=>P.carShot>=30],["co","\u304A\u984C\u306E\u5974\u96B7","\u304A\u984C\u30923\u9023\u7D9A\u3067\u9054\u6210\u3059\u308B",()=>zt.combo>=3],["k1","\u3084\u3084\u96FB\u6CE2","\u30AB\u30AA\u30B9\u5EA6 1,000",()=>P.chaos>=1e3],["k2","\u6B69\u304F\u81EA\u7136\u707D\u5BB3","\u30AB\u30AA\u30B9\u5EA6 10,000",()=>P.chaos>=1e4],["k3","\u30D0\u30B0\u305D\u306E\u3082\u306E","\u30AB\u30AA\u30B9\u5EA6 80,000",()=>P.chaos>=8e4],["k4","\u5B87\u5B99\u306E\u4ED5\u69D8\u5909\u66F4","\u30AB\u30AA\u30B9\u5EA6 600,000",()=>P.chaos>=6e5],["t10","\u5B9A\u6642\u3067\u5E30\u3089\u306A\u3044","10\u5206\u3042\u305D\u3073\u7D9A\u3051\u308B",()=>Cp>=600],["t30","\u3053\u306E\u8857\u306B\u4F4F\u3093\u3067\u3044\u308B","30\u5206\u3042\u305D\u3073\u7D9A\u3051\u308B",()=>Cp>=1800]];Ct.push(["np1","\u9F13\u819C\uFF08\u6982\u5FF5\uFF09","\u300C\u58F0\u304C\u3067\u304B\u3044\u4EBA\u300D\u306E\u53EB\u3073\u3067\u5439\u304D\u98DB\u3070\u3055\u308C\u308B",()=>P.shouted>=1]);var Nr=new Set;try{for(let n of JSON.parse(localStorage.getItem("gc_ach")||"[]"))Nr.add(n)}catch{}var tp=[],np=1;function Rx(){ce("btnAch").textContent=`\u5B9F\u7E3E ${Nr.size} / ${Ct.length} (B)`}function Cx(){let n=ce("achList");n.textContent="";for(let[e,t,i]of Ct){let s=Nr.has(e),r=document.createElement("div");r.className="ach"+(s?" got":"");let a=document.createElement("b");a.textContent=(s?"\u25C6 ":"\u25C7 ")+(s?t:"\uFF1F\uFF1F\uFF1F");let o=document.createElement("span");o.textContent=i,r.append(a,o),n.appendChild(r)}ce("achHead").textContent=`\u5B9F\u7E3E ${Nr.size} / ${Ct.length}\uFF08\u3053\u306E\u30D6\u30E9\u30A6\u30B6\u306B\u4FDD\u5B58\u3055\u308C\u307E\u3059\uFF09`,ce("lifeStat").textContent=KE()}function Ru(n){let e=ce("achPanel"),t=n!==void 0?n:e.classList.contains("hide");e.classList.toggle("hide",!t),t&&Cx()}function EE(n){if(Cp+=n,np-=n,np<=0){np=.5;for(let e of Ct)if(!(Nr.has(e[0])||!e[3]())){Nr.add(e[0]),tp.push(e);try{localStorage.setItem("gc_ach",JSON.stringify([...Nr]))}catch{}Rx(),ce("achPanel").classList.contains("hide")||Cx()}}if(tp.length&&Vl<=.3){let e=tp.shift();kt(`\u5B9F\u7E3E\uFF1A${e[1]}`,`${e[2]}\u3000+500`),ft(500),Zn()}}ce("btnAch").addEventListener("click",()=>Ru());ce("achClose").addEventListener("click",()=>Ru(!1));addEventListener("keydown",n=>{n.code==="KeyB"&&at==="play"&&!n.repeat&&Ru()});var TE=["\u624B\u300C\u3053\u3053\u3001\u30D0\u30B0\u3063\u3066\u307E\u3059\u306D\u300D","\u624B\u300C\u76F4\u3057\u307E\u3059\uFF08\u3053\u308F\u3057\u307E\u3059\uFF09\u300D","\u624B\u300C\u4ED5\u69D8\u3067\u3059\u300D","\u624B\u300C\u30C7\u30D0\u30C3\u30B0\u4E2D\u3067\u3059\u3002\u52D5\u304B\u306A\u3044\u3067\u300D","\u624B\u300C\u3053\u306E\u30D3\u30EB\u3001\u6D88\u3057\u5FD8\u308C\u300D","\u624B\u300C\u4E0A\u306E\u8005\u3067\u3059\u300D","\u624B\u300C\u518D\u73FE\u6027\u304C\u306A\u3044\u306E\u3067\u62BC\u3057\u307E\u3059\u300D","\u624B\u300C\u4FDD\u5B58\u305B\u305A\u306B\u7D42\u4E86\u3057\u307E\u3059\u304B\uFF1F\u300D"];Object.assign(P,{poked:0,handRep:0});var Q={ph:0,t:0,x:0,y:0,z:0,tx:0,tz:0,hp:0,max:0,n:0,pokes:0,k:0,flash:0,sc:0,ty:0,st:0,grp:new Yt,mat:null,ring:null,own:null,hov:24,cp:null,assist:!0};{Q.mat=new xt({color:15845797,roughness:.65});let n=(t,i,s,r,a,o,l)=>{let c=new Le(new vt(t,i,s),Q.mat);return c.position.set(r,a,o),l&&(c.rotation.z=l),c.castShadow=!0,Q.grp.add(c),c};n(3,14,3,0,7,0),n(12.5,11,4.2,4.6,19.5,0);for(let t=0;t<3;t++)n(2.9,5.2,4.6,3.3+t*3.2,12.2,1.2);n(3,7.5,3.2,-3.4,17.5,.6,.55),n(9,150,3.8,4.6,100,0);let e=new Le(new vt(2.4,3,.3),new xt({color:16771552,roughness:.3}));e.position.set(0,2.2,-1.55),Q.grp.add(e),Q.grp.visible=!1,Q.grp.position.y=400,Je.add(Q.grp),Q.ring=new Le(new oi(1,1,1,20,1,!0).translate(0,.5,0),new ht({color:16724048,transparent:!0,opacity:.4,blending:as,depthWrite:!1,fog:!1,side:Ln})),Q.ring.visible=!1,Je.add(Q.ring)}var Ip=24;function Ix(){if(Q.k++,Q.own=null,Q.hov=Ip,Q.k%3!==0){let n=lt+Math.PI+oe(-.55,.55),e=oe(24,62);Q.tx=Math.max(-ue+6,Math.min(ue-6,M.pos.x+Math.sin(n)*e)),Q.tz=Math.max(-ue+6,Math.min(ue-6,M.pos.z+Math.cos(n)*e));let t=$n(Q.tx,4,Q.tz,0);Q.own=!0,t&&(Q.hov=Math.max(Ip,t.h+6))}else Q.tx=M.pos.x,Q.tz=M.pos.z;Q.ph=1,Q.t=0}function Px(n){if(Q.ph!==0){Q.pokes+=n;return}Q.n++,Q.max=Q.hp=170*Math.pow(1.3,Q.n-1),Q.pokes=n,Q.k=0,Q.grp.visible=!0,Q.grp.position.set(M.pos.x,300,M.pos.z),Q.assist=!0,Ix()}function wE(n,e){if(Q.ph===0||Q.ph===5)return!1;let t=Q.grp.position;if(n.y<t.y||n.y>t.y+170||Math.hypot(n.x-t.x,n.z-t.z)>(n.y<t.y+14?3:9))return!1;if(Q.hp-=Math.max(1,e),Q.flash=.1,Q.hp<=0){Q.ph=5,Q.t=0,Q.pokes=0,P.handRep++;let i=Math.round(2500*Math.pow(1.25,Q.n-1));ft(i),kt("\u624B\u3092\u8FFD\u3044\u6255\u3063\u305F",`\u624B\u300C\u52B4\u707D\u304A\u308A\u307E\u3059\u300D\u3000+${i.toLocaleString()}`),Zn()}return!0}function AE(n,e){let t=Q.ph>=1&&Q.ph<=4;if(xi.id!==null&&(Q.assist=!1),t&&Q.assist?(Q.cp===null&&(Q.cp=fn),fn+=(-.08-fn)*Math.min(1,n*1.4)):!t&&Q.cp!==null&&(Q.assist&&(fn+=(Q.cp-fn)*Math.min(1,n*1.4)),(!Q.assist||Math.abs(fn-Q.cp)<.01)&&(Q.cp=null)),Q.ph===0)return;let i=Q.grp.position;if(Q.t+=n,Q.flash>0?(Q.flash-=n,Q.mat.emissive.setHex(16719904)):Q.mat.emissive.setHex(0),Q.grp.rotation.y=Math.atan2(sn.position.x-i.x,sn.position.z-i.z)+Math.PI,Q.ph===1){!Q.own&&Q.t<.9&&(Q.tx=M.pos.x,Q.tz=M.pos.z);let s=Math.min(1,n*4);i.x+=(Q.tx-i.x)*s,i.z+=(Q.tz-i.z)*s,i.y+=(Q.hov+Math.sin(e*5)*1.5-i.y)*s;let r=Math.min(1,Q.t/1.5);Q.ring.visible=!0,Q.ring.position.set(Q.tx,0,Q.tz),Q.ring.scale.set(3.4-r*2.2,Math.max(1,i.y),3.4-r*2.2),Q.ring.material.opacity=.3+r*.25+Math.sin(e*25)*.12,Q.t>1.5&&(Q.ph=2,Q.t=0,i.x=Q.tx,i.z=Q.tz)}else if(Q.ph===2){if(i.y=Math.max(0,Q.hov*(1-Q.t/.16)),Q.t>=.16){Q.ph=3,Q.t=0,Q.ring.visible=!1;let s=$n(Q.tx,4,Q.tz,2.5);s&&!s.tower&&wn(s,99999),_n(Q.tx,1,Q.tz,14,220),ar(Q.tx,1,Q.tz,18,8,12),ci.set(Q.tx,1.5,Q.tz),Pt(ci,12,16773312,.4),De=Math.max(De,1.1),nn(.8),ft(120),!de.car&&!q.ride&&Math.hypot(M.pos.x-Q.tx,M.pos.z-Q.tz)<6&&(M.vy=27,M.onGround=!1,P.poked++,qe("\u3064\u3064\u304B\u308C\u305F\uFF08\u4FEE\u6B63\u3055\u308C\u305F\uFF09")),bt(Q,Xe(TE),2.6)}}else Q.ph===3?(i.y=Math.abs(Math.sin(Q.t*14))*.6*Math.max(0,1-Q.t*2),Q.t>.7&&(Q.ph=4,Q.t=0)):Q.ph===4?(i.y+=(Ip-i.y)*Math.min(1,n*5),Q.t>.7&&(--Q.pokes>0?Ix():(Q.ph=5,Q.t=0,qe("\u624B\u300C\u4FEE\u6B63\u5B8C\u4E86\u3002\u3042\u3068\u306F\u4ED5\u69D8\u3067\u3059\u300D")))):(Q.ring.visible=!1,i.y+=n*(40+Q.t*160),i.y>420&&(Q.ph=0,Q.grp.visible=!1));Q.x=i.x,Q.y=i.y+9,Q.z=i.z}Kn.push({n:"\u904B\u55B6\u306E\u624B\u304C\u5165\u308A\u307E\u3059",s:"\u76F4\u3057\u307E\u3059\uFF08\u3053\u308F\u3057\u307E\u3059\uFF09\u3002\u6483\u3064\u3068\u5E30\u308A\u307E\u3059",d:17,on(){Px(6)},off(){Q.ph!==0&&Q.ph!==5&&(Q.pokes=Math.min(Q.pokes,1))}});Ct.push(["sr","\u8178\u8A70\u3081\u306E\u9A0E\u58EB","\u30BD\u30FC\u30BB\u30FC\u30B8\u306B\u4E57\u3063\u3066\u30D3\u30EB\u30921\u68DF\u3053\u308F\u3059",()=>P.sgSmash>=1],["hd1","\u4E0A\u306E\u8005\u306B\u4F1A\u3063\u305F","\u300C\u624B\u300D\u306B\u3064\u3064\u304B\u308C\u308B",()=>P.poked>=1],["hd2","\u52B4\u707D\u7533\u8ACB","\u300C\u624B\u300D\u3092\u6483\u3063\u3066\u8FFD\u3044\u6255\u3046",()=>P.handRep>=1]);Object.assign(P,{surfed:0,washed:0});var Cr=55,ip=46,Ze={on:!1,axis:0,dir:1,w:0,end:0,id:0,surf:0,hitP:!1,m:new Yt};{let n=Ji+500,e=new Le(new vt(14,Cr,n),new xt({color:2788607,transparent:!0,opacity:.74,roughness:.15,metalness:.2,emissive:1069232,emissiveIntensity:.9}));e.position.y=Cr/2;let t=new Le(new vt(19,6,n),new ht({color:15398911}));t.position.y=Cr+1;let i=new Le(new vt(8,3,n),new ht({color:16777215}));i.position.set(-9,Cr-3,0),Ze.m.add(e,t,i),Ze.m.visible=!1,Je.add(Ze.m)}function Lx(){if(Ze.on)return;let n=-Math.sin(lt),e=-Math.cos(lt);Ze.axis=Math.abs(n)>Math.abs(e)?0:1;let t=Ze.axis===0?n:e,i=Ze.axis===0?M.pos.x:M.pos.z;Ze.dir=t>0?-1:1,Ze.w=i-Ze.dir*440,Ze.end=i+Ze.dir*340,Ze.on=!0,Ze.id++,Ze.hitP=!1,Ze.surf=0,Ze.m.visible=!0,Ze.m.rotation.y=(Ze.axis===0?0:-Math.PI/2)+(Ze.dir>0?Math.PI:0),nn(.7)}function RE(n,e){if(!Ze.on)return;let t=Ze.axis,i=Ze.w;Ze.w+=Ze.dir*ip*n;let s=Ze.w,r=Math.min(i,s)-6,a=Math.max(i,s)+6,o=t===0?Ze.dir*ip*.7:0,l=t===1?Ze.dir*ip*.7:0;t===0?Ze.m.position.set(s,0,0):Ze.m.position.set(0,0,s),Ze.m.scale.y=1+Math.sin(e*3)*.05;let c=d=>{let m=t===0?d.x:d.z;return m>r&&m<a&&d.y<Cr};for(let d of St)d.st===0&&c(d)&&(d.st=1,d.vx=o*oe(.5,1)+oe(-4,4),d.vy=9+Math.random()*12,d.vz=l*oe(.5,1)+oe(-4,4),d.wx=oe(-14,14),d.b=2,Math.random()<.06&&bt(d,Xe(["\u6CF3\u3052\u307E\u305B\u3093\uFF08\u9678\u3067\u3082\uFF09","\u6CE2\u301C\u301C\u301C","\u5869\u5206\uFF01\uFF01","\u30B5\u30FC\u30D5\u30A3\u30F3\u5354\u4F1A\u306B\u5165\u308A\u307E\u3059"]),2.2));for(let d of dn)(d.mode===0||d.mode===3)&&c(d)&&(d.mode=2,d.vx=o*oe(.5,1),d.vy=7+Math.random()*9,d.vz=l*oe(.5,1),d.wx=oe(-5,5),d.wz=oe(-5,5),d.wy=oe(-3,3));for(let d of xn)d.st!==1&&c(d)&&(d.st=1,d.vx=o*.8,d.vy=10+Math.random()*8,d.vz=l*.8,d.wx=oe(-9,9),d.wz=oe(-9,9));for(let d of Yn)d.st!==1&&d.st!==3&&c(d)&&(d.st=1,d.vx=o*.8,d.vy=10+Math.random()*9,d.vz=l*.8,d.wx=oe(-13,13));let h=Math.floor((s+ue-On)/qn),u=t===0?M.pos.z:M.pos.x;if(h>=0&&h<Bt)for(let d=0;d<Bt;d++)for(let m of(t===0?Ri[h][d]:Ri[d][h]).rects){let y=t===0?m.x0:m.z0,p=t===0?m.x1:m.z1,g=t===0?(m.z0+m.z1)/2:(m.x0+m.x1)/2;m.tower||m.wv===Ze.id||s<y||s>p||Math.abs(g-u)>280||(m.wv=Ze.id,$t.push(m,30+Math.random()*45))}for(P.quiet=!0;$t.length;){let d=$t.pop(),m=$t.pop();wn(m,d)}P.quiet=!1;let f=t===0?M.pos.x:M.pos.z;!Ze.hitP&&f>r&&f<a&&(Ze.hitP=!0,yn(),nn(.8),De=Math.max(De,.9),P.quiet=!0,ft(1500),P.quiet=!1,q.ride?qe(q.y>Cr?"UFO\u304B\u3089\u6D25\u6CE2\u3092\u898B\u4E0B\u308D\u3057\u305F\uFF08\u512A\u8D8A\u611F\uFF09":"UFO\u3054\u3068\u6D17\u308F\u308C\u305F"):de.car?(de.vy=15,qe("\u8ECA\u3054\u3068\u6D41\u3055\u308C\u305F\uFF08\u6D17\u8ECA\u7121\u6599\uFF09"),P.washed++):!M.onGround&&M.pos.y<Cr+8?(Ze.surf=3.6,P.surfed++,ft(2e3),kt("\u6CE2\u306B\u4E57\u3063\u305F","\u30B5\u30FC\u30D5\u30A3\u30F3\u5354\u4F1A\u304C\u56F0\u60D1\u3057\u3066\u3044\u307E\u3059\u3000+2,000"),Zn()):(M.vy=18,M.onGround=!1,M.vel.x+=o*1.3,M.vel.z+=l*1.3,P.washed++,qe("\u6D41\u3055\u308C\u305F\uFF08\u6982\u5FF5\u7684\u306B\uFF09"))),Ze.surf>0&&(Ze.surf-=n,q.ride||de.car?Ze.surf=0:(t===0?M.pos.x=s:M.pos.z=s,M.pos.y+=(Cr+4.2-M.pos.y)*Math.min(1,n*6),M.vy=0,M.onGround=!1,M.vel.x=o/.7*(t===0?1:0)+M.vel.x*(t===0?0:1),M.vel.z=l/.7*(t===1?1:0)+M.vel.z*(t===1?0:1),M.facing=t===0?Ze.dir>0?Math.PI/2:-Math.PI/2:Ze.dir>0?0:Math.PI,Ze.surf<=0&&(M.vy=9,qe("\u6CE2\u304B\u3089\u964D\u308A\u305F\uFF08\u6295\u3052\u51FA\u3055\u308C\u305F\uFF09")))),(Ze.w-Ze.end)*Ze.dir>0&&(Ze.on=!1,Ze.m.visible=!1,Ze.surf=0)}Kn.push({n:"\u6D25\u6CE2\uFF08\u6982\u5FF5\uFF09\u304C\u6765\u307E\u3059",s:"\u30B8\u30E3\u30F3\u30D7\u3067\u4E57\u308C\u307E\u3059\u3002\u4E57\u308C\u306A\u3051\u308C\u3070\u6D41\u308C\u307E\u3059",d:18,on(){Lx()},off(){}});Ct.push(["wv1","\u6CE2\u4E57\u308A\uFF08\u6982\u5FF5\uFF09","\u6D25\u6CE2\u306B\u30B8\u30E3\u30F3\u30D7\u3067\u4E57\u308B",()=>P.surfed>=1],["wv2","\u6D17\u308F\u308C\u305F\u5E02\u6C11","\u6D25\u6CE2\u306B3\u56DE\u6D41\u3055\u308C\u308B",()=>P.washed>=3]);P.nights=0;var _o=[{n:"\u5915\u65B9",top:1778e3,mid:8018586,bot:15769726,hemi:1.7,sun:2.6,sc:16759178,exp:1.25,emi:1.15,sd:[-.7,.12,-.7],say:["\u3010\u6642\u5831\u3011\u5915\u65B9\u3067\u3059\u3002\u5E30\u308C\u307E\u305B\u3093","\u7A7A\u304C\u7167\u308C\u3066\u3044\u307E\u3059\uFF08\u5915\u713C\u3051\uFF09","\u5915\u713C\u3051\u306F\u6628\u65E5\u306E\u4F7F\u3044\u56DE\u3057\u3067\u3059"]},{n:"\u591C",top:66058,mid:725040,bot:2370656,hemi:.85,sun:.55,sc:9414911,exp:1.2,emi:1.7,sd:[0,-1,0],say:["\u3010\u6642\u5831\u3011\u591C\u306B\u306A\u308A\u307E\u3057\u305F\uFF08\u4E88\u544A\u306A\u3057\uFF09\u3002\u6DF1\u591C\u624B\u5F53\u3067\u30AB\u30AA\u30B9\u5EA61.5\u500D","\u592A\u967D\u304C\u65E9\u9000\u3057\u307E\u3057\u305F\u3002\u591C\u9593\u306F\u30AB\u30AA\u30B9\u5EA61.5\u500D","\u7A7A\u306E\u96FB\u6C17\u3092\u6D88\u3057\u307E\u3057\u305F\uFF08\u7BC0\u96FB\uFF09\u3002\u6DF1\u591C\u624B\u5F53\u3064\u304D\u307E\u3059"]},{n:"\u671D",top:4159704,mid:16759208,bot:16770736,hemi:1.9,sun:2.4,sc:16767408,exp:1.2,emi:.7,sd:[.7,.12,.7],say:["\u3010\u6642\u5831\u3011\u671D\u3067\u3059\u3002\u6628\u65E5\u306E\u7D9A\u304D\u3067\u3059","\u592A\u967D\u304C\u51FA\u52E4\u3057\u307E\u3057\u305F\uFF08\u9045\u523B\uFF09","\u671D\u304C\u6765\u307E\u3057\u305F\u3002\u983C\u3093\u3067\u306A\u3044\u306E\u306B"]},{n:"\u663C",top:2061567,mid:8372479,bot:14085375,hemi:2.3,sun:3.2,sc:16777215,exp:1.1,emi:.35,sd:[-.4,.85,-.3],say:["\u3010\u6642\u5831\u3011\u663C\u3067\u3059\u3002\u5F71\u304C\u77ED\u3044\u3002\u547D\u3082\u77ED\u3044","\u592A\u967D\u304C\u672C\u6C17\u3092\u51FA\u3057\u3066\u3044\u307E\u3059","\u663C\u306B\u306A\u308A\u307E\u3057\u305F\u3002\u591C\u3060\u3063\u305F\u4EBA\u306F\u8D77\u304D\u3066\u304F\u3060\u3055\u3044"]}],wi={cur:0,t:75,emi:1.15,hemi:Je.children.find(n=>n.isHemisphereLight)},su=new Oe,CE=new _t;function Nx(n){let e=_o[wi.cur],t=Je.userData.sky.material.uniforms;P.skyHold||(t.top.value.lerp(su.setHex(e.top),n),t.mid.value.lerp(su.setHex(e.mid),n),t.bot.value.lerp(su.setHex(e.bot),n),Je.fog.color.copy(t.bot.value)),t.sun.value.lerp(CE.set(e.sd[0],e.sd[1],e.sd[2]).normalize(),n),t.sun.value.lengthSq()>1e-6&&t.sun.value.normalize(),wi.hemi.intensity+=(e.hemi-wi.hemi.intensity)*n,Zi.intensity+=(e.sun-Zi.intensity)*n,Zi.color.lerp(su.setHex(e.sc),n),ji.toneMappingExposure+=(e.exp-ji.toneMappingExposure)*n,wi.emi+=(e.emi-wi.emi)*n;for(let i in ql)ql[i].emissiveIntensity=wi.emi}function qp(n,e){wi.cur=n,wi.t=70+Math.random()*45,n===1&&P.nights++,ce("hudTod").textContent=_o[n].n+(n===1?"\uFF08\xD71.5\uFF09":""),e&&Nx(1)}function IE(n){if(at==="play"&&(wi.t-=n,wi.t<=0)){let e=(wi.cur+1)%_o.length,t=null;Math.random()<.14&&(e=(wi.cur+2+Math.floor(Math.random()*2))%_o.length,t=`\u6642\u9593\u306E\u9806\u756A\u3092\u9593\u9055\u3048\u307E\u3057\u305F \u2192 ${_o[e].n}${e===1?"\uFF08\u30AB\u30AA\u30B9\u5EA61.5\u500D\uFF09":""}`),qp(e),qe(t||Xe(_o[e].say))}Nx(1-Math.exp(-n*.6))}Ct.push(["dn","\u5FB9\u591C\uFF083\u56DE\uFF09","\u591C\u30923\u56DE\u3080\u304B\u3048\u308B",()=>P.nights>=3]);Object.assign(P,{dayKills:0,weeks:0,slow:1,fri:!1});var Zl=[{k:"\u6708",col:"#27408b",ink:"#cfd8ff",sp:6,hp:1.2,say:["\u6708\u66DC\u65E5\u3067\u3059\u3002\u9003\u3052\u3066\u3082\u6765\u307E\u3059","\u304A\u306F\u3088\u3046\u3054\u3056\u3044\u307E\u3059\uFF08\u7D76\u671B\uFF09","\u9031\u306E\u59CB\u307E\u308A\u3067\u3059\u3002\u7D42\u308F\u308A\u306E\u59CB\u307E\u308A\u3067\u3059","\u51FA\u793E\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u6982\u5FF5\u3067\u3082\u3044\u3044\u306E\u3067"],aura:"\u6708\u66DC\u65E5\u304C\u8FD1\u3044\uFF1A\u3084\u308B\u6C17\uFF08\u901F\u5EA6\uFF09\u304C\u51FA\u307E\u305B\u3093"},{k:"\u706B",col:"#b3261e",ink:"#ffe0b0",sp:9,hp:.8,say:["\u706B\u66DC\u65E5\u306F\u71C3\u3048\u308B\u30B4\u30DF\u306E\u65E5\u3067\u3059\uFF08\u8857\u3054\u3068\uFF09","\u307E\u3060\u706B\u66DC\u65E5\u3067\u3059","\u71C3\u3084\u3057\u307E\u3059\u3002\u4E88\u5B9A\u3092"],aura:"\u706B\u66DC\u65E5\u304C\u8FD1\u3044\uFF1A\u71C3\u3048\u308B\u30B4\u30DF\uFF08\u8857\uFF09\u306E\u65E5\u3067\u3059"},{k:"\u6C34",col:"#0e7fae",ink:"#d6f6ff",sp:8,hp:.8,say:["\u6C34\u66DC\u65E5\u3002\u9031\u306E\u771F\u3093\u4E2D\u3067\u6D6E\u3044\u3066\u304F\u3060\u3055\u3044","\u3042\u306A\u305F\u306E\u4E88\u5B9A\u3001\u6D6E\u3044\u3066\u307E\u3059\u3088","\u30CE\u30FC\u6B8B\u696D\u30C7\u30FC\u3067\u3059\uFF08\u6B8B\u696D\uFF09"],aura:"\u6C34\u66DC\u65E5\u304C\u8FD1\u3044\uFF1A\u307F\u3093\u306A\u6D6E\u304D\u307E\u3059"},{k:"\u6728",col:"#2c7a3a",ink:"#e2ffd8",sp:8,hp:.9,say:["\u6728\u66DC\u65E5\u306F\u4F38\u3073\u307E\u3059\u3002\u4F1A\u8B70\u3068\u30D3\u30EB\u304C","\u6728\u3067\u3059\uFF08\u6728\u3067\u306F\u306A\u3044\uFF09","\u3042\u3068\u4E00\u65E5\u3060\u3068\u601D\u3063\u305F\u3067\u3057\u3087\u3046"],aura:"\u6728\u66DC\u65E5\u304C\u8FD1\u3044\uFF1A\u30D3\u30EB\u304C\u4F38\u3073\u307E\u3059"},{k:"\u91D1",col:"#c9a227",ink:"#fff8d0",sp:12,hp:1,say:["\u83EF\u91D1\u3067\u3059\uFF01\uFF01\uFF01\u30AB\u30AA\u30B9\u5EA62\u500D\uFF01\uFF01\uFF01","\u91D1\u66DC\u65E5\u306F\u5B9F\u8CEA\u4F11\u65E5\uFF08\u51FA\u52E4\uFF09","\u4ECA\u591C\u306F\u5E30\u3057\u307E\u305B\u3093\uFF08\u6982\u5FF5\uFF09"],aura:"\u83EF\u91D1\uFF1A\u8FD1\u304F\u306B\u3044\u308B\u9593\u30AB\u30AA\u30B9\u5EA62\u500D"},{k:"\u571F",col:"#7a5a3a",ink:"#ffe9c8",sp:0,hp:1.6,say:["Zzz\u2026\u2026","\u8D77\u3053\u3055\u306A\u3044\u3067\u304F\u3060\u3055\u3044\u3002\u571F\u66DC\u306A\u306E\u3067","\u2026\u2026\u663C\u307E\u3067\u5BDD\u308B\u2026\u2026"],aura:"\u571F\u66DC\u65E5\u306F\u5BDD\u3066\u3044\u307E\u3059\uFF08\u4ECA\u306E\u3046\u3061\uFF09"},{k:"\u65E5",col:"#e06a1b",ink:"#fff4d8",sp:7,hp:1.3,say:["\u65E5\u66DC\u65E5\u3067\u3059\u3002\u660E\u65E5\u304C\u6765\u307E\u3059","\u3082\u3046\u5915\u65B9\u3067\u3059\u3088","\u6708\u66DC\u65E5\u304C\u3001\u3059\u3050\u305D\u3053\u306B"],aura:"\u65E5\u66DC\u65E5\u304C\u8FD1\u3044\uFF1A\u7D42\u308F\u308A\uFF08\u9695\u77F3\uFF09\u304C\u964D\u308A\u307E\u3059"}],te={on:!1,k:0,x:0,y:0,z:0,hp:0,max:0,t:100,flash:0,dying:0,fx:0,talkT:3,auraT:0,sc:0,ty:0,st:0,m:null,cv:null,tex:null,bar:null};te.cv=document.createElement("canvas"),te.cv.width=te.cv.height=256,te.tex=new Ni(te.cv),te.tex.colorSpace=qt,te.m=new Le(new vt(16,16,16),new xt({map:te.tex,emissiveMap:te.tex,emissive:16777215,emissiveIntensity:.75,roughness:.6})),te.m.castShadow=!0,te.m.visible=!1,Je.add(te.m),te.bar=document.createElement("div"),te.bar.id="dayBar",ce("bossBar").after(te.bar);function PE(){let n=Zl[te.k],e=te.cv.getContext("2d");e.fillStyle=n.col,e.fillRect(0,0,256,256),e.fillStyle="rgba(0,0,0,.25)",e.fillRect(0,0,256,46),e.fillStyle=n.ink,e.font="700 26px sans-serif",e.textAlign="center",e.textBaseline="middle",e.fillText(`\u7B2C${P.weeks+1}\u9031`,128,24),e.font='900 170px "Hiragino Sans","Yu Gothic","Noto Sans JP",sans-serif',e.fillText(n.k,128,152),e.strokeStyle=n.ink,e.lineWidth=8,e.strokeRect(6,6,244,244),te.tex.needsUpdate=!0}function Dx(){let n=Math.random()*6.283,e=Zl[te.k],[t,i]=Or(M.pos.x+Math.cos(n)*130,M.pos.z+Math.sin(n)*130);te.x=t,te.z=i,te.y=11.5,te.on=!0,te.dying=0,te.flash=0,te.max=te.hp=240*Math.pow(1.5,P.weeks)*e.hp,PE(),te.m.visible=!0,te.m.scale.setScalar(1),te.m.position.set(t,11.5,i),kt(`${e.k}\u66DC\u65E5\u304C\u6765\u307E\u3059`,e.say[0]),nn(.6),te.bar.style.display="block"}function Jl(n){if(!te.on||te.dying||(te.hp-=n,te.flash=.1,te.hp>0))return;let e=Zl[te.k],t=te.k===6;te.dying=.001,P.dayKills++;let i=Math.round((t?12e3:2500)*Math.pow(1.3,P.weeks));t&&P.weeks++,ft(i),Zn(),nn(.9),De=Math.max(De,1.2),kt(t?"\u4E00\u9031\u9593\u3092\u5012\u3057\u305F":`${e.k}\u66DC\u65E5\u3092\u5012\u3057\u305F`,t?`\u6765\u9031\u304C\u6765\u307E\u3059\uFF08\u5F37\u304F\u306A\u3063\u3066\uFF09\u3000+${i.toLocaleString()}`:`\u6B21\u306F${Zl[te.k+1].k}\u66DC\u65E5\u3067\u3059\u3000+${i.toLocaleString()}`),ar(te.x,te.y,te.z,30,8,10)}function LE(n,e){return!te.on||te.dying||Math.abs(n.x-te.x)>8.4||Math.abs(n.z-te.z)>8.4||Math.abs(n.y-te.y)>8.4?!1:(Jl(Math.max(1,e)),!0)}var sp=0;function NE(n,e){if(P.slow=1,P.fri=!1,at!=="play")return;if(!te.on){te.t-=n,te.t<=0&&Dx();return}let t=te.m,i=Zl[te.k];if(te.dying){te.dying+=n/1.6,t.scale.setScalar(Math.max(.01,1-te.dying)),t.rotation.y+=n*14,t.position.y+=n*12,Math.random()<n*14&&(ci.set(te.x+oe(-8,8),te.y+oe(-8,8),te.z+oe(-8,8)),Pt(ci,5,16771488,.4)),te.dying>=1&&(te.on=!1,t.visible=!1,te.k=(te.k+1)%7,te.t=22+Math.random()*14,te.bar.style.display="none");return}let s=M.pos.x-te.x,r=M.pos.z-te.z,a=Math.hypot(s,r),o=a<48;if(a>14&&i.sp){let l=i.sp*(a>150?3:1);te.x+=s/a*l*n,te.z+=r/a*l*n}if(te.y=11.5+Math.sin(e*1.3)*2,t.position.set(te.x,te.y,te.z),t.rotation.y+=n*(te.k===5?.1:.5),t.rotation.z=te.k===5?.35:Math.sin(e*.9)*.08,t.material.emissiveIntensity=te.flash>0?3:.75,te.flash>0&&(te.flash-=n),te.fx-=n,o){if(te.k===0){if(P.slow=.45,te.fx<=0){te.fx=1.5;for(let l of St)l.st===0&&l.ty!==12&&Math.hypot(l.x-te.x,l.z-te.z)<40&&Math.random()<.3&&(l.st=2,l.t=3+Math.random()*3)}}else if(te.k===1&&te.fx<=0){te.fx=1.1;let l=te.x+oe(-26,26),c=te.z+oe(-26,26);ci.set(l,2,c),Pt(ci,9,16742954,.5),P.quiet=!0,_n(l,1,c,10,55),P.quiet=!1}else if(te.k===2&&te.fx<=0)te.fx=2.6,ci.set(te.x,1,te.z),Sx(ci,30);else if(te.k===3&&te.fx<=0){te.fx=1.4;let l=0;Us(te.x,te.z,c=>{l<2&&Math.random()<.15&&Xp(c,1.5)&&l++})}else te.k===4?P.fri=!0:te.k===6&&te.fx<=0&&(te.fx=2.2,bx());te.auraT-=n,te.auraT<=0&&(te.auraT=9,qe(i.aura))}else te.auraT=Math.min(te.auraT,1);te.talkT-=n,te.talkT<=0&&a<120&&(te.talkT=4.5+Math.random()*3,bt(te,Xe(i.say),3));for(let l of Lr)l.t>0&&Math.hypot(l.p.x-te.x,l.p.z-te.z)<34&&Jl(35*n);if(q.ride&&q.beam&&Math.hypot(q.x-te.x,q.z-te.z)<12&&Jl(50*n),sp-=n,sp<=0){sp=.2;let l=Math.max(0,Math.round(te.hp/te.max*14));te.bar.textContent=`${i.k}\u66DC\u65E5\uFF08\u7B2C${P.weeks+1}\u9031\uFF09 ${"\u2588".repeat(l)}${"\u2591".repeat(14-l)} \u8DDD\u96E2${Math.round(a)}m`}}Ct.push(["wk1","\u6708\u66DC\u65E5\u3092\u5012\u3057\u305F","\u66DC\u65E5\u30DC\u30B9\u30921\u4F53\u305F\u304A\u3059",()=>P.dayKills>=1],["wk7","\u4E00\u9031\u9593\u3092\u5012\u3057\u305F","\u6708\u301C\u65E5\u306E7\u4F53\u3092\u5012\u3057\u304D\u308B",()=>P.weeks>=1]);P.stomp=0;var Xn=1,Ns=0,rp=0,DE=7;function Yp(){Ns<=0&&kt("\u2605\u306E\u529B\u3067\u5DE8\u5927\u5316","\u6B69\u304F\u3060\u3051\u3067\u707D\u5BB3\u3067\u3059\uFF08\u7D049\u79D2\uFF09"),Ns=Math.max(Ns,9),yn()}function UE(n){Ns>0&&(Ns-=n,Ns<=0&&qe("\u5143\u306E\u30B5\u30A4\u30BA\u306B\u623B\u308A\u307E\u3057\u305F\uFF08\u6C17\u6301\u3061\u306F\u5927\u304D\u3044\u307E\u307E\uFF09"));let e=Ns>0?DE:1;if(Xn+=(e-Xn)*Math.min(1,n*(e>Xn?2.2:3.5)),Math.abs(Xn-e)<.01&&(Xn=e),M.group.scale.setScalar(Xn),Xn<2||q.ride||de.car||at!=="play")return;let t=Math.hypot(M.vel.x,M.vel.z),i=M.pos.x,s=M.pos.z,r=.55*Xn;if(M.pos.y>Xn*2)return;let a=Math.sin(M.facing),o=Math.cos(M.facing);for(let l of St)l.st===0&&Math.abs(l.x-i)<r&&Math.abs(l.z-s)<r&&Fn(l,a*(6+t)+oe(-4,4),9+Math.random()*9,o*(6+t)+oe(-4,4));for(let l of dn)(l.mode===0||l.mode===3)&&Math.abs(l.x-i)<r+1.4&&Math.abs(l.z-s)<r+1.4&&or(l,a*12,o*12);for(let l of xn)l.st!==1&&Math.hypot(l.x-i,l.z-s)<r+.5&&ms(l,a*9,11,o*9);for(let l of Yn)l.st!==1&&l.st!==3&&Math.hypot(l.x-i,l.z-s)<r+.6&&Ls(l,a*10,11,o*10);for(Us(i,s,l=>{if(l.tower||l.dead||M.pos.y>l.h)return;let c=Math.max(l.x0,Math.min(i,l.x1)),h=Math.max(l.z0,Math.min(s,l.z1));Math.hypot(i-c,s-h)<r+.8&&$t.push(l,(60+t*10)*n)});$t.length;){let l=$t.pop(),c=$t.pop();c.dead||(wn(c,l),c.dead&&P.stomp++)}t>2&&M.onGround&&(rp-=n*(.6+t*.05),rp<=0&&(rp=.34,De=Math.max(De,.28),nn(.18)))}Kn.push({n:"\u3042\u306A\u305F\u304C\u6210\u9577\u671F\u306B\u5165\u308A\u307E\u3057\u305F",s:"\u6B69\u304F\u3060\u3051\u3067\u707D\u5BB3\u3067\u3059\u3002\u30D3\u30EB\u306F\u8E0F\u3081\u307E\u3059",d:18,on(){Ns=Math.max(Ns,18),yn()},off(){}});Ct.push(["gi","\u6B69\u304F\u707D\u5BB3\uFF08\u7269\u7406\uFF09","\u5DE8\u5927\u5316\u3057\u3066\u30D3\u30EB\u30925\u68DF\u3075\u307F\u3064\u3076\u3059",()=>P.stomp>=5]);P.sgShot=0;var zE=["\u767A\u5C04\u3055\u308C\u307E\u3057\u305F\uFF08\u540C\u610F\u306A\u3057\uFF09","\u3044\u3063\u3066\u304D\u307E\u3059","\u5F3E\u306E\u6C17\u6301\u3061\u3092\u8003\u3048\u305F\u3053\u3068\u306F","\u76F4\u7DDA\u306F\u82E6\u624B\u3067\u3059","\u7740\u5F3E\u3057\u305F\u3089\u8D77\u3053\u3057\u3066","\u52B4\u707D\u304A\u308A\u307E\u3059\u304B","\u9283\u53E3\u3001\u3042\u3063\u305F\u304B\u304B\u3063\u305F"],FE=["\u7740\u5F3E\u3057\u307E\u3057\u305F\uFF08\u672C\u4EBA\u8AC7\uFF09","\u30D3\u30EB\u306F\u56FA\u3044","\u305F\u3060\u3044\u307E","\u713C\u304D\u76EE\u304C\u3064\u304D\u307E\u3057\u305F","\u4ECA\u306E\u306F\u4E8B\u6545\u3067\u3059","\u76AE\u304C\u30D1\u30EA\u30C3\u3068\u3057\u305F"];function OE(n,e){let t=null,i=-1;for(let r of Yn){if(r.st!==0&&r.st!==2)continue;let a=Math.hypot(r.x-M.pos.x,r.z-M.pos.z);a>i&&(i=a,t=r)}if(!t){qe("\u30BD\u30FC\u30BB\u30FC\u30B8\u304C\u54C1\u5207\u308C\u3067\u3059\uFF08\u5168\u90E8\u98DB\u3093\u3067\u308B\uFF09");return}let s=t;s.st=1,s.shot=6,s.g=0,s.x=n.x+e.x*2.6,s.y=Math.max(.4,n.y-1+e.y*2.6),s.z=n.z+e.z*2.6,s.vx=e.x*58,s.vy=e.y*58+4,s.vz=e.z*58,s.yaw=Math.atan2(e.x,e.z),s.wx=17,P.sgShot++,ft(15),Math.random()<.45&&bt(s,Xe(zE),2),cr(),De=Math.max(De,.12)}function BE(n,e){n.shot-=e;let t=n.y>.5?$n(n.x,n.y+.8,n.z,.6):null;if(!t&&!(n.y<=.25&&n.vy<0))return;n.shot=0;let i=Math.max(1,n.y);Ve.set(n.x,i,n.z),Pt(Ve,7,16751226,.45),Pt(Ve,3.5,16773328,.3),_n(n.x,i,n.z,9,70),t&&(n.vx*=-.3,n.vz*=-.3,n.x+=n.vx*e*2,n.z+=n.vz*e*2),n.vy=Math.max(n.vy,7+Math.random()*6),Math.random()<.6&&bt(n,Xe(FE),2.2)}{let n={n:"\u30BD\u30FC\u30BB\u30FC\u30B8\u9283",rate:.26,auto:!0,speed:1,spread:0,pel:1,snd:[150,.22,.35],c:16747114,dmg:0,parts:[[.17,.17,.72,0,.1,.22,14248266],[.21,.21,.07,0,.1,.6,16765104],[.21,.21,.07,0,.1,-.14,16765104],[.05,.14,.06,0,-.05,0,1]],muz:.66,shoot(e,t){OE(e,t)}};Do(n),Tn.push(n)}Ct.push(["sg3","\u8178\u8A70\u3081\u5F3E\u9053\u5B66","\u30BD\u30FC\u30BB\u30FC\u30B8\u9283\u306720\u672C\u3046\u3064",()=>P.sgShot>=20]);var Hg=!1;if(Ai){document.body.classList.add("touch");let n=ce("hud"),e=document.createElement("div");e.id="lcol";let t=n.querySelector(".tl");t.before(e),e.append(t,ce("bossBar")),ce("dayBar")&&e.append(ce("dayBar")),ce("btnMap").textContent="\u30DE\u30C3\u30D7";let i=document.createElement("div");i.id="wsw",i.innerHTML='<button id="wPrev">\u25C0</button><button id="wCur">\u6B66\u5668</button><button id="wNext">\u25B6</button>',n.appendChild(i);let s=(a,o)=>ce(a).addEventListener("pointerdown",l=>{l.stopPropagation(),l.preventDefault(),at==="play"&&o()});s("wPrev",()=>Ir(At.i-1)),s("wNext",()=>Ir(At.i+1)),s("wCur",()=>{ce("weapons").classList.toggle("open")}),document.addEventListener("pointerdown",a=>{(!a.target.closest||!a.target.closest("#weapons,#wsw"))&&ce("weapons").classList.remove("open")},!0);let r=document.createElement("button");r.id="tDown",r.textContent="\u4E0B\u964D",r.className="hide",n.appendChild(r),r.addEventListener("pointerdown",a=>{a.stopPropagation(),Qt.KeyX=!0,r.classList.add("on")});for(let a of["pointerup","pointercancel","pointerleave"])r.addEventListener(a,()=>{Qt.KeyX=!1,r.classList.remove("on")})}function kE(){if(!Ai)return;let n=!!q.ride;n!==Hg&&(Hg=n,ce("tDown").classList.toggle("hide",!n),ce("tJump").textContent=n?"\u4E0A\u6607":"JUMP",n||(Qt.KeyX=!1))}Object.assign(P,{tankKill:0,tankJump:0,tankShot:0});var HE=["\u6226\u8ECA\u300C\u8EFD\u81EA\u52D5\u8ECA\u3067\u3059\u300D","\u6226\u8ECA\u300C\u8ECA\u691C\u306F\u901A\u3063\u3066\u307E\u3059\uFF08\u6C17\u6301\u3061\u306F\uFF09\u300D","\u6226\u8ECA\u300C\u71C3\u8CBB\uFF1F \u30EA\u30C3\u30BF\u30FC300\u30E1\u30FC\u30C8\u30EB\u3067\u3059\u300D","\u6226\u8ECA\u300C\u30A8\u30B3\u30AB\u30FC\u6E1B\u7A0E\u306E\u5BFE\u8C61\u306E\u306F\u305A\u300D","\u6226\u8ECA\u300C\u4E57\u3063\u3066\u3002\u514D\u8A31\u306F\u5FC3\u306B\u3042\u308B\u3067\u3057\u3087\u300D","\u6226\u8ECA\u300C\u8DEF\u99D0\u3058\u3083\u306A\u3044\u3067\u3059\u3002\u5F85\u6A5F\u3067\u3059\u300D","\u6226\u8ECA\u300C\u4E3B\u7832\uFF1F \u3053\u308C\u306F\u30A6\u30A4\u30F3\u30AB\u30FC\u3067\u3059\u300D","\u6226\u8ECA\u300C\u5C0F\u56DE\u308A\u304C\u304D\u304F\u306E\u304C\u81EA\u6162\u3067\u3059\uFF08\u304D\u304B\u306A\u3044\uFF09\u300D"],GE=["\u6226\u8ECA\u300C\u3044\u307E\u306E\u3001\u30A6\u30A4\u30F3\u30AB\u30FC\u3067\u3059\u300D","\u6226\u8ECA\u300C\u8ECA\u7DDA\u5909\u66F4\u3057\u307E\u3057\u305F\uFF08\u30D3\u30EB\u3054\u3068\uFF09\u300D","\u6226\u8ECA\u300C\u30B4\u30FC\u30EB\u30C9\u514D\u8A31\u3067\u3059\u300D","\u6226\u8ECA\u300C\u5F53\u305F\u3063\u3066\u307E\u305B\u3093\u3002\u5411\u3053\u3046\u304C\u6765\u307E\u3057\u305F\u300D","\u6226\u8ECA\u300C\u8EFD\u306A\u306E\u3067\u88AB\u5BB3\u3082\u8EFD\u3044\u306F\u305A\u300D"],VE=["\u7740\u5730\uFF08\u9707\u5EA6\u3042\u308A\uFF09","\u8EFD\u81EA\u52D5\u8ECA\u306F\u3001\u8DF3\u306D\u308B\uFF08\u8DF3\u306D\u306A\u3044\uFF09","\u30B5\u30B9\u30DA\u30F3\u30B7\u30E7\u30F3\u304C\u6CE3\u3044\u3066\u3044\u307E\u3059","\u9053\u8DEF\u300C\u3084\u3081\u3066\u300D"],Nl={n:"\u6226\u8ECA\u7832",rate:.75,speed:95,rocket:!0,splash:15,dmg:260,c:16760928,snd:[55,.6,1]},O={x:-6.5,y:0,z:12,yaw:2.4,v:0,vy:0,cd:0,ride:!1,sc:1.7,talk:5,kick:0,grp:new Yt,tur:new Yt,bar:new Yt,mz:new It,beacon:null};{let n=h=>new xt({color:h,roughness:.8,metalness:.2}),e=(h,u,f,d,m,y,p,g)=>{let _=new Le(new vt(h,u,f),n(p));return _.position.set(d,m,y),_.castShadow=!0,(g||O.grp).add(_),_};e(3.2,1,5.2,0,1.05,0,6123322),e(3,.5,1.3,0,.9,2.85,5596474).rotation.x=-.5,e(.85,.95,5.6,-1.75,.5,0,2303263),e(.85,.95,5.6,1.75,.5,0,2303263),O.tur.position.set(0,1.55,-.2),e(2.2,.8,2.5,0,.4,0,6847041,O.tur),e(.6,.3,.6,.55,.95,-.45,3951141,O.tur),O.bar.position.set(0,.45,1.1);let t=new Le(new oi(.15,.2,3.4,10).rotateX(Math.PI/2).translate(0,0,1.7),n(3951141));t.castShadow=!0,O.bar.add(t),O.mz.position.set(0,0,3.5),O.bar.add(O.mz),O.tur.add(O.bar),O.grp.add(O.tur);let i=document.createElement("canvas");i.width=256,i.height=52;let s=i.getContext("2d");s.fillStyle="#ffe14a",s.fillRect(0,0,256,52),s.fillStyle="#16101f",s.font="900 36px sans-serif",s.textAlign="center",s.textBaseline="middle",s.fillText("\u8EFD\u81EA\u52D5\u8ECA\u3067\u3059",128,28);let r=new Ni(i);r.colorSpace=qt;for(let h of[-1,1]){let u=new Le(new Ms(2.8,.56),new ht({map:r}));u.position.set(h*1.62,1.26,0),u.rotation.y=h*Math.PI/2,O.grp.add(u)}let a=document.createElement("canvas");a.width=a.height=64;let o=a.getContext("2d");for(let[h,u,f]of[["#ffd400",6,32],["#2bb24c",58,32]])o.fillStyle=h,o.beginPath(),o.moveTo(32,14),o.lineTo(u,4),o.lineTo(u,40),o.lineTo(32,60),o.closePath(),o.fill();let l=new Ni(a);l.colorSpace=qt;let c=new Le(new Ms(.8,.8),new ht({map:l,transparent:!0}));c.position.set(.9,1.1,-2.62),c.rotation.y=Math.PI,O.grp.add(c),O.beacon=new Le(new oi(.5,.5,70,8,1,!0),new ht({color:10157914,transparent:!0,opacity:.4,blending:as,depthWrite:!1,side:Ln})),O.beacon.position.y=38,O.grp.add(O.beacon),O.grp.position.set(O.x,O.y,O.z),O.grp.rotation.y=O.yaw,Je.add(O.grp)}function WE(){O.ride=!0,Ta=1.5,M.group.visible=!1,ce("tCar").classList.add("on"),yn(),kt("\u6226\u8ECA\u306B\u642D\u4E57\uFF08\u81EA\u79F0\u30FB\u8EFD\u81EA\u52D5\u8ECA\uFF09","\u6483\u3064\uFF1A\u4E3B\u7832\u3000JUMP\uFF1A\u6226\u8ECA\u30B8\u30E3\u30F3\u30D7\u3000\u4F53\u5F53\u305F\u308A\uFF1A\u30D3\u30EB\u304C\u6298\u308C\u308B")}var XE=lr;lr=function(){if(O.ride){O.ride=!1,Ta=0,M.group.visible=!0,Ve.set(O.x+Math.cos(O.yaw)*3.8,O.y,O.z-Math.sin(O.yaw)*3.8),rr(Ve,.6),M.pos.set(Ve.x,O.y+.3,Ve.z),M.vel.set(0,0,0),M.vy=3,M.onGround=!1,ce("tCar").classList.remove("on"),qe("\u6226\u8ECA\u304B\u3089\u964D\u308A\u305F\uFF08\u8DEF\u99D0\uFF09");return}if(!de.car&&!q.ride&&!us&&Math.hypot(O.x-M.pos.x,O.z-M.pos.z)<6.5&&Math.abs(O.y-M.pos.y)<6){WE();return}return XE()};var ma=new _t,Gg=new _t,Dl=new _t;function qE(){let n=wu.find(e=>e.life<=0);n&&(O.cd=Nl.rate,O.kick=1,O.mz.getWorldPosition(ma),zr(Gg),Dl.copy(Gg).sub(ma).normalize(),n.m.position.copy(ma),n.v.copy(Dl).multiplyScalar(Nl.speed),n.life=2.4,n.g=Nl,n.m.visible=!0,n.m.material.color.setHex(Nl.c),n.m.scale.set(.42,.42,1.5),n.m.lookAt(ma.x+Dl.x,ma.y+Dl.y,ma.z+Dl.z),hs.position.copy(ma),hs.scale.setScalar(3.6),hs.material.color.setHex(16771488),hs.visible=!0,Hl=.07,vp(Nl),De=Math.max(De,.35),O.v-=3,P.tankShot++)}function YE(n,e,t,i){let s=(i?25:15)*P.speedMul,r=-Math.sin(lt),a=-Math.cos(lt),o=Math.cos(lt),l=-Math.sin(lt),c=r*t+o*e,h=a*t+l*e,u=Math.min(1,Math.hypot(c,h));if(u>.1){let _=Math.atan2(c,h),b=Math.atan2(Math.sin(_-O.yaw),Math.cos(_-O.yaw));O.yaw+=Math.max(-2.4*n,Math.min(2.4*n,b)),O.v+=(s*u*Math.max(0,Math.cos(b))-O.v)*Math.min(1,n*1.8)}else O.v-=O.v*Math.min(1,n*2.5);let f=Math.sin(O.yaw),d=Math.cos(O.yaw);O.x+=f*O.v*n,O.z+=d*O.v*n;let m=ni(O.x,O.z);sr&&O.y<=m+.02&&(O.vy=13,P.tankJump++,cr()),sr=!1,O.vy-=P.grav*n,O.y+=O.vy*n,O.y<=m&&(O.vy<-8&&(_n(O.x,1,O.z,11,150),qe(Xe(VE))),O.y=m,O.vy=0),Ve.set(O.x,O.y,O.z);let y=O.x,p=O.z;if(rr(Ve,2.4),Math.abs(Ve.x-y)+Math.abs(Ve.z-p)>.001){let _=Math.sign(O.v||1),b=$n(y+f*3.2*_,O.y+.6,p+d*3.2*_,1.6);b&&!b.tower&&!b.dead&&(wn(b,(130+Math.abs(O.v)*30)*n),De=Math.max(De,.2),nn(.25),b.dead&&(P.tankKill++,bt(O,Xe(GE),2.4))),O.x=Ve.x,O.z=Ve.z,O.v*=1-Math.min(1,n*3)}O.x=Math.max(-ue+3,Math.min(ue-3,O.x)),O.z=Math.max(-ue+3,Math.min(ue-3,O.z));let g=Math.abs(O.v);if(g>2||O.y>m+.5){for(let _ of dn){if(_.mode===1||_.mode===2)continue;let b=_.x-O.x,v=_.z-O.z;Math.abs(b)<4.2&&Math.abs(v)<4.2&&Math.hypot(b,v)<4&&Math.abs(_.y-O.y)<2.5&&(or(_,f*O.v*1.2,d*O.v*1.2,!1),De=Math.max(De,.25))}for(let _ of St){if(_.st!==0)continue;let b=_.x-O.x,v=_.z-O.z;Math.abs(b)<4&&Math.abs(v)<4&&Math.hypot(b,v)<2.7+.5*_.sc&&_.y-O.y<3&&Fn(_,f*O.v*.8+oe(-5,5),7+g*.4,d*O.v*.8+oe(-5,5))}for(let _ of xn)_.st!==1&&Math.hypot(_.x-O.x,_.z-O.z)<3.2&&ms(_,f*O.v+oe(-4,4),9+g*.3,d*O.v+oe(-4,4));for(let _ of Yn)_.st!==0&&_.st!==2||Math.hypot(_.x-O.x,_.z-O.z)<3.4&&Ls(_,f*O.v+oe(-4,4),10+g*.3,d*O.v+oe(-4,4))}M.pos.set(O.x,O.y,O.z),M.vel.set(0,0,0),M.vy=0,M.onGround=!0,M.facing=O.yaw}function $E(n,e){if(O.cd-=n,O.kick=Math.max(0,O.kick-n*5),O.ride){let i=Math.max(-.12,Math.min(.7,-(fn-.3)*1.15)),s=lt+Math.PI-O.yaw-O.tur.rotation.y;O.tur.rotation.y+=Math.atan2(Math.sin(s),Math.cos(s))*Math.min(1,n*7),O.bar.rotation.x+=(-i-O.bar.rotation.x)*Math.min(1,n*8),at==="play"&&At.firing&&O.cd<=0&&qE()}else{O.v=0;let i=ni(O.x,O.z);O.y>i?(O.vy-=P.grav*n,O.y=Math.max(i,O.y+O.vy*n)):(O.y=i,O.vy=0);let s=Math.hypot(O.x-M.pos.x,O.z-M.pos.z);if(at==="play"&&s>170){let r=lt+Math.PI+oe(-.5,.5),a=Or(M.pos.x+Math.sin(r)*46,M.pos.z+Math.cos(r)*46);Ve.set(a[0]+3.5,0,a[1]+3.5),rr(Ve,2.8),O.x=Ve.x,O.z=Ve.z,O.yaw=oe(0,6.28),O.y=ni(O.x,O.z)}O.talk-=n,O.talk<=0&&s<18&&at==="play"&&(O.talk=6+Math.random()*6,bt(O,Xe(HE),3))}O.beacon.visible=!O.ride,O.beacon.material.opacity=.4+Math.sin(e*3)*.15,O.bar.position.z=1.1-O.kick*.5;let t=O.grp;t.position.set(O.x,O.y,O.z),t.rotation.y=O.yaw}Kn.push({n:"\u7D0D\u8ECA\u306E\u304A\u77E5\u3089\u305B\uFF08\u983C\u3093\u3067\u306A\u3044\uFF09",s:"\u6226\u8ECA\u304C\u5C4A\u304D\u307E\u3057\u305F\u3002\u672C\u4EBA\u306F\u8EFD\u81EA\u52D5\u8ECA\u3060\u3068\u8A00\u3063\u3066\u3044\u307E\u3059",d:12,on(){if(O.ride){qe("\u6226\u8ECA\u300C\u3082\u3046\u4E57\u3063\u3066\u308B\u3067\u3057\u3087\u300D");return}let n=lt+Math.PI;Ve.set(M.pos.x+Math.sin(n)*7,0,M.pos.z+Math.cos(n)*7),rr(Ve,2.8),O.x=Ve.x,O.z=Ve.z,O.y=ni(O.x,O.z)+30,O.vy=0,O.yaw=n,O.talk=1.5,yn()},off(){}});ps.push("\u3010\u4EA4\u901A\u3011\u6226\u8ECA\u3001\u8EFD\u81EA\u52D5\u8ECA\u3068\u3057\u3066\u8ECA\u691C\u306B\u6311\u307F\u3001\u691C\u67FB\u5834\u304C\u534A\u58CA","\u3010\u901F\u5831\u3011\u8DEF\u4E0A\u99D0\u8ECA\u306E\u6226\u8ECA\u3001\u300C\u5F85\u6A5F\u3067\u3059\u300D\u3068\u4F9B\u8FF0","\u3010\u7D4C\u6E08\u3011\u8EFD\u81EA\u52D5\u8ECA\u7A0E\u3001\u6226\u8ECA\u306B\u3082\u9069\u7528\u304B\u3002\u672C\u4EBA\u306F\u6B53\u8FCE");Ct.push(["tk1","\u8EFD\u81EA\u52D5\u8ECA\uFF08\u81EA\u79F0\uFF09","\u6226\u8ECA\u306B\u4E57\u308B",()=>O.ride]);Ct.push(["tk2","\u8ECA\u7DDA\u5909\u66F4\uFF08\u5EFA\u7269\u3054\u3068\uFF09","\u6226\u8ECA\u306E\u4F53\u5F53\u305F\u308A\u3067\u30D3\u30EB\u30925\u68DF\u305F\u304A\u3059",()=>P.tankKill>=5]);Ct.push(["tk3","\u7A7A\u98DB\u3076\u8EFD\u81EA\u52D5\u8ECA","\u6226\u8ECA\u306710\u56DE\u30B8\u30E3\u30F3\u30D7\u3059\u308B",()=>P.tankJump>=10]);var ap=["\u570F\u5916","\u30A2\u30F3\u30C6\u30CA1\u672C","\u30A2\u30F3\u30C6\u30CA3\u672C","\u6DF7\u7DDA\u6C17\u5473","\u30E9\u30B8\u30AA\u304C\u52DD\u624B\u306B\u9CF4\u308B","\u6BD2\u96FB\u6CE2","\u602A\u96FB\u6CE2","\u6B69\u304F\u57FA\u5730\u5C40","\u96FB\u6CE2\u5854\uFF08\u672C\u4EBA\uFF09","\u5468\u6CE2\u6570\u305D\u306E\u3082\u306E","\u6982\u5FF5","\u904B\u55B6\u5074"],Rt={chaos:0,destroyed:0,flung:0,sec:0,runs:0,kin:0,lv:0,mul:1};try{let n=JSON.parse(localStorage.getItem("gc_life")||"null");if(n)for(let e of["chaos","destroyed","flung","sec","runs","kin"])Number.isFinite(n[e])&&(Rt[e]=n[e])}catch{}var Ux=n=>Math.floor(Math.sqrt(Math.max(0,n)/1500)),zx=n=>n<ap.length?ap[n]:`\u904B\u55B6\u5074\uFF08${n-ap.length+2}\u5468\u76EE\uFF09`;function Fx(n){Rt.lv=n,Rt.mul=1+Math.min(50,n)*.03}Fx(Ux(Rt.chaos));var op=0,lp=0,cp=0,hp=5,Vg=!1,ru=0,fs=0;function jl(){try{localStorage.setItem("gc_life",JSON.stringify({chaos:Math.floor(Rt.chaos),destroyed:Rt.destroyed,flung:Rt.flung,sec:Math.floor(Rt.sec),runs:Rt.runs,kin:Rt.kin}))}catch{}}addEventListener("pagehide",jl);document.addEventListener("visibilitychange",()=>{document.hidden&&jl()});function KE(){return`\u96FB\u6CE2Lv.${Rt.lv}\u300C${zx(Rt.lv)}\u300D\u30AB\u30AA\u30B9\u500D\u7387 \xD7${Rt.mul.toFixed(2)} \uFF0F \u7D2F\u8A08\uFF1A\u30AB\u30AA\u30B9 ${Math.floor(Rt.chaos).toLocaleString()} \u30FB \u5D29\u58CA ${Rt.destroyed.toLocaleString()} \u68DF \u30FB \u3075\u3063\u3068\u3070\u3057 ${Rt.flung.toLocaleString()} \u4EBA \u30FB \u91D1 ${Rt.kin} \u500B \u30FB ${Math.floor(Rt.sec/60)} \u5206 \u30FB \u6765\u8A2A ${Rt.runs} \u56DE \uFF0F \u672C\u65E5\u306E\u6CD5\u5247\uFF1A${Cs[tn.k][0]}`}var Wg=[16730832,4915136,16769354,8042751,16742970];function ZE(){let n=lt+Math.PI+oe(-.6,.6),e=16+Math.random()*22;Ve.set(M.pos.x+Math.sin(n)*e,M.pos.y+5+Math.random()*12,M.pos.z+Math.cos(n)*e),Pt(Ve,3+Math.random()*3,Wg[Math.floor(Math.random()*Wg.length)],.7),Pt(Ve,1.5,16777215,.35)}function JE(n){Vg||(Vg=!0,Rt.runs++,op=P.chaos,lp=P.destroyed,cp=Pr,Rt.runs>1&&setTimeout(()=>qe(`\u304A\u304B\u3048\u308A\u306A\u3055\u3044\uFF08${Rt.runs}\u56DE\u76EE\uFF09\u96FB\u6CE2Lv.${Rt.lv}`),2600)),Rt.sec+=n,Rt.chaos+=Math.max(0,P.chaos-op),op=P.chaos,Rt.destroyed+=Math.max(0,P.destroyed-lp),lp=P.destroyed,Rt.flung+=Math.max(0,Pr-cp),cp=Pr;let e=Ux(Rt.chaos);e>Rt.lv&&(Fx(e),kt(`\u96FB\u6CE2\u30EC\u30D9\u30EB ${e}\uFF1A${zx(e)}`,`\u30AB\u30AA\u30B9\u500D\u7387 \xD7${Rt.mul.toFixed(2)}\uFF08\u30EA\u30ED\u30FC\u30C9\u3057\u3066\u3082\u6B8B\u308A\u307E\u3059\uFF09`),Zn(),fs=9,ru=0,jl()),fs>0&&(ru-=n,ru<=0&&(ru=.22,fs--,ZE())),hp-=n,hp<=0&&(hp=6,jl())}Ct.push(["lv3","\u53D7\u4FE1\u611F\u5EA6\u826F\u597D","\u96FB\u6CE2\u30EC\u30D9\u30EB3\u306B\u306A\u308B\uFF08\u7D2F\u8A08\u30AB\u30AA\u30B9\u3067\u4E0A\u304C\u308B\uFF09",()=>Rt.lv>=3]);Ct.push(["lv8","\u96FB\u6CE2\u5854\uFF08\u672C\u4EBA\uFF09","\u96FB\u6CE2\u30EC\u30D9\u30EB8\u306B\u306A\u308B",()=>Rt.lv>=8]);P.kin=0;var Pp=["\u96E8","\u7121","\u96FB","\u6CE2","\u865A","\u7A0E"],Tu=Ai?26:56,Xg=10,jE=["\u300C\u7A0E\u300D\u304C\u964D\u3063\u3066\u304D\u305F\u3002\u3088\u3051\u3066","\u8AAD\u3081\u308B\u96E8\u3001\u306F\u3058\u3081\u3066","\u5098\u306B\u300C\u7121\u300D\u304C\u7A4D\u3082\u308B","\u4ECA\u65E5\u306E\u964D\u6C34\u78BA\u7387\u306F\u6F22\u5B57\u3067\u3059","\u300C\u865A\u300D\u304C\u76EE\u306B\u5165\u3063\u305F","\u6D17\u6FEF\u7269\u304C\u6587\u7AE0\u306B\u306A\u3063\u305F","\u96E8\u3060\u3068\u601D\u3063\u305F\u3089\u6587\u5B57\u3002\u6587\u5B57\u3060\u3068\u601D\u3063\u305F\u3089\u7A0E","\u300C\u6CE2\u300D\u306B\u6253\u305F\u308C\u3066\u53D7\u4FE1\u611F\u5EA6\u304C\u4E0A\u304C\u3063\u305F"],QE=["\u91D1\u3092\u62FE\u3063\u305F\uFF08\u6982\u5FF5\uFF09","\u300C\u91D1\u300D\u306F\u8AAD\u3080\u3082\u306E\u3067\u306F\u306A\u3044\u3002\u62FE\u3046\u3082\u306E\u3060","\u91D1\uFF08\u304D\u3093\uFF09\u304B\u91D1\uFF08\u304B\u306D\uFF09\u304B\u306F\u6C17\u5206","\u62FE\u5F97\u7269\u306F\u5C4A\u3051\u307E\u3057\u3087\u3046\uFF08\u5C4A\u3051\u306A\u3044\uFF09","\u8CA1\u5E03\u304C\u91CD\u3044\uFF08\u6C17\u304C\u3059\u308B\uFF09"],Ft={t:0,k:0,next:55,say:2,drops:[],kin:[],meshes:[],kinMesh:null};{let n=(e,t,i,s,r)=>{let a=document.createElement("canvas");a.width=a.height=64;let o=a.getContext("2d");o.font="900 50px sans-serif",o.textAlign="center",o.textBaseline="middle",o.shadowColor=i,o.shadowBlur=8,o.fillStyle=t,o.fillText(e,32,35);let l=new Ni(a);l.colorSpace=qt;let c=new mn(new Ms(r,r),new ht({map:l,transparent:!0,depthWrite:!1,side:Ln}),s);return c.frustumCulled=!1,c.visible=!1,c.count=0,Je.add(c),c};for(let e of Pp)Ft.meshes.push(n(e,"#e8f6ff","#3ad0ff",Tu,1.5));Ft.kinMesh=n("\u91D1","#ffd84a","#ff9a00",Xg,2.3);for(let e=0;e<Pp.length*Tu;e++)Ft.drops.push({x:1e6,y:0,z:0,v:0});for(let e=0;e<Xg;e++)Ft.kin.push({x:0,y:0,z:0,t:0,on:!1})}var tr=new It;function Cu(n){Ft.t=Math.max(Ft.t,n)}function eT(n,e){Ft.t-=n,at==="play"&&(Ft.next-=n,Ft.next<=0&&(Ft.next=150+Math.random()*150,Cu(35),qe("\u5929\u6C17\uFF1A\u6F22\u5B57\uFF08\u3068\u3053\u308D\u306B\u3088\u308A\u91D1\uFF09"))),Ft.k+=((Ft.t>0?1:0)-Ft.k)*Math.min(1,n*.8);let t=Ft.k>.02;for(let l of Ft.meshes)l.visible=t;if(Ft.kinMesh.visible=t||Ft.kin.some(l=>l.on),!Ft.kinMesh.visible)return;let i=sn.position.x,s=sn.position.z,r=t?Math.floor(Tu*Ft.k):0;tr.rotation.set(0,lt,0);for(let l=0;l<Pp.length;l++){let c=Ft.meshes[l];c.count=r;for(let h=0;h<r;h++){let u=Ft.drops[l*Tu+h];u.y-=u.v*n;let f=Math.abs(u.x-i)>34||Math.abs(u.z-s)>34;(u.y<0||f)&&(u.x=i+oe(-32,32),u.z=s+oe(-32,32),u.y=f?Math.random()*34:28+Math.random()*8,u.v=11+Math.random()*8),tr.position.set(u.x,u.y,u.z),tr.updateMatrix(),c.setMatrixAt(h,tr.matrix)}c.instanceMatrix.needsUpdate=!0}let a=0,o=(O.ride||de.car||q.ride?4.6:2.5)*Xn;for(let l of Ft.kin){if(!l.on){if(Ft.t>0&&at==="play"&&Math.random()<n*.25){let h=Math.random()*6.28,u=8+Math.random()*30;Ve.set(M.pos.x+Math.sin(h)*u,0,M.pos.z+Math.cos(h)*u),rr(Ve,1.6),l.on=!0,l.x=Ve.x,l.z=Ve.z,l.y=40,l.t=10}continue}if(l.y>1.4)l.y=Math.max(1.4,l.y-10*n);else if(l.t-=n,l.t<=0){l.on=!1;continue}if(at==="play"&&Math.hypot(l.x-M.pos.x,l.z-M.pos.z)<o&&l.y-M.pos.y<4+o){l.on=!1,P.kin++,Rt.kin++,ft(300,Xe(QE)),Zn(),Ve.set(l.x,l.y,l.z),Pt(Ve,2.2,16767050,.4);continue}let c=l.t<2.5&&Math.sin(e*22)>0?.01:1;tr.position.set(l.x,l.y+Math.sin(e*4+l.x)*.15,l.z),tr.scale.setScalar(c),tr.updateMatrix(),Ft.kinMesh.setMatrixAt(a++,tr.matrix)}if(tr.scale.setScalar(1),Ft.kinMesh.count=a,Ft.kinMesh.instanceMatrix.needsUpdate=!0,Ft.t>0&&at==="play"&&(Ft.say-=n,Ft.say<=0)){Ft.say=2.6;for(let l=0;l<12;l++){let c=St[Math.floor(Math.random()*ds)];if(c.st===0&&Math.hypot(c.x-M.pos.x,c.z-M.pos.z)<26){bt(c,Xe(jE),3);break}}}}Kn.push({n:"\u6F22\u5B57\u304C\u964D\u3063\u3066\u304D\u307E\u3059",s:"\u96E8\u306E\u4EE3\u308F\u308A\u3067\u3059\u3002\u91D1\u8272\u306E\u300C\u91D1\u300D\u306F\u62FE\u3048\u307E\u3059",d:30,on(){Cu(30)},off(){}});ps.push("\u3010\u5929\u6C17\u3011\u672C\u65E5\u306F\u6F22\u5B57\u3001\u3068\u3053\u308D\u306B\u3088\u308A\u91D1\u3002\u5098\u306F\u8AAD\u3081\u308B\u3082\u306E\u3092","\u3010\u7D4C\u6E08\u3011\u300C\u91D1\u300D\u304C\u964D\u3063\u305F\u5730\u57DF\u3067\u5730\u4FA1\u304C\u610F\u5473\u3092\u5931\u3046","\u3010\u793E\u4F1A\u3011\u964D\u3063\u3066\u304D\u305F\u300C\u7A0E\u300D\u3092\u7D0D\u3081\u3088\u3046\u3068\u3057\u305F\u7537\u6027\u3001\u7A93\u53E3\u3067\u56F0\u3089\u308C\u308B");Ct.push(["kn1","\u91D1\uFF08\u6982\u5FF5\uFF09","\u964D\u3063\u3066\u304D\u305F\u300C\u91D1\u300D\u30921\u500B\u3072\u308D\u3046",()=>P.kin>=1]);Ct.push(["kn2","\u91D1\u306E\u4EA1\u8005\uFF08\u8AAD\u307F\u65B9\u306F\u81EA\u7531\uFF09","\u300C\u91D1\u300D\u309215\u500B\u3072\u308D\u3046",()=>P.kin>=15]);var zn={ok:typeof speechSynthesis!="undefined"&&typeof SpeechSynthesisUtterance!="undefined",on:!0,v:null,chat:8,n:0};try{localStorage.getItem("gc_voice")==="0"&&(zn.on=!1)}catch{}function qg(){try{zn.v=speechSynthesis.getVoices().find(n=>/^ja/i.test(n.lang))||null}catch{}}if(zn.ok){qg();try{speechSynthesis.addEventListener("voiceschanged",qg)}catch{}}function Ds(n,e){if(!(!zn.ok||!zn.on||!n))try{if(speechSynthesis.speaking||speechSynthesis.pending){if(!e)return;speechSynthesis.cancel()}let t=String(n),i=t.match(/^[^「]{0,10}「([^」]+)」/);if(i&&(t=i[1]),t=t.replace(/[（(]/g,"\u3001").replace(/[）)【】★◆◇「」]/g," ").replace(/[…・：]/g,"\u3001").trim(),!t)return;let s=new SpeechSynthesisUtterance(t.slice(0,64));s.lang="ja-JP",zn.v&&(s.voice=zn.v),s.pitch=.3+Math.random()*1.7,s.rate=.85+Math.random()*.65,s.volume=.85,speechSynthesis.speak(s),zn.n++}catch{zn.ok=!1}}function tT(n){zn.chat-=n}if(zn.ok){let n=document.createElement("button");n.className="pill",n.id="btnVoice",ce("btnRow").appendChild(n);let e=()=>{n.textContent=zn.on?"\u30DC\u30A4\u30B9 ON":"\u30DC\u30A4\u30B9 OFF"};e(),n.addEventListener("click",()=>{zn.on=!zn.on,e();try{localStorage.setItem("gc_voice",zn.on?"1":"0")}catch{}if(zn.on)Ds("\u96FB\u6CE2\u3001\u53D7\u4FE1\u3057\u307E\u3057\u305F",!0);else try{speechSynthesis.cancel()}catch{}}),ce("startBtn").addEventListener("click",()=>Ds("\u3088\u3046\u3053\u305D\u3002\u3053\u3053\u306F\u3001\u3060\u3044\u305F\u3044\u8857\u3067\u3059",!0))}P.slid=0;var nT=["\u5730\u9762\u304C\u659C\u3081\u3067\u3059","\u3059\u3079\u308B\u3002\u5168\u54E1\u3059\u3079\u308B","\u53F3\u306B\u5BC4\u3063\u3066\u307E\u3059\uFF08\u5168\u54E1\uFF09","\u6C34\u5E73\u3068\u3044\u3046\u6982\u5FF5\u304C\u8F9E\u4EFB\u3057\u307E\u3057\u305F","\u9774\u306E\u88CF\u304C\u4FE1\u7528\u3067\u304D\u306A\u3044","\u5742\u9053\u767A\u9032\u306E\u7DF4\u7FD2\u3067\u3059","\u3042\u3001\u3042\u3001\u3042\u3001\u3042\uFF08\u3059\u3079\u3063\u3066\u3044\u308B\uFF09","\u8857\u304C\u9996\u3092\u304B\u3057\u3052\u3066\u3044\u307E\u3059"],Nt={t:0,k:0,dx:1,dz:0,slip:0,say:1,roll:0};function Ox(n){let e=Math.random()*6.283;Nt.dx=Math.sin(e),Nt.dz=Math.cos(e),Nt.t=Math.max(Nt.t,n)}function iT(n){if(Nt.t-=n,Nt.k+=((Nt.t>0?1:0)-Nt.k)*Math.min(1,n*1.6),Nt.k<.01){Nt.roll=0;return}if(Nt.roll=-.3*Nt.k*(Nt.dx*Math.cos(lt)-Nt.dz*Math.sin(lt)),at==="play"){if(!de.car&&!q.ride&&!O.ride&&M.onGround){let e=(M.seated?7.5:4.5)*Nt.k;Ve.set(M.pos.x+Nt.dx*e*n,M.pos.y,M.pos.z+Nt.dz*e*n),rr(Ve,.5),M.pos.x=Math.max(-ue+2,Math.min(ue-2,Ve.x)),M.pos.z=Math.max(-ue+2,Math.min(ue-2,Ve.z)),P.slid+=e*n}if(!(Nt.t<=0)){if(Nt.slip-=n,Nt.slip<=0){Nt.slip=.22,P.quiet=!0;for(let i=0,s=0;i<30&&s<3;i++){let r=St[Math.floor(Math.random()*ds)];r.st===0&&Math.hypot(r.x-M.pos.x,r.z-M.pos.z)<60&&(Fn(r,Nt.dx*oe(7,13),oe(2.5,5),Nt.dz*oe(7,13)),s++)}let e=xn[Math.floor(Math.random()*xn.length)];e&&e.st!==1&&Math.random()<.3&&ms(e,Nt.dx*14,4,Nt.dz*14);let t=Yn[Math.floor(Math.random()*Yn.length)];t&&(t.st===0||t.st===2)&&Math.random()<.3&&Ls(t,Nt.dx*13,5,Nt.dz*13),P.quiet=!1}if(Nt.say-=n,Nt.say<=0){Nt.say=2.4;for(let e=0;e<12;e++){let t=St[Math.floor(Math.random()*ds)];if(Math.hypot(t.x-M.pos.x,t.z-M.pos.z)<26){bt(t,Xe(nT),2.8);break}}}}}}Kn.push({n:"\u5730\u9762\u304C\u659C\u3081\u3067\u3059",s:"\u6C34\u5E73\u304C\u8F9E\u4EFB\u3057\u307E\u3057\u305F\u3002\u5168\u54E1\u3059\u3079\u308A\u307E\u3059",d:16,on(){Ox(16),nn(.5)},off(){}});ps.push("\u3010\u5730\u7406\u3011\u8857\u304C\u7D0417\u5EA6\u304B\u305F\u3080\u304F\u3002\u5E02\u306F\u300C\u898B\u308B\u5074\u306E\u554F\u984C\u300D\u3068\u8AAC\u660E","\u3010\u4EA4\u901A\u3011\u5742\u9053\u767A\u9032\u306E\u8B1B\u7FD2\u3001\u8857\u5168\u4F53\u3067\u5F37\u5236\u958B\u50AC");Ct.push(["tl1","\u5742\u9053\u306E\u4F4F\u4EBA","\u659C\u3081\u306B\u306A\u3063\u305F\u8857\u3067\u5408\u8A08100m\u3059\u3079\u308B",()=>P.slid>=100]);P.comboMax=0;var up=[[5,"\u3084\u3084\u9023\u9396"],[10,"\u9023\u9396\uFF08\u6545\u610F\uFF09"],[20,"\u3084\u308A\u3059\u304E"],[35,"\u707D\u5BB3\u306E\u81EA\u899A\u3042\u308A"],[50,"\u3082\u306F\u3084\u5929\u6C17"],[75,"\u904B\u55B6\u304C\u898B\u3066\u3044\u307E\u3059"],[100,"\u6982\u5FF5\u304C\u5272\u308C\u307E\u3057\u305F"],[150,"\u8857\u300C\u3082\u3046\u3044\u3044\u3067\u3059\u300D"],[250,"\u6570\u3048\u308B\u306E\u3092\u3084\u3081\u307E\u3057\u305F"]],Gt={n:0,t:0,tier:-1,pulse:0,ann:null},Bx=()=>1+Math.min(Gt.n,100)*.02;function sT(){Gt.n++,Gt.t=tn.combo,Gt.pulse=1,Gt.n>P.comboMax&&(P.comboMax=Gt.n);let n=-1;for(let e=0;e<up.length;e++)Gt.n>=up[e][0]&&(n=e);return n>Gt.tier&&(Gt.tier=n,Gt.ann=up[n]),Bx()}function rT(n){if(Gt.ann&&(qe(`${Gt.ann[0]}\u9023\u9396\uFF1A${Gt.ann[1]}`),Ds(Gt.ann[1]),Zn(),Gt.ann=null),Gt.n>0&&(Gt.t-=n,Gt.t<=0)){if(Gt.n>=10){let i=Gt.n*20;P.chaos+=i,qe(`${Gt.n}\u9023\u9396\u304A\u308F\u308A\uFF08\u30DC\u30FC\u30CA\u30B9 +${i.toLocaleString()}\uFF09`)}Gt.n=0,Gt.tier=-1}Gt.pulse=Math.max(0,Gt.pulse-n*4);let e=ce("hudCombo"),t=Gt.n>=2?`\u9023\u9396 ${Gt.n} \xD7${Bx().toFixed(2)}`:"";e.textContent!==t&&(e.textContent=t),e.style.transform=Gt.pulse>0?`scale(${(1+Gt.pulse*.3).toFixed(2)})`:""}Ct.push(["cb1","\u3084\u308A\u3059\u304E","20\u9023\u9396\u3059\u308B\uFF082.6\u79D2\u4EE5\u5185\u306B\u6B21\u3092\u3075\u3063\u3068\u3070\u3059\uFF09",()=>P.comboMax>=20]);Ct.push(["cb2","\u904B\u55B6\u304C\u898B\u3066\u3044\u307E\u3059","80\u9023\u9396\u3059\u308B",()=>P.comboMax>=80]);Ct.push(["cb3","\u8857\u300C\u3082\u3046\u3044\u3044\u3067\u3059\u300D","200\u9023\u9396\u3059\u308B",()=>P.comboMax>=200]);P.chairBomb=0;var aT=["\u547C\u3070\u308C\u305F\u306E\u3067\u98DB\u3073\u307E\u3059","\u7740\u5E2D\u306E\u307E\u307E\u53C2\u308A\u307E\u3059","\u96C6\u5408\u5834\u6240\u3001\u7A7A\u306A\u3093\u3067\u3059\u306D","\u7B1B\u306E\u97F3\u304C\u3057\u305F\u6C17\u304C\u3057\u3066","\u3059\u30FC\u30FC\u30FC\u30FC\u3063\uFF08\u4E0A\u65B9\u5411\uFF09"],Yg=new _t;function kx(n){if(!xn.length){qe("\u30A4\u30B9\u304C\u307E\u3060\u51FA\u52E4\u3057\u3066\u3044\u307E\u305B\u3093");return}let e=0;for(let t of xn){if(t.st===1)continue;let i=n.x-t.x,s=n.z-t.z;if(Math.hypot(i,s)>280)continue;let r=1.15+e*.14;t.st=1,t.bomb=!0,t.y=Math.max(t.y,.3),t.vx=i/r,t.vz=s/r,t.vy=(n.y-t.y)/r+.5*P.grav*r,t.wx=oe(-6,6),t.wz=oe(-6,6),e<2&&bt(t,Xe(aT),2.2),e++}e?(qe(`\u30A4\u30B9\u3001\u96C6\u5408\uFF08${e}\u811A\u30FB\u7A7A\u304B\u3089\uFF09`),yn()):qe("\u30A4\u30B9\u306F\u5168\u54E1\u3001\u7A7A\u306B\u3044\u307E\u3059")}function oT(n,e){let t=n.y>.5&&n.vy<0?$n(n.x,n.y+.5,n.z,.4):null;if(!t&&!(n.y<=.3&&n.vy<0))return;n.bomb=!1,P.chairBomb++;let i=Math.max(1,n.y);Ve.set(n.x,i,n.z),Pt(Ve,7,8042751,.45),Pt(Ve,3,16777215,.3),_n(n.x,i,n.z,10,110),t&&(n.vx*=-.4,n.vz*=-.4,n.x+=n.vx*e*2,n.z+=n.vz*e*2,n.vy=6)}{let n={n:"\u30A4\u30B9\u53EC\u559A\u7B1B",rate:2.4,auto:!1,speed:1,spread:0,pel:1,snd:[990,.45,0],c:8042751,dmg:0,parts:[[.07,.07,.34,0,.1,.12,8042751],[.11,.11,.1,0,.1,.3,16777215],[.05,.1,.06,0,0,.05,1]],muz:.36,shoot(){zr(Yg),kx(Yg)}};Do(n),Tn.push(n)}Ct.push(["cw1","\u7740\u5E2D\u7206\u6483","\u30A4\u30B9\u53EC\u559A\u7B1B\u3067\u547C\u3093\u3060\u30A4\u30B9\u309220\u811A\u7740\u5F3E\u3055\u305B\u308B",()=>P.chairBomb>=20]);Object.assign(P,{dlKill:0,dlDue:0,dlGen:0});var lT=["\u9032\u6357\u3069\u3046\u3067\u3059\u304B","\u4ECA\u65E5\u4E2D\u3063\u3066\u8A00\u3044\u307E\u3057\u305F\u3088\u306D","\u4ED5\u69D8\u304C\u5909\u308F\u308A\u307E\u3057\u305F","\u300C\u3067\u304D\u307E\u3057\u305F\u300D\u4EE5\u5916\u306F\u805E\u304D\u305F\u304F\u306A\u3044","\u898B\u7A4D\u3082\u308A\u306F\u6C17\u6301\u3061\u3067\u51FA\u3057\u307E\u3057\u305F","\u7D0D\u671F\u306F\u751F\u304D\u7269\u3067\u3059","\u3042\u3068\u5C11\u3057\u3067\u3059\uFF08\u3053\u3061\u3089\u304C\uFF09","\u5DFB\u304D\u3067\u304A\u9858\u3044\u3057\u307E\u3059","\u78BA\u8A8D\u3067\u3059\u304C\u3001\u3084\u3063\u3066\u307E\u3059\u3088\u306D"],cT=["\u5EF6\u671F\u306B\u306A\u308A\u307E\u3057\u305F\uFF08\u4E00\u6642\u7684\u306B\uFF09","\u95A2\u4FC2\u5404\u6240\u3068\u8ABF\u6574\u4E2D\u3067\u3059","\u30EA\u30B9\u30B1\u3057\u307E\u3057\u305F\u3002\u6012\u3063\u3066\u307E\u3059","\u7D0D\u671F\u300C\u3044\u305F\u3044\u300D","\u7D0D\u671F\u304C\u534A\u6B69\u3055\u304C\u308A\u307E\u3057\u305F"],se={on:!1,x:0,y:12,z:0,hp:0,max:1,tm:0,next:150,dying:0,flash:0,talk:2,lastS:-1,step:.8,sc:2,dirty:!1,redraw:0,hudT:0,m:null,face:null,cv:null,tex:null,bar:null};{se.cv=document.createElement("canvas"),se.cv.width=384,se.cv.height=224,se.tex=new Ni(se.cv),se.tex.colorSpace=qt,se.face=new ht({map:se.tex});let n=new xt({color:2755088,roughness:.6});se.m=new Le(new vt(13,7.6,1.2),[n,n,n,n,se.face,se.face]),se.m.visible=!1,Je.add(se.m),se.bar=document.createElement("div"),se.bar.id="dlBar",(ce("dayBar")||ce("bossBar")).after(se.bar)}function hT(){let n=se.cv.getContext("2d"),e=Math.max(0,Math.ceil(se.tm)),t=e<=10;n.fillStyle=t&&e%2?"#ffffff":"#c8102e",n.fillRect(0,0,384,224),n.fillStyle="#16060a",n.fillRect(10,10,364,204),n.fillStyle=t?"#ff3a4a":"#ffd84a",n.textAlign="center",n.textBaseline="middle",n.font="900 50px sans-serif",n.fillText("\u7D0D\u3000\u671F",192,48),n.font="900 100px ui-monospace,Menlo,Consolas,monospace",n.fillText(`${Math.floor(e/60)}:${String(e%60).padStart(2,"0")}`,192,128),n.fillStyle="#5a1a22",n.fillRect(40,186,304,14),n.fillStyle="#ff5a7a",n.fillRect(40,186,304*Math.max(0,se.hp/se.max),14),se.tex.needsUpdate=!0}function $p(){let n=lt+Math.PI+oe(-.7,.7);se.x=M.pos.x+Math.sin(n)*90,se.z=M.pos.z+Math.cos(n)*90,se.y=M.pos.y+8,se.on=!0,se.dying=0,se.tm=45,se.max=se.hp=500*Math.pow(1.35,P.dlGen),se.step=.8,se.lastS=-1,se.talk=2,se.m.visible=!0,se.m.scale.setScalar(1),se.m.rotation.set(0,0,0),se.bar.style.display="block",kt("\u7D0D\u671F\u304C\u6765\u307E\u3059","\u6483\u3064\u3068\u5EF6\u671F\u3067\u304D\u307E\u3059\u30020\u306B\u306A\u308B\u3068\u7D0D\u54C1\u3055\u308C\u307E\u3059"),nn(.5)}function Kp(n){if(!(!se.on||se.dying)){if(se.hp-=n,se.flash=.1,se.dirty=!0,se.hp<=0){se.dying=.001,P.dlKill++,P.dlGen++;let e=Math.round(4e3*Math.pow(1.3,P.dlGen-1));ft(e),Zn(),nn(.8),De=Math.max(De,1),fs=9,kt("\u7D0D\u671F\u3001\u6D88\u6EC5",`\u81EA\u7531\u3067\u3059\uFF08\u6B21\u306E\u7D0D\u671F\u304C\u6765\u308B\u307E\u3067\uFF09\u3000+${e.toLocaleString()}`),ar(se.x,se.y,se.z,30,8,10)}else if(se.hp<se.max*se.step){se.step-=.2,se.tm+=7;let e=se.x-M.pos.x,t=se.z-M.pos.z,i=Math.hypot(e,t)||1;se.x+=e/i*28,se.z+=t/i*28;let s=Xe(cT);qe(`${s}\u3000+7\u79D2`),bt(se,s,2.4)}}}function uT(n,e){return!se.on||se.dying||Math.abs(n.y-se.y)>4.4||Math.hypot(n.x-se.x,n.z-se.z)>6.8?!1:(Kp(Math.max(1,e)*1.5),!0)}function fT(){let n=M.pos.x,e=M.pos.z;for(P.dlDue++,se.on=!1,se.m.visible=!1,se.bar.style.display="none",se.next=120+Math.random()*90,kt("\u7D0D\u54C1\u3055\u308C\u307E\u3057\u305F","\u304A\u3064\u304B\u308C\u3055\u307E\u3067\u3057\u305F\uFF08\u8857\u304C\uFF09"),nn(1),De=Math.max(De,1.4),P.quiet=!0,Us(n,e,t=>{if(t.tower||t.dead)return;let i=Math.max(t.x0,Math.min(n,t.x1)),s=Math.max(t.z0,Math.min(e,t.z1));Math.hypot(n-i,e-s)<70&&$t.push(t,99999)});$t.length;){let t=$t.pop(),i=$t.pop();wn(i,t)}_n(n,1,e,42,0),P.quiet=!1,!de.car&&!q.ride&&!O.ride&&(M.vy=60,M.onGround=!1,qe("\u3042\u306A\u305F\u3082\u7D0D\u54C1\u3055\u308C\u307E\u3057\u305F\uFF08\u4E0A\u7A7A\u306B\uFF09"))}function dT(n,e){if(at!=="play")return;if(!se.on){se.next-=n,se.next<=0&&$p();return}let t=se.m;if(se.dying){se.dying+=n*1.4,t.scale.setScalar(Math.max(.001,1-se.dying)),t.rotation.z+=n*9,se.dying>=1&&(se.on=!1,t.visible=!1,se.bar.style.display="none",se.next=150+Math.random()*120);return}if(se.tm-=n,se.tm<=0){fT();return}let i=M.pos.x-se.x,s=M.pos.z-se.z,r=Math.hypot(i,s)||1,a=7+(45-Math.min(45,se.tm))*.35;r>19&&(se.x+=i/r*a*n,se.z+=s/r*a*n),se.y+=(M.pos.y+5.4+Math.sin(e*1.7)*.6-se.y)*Math.min(1,n*1.5);let o=Math.ceil(se.tm),l=o<=10,c=l?.3:0;t.position.set(se.x+oe(-c,c),se.y+oe(-c,c),se.z+oe(-c,c)),t.lookAt(sn.position),se.flash-=n;let h=se.flash>0?2.5:1;if(se.face.color.setRGB(h,h,h),se.redraw-=n,(o!==se.lastS||se.dirty&&se.redraw<=0)&&(se.lastS=o,se.dirty=!1,se.redraw=.15,hT()),se.talk-=n,se.talk<=0){se.talk=4+Math.random()*3;let u=l?`\u3042\u3068${o}\u79D2\u3067\u3059`:Xe(lT);bt(se,u,2.6),Math.random()<.5&&Ds(u)}if(se.hudT-=n,se.hudT<=0){se.hudT=.2;let u=Math.max(0,Math.ceil(se.hp/se.max*10));se.bar.textContent=`\u7D0D\u671F ${Math.floor(o/60)}:${String(o%60).padStart(2,"0")} ${"\u2588".repeat(u)}${"\u2591".repeat(10-u)}`,se.bar.classList.toggle("hot",l)}}Kn.push({n:"\u7D0D\u671F\u304C\u524D\u5012\u3057\u306B\u306A\u308A\u307E\u3057\u305F",s:"\u7406\u7531\uFF1A\u306A\u3093\u3068\u306A\u304F",d:10,on(){se.on?se.dying||(se.tm=Math.max(5,se.tm-12),qe("\u7D0D\u671F\u304C\u65E9\u307E\u308A\u307E\u3057\u305F\uFF08\u221212\u79D2\uFF09")):$p()},off(){}});ps.push("\u3010\u52B4\u50CD\u3011\u7D0D\u671F\u3001\u8857\u3092\u5DE1\u56DE\u4E2D\u3002\u300C\u9032\u6357\u3069\u3046\u3067\u3059\u304B\u300D\u3068\u805E\u3044\u3066\u56DE\u308B","\u3010\u901F\u5831\u3011\u7D0D\u671F\u3092\u6483\u3064\u3068\u5EF6\u3073\u308B\u3053\u3068\u304C\u5224\u660E\u3002\u5168\u56FD\u306E\u8077\u5834\u306B\u885D\u6483","\u3010\u8A02\u6B63\u3011\u6628\u65E5\u306E\u7D0D\u671F\u306F\u4ECA\u65E5\u3067\u3057\u305F");Ct.push(["dl1","\u5EF6\u671F\u306E\u9054\u4EBA","\u7D0D\u671F\u3092\u6D88\u6EC5\u3055\u305B\u308B",()=>P.dlKill>=1]);Ct.push(["dl2","\u7D0D\u54C1\uFF08\u7269\u7406\uFF09","\u7D0D\u671F\u3092\u5B88\u308C\u305A\u3001\u7D0D\u54C1\u3055\u308C\u308B",()=>P.dlDue>=1]);Ct.push(["dl3","\u30D5\u30EA\u30FC\u30E9\u30F3\u30B9\u306E\u9451","\u7D0D\u671F\u30923\u56DE\u6D88\u6EC5\u3055\u305B\u308B",()=>P.dlKill>=3]);Object.assign(P,{kiaiT:0,udon:0});var Wn={fuel:1,on:!1,lock:!1,fx:0,hinted:!1};function pT(n){let e=Qt.Space&&!M.onGround&&!Wn.lock&&M.vy<3;Wn.on=e,e&&(M.vy=Math.min(11,M.vy+(P.grav+18)*n),tn.kiai||(Wn.fuel-=n/4.5),P.kiaiT+=n,Wn.hinted||(Wn.hinted=!0,qe("\u6C17\u5408\u3044\u3067\u6D6E\u3044\u3066\u3044\u307E\u3059\uFF08JUMP\u9577\u62BC\u3057\uFF09")),Wn.fx-=n,Wn.fx<=0&&(Wn.fx=.07,Ve.set(M.pos.x+oe(-.3,.3),M.pos.y-.1,M.pos.z+oe(-.3,.3)),Pt(Ve,.45,10483967,.22)),Wn.fuel<=0&&(Wn.fuel=0,Wn.lock=!0,qe("\u6C17\u5408\u3044\u304C\u5207\u308C\u307E\u3057\u305F\uFF08\u843D\u3061\u307E\u3059\uFF09"))),M.onGround&&(Wn.fuel=Math.min(1,Wn.fuel+n/2.2),Wn.fuel>.3&&(Wn.lock=!1))}function mT(){let n=ce("hudKiai"),e=Math.ceil(Wn.fuel*5),t=Wn.fuel<.999?`\u6C17\u5408\u3044 ${"\u25AE".repeat(e)}${"\u25AF".repeat(5-e)}`:"";n.textContent!==t&&(n.textContent=t)}Ct.push(["ki1","\u6C17\u5408\u3044\uFF08\u7269\u7406\uFF09","\u6C17\u5408\u3044\u3067\u5408\u8A0830\u79D2\u6D6E\u304F\uFF08\u7A7A\u4E2D\u3067JUMP\u9577\u62BC\u3057\uFF09",()=>P.kiaiT>=30]);var gT=["\u3046\u3069\u3093\u3067\u79FB\u52D5\u3057\u3066\u3044\u307E\u3059","\u30B3\u30B7\u304C\u5F37\u3044","\u9EBA\u304C\u306E\u3073\u308B\u524D\u306B\u7740\u3044\u3066","\u305A\u308B\u305A\u308B\uFF08\u79FB\u52D5\u97F3\uFF09","\u7A7A\u306B\u3046\u3069\u3093\u304C\u523A\u3055\u3063\u305F","\u3059\u3059\u3089\u308C\u3066\u3044\u308B\u306E\u306F\u3001\u3042\u306A\u305F\u3067\u3059"],on={t:0,ax:0,ay:0,az:0,m:null},ga=new _t;on.m=new Le(new oi(.17,.17,1,6).rotateX(Math.PI/2),new xt({color:16774102,roughness:.55,emissive:5589552})),on.m.visible=!1,on.m.frustumCulled=!1,Je.add(on.m);function Hx(){if(de.car||q.ride||O.ride){qe("\u4E57\u308A\u7269\u306E\u4E2D\u3067\u306F\u3059\u3059\u308C\u307E\u305B\u3093");return}zr(ga),!(Math.hypot(ga.x-M.pos.x,ga.y-M.pos.y,ga.z-M.pos.z)<4)&&(on.ax=ga.x,on.ay=ga.y,on.az=ga.z,on.t=2.4,P.udon++,yn(),Math.random()<.5&&qe(Xe(gT)))}function xT(n,e){if(on.t<=0)return;on.t-=n;let t=M.pos.x,i=M.pos.y+1.2*Xn,s=M.pos.z,r=on.ax-t,a=on.ay-i,o=on.az-s,l=Math.hypot(r,a,o);if(l<3.2||on.t<=0||de.car||q.ride||O.ride||at!=="play"){on.t=0,on.m.visible=!1,l<3.2&&(M.vy=Math.max(M.vy,7));return}M.vel.x=r/l*52,M.vel.z=o/l*52,M.vy=a/l*52+3,M.onGround=!1,on.m.visible=!0,on.m.position.set(t+r/2,i+a/2,s+o/2),on.m.lookAt(on.ax,on.ay,on.az),on.m.scale.set(1+Math.sin(e*40)*.25,1+Math.cos(e*33)*.25,l);for(let c of St)c.st===0&&Math.abs(c.x-t)<2&&Math.abs(c.z-s)<2&&Math.abs(c.y-M.pos.y)<3&&Fn(c,M.vel.x*.5+oe(-4,4),8+Math.random()*6,M.vel.z*.5+oe(-4,4))}{let n={n:"\u3046\u3069\u3093\u30EF\u30A4\u30E4\u30FC",rate:.7,auto:!1,speed:1,spread:0,pel:1,snd:[320,.25,.15],c:16774102,dmg:0,parts:[[.16,.1,.16,0,.1,.2,11879978],[.12,.04,.12,0,.16,.2,16774102],[.04,.04,.3,0,.12,.38,16774102],[.05,.12,.06,0,0,.1,1]],muz:.5,shoot(){Hx()}};Do(n),Tn.push(n)}Ct.push(["ud1","\u30B3\u30B7\u304C\u5F37\u3044","\u3046\u3069\u3093\u30EF\u30A4\u30E4\u30FC\u306720\u56DE\u79FB\u52D5\u3059\u308B",()=>P.udon>=20]);Object.assign(P,{bigKill:0,bigSat:0,bigGen:0});var $g=["\u7740\u5E2D\u3057\u307E\u3059","\u3053\u3053\u3001\u7A7A\u3044\u3066\u307E\u3059\u304B","\u30D3\u30EB\u306F\u5EA7\u5E03\u56E3","\u5931\u793C\u3057\u3066\uFF08\u5168\u58CA\uFF09","\u5EA7\u308A\u5FC3\u5730\uFF1A\u9244\u7B4B","\u7ACB\u3063\u305F\u3089\u8CA0\u3051\u3060\u3068\u601D\u3063\u3066\u3044\u308B\uFF08\u898F\u6A21\u304C\u9055\u3046\uFF09","\u6B21\u306E\u5E2D\u306B\u79FB\u308A\u307E\u3059","\u90E8\u9577\u3067\u3059\u3002\u5EA7\u308A\u307E\u3059"],Wl=15,Lp=38,W={on:!1,m:null,x:0,y:0,z:0,vx:0,vy:0,vz:0,st:0,t:0,T:0,tx:0,ty:0,tz:0,tr:null,hp:0,max:1,life:0,next:240,dying:0,flash:0,sat:0,yaw:0,sc:5,hudT:0,bar:null,look:0,cp:0};W.bar=document.createElement("div"),W.bar.id="bigBar",(ce("dlBar")||ce("bossBar")).after(W.bar);function yT(){let n=M.pos.x,e=M.pos.z,t=-Math.sin(lt),i=-Math.cos(lt),s=[],r=[];Us(n,e,o=>{if(o.tower||o.dead||o.growing||o===W.tr)return;let l=(o.x0+o.x1)/2,c=(o.z0+o.z1)/2,h=Math.hypot(l-n,c-e);h<20||h>85||(r.push(o),(l-n)*t+(c-e)*i>h*.3&&s.push(o))});let a=s.length?s:r;return a.length?a[Math.floor(Math.random()*a.length)]:null}function Kg(n,e,t,i){let s=n-W.x,r=t-W.z,a=1.4+Math.hypot(s,r)/110;W.tx=n,W.ty=e,W.tz=t,W.tr=i,W.T=a,W.st=1,W.vx=s/a,W.vz=r/a,W.vy=(e-W.y)/a+.5*Lp*a,W.yaw=Math.atan2(s,r),yn()}function Zp(){if(!Ps)return!1;W.m||(W.m=new Le(Ps.geometry,Ps.material),W.m.rotation.order="YXZ",W.m.castShadow=!0,W.m.frustumCulled=!1,Je.add(W.m));let n=lt+Math.PI+oe(-.5,.5);return W.x=M.pos.x+Math.sin(n)*45,W.z=M.pos.z+Math.cos(n)*45,W.y=90,W.vx=W.vz=0,W.vy=-10,W.st=2,W.tr=null,W.on=!0,W.dying=0,W.sat=0,W.life=75,W.look=5,W.cp=fn,W.max=W.hp=650*Math.pow(1.35,P.bigGen),W.m.visible=!0,W.m.scale.setScalar(Wl*.82),W.bar.style.display="block",kt("\u90E8\u9577\u304C\u7740\u5E2D\u3057\u307E\u3059","\u30D3\u30EB\u306B\u5EA7\u308A\u307E\u3059\u3002\u5EA7\u3089\u308C\u305F\u30D3\u30EB\u306F\u3001\u306A\u304F\u306A\u308A\u307E\u3059"),nn(.6),!0}function Jp(n){if(!W.on||W.dying||(W.hp-=n,W.flash=.1,W.hp>0))return;W.dying=.001,P.bigKill++,P.bigGen++;let e=Math.round(5e3*Math.pow(1.3,P.bigGen-1));ft(e),Zn(),nn(.9),De=Math.max(De,1.1),fs=9,kt("\u90E8\u9577\u3001\u96E2\u5E2D",`\u5E2D\u306F\u7A7A\u304D\u307E\u3057\u305F\uFF08\u8857\u3082\uFF09\u3000+${e.toLocaleString()}`),ar(W.x,W.y+10,W.z,30,10,12)}function _T(n,e){if(!W.on||W.dying)return!1;let t=W.y+.95*Wl*.82;return Math.abs(n.y-t)>.85*Wl||Math.hypot(n.x-W.x,n.z-W.z)>.6*Wl?!1:(Jp(Math.max(1,e)*1.5),!0)}function MT(){let n=W.tr;W.x=W.tx,W.z=W.tz,W.y=W.ty,W.vx=W.vz=0,W.vy=0,nn(.8),De=Math.max(De,.7),n&&!n.dead&&(P.quiet=!0,wn(n,99999),P.quiet=!1,W.sat++,P.bigSat++,bt(W,Xe($g),2.6),Math.random()<.4&&Ds(Xe($g))),W.st=2}function vT(n,e){if(at!=="play")return;if(!W.on){W.next-=n,W.next<=0&&(W.next=Zp()?0:20);return}let t=W.m,i=Wl*.82;if(W.dying){W.dying+=n*1.2,t.scale.setScalar(Math.max(.001,i*(1-W.dying))),t.rotation.y+=n*12,t.position.y+=n*14,W.dying>=1&&(W.on=!1,t.visible=!1,W.bar.style.display="none",W.next=240+Math.random()*150);return}if(W.life-=n,W.look>0&&(W.look-=n,xi.id!==null?W.look=0:fn+=((W.look>1.2?.02:W.cp)-fn)*Math.min(1,n*1.6)),W.st===1)W.T-=n,W.vy-=Lp*n,W.x+=W.vx*n,W.y+=W.vy*n,W.z+=W.vz*n,W.T<=0&&MT();else if(W.st===2){let r=ni(W.x,W.z);W.vy-=Lp*n,W.y+=W.vy*n,W.y<=r&&(W.y=r,W.vy=0,W.st=0,W.t=1.1+Math.random()*.9,P.quiet=!0,_n(W.x,1,W.z,13,0),P.quiet=!1,De=Math.max(De,.5))}else if(W.t-=n,W.t<=0){if(W.life<=0){W.on=!1,t.visible=!1,W.bar.style.display="none",W.next=240+Math.random()*150,qe("\u90E8\u9577\u300C\u5B9A\u6642\u306A\u306E\u3067\u5E30\u308A\u307E\u3059\u300D"),ar(W.x,W.y+6,W.z,14,6,8);return}let r=yT();r?Kg((r.x0+r.x1)/2,r.h,(r.z0+r.z1)/2,r):Kg(M.pos.x+oe(-14,14),ni(M.pos.x,M.pos.z),M.pos.z+oe(-14,14),null)}W.flash-=n;let s=W.st===0?Math.sin(e*7)*.03:0;if(t.position.set(W.x,W.y+.95*i,W.z),t.rotation.set(W.st===1?-.25:s,W.yaw,0),t.scale.setScalar(i*(W.flash>0?1.06:1)),W.hudT-=n,W.hudT<=0){W.hudT=.2;let r=Math.max(0,Math.ceil(W.hp/W.max*10));W.bar.textContent=`\u90E8\u9577 ${"\u2588".repeat(r)}${"\u2591".repeat(10-r)} \u7740\u5E2D${W.sat}\u68DF`}}Kn.push({n:"\u90E8\u9577\u304C\u7740\u5E2D\u3057\u307E\u3059",s:"\u5E2D\uFF08\u30D3\u30EB\uFF09\u3092\u304A\u63A2\u3057\u3067\u3059",d:12,on(){W.on?W.dying||(W.life+=20,qe("\u90E8\u9577\u304C\u6B8B\u696D\u3092\u6C7A\u3081\u307E\u3057\u305F\uFF08+20\u79D2\uFF09")):Zp()||qe("\u90E8\u9577\u306F\u307E\u3060\u51FA\u52E4\u3057\u3066\u3044\u307E\u305B\u3093")},off(){}});ps.push("\u3010\u4EBA\u4E8B\u3011\u90E8\u9577\u3001\u8857\u3058\u3085\u3046\u306E\u30D3\u30EB\u306B\u7740\u5E2D\u3002\u300C\u5E2D\u304C\u3042\u3063\u305F\u306E\u3067\u300D","\u3010\u4E0D\u52D5\u7523\u3011\u5EA7\u3089\u308C\u305F\u30D3\u30EB\u306E\u8CC7\u7523\u4FA1\u5024\u3001\u5EA7\u5E03\u56E3\u3068\u540C\u7B49\u306B","\u3010\u901F\u5831\u3011\u5DE8\u5927\u306A\u30A4\u30B9\u306E\u3072\u3068\u3001\u5B9A\u6642\u306B\u5E30\u308B");Ct.push(["bg1","\u9000\u5E2D\u306D\u304C\u3044\u307E\u3059","\u5DE8\u5927\u30A4\u30B9\u306E\u3072\u3068\uFF08\u90E8\u9577\uFF09\u3092\u5012\u3059",()=>P.bigKill>=1]);Ct.push(["bg2","\u6E80\u5E2D","\u90E8\u9577\u306B\u5408\u8A0815\u68DF\u3059\u308F\u3089\u308C\u308B",()=>P.bigSat>=15]);var ei={grav:26,npcScale:1,speedMul:1,chair:1,sg:1},tn={k:0,mul:1,combo:2.6,kiai:!1,night:!1,told:!1,t:4,seen:new Set},Cs=[["\u91CD\u529B\u306F\u534A\u984D\u3067\u3059","\u3088\u304F\u8DF3\u3073\u3001\u3088\u304F\u98DB\u3073\u307E\u3059",()=>{ei.grav=13}],["\u4F4F\u4EBA\u306F\u3001\u3075\u3060\u3093\u3088\u308A\u5927\u304D\u3044","\u7406\u7531\u306F\u805E\u304B\u306A\u3044\u3067\u304F\u3060\u3055\u3044",()=>{ei.npcScale=1.7}],["\u8DB3\u304C\u901F\u3044\u65E5\u3067\u3059","\u5168\u54E1\u3067\u306F\u306A\u304F\u3001\u3042\u306A\u305F\u3060\u3051",()=>{ei.speedMul=1.5}],["\u7206\u767A\u306F\u5927\u76DB\u308A\u7121\u6599\u3067\u3059","\u534A\u5F841.5\u500D\u3067\u304A\u51FA\u3057\u3057\u3066\u3044\u307E\u3059",()=>{P.blastMul=1.5}],["\u30AB\u30AA\u30B9\u5EA6\u306E\u76F8\u5834\u304C\u4E0A\u304C\u3063\u3066\u3044\u307E\u3059","\u672C\u65E5\u306B\u304B\u304E\u308A1.5\u500D",()=>{tn.mul=1.5}],["\u4ECA\u65E5\u306F\u591C\u304B\u3089\u59CB\u307E\u308A\u307E\u3059","\u591C\u52E4\u624B\u5F53\uFF081.5\u500D\uFF09\u3064\u304D",()=>{tn.night=!0}],["\u30BD\u30FC\u30BB\u30FC\u30B8\u304C\u8C4A\u4F5C\u3067\u3059","\u5927\u304D\u304F\u80B2\u3061\u307E\u3057\u305F",()=>{ei.sg=1.8}],["\u30A4\u30B9\u306E\u3072\u3068\u304C\u80B2\u3061\u6C17\u5473\u3067\u3059","\u5EA7\u9AD8\u304C\u6C17\u306B\u306A\u308A\u307E\u3059",()=>{ei.chair=2}],["\u9023\u9396\u304C\u5207\u308C\u306B\u304F\u3044\u65E5\u3067\u3059","5\u79D2\u307E\u3067\u5F85\u3063\u3066\u304F\u308C\u307E\u3059",()=>{tn.combo=5}],["\u6C17\u5408\u3044\u304C\u7121\u9650\u3067\u3059","\u6D6E\u3044\u305F\u307E\u307E\u66AE\u3089\u305B\u307E\u3059",()=>{tn.kiai=!0}]];function Gx(n){Object.assign(ei,{grav:26,npcScale:1,speedMul:1,chair:1,sg:1}),P.blastMul=1,tn.mul=1,tn.combo=2.6,tn.kiai=!1,tn.night=!1,tn.k=n,Cs[n][2](),P.grav=ei.grav,P.npcScale=ei.npcScale,P.speedMul=ei.speedMul,Sa=ei.chair,Io=ei.sg}var jg;{let n=-1;try{n=+((jg=localStorage.getItem("gc_law"))!=null?jg:-1);for(let t of JSON.parse(localStorage.getItem("gc_laws")||"[]"))t>=0&&t<Cs.length&&tn.seen.add(t)}catch{}let e=Math.floor(Math.random()*Cs.length);e===n&&(e=(e+1+Math.floor(Math.random()*(Cs.length-1)))%Cs.length),Gx(e),tn.seen.add(e);try{localStorage.setItem("gc_law",String(e)),localStorage.setItem("gc_laws",JSON.stringify([...tn.seen]))}catch{}ps.push(`\u3010\u6CD5\u5247\u3011\u672C\u65E5\u306E\u6CD5\u5247\u306F\u300C${Cs[e][0]}\u300D\u3067\u3059\u3002\u958B\u304D\u76F4\u3059\u3068\u5909\u308F\u308A\u307E\u3059`)}function ST(n){tn.told||(tn.night&&tn.t===4&&qp(1,!0),tn.t-=n,tn.t<=0&&(tn.told=!0,kt(`\u672C\u65E5\u306E\u6CD5\u5247\uFF1A${Cs[tn.k][0]}`,`${Cs[tn.k][1]}\uFF08\u958B\u304D\u76F4\u3059\u3068\u5909\u308F\u308A\u307E\u3059\uFF09`)))}Ct.push(["lw1","\u6CD5\u306E\u4E0B\u306E\u4E0D\u5E73\u7B49","\u300C\u672C\u65E5\u306E\u6CD5\u5247\u300D\u30925\u7A2E\u985E\u4F53\u9A13\u3059\u308B\uFF08\u958B\u304D\u76F4\u3059\u305F\u3073\u306B\u5909\u308F\u308B\uFF09",()=>tn.seen.size>=5]);P.queued=0;var Ti={t:0,cd:0,told:!1},bT=["\u6574\u7406\u5238\uFF08\u4F55\u306E\uFF09","\u300C\u6700\u5F8C\u5C3E\u300D\u306E\u672D","\u4E26\u3093\u3060\u3068\u3044\u3046\u4E8B\u5B9F","\u306C\u308B\u3044\u6C34","\u6B21\u306E\u5217\u306E\u6848\u5185","\u756A\u53F7\u672D 4,096\u756A","\u9054\u6210\u611F\uFF08\u507D\u7269\uFF09","\u524D\u306E\u4EBA\u306E\u4F53\u6E29","\u306A\u306B\u3082\uFF08\u3067\u3082\u6E80\u8DB3\uFF09"];function ET(n){if(Ti.cd>0){Ti.cd-=n;return}let e=null;if(!de.car&&!q.ride&&!O.ride&&M.onGround&&Math.hypot(M.vel.x,M.vel.z)<1.2){for(let t of St)if(!(t.ty!==15||t.st!==0)&&Math.abs(t.x-M.pos.x)<2.4&&Math.abs(t.z-M.pos.z)<2.4&&Math.abs(t.y-M.pos.y)<2){e=t;break}}if(!e){Ti.t=Math.max(0,Ti.t-n*2),Ti.t===0&&(Ti.told=!1);return}if(Ti.t+=n,Ti.told||(Ti.told=!0,qe("\u4E26\u3093\u3067\u3044\u307E\u3059\u2026\uFF08\u4F55\u306E\u5217\u304B\u306F\u3001\u3060\u308C\u3082\u77E5\u3089\u306A\u3044\uFF09"),bt(e,Xe(["\u6700\u5F8C\u5C3E\u306F\u3053\u3053\u3067\u3059","\u3061\u3083\u3093\u3068\u4E26\u3093\u3067","\u4F55\u306E\u5217\u304B\u3001\u805E\u304B\u306A\u3044\u3067","3\u6642\u9593\u5F85\u3061\u3067\u3059\uFF08\u6C17\u5206\uFF09"]),2.5)),Ti.t>=5){Ti.t=0,Ti.cd=14,Ti.told=!1,P.queued++;let t=Xe(bT);P.quiet=!1,ft(450,`\u4E26\u3073\u304D\u3063\u305F\u3002\u3082\u3089\u3063\u305F\u3082\u306E\uFF1A${t}`),kt("\u9806\u756A\u304C\u304D\u307E\u3057\u305F",`${t} \u3092\u53D7\u3051\u53D6\u3063\u305F\u3002\u5217\u306F\u3001\u307E\u3060\u7D9A\u3044\u3066\u3044\u308B`),fs=Math.max(fs,3),Zn()}}Ct.push(["qu1","\u6700\u5F8C\u5C3E","\u4F4F\u4EBA\u306E\u884C\u5217\u306B\u3001\u6700\u5F8C\u307E\u3067\u4E26\u3073\u304D\u308B",()=>P.queued>=1],["qu2","\u4E26\u3076\u306E\u304C\u4ED5\u4E8B","\u884C\u5217\u306B5\u56DE\u4E26\u3073\u304D\u308B",()=>P.queued>=5]);ps.push("\u3010\u793E\u4F1A\u3011\u8857\u306B\u884C\u5217\u304C\u767A\u751F\u3002\u5148\u982D\u306E\u4EBA\u3082\u300C\u4F55\u306E\u5217\u304B\u306F\u77E5\u3089\u306A\u3044\u300D","\u3010\u751F\u6D3B\u3011\u9006\u7ACB\u3061\u3067\u901A\u52E4\u3059\u308B\u4F4F\u4EBA\u304C\u5897\u52A0\u3002\u300C\u9774\u304C\u6E1B\u3089\u306A\u3044\u300D\u3068\u597D\u8A55","\u3010\u82E6\u60C5\u3011\u300C\u58F0\u304C\u3067\u304B\u3044\u4EBA\u300D\u306E\u534A\u5F845\u30E1\u30FC\u30C8\u30EB\u304C\u3001\u4ECA\u65E5\u3082\u7121\u4EBA","\u3010\u4EA4\u901A\u3011\u6A2A\u6B69\u304D\u306E\u4F4F\u4EBA\u3001\u4FE1\u53F7\u3092\u6A2A\u304B\u3089\u6E21\u308A\u3001\u6B63\u9762\u304B\u3089\u6012\u3089\u308C\u308B");P.fans=0;P.fanMax=0;P.fanCharge=0;P.fanHit=0;var Vx=40,TT=["\u3064\u3044\u3066\u3044\u304D\u307E\u3059\uFF01\uFF08\u3069\u3053\u3078\uFF1F\uFF09","\u8CDB\u6210\u3067\u3059\uFF08\u5185\u5BB9\u306F\u805E\u3044\u3066\u306A\u3044\uFF09","\u611F\u52D5\u3057\u307E\u3057\u305F\uFF08\u58F0\u91CF\u306B\uFF09","\u4E00\u751F\u3064\u3044\u3066\u3044\u304F\uFF083\u5206\uFF09","\u5165\u4F1A\u3057\u307E\u3059\u3002\u4F1A\u8CBB\u306F\uFF1F","\u76EE\u304C\u899A\u3081\u307E\u3057\u305F\uFF08\u5BDD\u3066\u306A\u3044\uFF09"],wT=["\u3046\u304A\u304A\u304A\u304A\uFF08\u7406\u7531\u306F\u4E0D\u660E\uFF09","\u304A\u5148\u306B\u5931\u793C\u3057\u307E\u30FC\u3059\uFF01","\u3053\u308C\u304C\u6C11\u610F\u3060\u30FC\uFF01","\u8A00\u308F\u308C\u305F\u306E\u3067\u30FC\uFF01","\u30D3\u30EB\u3055\u3093\u3001\u5931\u793C\u3057\u307E\u3059\uFF01"],AT=["\u4E07\u6B73\uFF01\uFF08\u4F55\u306B\uFF1F\uFF09","\u6B21\u306E\u6307\u793A\u3092\u304F\u3060\u3055\u3044","\u4F1A\u8CBB\u306F\u6255\u3044\u307E\u3057\u305F\uFF08\u8AB0\u306B\uFF1F\uFF09","\u652F\u6301\u3057\u307E\u3059\u3002\u7406\u7531\u306F\u5F8C\u3067\u8003\u3048\u308B","\u30D4\u30F3\u30AF\u3001\u4F3C\u5408\u3063\u3066\u307E\u3059\u304B","\u308F\u308C\u308F\u308C\u306F\u3001\u306A\u3093\u306E\u96C6\u307E\u308A\u3067\u3059\u304B"],RT=["\u307F\u306A\u3055\u30FC\u3093\uFF01\uFF01","\u3054\u6E05\u8074\u3001\u3042\u308A\u304C\u3068\u3046\u3054\u3056\u3044\u307E\u3059\uFF01","\u7279\u306B\u8A00\u3044\u305F\u3044\u3053\u3068\u306F\u3001\u3042\u308A\u307E\u305B\u3093\uFF01","\u672C\u65E5\u306F\u3001\u304A\u65E5\u67C4\u3082\u3088\u304F\uFF01","\u308F\u305F\u3057\u304C\u3001\u308F\u305F\u3057\u3067\u3059\uFF01"],Zg=new z,fp=0,dp=5;function jp(n){if(n.fan||n.st!==0||n.ty===12)return!1;n.fan=!0,n.ty=7,n.sp=7+Math.random()*2;let e=Math.random()*6.283,t=2.2+Math.random()*4.8;return n.fx=Math.cos(e)*t,n.fz=Math.sin(e)*t,Qn.setHex(16727434),va.setColorAt(n.i,Qn),Mu=!0,!0}function Lo(){let n=0;for(let e of St)e.fan&&n++;return P.fans=n,n>P.fanMax&&(P.fanMax=n),n}function Wx(n,e){let t=M.pos.x,i=M.pos.z,s=Math.hypot(e.x,e.z)||1,r=e.x/s,a=e.z/s;Is.set(n.x+e.x*2,n.y+e.y*2,n.z+e.z*2),Pt(Is,3.5,16727434,.25);let o=Lo(),l=0,c=null;for(let h of St){if(o+l>=Vx)break;if(h.fan||h.st!==0||h.ty===12)continue;let u=h.x-t,f=h.z-i,d=Math.hypot(u,f);d>28||d>3&&(u*r+f*a)/d<.5||jp(h)&&(l++,c||(c=h))}if(l){bt(c,Xe(TT),2.6),Ds(Xe(RT),!0),ft(40*l,`\u652F\u6301\u8005 +${l}\uFF08\u5408\u8A08 ${Lo()} \u4EBA\uFF09\u30D3\u30EB\u306B\u5411\u3051\u3066\u53EB\u3076\u3068\u7A81\u6483`);return}if(o>=3){zr(Zg),Xx(Zg);return}qe(o?`\u652F\u6301\u8005\u304C\u3042\u3068 ${3-o} \u4EBA\u3044\u308C\u3070\u7A81\u6483\u3067\u304D\u308B\uFF08\u4F4F\u4EBA\u306B\u5411\u3051\u3066\u53EB\u3076\uFF09`:"\u3060\u308C\u3082\u805E\u3044\u3066\u3044\u306A\u3044\uFF08\u4F4F\u4EBA\u306B\u5411\u3051\u3066\u53EB\u3076\uFF09")}function Xx(n){let e=0,t=P.grav;P.quiet=!0;for(let i of St){if(!i.fan||i.st!==0)continue;let s=n.x-i.x,r=n.z-i.z,a=n.y-i.y-.6,o=Math.hypot(s,r);if(o>130)continue;let l=Math.max(.6,Math.min(2.4,o/36))+e*.015;if(Fn(i,s/l,(a+.5*t*l*l)/l,r/l),i.bullet=!0,i.fanShot=!0,i.b=0,e<3&&bt(i,Xe(wT),2.2),++e>=24)break}if(P.quiet=!1,!e){qe("\u652F\u6301\u8005\u304C\u307E\u3060\u8D77\u304D\u4E0A\u304C\u3063\u3066\u3044\u306A\u3044");return}P.fanCharge++,De=Math.max(De,.45),yn(),Ds("\u7A81\u6483\u30FC\uFF01",!0),ft(150+25*e,`\u7A81\u6483\u30FC\uFF01\uFF01\uFF08\u652F\u6301\u8005 ${e} \u4EBA\u304C\u98DB\u3093\u3067\u3044\u304D\u307E\u3057\u305F\uFF09`)}function CT(n,e){Math.hypot(n.x-M.pos.x,n.z-M.pos.z)<9||(Is.set(n.x,e+.6,n.z),Pt(Is,3,16727434,.3),_n(n.x,e+.6,n.z,4.5,35,!0))}function IT(n){if(fp-=n,fp>0)return;fp=.4;let e=Lo();if(e&&(dp-=.4,dp<=0)){dp=5+Math.random()*5;let t=Math.floor(Math.random()*e);for(let i of St)if(i.fan&&t--===0){i.st===0&&bt(i,Xe(AT),2.6);break}}}{let n={n:"\u62E1\u58F0\u5668",rate:.6,auto:!1,speed:1,spread:0,pel:1,snd:[240,.35,.5],c:16727434,dmg:0,parts:[[.1,.1,.28,0,.08,.1,15921906],[.2,.2,.14,0,.08,.34,16727434],[.3,.3,.08,0,.08,.46,16727434],[.05,.14,.06,0,-.05,.06,1]],muz:.55,shoot(e,t){Wx(e,t)}};Do(n),Tn.push(n)}Kn.push({n:"\u3042\u306A\u305F\u306E\u4EBA\u6C17\u304C\u3001\u7406\u7531\u306A\u304F\u6025\u4E0A\u6607",s:"\u8FD1\u304F\u306E\u4F4F\u4EBA\u304C\u5168\u54E1\u3001\u652F\u6301\u8005\u306B\u306A\u308A\u307E\u3059\uFF08\u516C\u7D04\u306F\u4E0D\u8981\uFF09",d:8,on(){let n=Lo(),e=0;for(let t of St){if(n+e>=Vx)break;Math.hypot(t.x-M.pos.x,t.z-M.pos.z)<45&&jp(t)&&e++}Lo(),e&&qe(`\u652F\u6301\u8005 +${e}\uFF08\u62E1\u58F0\u5668\u3067\u30D3\u30EB\u3092\u72D9\u3046\u3068\u7A81\u6483\u3057\u307E\u3059\uFF09`)},off(){}});Ct.push(["mg1","\u30AB\u30EA\u30B9\u30DE\uFF08\u507D\uFF09","\u652F\u6301\u8005\u3092\u540C\u6642\u306B10\u4EBA\u3042\u3064\u3081\u308B",()=>P.fanMax>=10],["mg2","\u56FD\u6C11\u7684\u4EBA\u6C17\uFF08\u753A\u5185\uFF09","\u652F\u6301\u8005\u3092\u540C\u6642\u306B30\u4EBA\u3042\u3064\u3081\u308B",()=>P.fanMax>=30],["mg3","\u6C11\u610F\u306E\u7269\u7406","\u652F\u6301\u8005\u3092\u30D3\u30EB\u306B20\u56DE\u3076\u3064\u3051\u308B",()=>P.fanHit>=20]);ps.push("\u3010\u653F\u6CBB\u3011\u62E1\u58F0\u5668\u3092\u6301\u3063\u305F\u4EBA\u7269\u306B\u4F4F\u4EBA\u304C\u305E\u308D\u305E\u308D\u3002\u516C\u7D04\u306F\u300C\u7279\u306B\u306A\u3044\u300D","\u3010\u4E8B\u4EF6\u3011\u652F\u6301\u8005\u306E\u96C6\u56E3\u3001\u30D3\u30EB\u306B\u7A81\u6483\u3002\u300C\u8A00\u308F\u308C\u305F\u306E\u3067\u300D\u3068\u5168\u54E1\u304C\u4F9B\u8FF0","\u3010\u6D41\u884C\u3011\u30D4\u30F3\u30AF\u306E\u4E0A\u7740\u304C\u54C1\u8584\u3002\u7740\u308B\u3068\u8AB0\u304B\u306B\u3064\u3044\u3066\u3044\u304D\u305F\u304F\u306A\u308B");P.vend=0;P.vendSold=0;P.vendWin=0;var qx=260,PT=4,Br=[],Np=new Map,mu=[],Mo=new z,Jg=new z,LT=["\u3044\u3089\u3063\u3057\u3083\u3044\u307E\u305B\uFF08\u6483\u3063\u3066\u304F\u3060\u3055\u3044\uFF09","\u3064\u3081\u305F\u301C\u3044","\u3042\u3063\u305F\u304B\u301C\u3044","\u304A\u91D1\u306F\u8981\u308A\u307E\u305B\u3093\u3002\u5F3E\u3092\u304F\u3060\u3055\u3044","\u5F53\u305F\u308A\u304C\u51FA\u305F\u3089\u3001\u3082\u3046\u4E00\u672C\uFF08\u51FA\u306A\u3044\uFF09","\u58F2\u308A\u5207\u308C\u305F\u3089\u3001\u7206\u767A\u3057\u307E\u3059","\u4E2D\u306B\u4EBA\u306F\u3044\u307E\u305B\u3093\uFF08\u3044\u307E\u3059\uFF09","\u8E74\u3063\u3066\u3082\u51FA\u307E\u3059\u3002\u8E74\u3089\u306A\u3044\u3067"],ba=null,au=0,pp=4;{let n=document.createElement("canvas");n.width=128,n.height=224;let e=n.getContext("2d");e.fillStyle="#f4f4f4",e.fillRect(0,0,128,224),e.fillStyle="#10151f",e.fillRect(10,10,108,92);let t=["#ff4d4d","#ffd84a","#4dc3ff","#7dff8a","#ff8ad0","#ffffff"];for(let a=0;a<3;a++)for(let o=0;o<5;o++)e.fillStyle=t[(a*2+o)%6],e.fillRect(16+o*20,16+a*29,13,21),e.fillStyle="#ffffff",e.fillRect(16+o*20,38+a*29,13,3);e.fillStyle="#222",e.fillRect(10,110,108,26),e.fillStyle="#fff",e.font="bold 19px sans-serif",e.textAlign="center",e.fillText("\u96FB\u6CE2\u30C9\u30EA\u30F3\u30AF",64,130),e.fillStyle="#333",e.fillRect(84,144,30,22),e.fillStyle="#ffd84a",e.fillRect(90,150,18,4),e.fillStyle="#111",e.fillRect(18,182,92,26);let i=new Ni(n);i.colorSpace=qt;let s=new ht({color:14211288}),r=new ht({map:i});ba=new mn(new vt(1.15,2.05,.85),[s,s,s,s,r,s],qx),ba.frustumCulled=!1,Je.add(ba)}var Yx=(n,e)=>(Math.floor(n/8)+512)*1024+Math.floor(e/8)+512;function Dp(n,e){for(let t=-1;t<=1;t+=2)for(let i=-1;i<=1;i+=2){let s=Yx(n.x+t*1.5,n.z+i*1.5),r=Np.get(s);if(e)r||Np.set(s,r=[]),r.includes(n)||r.push(n);else if(r){let a=r.indexOf(n);a>=0&&r.splice(a,1)}}}function Ql(n,e,t){Ot.position.set(n.x,n.y+1.025*e,n.z),Ot.rotation.set(0,n.yaw,0),Ot.scale.set(t,e,t),Ot.updateMatrix(),ba.setMatrixAt(n.i,Ot.matrix),ba.instanceMatrix.needsUpdate=!0,Ot.scale.set(1,1,1)}function Iu(n,e,t,i){n.on&&Dp(n,!1),n.x=e,n.z=t,n.y=ni(e,t),n.yaw=i,n.n=0,n.cd=0,n.sq=0,n.on=!0,Dp(n,!0),Ql(n,1,1)}function $x(n,e){for(let t=0;t<40;t++){let i=e?To-1+Math.floor(Math.random()*3):Math.floor(Math.random()*Bt),s=e?To-1+Math.floor(Math.random()*3):Math.floor(Math.random()*Bt),r=nr(i),a=nr(s),o=Math.floor(Math.random()*4),l=6+Math.random()*(Dt-12),c,h,u;if(o===0?(c=r+l,h=a+1.3,u=Math.PI):o===1?(c=r+l,h=a+Dt-1.3,u=0):o===2?(c=r+1.3,h=a+l,u=-Math.PI/2):(c=r+Dt-1.3,h=a+l,u=Math.PI/2),yi(c,1,h,1.4))continue;let f=!1;for(let d of Br)if(d!==n&&d.on&&Math.abs(d.x-c)<5&&Math.abs(d.z-h)<5){f=!0;break}if(!f){Iu(n,c,h,u);return}}n.on=!1,n.t=20,Ql(n,1e-4,1e-4)}for(let n=0;n<qx;n++){let e={i:n,x:0,y:0,z:0,yaw:0,n:0,cd:0,sq:0,t:0,on:!1,sc:1.25};Br.push(e),$x(e,n<10),Qn.setHSL([0,.58,.33,.13,.9,.5][n%6],.75,.62),ba.setColorAt(n,Qn)}Iu(Br[0],6.5,15,0);Iu(Br[1],-10,20.5,.45);ba.instanceColor.needsUpdate=!0;function Xl(n,e){let t=null,i=-1;for(let s of n){if(!e(s))continue;let r=Math.hypot(s.x-M.pos.x,s.z-M.pos.z);r>i&&(i=r,t=s)}return t}function Pu(n,e){if(!n.on||n.cd>0)return!1;n.cd=e?1.3:.35,n.n++,P.vend++,n.sq<=0&&mu.push(n),n.sq=1;let t=Math.sin(n.yaw),i=Math.cos(n.yaw),s=n.x+t*1.3,r=n.z+i*1.3,a=n.y,o=Math.random(),l=()=>t*7+(Math.random()-.5)*6,c=()=>i*7+(Math.random()-.5)*6;if(Mo.set(s,a+1,r),Pt(Mo,2.4,16773280,.25),Zn(),o<.2){let h=0;for(;h<3;h++){let u=Xl(Yn,f=>f.st===0||f.st===2);if(!u)break;u.x=s,u.y=a+.7,u.z=r,Ls(u,l(),8+Math.random()*4,c())}ft(60,h?"\u30AC\u30B3\u30F3\u3002\u30BD\u30FC\u30BB\u30FC\u30B8\u304C\u51FA\u3066\u304D\u305F\uFF08\u98F2\u307F\u7269\u3067\u306F\u306A\u3044\uFF09":"\u30AC\u30B3\u30F3\u3002\u2026\u2026\u7A7A\u6C17\u304C\u51FA\u305F")}else if(o<.38){let h=0;for(;h<3;h++){let u=Xl(xn,f=>f.st!==1);if(!u)break;u.x=s,u.y=a+.6,u.z=r,ms(u,l(),8+Math.random()*4,c())}ft(60,h?"\u30AC\u30B3\u30F3\u3002\u30A4\u30B9\u306E\u3072\u3068\u304C\u51FA\u3066\u304D\u305F\uFF08\u5EA7\u3063\u3066\u308B\uFF09":"\u30AC\u30B3\u30F3\u3002\u2026\u2026\u306A\u306B\u3082\u51FA\u306A\u3044\uFF08\u305D\u308C\u3082\u307E\u305F\u4EBA\u751F\uFF09")}else if(o<.56){for(let h=0;h<4;h++){let u=Xl(St,f=>f.st===0&&!f.fan&&f.ty!==12);if(!u)break;u.x=s,u.y=a+.4,u.z=r,Fn(u,l(),7+Math.random()*4,c())}ft(60,"\u30AC\u30B3\u30F3\u3002\u4E2D\u306E\u4EBA\u304C\u51FA\u3066\u304D\u305F\uFF084\u4EBA\u3044\u305F\uFF09")}else o<.66?(Jg.set(t,.28,i).normalize(),Mo.set(s,a+1.7,r),Ax(Mo,Jg),ft(80,"\u30AC\u30B3\u30F3\u3002\u8ECA\u304C\u51FA\u3066\u304D\u305F\uFF08\u7F36\u306E\u30B5\u30A4\u30BA\u3067\u306F\u306A\u3044\uFF09")):o<.76?(P.vendWin++,fs=Math.max(fs,4),ft(777,"\u3042\u305F\u308A\uFF01 \u3082\u3046\u4E00\u672C\uFF08\u51FA\u306A\u3044\uFF09")):o<.84?(Yp(),ft(60,"\u5DE8\u5927\u5316\u30C9\u30EA\u30F3\u30AF\u3060\u3063\u305F\uFF08\u7528\u6CD5\u30FB\u7528\u91CF\u306F\u5B88\u308C\u306A\u3044\uFF09")):o<.92?(Cu(10),ft(60,"\u30AC\u30B3\u30F3\u3002\u5929\u6C17\u304C\u51FA\u3066\u304D\u305F\uFF08\u6F22\u5B57\uFF09")):(ft(60,"\u3042\u3063\u305F\u304B\u301C\u3044\uFF08\u7206\u767A\uFF09"),_n(s,a+1,r,8,70));return n.n>=PT&&Kx(n),!0}function Kx(n){n.on&&(Dp(n,!1),n.on=!1,n.t=40+Math.random()*20,P.vendSold++,Ql(n,1e-4,1e-4),Mo.set(n.x,n.y+1,n.z),Pt(Mo,9,16747056,.5),ar(n.x,n.y+1,n.z,10,1.2,2),ft(200,"\u58F2\u308A\u5207\u308C\u3067\u3059\uFF08\u7206\u767A\u3067\u304A\u77E5\u3089\u305B\uFF09"),_n(n.x,n.y+1,n.z,9,90))}function Zx(n){let e=Np.get(Yx(n.x,n.z));if(!e)return!1;for(let t of e)if(t.on&&Math.abs(n.x-t.x)<1.5&&Math.abs(n.z-t.z)<1.5&&n.y<t.y+2.7&&n.y>t.y-.3)return Pu(t),!0;return!1}function NT(n,e,t,i){for(let s of Br)s.on&&Math.abs(s.x-n)<i&&Math.abs(s.z-t)<i&&Math.abs(s.y+1-e)<i+2&&Pu(s)}function DT(n){for(let o=mu.length-1;o>=0;o--){let l=mu[o];if(l.sq-=n*3.4,l.sq<=0||!l.on){l.sq=0,mu.splice(o,1),l.on&&Ql(l,1,1);continue}let c=Math.sin(l.sq*Math.PI);Ql(l,1-.3*c,1+.22*c)}if(au-=n,au>0)return;let e=.12-au;au=.12;let t=M.pos.x,i=M.pos.z,s=M.pos.y,r=null,a=12;for(let o of Br){if(o.cd>0&&(o.cd-=e),!o.on){o.t-=e,o.t<=0&&$x(o,!1);continue}let l=Math.hypot(o.x-t,o.z-i);l<a&&(a=l,r=o),l<1.7&&Math.abs(s-o.y)<2.6&&at==="play"&&Pu(o,!0)}pp-=e,r&&pp<=0&&at==="play"&&(pp=7+Math.random()*7,bt(r,Xe(LT),2.8))}Kn.push({n:"\u81EA\u8CA9\u6A5F\u304C\u3001\u96C6\u307E\u3063\u3066\u304D\u307E\u3057\u305F",s:"\u56F2\u307E\u308C\u3066\u3044\u307E\u3059\u3002\u5168\u54E1\u3001\u58F2\u308B\u6C17\u3067\u3059",d:10,on(){let n=Math.random()*6.283,e=0;for(let t of Br){if(e>=12)break;if(t.on&&Math.hypot(t.x-M.pos.x,t.z-M.pos.z)<40)continue;let i=n+e/12*6.283,s=M.pos.x+Math.sin(i)*11,r=M.pos.z+Math.cos(i)*11;if(yi(s,1,r,1)){e++;continue}Iu(t,s,r,i+Math.PI),e++}},off(){}});Ct.push(["vd1","\u5E38\u9023","\u81EA\u52D5\u8CA9\u58F2\u6A5F\u304B\u308910\u56DE\u306A\u306B\u304B\u51FA\u3059",()=>P.vend>=10],["vd2","\u58F2\u308A\u5207\u308C\u5FA1\u793C","\u81EA\u52D5\u8CA9\u58F2\u6A5F\u30925\u53F0\u3001\u58F2\u308A\u5207\u308C\uFF08\u7206\u767A\uFF09\u306B\u3059\u308B",()=>P.vendSold>=5],["vd3","\u3082\u3046\u4E00\u672C\uFF08\u51FA\u306A\u3044\uFF09","\u81EA\u52D5\u8CA9\u58F2\u6A5F\u3067\u300C\u3042\u305F\u308A\u300D\u3092\u5F15\u304F",()=>P.vendWin>=1]);ps.push("\u3010\u7D4C\u6E08\u3011\u81EA\u52D5\u8CA9\u58F2\u6A5F\u3001\u786C\u8CA8\u306E\u53D7\u3051\u53D6\u308A\u3092\u62D2\u5426\u3002\u300C\u5F3E\u3057\u304B\u4F7F\u3048\u307E\u305B\u3093\u300D","\u3010\u751F\u6D3B\u3011\u81EA\u8CA9\u6A5F\u304B\u3089\u4F4F\u4EBA\u304C\u51FA\u3066\u304F\u308B\u4E8B\u6848\u3001\u4ECA\u6708412\u4EF6","\u3010\u6CE8\u610F\u3011\u58F2\u308A\u5207\u308C\u306E\u81EA\u8CA9\u6A5F\u306F\u7206\u767A\u3057\u307E\u3059\u3002\u4ED5\u69D8\u3067\u3059","\u3010\u30B0\u30EB\u30E1\u3011\u96FB\u6CE2\u30C9\u30EA\u30F3\u30AF\u3001\u5473\u306F\u300C\u53D7\u4FE1\u3057\u305F\u611F\u3058\u300D\u3068\u597D\u8A55");P.taxi=0;P.taxiBest=0;var xe={st:0,t:7,left:0,dx:0,dz:0,fare:0,dest:"",streak:0,cust:null,talk:0,vx:0,vz:0,vyaw:0,vsp:0,told:!1,bub:{x:0,y:0,z:0,sc:1.5},beam:null,bar:null,mark:{x:0,z:0,c:"#ffe14a",on:!1}},UT=["\u30BF\u30AF\u30B7\u30FC\uFF01\uFF08\u305D\u308C\u306F\u4F55\u3067\u3082\u3044\u3044\uFF09","\u306E\u305B\u3066\u30FC\uFF01","\u6025\u3044\u3067\u307E\u3059\uFF08\u7406\u7531\u306F\u306A\u3044\uFF09","\u3053\u3063\u3061\u3053\u3063\u3061\uFF01","\u6B62\u307E\u3063\u3066\uFF01\u3086\u3063\u304F\u308A\u6B62\u307E\u3063\u3066\uFF01"],zT=["\u304A\u9858\u3044\u3057\u307E\u3059\u3002\u5C4B\u6839\u3067\u5927\u4E08\u592B\u3067\u3059","\u6025\u3044\u3067\u304F\u3060\u3055\u3044\u3002\u6025\u3044\u3067\u307E\u305B\u3093","\u30E1\u30FC\u30BF\u30FC\u306F\u6C17\u6301\u3061\u3067\u304A\u9858\u3044\u3057\u307E\u3059","\u3069\u3053\u3067\u3082\u3044\u3044\u3067\u3059\uFF08\u3088\u304F\u306A\u3044\uFF09"],FT=["\u904B\u8EE2\u624B\u3055\u3093\u3001\u524D\u3001\u898B\u3048\u3066\u307E\u3059\uFF1F","\u3053\u3053\u3001\u3055\u3063\u304D\u3082\u901A\u308A\u307E\u3057\u305F\u3088\u306D\uFF08\u901A\u3063\u3066\u306A\u3044\uFF09","\u30B7\u30FC\u30C8\u30D9\u30EB\u30C8\u3063\u3066\u3001\u6982\u5FF5\u3067\u3059\u304B","\u7A93\u3042\u3051\u3066\u3044\u3044\u3067\u3059\u304B\uFF08\u5C4B\u6839\u3067\u3059\uFF09","\u3042\u306E\u30D3\u30EB\u3001\u3055\u3063\u304D\u307E\u3067\u5EFA\u3063\u3066\u307E\u3057\u305F\u3088\u306D","\u9154\u3044\u307E\u3057\u305F\uFF08\u4E57\u308B\u524D\u304B\u3089\uFF09","\u904B\u8EE2\u3001\u304A\u4E0A\u624B\u3067\u3059\u306D\uFF08\u9707\u3048\u58F0\uFF09","\u9818\u53CE\u66F8\u306E\u5B9B\u540D\u306F\u300C\u865A\u7121\u300D\u3067"],OT=["\u3053\u3053\u3067\u3059\uFF01\uFF08\u3053\u3053\u3067\u306F\u306A\u3044\uFF09","\u3042\u308A\u304C\u3068\u3046\u3054\u3056\u3044\u307E\u3057\u305F\uFF08\u98DB\u3073\u306A\u304C\u3089\uFF09","\u304A\u91E3\u308A\u306F\u3044\u308A\u307E\u305B\u3093\uFF08\u6255\u3063\u3066\u306A\u3044\uFF09","\u7740\u3044\u305F\u3002\u7740\u3044\u3066\u3057\u307E\u3063\u305F"],BT=["\u6765\u4E16","\u90E8\u9577\u306E\u3044\u306A\u3044\u3068\u3053\u308D","\u5B9F\u5BB6\uFF08\u6982\u5FF5\uFF09","\u3068\u306B\u304B\u304F\u9060\u304F","\u6628\u65E5","\u30BD\u30FC\u30BB\u30FC\u30B8\u306E\u56FD","\u7DE0\u5207\u306E\u5411\u3053\u3046\u5074","\u30B3\u30F3\u30D3\u30CB\uFF083\u8ED2\u76EE\uFF09","\u6D77\uFF08\u6C17\u5206\uFF09","\u4F1A\u793E\uFF08\u884C\u304D\u305F\u304F\u306A\u3044\uFF09","\u6708\uFF08\u65E5\u5E30\u308A\uFF09","\u81EA\u5206\u63A2\u3057\u306E\u7D42\u70B9"];if(xe.beam=new Le(new oi(1.3,1.3,130,10,1,!0),new ht({color:16769354,transparent:!0,opacity:.4,blending:as,depthWrite:!1,side:Ln})),xe.beam.visible=!1,Je.add(xe.beam),xe.bar=document.createElement("div"),xe.bar.id="taxiBar",(ce("bigBar")||ce("bossBar")).after(xe.bar),fx.push(xe.mark),!Ai){let n=document.createElement("div");n.id="barCol",ce("bossBar").before(n);for(let e of["taxiBar","bossBar","dayBar","dlBar","bigBar"]){let t=ce(e);t&&n.append(t)}}var kT=()=>de.car?de.car:O.ride?O:null;function Jx(n,e,t){xe.beam.position.set(n,65,e),xe.beam.material.color.setHex(t),xe.beam.visible=!0,xe.mark.x=n,xe.mark.z=e,xe.mark.c=t===16769354?"#ffe14a":"#ff5ac8",xe.mark.on=!0}function Ul(n,e){xe.st=0,xe.t=e,xe.cust=null,xe.beam.visible=!1,xe.mark.on=!1,xe.bar.style.display="none",xe.bar.classList.remove("hot"),n&&qe(n)}function jx(n){for(let e=0;e<10;e++){let t=50+Math.random()*45,i=n.yaw+(Math.random()-.5)*1.3,[s,r]=Or(n.x+Math.sin(i)*t,n.z+Math.cos(i)*t);if(Math.abs(s)>ue-25||Math.abs(r)>ue-25||yi(s,1,r,1)||Math.hypot(s-n.x,r-n.z)<32)continue;let a=Xl(St,o=>o.st===0&&!o.fan&&o.ty!==12&&o.ty!==4&&o.ty!==5);if(!a)return;a.ty=17,a.x=s,a.z=r,a.y=ni(s,r),a.sc=1.05,a.sp=0,a.t=99,a.hs=0,a.hz=1,xe.cust=a,xe.st=1,xe.left=55,xe.talk=1,Jx(s,r,16769354),xe.bar.style.display="block",xe.told?qe("\u304A\u5BA2\u3055\u3093\u3067\u3059\uFF08\u9EC4\u8272\u3044\u5149\uFF09"):(xe.told=!0,kt("\u304A\u5BA2\u3055\u3093\u3067\u3059","\u9EC4\u8272\u3044\u5149\u306E\u6240\u3078\u3002\u3086\u3063\u304F\u308A\u8FD1\u3065\u304F\u3068\u3001\u52DD\u624B\u306B\u4E57\u3063\u3066\u304D\u307E\u3059"));return}}function HT(n,e){bo(e,!1);let t=n.x,i=n.z,s=0;for(let r=0;r<14;r++){let a=Math.random()*6.283,o=190+Math.random()*230+Math.min(4,xe.streak)*25,l=Or(Math.max(-ue+40,Math.min(ue-40,n.x+Math.sin(a)*o)),Math.max(-ue+40,Math.min(ue-40,n.z+Math.cos(a)*o))),c=Math.hypot(l[0]-n.x,l[1]-n.z);if(c>s&&(s=c,t=l[0],i=l[1],c>170))break}xe.st=2,xe.cust=null,xe.dx=t,xe.dz=i,xe.left=s/12+15,xe.fare=300+s*2.2,xe.dest=Xe(BT),xe.talk=4,Jx(t,i,16734920),kt(`\u884C\u304D\u5148\uFF1A\u300C${xe.dest}\u300D`,`\u7D04 ${Math.round(s)} m \u5148\u3001\u30D4\u30F3\u30AF\u306E\u5149\u307E\u3067\uFF08${Math.ceil(xe.left)} \u79D2\uFF09`),yn(),bt(xe.bub,Xe(zT),3)}function mp(n){let e=Xl(St,t=>t.st===0&&!t.fan&&t.ty!==12&&t.ty!==17);e&&(e.x=xe.vx,e.y=1.6,e.z=xe.vz,e.ty=0,e.sp=1.4,e.sc=1.05,P.quiet=!0,Fn(e,Math.sin(xe.vyaw)*(6+xe.vsp*.5)+oe(-3,3),9,Math.cos(xe.vyaw)*(6+xe.vsp*.5)+oe(-3,3)),P.quiet=!1,bt(e,n,2.8))}function GT(n,e){let t=kT();if(xe.st===0){if(!t){xe.t=Math.max(xe.t,3);return}xe.t-=n,xe.t<=0&&(xe.t=5,jx(t));return}if(xe.beam.material.opacity=.36+Math.sin(e*4)*.13,xe.left-=n,t&&(xe.vx=t.x,xe.vz=t.z,xe.vyaw=t.yaw,xe.vsp=de.car?Math.abs(de.v):Math.abs(O.v),xe.bub.x=t.x,xe.bub.y=t.y+(de.car?.5:1.8),xe.bub.z=t.z),xe.st===1){let s=xe.cust;if(s.ty!==17||s.st!==0){Ul("\u304A\u5BA2\u3055\u3093\u304C\u3001\u3044\u306A\u304F\u306A\u3063\u305F\uFF08\u98DB\u3093\u3060\u304B\u3001\u6C17\u304C\u5909\u308F\u3063\u305F\uFF09",5);return}if(xe.left<=0){s.ty=0,s.sp=1.4,s.t=1,Ul("\u304A\u5BA2\u3055\u3093\u306F\u3001\u6B69\u3044\u3066\u5E30\u308A\u307E\u3057\u305F",8);return}let r=Math.hypot(M.pos.x-s.x,M.pos.z-s.z);if(xe.talk-=n,xe.talk<=0&&r<60&&(xe.talk=4+Math.random()*3,bt(s,Xe(UT),2.6)),t&&r<9&&xe.vsp<12){HT(t,s);return}xe.bar.textContent=t?`\u96FB\u6CE2\u30BF\u30AF\u30B7\u30FC\uFF1A\u304A\u5BA2\u3055\u3093\u307E\u3067 ${Math.round(r)} m\uFF08\u3086\u3063\u304F\u308A\u8FD1\u3065\u304F\uFF09`:"\u96FB\u6CE2\u30BF\u30AF\u30B7\u30FC\uFF1A\u304A\u5BA2\u3055\u3093\u304C\u5F85\u3063\u3066\u3044\u307E\u3059\uFF08\u4E57\u308A\u7269\u306B\u623B\u308B\uFF09";return}if(!t){xe.streak=0,mp("\u7F6E\u3044\u3066\u3044\u304B\u308C\u305F\u2026\u2026"),Ul("\u5BA2\u3092\u7F6E\u3044\u3066\u964D\u308A\u305F\uFF08\u9023\u7D9A\u8A18\u9332\u306F\u3001\u6982\u5FF5\u306B\u9084\u308A\u307E\u3057\u305F\uFF09",6);return}let i=Math.hypot(t.x-xe.dx,t.z-xe.dz);if(i<12){let s=++xe.streak;P.taxi++,s>P.taxiBest&&(P.taxiBest=s);let r=Math.round((xe.fare+Math.max(0,xe.left)*12)*(1+(s-1)*.25));mp(Xe(OT)),ft(r),Zn(),fs=Math.max(fs,2),kt(`\u5230\u7740\uFF1A\u300C${xe.dest}\u300D`,`\u904B\u8CC3 +${r}\uFF08${s} \u4EBA\u9023\u7D9A\uFF09\u304A\u5BA2\u3055\u3093\u306F\u98DB\u3073\u964D\u308A\u307E\u3057\u305F`),Ul(null,4);return}if(xe.left<=0){xe.streak=0,mp("\u3082\u3046\u3044\u3044\u3067\u3059\uFF01\uFF01\u964D\u308A\u307E\u3059\uFF01\uFF01"),Ul("\u6642\u9593\u5207\u308C\u3002\u304A\u5BA2\u3055\u3093\u306F\u6012\u3063\u3066\u98DB\u3073\u964D\u308A\u305F",6);return}xe.talk-=n,xe.talk<=0&&(xe.talk=5+Math.random()*4,bt(xe.bub,Xe(FT),3)),xe.bar.textContent=`\u96FB\u6CE2\u30BF\u30AF\u30B7\u30FC\uFF1A\u300C${xe.dest}\u300D\u307E\u3067 ${Math.round(i)} m \u30FB \u6B8B\u308A ${Math.ceil(xe.left)} \u79D2${xe.streak?` \u30FB ${xe.streak} \u4EBA\u9023\u7D9A`:""}`,xe.bar.classList.toggle("hot",xe.left<8)}Ct.push(["tx1","\u521D\u4E57\u308A","\u96FB\u6CE2\u30BF\u30AF\u30B7\u30FC\u3067\u5BA2\u30921\u4EBA\u9001\u308A\u5C4A\u3051\u308B",()=>P.taxi>=1],["tx2","\u500B\u4EBA\u30BF\u30AF\u30B7\u30FC\uFF08\u7121\u514D\u8A31\uFF09","\u5BA2\u3092\u5408\u8A0810\u4EBA\u9001\u308A\u5C4A\u3051\u308B",()=>P.taxi>=10],["tx3","\u6307\u540D\u304C\u5165\u308B","\u5BA2\u30925\u4EBA\u9023\u7D9A\u3067\u9001\u308A\u5C4A\u3051\u308B",()=>P.taxiBest>=5]);ps.push("\u3010\u4EA4\u901A\u3011\u5C4B\u6839\u306B\u5BA2\u3092\u4E57\u305B\u308B\u30BF\u30AF\u30B7\u30FC\u304C\u4EBA\u6C17\u3002\u300C\u98A8\u304C\u76F4\u63A5\u304F\u308B\u300D","\u3010\u7D4C\u6E08\u3011\u30BF\u30AF\u30B7\u30FC\u306E\u884C\u304D\u5148\u30011\u4F4D\u306F\u300C\u90E8\u9577\u306E\u3044\u306A\u3044\u3068\u3053\u308D\u300D","\u3010\u4EA4\u901A\u3011\u6226\u8ECA\u306E\u30BF\u30AF\u30B7\u30FC\u306B\u4E57\u5BA2\u300C\u4E57\u308A\u5FC3\u5730\u306F\u3001\u6226\u8ECA\u300D");Rx();requestAnimationFrame(mx);window.__gc={spawnNpc:bo,queue:Ti,taxi:xe,taxiOffer:jx,vends:Br,vendPop:Pu,vendBoom:Kx,hitVend:Zx,aimTarget:zr,rectAt:$n,V3:z,megaphone:Wx,recruit:jp,fanCharge:Xx,countFans:Lo,law:tn,LAWS:Cs,setLaw:Gx,base:ei,bucho:W,spawnBig:Zp,hurtBig:Jp,kiai:Wn,udon:on,fireUdon:Hx,dl:se,spawnDl:$p,hurtDl:Kp,combo:Gt,callChairs:kx,voice:zn,denpaSay:Ds,tilt:Nt,startTilt:Ox,life:Rt,rain:Ft,startRain:Cu,saveLife:jl,tank:O,setGiant(n){Ns=n},starPower:Yp,get giantS(){return Xn},day:te,spawnDay:Dx,hurtDay:Jl,tod:wi,setTod:qp,get sgRide(){return us},wave:Ze,startWave:Lx,hand:Q,startHand:Px,achGot:Nr,ACH:Ct,toggleAch:Ru,setCam(n,e){lt=n,fn=e},snapToRoad:Or,moon:he,startMoon:wx,sausages:Yn,ufo:q,boss:ae,spawnBoss:Ex,hurtBoss:Co,EVENTS:Kn,holes:Lr,chairs:xn,ruins:ya,growing:xa,mission:zt,world:P,drive:de,cars:dn,npcs:St,damage:wn,blast:_n,toggleCar:lr,startEvent:_x,weapon:At,GUNS:Tn,equip:Ir,player:M,camera:sn,blocks:Ri,stars:Ur,get state(){return at}};})();
