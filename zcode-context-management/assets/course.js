(function(){
  'use strict';
  function initArchitecture(){
    var inspector=document.getElementById('inspector');
    if(!inspector)return;
    var nodes=Array.from(document.querySelectorAll('[data-node]'));
    function choose(key,focus){
      var detail=document.getElementById('element-'+key);
      if(!detail)return;
      var summary=detail.querySelector('summary');
      inspector.innerHTML='';
      var heading=document.createElement('h3');heading.textContent=summary.childNodes[0].textContent.trim();
      var subtitle=document.createElement('div');subtitle.className='en';subtitle.textContent=summary.querySelector('span').textContent;
      inspector.append(heading,subtitle,detail.querySelector('.element-body').cloneNode(true));
      nodes.forEach(function(n){n.classList.toggle('is-selected',n.dataset.node===key);n.setAttribute('aria-pressed',String(n.dataset.node===key));});
      if(focus)inspector.focus({preventScroll:true});
    }
    nodes.forEach(function(node){node.addEventListener('click',function(){choose(node.dataset.node,false);});});
    choose('history',false);
  }
  function initScenario(){
    document.querySelectorAll('[data-scenario]').forEach(function(mount){
      var data=window.contextScenario;if(!data)return;
      var at=0,version=0;
      // 打印时交互面板隐藏；无静态备份的页面由共享组件生成流程文字。
      if(!mount.parentElement.querySelector('.print-scenario')){
        var printFlow=document.createElement('ol');printFlow.className='print-only print-scenario';
        data.forEach(function(step){var item=document.createElement('li');var title=document.createElement('strong');title.textContent=step.title+'：';item.append(title,document.createTextNode(step.point));printFlow.appendChild(item);});
        mount.after(printFlow);
      }
      var dots=mount.querySelector('.step-dots');
      var progress=mount.querySelector('.progress-text');
      var body=mount.querySelector('.sim-body');
      var previous=mount.querySelector('[data-prev]'),next=mount.querySelector('[data-next]');
      var buttons=data.map(function(step,i){var b=document.createElement('button');b.type='button';b.className='step-dot';b.textContent=String(i+1);b.setAttribute('aria-label','第'+(i+1)+'步：'+step.title);b.addEventListener('click',function(){at=i;render();});dots.appendChild(b);return b;});
      function packet(items){var group=document.createElement('div');items.forEach(function(item){var box=document.createElement('div');box.className='packet-item '+(item[2]||'');var title=document.createElement('strong');title.textContent=item[0];var detail=document.createElement('small');detail.textContent=item[1];box.append(title,detail);group.appendChild(box);});return group;}
      function render(){
        version++;var step=data[at];body.innerHTML='';
        var title=document.createElement('h3');title.textContent=step.title;
        var text=document.createElement('p');text.textContent=step.text;
        var columns=document.createElement('div');columns.className='sim-columns';
        [['Harness 此刻保有什么',step.local],['模型这一侧能看到什么',step.packet]].forEach(function(side){var col=document.createElement('div'),h=document.createElement('h4');h.textContent=side[0];col.append(h,packet(side[1]));columns.appendChild(col);});
        var point=document.createElement('p');point.className='sim-observation';point.textContent=step.point;
        body.append(title,text,columns,point);progress.textContent='第 '+(at+1)+' / '+data.length+' 步';
        previous.disabled=at===0;next.disabled=at===data.length-1;
        buttons.forEach(function(b,i){b.setAttribute('aria-pressed',String(i===at));});
        mount.dataset.step=String(at+1);mount.dataset.version=String(version);
      }
      previous.addEventListener('click',function(){if(at>0){at--;render();}});
      next.addEventListener('click',function(){if(at<data.length-1){at++;render();}});render();
    });
  }
  function initBudget(){
    var root=document.querySelector('[data-budget]');if(!root)return;
    var windowSize=root.querySelector('[data-window]'),output=root.querySelector('[data-output]'),usage=root.querySelector('[data-usage]');
    var number=function(v){return Number(v).toLocaleString('en-US');};
    function render(){
      var capacity=Number(windowSize.value),reserve=Math.min(Number(output.value),21000,capacity),buffer=13000,threshold=Math.max(0,capacity-reserve-buffer);
      usage.max=String(capacity);var used=Math.min(Number(usage.value),capacity);usage.value=String(used);
      root.querySelector('[data-formula]').textContent=number(capacity)+' − '+number(reserve)+' − '+number(buffer)+' = '+number(threshold)+' tokens';
      root.querySelector('[data-used]').textContent=number(used);
      var status=root.querySelector('[data-budget-state]');status.classList.toggle('over',used>=threshold);
      status.textContent=used>=threshold?'达到阈值：满足其他条件时会尝试完整压缩。':'尚未达到阈值：继续累积工作历史。';
      // 条形图固定显示输出预留与缓冲，输入超过安全区时以文字报告，不覆盖预留区。
      var safe=Math.max(0,capacity-reserve-buffer),shown=Math.min(used,safe);
      root.querySelector('.used').style.width=(shown/capacity*100)+'%';
      root.querySelector('.free').style.width=(Math.max(0,safe-shown)/capacity*100)+'%';
      root.querySelector('.buffer').style.width=(buffer/capacity*100)+'%';
      root.querySelector('.reserved').style.width=(reserve/capacity*100)+'%';
      root.dataset.threshold=String(threshold);
    }
    [windowSize,output,usage].forEach(function(el){el.addEventListener('input',render);el.addEventListener('change',render);});render();
  }
  function initNavigation(){
    var links=Array.from(document.querySelectorAll('.sidebar a[href^="#"]'));
    if(!('IntersectionObserver' in window))return;
    var observer=new IntersectionObserver(function(entries){entries.forEach(function(entry){if(entry.isIntersecting)links.forEach(function(link){if(link.hash==='#'+entry.target.id)link.setAttribute('aria-current','true');else link.removeAttribute('aria-current');});});},{rootMargin:'-90px 0px -55% 0px'});
    document.querySelectorAll('main .chapter').forEach(function(section){observer.observe(section);});
  }
  function initPrint(){
    var open=[];
    window.addEventListener('beforeprint',function(){open=[];document.querySelectorAll('details').forEach(function(d){open.push([d,d.open]);d.open=true;});});
    window.addEventListener('afterprint',function(){open.forEach(function(pair){pair[0].open=pair[1];});});
  }
  document.addEventListener('DOMContentLoaded',function(){initArchitecture();initScenario();initBudget();initNavigation();initPrint();});
})();
