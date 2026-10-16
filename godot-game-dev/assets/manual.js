(function(){
  /* 像素金币（8×8 像素图案，以 box-shadow 绘制） */
  (function(){
    var G='#F2B830',D='#C4881A',W='#FFE9A8',O='#8A5B06';
    var px=[
      [0,2,O],[0,3,O],[0,4,O],[0,5,O],
      [1,1,O],[1,2,G],[1,3,G],[1,4,G],[1,5,G],[1,6,O],
      [2,0,O],[2,1,G],[2,2,D],[2,3,W],[2,4,W],[2,5,D],[2,6,G],[2,7,O],
      [3,0,O],[3,1,G],[3,2,D],[3,3,D],[3,4,W],[3,5,D],[3,6,G],[3,7,O],
      [4,0,O],[4,1,G],[4,2,D],[4,3,D],[4,4,D],[4,5,D],[4,6,G],[4,7,O],
      [5,0,O],[5,1,G],[5,2,D],[5,3,W],[5,4,D],[5,5,D],[5,6,G],[5,7,O],
      [6,1,O],[6,2,G],[6,3,G],[6,4,G],[6,5,G],[6,6,O],
      [7,2,O],[7,3,O],[7,4,O],[7,5,O]
    ];
    var s=[],S=6;
    px.forEach(function(p){ s.push((p[1]*S)+'px '+(p[0]*S)+'px 0 0 '+p[2]); });
    var c=document.getElementById('pixelCoin');
    c.style.background=px[0][2];
    c.style.boxShadow=s.join(',');
  })();

  /* 主题切换（保存于 localStorage，并同步移动端地址栏颜色） */
  var btn=document.getElementById('themeBtn');
  var tcm=document.getElementById('themeColorMeta');
  function apply(t){
    document.documentElement.dataset.theme=t;
    btn.textContent = t==='dark' ? '切换至浅色模式' : '切换至深色模式';
    if(tcm){ tcm.content = t==='dark' ? '#10141B' : '#F4F5F8'; }
  }
  var saved=null; try{ saved=localStorage.getItem('gd-theme'); }catch(e){}
  apply(saved || (matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'));
  btn.addEventListener('click',function(){
    var t=document.documentElement.dataset.theme==='dark'?'light':'dark';
    apply(t); try{ localStorage.setItem('gd-theme',t); }catch(e){}
  });

  /* 阅读进度条 */
  var xp=document.getElementById('xp');
  function updXp(){
    var h=document.documentElement;
    var p=h.scrollTop/(h.scrollHeight-h.clientHeight||1);
    xp.style.width=(p*100).toFixed(1)+'%';
    xp.setAttribute('aria-valuenow',Math.round(p*100));
  }
  addEventListener('scroll',updXp,{passive:true});
  updXp();

  /* 窄屏下目录默认收起 */
  if(matchMedia('(max-width:920px)').matches){
    var d=document.querySelector('aside.toc details');
    if(d){ d.removeAttribute('open'); }
  }

  /* 目录高亮（不支持 IntersectionObserver 的旧浏览器静默跳过） */
  if('IntersectionObserver' in window){
    var links=[].slice.call(document.querySelectorAll('#toc a'));
    var map={};
    links.forEach(function(a){ map[a.getAttribute('href').slice(1)]=a; });
    var obs=new IntersectionObserver(function(es){
      es.forEach(function(e){
        if(e.isIntersecting){
          links.forEach(function(a){a.classList.remove('on')});
          var a=map[e.target.id]; if(a){a.classList.add('on')}
        }
      });
    },{rootMargin:'-15% 0px -70% 0px'});
    [].slice.call(document.querySelectorAll('main section[id]')).forEach(function(s){obs.observe(s)});
  }

  /* 学习清单持久化 */
  var boxes=[].slice.call(document.querySelectorAll('.quest input'));
  var qc=document.getElementById('qcount');
  function refresh(){
    var done=boxes.filter(function(b){return b.checked}).length;
    qc.textContent=done+' / '+boxes.length+(done===boxes.length&&boxes.length?' —— 已全部完成':'');
    boxes.forEach(function(b){ try{ localStorage.setItem('gd-q'+b.dataset.q, b.checked?'1':'0'); }catch(e){} });
  }
  boxes.forEach(function(b){
    try{ b.checked = localStorage.getItem('gd-q'+b.dataset.q)==='1'; }catch(e){}
    b.addEventListener('change',refresh);
  });
  refresh();

  /* GDScript 轻量语法高亮（单遍处理：注释 / 字符串 / 数字 / 关键字） */
  [].slice.call(document.querySelectorAll('pre code.gd')).forEach(function(code){
    var esc=code.textContent.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    var re=/(#[^\n]*)|("(?:[^"\\]|\\.)*")|\b(\d+(?:\.\d+)?)\b|\b(func|var|const|extends|signal|if|elif|else|for|while|return|pass|and|or|not|in|is|as|match|class|class_name|static|await|yield|break|continue|self|true|false|null|void|enum|export|onready|tool|breakpoint|preload|assert)\b/g;
    var out='',last=0,m,cls=['c','s','n','k'];
    while((m=re.exec(esc))!==null){
      out+=esc.slice(last,m.index);
      for(var i=1;i<=4;i++){ if(m[i]!=null){ out+='<span class="'+cls[i-1]+'">'+m[i]+'</span>'; break; } }
      last=m.index+m[0].length;
    }
    out+=esc.slice(last);
    code.innerHTML=out;
  });

  /* 代码块复制按钮（含 file:// 场景的降级方案） */
  [].slice.call(document.querySelectorAll('pre code.gd')).forEach(function(code){
    var pre=code.parentNode;
    var b=document.createElement('button');
    b.type='button';b.className='copy-btn';b.textContent='复制';
    function legacy(){
      var ta=document.createElement('textarea');
      ta.value=code.textContent;
      ta.style.position='fixed';ta.style.opacity='0';
      document.body.appendChild(ta);ta.select();
      var ok=false; try{ ok=document.execCommand('copy'); }catch(e){}
      document.body.removeChild(ta); return ok;
    }
    b.addEventListener('click',function(){
      var done=function(ok){ b.textContent = ok?'已复制':'复制失败'; setTimeout(function(){ b.textContent='复制'; },1600); };
      if(navigator.clipboard&&navigator.clipboard.writeText){
        navigator.clipboard.writeText(code.textContent).then(function(){done(true)},function(){done(legacy())});
      }else{
        done(legacy());
      }
    });
    pre.appendChild(b);
  });
})();
