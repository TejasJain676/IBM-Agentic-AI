/* ════════════════════════════════════════════
   CODELEARN — main.js
   ════════════════════════════════════════════ */

/* ── CHAT ENGINE ── */
(function () {
  var messagesEl = document.getElementById('chat-messages');
  var inputEl    = document.getElementById('chat-input');
  var sendBtn    = document.getElementById('chat-send-btn');

  if (!messagesEl || !inputEl || !sendBtn) return;

  /* Auto-grow textarea */
  inputEl.addEventListener('input', function () {
    inputEl.style.height = 'auto';
    inputEl.style.height = Math.min(inputEl.scrollHeight, 120) + 'px';
  });

  /* Send on Enter (Shift+Enter = newline) */
  inputEl.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  });

  sendBtn.addEventListener('click', sendMessage);

  function sendMessage() {
    var text = inputEl.value.trim();
    if (!text) return;

    appendMsg('user', text);
    inputEl.value = '';
    inputEl.style.height = 'auto';

    var typing = appendTyping();

    callWatsonx(text, function (reply) {
      typing.remove();
      appendMsg('ai', reply);
    });
  }

  function appendMsg(role, text) {
    var row = document.createElement('div');
    row.className = 'chat-msg ' + role;
    var bubble = document.createElement('div');
    bubble.className = 'chat-bubble';
    bubble.textContent = text;
    row.appendChild(bubble);
    messagesEl.appendChild(row);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return row;
  }

  function appendTyping() {
    var row = document.createElement('div');
    row.className = 'chat-msg ai chat-typing';
    row.innerHTML = '<div class="chat-bubble"><span class="dot"></span><span class="dot"></span><span class="dot"></span></div>';
    messagesEl.appendChild(row);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return row;
  }

  /* ── IBM watsonx Orchestrate REST call ── */
  var WX_HOST    = 'https://au-syd.watson-orchestrate.cloud.ibm.com';
  var AGENT_ID   = '2be72985-e60c-4b6f-85af-0bea2891cd24';
  var sessionId  = null;

  function callWatsonx(userText, cb) {
    var url = WX_HOST + '/v1/agents/' + AGENT_ID + '/sessions';

    function doChat(sid) {
      fetch(WX_HOST + '/v1/agents/' + AGENT_ID + '/sessions/' + sid + '/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: { text: userText } })
      })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        var reply = (data.output && data.output.text)
          ? data.output.text
          : (data.result || data.message || JSON.stringify(data));
        cb(reply);
      })
      .catch(function () { cb(getFallback(userText)); });
    }

    if (sessionId) { doChat(sessionId); return; }

    fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })
      .then(function (r) { return r.json(); })
      .then(function (d) { sessionId = d.session_id || d.id || 'local'; doChat(sessionId); })
      .catch(function () { cb(getFallback(userText)); });
  }

  /* Offline fallback responses */
  var fallbacks = [
    { keys: ['dom','document object','queryselector','getelementby','innerhtml','addeventlistener'],
      reply: "The DOM (Document Object Model) is how JavaScript controls HTML. Key methods:\n• document.querySelector('#id') — select an element\n• element.textContent = 'Hi' — change text\n• element.addEventListener('click', fn) — handle events\n• element.classList.add('active') — toggle classes\nWant an example of any of these?" },
    { keys: ['python'],
      reply: "Python is great for beginners! Core concepts:\n• Variables: x = 10\n• Lists: items = [1, 2, 3]\n• Functions: def greet(name): return 'Hello ' + name\n• Loops: for i in range(10):\n• Dicts: data = {'key': 'value'}\nWhat would you like to explore?" },
    { keys: ['javascript','js '],
      reply: "JavaScript powers the web! Key concepts:\n• Variables: let x = 10 / const name = 'Ali'\n• Functions: function add(a,b) { return a+b; }\n• Arrow functions: const add = (a,b) => a+b\n• DOM: document.querySelector('.btn').addEventListener('click', fn)\n• Fetch API for HTTP requests\nWhat topic interests you?" },
    { keys: ['typescript','ts '],
      reply: "TypeScript is JavaScript with types. Example:\nfunction greet(name: string): string {\n  return 'Hello, ' + name;\n}\nTypes catch bugs before runtime. Key additions: interfaces, generics, enums, and strict null checks. Want a deeper dive?" },
    { keys: ['java ','java\n'],
      reply: "Java is object-oriented and strongly typed. Example:\npublic class Main {\n  public static void main(String[] args) {\n    System.out.println('Hello World');\n  }\n}\nKey concepts: classes, inheritance, interfaces, generics, and the JVM. What aspect do you want to learn?" },
    { keys: ['react'],
      reply: "React builds UIs with components. A basic component:\nfunction Button({ label }) {\n  return <button>{label}</button>;\n}\nKey concepts: JSX, props, state (useState), effects (useEffect), and component composition. Want an example?" },
    { keys: ['sql','database','query'],
      reply: "SQL queries a relational database. Core commands:\n• SELECT name FROM users WHERE age > 18\n• INSERT INTO users (name) VALUES ('Ali')\n• UPDATE users SET age=20 WHERE id=1\n• DELETE FROM users WHERE id=1\n• JOIN combines rows from two tables\nWhat kind of query are you trying to write?" },
    { keys: ['html'],
      reply: "HTML structures web pages. Basic template:\n<h1>Title</h1>\n<p>Paragraph</p>\n<a href='url'>Link</a>\n<img src='img.png' alt='desc'>\n<div class='box'>Container</div>\nSemantic tags like <header>, <main>, <section> help accessibility. Need help with a specific element?" },
    { keys: ['css'],
      reply: "CSS styles HTML elements. Key concepts:\n• Selectors: .class, #id, element\n• Box model: margin, border, padding, content\n• Flexbox: display:flex; justify-content:center; align-items:center\n• Grid: display:grid; grid-template-columns: 1fr 1fr\n• Variables: --color: #4f8ef7\nWhat are you trying to style?" },
    { keys: ['loop','for loop','while loop','iteration'],
      reply: "Loops repeat code:\n\nPython:\nfor i in range(5):\n    print(i)\n\nwhile x > 0:\n    x -= 1\n\nJavaScript:\nfor (let i = 0; i < 5; i++) { console.log(i); }\n\narray.forEach(item => console.log(item));\n\nNeed a specific loop pattern?" },
    { keys: ['function','method','def '],
      reply: "Functions are reusable blocks of code:\n\nPython: def add(a, b): return a + b\nJavaScript: function add(a, b) { return a + b; }\nArrow: const add = (a, b) => a + b;\n\nFunctions can take parameters, return values, and be passed as arguments. Want to learn about closures or callbacks?" },
    { keys: ['class','object','oop','inheritance'],
      reply: "Classes are blueprints for objects (OOP):\n\nPython:\nclass Dog:\n    def __init__(self, name):\n        self.name = name\n    def bark(self):\n        return self.name + ' says woof!'\n\nJavaScript:\nclass Dog {\n    constructor(name) { this.name = name; }\n    bark() { return this.name + ' says woof!'; }\n}\n\nWant to learn about inheritance or interfaces?" },
    { keys: ['array','list','map','filter'],
      reply: "Arrays store multiple values:\n\nJavaScript:\nconst nums = [1, 2, 3, 4, 5];\nnums.map(n => n * 2)      // [2,4,6,8,10]\nnums.filter(n => n > 2)   // [3,4,5]\nnums.reduce((a,b) => a+b) // 15\n\nPython:\nitems = [1, 2, 3]\n[x*2 for x in items]  # list comprehension\n\nWhat operation do you need?" },
    { keys: ['recursion','recursive'],
      reply: "Recursion is when a function calls itself:\n\ndef factorial(n):\n    if n <= 1: return 1        # base case\n    return n * factorial(n-1)  # recursive call\n\nfactorial(5) → 5×4×3×2×1 = 120\n\nAlways define a base case or it loops forever! Classic uses: tree traversal, fibonacci, merge sort. Want an example?" },
    { keys: ['debug','error','bug','fix','traceback','typeerror','undefined'],
      reply: "Debugging steps:\n1. Read the error message — it tells you the type and line\n2. Common errors:\n   • TypeError: wrong data type used\n   • ReferenceError: variable not defined\n   • SyntaxError: typo in code structure\n3. Use print() or console.log() to inspect values\n4. Check if variables are undefined/null before using them\n\nPaste your error and I'll help diagnose it!" },
    { keys: ['async','await','promise','fetch','callback'],
      reply: "Async code handles operations that take time (like API calls):\n\nAsync/Await:\nasync function getData() {\n  const res = await fetch('https://api.example.com/data');\n  const json = await res.json();\n  return json;\n}\n\nPromise:\nfetch(url).then(r => r.json()).then(data => console.log(data));\n\nWant to understand the event loop or error handling with try/catch?" },
    { keys: ['git','github','commit','branch','merge'],
      reply: "Git tracks code changes. Essential commands:\n• git init — start a repo\n• git add . — stage all changes\n• git commit -m 'message' — save snapshot\n• git push — upload to GitHub\n• git pull — download latest changes\n• git checkout -b feature — create a new branch\n• git merge feature — merge branch\n\nWhat are you trying to do?" },
    { keys: ['rust'],
      reply: "Rust is fast and memory-safe (no garbage collector). Key concepts:\n• Ownership: each value has one owner\n• Borrowing: &reference lets you use without owning\n• No null — use Option<T> (Some/None)\n• Result<T,E> for error handling instead of exceptions\n\nExample:\nfn greet(name: &str) -> String {\n    format!(\"Hello, {}!\", name)\n}\nWant to learn more about ownership?" },
    { keys: ['go ','golang'],
      reply: "Go is fast, simple, and great for backend/systems. Example:\npackage main\nimport \"fmt\"\nfunc main() {\n    fmt.Println(\"Hello, World!\")\n}\nKey features: goroutines (lightweight threads), channels, fast compilation, built-in testing. Want to explore concurrency?" },
    { keys: ['algorithm','sorting','binary search','big o','complexity'],
      reply: "Algorithms solve problems efficiently. Key concepts:\n• Big O notation measures time/space complexity\n• O(1) constant, O(n) linear, O(n²) quadratic, O(log n) logarithmic\n\nCommon sorts:\n• Bubble sort: O(n²) — simple but slow\n• Merge sort: O(n log n) — divide and conquer\n• Quick sort: O(n log n) avg — fast in practice\n\nBinary search: O(log n) — only on sorted arrays\nWhat algorithm are you studying?" },
    { keys: ['hi','hello','hey','howdy','hiya','sup'],
      reply: "Hey! 👋 I'm the CodeLearn AI. I can help you with:\n• Explaining code concepts (DOM, functions, classes…)\n• Debugging errors\n• Code review\n• Practice challenges\n• Any programming language\n\nWhat would you like to learn today?" },
  ];

  function getFallback(text) {
    var lower = text.toLowerCase();
    for (var i = 0; i < fallbacks.length; i++) {
      var entry = fallbacks[i];
      for (var j = 0; j < entry.keys.length; j++) {
        if (lower.indexOf(entry.keys[j]) !== -1) return entry.reply;
      }
    }
    return "I can help with that! Could you give me a bit more detail? For example, paste your code, share an error message, or tell me which language you're using — and I'll give you a specific answer.";
  }
})();


/* ── CHAT DRAWER CONTROLLER ── */
(function () {
  var drawer   = document.getElementById('chat-drawer');
  var backdrop = document.getElementById('drawer-backdrop');
  var btnClose = document.getElementById('drawer-close');
  var btnExp   = document.getElementById('drawer-expand');
  var navBtn   = document.getElementById('nav-chat-btn');
  var footerBtn= document.getElementById('footer-chat-link');

  if (!drawer) return;

  function openDrawer() {
    drawer.classList.add('open');
    if (backdrop) backdrop.classList.add('visible');
    document.dispatchEvent(new Event('chatDrawerOpen'));
  }

  function closeDrawer() {
    drawer.classList.remove('open');
    if (backdrop) backdrop.classList.remove('visible');
  }

  if (btnClose) btnClose.addEventListener('click', closeDrawer);

  if (btnExp) {
    btnExp.addEventListener('click', function () {
      drawer.classList.toggle('expanded');
    });
  }

  if (backdrop) backdrop.addEventListener('click', closeDrawer);

  if (navBtn) {
    navBtn.addEventListener('click', function (e) {
      e.preventDefault(); openDrawer();
    });
  }

  if (footerBtn) {
    footerBtn.addEventListener('click', function (e) {
      e.preventDefault(); openDrawer();
    });
  }

  // Close on Escape
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeDrawer();
  });
})();


/* ── NAVBAR: scroll class + active link ── */
(function () {
  var navbar  = document.getElementById('navbar');
  var navLinks = document.querySelectorAll('.nav-link');
  var sections = [];

  // Collect all anchored sections
  ['home','features','how','topics'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) sections.push(el);
  });

  function update() {
    var scrollY = window.scrollY;

    // Sticky glass effect
    if (scrollY > 20) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    // Active link
    var current = '';
    sections.forEach(function (sec) {
      if (scrollY >= sec.offsetTop - 90) current = sec.id;
    });
    navLinks.forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('href') === '#' + current);
    });
  }

  window.addEventListener('scroll', update, { passive: true });
  update();
})();


/* ── MOBILE HAMBURGER ── */
(function () {
  var btn     = document.getElementById('hamburger');
  var navMenu = document.getElementById('nav-links');
  if (!btn || !navMenu) return;

  btn.addEventListener('click', function () {
    var open = navMenu.classList.toggle('open');
    btn.classList.toggle('open', open);
  });

  // Close when a link is clicked
  navMenu.querySelectorAll('.nav-link').forEach(function (a) {
    a.addEventListener('click', function () {
      navMenu.classList.remove('open');
      btn.classList.remove('open');
    });
  });
})();



/* ── HERO CANVAS: floating code particles ── */
(function () {
  var canvas = document.getElementById('hero-canvas');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');

  var tokens = [
    'const','let','fn','def','class','return','if','for',
    'async','await','import','export','true','false',
    '{ }','[ ]','( )','=>','===','&&','||','++','--',
    '</>','null','void','int','str','bool',
    '0x1f','π','∑','λ','∂'
  ];

  var particles = [];
  var W, H;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function rand(min, max) { return Math.random() * (max - min) + min; }

  function spawn() {
    return {
      x:    rand(0, W),
      y:    rand(-20, H),
      vx:   rand(-0.3, 0.3),
      vy:   rand(0.15, 0.5),
      size: rand(10, 14),
      alpha: rand(0.06, 0.22),
      text: tokens[Math.floor(Math.random() * tokens.length)],
      hue:  Math.random() < 0.6 ? 220 : 270   // blue vs purple
    };
  }

  function init() {
    resize();
    particles = [];
    for (var i = 0; i < 55; i++) particles.push(spawn());
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(function (p) {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = 'hsl(' + p.hue + ',80%,65%)';
      ctx.font = p.size + 'px "SF Mono","Fira Code",monospace';
      ctx.fillText(p.text, p.x, p.y);
      ctx.restore();

      p.x += p.vx;
      p.y += p.vy;

      if (p.y > H + 30) {
        p.y = -20;
        p.x = rand(0, W);
      }
    });
    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', init);
  init();
  draw();
})();


/* ── FEATURES TABS ── */
(function () {
  var tabs   = document.querySelectorAll('.ftab');
  var panels = document.querySelectorAll('.fpanel');
  if (!tabs.length) return;

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var idx = tab.getAttribute('data-tab');

      tabs.forEach(function (t) { t.classList.remove('active'); });
      panels.forEach(function (p) { p.classList.remove('active'); });

      tab.classList.add('active');
      var panel = document.querySelector('.fpanel[data-panel="' + idx + '"]');
      if (panel) panel.classList.add('active');
    });
  });
})();


/* ── SCROLL REVEAL ── */
(function () {
  var els = document.querySelectorAll('.reveal');
  if (!els.length) return;

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });

  els.forEach(function (el) { io.observe(el); });
})();


/* ── ANIMATED STAT COUNTERS ── */
(function () {
  var nums = document.querySelectorAll('.stat-num[data-target]');
  if (!nums.length) return;

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);

      var el     = e.target;
      var target = parseInt(el.getAttribute('data-target'), 10);
      var dur    = 1200;
      var start  = null;

      function step(ts) {
        if (!start) start = ts;
        var progress = Math.min((ts - start) / dur, 1);
        // ease out cubic
        var eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(eased * target);
        if (progress < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }, { threshold: 0.5 });

  nums.forEach(function (n) { io.observe(n); });
})();


/* ── TOPIC CARDS ── */
(function () {
  var cards  = document.querySelectorAll('.topic-card');
  var drawer  = document.getElementById('chat-drawer');
  var backdrop = document.getElementById('drawer-backdrop');
  var inputEl = document.getElementById('chat-input');
  if (!cards.length || !drawer || !inputEl) return;

  function openDrawer() {
    drawer.classList.add('open');
    if (backdrop) backdrop.classList.add('visible');
  }

  cards.forEach(function (card) {
    card.addEventListener('click', function () {
      var topic = card.querySelector('span').textContent.trim();
      openDrawer();
      inputEl.value = 'Tell me how to learn ' + topic;
      inputEl.style.height = 'auto';
      inputEl.style.height = Math.min(inputEl.scrollHeight, 120) + 'px';
      inputEl.focus();
    });
  });
})();
