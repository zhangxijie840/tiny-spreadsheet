import*as f from'node:fs';
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env;
const E=v=>v&&v.e,V={e:'#VALUE!'},D={e:'#DIV/0!'},U={e:'#NUM!'},S={e:'#N/A'},R={e:'#REF!'},Z={e:'#NAME?'},C={e:'#CIRC!'};
const G=/\s*(?:(\d+\.?\d*)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d*(?::\$?[A-Z]\$?\d*)?)(?![\w.(])|([A-Za-z_]\w*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const A=s=>[s.charCodeAt()-64,+s.slice(1)];
function P(s){
  const t=[];let m,i=0;G.lastIndex=0;
  for(;m=G.exec(s);)t.push(m);
  const op=v=>t[i]?.[5]===v;
  const bin=(n,o)=>()=>{let a=n();while(o.includes(t[i]?.[5]))a=['b',t[i++][5],a,n()];return a};
  const prim=()=>{
    const u=t[i++];
    if(u[1])return['l',+u[1]];
    if(u[2])return['l',u[2].slice(1,-1).replaceAll('""','"')];
    if(u[3]){
      const p=u[3].replaceAll('$','').split(':').map(A);
      return['g',...p[0],...(p[1]||p[0])];
    }
    if(u[4]){
      const w=u[4].toUpperCase();
      if(op('(')){
        const a=[];for(i++;!op(')');op(',')&&i++)a.push(cmp());i++;
        return['f',w,a];
      }
      return{TRUE:['l',true],FALSE:['l',false]}[w]||['l',Z];
    }
    const e=cmp();i++;return e;
  };
  const un=()=>(op('-')||op('+')?['u',t[i++][5],un()]:prim());
  const pc=()=>{let a=un();for(;op('%');i++)a=['u','%',a];return a};
  const cmp=bin(bin(bin(bin(bin(pc,'^'),'*/'),'+-'),'&'),'=<><><=>=');
  return cmp();
}
const K=Date.UTC(1899,11,30);
const Y=(y,m,d)=>(Date.UTC(y,m-1,d)-K)/864e5;
const H=n=>new Date(K+n*864e5).toISOString().split(/[-T]/).map(Number);
const M=/^\s*([+-]?(\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const N=v=>v===+v||v===null?v||0:E(v)?v:typeof v==='boolean'?v?1:0:(m=>m?+m[1]/(m[3]?100:1):V)(M.exec(v));
const T=v=>typeof v==='string'?v:v==null?'':E(v)?v:typeof v==='boolean'?v?'TRUE':'FALSE':''+(+v.toPrecision(15));
const B=v=>typeof v==='boolean'?v:E(v)?v:v==null?false:v===+v?v!==0:(u=>u==='TRUE'?true:u==='FALSE'?false:V)(v.toUpperCase());
const J=v=>v===+v?0:typeof v==='string'?1:2;
const z=v=>v===+v?0:typeof v==='string'?'':false;
const Q=(a,b)=>{
  a??=z(b);
  b??=z(a);
  const x=J(a),y=J(b);
  if(x-y)return x<y?-1:1;
  if(x===1)a=a.toLowerCase(),b=b.toLowerCase();
  return(a>b)-(a<b);
};
const F=x=>Number.isFinite(x)?x:U;
function wb(text){
  const s=new Map(),o=[];
  for(const line of text.split('\n')){
    if(!line)continue;
    const[ref,c]=line.split('\t'),[a,r]=A(ref),x={};
    if(c[0]==='='){x.a=P(c.slice(1));o.push([ref,a,r])}
    else x.v=c[0]==="'"?c.slice(1):({TRUE:true,FALSE:false})[c]??(/^-?\d+\.?\d*$/.test(c)?+c:c);
    s.set(r*32+a,x);
  }
  const vis=new Set();
  const g=(c,r)=>{
    const x=s.get(r*32+c);
    if(!x)return null;
    if(!x.a||x.v!==undefined)return x.v;
    if(vis.has(x))return C;
    vis.add(x);
    x.v=j(x.a);
    vis.delete(x);
    return x.v;
  };
  const e=n=>n&&n[0]==='g'?n.slice(1):null;
  const L=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(g(c,r));return o};
  const u=a=>{
    const o=[];
    for(const n of a){
      const q=e(n);
      for(const x of q?L(q):[j(n)]){
        const w=q?x:N(x);
        if(E(w))return w;
        w===+w&&o.push(w);
      }
    }
    return o;
  };
  const k=(v,l,t)=>{
    let f=-1;
    for(let n=0;n<l.length;n++){
      const x=l[n];
      if(x==null||E(x)||J(x)!==J(v))continue;
      const o=Q(x,v);
      if(!t){if(!o)return n}
      else if((t>0?o:-o)<=0)f=n;
      else break;
    }
    return f;
  };
  const ix=n=>{const v=N(j(n));return E(v)?v:Math.trunc(v)};
  const y=(a,l)=>{
    const t=T(j(a[0]));if(E(t))return t;
    const n=a.length===2?ix(a[1]):1;if(E(n))return n;
    if(n<0)return V;
    return l?t.slice(0,n):n?t.slice(-n):'';
  };
  const h=(a,i)=>{
    const n=N(j(a[0]));if(E(n))return n;
    return n<61||n>2958465?U:H(n)[i];
  };
  const X={
    SUM:a=>{const x=u(a);return E(x)?x:F(x.reduce((s,v)=>s+v,0))},
    AVERAGE:a=>{const x=u(a);return E(x)?x:x.length?F(x.reduce((s,v)=>s+v,0)/x.length):D},
    MIN:a=>{const x=u(a);return E(x)?x:x.length?Math.min(...x):0},
    MAX:a=>{const x=u(a);return E(x)?x:x.length?Math.max(...x):0},
    COUNT:a=>{let n=0;for(const t of a){const q=e(t);if(q){for(const v of L(q))typeof v==='number'&&n++;continue}const v=j(t);v!==null&&!E(N(v))&&n++}return n},
    IF:a=>{
      const c=B(j(a[0]));if(E(c))return c;
      return c?j(a[1]):a.length===3?j(a[2]):false;
    },
    VLOOKUP:a=>{
      const v=j(a[0]);if(E(v))return v;if(v===null)return S;
      const q=e(a[1]);if(!q)return V;
      const c=ix(a[2]);if(E(c))return c;
      const p=a.length===4?B(j(a[3])):true;if(E(p))return p;
      if(c<1)return V;
      if(c>q[2]-q[0]+1)return R;
      const z=k(v,L([q[0],q[1],q[0],q[3]]),p?1:0);
      if(z<0)return S;
      return g(q[0]+c-1,q[1]+z);
    },
    INDEX:a=>{
      const q=e(a[0]);if(!q)return V;
      let r=ix(a[1]);if(E(r))return r;
      let c=1;
      if(a.length===3){c=ix(a[2]);if(E(c))return c}
      else if(q[1]===q[3]&&q[2]>q[0]){c=r;r=1}
      if(r<1||c<1)return V;
      if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)return R;
      return g(q[0]+c-1,q[1]+r-1);
    },
    MATCH:a=>{
      const v=j(a[0]);if(E(v))return v;if(v===null)return S;
      const q=e(a[1]);if(!q)return V;
      let t=1;
      if(a.length===3){t=ix(a[2]);if(E(t))return t;t=Math.sign(t)}
      if(q[1]!==q[3]&&q[0]!==q[2])return S;
      const z=k(v,L(q),t);
      return z<0?S:z+1;
    },
    CONCAT:a=>{
      let s='';
      for(const n of a){
        const q=e(n);
        for(const v of q?L(q):[j(n)]){const t=T(v);if(E(t))return t;s+=t}
      }
      return s;
    },
    LEFT:a=>y(a,1),
    RIGHT:a=>y(a,0),
    LEN:a=>{
      const t=T(j(a[0]));return E(t)?t:t.length;
    },
    DATE:a=>{
      const p=a.map(ix);if(p.some(E))return p.find(E);
      if(p[0]<1900||p[0]>9999)return U;
      const s=Y(p[0],p[1],p[2]);
      return s<61||s>2958465?U:s;
    },
    YEAR:a=>h(a,0),
    MONTH:a=>h(a,1),
    DAY:a=>h(a,2),
  };
  function b(o,a,c){
    if(o==='&'){const s=T(a),t=T(c);return E(s)?s:E(t)?t:s+t}
    if('<=>'.includes(o[0])){
      if(E(a))return a;if(E(c))return c;
      const d=Q(a,c);
      return{'=':d===0,'<>':d!==0,'<':d<0,'>':d>0,'<=':d<=0,'>=':d>=0}[o];
    }
    const x=N(a),y=N(c);if(E(x))return x;if(E(y))return y;
    if(o==='^')return !x&&!y?U:!x&&y<0?D:(p=>p!==p?U:F(p))(x**y);
    return o==='+'?F(x+y):o==='-'?F(x-y):o==='*'?F(x*y):y===0?D:F(x/y);
  }
  function j(n){
    if(!n)return V;
    const k=n[0];
    if(k==='l')return n[1];
    if(k==='g')return n[1]===n[3]&&n[2]===n[4]?g(n[1],n[2]):V;
    if(k==='u'){
      if(n[1]==='+')return j(n[2]);
      const x=N(j(n[2]));
      return E(x)?x:n[1]==='%'?x/100:x===0?0:-x;
    }
    if(k==='f'){const f=X[n[1]];return f?f(n[2]):Z}
    return b(n[1],j(n[2]),j(n[3]));
  }
  return o.map(([t,c,r])=>t+'\t'+(v=>E(v)?v.e:typeof v==='string'?JSON.stringify(v):typeof v==='boolean'?(v?'TRUE':'FALSE'):''+(v||0))(g(c,r))+'\n').join('');
}
for(const id of f.readdirSync(I).sort())f.mkdirSync(O+'/'+id,{recursive:true}),f.writeFileSync(O+'/'+id+'/values.txt',wb(f.readFileSync(I+'/'+id+'/workbook.txt','utf8')));
