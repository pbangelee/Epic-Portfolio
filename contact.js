(() => {
  /* Live local time */
  const timeEl = document.getElementById('ct-time');
  if (timeEl) {
    const fmt = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Denver' });
    const tick = () => { timeEl.textContent = 'It\u2019s ' + fmt.format(new Date()) + ' in Provo, UT'; };
    tick();
    setInterval(tick, 30000);
  }

  /* Chat: a short conversation that ends by opening the visitor's email, all filled in */
  const log = document.querySelector('[data-chat-log]');
  if (!log) return;
  const TO = 'pbangelee@gmail.com';
  /* Paste the Web3Forms access key here (get one free at https://web3forms.com, it's safe to be public).
     While it's empty, the chat falls back to opening the visitor's own email app. */
  const WEB3FORMS_KEY = '29a3d5e2-96be-4c2a-b931-664462aab710';
  const chips = document.querySelector('[data-chat-chips]');
  const form = document.querySelector('[data-chat-form]');
  const input = document.getElementById('chat-text');
  const foot = document.querySelector('[data-chat-foot]');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = (ms) => new Promise(r => setTimeout(r, reduce ? 0 : ms));
  const state = { topic: '', message: '', name: '', email: '' };
  const PROMPTS = {
    'A project': 'Great. What’s the project, roughly when is it happening, and how would Angelee help?',
    'A role or internship': 'Great. What’s the role and company? A link to the posting helps too.',
    'Collaborating': 'Fun. What would you like to make or work on together?',
    'Just saying hi': 'Love that. What would you like to tell her?'
  };
  let step = 'topic';

  const bubble = (text, who) => {
    const b = document.createElement('p');
    b.className = 'bubble ' + (who === 'me' ? 'from-me' : 'from-them');
    b.textContent = text;          // visitor text is always plain text, never markup
    log.appendChild(b);
    log.scrollTop = log.scrollHeight;
    return b;
  };
  const say = async (text, pause = 650) => {
    const typing = document.createElement('p');
    typing.className = 'bubble from-me typing';
    typing.innerHTML = '<i></i><i></i><i></i>';
    typing.setAttribute('aria-label', 'Angelee is typing');
    log.appendChild(typing); log.scrollTop = log.scrollHeight;
    await wait(pause);
    typing.remove();
    bubble(text, 'me');
  };
  const showChips = (list, onPick) => {
    chips.innerHTML = '';
    list.forEach(label => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'chip'; b.textContent = label;
      b.addEventListener('click', () => { chips.hidden = true; onPick(label); });
      chips.appendChild(b);
    });
    chips.hidden = false;
  };
  const showInput = (placeholder) => {
    input.value = ''; input.placeholder = placeholder;
    form.hidden = false; input.focus({ preventScroll: true });
  };

  const compose = () => {
    const subject = state.topic + (state.name ? ' — ' + state.name : '');
    const body = state.message + (state.name ? '\n\n— ' + state.name : '');
    return { subject, body };
  };
  const fallback = (subject, body, lead) => {
    foot.hidden = false; foot.innerHTML = '';
    foot.append(lead + ' ');
    const open = document.createElement('a');
    open.href = 'mailto:' + TO + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    open.className = 'link-btn'; open.textContent = 'Open in your email';
    const copy = document.createElement('button');
    copy.type = 'button'; copy.className = 'link-btn'; copy.textContent = 'Copy the message';
    copy.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText('To: ' + TO + '\nSubject: ' + subject + '\n\n' + body); copy.textContent = 'Copied. Paste it into an email to ' + TO; }
      catch (e) { copy.textContent = 'Couldn\u2019t copy. Email ' + TO + ' directly'; }
    });
    foot.append(open, ' \u00b7 ', copy);
  };
  const startOver = () => {
    const again = document.createElement('button');
    again.type = 'button'; again.className = 'link-btn'; again.textContent = 'Send another';
    again.addEventListener('click', start);
    foot.hidden = false; if (foot.childNodes.length) foot.append(' \u00b7 '); foot.append(again);
  };
  const finish = async () => {
    form.hidden = true; chips.hidden = true;
    const subject = 'Portfolio: ' + state.topic + (state.name ? ' from ' + state.name : '');
    const body = state.message + '\n\n\u2014 ' + (state.name || 'Someone') + (state.email ? ' (' + state.email + ')' : '');
    if (!WEB3FORMS_KEY) {
      await say('All set. Your email app will open with this message addressed to Angelee. Hit send and she\u2019ll get back to you personally.', 800);
      window.location.href = 'mailto:' + TO + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(state.message + (state.name ? '\n\n\u2014 ' + state.name : ''));
      fallback(subject, body, 'Email didn\u2019t open?');
      startOver();
      return;
    }
    const sending = bubble('Sending\u2026', 'me');
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY, subject, from_name: 'Portfolio contact',
          name: state.name || 'Not given', email: state.email || undefined,
          topic: state.topic, message: state.message, botcheck: ''
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.success === false) throw new Error(data.message || res.status);
      sending.remove();
      await say(state.email
        ? 'Sent! Angelee has your message and will reply to ' + state.email + '.'
        : 'Sent! Angelee has your message. (She can\u2019t reply without an email, so feel free to send another with one.)', 500);
      startOver();
    } catch (err) {
      sending.remove();
      await say('Hmm, that didn\u2019t go through. You can send it from your own email instead:', 400);
      fallback(subject, body, '');
      startOver();
    }
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (step === 'message') {
      if (!text) { input.placeholder = 'Write a line or two first'; input.focus(); return; }
      state.message = text; bubble(text, 'them'); form.hidden = true;
      step = 'name';
      await say('Got it. What name should Angelee reply to?');
      showInput('Your name');
      showChips(['Skip'], () => { form.hidden = true; askEmail(); });
    } else if (step === 'name') {
      chips.hidden = true; form.hidden = true;
      state.name = text; if (text) bubble(text, 'them');
      askEmail();
    } else if (step === 'email') {
      if (text && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text)) {
        bubble(text, 'them'); input.value = '';
        await say('That email doesn\u2019t look quite right. Mind checking it?', 400);
        return;
      }
      chips.hidden = true;
      state.email = text; if (text) bubble(text, 'them');
      finish();
    }
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); }
  });
  input.addEventListener('input', () => { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, 140) + 'px'; });

  async function askEmail() {
    if (!WEB3FORMS_KEY) return finish();   // their own email app already knows who they are
    step = 'email';
    await say(WEB3FORMS_KEY
      ? 'And what\u2019s your email, so she can write back?'
      : 'And what\u2019s your email, in case she needs it? (Optional.)');
    showInput('you@example.com');
    showChips(['Skip'], () => { form.hidden = true; finish(); });
  }

  async function start() {
    log.innerHTML = ''; foot.hidden = true; form.hidden = true; chips.hidden = true;
    Object.assign(state, { topic: '', message: '', name: '', email: '' }); step = 'topic';
    await say('Hi! I’ll help you write a quick email to Angelee.', 400);
    await say('What’s it about?', 600);
    showChips(['A project', 'A role or internship', 'Collaborating', 'Just saying hi'], async (topic) => {
      state.topic = topic; bubble(topic, 'them');
      step = 'message';
      await say(PROMPTS[topic] || 'What would you like Angelee to know?');
      showInput('Type a message');
    });
  }
  // Start the conversation when the chat scrolls into view
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => { if (es.some(x => x.isIntersecting)) { io.disconnect(); start(); } }, { threshold: 0.3 });
    io.observe(log);
  } else { start(); }
})();
