/* 连线按两个仓库各自节点计算；清单和源码依据在无脚本时仍可阅读。 */
(function () {
  'use strict';
  document.documentElement.classList.add('js');
  var svgNS = 'http://www.w3.org/2000/svg';
  document.querySelectorAll('[data-architecture]').forEach(function (plot) {
    var svg = plot.querySelector('.architecture-wires');
    var paths = plot.querySelector('[data-wire-paths]');
    var frame = 0;
    function box(selector) {
      var element = plot.querySelector(selector);
      if (!element) return null;
      var bounds = element.getBoundingClientRect();
      var origin = plot.getBoundingClientRect();
      return { x: bounds.left - origin.left, y: bounds.top - origin.top, width: bounds.width, height: bounds.height };
    }
    function wire(d, arrow, returning) {
      var element = document.createElementNS(svgNS, 'path');
      element.setAttribute('d', d);
      element.setAttribute('class', 'architecture-wire' + (returning ? ' architecture-return-wire' : ''));
      if (arrow) element.setAttribute('marker-end', 'url(#' + plot.dataset.marker + ')');
      paths.appendChild(element);
    }
    function label(x,y,text) {
      var element = document.createElementNS(svgNS, 'text');
      element.setAttribute('x', x);
      element.setAttribute('y', y);
      element.setAttribute('text-anchor', 'middle');
      element.setAttribute('class', 'architecture-edge-label');
      element.textContent = text;
      paths.appendChild(element);
    }
    function draw() {
      frame = 0;
      var width = plot.clientWidth;
      var height = plot.clientHeight;
      if (!width || !height) return;
      svg.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
      paths.replaceChildren();
      var sources = box('[data-column="sources"]');
      var assembly = box('[data-column="assembly"]');
      var assembler = box('[data-node="assembler"]');
      var request = box('[data-column="request"]');
      var payload = box('[data-node="payload"]');
      var model = box('[data-node="model"]');
      if (!sources || !assembly || !assembler || !request || !payload || !model) return;
      var horizontal = assembly.x > sources.x + sources.width;
      if (horizontal) {
        var busX = (sources.x + sources.width + assembler.x) / 2;
        var targetY = assembler.y + assembler.height / 2;
        var ys = [targetY];
        plot.querySelectorAll('[data-source]').forEach(function (element) {
          var source = box('[data-source="' + element.dataset.source + '"]');
          var y = source.y + source.height / 2;
          ys.push(y);
          wire('M ' + (source.x + source.width) + ' ' + y + ' H ' + busX, false);
        });
        wire('M ' + busX + ' ' + Math.min.apply(null,ys) + ' V ' + Math.max.apply(null,ys),false);
        wire('M ' + busX + ' ' + targetY + ' H ' + (assembler.x - 2),true);
        var startX = assembler.x + assembler.width;
        var endY = payload.y + payload.height / 2;
        var middleX = (startX + payload.x) / 2;
        wire('M ' + startX + ' ' + targetY + ' C ' + middleX + ' ' + targetY + ', ' + middleX + ' ' + endY + ', ' + (payload.x - 2) + ' ' + endY,true);
        var feedback = box('[data-source="feedback"]');
        if (feedback) {
          var modelX = model.x + model.width / 2;
          var baseY = height - 18;
          var routeX = feedback.x + feedback.width + 14;
          var feedbackY = feedback.y + feedback.height / 2;
          wire('M ' + modelX + ' ' + (model.y + model.height) + ' V ' + baseY + ' H ' + routeX + ' V ' + feedbackY + ' H ' + (feedback.x + feedback.width + 2),true,true);
          label((modelX + routeX) / 2,baseY - 8,'执行工具 → 投影结果 → 下一轮');
        }
      } else {
        wire('M ' + (sources.x + sources.width/2) + ' ' + (sources.y + sources.height + 3) + ' V ' + (assembly.y - 8),true);
        wire('M ' + (assembly.x + assembly.width/2) + ' ' + (assembly.y + assembly.height + 3) + ' V ' + (request.y - 8),true);
      }
      wire('M ' + (payload.x + payload.width/2) + ' ' + (payload.y + payload.height + 1) + ' V ' + (model.y - 3),true);
    }
    function scheduleDraw() { if (!frame) frame = window.requestAnimationFrame(draw); }
    if (window.ResizeObserver) new ResizeObserver(scheduleDraw).observe(plot);
    window.addEventListener('resize',scheduleDraw);
    window.addEventListener('beforeprint',draw);
    window.addEventListener('afterprint',scheduleDraw);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(scheduleDraw);
    scheduleDraw();
  });
  var groups = Array.prototype.slice.call(document.querySelectorAll('[data-inventory-cluster]'));
  var links = document.querySelectorAll('[data-group-link]');
  var scrollFrame = 0;
  function updateLocation() {
    scrollFrame = 0;
    var threshold = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-height')) + 70;
    var active;
    groups.forEach(function (group) { if (group.getBoundingClientRect().top <= threshold) active = group; });
    links.forEach(function (link) {
      if (active && link.dataset.groupLink === active.id) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll',function () { if (!scrollFrame) scrollFrame = window.requestAnimationFrame(updateLocation); },{ passive:true });
  window.addEventListener('hashchange',updateLocation);
  updateLocation();
})();
