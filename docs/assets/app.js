/* 声伴 Voxalong · 成果展示页原生交互脚本（零外部依赖，兼容 file:// 与 HTTP） */
(function () {
  'use strict';

  function fmtTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '00:00';
    var s = Math.floor(sec);
    var m = Math.floor(s / 60);
    var r = s % 60;
    return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
  }

  /* ---------- 1. Dual-Film Cinema Switcher & 5-Chapter Jump Bar ---------- */
  var filmTabs = Array.prototype.slice.call(document.querySelectorAll('.film-tab'));
  var videoPromo = document.getElementById('video-promo');
  var videoDemo = document.getElementById('video-demo');
  var statusText = document.getElementById('cinema-status-text');
  var captionText = document.getElementById('film-caption-text');
  var captionMeta = document.getElementById('film-caption-meta');
  var chapterDeck = document.getElementById('chapter-deck');
  var chapBtns = Array.prototype.slice.call(document.querySelectorAll('.chap-btn'));

  var FILM_META = {
    promo: {
      caption: '30 秒视觉宣传片：从嘈杂弹窗与 20 次 Tab 试探切入，呈现插盘即启、0.04 ms 语音打断与 1.80 s 整段播报体验。',
      meta: '1080p 60fps · H.264 · 00:30'
    },
    demo: {
      caption: '11 分 27 秒真人蒙眼实机全程一镜到底：右下角为手持语音终端实拍，左上角同步呈现华为云 SIS / AgentArts / 本地 MCP 实时日志。',
      meta: '1080p 30fps · H.264 网页兼容版 · 11:27'
    }
  };

  var activeFilm = 'promo';

  function updateStatusReadout() {
    var vid = activeFilm === 'promo' ? videoPromo : videoDemo;
    if (!vid || !statusText) return;
    var cur = fmtTime(vid.currentTime || 0);
    var tot = fmtTime(vid.duration || (activeFilm === 'promo' ? 30 : 687));
    statusText.textContent = (activeFilm === 'promo' ? 'PROMO ' : 'DEMO ') + cur + ' / ' + tot;
  }

  function highlightChapterByTime(sec) {
    if (!chapBtns.length) return;
    var activeIdx = 0;
    for (var i = 0; i < chapBtns.length; i++) {
      var t = Number(chapBtns[i].getAttribute('data-time') || 0);
      if (sec >= t - 0.5) activeIdx = i;
    }
    chapBtns.forEach(function (btn, idx) {
      btn.classList.toggle('is-current', idx === activeIdx);
    });
  }

  function switchFilm(key, autoPlay) {
    activeFilm = key;
    filmTabs.forEach(function (btn) {
      var on = btn.getAttribute('data-film') === key;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });

    if (key === 'promo') {
      if (videoDemo) videoDemo.pause();
      if (videoPromo) videoPromo.hidden = false;
      if (videoDemo) videoDemo.hidden = true;
      if (chapterDeck) chapterDeck.hidden = true;
    } else {
      if (videoPromo) videoPromo.pause();
      if (videoPromo) videoPromo.hidden = true;
      if (videoDemo) videoDemo.hidden = false;
      if (chapterDeck) chapterDeck.hidden = false;
      highlightChapterByTime(videoDemo ? videoDemo.currentTime : 0);
    }

    if (captionText) captionText.textContent = FILM_META[key].caption;
    if (captionMeta) captionMeta.textContent = FILM_META[key].meta;
    updateStatusReadout();

    if (autoPlay) {
      var target = key === 'promo' ? videoPromo : videoDemo;
      if (target) target.play().catch(function () {});
    }
  }

  filmTabs.forEach(function (btn) {
    btn.addEventListener('click', function () {
      switchFilm(btn.getAttribute('data-film'), false);
    });
  });

  if (videoPromo) {
    videoPromo.addEventListener('timeupdate', updateStatusReadout);
    videoPromo.addEventListener('loadedmetadata', updateStatusReadout);
  }
  if (videoDemo) {
    videoDemo.addEventListener('timeupdate', function () {
      updateStatusReadout();
      if (activeFilm === 'demo') highlightChapterByTime(videoDemo.currentTime);
    });
    videoDemo.addEventListener('loadedmetadata', updateStatusReadout);
  }

  chapBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var targetSec = Number(btn.getAttribute('data-time') || 0);
      if (activeFilm !== 'demo') switchFilm('demo', false);
      if (videoDemo) {
        var seekAndPlay = function () {
          try { videoDemo.currentTime = targetSec; } catch (e) {}
          highlightChapterByTime(targetSec);
          updateStatusReadout();
          videoDemo.play().catch(function () {});
        };
        if (videoDemo.readyState >= 1) {
          seekAndPlay();
        } else {
          videoDemo.addEventListener('loadedmetadata', seekAndPlay, { once: true });
          videoDemo.load();
        }
      }
    });
  });

  /* ---------- 2. Native Interactive Three-Layer Workflow Simulator ---------- */
  var SIM_DATA = {
    portal: {
      quote: '“现在这个网页上主要讲了什么？帮我念一下教务通知里的报名截止时间。”',
      input: '接收蓝牙压缩音频并调用华为云 SIS 实时转写，意图拆解识别为「网页读屏 + 定向查截止时间」，无缺参歧义，直接进入调度层。',
      inputNote: '前置门控：参数齐备 · 0 追问',
      dispatch: '先调用网页扩展去噪抓取并对照全局画面，命中网站「熟路」分区编号（1 搜索 / 2 头条 / 3 教务通知 / 4 服务），复核页面结构未改版后直接提纯 3 号区正文。',
      dispatchNote: 'Skill 命中：网页阅读检索 · 复用前已核验',
      user: '滤除 HTML 与 URL 杂音，经 SIS 160 字整段合成自然口语播报要点，等待用户决定是否续读全文。',
      userNote: '去噪提纯正文 360–414 字 · 术语 0 泄露',
      pickedPath: 'path-a',
      spoken: '“广告和弹窗已帮你挡掉，3 号教务通知里的《春季竞赛报名》本周五 17:00 截止，需交电子版报名表。要我接着念完整正文吗？”',
      hapticLabel: '清脆单震 · 结果送达',
      hapticWarn: false,
      wavePath: 'M 4 15 L 58 15 Q 72 4 86 15 Q 100 26 114 15 L 228 15'
    },
    wechat: {
      quote: '“打开微信，帮我看一下我和颜社的聊天记录。”',
      input: '华为云 SIS 转写为同音词「颜社」，前置同音防误搜门控比对当前联系人候选后发现未命中，立刻发起本地追问确认，避免盲目进搜一搜点偏。',
      inputNote: '前置门控：触发同音歧义追问（言射 / 颜社）',
      dispatch: '无自遮挡截屏 / OCR 先看清微信主窗分区与聊天列表，再调四区有界 BFS 控件树建模；结合即时通讯 Skill 方法论选中「视觉指导控树」直进会话，并按气泡颜色与左右排布辨明发信人。',
      dispatchNote: 'Skill 命中：即时通讯 · 列表置底 ≥ 99.4%',
      user: '旁路独立事件引擎在找人期间以呼吸慢震配短句报步（不占推理轮次），查毕用自然口语汇总两条未读消息。',
      userNote: '聊天气泡辨人 2.97 s · 呼吸慢震同步',
      pickedPath: 'path-b',
      spoken: '“找到啦！言射刚发来两条消息，问你明早九点的会能不能准时到，你还没回。要我逐条念原话，还是直接帮你回一句？”',
      hapticLabel: '呼吸慢震 · 后台推进',
      hapticWarn: false,
      wavePath: 'M 4 15 Q 24 6 44 15 T 84 15 T 124 15 T 164 15 T 204 15 L 228 15'
    },
    expense: {
      quote: '“帮我算一下 3 月差旅费总额，追加写进《月度汇总》文档末尾。”',
      input: '蓝牙按键松手后完成 SIS 实时转写与槽位解析：目标表《3 月报销表》、写入目标《月度汇总.docx》，命中本地高危写档分类标记。',
      inputNote: '前置门控：标记为高危文档修改任务',
      dispatch: '由办公文件 Skill 优先直调协议插件读取 42 行表格完成核算（0.045 s）；准备写入文档时被本地零端口命名管道物理挂起，自动留存原文件字节快照等待放行。',
      dispatchNote: 'Skill 命中：办公文件 · 命名管道物理拦截',
      user: '语音棒立刻发出高危双震提醒，念清合计金额 3,860 元与目标文件名；播报完毕后经口令确认才写入，随时可全额撤回快照。',
      userNote: '高危拦截 100% · 字节快照 100% 撤回',
      pickedPath: 'path-a',
      spoken: '“算好啦，3 月差旅费合计 3,860 元，准备追加到《月度汇总》末尾。请听清后说确认放行，或者按主键取消。”',
      hapticLabel: '高危双震 · 挂起待确认',
      hapticWarn: true,
      wavePath: 'M 4 15 L 36 15 L 44 3 L 52 27 L 60 15 L 88 15 L 96 3 L 104 27 L 112 15 L 228 15'
    }
  };

  var simBtns = Array.prototype.slice.call(document.querySelectorAll('.sim-btn'));
  var estopBtn = document.getElementById('sim-estop-btn');
  var simQuote = document.getElementById('sim-quote');
  var simGenBadge = document.getElementById('sim-gen-badge');
  var simInput = document.getElementById('sim-input');
  var simInputNote = document.getElementById('sim-input-note');
  var simDispatch = document.getElementById('sim-dispatch');
  var simDispatchNote = document.getElementById('sim-dispatch-note');
  var simUser = document.getElementById('sim-user');
  var simUserNote = document.getElementById('sim-user-note');
  var simSpokenLabel = document.getElementById('sim-spoken-label');
  var simSpoken = document.getElementById('sim-spoken');
  var simHapticMode = document.getElementById('sim-haptic-mode');
  var simWaveLine = document.getElementById('sim-wave-line');
  var simLayers = Array.prototype.slice.call(document.querySelectorAll('.sim-layer'));
  var pathCells = Array.prototype.slice.call(document.querySelectorAll('.path-cell'));

  var curScenario = 'portal';
  var genCounter = 1;
  var isAborted = false;

  function renderScenario(key) {
    curScenario = key;
    isAborted = false;
    var d = SIM_DATA[key];
    if (!d) return;

    simBtns.forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-scene') === key);
    });
    if (estopBtn) {
      estopBtn.classList.remove('is-tripped');
      estopBtn.textContent = '模拟主键急停打断';
    }
    simLayers.forEach(function (el) { el.classList.remove('is-aborted'); });
    if (simGenBadge) {
      simGenBadge.textContent = '会话代数 Gen ' + genCounter + ' · 运转中';
      simGenBadge.classList.remove('is-aborted');
    }

    simQuote.textContent = d.quote;
    simInput.textContent = d.input;
    simInputNote.textContent = d.inputNote;
    simDispatch.textContent = d.dispatch;
    simDispatchNote.textContent = d.dispatchNote;
    simUser.textContent = d.user;
    simUserNote.textContent = d.userNote;

    pathCells.forEach(function (cell) {
      cell.classList.toggle('is-picked', cell.id === d.pickedPath);
    });

    simSpokenLabel.textContent = '用户层口语输出（已滤除路径与工程术语）';
    simSpokenLabel.classList.remove('is-aborted');
    simSpoken.textContent = d.spoken;
    simHapticMode.textContent = d.hapticLabel;
    simHapticMode.classList.toggle('is-warn', d.hapticWarn);
    simWaveLine.setAttribute('d', d.wavePath);
    simWaveLine.setAttribute('stroke', d.hapticWarn ? '#8A6037' : '#1F5C52');
  }

  simBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      renderScenario(b.getAttribute('data-scene'));
    });
  });

  if (estopBtn) {
    estopBtn.addEventListener('click', function () {
      if (isAborted) {
        renderScenario(curScenario);
        return;
      }
      isAborted = true;
      genCounter += 1;
      estopBtn.classList.add('is-tripped');
      estopBtn.textContent = '已切断旧会话（点击恢复演示）';
      simLayers.forEach(function (el) { el.classList.add('is-aborted'); });
      pathCells.forEach(function (cell) { cell.classList.remove('is-picked'); });

      simGenBadge.textContent = '令牌递增 → Gen ' + genCounter + ' · 旧会话作废';
      simGenBadge.classList.add('is-aborted');

      simSpokenLabel.textContent = '主键急停触发（0.04 ms 混音静音 + 三层同步切断）';
      simSpokenLabel.classList.add('is-aborted');
      simSpoken.textContent = '“好，已经立刻停手，不再继续刚才的操作。旧会话 Gen ' + (genCounter - 1) + ' 的在途指令已全部作废，你想改成做什么？”';
      simHapticMode.textContent = '急停短震 · 立刻停手';
      simHapticMode.classList.add('is-warn');
      simWaveLine.setAttribute('d', 'M 4 15 L 40 15 L 48 4 L 56 26 L 64 15 L 228 15');
      simWaveLine.setAttribute('stroke', '#8A6037');
    });
  }

  /* ---------- 3. Live Screenshot Gallery & Lightbox ---------- */
  var GALLERY = [
    {
      src: 'assets/img/hud_double_vibe.png',
      title: '高危改档命中「04 双震拦截」与一键撤回快照',
      cap: '零端口命名管道挂起写档请求，悬浮条亮起「04 双震拦截」并念清合计 3,860 元与目标文件，确认后才放行。'
    },
    {
      src: 'assets/img/ext_web_zones.png',
      title: 'Chrome 网页去噪助手 · 动态分区概览',
      cap: '浏览器扩展经本机 WebSocket 通信，先滤除广告与弹窗干扰，再将复杂门户整合成 1–7 号清晰语义分区。'
    },
    {
      src: 'assets/img/hud_slow_vibe.png',
      title: '跨软件耗时期间「02 慢震推进」实时报步',
      cap: '独立事件引擎监听 SSE 与命名管道事件流，不占大模型推理轮次，同步输出短句进度与掌心呼吸慢震。'
    },
    {
      src: 'assets/img/portal_popup_scene.png',
      title: '视障日常痛点实景：广告栏与权限弹窗抢走焦点',
      cap: '传统线性读屏遇到站点通知弹窗，关闭后焦点常直接弹回页顶；声伴先屏蔽干扰再按分区汇总要点。'
    }
  ];

  var gImg = document.getElementById('gallery-main-img');
  var gCap = document.getElementById('gallery-cap');
  var gOpenBtn = document.getElementById('gallery-open-lightbox');
  var thumbBtns = Array.prototype.slice.call(document.querySelectorAll('.thumb-btn'));
  var lightbox = document.getElementById('lightbox');
  var lbImg = document.getElementById('lightbox-img');
  var lbTitle = document.getElementById('lightbox-title');
  var lbClose = document.getElementById('lightbox-close');
  var curGalleryIdx = 0;

  function selectGallery(idx) {
    curGalleryIdx = idx;
    var item = GALLERY[idx];
    if (!item) return;
    if (gImg) {
      gImg.src = item.src;
      gImg.alt = item.title;
    }
    if (gCap) gCap.textContent = item.cap;
    thumbBtns.forEach(function (btn, i) {
      btn.classList.toggle('is-active', i === idx);
    });
  }

  thumbBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      selectGallery(Number(btn.getAttribute('data-idx') || 0));
    });
  });

  function openLightbox() {
    var item = GALLERY[curGalleryIdx];
    if (!lightbox || !item) return;
    lbImg.src = item.src;
    lbImg.alt = item.title;
    lbTitle.textContent = item.title;
    lightbox.hidden = false;
  }

  function closeLightbox() {
    if (lightbox) lightbox.hidden = true;
  }

  if (gOpenBtn) gOpenBtn.addEventListener('click', openLightbox);
  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', function (ev) {
      if (ev.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && lightbox && !lightbox.hidden) closeLightbox();
  });

  /* ---------- 4. Comparison Tab Switcher ---------- */
  var cmpTabs = Array.prototype.slice.call(document.querySelectorAll('.cmp-tab'));
  var cmpPanes = Array.prototype.slice.call(document.querySelectorAll('.cmp-pane'));

  cmpTabs.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var target = btn.getAttribute('data-cmp');
      cmpTabs.forEach(function (t) {
        t.classList.toggle('is-active', t === btn);
      });
      cmpPanes.forEach(function (pane) {
        pane.hidden = pane.getAttribute('data-cmp-pane') !== target;
      });
    });
  });

  /* Initialize default states */
  switchFilm('promo', false);
  renderScenario('portal');
  selectGallery(0);
})();
