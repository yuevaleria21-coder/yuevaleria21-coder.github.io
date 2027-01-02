/**
 * 谬误个人主页 · 交互与页面渲染引擎
 * 零框架依赖：本地双击 index.html 与线上域名部署均可直接运行。
 */

(function () {
  const DATA = window.MIUWU_SITE;
  if (!DATA) return;

  const state = {
    route: parseRoute(),
    activeSlice: DATA.slices[0].id,
    activeCategory: "全部",
    selectedTopic: DATA.contact.topics[0],
    customPortraitUrl: "",
    mobileMenuOpen: false,
  };

  const NAV_ITEMS = [
    { id: "work", label: "项目" },
    { id: "lab", label: "实验室" },
    { id: "notes", label: "文章" },
    { id: "collab", label: "服务" },
    { id: "about", label: "关于" },
  ];

  function parseRoute() {
    const raw = (location.hash || "#/").replace(/^#\/?/, "").split("?")[0].trim();
    const valid = ["", "work", "lab", "notes", "collab", "about", "contact"];
    return valid.includes(raw) ? raw : "";
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("is-show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove("is-show"), 2200);
  }

  async function copyText(text, okMsg) {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      showToast(okMsg || "已复制：" + text);
    } catch (_) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      showToast(okMsg || "已复制：" + text);
    }
  }

  function setTheme(theme) {
    const t = theme === "light" ? "light" : "dark";
    document.documentElement.dataset.theme = t;
    const metaScheme = document.querySelector('meta[name="color-scheme"]');
    if (metaScheme) metaScheme.content = t;
    try {
      localStorage.setItem("miuwu-site-theme", t);
    } catch (_) {}
    document.querySelectorAll("[data-theme-btn]").forEach((btn) => {
      const active = btn.dataset.themeBtn === t;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  }

  function navigate(route, opts) {
    const target = route || "";
    if (opts && opts.topic) {
      state.selectedTopic = opts.topic;
    }
    const hash = target ? "#/" + target : "#/";
    if (location.hash !== hash) {
      location.hash = hash;
    } else {
      state.route = target;
      render();
    }
    state.mobileMenuOpen = false;
    updateMobileDrawer();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function updateMobileDrawer() {
    const drawer = document.getElementById("mobile-drawer");
    if (drawer) drawer.classList.toggle("is-open", state.mobileMenuOpen);
  }

  function renderNavState() {
    document.querySelectorAll("[data-nav]").forEach((el) => {
      el.classList.toggle("is-active", el.dataset.nav === state.route);
    });
  }

  /* ========================================================================
     Hero Backdrop Rays & Portrait Box
     ======================================================================== */

  function renderHeroAtmosphere() {
    const positions = [
      { left: "11%", h: "42%", delay: "0.2s" },
      { left: "34%", h: "28%", delay: "1.4s" },
      { left: "41%", h: "56%", delay: "0.8s" },
      { left: "46%", h: "36%", delay: "2.1s" },
      { left: "51%", h: "64%", delay: "0.4s" },
      { left: "55%", h: "48%", delay: "1.9s" },
      { left: "59%", h: "72%", delay: "1.1s" },
      { left: "63%", h: "40%", delay: "2.6s" },
      { left: "68%", h: "58%", delay: "0.7s" },
      { left: "77%", h: "34%", delay: "1.7s" },
      { left: "89%", h: "46%", delay: "2.3s" },
    ];
    const raysHtml = positions
      .map(
        (p) =>
          `<span class="hero-ray" style="left:${p.left};height:${p.h};animation-delay:${p.delay};"></span>`
      )
      .join("");

    return `
      <div class="hero-atmosphere" aria-hidden="true">
        <div class="hero-glow"></div>
        <div class="hero-rays">${raysHtml}</div>
        <svg class="hero-sparkle" style="top:14%;left:4%;" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2L13.8 10.2L22 12L13.8 13.8L12 22L10.2 13.8L2 12L10.2 10.2Z"/>
        </svg>
        <svg class="hero-sparkle" style="top:64%;left:2.2%;animation-delay:2.2s;" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2L13.8 10.2L22 12L13.8 13.8L12 22L10.2 13.8L2 12L10.2 10.2Z"/>
        </svg>
      </div>
    `;
  }

  function renderPortraitCard(compact) {
    const src = state.customPortraitUrl || DATA.meta.portraitPrimary;
    const inner = src
      ? `<img src="${escapeHtml(src)}" alt="${escapeHtml(DATA.meta.name)}" />`
      : `
        <div class="portrait-editorial-placeholder">
          <div class="portrait-monogram-top">
            <span>MIUWUU / ARCHIVE</span>
            <span>EST. 2023</span>
          </div>
          <div class="portrait-monogram-center">
            <div class="portrait-monogram-glyph">谬误</div>
            <div class="portrait-monogram-sub">AI × CONTENT E-COMMERCE</div>
            <div class="portrait-monogram-lines">
              三年小红书电商实战<br/>
              半年全自动化 AI 实践<br/>
              持续赢得信任 · 真实记录
            </div>
          </div>
          <label class="portrait-upload-trigger" title="本地预览你的生活照（不上传任何服务器）">
            <input type="file" accept="image/*" data-portrait-input hidden />
            <span>＋ 本地试看你的生活照</span>
          </label>
        </div>
      `;

    return `
      <div class="portrait-frame" ${compact ? 'style="max-width:340px;"' : ""}>
        <svg class="portrait-star" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 1L14.2 9.8L23 12L14.2 14.2L12 23L9.8 14.2L1 12L9.8 9.8Z"/>
        </svg>
        <div class="portrait-media">${inner}</div>
        <div class="portrait-caption-bar">
          <span>${escapeHtml(DATA.meta.portraitCaption)}</span>
          <span style="font-family:var(--font-mono);font-size:11.5px;">${escapeHtml(
            DATA.meta.portraitSubcaption
          )}</span>
        </div>
      </div>
    `;
  }

  /* ========================================================================
     Slice Visual Architectural Cards
     ======================================================================== */

  function renderSliceVisual(type) {
    if (type === "brain") {
      return `
        <div class="diagram-header">
          <span>电脑里的总文件夹</span>
          <span>分 3 层放好</span>
        </div>
        <div class="diagram-body">
          <div class="diagram-node is-highlight">
            <strong>第 1 层 · 我是谁 & 大原则</strong>
            <span>开工先读</span>
          </div>
          <div class="diagram-node">
            <strong>第 2 层 · 各个项目的资料与经验</strong>
            <span>当场记下</span>
          </div>
          <div class="diagram-node">
            <strong>第 3 层 · 本地备份随时可撤销</strong>
            <span>一秒恢复</span>
          </div>
        </div>
        <div class="diagram-header">
          <span>换什么 AI 都记得我</span>
          <span>不用当传话筒</span>
        </div>
      `;
    }
    if (type === "pipeline") {
      return `
        <div class="diagram-header">
          <span>简单好用的 AI 流水线</span>
          <span>两天看真数据</span>
        </div>
        <div class="diagram-body">
          <div class="diagram-node">
            <strong>翻评论区 → 找大家真烦的事</strong>
            <span>不靠瞎猜</span>
          </div>
          <div class="diagram-node is-highlight">
            <strong>晚上 AI 写稿配图 → 自己先检查</strong>
            <span>自动干完</span>
          </div>
          <div class="diagram-node">
            <strong>白天手机发出去 → 两天后看数据改</strong>
            <span>越改越准</span>
          </div>
        </div>
        <div class="diagram-header">
          <span>300 万营收 · 130 万利润底座</span>
          <span>只讲方法不露店</span>
        </div>
      `;
    }
    if (type === "munger") {
      return `
        <div class="diagram-header">
          <span>遇事想清楚的 4 步</span>
          <span>简单管用</span>
        </div>
        <div class="diagram-body">
          <div class="diagram-node">
            <strong>第 1 步 · 先分清真假</strong>
            <span>别靠瞎猜</span>
          </div>
          <div class="diagram-node">
            <strong>第 2 步 · 看清大家图什么</strong>
            <span>找真重点</span>
          </div>
          <div class="diagram-node is-highlight">
            <strong>第 3 步 · 反过来挑自己毛病</strong>
            <span>防踩大坑</span>
          </div>
          <div class="diagram-node">
            <strong>第 4 步 · 先迈一小步试试</strong>
            <span>错了能退</span>
          </div>
        </div>
      `;
    }
    return `
      <div class="diagram-header">
        <span>苹果电脑极简提词器</span>
        <span>当晚就做好</span>
      </div>
      <div class="diagram-body">
        <div class="diagram-node is-highlight">
          <strong>紧贴摄像头 · 全文和关键词秒切</strong>
          <span>按快捷键</span>
        </div>
        <div class="diagram-node">
          <strong>跟演示画面错开 · 录屏不穿帮</strong>
          <span>干净省心</span>
        </div>
        <div class="diagram-node">
          <strong>自己嫌麻烦 → 当晚就做出能用版</strong>
          <span>先自己用顺</span>
        </div>
      </div>
      <div class="diagram-header">
        <span>有小麻烦就自己造工具</span>
        <span>谬误实验室</span>
      </div>
    `;
  }

  /* ========================================================================
     Social Channels Grid (公众号 / 抖音 / 推特 X)
     ======================================================================== */

  function renderSocialCards() {
    return `
      <div class="social-cards-grid">
        ${DATA.socials
          .map((s) => {
            const openBtn =
              s.url && !s.needsFill
                ? `<a class="chip-btn" href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">前往查看 ↗</a>`
                : s.needsFill
                ? `<a class="chip-btn" href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">打开 X（待换专属链接） ↗</a>`
                : "";
            const copyBtn = s.copyValue
              ? `<button class="chip-btn" type="button" data-copy="${escapeHtml(
                  s.copyValue
                )}" data-copy-msg="已复制${escapeHtml(s.platform)}：${escapeHtml(
                  s.copyValue
                )}">${escapeHtml(s.copyLabel)}</button>`
              : "";
            return `
              <article class="social-card">
                <div>
                  <div class="social-top">
                    <span class="social-platform">${escapeHtml(s.platform)}</span>
                    <span class="social-badge">${escapeHtml(s.badge)}</span>
                  </div>
                  <h3 class="social-name">${escapeHtml(s.name)}</h3>
                  <div class="social-handle">${escapeHtml(s.handle)}</div>
                  ${
                    s.subHandle
                      ? `<div class="social-handle" style="margin-top:2px;">${escapeHtml(
                          s.subHandle
                        )}</div>`
                      : ""
                  }
                  <p class="social-desc" style="margin-top:12px;">${escapeHtml(s.desc)}</p>
                </div>
                <div class="social-actions">
                  ${copyBtn}
                  ${openBtn}
                </div>
              </article>
            `;
          })
          .join("")}
      </div>
    `;
  }

  /* ========================================================================
     Page Views
     ======================================================================== */

  function renderHome() {
    const activeSliceObj =
      DATA.slices.find((s) => s.id === state.activeSlice) || DATA.slices[0];

    return `
      <section class="section-band is-hero">
        ${renderHeroAtmosphere()}
        <div class="hero-grid">
          <div>
            <h1 class="hero-title">
              ${escapeHtml(DATA.hero.line1)}<br/>
              ${escapeHtml(DATA.hero.line2Prefix)}<span class="hero-highlight">${escapeHtml(
      DATA.hero.line2Highlight
    )}<svg class="hero-underline" viewBox="0 0 210 18" preserveAspectRatio="none" aria-hidden="true">
                <path class="underline-path" d="M4 13 C 54 6, 148 5, 206 11" />
              </svg></span>${escapeHtml(DATA.hero.line2Suffix)}
            </h1>
            <div class="hero-copy">
              ${DATA.hero.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
            </div>
            <div class="hero-actions">
              <div class="btn-pill-group">
                <button class="btn-pill-outline" type="button" data-go="work">
                  ${escapeHtml(DATA.hero.primaryCta)}
                </button>
                <button class="btn-circle-icon" type="button" data-go="work" aria-label="进入项目页">
                  ↗
                </button>
              </div>
              <button class="link-accent" type="button" data-go="lab">
                ${escapeHtml(DATA.hero.secondaryCta)} →
              </button>
            </div>
          </div>
          <div>${renderPortraitCard(false)}</div>
        </div>

        <div class="metrics-strip" aria-label="小红书电商与 AI 实战成绩">
          ${DATA.hero.metrics
            .map(
              (m) => `
                <div class="metric-cell">
                  <span class="metric-value">${escapeHtml(m.value)}</span>
                  <span class="metric-label">${escapeHtml(m.label)}</span>
                </div>
              `
            )
            .join("")}
        </div>
      </section>

      <section class="section-band">
        <div class="section-head">
          <div class="section-title-wrap">
            <h2 class="section-title">我在做的三件事</h2>
          </div>
          <button class="section-action" type="button" data-go="about">关于我 →</button>
        </div>

        <div class="pillars-grid">
          ${DATA.pillars
            .map(
              (p) => `
                <button class="pillar-card ${p.accent === "blue" ? "is-blue" : ""}" type="button" data-go="${escapeHtml(
                p.route
              )}">
                  <div>
                    <div class="pillar-meta">
                      <span class="pillar-num">${escapeHtml(p.index)}</span>
                      <span>${escapeHtml(p.tag)}</span>
                    </div>
                    <h3 class="pillar-title">${escapeHtml(p.title)}</h3>
                    <p class="pillar-desc">${escapeHtml(p.desc)}</p>
                  </div>
                  <span class="pillar-cta">${escapeHtml(p.cta)} ↗</span>
                </button>
              `
            )
            .join("")}
        </div>

        <div class="exploring-block">
          <div class="section-head" style="margin-bottom:18px;">
            <div class="section-title-wrap">
              <h2 class="section-title" style="font-size:1.45rem;">最近在琢磨的事</h2>
            </div>
            <button class="section-action" type="button" data-go="lab">进实验室看看 ↗</button>
          </div>
          <div class="exploring-list">
            ${DATA.exploring
              .map(
                (item) => `
                  <button class="exploring-row" type="button" data-go="${escapeHtml(item.route)}">
                    <span class="exploring-name" style="font-family:var(--font-sans);font-weight:500;">${escapeHtml(item.name)}</span>
                    <span class="exploring-summary">${escapeHtml(item.summary)}</span>
                    <span class="exploring-arrow">↗</span>
                  </button>
                `
              )
              .join("")}
          </div>
        </div>
      </section>

      <section class="section-band">
        <div class="section-head">
          <div>
            <h2 class="section-title">我平时怎么做、怎么想</h2>
            <p class="section-sub">挑了 4 个最真实的片段，点下面的标签切换着看，都是我平时记下的大白话。</p>
          </div>
          <div class="tabs-bar" role="tablist" aria-label="项目与思考切片切换">
            ${DATA.slices
              .map(
                (s) => `
                  <button
                    class="tab-btn ${s.id === activeSliceObj.id ? "is-active" : ""}"
                    role="tab"
                    aria-selected="${s.id === activeSliceObj.id}"
                    type="button"
                    data-slice="${escapeHtml(s.id)}"
                  >${escapeHtml(s.tab)}</button>
                `
              )
              .join("")}
          </div>
        </div>

        <div class="slice-card">
          <div class="slice-visual">
            ${renderSliceVisual(activeSliceObj.visualType)}
          </div>
          <div>
            <div class="slice-caption">${escapeHtml(activeSliceObj.caption)}</div>
            <blockquote class="slice-quote">${escapeHtml(activeSliceObj.quote)}</blockquote>
            <p class="slice-body">${escapeHtml(activeSliceObj.body)}</p>
            <p class="slice-note">${escapeHtml(activeSliceObj.note)}</p>
            ${
              activeSliceObj.articleId
                ? `<button class="slice-link" type="button" data-article="${escapeHtml(
                    activeSliceObj.articleId
                  )}">${escapeHtml(activeSliceObj.ctaText)} ↗</button>`
                : `<button class="slice-link" type="button" data-go="${escapeHtml(
                    activeSliceObj.route || "work"
                  )}">${escapeHtml(activeSliceObj.ctaText)} ↗</button>`
            }
          </div>
        </div>
      </section>

      <section class="section-band">
        <div class="section-head">
          <div>
            <h2 class="section-title">我现在在做的 ${DATA.projects.length} 件事</h2>
            <p class="section-sub">从做了三年的小红书电商出发，升级多 AI 分工中台、顺手做实战小工具、做全渠道 AI 自媒体，并探索 2027 实战群与企业 Agent 落地。</p>
          </div>
          <button class="section-action" type="button" data-go="work">看完整细节 →</button>
        </div>

        <div class="project-index-list">
          ${DATA.projects
            .map(
              (proj) => `
                <button class="project-row" type="button" data-go="work">
                  <span class="project-num">${escapeHtml(proj.index)}</span>
                  <div>
                    <div class="project-heading">
                      <h3 class="project-name">${escapeHtml(proj.name)}</h3>
                      <span class="project-role">${escapeHtml(proj.role)}</span>
                    </div>
                    <p class="project-summary">${escapeHtml(proj.summary)}</p>
                  </div>
                  <div class="project-right">
                    <span class="project-metric">${escapeHtml(proj.metric)}</span>
                    <span class="row-circle">↗</span>
                  </div>
                </button>
              `
            )
            .join("")}
        </div>
      </section>

      <section class="section-band">
        <div class="section-head">
          <div>
            <div class="section-title-wrap">
              <h2 class="section-title">陪跑服务、终身会员 & 2027 AI 交流群</h2>
            </div>
            <p class="section-sub">把我亲手试过、真管用的几套办法直接搬到你的生意里，想细聊或想进群，直接加我微信就行。</p>
          </div>
          <button class="section-action" type="button" data-go="collab">看全部服务细节 →</button>
        </div>

        <div class="services-grid">
          ${DATA.collab.services
            .map(
              (s) => `
                <article class="service-card ${s.highlight ? "is-featured" : ""}">
                  <div>
                    <div class="service-top">
                      <span class="pillar-num">${escapeHtml(s.index)}</span>
                      <span class="service-badge ${s.highlight ? "is-hot" : ""}">${escapeHtml(s.badge)}</span>
                    </div>
                    <h3 class="service-title">${escapeHtml(s.title)}</h3>
                    <p class="service-summary">${escapeHtml(s.summary)}</p>
                  </div>
                  <div class="service-footer">
                    <span class="service-meta-line">${escapeHtml(s.priceNote)}</span>
                    <button
                      class="service-link-btn"
                      type="button"
                      data-go="contact"
                      data-go-topic="${escapeHtml(s.topic)}"
                    >咨询此服务 →</button>
                  </div>
                </article>
              `
            )
            .join("")}
        </div>

        <div class="home-membership-strip">
          <div class="home-membership-left">
            <div class="pillar-meta" style="margin-bottom:8px;">
              <span class="pillar-num">${escapeHtml(DATA.collab.membership.index)}</span>
              <span>${escapeHtml(DATA.collab.membership.tag)}</span>
              <span class="service-badge is-hot">${escapeHtml(DATA.collab.membership.badge)}</span>
            </div>
            <h3 class="home-membership-title">${escapeHtml(DATA.collab.membership.title)}</h3>
            <p class="home-membership-desc">${escapeHtml(DATA.collab.membership.summary)}</p>
          </div>
          <div class="home-membership-right">
            <div class="membership-price-block">
              <span class="membership-price">${escapeHtml(DATA.collab.membership.price)}</span>
              <span class="membership-unit">${escapeHtml(DATA.collab.membership.priceUnit)}</span>
            </div>
            <div class="home-membership-actions">
              <button
                class="btn-solid-primary"
                type="button"
                data-go="contact"
                data-go-topic="${escapeHtml(DATA.collab.membership.topic)}"
              >咨询终身会员 →</button>
              <button class="chip-btn" type="button" data-go="collab">看完整权益</button>
            </div>
          </div>
        </div>

        ${
          DATA.collab.community
            ? `
              <div class="community-strip">
                <div>
                  <div class="pillar-meta" style="margin-bottom:8px;">
                    <span class="pillar-num">${escapeHtml(DATA.collab.community.index)}</span>
                    <span>${escapeHtml(DATA.collab.community.tag)}</span>
                    <span class="service-badge">${escapeHtml(DATA.collab.community.badge)}</span>
                  </div>
                  <h3 class="home-membership-title" style="font-size:21px;">${escapeHtml(
                    DATA.collab.community.title
                  )}</h3>
                  <p class="home-membership-desc">${escapeHtml(DATA.collab.community.summary)}</p>
                </div>
                <div class="home-membership-actions">
                  <button
                    class="btn-pill-outline"
                    type="button"
                    data-copy="${escapeHtml(DATA.meta.wechatId)}"
                    data-copy-msg="已复制微信号 zengZKJ，添加请备注「2027AI」"
                  >加微信备注「2027AI」入群</button>
                  <button
                    class="chip-btn"
                    type="button"
                    data-go="contact"
                    data-go-topic="${escapeHtml(DATA.collab.community.topic)}"
                  >了解入群方式 →</button>
                </div>
              </div>
            `
            : ""
        }
      </section>

      <section class="section-band is-compact">
        <div class="section-head">
          <div>
            <h2 class="section-title">在这些地方找到我</h2>
            <p class="section-sub">个人微信直接聊服务与合作，公众号写深度复盘，抖音真人出镜聊实战，X 留一句话判断与日常观察。</p>
          </div>
          <button class="section-action" type="button" data-go="contact">直接留言 →</button>
        </div>
        ${renderSocialCards()}
      </section>

      <section class="section-band is-compact">
        <div class="cta-banner">
          <div>
            <h2>想把这套 AI 系统落到你的业务里？</h2>
            <p>三大 1 对 1 陪跑服务（内容获客工作台 / 超级 AI 助理 / AI 原生小红书内容电商包跑通）及终身服务会员（¥14,760）均开放沟通，欢迎加微信 zengZKJ 或留言聊聊现状。</p>
          </div>
          <div class="btn-pill-group">
            <button class="btn-pill-outline" type="button" data-go="contact">立即预约咨询</button>
            <button class="btn-circle-icon" type="button" data-go="contact" aria-label="前往联系我">→</button>
          </div>
        </div>
      </section>
    `;
  }

  function renderWork() {
    return `
      <section class="section-band is-compact">
        <h1 class="page-hero-title">正在做的项目</h1>
        <p class="page-hero-desc">
          不讲虚的商业宏图，这里只放我当下真正在跑、每天用现实数据校验的 ${DATA.projects.length} 条主线。对外完整分享思路、系统结构和踩坑经验，具体在营品类与店铺保持脱敏。
        </p>
        <div class="metrics-strip" style="margin-top:32px;">
          ${DATA.hero.metrics
            .map(
              (m) => `
                <div class="metric-cell">
                  <span class="metric-value">${escapeHtml(m.value)}</span>
                  <span class="metric-label">${escapeHtml(m.label)}</span>
                </div>
              `
            )
            .join("")}
        </div>
      </section>

      <section class="section-band">
        <div class="work-detail-stack">
          ${DATA.projects
            .map(
              (p) => `
                <article class="work-detail-card">
                  <div class="lab-tool-head">
                    <div>
                      <div class="pillar-meta" style="margin-bottom:8px;">
                        <span class="pillar-num">${escapeHtml(p.index)}</span>
                        <span>${escapeHtml(p.role)}</span>
                      </div>
                      <h2 class="lab-tool-name" style="font-size:25px;">${escapeHtml(p.name)}</h2>
                    </div>
                    <span class="social-badge">${escapeHtml(p.status)} · ${escapeHtml(p.metric)}</span>
                  </div>
                  <p class="slice-body" style="margin-top:12px;">${escapeHtml(p.details.background)}</p>
                  <ul class="work-bullets">
                    ${p.details.approach.map((line) => `<li>${escapeHtml(line)}</li>`).join("")}
                  </ul>
                  <div class="boundary-note">${escapeHtml(p.details.boundary)}</div>
                </article>
              `
            )
            .join("")}
        </div>
      </section>
    `;
  }

  function renderLab() {
    return `
      <section class="section-band is-compact">
        <h1 class="page-hero-title">我的 AI 小实验</h1>
        <p class="page-hero-desc">
          平时干活嫌麻烦，顺手让 AI 做出来的小工具和小实验。有的我已经天天离不开，有的还在边用边改。
        </p>
      </section>

      <section class="section-band">
        <div class="section-head">
          <div class="section-title-wrap">
            <h2 class="section-title">最近在琢磨的 3 件事</h2>
          </div>
        </div>
        <div class="lab-explore-grid">
          ${DATA.exploring
            .map(
              (e, idx) => `
                <article class="lab-explore-card">
                  <div class="pillar-meta" style="justify-content:space-between;">
                    <span class="pillar-num">0${idx + 1}</span>
                    <span>${escapeHtml(e.label)}</span>
                  </div>
                  <h3 class="pillar-title" style="font-size:18px;">${escapeHtml(
                    e.name
                  )}</h3>
                  <p class="pillar-desc" style="margin-bottom:0;">${escapeHtml(e.detail)}</p>
                </article>
              `
            )
            .join("")}
        </div>
      </section>

      <section class="section-band">
        <div class="section-head">
          <div class="section-title-wrap">
            <h2 class="section-title">我自己做出来的小工具</h2>
          </div>
        </div>
        <div class="lab-tool-stack">
          ${DATA.labTools
            .map(
              (t) => `
                <article class="lab-tool-card">
                  <div class="lab-tool-head">
                    <div>
                      <span class="social-platform">${escapeHtml(t.tag)}</span>
                      <h3 class="lab-tool-name" style="margin-top:4px;">${escapeHtml(t.name)}</h3>
                    </div>
                    <span class="social-badge">${escapeHtml(t.status)}</span>
                  </div>
                  <p class="slice-body" style="margin:0;">${escapeHtml(t.desc)}</p>
                  <div class="lab-caps-grid">
                    ${t.capabilities
                      .map(
                        (c) => `
                          <div class="lab-cap-box">
                            <h4>${escapeHtml(c.title)}</h4>
                            <p>${escapeHtml(c.text)}</p>
                          </div>
                        `
                      )
                      .join("")}
                  </div>
                </article>
              `
            )
            .join("")}
        </div>
      </section>
    `;
  }

  function renderNotes() {
    const categories = ["全部", "用 AI 干活", "怎么想问题", "平时随笔"];
    const featured = DATA.articles.filter((a) => a.featured);
    const filtered =
      state.activeCategory === "全部"
        ? DATA.articles
        : DATA.articles.filter((a) => a.category === state.activeCategory);

    return `
      <section class="section-band is-compact">
        <h1 class="page-hero-title">我写的文章和随笔</h1>
        <p class="page-hero-desc">
          写的都是我平时怎么用 AI 干活、怎么想清楚问题，还有踩过的真实大坑。点任意一篇就能直接在这里读完。
        </p>
      </section>

      <section class="section-band">
        <div class="section-head">
          <div class="section-title-wrap">
            <h2 class="section-title">最推荐先看这 3 篇</h2>
          </div>
          <span class="section-en">点卡片就能直接读</span>
        </div>
        <div class="featured-articles-grid">
          ${featured
            .map(
              (a) => `
                <button class="article-card" type="button" data-article="${escapeHtml(a.id)}">
                  <div>
                    <div class="article-meta-row">
                      <span class="article-cat">${escapeHtml(a.category)}</span>
                      <span>${escapeHtml(a.date)}</span>
                    </div>
                    <h3>${escapeHtml(a.title)}</h3>
                    <p>${escapeHtml(a.excerpt)}</p>
                  </div>
                  <div class="article-meta-row" style="margin-bottom:0;">
                    <span>${escapeHtml(a.channel)}</span>
                    <span style="color:var(--text);">阅读全文 ↗</span>
                  </div>
                </button>
              `
            )
            .join("")}
        </div>
      </section>

      <section class="section-band">
        <div class="section-head">
          <div class="section-title-wrap">
            <h2 class="section-title">全部记录</h2>
          </div>
          <div class="tabs-bar" role="tablist" aria-label="文章分类筛选">
            ${categories
              .map(
                (c) => `
                  <button
                    class="tab-btn ${state.activeCategory === c ? "is-active" : ""}"
                    type="button"
                    data-cat="${escapeHtml(c)}"
                  >${escapeHtml(c)}</button>
                `
              )
              .join("")}
          </div>
        </div>

        <div class="article-list">
          ${filtered
            .map(
              (a) => `
                <button class="article-list-row" type="button" data-article="${escapeHtml(a.id)}">
                  <div>
                    <div class="pillar-meta" style="margin-bottom:6px;">
                      <span class="pillar-num">${escapeHtml(a.category)}</span>
                      <span>${escapeHtml(a.date)}</span>
                      <span>${escapeHtml(a.channel)}</span>
                    </div>
                    <h3 class="pillar-title" style="margin:0 0 6px;font-size:19px;">${escapeHtml(
                      a.title
                    )}</h3>
                    <p class="pillar-desc" style="margin:0;">${escapeHtml(a.excerpt)}</p>
                  </div>
                  <span class="row-circle">↗</span>
                </button>
              `
            )
            .join("")}
        </div>
      </section>
    `;
  }

  function renderCollab() {
    const m = DATA.collab.membership;
    return `
      <section class="section-band is-compact">
        <h1 class="page-hero-title">陪跑服务与终身会员</h1>
        <p class="page-hero-desc">${escapeHtml(DATA.collab.intro)}</p>
      </section>

      <section class="section-band">
        <div class="section-head">
          <div class="section-title-wrap">
            <h2 class="section-title">三大 1 对 1 陪跑服务</h2>
          </div>
          <button
            class="section-action"
            type="button"
            data-copy="${escapeHtml(DATA.meta.wechatId)}"
            data-copy-msg="已复制微信号：${escapeHtml(DATA.meta.wechatId)}"
          >复制微信 ${escapeHtml(DATA.meta.wechatId)} →</button>
        </div>

        <div class="services-grid">
          ${DATA.collab.services
            .map(
              (s) => `
                <article class="service-card ${s.highlight ? "is-featured" : ""}">
                  <div>
                    <div class="service-top">
                      <div class="pillar-meta" style="margin-bottom:0;">
                        <span class="pillar-num">${escapeHtml(s.index)}</span>
                        <span>${escapeHtml(s.tag)}</span>
                      </div>
                      <span class="service-badge ${s.highlight ? "is-hot" : ""}">${escapeHtml(s.badge)}</span>
                    </div>
                    <h3 class="service-title">${escapeHtml(s.title)}</h3>
                    <p class="service-summary">${escapeHtml(s.summary)}</p>
                    <ul class="service-bullets">
                      ${s.deliverables.map((d) => `<li>${escapeHtml(d)}</li>`).join("")}
                    </ul>
                  </div>
                  <div class="service-footer">
                    <span class="service-meta-line">${escapeHtml(s.priceNote)}</span>
                    <div class="service-actions">
                      <button
                        class="btn-solid-primary service-cta-sm"
                        type="button"
                        data-go="contact"
                        data-go-topic="${escapeHtml(s.topic)}"
                      >咨询此陪跑 →</button>
                      <button
                        class="chip-btn"
                        type="button"
                        data-copy="${escapeHtml(DATA.meta.wechatId)}"
                        data-copy-msg="已复制微信号：${escapeHtml(DATA.meta.wechatId)}"
                      >复制微信</button>
                    </div>
                  </div>
                </article>
              `
            )
            .join("")}
        </div>
      </section>

      <section class="section-band">
        <div class="section-head">
          <div class="section-title-wrap">
            <h2 class="section-title">旗舰方案 · 终身服务会员</h2>
          </div>
        </div>

        <article class="membership-card">
          <div class="membership-main">
            <div class="pillar-meta" style="margin-bottom:14px;">
              <span class="pillar-num">${escapeHtml(m.index)}</span>
              <span>${escapeHtml(m.tag)}</span>
              <span class="service-badge is-hot">${escapeHtml(m.badge)}</span>
            </div>
            <h3 class="membership-title">${escapeHtml(m.title)}</h3>
            <p class="membership-summary">${escapeHtml(m.summary)}</p>
            <ul class="fit-list membership-perks">
              ${m.perks
                .map((perk) => `<li><span class="fit-dot"></span><span>${escapeHtml(perk)}</span></li>`)
                .join("")}
            </ul>
          </div>

          <div class="membership-aside">
            <div class="membership-price-label">会员费用</div>
            <div class="membership-price is-large">${escapeHtml(m.price)}</div>
            <div class="membership-unit">${escapeHtml(m.priceUnit)}</div>
            <p class="membership-note">加入前先加微信 1 对 1 沟通确认你的业务阶段与目标，双方同频再开始。</p>
            <div class="membership-aside-actions">
              <button
                class="btn-solid-primary"
                style="width:100%;justify-content:center;"
                type="button"
                data-go="contact"
                data-go-topic="${escapeHtml(m.topic)}"
              >预约咨询终身会员 →</button>
              <button
                class="chip-btn"
                style="width:100%;justify-content:center;"
                type="button"
                data-copy="${escapeHtml(DATA.meta.wechatId)}"
                data-copy-msg="已复制微信号：${escapeHtml(DATA.meta.wechatId)}"
              >复制微信 ${escapeHtml(DATA.meta.wechatId)}</button>
            </div>
          </div>
        </article>
      </section>

      ${
        DATA.collab.community
          ? `
            <section class="section-band">
              <div class="section-head">
                <div class="section-title-wrap">
                  <h2 class="section-title">2027 AI 交流群</h2>
                </div>
              </div>
              <article class="community-strip" style="margin-top:0;">
                <div style="max-width:680px;">
                  <div class="pillar-meta" style="margin-bottom:10px;">
                    <span class="pillar-num">${escapeHtml(DATA.collab.community.index)}</span>
                    <span>${escapeHtml(DATA.collab.community.tag)}</span>
                  </div>
                  <h3 class="home-membership-title">${escapeHtml(DATA.collab.community.title)}</h3>
                  <p class="home-membership-desc">${escapeHtml(DATA.collab.community.summary)}</p>
                  <ul class="fit-list" style="margin-top:14px;">
                    ${DATA.collab.community.highlights
                      .map((h) => `<li><span class="fit-dot"></span><span>${escapeHtml(h)}</span></li>`)
                      .join("")}
                  </ul>
                </div>
                <div class="membership-aside-actions" style="min-width:220px;">
                  <button
                    class="btn-solid-primary"
                    style="justify-content:center;"
                    type="button"
                    data-copy="${escapeHtml(DATA.meta.wechatId)}"
                    data-copy-msg="已复制微信号 zengZKJ，添加请备注「2027AI」"
                  >复制微信 zengZKJ 入群</button>
                  <div style="font-family:var(--font-mono);font-size:12px;color:var(--text-muted);text-align:center;">
                    ${escapeHtml(DATA.collab.community.joinHint)}
                  </div>
                </div>
              </article>
            </section>
          `
          : ""
      }

      <section class="section-band">
        <div class="section-head">
          <div class="section-title-wrap">
            <h2 class="section-title">我做事的三条底线</h2>
          </div>
        </div>
        <div class="pillars-grid">
          ${DATA.collab.principles
            .map(
              (p) => `
                <div class="pillar-card" style="cursor:default;min-height:180px;">
                  <div>
                    <div class="pillar-meta"><span class="pillar-num">${escapeHtml(p.index)}</span></div>
                    <h3 class="pillar-title">${escapeHtml(p.title)}</h3>
                    <p class="pillar-desc" style="margin-bottom:0;">${escapeHtml(p.desc)}</p>
                  </div>
                </div>
              `
            )
            .join("")}
        </div>
      </section>

      <section class="section-band">
        <div class="two-col-grid">
          <div class="lab-explore-card">
            <h3 class="pillar-title">适合找我</h3>
            <ul class="fit-list">
              ${DATA.collab.fit
                .map((item) => `<li><span class="fit-dot"></span><span>${escapeHtml(item)}</span></li>`)
                .join("")}
            </ul>
          </div>
          <div class="lab-explore-card">
            <h3 class="pillar-title">不太适合</h3>
            <ul class="fit-list">
              ${DATA.collab.notFit
                .map(
                  (item) =>
                    `<li><span class="fit-dot is-muted"></span><span>${escapeHtml(item)}</span></li>`
                )
                .join("")}
            </ul>
          </div>
        </div>
      </section>
    `;
  }

  function renderAbout() {
    return `
      <section class="section-band">
        <div class="about-grid">
          <div class="about-copy">
            <h1 class="page-hero-title" style="margin-bottom:26px;">${escapeHtml(
              DATA.about.greeting
            )}</h1>
            ${DATA.about.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
          </div>
          <div>${renderPortraitCard(true)}</div>
        </div>
      </section>

      <section class="section-band">
        <div class="section-head">
          <div class="section-title-wrap">
            <h2 class="section-title">我一直很好奇的 3 个问题</h2>
          </div>
        </div>
        <div class="pillars-grid">
          ${DATA.about.curiosities
            .map(
              (c, idx) => `
                <article class="lab-explore-card">
                  <div class="pillar-meta"><span class="pillar-num">Q0${idx + 1}</span></div>
                  <h3 class="pillar-title" style="font-size:18px;line-height:1.45;">${escapeHtml(
                    c.title
                  )}</h3>
                  <p class="pillar-desc" style="margin-bottom:0;">${escapeHtml(c.desc)}</p>
                </article>
              `
            )
            .join("")}
        </div>
      </section>

      <section class="section-band">
        <div class="section-head">
          <div class="section-title-wrap">
            <h2 class="section-title">这几年走过来的路</h2>
          </div>
        </div>
        <div class="timeline-list">
          ${DATA.about.timeline
            .map(
              (t) => `
                <div class="timeline-row">
                  <div class="timeline-period">${escapeHtml(t.period)}</div>
                  <div>
                    <h3 class="pillar-title" style="margin:0 0 6px;font-size:18px;">${escapeHtml(
                      t.title
                    )}</h3>
                    <p class="pillar-desc" style="margin:0;">${escapeHtml(t.desc)}</p>
                  </div>
                </div>
              `
            )
            .join("")}
        </div>
      </section>
    `;
  }

  function renderContact() {
    const douyin = DATA.socials.find((s) => s.id === "douyin");
    return `
      <section class="section-band is-compact">
        <h1 class="page-hero-title">联系我</h1>
        <p class="page-hero-desc">${escapeHtml(DATA.contact.intro)}</p>
      </section>

      <section class="section-band">
        <div class="contact-grid">
          <form class="contact-panel" id="contact-form">
            <div class="field-label">想聊哪件事？</div>
            <div class="topic-pills" role="radiogroup" aria-label="留言主题">
              ${DATA.contact.topics
                .map(
                  (t) => `
                    <button
                      type="button"
                      class="topic-pill ${state.selectedTopic === t ? "is-selected" : ""}"
                      data-topic="${escapeHtml(t)}"
                    >${escapeHtml(t)}</button>
                  `
                )
                .join("")}
            </div>

            <div class="form-row-2">
              <div>
                <label class="field-label" for="c-name">怎么称呼你（选填）</label>
                <input class="field-input" id="c-name" name="name" type="text" placeholder="你的名字或昵称" />
              </div>
              <div>
                <label class="field-label" for="c-contact">联系方式（必填）*</label>
                <input class="field-input" id="c-contact" name="contact" type="text" required placeholder="微信号 / 抖音号 / 邮箱" />
              </div>
            </div>

            <div>
              <label class="field-label" for="c-msg">想聊的事（必填）*</label>
              <textarea class="field-textarea" id="c-msg" name="message" required placeholder="简单说说你正在做的事情、卡在哪里，或者希望一起讨论的想法"></textarea>
            </div>

            <div class="contact-submit-row">
              <button class="btn-solid-primary" type="submit">生成留言并复制</button>
              <span style="font-size:13px;color:var(--text-muted);">
                或直接加微信 <code>zengZKJ</code>（请备注来意）
              </span>
            </div>

            <div class="form-feedback" id="form-feedback" aria-live="polite"></div>
          </form>

          <div class="sidebar-stack">
            <div class="sidebar-card">
              <h3>个人微信 · zengZKJ</h3>
              <p>合作交流、AI 助理与工作流探讨可直接加微信，添加时请简单备注你的名字和想聊的事。</p>
              <button class="chip-btn" type="button" data-copy="zengZKJ" data-copy-msg="已复制微信号：zengZKJ">
                复制微信号 zengZKJ
              </button>
            </div>

            <div class="sidebar-card">
              <h3>公众号 · 谬误u</h3>
              <p>深度复盘、超级 AI 助理架构和实战长文优先发在公众号。后台回复「助理」可领四层架构与每日复盘清单。</p>
              <button class="chip-btn" type="button" data-copy="谬误u" data-copy-msg="已复制公众号名：谬误u">
                复制公众号名「谬误u」
              </button>
            </div>

            <div class="sidebar-card">
              <h3>抖音 · 谬误.AI</h3>
              <p>主力号 <code>80975500070</code>（同步号 <code>.谬误ai</code> / <code>90996048966</code>），真人出镜分享真实踩坑与 AI 实操。</p>
              <div style="display:flex;flex-wrap:wrap;gap:8px;">
                <button class="chip-btn" type="button" data-copy="80975500070" data-copy-msg="已复制抖音号：80975500070">
                  复制抖音号
                </button>
                ${
                  douyin && douyin.url
                    ? `<a class="chip-btn" href="${escapeHtml(
                        douyin.url
                      )}" target="_blank" rel="noopener noreferrer">看代表视频 ↗</a>`
                    : ""
                }
              </div>
            </div>

            <div class="sidebar-card">
              <h3>X (Twitter) · @miuwu2304</h3>
              <p>同步记录短思考、AI 工具实验和出海观察。</p>
              <a class="chip-btn" href="https://x.com/miuwu2304" target="_blank" rel="noopener noreferrer">前往 @miuwu2304 ↗</a>
            </div>
          </div>
        </div>
      </section>

      <section class="section-band is-compact">
        ${renderSocialCards()}
      </section>
    `;
  }

  /* ========================================================================
     Article Modal Reader
     ======================================================================== */

  function ensureFallbackBackdrop() {
    let bd = document.getElementById("dialog-fallback-backdrop");
    if (!bd) {
      bd = document.createElement("div");
      bd.id = "dialog-fallback-backdrop";
      bd.className = "dialog-fallback-backdrop";
      bd.addEventListener("click", closeDialog);
      document.body.appendChild(bd);
    }
    return bd;
  }

  function closeDialog() {
    const dialog = document.getElementById("reader-dialog");
    if (!dialog) return;
    if (typeof dialog.close === "function" && dialog.open) {
      dialog.close();
    }
    dialog.classList.remove("is-fallback-open");
    const bd = document.getElementById("dialog-fallback-backdrop");
    if (bd) bd.classList.remove("is-open");
  }

  function openArticle(articleId) {
    const article = DATA.articles.find((a) => a.id === articleId);
    const dialog = document.getElementById("reader-dialog");
    if (!article || !dialog) return;

    document.getElementById("dialog-meta").textContent =
      `${article.category} · ${article.date} · ${article.channel}`;
    document.getElementById("dialog-content").innerHTML = `
      <h2>${escapeHtml(article.title)}</h2>
      ${article.content
        .map((para) =>
          /^【.+】$/.test(para.trim())
            ? `<h3 class="dialog-subhead">${escapeHtml(para.trim().slice(1, -1))}</h3>`
            : `<p>${escapeHtml(para)}</p>`
        )
        .join("")}
      <div class="boundary-note" style="margin-top:24px;">
        更多实战复盘与后续更新同步发布在 公众号「谬误u」、抖音「谬误.AI」与 X。
      </div>
    `;
    if (typeof dialog.showModal === "function") {
      try {
        dialog.showModal();
        return;
      } catch (_) {}
    }
    ensureFallbackBackdrop().classList.add("is-open");
    dialog.classList.add("is-fallback-open");
  }

  /* ========================================================================
     Render & Event Binding
     ======================================================================== */

  function render() {
    closeDialog();
    const main = document.getElementById("app-main");
    if (!main) return;

    const views = {
      "": renderHome,
      work: renderWork,
      lab: renderLab,
      notes: renderNotes,
      collab: renderCollab,
      about: renderAbout,
      contact: renderContact,
    };

    const fn = views[state.route] || renderHome;
    main.innerHTML = fn();
    renderNavState();

    const titleMap = {
      "": `${DATA.meta.name} · ${DATA.meta.englishName}`,
      work: `项目 · ${DATA.meta.name}`,
      lab: `实验室 · ${DATA.meta.name}`,
      notes: `文章 · ${DATA.meta.name}`,
      collab: `服务与陪跑 · ${DATA.meta.name}`,
      about: `关于 · ${DATA.meta.name}`,
      contact: `联系我 · ${DATA.meta.name}`,
    };
    document.title = titleMap[state.route] || titleMap[""];

    bindDynamicEvents();
  }

  function bindDynamicEvents() {
    document.querySelectorAll("[data-go]").forEach((el) => {
      el.addEventListener("click", () =>
        navigate(el.dataset.go, el.dataset.goTopic ? { topic: el.dataset.goTopic } : undefined)
      );
    });

    document.querySelectorAll("[data-slice]").forEach((el) => {
      el.addEventListener("click", () => {
        state.activeSlice = el.dataset.slice;
        render();
      });
    });

    document.querySelectorAll("[data-cat]").forEach((el) => {
      el.addEventListener("click", () => {
        state.activeCategory = el.dataset.cat;
        render();
      });
    });

    document.querySelectorAll("[data-article]").forEach((el) => {
      el.addEventListener("click", () => openArticle(el.dataset.article));
    });

    document.querySelectorAll("[data-copy]").forEach((el) => {
      el.addEventListener("click", () =>
        copyText(el.dataset.copy, el.dataset.copyMsg)
      );
    });

    document.querySelectorAll("[data-topic]").forEach((el) => {
      el.addEventListener("click", () => {
        state.selectedTopic = el.dataset.topic;
        document.querySelectorAll("[data-topic]").forEach((b) => {
          b.classList.toggle("is-selected", b.dataset.topic === state.selectedTopic);
        });
      });
    });

    document.querySelectorAll("[data-portrait-input]").forEach((input) => {
      input.addEventListener("change", (ev) => {
        const file = ev.target.files && ev.target.files[0];
        if (!file) return;
        const url = URL.createObjectURL(file);
        state.customPortraitUrl = url;
        showToast("已本地预览生活照（正式使用请存为 assets/portrait.jpg）");
        render();
      });
    });

    const form = document.getElementById("contact-form");
    if (form) {
      form.addEventListener("submit", async (ev) => {
        ev.preventDefault();
        const fd = new FormData(form);
        const name = (fd.get("name") || "朋友").toString().trim() || "朋友";
        const contact = (fd.get("contact") || "").toString().trim();
        const msg = (fd.get("message") || "").toString().trim();
        if (!contact || !msg) {
          showToast("请填写联系方式和想聊的事");
          return;
        }
        const summary = `【来自 miuwuu. 个人主页留言】\n主题：${state.selectedTopic}\n称呼：${name}\n联系方式：${contact}\n内容：${msg}`;
        await copyText(summary, "留言内容已生成并复制到剪贴板");
        const box = document.getElementById("form-feedback");
        if (box) {
          box.innerHTML = `
            <strong>已生成结构化留言并复制到剪贴板：</strong><br/>
            你可以直接加我微信 <code>zengZKJ</code> 粘贴发送，或发到 公众号「谬误u」 / 抖音「谬误.AI」私信。
          `;
          box.classList.add("is-visible");
        }
      });
    }
  }

  function initStaticShell() {
    // Render desktop & mobile nav
    const desktopNav = document.getElementById("desktop-nav");
    const mobileLinks = document.getElementById("mobile-drawer-links");
    if (desktopNav) {
      desktopNav.innerHTML = NAV_ITEMS.map(
        (n) =>
          `<button class="nav-link" type="button" data-nav="${n.id}">${n.label}</button>`
      ).join("");
    }
    if (mobileLinks) {
      mobileLinks.innerHTML = [
        ...NAV_ITEMS,
        { id: "contact", label: "联系我" },
      ]
        .map(
          (n) =>
            `<button class="nav-link" type="button" data-nav="${n.id}">${n.label}</button>`
        )
        .join("");
    }

    document.querySelectorAll("[data-nav]").forEach((btn) => {
      btn.addEventListener("click", () => navigate(btn.dataset.nav));
    });

    const brandHome = document.getElementById("brand-home");
    if (brandHome) {
      brandHome.addEventListener("click", (e) => {
        e.preventDefault();
        navigate("");
      });
    }

    const headerCta = document.getElementById("header-cta");
    if (headerCta) {
      headerCta.addEventListener("click", () => {
        navigate("contact");
      });
    }

    const mobileMenuBtn = document.getElementById("mobile-menu-btn");
    if (mobileMenuBtn) {
      mobileMenuBtn.addEventListener("click", () => {
        state.mobileMenuOpen = !state.mobileMenuOpen;
        updateMobileDrawer();
      });
    }

    document.querySelectorAll("[data-theme-btn]").forEach((btn) => {
      btn.addEventListener("click", () => setTheme(btn.dataset.themeBtn));
    });

    // Dialog light-dismiss (click backdrop or close button)
    const dialog = document.getElementById("reader-dialog");
    if (dialog) {
      const dialogClose = document.getElementById("dialog-close");
      if (dialogClose) {
        dialogClose.addEventListener("click", closeDialog);
      }
      dialog.addEventListener("click", (ev) => {
        if (ev.target === dialog) closeDialog();
      });
      document.addEventListener("keydown", (ev) => {
        if (ev.key === "Escape") closeDialog();
      });
    }

    // Footer interactive copy buttons
    document.querySelectorAll("[data-footer-copy]").forEach((el) => {
      el.addEventListener("click", () =>
        copyText(el.dataset.footerCopy, el.dataset.footerMsg)
      );
    });

    window.addEventListener("hashchange", () => {
      state.route = parseRoute();
      render();
    });

    // Init theme
    const saved = (() => {
      try {
        return localStorage.getItem("miuwu-site-theme");
      } catch (_) {
        return null;
      }
    })();
    setTheme(saved || "dark");
    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initStaticShell);
  } else {
    initStaticShell();
  }
})();
