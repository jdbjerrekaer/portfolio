/*
 * YADL live demo — mock Figma canvas.
 * Renders the fake design file as HTML, draws Figma-style selection boxes
 * and visibly snaps layers to their token value when a fix is applied.
 */
(function () {
  'use strict';

  var D = window.YADL_DEMO_DATA;

  var BACK_ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0F172A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>';

  function MockCanvas(root, overlay) {
    this.root = root;          // element the frame is rendered into
    this.overlay = overlay;    // absolutely positioned layer for selection boxes
    this.hoverLayer = document.createElement('div');
    this.selLayer = document.createElement('div');
    this.fxLayer = document.createElement('div');
    this.hoverLayer.className = this.selLayer.className = this.fxLayer.className = 'cv-layer';
    overlay.appendChild(this.hoverLayer);
    overlay.appendChild(this.selLayer);
    overlay.appendChild(this.fxLayer);
    this.els = {};
    this.selection = [];
    this.nodes = null;
    this.onPick = null;        // (nodeId) => void, set by the page
    var self = this;
    // Figma-style hover outline and click-to-select on the mock file
    root.addEventListener('pointermove', function (e) {
      var el = e.target.closest('[data-node-id]');
      self.drawHover(el && el.dataset.nodeId !== self.selection[0] ? el : null);
    });
    root.addEventListener('pointerleave', function () { self.drawHover(null); });
    root.addEventListener('click', function (e) {
      var el = e.target.closest('[data-node-id]');
      if (el && self.onPick) { self.drawHover(null); self.onPick(el.dataset.nodeId); }
    });
    this._reflow = function () { self.drawSelection(); };
    window.addEventListener('resize', this._reflow);
    if (window.ResizeObserver) new ResizeObserver(this._reflow).observe(root);
  }

  MockCanvas.prototype.render = function (nodes) {
    this.nodes = nodes;
    this.els = {};
    this.root.innerHTML = '';
    var self = this;
    var byParent = {};
    nodes.forEach(function (n) { (byParent[n.parentId] = byParent[n.parentId] || []).push(n); });

    function build(n) {
      var el = document.createElement('div');
      el.className = 'cv-node cv-' + n.type.toLowerCase();
      el.dataset.nodeId = n.id;
      el.dataset.name = n.name;
      if (n.icon === 'back') el.innerHTML = BACK_ICON;
      if (n.text) el.textContent = n.text;
      self.els[n.id] = el;
      (byParent[n.id] || []).forEach(function (c) { el.appendChild(build(c)); });
      return el;
    }
    var rootNode = nodes.find(function (n) { return n.id === D.rootId; });
    var frameLabel = document.createElement('div');
    frameLabel.className = 'cv-frame-label';
    frameLabel.textContent = rootNode.name;
    this.root.appendChild(frameLabel);
    this.root.appendChild(build(rootNode));
    nodes.forEach(function (n) { self.paint(n); });
    this.drawSelection();
  };

  // Apply base CSS + the current (open or fixed) CSS of every issue
  MockCanvas.prototype.paint = function (n) {
    var el = this.els[n.id];
    if (!el) return;
    el.removeAttribute('style');
    Object.assign(el.style, n.base || {});
    n.issues.forEach(function (i) {
      var css = i.fixed ? (i.fix || i.off) : i.off;
      if (css) Object.assign(el.style, css);
    });
  };

  MockCanvas.prototype.drawHover = function (el) {
    this.hoverLayer.innerHTML = '';
    if (!el) return;
    var base = this.overlay.getBoundingClientRect();
    var r = el.getBoundingClientRect();
    var box = document.createElement('div');
    box.className = 'cv-hover';
    box.style.cssText = 'left:' + (r.left - base.left) + 'px;top:' + (r.top - base.top) + 'px;width:' + r.width + 'px;height:' + r.height + 'px';
    this.hoverLayer.appendChild(box);
  };

  MockCanvas.prototype.select = function (ids) {
    this.selection = (ids || []).slice();
    this.drawSelection();
  };

  MockCanvas.prototype.drawSelection = function () {
    var overlay = this.selLayer;
    overlay.innerHTML = '';
    if (!this.selection.length) return;
    var base = this.overlay.getBoundingClientRect();
    var self = this;
    var first = null;
    this.selection.forEach(function (id) {
      var el = self.els[id];
      if (!el) return;
      var r = el.getBoundingClientRect();
      var box = document.createElement('div');
      box.className = 'cv-select';
      box.style.left = (r.left - base.left) + 'px';
      box.style.top = (r.top - base.top) + 'px';
      box.style.width = r.width + 'px';
      box.style.height = r.height + 'px';
      overlay.appendChild(box);
      if (!first) first = { r: r, id: id, w: el.offsetWidth, h: el.offsetHeight };
    });
    if (first) {
      var tag = document.createElement('div');
      tag.className = 'cv-select-tag';
      var n = this.nodes.find(function (x) { return x.id === first.id; });
      var label = this.selection.length > 1 ? this.selection.length + ' layers' : (n ? n.name : '');
      tag.textContent = label + '  ' + first.w + ' × ' + first.h;
      tag.style.left = (first.r.left - base.left) + 'px';
      tag.style.top = (first.r.bottom - base.top + 6) + 'px';
      overlay.appendChild(tag);
    }
  };

  // A fix landed on this layer: repaint and show the token it snapped to
  MockCanvas.prototype.flash = function (nodeId, issue, undo) {
    var n = this.nodes.find(function (x) { return x.id === nodeId; });
    if (n) this.paint(n);
    var el = this.els[nodeId];
    if (!el) return;
    var overlay = this.fxLayer;
    var base = this.overlay.getBoundingClientRect();
    var r = el.getBoundingClientRect();
    var ring = document.createElement('div');
    ring.className = 'cv-flash' + (undo ? ' is-undo' : '');
    ring.style.left = (r.left - base.left) + 'px';
    ring.style.top = (r.top - base.top) + 'px';
    ring.style.width = r.width + 'px';
    ring.style.height = r.height + 'px';
    if (!undo) {
      var chip = document.createElement('span');
      chip.className = 'cv-token';
      chip.textContent = issue.varName;
      ring.appendChild(chip);
    }
    overlay.appendChild(ring);
    setTimeout(function () { ring.remove(); }, 1400);
    var self = this;
    requestAnimationFrame(function () { self.drawSelection(); });
  };

  window.MockCanvas = MockCanvas;

  // ---------------------------------------------------------------------------
  // Layers panel: the same node tree, with open issues marked per layer
  // ---------------------------------------------------------------------------
  var TYPE_ICON = {
    FRAME: '<path d="M4 1.5v11M10 1.5v11M1.5 4h11M1.5 10h11"/>',
    TEXT: '<path d="M3 3h8M7 3v8"/>',
    RECTANGLE: '<rect x="2.5" y="2.5" width="9" height="9" rx="1"/>',
    LINE: '<path d="M2 12L12 2"/>',
    INSTANCE: '<path d="M7 1.5L12.5 7 7 12.5 1.5 7z"/>',
    COMPONENT: '<path d="M7 1.5l2.2 2.2L7 5.9 4.8 3.7zM7 8.1l2.2 2.2L7 12.5l-2.2-2.2zM3.7 4.8L5.9 7 3.7 9.2 1.5 7zM10.3 4.8L12.5 7l-2.2 2.2L8.1 7z"/>'
  };
  var CHECK = '<svg class="ok" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 6.2l2.3 2.3 4.7-5"/></svg>';

  function LayersPanel(root) {
    this.root = root;
    this.rows = {};
    this.nodes = [];
    this.onPick = null;
  }

  LayersPanel.prototype.render = function (nodes) {
    this.nodes = nodes;
    this.rows = {};
    this.root.innerHTML = '';
    var self = this;
    var byParent = {};
    nodes.forEach(function (n) { (byParent[n.parentId] = byParent[n.parentId] || []).push(n); });
    function add(n, depth) {
      var row = document.createElement('button');
      row.type = 'button';
      row.className = 'layer is-' + n.type.toLowerCase();
      row.style.setProperty('--depth', depth);
      row.innerHTML = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.1" aria-hidden="true">' +
        (TYPE_ICON[n.type] || TYPE_ICON.FRAME) + '</svg><span class="layer-name"></span><span class="layer-mark"></span>';
      row.querySelector('.layer-name').textContent = n.name;
      row.addEventListener('click', function () { if (self.onPick) self.onPick(n.id); });
      self.root.appendChild(row);
      self.rows[n.id] = row;
      self.mark(n);
      (byParent[n.id] || []).forEach(function (c) { add(c, depth + 1); });
    }
    add(nodes.find(function (n) { return n.id === D.rootId; }), 0);
  };

  // Red dot while a fixable issue is open, green check once every fixable issue is fixed
  LayersPanel.prototype.mark = function (n) {
    var row = this.rows[n.id];
    if (!row) return;
    var fixable = n.issues.filter(function (i) { return i.fix; });
    var open = fixable.filter(function (i) { return !i.fixed; }).length;
    var el = row.querySelector('.layer-mark');
    el.innerHTML = !fixable.length ? '' : open ? '<span class="dot" title="' + open + ' open"></span>' : CHECK;
  };

  LayersPanel.prototype.update = function (nodeId, fixed) {
    var n = this.nodes.find(function (x) { return x.id === nodeId; });
    if (!n) return;
    this.mark(n);
    var row = this.rows[nodeId];
    if (row && fixed) {
      row.classList.remove('just-fixed');
      void row.offsetWidth;
      row.classList.add('just-fixed');
    }
  };

  LayersPanel.prototype.select = function (ids) {
    var self = this;
    Object.keys(this.rows).forEach(function (id) { self.rows[id].classList.toggle('is-selected', ids.indexOf(id) !== -1); });
    var first = this.rows[ids[0]];
    if (first && ids[0] !== D.rootId) first.scrollIntoView({ block: 'nearest' });
  };

  window.LayersPanel = LayersPanel;
})();
