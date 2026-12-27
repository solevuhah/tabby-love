(() => {
  const $ = id => document.getElementById(id);
  const tg = window.Telegram && window.Telegram.WebApp;
  if (tg) { tg.ready(); tg.expand(); tg.setHeaderColor('#171019'); tg.setBackgroundColor('#100d13'); }
  const KEY = 'tabby-love-save-v4';
  const cat = n => 'assets/cats/tabby_gray_cat_nyasticks/png/file_' + n + '.png';
  const images = {normal:cat('160931037'),sleep:cat('160931041'),love:cat('160931045'),tea:cat('160931046'),sad:cat('160931047'),surprise:cat('160931054'),cake:cat('160931055'),happy:cat('160931066'),cry:cat('160931068'),play:cat('160931060'),angry:cat('160931039'),paw:cat('160931040'),lick:cat('160931058'),excited:cat('160931043')};
  const PRICE_MULTIPLIER = 1.3;
  const adjustedPrice = base => Number(base) > 0 ? Math.ceil(Number(base) * PRICE_MULTIPLIER) : 0;
  const itemUpgradeCost = (item, level) => Math.ceil(item.price * PRICE_MULTIPLIER * Math.pow(2.3, level));
  const skillUpgradeCost = (base, growth, level) => Math.ceil(base * PRICE_MULTIPLIER * Math.pow(growth, level));
  const items = [
    {id:'ball',name:'Клубочек',emoji:'🧶',desc:'Помогает котику зарабатывать',price:180,income:1,click:1},
    {id:'mouse',name:'Игрушечная мышка',emoji:'🐭',desc:'Тренирует ловкость и приносит монетки',price:450,income:2,click:2},
    {id:'scratch',name:'Когтеточка',emoji:'🪵',desc:'Котик тренируется и зарабатывает',price:1100,income:4,click:3},
    {id:'fountain',name:'Фонтанчик',emoji:'⛲',desc:'Поддерживает силы котика',price:2600,income:7,click:4},
    {id:'cushion',name:'Мягкая подушка',emoji:'🛏️',desc:'Помогает восстанавливать энергию',price:6000,income:12,click:6},
    {id:'tower',name:'Игровой комплекс',emoji:'🏰',desc:'Большой бонус к заработку',price:15000,income:24,click:10},
    {id:'auto',name:'Автокормушка',emoji:'🍽️',desc:'Котик медленнее голодает',price:38000,income:40,click:15},
    {id:'garden',name:'Кошачий сад',emoji:'🌳',desc:'Уютное место для больших доходов',price:95000,income:75,click:24},
    {id:'bow',name:'Розовый бантик',emoji:'🎀',desc:'Старый аксессуар — теперь тоже даёт бонус',price:320,income:3,click:2},
    {id:'crown',name:'Корона',emoji:'👑',desc:'Старый аксессуар — теперь тоже даёт бонус',price:650,income:5,click:4},
    {id:'bed',name:'Облачная лежанка',emoji:'☁️',desc:'Старая лежанка — теперь тоже даёт бонус',price:500,income:4,click:1}
  ];
  const beds = [
    {name:'Облачная лежанка',emoji:'☁️',price:3000,level:10},
    {name:'Королевская лежанка',emoji:'👑',price:50000,level:20},
    {name:'Кристальная лежанка',emoji:'💎',price:450000,level:35},
    {name:'Космическая лежанка',emoji:'🌙',price:4500000,level:50},
    {name:'Легендарная лежанка',emoji:'✨',price:40000000,level:70}
  ];
  const fresh = () => ({name:'Пончик',coins:120,level:1,xp:0,hunger:85,happy:90,energy:80,clean:95,last:Date.now(),inventory:[],owned:[],itemLevels:{},decorOwned:[],decorEquipped:{},decorRoomClearedV2:true,visits:0,careDay:'',careDone:false,rebirths:0,bedTier:0,incomeLevel:0,clickLevel:0,totalEarned:0,totalClicks:0,theme:'pink',lang:'ru',onboardingDone:false,needsAt:Date.now(),ownerName:'',ownerGender:'female',catGender:'male',catSkin:'normal',decorLayout:{},petScale:1,loginStreak:0,streakBest:0,streakDate:'',globalResetAt:0,introVersion:0});
  function normalizeState(raw) {
    const s = Object.assign(fresh(), raw || {});
    s.decorLayout = s.decorLayout && typeof s.decorLayout === 'object' ? s.decorLayout : {}; s.petScale = Math.max(0.55,Math.min(1.5,Number(s.petScale)||1)); s.itemLevels = s.itemLevels || {}; s.decorOwned = Array.isArray(s.decorOwned) ? s.decorOwned : []; if (!s.decorRoomClearedV3) { s.decorEquipped = {}; s.decorRoomClearedV3 = true; } else s.decorEquipped = s.decorEquipped || {}; s.owned = Array.isArray(s.owned) ? s.owned : [];
    s.coins = Math.floor(Number(s.coins) || 0); s.totalEarned = Math.floor(Number(s.totalEarned) || 0);
    s.globalResetAt = Math.max(0, Number(s.globalResetAt) || 0);
    s.introVersion = Math.max(0, Number(s.introVersion) || 0);
    s.owned.forEach(id => { if (items.some(it => it.id === id)) s.itemLevels[id] = Math.max(1, Number(s.itemLevels[id]) || 0); });
    s.rebirths = Number(s.rebirths) || 0; s.bedTier = Number(s.bedTier) || 0;
    s.incomeLevel = Number(s.incomeLevel) || 0; s.clickLevel = Number(s.clickLevel) || 0;
    s.ownerGender = s.ownerGender === 'male' ? 'male' : 'female';
    s.catGender = s.catGender === 'female' ? 'female' : 'male';
    s.catSkin = images[s.catSkin] ? s.catSkin : 'normal';
    s.loginStreak = Math.max(0, Number(s.loginStreak) || 0);
    s.streakBest = Math.max(s.loginStreak, Number(s.streakBest) || 0);
    s.theme = ['pink','white','amoled'].includes(s.theme) ? s.theme : (s.theme === 'outline' ? 'pink' : 'pink'); s.lang = s.lang === 'en' ? 'en' : 'ru'; return s;
  }
  function createGlobalResetState(previous, resetAt) {
    const old = previous && typeof previous === 'object' ? previous : {};
    const next = fresh();
    if (typeof old.name === 'string' && old.name.trim()) next.name = old.name.slice(0, 18);
    if (typeof old.ownerName === 'string') next.ownerName = old.ownerName.slice(0, 18);
    next.ownerGender = old.ownerGender === 'male' ? 'male' : 'female';
    next.catGender = old.catGender === 'female' ? 'female' : 'male';
    next.catSkin = images[old.catSkin] ? old.catSkin : 'normal';
    next.theme = ['pink','white','amoled'].includes(old.theme) ? old.theme : 'pink';
    next.lang = old.lang === 'en' ? 'en' : 'ru';
    next.onboardingDone = Boolean(next.ownerName);
    next.globalResetAt = Math.max(0, Number(resetAt) || 0);
    const stamp = Math.max(Date.now(), next.globalResetAt + 1);
    next.last = stamp;
    next.needsAt = stamp;
    return normalizeState(next);
  }
  function load() {
    try {
      const current = localStorage.getItem(KEY);
      const legacy = current ? null : localStorage.getItem('tabby-love-save-v3');
      const raw = current || legacy;
      return raw ? normalizeState(JSON.parse(raw)) : fresh();
    } catch (e) { return fresh(); }
  }
  let state = load();
  const COOP_API_URL = document.querySelector('meta[name="tabby-worker-api"]')?.content.trim() || '';
  const COOP_PENDING_KEY = 'tabby-love-coop-pending-v1';
  const COOP_PERSONAL_KEY = 'tabby-love-coop-personal-v1';
  let activeCoop = null;
  let personalCoopState = null;
  let pendingCoopInviteToken = localStorage.getItem(COOP_PENDING_KEY) || '';
  let coopSaveTimer = null, coopSaveInFlight = false, coopSavePending = false;
  let coopSyncTimer = null, coopSyncInFlight = false, coopLastErrorAt = 0;
  // Облачные сохранения хранятся в Telegram CloudStorage, без внешнего сервера.
  const CLOUD_META_KEY = 'tabby_love_meta_v1';
  const CLOUD_CHUNK_PREFIX = 'tabby_love_save_v1_';
  const CLOUD_CHUNK_SIZE = 3800;
  let cloudTimer = null, gameReady = false, cloudReady = false;
  let cloudSaveInFlight = false, cloudSavePending = false;
  let lastCloudWarning = 0;

  function telegramCloudCall(method, ...args) {
    const storage = tg && tg.CloudStorage;
    if (!storage || typeof storage[method] !== 'function') {
      return Promise.reject(new Error('Telegram CloudStorage недоступен в этой версии клиента'));
    }
    return new Promise((resolve, reject) => {
      storage[method](...args, (error, value) => {
        if (error) reject(new Error(String(error)));
        else resolve(value);
      });
    });
  }

  async function readTelegramCloudSave() {
    const metaText = await telegramCloudCall('getItem', CLOUD_META_KEY);
    if (!metaText) return null;
    const meta = JSON.parse(metaText);
    if (!meta || meta.version !== 1 || !Number.isInteger(meta.chunks) ||
        meta.chunks < 1 || meta.chunks > 1023) {
      throw new Error('Некорректные метаданные облачного сохранения');
    }
    let json = '';
    for (let i = 0; i < meta.chunks; i++) {
      const part = await telegramCloudCall('getItem', CLOUD_CHUNK_PREFIX + i);
      if (typeof part !== 'string' || !part) throw new Error('Не найден фрагмент сохранения');
      json += part;
    }
    const parsed = JSON.parse(json);
    if (!validSave(parsed)) throw new Error('Облачное сохранение повреждено');
    return parsed;
  }

  async function writeTelegramCloudSave(snapshot) {
    const json = JSON.stringify(snapshot);
    const chunks = [];
    for (let i = 0; i < json.length; i += CLOUD_CHUNK_SIZE) {
      chunks.push(json.slice(i, i + CLOUD_CHUNK_SIZE));
    }
    if (!chunks.length || chunks.length > 1023) {
      throw new Error('Сохранение превышает лимит Telegram CloudStorage');
    }

    let previousCount = 0;
    try {
      const oldMetaText = await telegramCloudCall('getItem', CLOUD_META_KEY);
      if (oldMetaText) {
        const oldMeta = JSON.parse(oldMetaText);
        if (oldMeta && Number.isInteger(oldMeta.chunks)) previousCount = oldMeta.chunks;
      }
    } catch {}

    // Сначала записываем все части, затем метаданные — так неполная запись
    // не станет считаться новым сохранением.
    for (let i = 0; i < chunks.length; i++) {
      await telegramCloudCall('setItem', CLOUD_CHUNK_PREFIX + i, chunks[i]);
    }
    await telegramCloudCall('setItem', CLOUD_META_KEY, JSON.stringify({
      version: 1,
      chunks: chunks.length,
      updatedAt: Date.now()
    }));

    for (let i = chunks.length; i < previousCount && i < 1023; i++) {
      try { await telegramCloudCall('removeItem', CLOUD_CHUNK_PREFIX + i); } catch {}
    }
  }

  function queueCloudSave(options = {}) {
    if (!cloudReady) return;
    cloudSavePending = true;
    if (cloudTimer && !options.immediate) return;
    if (cloudTimer) clearTimeout(cloudTimer);
    cloudTimer = setTimeout(flushCloudSave, options.immediate ? 0 : 2500);
  }

  async function flushCloudSave() {
    cloudTimer = null;
    if (!cloudReady || cloudSaveInFlight || !cloudSavePending) return;
    cloudSaveInFlight = true;
    cloudSavePending = false;
    const snapshot = normalizeState(JSON.parse(JSON.stringify(state)));
    try {
      await writeTelegramCloudSave(snapshot);
    } catch (e) {
      console.warn('Telegram CloudStorage save failed:', e);
      cloudSavePending = true;
      const now = Date.now();
      if (now - lastCloudWarning > 30000) {
        lastCloudWarning = now;
        toast('Не удалось сохранить прогресс в облако Telegram. Повторим попытку.');
      }
    } finally {
      cloudSaveInFlight = false;
      if (cloudSavePending && !cloudTimer) cloudTimer = setTimeout(flushCloudSave, 5000);
    }
  }

  function coopSharedSnapshot(source = state) {
    const keys = [
      'name','coins','level','xp','hunger','happy','energy','clean','last','needsAt',
      'inventory','owned','itemLevels','decorOwned','decorEquipped','decorRoomClearedV3',
      'visits','careDay','careDone','rebirths','bedTier','incomeLevel','clickLevel',
      'totalEarned','totalClicks','catGender','catSkin','decorLayout','petScale'
    ];
    const snapshot = {};
    keys.forEach(key => {
      if (source[key] !== undefined) snapshot[key] = JSON.parse(JSON.stringify(source[key]));
    });
    return snapshot;
  }

  function coopApi(action, extra = {}) {
    if (!COOP_API_URL || !COOP_API_URL.startsWith('https://')) {
      return Promise.reject(Object.assign(new Error('COOP_API_NOT_CONFIGURED'), { code: 'COOP_API_NOT_CONFIGURED' }));
    }
    if (!tg?.initData) {
      return Promise.reject(Object.assign(new Error('TELEGRAM_REQUIRED'), { code: 'TELEGRAM_REQUIRED' }));
    }
    return fetch(COOP_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action, initData: tg.initData,
        displayName: state.ownerName || tg.initDataUnsafe?.user?.first_name || 'Игрок',
        ...extra
      })
    }).then(async response => {
      let result = {};
      try { result = await response.json(); } catch {}
      if (!response.ok || !result.ok) {
        const error = new Error(result.error || ('HTTP_' + response.status));
        error.code = result.error || ('HTTP_' + response.status);
        error.status = response.status;
        throw error;
      }
      return result;
    });
  }

  function applyCoopSave(saved) {
    if (!saved || typeof saved !== 'object') return;
    const personal = state;
    state = normalizeState({
      ...personal, ...saved,
      theme: personal.theme, lang: personal.lang,
      ownerName: personal.ownerName, ownerGender: personal.ownerGender,
      loginStreak: personal.loginStreak, streakBest: personal.streakBest,
      streakDate: personal.streakDate
    });
  }

  function activateCoopSession(session) {
    if (!session || !session.sessionId) return;
    if (!activeCoop) {
      personalCoopState = JSON.parse(JSON.stringify(state));
      try { localStorage.setItem(COOP_PERSONAL_KEY, JSON.stringify(personalCoopState)); } catch {}
    }
    activeCoop = {
      sessionId: session.sessionId,
      partnerName: session.partnerName || 'Игрок',
      startedAt: Number(session.startedAt) || Date.now(),
      updatedAt: Number(session.updatedAt) || 0,
      baseSave: session.save ? JSON.parse(JSON.stringify(session.save)) : {},
      isTickOwner: !!session.isTickOwner
    };
    if (session.save) applyCoopSave(session.save);
    pendingCoopInviteToken = '';
    localStorage.removeItem(COOP_PENDING_KEY);
    render();
  }

  function renderCoopStatus() {
    const el = $('coopStatus');
    if (!el) return;
    if (!activeCoop) { el.hidden = true; el.textContent = ''; return; }
    const elapsed = Math.max(0, Date.now() - activeCoop.startedAt);
    const days = Math.floor(elapsed / 86400000);
    const hours = Math.floor((elapsed % 86400000) / 3600000);
    const minutes = Math.floor((elapsed % 3600000) / 60000);
    const duration = days ? days + ' дн. ' + hours + ' ч.' : hours ? hours + ' ч. ' + minutes + ' мин.' : minutes + ' мин.';
    el.hidden = false;
    el.textContent = '🤝 Вы выращиваете питомца с ' + activeCoop.partnerName + ' · вместе ' + duration;
  }

  function queueCoopSave() {
    if (!activeCoop) return;
    coopSavePending = true;
    if (coopSaveTimer) return;
    coopSaveTimer = setTimeout(flushCoopSave, 1100);
  }

  async function flushCoopSave() {
    coopSaveTimer = null;
    if (!activeCoop || coopSaveInFlight || !coopSavePending) return;
    coopSaveInFlight = true;
    coopSavePending = false;
    const sessionId = activeCoop.sessionId;
    try {
      const result = await coopApi('coop_save', {
        sessionId,
        baseData: activeCoop.baseSave || {},
        data: coopSharedSnapshot()
      });
      if (activeCoop && activeCoop.sessionId === sessionId) {
        if (result.save) {
          activeCoop.baseSave = JSON.parse(JSON.stringify(result.save));
          applyCoopSave(result.save);
        }
        activeCoop.updatedAt = Math.max(activeCoop.updatedAt, Number(result.updatedAt) || Date.now());
      }
    } catch (error) {
      if (error.code === 'COOP_SESSION_ENDED') endCoopLocally(true);
      else { coopSavePending = true; console.warn('Co-op save failed:', error); }
    } finally {
      coopSaveInFlight = false;
      if (coopSavePending && activeCoop && !coopSaveTimer) coopSaveTimer = setTimeout(flushCoopSave, 1500);
    }
  }

  function endCoopLocally(showMessage = false) {
    if (coopSaveTimer) clearTimeout(coopSaveTimer);
    coopSaveTimer = null;
    coopSavePending = false;
    activeCoop = null;
    coopSaveInFlight = false;
    if (personalCoopState) state = normalizeState(personalCoopState);
    personalCoopState = null;
    pendingCoopInviteToken = '';
    localStorage.removeItem(COOP_PERSONAL_KEY);
    localStorage.removeItem(COOP_PENDING_KEY);
    render();
    save();
    if (showMessage) toast('Совместная игра завершилась. Твой личный питомец снова с тобой ♡');
  }

  async function syncCoopStatus() {
    if (!COOP_API_URL || coopSyncInFlight) return;
    coopSyncInFlight = true;
    try {
      const result = await coopApi('coop_status');
      const session = result.session;
      if (!session) {
        if (activeCoop) endCoopLocally(true);
        return;
      }
      if (!activeCoop || activeCoop.sessionId !== session.sessionId) {
        activateCoopSession(session);
        toast('Вы теперь вместе выращиваете одного питомца! ♡');
        return;
      }
      activeCoop.partnerName = session.partnerName || activeCoop.partnerName;
      activeCoop.isTickOwner = !!session.isTickOwner;
      if (Number(session.updatedAt) > Number(activeCoop.updatedAt) && !coopSavePending && !coopSaveInFlight) {
        applyCoopSave(session.save);
        activeCoop.baseSave = session.save ? JSON.parse(JSON.stringify(session.save)) : {};
        activeCoop.updatedAt = Number(session.updatedAt);
        render();
      }
      renderCoopStatus();
    } catch (error) {
      const now = Date.now();
      if (now - coopLastErrorAt > 30000) {
        coopLastErrorAt = now;
        console.warn('Co-op status unavailable:', error);
      }
    } finally {
      coopSyncInFlight = false;
    }
  }

  function coopLaunchToken() {
    const search = new URLSearchParams(window.location.search);
    const hash = new URLSearchParams(String(window.location.hash || '').replace(/^#/, '').replace(/^\?/, ''));
    const initData = new URLSearchParams(tg?.initData || '');
    const candidates = [
      tg?.initDataUnsafe?.start_param,
      initData.get('start_param'),
      search.get('tgWebAppStartParam'),
      search.get('startapp'),
      search.get('start_param'),
      hash.get('tgWebAppStartParam'),
      hash.get('startapp'),
      hash.get('start_param')
    ];
    for (const value of candidates) {
      const match = String(value || '').trim().match(/^coop_([a-f0-9]{36})$/i);
      if (match) return match[1].toLowerCase();
    }
    return '';
  }

  async function acceptCoopInvite(token) {
    try {
      const result = await coopApi('coop_accept_invite', { token });
      $('modal').classList.remove('open');
      activateCoopSession(result.session);
      // Joining an existing kitten completes only the invitee's onboarding flag.
      // Do not change the shared pet, its name, inventory, currency or progress.
      const ownName = String(tg?.initDataUnsafe?.user?.first_name || '').trim().slice(0,18);
      if (!state.ownerName && ownName) state.ownerName = ownName;
      state.onboardingDone = true;
      state.introVersion = 1;
      if (personalCoopState) {
        personalCoopState.ownerName = state.ownerName || ownName || 'Хозяин';
        personalCoopState.onboardingDone = true;
        personalCoopState.introVersion = 1;
        try { localStorage.setItem(COOP_PERSONAL_KEY, JSON.stringify(personalCoopState)); } catch {}
      }
      $('intro').classList.remove('open');
      render();
      save();
      toast('Общий питомец создан! Теперь вы заботитесь о нём вдвоём 🐾');
    } catch (error) {
      toast(error.code === 'PLAYER_ALREADY_IN_COOP'
        ? 'Один из игроков уже состоит в совместной игре.'
        : 'Не удалось принять приглашение. Возможно, срок ссылки истёк.');
    }
  }

  async function startCoopSystem() {
    if (!COOP_API_URL) {
      if (coopLaunchToken()) toast('Совместная игра ещё не подключена к серверу.');
      return;
    }
    await syncCoopStatus();
    const token = coopLaunchToken();
    if (token && !activeCoop) {
      try {
        const preview = await coopApi('coop_preview_invite', { token });
        openModal(
          '<h3>🐾 Совместный питомец</h3>' +
          '<p class="modal-sub">Игрок <b>' + escapeHtml(preview.inviterName) + '</b> приглашает тебя выращивать одного питомца вместе. У вас будет общий прогресс и общие монетки.</p>' +
          '<button class="primary-btn" id="acceptCoopInvite">Принять приглашение ♡</button>' +
          '<button class="upgrade-buy" id="declineCoopInvite">Не сейчас</button>'
        );
        $('acceptCoopInvite').onclick = () => acceptCoopInvite(token);
        $('declineCoopInvite').onclick = () => $('modal').classList.remove('open');
      } catch (error) { toast('Приглашение недействительно или уже использовано.'); }
    }
    if (!coopSyncTimer) coopSyncTimer = setInterval(syncCoopStatus, 3000);
  }

  function shareCoopInvite(token) {
    const link = 'https://t.me/KittyForAngelina_bot/tabbylove?startapp=coop_' + encodeURIComponent(token);
    const message = 'Давай вместе выращивать одного питомца в Tabby Love! 🐾';
    const share = 'https://t.me/share/url?url=' + encodeURIComponent(link) + '&text=' + encodeURIComponent(message);
    if (tg?.openTelegramLink) tg.openTelegramLink(share);
    else window.open(share, '_blank');
  }

  async function inviteCoop() {
    if (activeCoop) return toast('Вы уже вместе выращиваете питомца ♡');
    if (!COOP_API_URL) return toast('Совместная игра пока не подключена к серверу.');
    // Always request a fresh invitation; the server invalidates any previous unused link.
    try {
      const result = await coopApi('coop_create_invite', { data: coopSharedSnapshot() });
      pendingCoopInviteToken = result.token;
      localStorage.setItem(COOP_PENDING_KEY, pendingCoopInviteToken);
      shareCoopInvite(pendingCoopInviteToken);
      settingsMenu();
      toast('Ссылка-приглашение готова. Ждём второго игрока ♡');
    } catch (error) {
      toast(error.code === 'ALREADY_IN_COOP' ? 'Ты уже состоишь в совместной игре.' : 'Не удалось создать приглашение. Открой игру через Telegram.');
    }
  }

  function confirmLeaveCoop() {
    if (!activeCoop) return;
    openModal(
      '<h3>Покинуть совместную игру?</h3>' +
      '<p class="modal-sub">Общий питомец, монетки и весь прогресс вашей пары будут удалены для обоих. У каждого вернётся его личный питомец.</p>' +
      '<div class="quick-row"><button class="upgrade-buy" id="cancelLeaveCoop">Остаться</button><button class="primary-btn" id="confirmLeaveCoop">Покинуть</button></div>'
    );
    $('cancelLeaveCoop').onclick = settingsMenu;
    $('confirmLeaveCoop').onclick = async () => {
      $('confirmLeaveCoop').disabled = true;
      try {
        await coopApi('coop_leave');
        $('modal').classList.remove('open');
        endCoopLocally(false);
        toast('Ты покинул(а) совместную игру. Можно начать заново ♡');
      } catch (error) {
        $('confirmLeaveCoop').disabled = false;
        toast('Не удалось выйти. Проверь соединение и попробуй ещё раз.');
      }
    };
  }

  function save() {
    state.last = Date.now();
    if (activeCoop) {
      queueCoopSave();
      return;
    }
    try { localStorage.setItem(KEY, JSON.stringify(state)); }
    catch (e) { toast('Не удалось сохранить игру на этом устройстве.'); }
    queueCloudSave();
  }
  const clamp = v => Math.max(0, Math.min(100, v));
  const round = n => Math.floor(n);
  function levelNeed(level) { return Math.floor(120 * Math.pow(1.38, Math.max(0, level - 1))); }
  function currentBed() { return beds[Math.min(state.rebirths, beds.length - 1)]; }
  function itemIncome() { return items.reduce((sum,it) => sum + (state.itemLevels[it.id] || 0) * it.income, 0); }
  function itemClick() { return items.reduce((sum,it) => sum + (state.itemLevels[it.id] || 0) * it.click, 0); }
  function careMultiplier() {
    let m = 1;
    if (state.hunger < 20) m *= 0.45; else if (state.hunger < 45) m *= 0.75;
    if (state.energy < 15) m *= 0.4; else if (state.energy < 40) m *= 0.75;
    if (state.happy < 20) m *= 0.75;
    return m;
  }
  function incomePerSecond() { return Math.max(1, round((1 + state.incomeLevel * 2 + itemIncome()) * (1 + state.rebirths * 0.25) * careMultiplier())); }
  function clickReward() { return Math.max(1, 1 + state.clickLevel * 2 + itemClick()) * (1 + state.rebirths * 0.25); }
  function wellCaredBonusActive() {
    return state.hunger >= 80 && state.happy >= 80 && state.energy >= 80 && state.clean >= 80;
  }
  function totalIncomePerSecond() {
    const passive = incomePerSecond();
    if (!wellCaredBonusActive()) return passive;
    // A well-cared-for cat boosts passive income by 25% and earns one normal
    // tap reward automatically every second.
    return Math.round(passive * 1.25) + round(clickReward());
  }
  const NEED_RATE_PER_MINUTE = 100 / 3; // от 100 до 0 примерно за 3 минуты
  function decayNeeds(elapsedMs, whileAway = false) {
    const minutes = Math.max(0, Number(elapsedMs) || 0) / 60000;
    const rate = NEED_RATE_PER_MINUTE * (whileAway ? 2 : 1);
    state.hunger = clamp(state.hunger - minutes * rate);
    state.happy = clamp(state.happy - minutes * rate);
    state.energy = clamp(state.energy - minutes * rate);
    state.clean = clamp(state.clean - minutes * rate);
  }
  function applyOffline() {
    state.offlineEarned = 0;
    const now = Date.now();
    const elapsed = Math.max(0, Math.min(30 * 24 * 60 * 60000, now - (state.last || now)));
    if (elapsed > 1000) {
      const offlineCap = 1000 * ((state.rebirths || 0) + 1);
      const earned = Math.min(offlineCap, round(totalIncomePerSecond() * elapsed / 1000));
      state.coins += earned; state.totalEarned += earned;
      decayNeeds(elapsed, true);
      state.offlineEarned = earned;
      state.offlineMinutes = round(elapsed / 60000);
    }
    state.needsAt = now;
    state.visits = (state.visits || 0) + 1;
    save();
    if (state.offlineEarned > 0) setTimeout(() => toast('Пока тебя не было, котик заработал +' + state.offlineEarned + ' 🪙'), 500);
  }
  function toast(t) {
    const el = $('toast'); if (!el) return;
    el.textContent = t; el.classList.add('show');
    clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 2600);
  }
  function bubble(t) { const speech = $('speech'); const scene = $('scene'); if (speech && scene && speech.parentElement !== scene) scene.appendChild(speech); speech.textContent = t; speech.classList.add('show'); clearTimeout(bubble.timer); bubble.timer = setTimeout(() => $('speech').classList.remove('show'), 2100); }
  let emotionUntil = 0;
  function selectedCatImage() { return images[state.catSkin] || images.normal; }
  function setCat(key, line) {
    // Keep the chosen portrait stable; actions animate the wrapper and speech bubble only.
    emotionUntil = Date.now() + 500;
    if (line) bubble(line);
    $('petWrap').classList.remove('bounce'); void $('petWrap').offsetWidth; $('petWrap').classList.add('bounce');
  }
  function applyTheme() {
    const colors={pink:['#100d13','#171019'],white:['#f7f7f7','#ffffff'],amoled:['#000000','#000000']};
    const pair=colors[state.theme]||colors.pink;
    if(tg){try{tg.setBackgroundColor(pair[0]);tg.setHeaderColor(pair[1]);}catch(e){}}
  }
  function render() {
    document.body.dataset.theme = state.theme || 'pink';
    applyTheme();
    renderRoomDecor();
    $('coins').textContent = round(state.coins).toLocaleString('ru-RU');
    $('petName').textContent = state.name;
    $('streakValue').textContent = state.loginStreak || 0;
    $('ownerMini').textContent = state.ownerName || 'Хозяин';
    if (Date.now() >= emotionUntil && $('petImage').getAttribute('src') !== selectedCatImage()) $('petImage').src = selectedCatImage();
    $('level').textContent = state.level;
    $('xpText').textContent = round(state.xp) + ' / ' + levelNeed(state.level) + ' опыта';
    $('incomeValue').textContent = totalIncomePerSecond().toLocaleString('ru-RU') + ' 🪙/сек';
    $('clickValue').textContent = '+' + round(clickReward()) + ' 🪙';
    const careBonusNote = $('careBonusValue');
    if (careBonusNote) {
      const bonusOn = wellCaredBonusActive();
      careBonusNote.hidden = !bonusOn;
      careBonusNote.textContent = bonusOn
        ? '✨ Бонус заботы: +25% к пассивному доходу и авто-клик +' + round(clickReward()) + ' 🪙/сек'
        : '';
    }
    $('rebirthValue').textContent = state.rebirths;
    setStat('hunger',state.hunger); setStat('happy',state.happy); setStat('energy',state.energy); setStat('clean',state.clean);
    updateMood();
    const hungry = state.hunger < 20; const dirty = state.clean < 20;
    const limits = {feed:state.hunger>94,play:hungry||state.energy<18||state.happy>=95,pet:state.energy<1||state.happy>=98,wash:state.clean>97,sleep:state.energy>=95};
    document.querySelectorAll('[data-action]').forEach(btn=>{const key=btn.dataset.action; if(key==='click')return; btn.disabled=!!limits[key]; btn.classList.toggle('care-disabled',!!limits[key]);});
    renderCoopStatus();
  }
  function setStat(k,v) { $(k+'Val').textContent = Math.round(v)+'%'; $(k+'Bar').style.width = v+'%'; }
  function updateMood() {
    let key='normal', tag='спокойный котик ♡';
    if (state.energy < 22) {key='sleep';tag='хочет спать';}
    else if (state.hunger < 22) {key='sad';tag='проголодался';}
    else if (state.happy < 25) {key='cry';tag='немного грустит';}
    else if (state.happy > 80) {key='happy';tag='счастливый котик ♡';}
    $('moodTag').textContent = tag;
  }
  function gainXP(n) {
    state.xp += n;
    let ups = 0;
    while (state.xp >= levelNeed(state.level)) {
      state.xp -= levelNeed(state.level); state.level++; state.coins += Math.floor(30 + state.level * 7); ups++;
    }
    if (ups) toast('Новый уровень! +' + ups + ' уровень(я) и бонусные монетки 🎉');
  }
  function act(a) {
    document.body.dataset.action='1'; let msg='', img='normal';
    if (a==='feed') {
      if (state.hunger>94) return toast('Котик уже совсем сытый ♡');
      state.hunger=clamp(state.hunger+6); state.happy=clamp(state.happy+1); img='lick'; msg='Ням-ням! Спасибо!';
    } else if (a==='play') {
      if (state.hunger < 20) return toast('Котик проголодался. Сначала покорми его!');
      if (state.energy<30) return toast('Котик устал, пусть отдохнёт');
      if (state.happy>=95) return toast('Котик уже наигрался и очень доволен ♡');
      state.happy=clamp(state.happy+7); gainXP(12); img='play'; msg='Ура! Ещё поиграем?';
    } else if (a==='pet') {
      if (state.energy < 5) return toast('Котик слишком устал, дай ему отдохнуть');
      if (state.happy>=98) return toast('Котик уже получил достаточно ласки ♡');
      state.happy=clamp(state.happy+5); gainXP(3); img='love'; msg='Мррр… так приятно ♡';
    } else if (a==='wash') {
      if (state.clean>97) return toast('Котик уже чистенький ♡');
      state.clean=clamp(state.clean+20); state.happy=clamp(state.happy+2); img='surprise'; msg='Теперь я чистенький!';
    } else if (a==='sleep') {
      if (state.energy >= 95) return toast('Котик совсем не хочет спать — энергии и так много!');
      state.energy=clamp(state.energy+18); img='sleep'; msg='Сладких снов… zZ';
    } else if (a==='click') {
      const earned = round(clickReward()); state.coins += earned; state.totalEarned += earned; state.totalClicks++;
      gainXP(2 + state.clickLevel); img='excited';
      const clickLines = ['Мур-мур! Спасибо за внимание ♡','Мяу! Ещё монетку?','Мррр… как приятно!','Мяу-мяу! Ты супер!','Пур-пур-пур! ♡','Ой, щекотно!','Давай ещё немного поиграем!'];
      msg = clickLines[Math.floor(Math.random() * clickLines.length)];
    }
    save(); render(); setCat(img,msg); delete document.body.dataset.action;
  }
  document.querySelectorAll('[data-action]').forEach(b => b.addEventListener('click', () => act(b.dataset.action)));
  const petSurface = $('petWrap');
  const petImage = $('petImage');
  let suppressPetClickUntil = 0;
  petSurface.addEventListener('click', () => {
    if (roomEditing || Date.now() < suppressPetClickUntil) return;
    act('click');
  });
  petSurface.addEventListener('touchstart', e => { if(!roomEditing)e.preventDefault(); }, {passive:false});
  petSurface.addEventListener('touchend', e => {
    if(roomEditing)return;
    e.preventDefault();
    suppressPetClickUntil = Date.now() + 600;
    act('click');
  }, {passive:false});
  ['contextmenu','dragstart','selectstart'].forEach(type => petSurface.addEventListener(type, e => e.preventDefault()));
  petImage.setAttribute('draggable','false');
  petImage.setAttribute('aria-label','Нажми, чтобы получить монетки');
  function settingsMenu() {
    const coopPanel = activeCoop
      ? '<section class="settings-section"><h4>🐾 Совместная игра</h4><p class="modal-sub">Вы выращиваете питомца вместе с <b>'+escapeHtml(activeCoop.partnerName)+'</b>. У вас общие монетки, уровни и состояние питомца.</p><button class="primary-btn" id="leaveCoopBtn">🚪 Покинуть совместную игру</button></section>'
      : pendingCoopInviteToken
        ? '<section class="settings-section"><h4>🐾 Совместная игра</h4><p class="modal-sub">Приглашение отправлено. Как только друг примет ссылку, вы начнёте выращивать одного питомца вместе.</p><button class="primary-btn" id="sendCoopInvite">💌 Отправить ссылку ещё раз</button></section>'
        : '<section class="settings-section"><h4>🐾 Совместная игра</h4><p class="modal-sub">Пригласи друга: у вас будет один питомец, общий баланс, уровни и забота. Покинуть пару можно в любой момент.</p><button class="primary-btn" id="sendCoopInvite">💌 Пригласить друга</button></section>';
    const en=state.lang==='en';
    const themes=[['pink','🩷',en?'Black & pink':'Чёрно-розовая',en?'Soft pink accents':'Мягкие розовые акценты'],['white','☀️',en?'White':'Светлая',en?'Light interface':'Светлый интерфейс'],['amoled','🌑','AMOLED',en?'Pure black, white text and pink accents':'Чёрный фон, белый текст и розовые акценты']];
    openModal('<h3>⚙️ '+(en?'Settings':'Настройки')+'</h3><p class="modal-sub">'+(en?'Personalize your game. Changes are saved automatically.':'Настрой игру под себя. Все изменения сохраняются автоматически.')+'</p>'+
      '<section class="settings-section"><h4>🎨 '+(en?'Game theme':'Тема всей игры')+'</h4><div class="theme-options">'+themes.map(t=>'<button class="theme-option '+(state.theme===t[0]?'selected':'')+'" data-theme-choice="'+t[0]+'"><span class="theme-emoji">'+t[1]+'</span><span class="theme-copy"><b>'+t[2]+'</b><small>'+t[3]+'</small></span><span class="theme-check">'+(state.theme===t[0]?'✓':'')+'</span></button>').join('')+'</div></section>'+
      '<section class="settings-section"><h4>🌐 '+(en?'Language':'Язык')+'</h4><div class="settings-language"><button class="theme-option '+(!en?'selected':'')+'" data-lang="ru">🇷🇺 Русский <span>'+(en?'':'✓')+'</span></button><button class="theme-option '+(en?'selected':'')+'" data-lang="en">🇬🇧 English <span>'+(en?'✓':'')+'</span></button></div></section>'+
      '<section class="settings-section"><h4>🐱 '+(en?'Cat picture':'Картинка котика')+'</h4><p class="modal-sub">'+(en?'Choose your cat sticker':'Выбери любимый стикер котика')+'</p><button class="primary-btn" id="settingsCatSkin">🖼️ '+(en?'Choose picture':'Выбрать картинку')+'</button></section>'+
      coopPanel);
    document.querySelectorAll('[data-theme-choice]').forEach(b=>b.onclick=()=>{state.theme=b.dataset.themeChoice;save();render();settingsMenu();});
    document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{state.lang=b.dataset.lang;save();applyLanguage();settingsMenu();});
    $('settingsCatSkin').onclick=chooseCatSkin;
    if ($('sendCoopInvite')) $('sendCoopInvite').onclick=inviteCoop;
    if ($('leaveCoopBtn')) $('leaveCoopBtn').onclick=confirmLeaveCoop;
  }
  function applyLanguage(){
    const en=state.lang==='en';
    document.documentElement.lang=en?'en':'ru';
    const map=en?{'ТВОЙ МАЛЕНЬКИЙ ДРУГ':'YOUR LITTLE FRIEND','ДОМАШНИЙ ПИТОМЕЦ':'YOUR PET','Хозяин:':'Owner:','Уровень':'Level','опыта':'XP','Пассивный доход':'Passive income','За клик по котику':'Per cat click','Перерождения':'Rebirths','Сытость':'Hunger','Настроение':'Mood','Энергия':'Energy','Чистота':'Cleanliness','Покормить':'Feed','Играть':'Play','Погладить':'Pet','Помыть':'Wash','Сон':'Sleep','Домой':'Home','Магазин':'Shop','Коллекция':'Collection','Профиль':'Profile','Нажимай на котика — получай монетки и опыт!':'Tap the cat to earn coins and XP!'}:{'YOUR LITTLE FRIEND':'ТВОЙ МАЛЕНЬКИЙ ДРУГ','YOUR PET':'ДОМАШНИЙ ПИТОМЕЦ','Owner:':'Хозяин:','Level':'Уровень','XP':'опыта','Passive income':'Пассивный доход','Per cat click':'За клик по котику','Rebirths':'Перерождения','Hunger':'Сытость','Mood':'Настроение','Energy':'Энергия','Cleanliness':'Чистота','Feed':'Покормить','Play':'Играть','Pet':'Погладить','Wash':'Помыть','Sleep':'Сон','Home':'Домой','Upgrades':'Улучшения','Collection':'Коллекция','Profile':'Профиль','Tap the cat to earn coins and XP!':'Нажимай на котика — получай монетки и опыт!'};
    document.querySelectorAll('.app-shell, #intro').forEach(root=>{const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while(n=walker.nextNode()){let t=n.nodeValue;for(const [a,b] of Object.entries(map))t=t.split(a).join(b);n.nodeValue=t;}});
  }
  function openModal(html) { $('modalContent').innerHTML=html; $('modal').classList.add('open'); applyLanguage(); }
  $('modalClose').onclick=()=>$('modal').classList.remove('open');
  $('settingsBtn').onclick=settingsMenu;
  $('modal').addEventListener('click',e=>{if(e.target===$('modal'))$('modal').classList.remove('open');});
  const decorItems = [{"id":"wallpaper_pink","type":"wallpaper","name":"Обои «Клубничный крем»","emoji":"🌸","price":0,"desc":"Нежные розово-персиковые стены"},{"id":"wallpaper_sky","type":"wallpaper","name":"Обои «Голубое облако»","emoji":"☁️","price":450,"desc":"Пастельный небесно-голубой оттенок"},{"id":"wallpaper_lilac","type":"wallpaper","name":"Обои «Сиреневый сон»","emoji":"💜","price":700,"desc":"Тёплая сиреневая комната"},{"id":"sofa_basic","type":"sofa","name":"Диванчик «Зефир»","emoji":"🛋️","price":0,"desc":"Мягкий диванчик в едином стиле"},{"id":"sofa_mint","type":"sofa","name":"Диванчик «Мята»","emoji":"🛋️","price":900,"desc":"Мятная обивка и кремовые подушки"},{"id":"sofa_lilac","type":"sofa","name":"Диванчик «Лаванда»","emoji":"🛋️","price":1300,"desc":"Лавандовая обивка с мягкими формами"},{"id":"tv_basic","type":"tv","name":"Телевизор «Ретро»","emoji":"📺","price":0,"desc":"Маленький телевизор на тумбе"},{"id":"tv_pink","type":"tv","name":"Телевизор «Розовый»","emoji":"📺","price":850,"desc":"Телевизор с розовой рамкой"},{"id":"rug_rose","type":"rug","name":"Коврик «Розовый цветок»","emoji":"🌷","price":350,"desc":"Пушистый коврик на полу"},{"id":"painting_cat","type":"painting","name":"Картина «Котик»","emoji":"🖼️","price":500,"desc":"Милая картина над диваном"},{"id":"litter_peach","type":"litter","name":"Лоток «Персик»","emoji":"🐾","price":420,"desc":"Аккуратный кошачий лоток"},{"id":"plant_mini","type":"plant","name":"Цветок в горшочке","emoji":"🪴","price":300,"desc":"Небольшое комнатное растение"},{"id":"shelf_books","type":"shelf","name":"Полочка с книжками","emoji":"📚","price":650,"desc":"Уютная настенная полочка"},{"id":"wallpaper_peach","type":"wallpaper","name":"Обои «Персиковый мусс»","emoji":"🍑","price":550,"desc":"Тёплый персиковый оттенок"},{"id":"wallpaper_stars","type":"wallpaper","name":"Обои «Звёздная ночь»","emoji":"🌙","price":950,"desc":"Ночное небо с мягким сиянием"},{"id":"wallpaper_sage","type":"wallpaper","name":"Обои «Шалфей»","emoji":"🌿","price":800,"desc":"Спокойный зелёный пастельный цвет"},{"id":"rug_cloud","type":"rug","name":"Ковёр «Облачко»","emoji":"☁️","price":620,"desc":"Пушистый светлый коврик"},{"id":"rug_checker","type":"rug","name":"Ковёр «Клеточка»","emoji":"🟪","price":740,"desc":"Мягкий коврик в клетку"},{"id":"painting_moon","type":"painting","name":"Постер «Луна»","emoji":"🌙","price":580,"desc":"Лунный постер на стену"},{"id":"plant_tall","type":"plant","name":"Высокий фикус","emoji":"🪴","price":690,"desc":"Зелёный акцент для комнаты"},{"id":"shelf_cloud","type":"shelf","name":"Полка «Облачко»","emoji":"☁️","price":720,"desc":"Минималистичная полочка"},{"id":"sofa_cocoa","type":"sofa","name":"Диванчик «Какао»","emoji":"🛋️","price":1150,"desc":"Тёплая шоколадно-бежевая обивка"},{"id":"tv_mint","type":"tv","name":"Телевизор «Мята»","emoji":"📺","price":990,"desc":"Мятная рамка в ретро-стиле"}];
  function applyDecorLayout(key,el){
    if(!el)return;
    const p=state.decorLayout&&state.decorLayout[key];
    if(!p)return;
    if(Number.isFinite(p.x)&&Number.isFinite(p.y)){
      el.style.left=p.x+'%';el.style.top=p.y+'%';el.style.right='auto';el.style.bottom='auto';
    }
    if(Number.isFinite(p.dx)&&Number.isFinite(p.dy)){
      const rect=$('scene').getBoundingClientRect();
      el.style.translate=(p.dx/100*rect.width)+'px '+(p.dy/100*rect.height)+'px';
    }
    if(Number.isFinite(p.scale))el.style.scale=String(Math.max(.55,Math.min(1.5,p.scale)));
  }
  function renderRoomDecor(){
    const roomScene=$('scene');if(!roomScene)return;
    const eq=state.decorEquipped||{};
    roomScene.dataset.wallpaper=eq.wallpaper||'';
    const backgrounds={
      wallpaper_pink:'linear-gradient(180deg,#f3cbdc 0%,#f9e4ed 66%,#e8bfd2 67%,#c995b1 100%)',
      wallpaper_sky:'linear-gradient(180deg,#b9d5e2 0%,#e3eaf0 66%,#c4d6df 67%,#9eb7c7 100%)',
      wallpaper_lilac:'linear-gradient(180deg,#c8b8d8 0%,#eadbed 66%,#cdb6d4 67%,#a88eaf 100%)',
      wallpaper_peach:'linear-gradient(180deg,#f5c7ad 0%,#fbe4d8 66%,#e9c1ac 67%,#cb9c84 100%)',
      wallpaper_stars:'linear-gradient(180deg,#30344f 0%,#555b83 66%,#353b5d 67%,#242941 100%)',
      wallpaper_sage:'linear-gradient(180deg,#b9c9b5 0%,#e2eadc 66%,#c4d3bd 67%,#9cad96 100%)'
    };
    if(backgrounds[eq.wallpaper])roomScene.style.setProperty('background',backgrounds[eq.wallpaper],'important');
    else roomScene.style.removeProperty('background');

    const selectors={sofa:'.room-sofa',tv:'.decor-tv',rug:'.decor-rug',painting:'.decor-painting',litter:'.decor-litter',plant:'.decor-plant',shelf:'.decor-shelf'};
    Object.entries(selectors).forEach(([key,selector])=>{
      const el=roomScene.querySelector(selector);
      if(!el)return;
      el.hidden=!eq[key]||!state.decorOwned.includes(eq[key]);
      if(key==='sofa'||key==='tv'||key==='plant')el.dataset.style=eq[key]||'';
      applyDecorLayout(key,el);
    });
    const table=roomScene.querySelector('.decor-tv-table');
    if(table){table.hidden=!eq.tv||!state.decorOwned.includes(eq.tv);applyDecorLayout('tv-table',table);}
    const pet=$('petWrap');
    if(pet){pet.style.scale=String(state.petScale||1);applyDecorLayout('pet',pet);}
    applyAllRoomLayouts();
  }
  function decorShopMarkup(){
    const groups=[['wallpaper','🎨 Обои'],['sofa','🛋️ Диваны'],['tv','📺 Телевизоры'],['rug','🧸 Коврики'],['painting','🖼️ Картины'],['litter','🐾 Лотки'],['plant','🪴 Растения'],['shelf','📚 Полочки']];
    const cards=groups.map(([type,title])=>'<div class="decor-group"><h4>'+title+'</h4><div class="decor-grid">'+decorItems.filter(d=>d.type===type).map(d=>{
      const owned=state.decorOwned.includes(d.id),equipped=state.decorEquipped[type]===d.id;
      const cost=adjustedPrice(d.price);
      return '<article class="decor-card"><div class="decor-preview">'+d.emoji+'</div><b>'+d.name+'</b><small>'+d.desc+'</small><button class="upgrade-buy" data-decor="'+d.id+'" '+(!owned&&state.coins<cost?'disabled':'')+'>'+(equipped?'✓ Установлено':owned?'Установить':cost===0?'Получить бесплатно':'Купить · '+cost.toLocaleString('ru-RU')+' 🪙')+'</button></article>';
    }).join('')+'</div></div>').join('');
    return '<section class="decor-store"><div class="upgrade-section-title"><span>🏡</span><div><b>Декор комнаты</b><small>Только внешний вид, без игровых бонусов</small></div></div><div class="upgrade-wallet"><span>ТВОЙ БАЛАНС</span><b>🪙 '+state.coins.toLocaleString('ru-RU')+'</b></div>'+cards+'</section>';
  }
  function bindDecorShop(){
    document.querySelectorAll('[data-decor]').forEach(b=>b.onclick=()=>{
      const d=decorItems.find(x=>x.id===b.dataset.decor); if(!d)return;
      const owned=state.decorOwned.includes(d.id);
      const cost=adjustedPrice(d.price);
      if(!owned){if(state.coins<cost)return toast('Пока не хватает монеток 🪙');state.coins-=cost;state.decorOwned.push(d.id);}
      state.decorEquipped[d.type]=d.id;
      save();render();roomCustomize();toast('Предмет установлен в комнате ♡');
    });
  }
  function roomCustomize(){
    openModal('<h3>🏡 Комната</h3><p class="modal-sub">Выбирай мебель и украшения. Чтобы менять расположение предметов, открой отдельный редактор комнаты.</p>'+decorShopMarkup()+
      '<button class="primary-btn" id="startRoomEdit" style="width:100%;margin-top:12px">✥ Открыть редактор комнаты</button>'+
      '<button class="upgrade-buy" id="askRoomRestore" style="width:100%;margin-top:9px">↩ Восстановить стандартную комнату</button>');
    bindDecorShop();
    $('startRoomEdit').onclick=()=>{startRoomEdit();};
    $('askRoomRestore').onclick=()=>{
      openModal('<h3>↩ Восстановить комнату?</h3><p class="modal-sub">Вернуть стандартные обои, диван и телевизор, сбросить расположение и размеры? Купленные предметы и прогресс сохранятся.</p><div class="quick-row"><button class="upgrade-buy" id="cancelRoomRestore">Нет</button><button class="primary-btn" id="confirmRoomRestore">Да, восстановить</button></div>');
      $('cancelRoomRestore').onclick=roomCustomize;
      $('confirmRoomRestore').onclick=()=>{
        state.decorEquipped={wallpaper:'wallpaper_pink',sofa:'sofa_basic',tv:'tv_basic'};
        state.decorOwned=[...new Set([...(state.decorOwned||[]),'wallpaper_pink','sofa_basic','tv_basic'])];
        resetRoomLayout(true);
        render();save();roomCustomize();toast('Комната восстановлена ♡');
      };
    };
  }
  function shop() {
    const itemCard = it => {
      const lv = state.itemLevels[it.id] || 0;
      const cost = itemUpgradeCost(it, lv);
      const mark = it.emoji;
      return '<article class="upgrade-card">' +
        '<div class="upgrade-card-top"><span class="upgrade-mark">' + mark + '</span><span class="upgrade-level">УР. ' + lv + '</span></div>' +
        '<b class="upgrade-name">' + it.name + '</b><small class="upgrade-desc">' + it.desc + '</small>' +
        '<div class="upgrade-bonus"><span>+' + it.income + ' 🪙/сек</span><span>+' + it.click + ' за клик</span></div>' +
        '<button class="upgrade-buy" data-upgrade="' + it.id + '"' + (state.coins < cost ? ' disabled' : '') + '>✨ Улучшить · ' + cost.toLocaleString('ru-RU') + ' 🪙</button></article>';
    };
    const incomeCost = skillUpgradeCost(100, 2.5, state.incomeLevel);
    const clickCost = skillUpgradeCost(75, 2.4, state.clickLevel);
    let html = '<h3>🛍️ Магазин</h3>' + decorShopMarkup() +
      '<p class="modal-sub">Прокачивай предметы по уровням. Стоимость каждого следующего уровня растёт, а уже купленные бонусы остаются навсегда — даже после перерождения.</p>' +
      '<div class="upgrade-wallet"><span>👛 ТВОЙ БАЛАНС</span><b>🪙 ' + round(state.coins).toLocaleString('ru-RU') + '</b></div>' +
      '<div class="upgrade-section-title"><span>01</span><div><b>🧸 Предметы для котика</b><small>Постоянные бонусы к доходу и клику</small></div></div>' +
      '<div class="upgrade-grid">' + items.slice(0, 8).map(itemCard).join('') + '</div>' +
      '<div class="upgrade-section-title"><span>02</span><div><b>🎀 Аксессуары и коллекция</b><small>Дополнительные ступени прокачки</small></div></div>' +
      '<div class="upgrade-grid">' + items.slice(8).map(itemCard).join('') + '</div>' +
      '<div class="upgrade-section-title"><span>03</span><div><b>⚡ Навыки котика</b><small>Отдельные улучшения через кнопки</small></div></div>' +
      '<div class="skill-upgrade-grid">' +
        '<article class="skill-upgrade"><span class="skill-mark">💰</span><b>Автоматический доход</b><small>Уровень ' + state.incomeLevel + ' · следующий уровень добавит +2 🪙/сек</small><button class="upgrade-buy" id="incomeUpgrade"' + (state.coins < incomeCost ? ' disabled' : '') + '>⬆️ Прокачать · ' + incomeCost.toLocaleString('ru-RU') + ' 🪙</button></article>' +
        '<article class="skill-upgrade"><span class="skill-mark">👆</span><b>Сила нажатия</b><small>Уровень ' + state.clickLevel + ' · следующий уровень усилит клик</small><button class="upgrade-buy" id="clickUpgrade"' + (state.coins < clickCost ? ' disabled' : '') + '>Прокачать · ' + clickCost.toLocaleString('ru-RU') + ' 🪙</button></article>' +
      '</div>';
    openModal(html);
    document.querySelectorAll('[data-upgrade]').forEach(b => b.onclick = () => upgradeItem(b.dataset.upgrade));
    $('incomeUpgrade').onclick = upgradeIncome;
    $('clickUpgrade').onclick = upgradeClick;
    bindDecorShop();
  }
  function upgradeItem(id) {
    const it=items.find(x=>x.id===id); if(!it)return;
    const lv=state.itemLevels[id]||0, cost=itemUpgradeCost(it,lv);
    if(state.coins<cost)return toast('Пока не хватает монеток 🪙');
    state.coins-=cost; state.itemLevels[id]=lv+1; if(!state.owned.includes(id))state.owned.push(id);
    save(); render(); shop(); toast(it.name+' улучшен до уровня '+(lv+1)+'!');
  }
  function upgradeIncome() {
    const cost=skillUpgradeCost(100,2.5,state.incomeLevel);
    if(state.coins<cost)return toast('Пока не хватает монеток 🪙');
    state.coins-=cost; state.incomeLevel++; save(); render(); shop(); toast('Пассивный доход увеличен!');
  }
  function upgradeClick() {
    const cost=skillUpgradeCost(75,2.4,state.clickLevel);
    if(state.coins<cost)return toast('Пока не хватает монеток 🪙');
    state.coins-=cost; state.clickLevel++; save(); render(); shop(); toast('Сила клика увеличена!');
  }
  function room() {
    const ownedCount = items.filter(it => (state.itemLevels[it.id] || 0) > 0).length;
    const card = it => {
      const lv = state.itemLevels[it.id] || 0, owned = lv > 0;
      return '<article class="collection-item '+(owned?'owned':'locked')+'">'+
        '<div class="collection-item-head"><span class="collection-item-icon">'+it.emoji+'</span><span class="collection-item-state">'+(owned?'УРОВЕНЬ '+lv:'НЕ ОТКРЫТО')+'</span></div>'+
        '<b class="collection-item-name">'+it.name+'</b>'+
        '<p class="collection-item-desc">'+(owned?'Есть в коллекции котика ♡':'Купи предмет в разделе «Улучшения», чтобы открыть')+'</p>'+
        '<div class="collection-item-bonuses"><span>+'+it.income+' 🪙/сек</span><span>+'+it.click+' за клик</span></div>'+
      '</article>';
    };
    const toys = items.slice(0,8).map(card).join('');
    const accessories = items.slice(8).map(card).join('');
    openModal('<div class="collection-page"><h3>Коллекция</h3>'+
      '<p class="modal-sub">Все вещи, которые можно собрать для котика.</p>'+
      '<div class="collection-summary"><span>СОБРАНО ПРЕДМЕТОВ</span><b>'+ownedCount+' <i>/ '+items.length+'</i></b><div class="collection-progress"><i style="width:'+Math.round(ownedCount/items.length*100)+'%"></i></div></div>'+
      '<div class="collection-heading"><span>01</span><div><b>Игрушки и уют</b><small>Предметы для повседневной жизни</small></div></div><div class="collection-grid">'+toys+'</div>'+
      '<div class="collection-heading"><span>02</span><div><b>Аксессуары</b><small>Особенные вещи для котика</small></div></div><div class="collection-grid">'+accessories+'</div>'+
      '<div class="collection-heading"><span>03</span><div><b>Твои навыки</b><small>Постоянный прогресс</small></div></div><div class="collection-skills">'+
      '<article><span>💰</span><b>Автодоход</b><small>Уровень '+state.incomeLevel+'</small></article>'+
      '<article><span>👆</span><b>Сила клика</b><small>Уровень '+state.clickLevel+'</small></article>'+
      '<article><span>✨</span><b>Перерождения</b><small>'+state.rebirths+'</small></article></div></div>');
  }
  function bedShop() {
    const bed=currentBed();
    const already=state.bedTier>state.rebirths;
    const bedCost=adjustedPrice(bed.price);
    openModal('<h3>🛏️ Новая лежанка</h3><p class="modal-sub">Для следующего перерождения нужна особенная лежанка. Купленные улучшения и предметы не пропадут.</p><div class="bed-card"><div class="emoji">'+bed.emoji+'</div><b>'+bed.name+'</b><p>Требуемый уровень: '+bed.level+'</p><p>Цена: 🪙 '+bedCost.toLocaleString('ru-RU')+'</p><button class="primary-btn" id="buyBed" '+(already?'disabled':'')+'>'+(already?'Уже куплена':'🛒 Купить лежанку')+'</button></div><button class="primary-btn" id="rebirthButton" '+(!already?'disabled':'')+'>Переродиться</button><p class="modal-sub">После перерождения сбросятся монетки, уровень и опыт. Все предметы, их уровни и постоянные улучшения сохранятся. Доход навсегда вырастет на 25%.</p>');
    $('buyBed').onclick=()=>{
      if(state.bedTier>state.rebirths)return;
      if(state.level<bed.level)return toast('Сначала достигни '+bed.level+' уровня!');
      if(state.coins<bedCost)return toast('Нужно ещё '+(bedCost-state.coins).toLocaleString('ru-RU')+' монеток');
      state.coins-=bedCost; state.bedTier=state.rebirths+1; save(); render(); bedShop(); toast('Новая лежанка куплена! ♡');
    };
    $('rebirthButton').onclick=doRebirth;
  }
  function doRebirth() {
    if(state.bedTier<=state.rebirths)return toast('Сначала купи новую лежанку!');
    const next=state.rebirths+1;
    if(!confirm('Переродить котика? Монетки, уровень и опыт сбросятся. Все предметы и их бонусы останутся.'))return;
    state.rebirths=next; state.coins=100; state.level=1; state.xp=0;
    state.hunger=85; state.happy=90; state.energy=80; state.clean=95;
    state.last=Date.now(); save(); render(); $('modal').classList.remove('open');
    toast('Новое начало! Постоянный доход увеличен на 25% ✨');
  }
  function chooseCatSkin() {
    let html='<h3>🎨 Выбери любимую картинку</h3><p class="modal-sub">Все варианты — оригинальные изображения котика.</p><div class="cat-skin-grid">';
    Object.keys(images).forEach(key=>{ html+='<button class="cat-skin-option '+(state.catSkin===key?'selected':'')+'" data-cat-skin="'+key+'"><img src="'+images[key]+'" alt=""><span>'+({normal:'Обычный',sleep:'Сонный',love:'Влюблённый',tea:'С чаем',sad:'Грустный',surprise:'Удивлённый',cake:'С тортом',happy:'Весёлый',cry:'Плачет',play:'Играет',angry:'Сердитый',paw:'Лапка',lick:'Облизывается',excited:'Радостный'}[key]||key)+'</span></button>'; });
    html+='</div>'; openModal(html);
    document.querySelectorAll('[data-cat-skin]').forEach(btn=>btn.onclick=()=>{
      state.catSkin=btn.dataset.catSkin; emotionUntil=0; clearTimeout(setCat.timer);
      save(); render(); $('modal').classList.remove('open'); toast('Картинка котика изменена ♡');
    });
  }
  function profile() {
    const en=state.lang==='en';
    const stat=(emoji,label,value)=>'<div class="profile-tile"><span>'+emoji+'</span><small>'+label+'</small><b>'+value+'</b></div>';
    openModal('<div class="profile-hero"><div class="profile-avatar"><img src="'+selectedCatImage()+'" alt=""></div><div><span class="profile-kicker">TABBY LOVE CLUB</span><h3>'+escapeHtml(state.name)+'</h3><p>'+(en?'Your lovely companion':'Твой пушистый компаньон')+'</p></div></div><div class="profile-grid">'+
      stat('⭐',en?'Level':'Уровень',state.level)+stat('🪙',en?'Coins':'Монетки',round(state.coins).toLocaleString(en?'en-US':'ru-RU'))+
      stat('💰',en?'Income / sec':'Доход / сек',totalIncomePerSecond())+stat('🔥',en?'Login streak':'Серия входов',state.loginStreak+' '+(en?'days':'дн.'))+
      stat('🧸',en?'Items':'Предметы',state.owned.length)+stat('✨',en?'Rebirths':'Перерождения',state.rebirths)+
      stat('🏆',en?'Total earned':'Всего заработано',round(state.totalEarned).toLocaleString(en?'en-US':'ru-RU'))+stat('👤',en?'Owner':'Хозяин',escapeHtml(state.ownerName||'—'))+
      '</div><div class="profile-actions"><button class="primary-btn" id="profileRename">✏️ '+(en?'Rename pet':'Переименовать котика')+'</button><button class="primary-btn" id="profileSettings">⚙️ '+(en?'Settings':'Настройки')+'</button></div>');
    $('profileRename').onclick=rename;$('profileSettings').onclick=settingsMenu;
  }
  function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  function rename() {
    const en=state.lang==='en';
    openModal('<h3>✏️ '+(en?'Names & characters':'Имена и персонажи')+'</h3><p class="modal-sub">'+(en?'Edit the names and gender of your cat and character.':'Измени имя и пол котика, а также имя и пол своего персонажа.')+'</p>'+
      '<section class="settings-section"><h4>🐱 '+(en?'Your cat':'Твой котик')+'</h4><label class="form-label" for="nameInput">'+(en?'Cat name':'Имя котика')+'</label><input id="nameInput" maxlength="18" value="'+escapeHtml(state.name)+'" class="text-input"><div class="gender-choice"><label><input type="radio" name="catGender" value="male" '+(state.catGender==='male'?'checked':'')+'> '+(en?'Male':'Мальчик')+'</label><label><input type="radio" name="catGender" value="female" '+(state.catGender==='female'?'checked':'')+'> '+(en?'Female':'Девочка')+'</label></div></section>'+
      '<section class="settings-section"><h4>👤 '+(en?'Your character':'Твой персонаж')+'</h4><label class="form-label" for="ownerNameEdit">'+(en?'Character name':'Имя персонажа')+'</label><input id="ownerNameEdit" maxlength="18" value="'+escapeHtml(state.ownerName||'')+'" class="text-input"><div class="gender-choice"><label><input type="radio" name="ownerGenderEdit" value="female" '+(state.ownerGender==='female'?'checked':'')+'> '+(en?'Female':'Женский род')+'</label><label><input type="radio" name="ownerGenderEdit" value="male" '+(state.ownerGender==='male'?'checked':'')+'> '+(en?'Male':'Мужской род')+'</label></div></section>'+
      '<button class="primary-btn" id="saveName">💗 '+(en?'Save changes':'Сохранить изменения')+'</button>');
    $('saveName').onclick=()=>{const catName=$('nameInput').value.trim(),owner=$('ownerNameEdit').value.trim();if(!catName||!owner)return toast(en?'Enter both names':'Заполни оба имени');state.name=catName;state.ownerName=owner;state.catGender=document.querySelector('input[name="catGender"]:checked')?.value||'male';state.ownerGender=document.querySelector('input[name="ownerGenderEdit"]:checked')?.value||'female';save();render();$('modal').classList.remove('open');toast(en?'Changes saved ♡':'Изменения сохранены ♡');};
  }
  function startIntro() {
    if (Number(state.introVersion || 0) >= 1) return;
    const layer = $('intro');
    if (!layer) return;
    const joiningCoop = !!coopLaunchToken();
    layer.classList.add('open');
    const box = $('introBox'), next = $('introNext'), form = $('introNameForm');
    const steps = Array.from(form.querySelectorAll('[data-intro-step]'));
    const stepNext = $('introStepNext');
    let currentStep = 0;
    // Re-show the introduction once after this update, while keeping old names as defaults.
    $('introName').value = joiningCoop ? '' : (state.name && state.name !== 'Пончик' ? state.name : '');
    $('ownerNameInput').value = state.ownerName && state.ownerName !== 'Хозяин' ? state.ownerName : '';
    // An invited newcomer is joining the inviter's existing pet, so only ask for
    // their own profile details; do not make them create/rename a second cat.
    form.querySelectorAll('input[name="introCatGender"]').forEach(input => {
      input.checked = input.value === state.catGender;
    });
    form.querySelectorAll('input[name="ownerGender"]').forEach(input => {
      input.checked = input.value === state.ownerGender;
    });
    const showStep = index => {
      currentStep = index;
      steps.forEach((step, i) => step.hidden = i !== index);
      const titles = joiningCoop
        ? ['Сначала познакомимся с котиком!','', 'Как зовут тебя?','Как к тебе обращаться?']
        : ['Сначала познакомимся с котиком!','Как назовём нового друга?','А как зовут его человека?','Как к тебе обращаться?'];
      $('introLead').textContent = titles[index];
      stepNext.textContent = index === steps.length - 1 ? 'Завершить знакомство ♡' : 'Далее →';
      if (index === 1) $('introName').focus();
      if (index === 2) $('ownerNameInput').focus();
    };
    if (state.onboardingDone && !state.ownerName) {
      $('introLead').textContent = 'Осталось познакомить котика с хозяином!';
      $('introName').value = state.name || '';
      box.classList.add('opening'); box.parentElement.classList.add('revealing');
      next.hidden = true; form.classList.add('visible'); showStep(2);
    }
    next.onclick = () => {
      if (box.classList.contains('opening')) return;
      box.classList.add('opening'); box.parentElement.classList.add('revealing'); next.disabled = true;
      setTimeout(() => {
        form.classList.add('visible');
        next.hidden = true;
        showStep(joiningCoop ? 2 : 0);
      }, 1350);
    };
    stepNext.onclick = () => {
      if (!joiningCoop && currentStep === 1 && !$('introName').value.trim()) { $('introName').focus(); return; }
      if (currentStep === 2 && !$('ownerNameInput').value.trim()) { $('ownerNameInput').focus(); return; }
      if (currentStep < steps.length - 1) { showStep(currentStep + 1); return; }
      const ownerName = $('ownerNameInput').value.trim().slice(0,18);
      if (!ownerName) return;
      if (joiningCoop) {
        // Keep the inviter's pet name, gender and progress untouched.
        state.ownerName = ownerName;
        state.ownerGender = document.querySelector('input[name="ownerGender"]:checked')?.value || 'female';
        state.onboardingDone = true;
        state.introVersion = 1;
        save(); render(); layer.classList.remove('open');
        toast('Отлично! Сейчас познакомимся с общим котиком 🐾');
        return;
      }
      const catName = $('introName').value.trim().slice(0,18);
      if (!catName) { $('introName').focus(); return; }
      state.name = catName; state.ownerName = ownerName;
      state.catGender = document.querySelector('input[name="introCatGender"]:checked')?.value || 'male';
      state.ownerGender = document.querySelector('input[name="ownerGender"]:checked')?.value || 'female';
      if (!state.onboardingDone) {
        state.hunger = 100; state.happy = 100; state.energy = 100; state.clean = 100;
        state.last = Date.now(); state.needsAt = Date.now();
      }
      state.onboardingDone = true;
      state.introVersion = 1;
      save(); render(); layer.classList.remove('open');
      toast('Теперь '+catName+' и '+ownerName+' — одна команда ♡');
    };
    form.onsubmit = e => e.preventDefault();
  }
  $('renameBtn').onclick=rename;
  const scene=$('scene');
  const roomEditorOverlay=$('roomEditorOverlay');
  const roomEditorStage=$('roomEditorStage');
  const sizeInput=$('editorSize');
  const roomEditorSizeValue=$('editorSizeValue');
  let roomEditorPlaceholder=null;
  let roomEditing=false;
  let selectedRoomKey=null;
  let activeRoomDrag=null;

  const roomObjectLabels={
    window:'Окно','tv-table':'Столик под ТВ',tv:'Телевизор',rug:'Коврик',
    painting:'Картина',litter:'Лоток',plant:'Растение',shelf:'Полка',
    sofa:'Диван',pet:'Котик','scene-tag':'Надпись о котике'
  };
  const roomClassKeys={
    window:'window','decor-tv-table':'tv-table','decor-tv':'tv','decor-rug':'rug',
    'decor-painting':'painting','decor-litter':'litter','decor-plant':'plant',
    'decor-shelf':'shelf','room-sofa':'sofa','pet-wrap':'pet','scene-tag':'scene-tag'
  };

  function roomObjectKey(el){
    if(!el)return null;
    if(el.dataset&&el.dataset.roomKey)return el.dataset.roomKey;
    for(const cls of el.classList||[]){if(roomClassKeys[cls])return roomClassKeys[cls];}
    return el.id||null;
  }
  function roomObjectLabel(key){return roomObjectLabels[key]||'Предмет комнаты';}
  function roomSceneObjects(){
    return Array.from(scene.children).filter(el=>
      !el.matches('[data-no-edit]')&&!el.hidden&&getComputedStyle(el).display!=='none'
    );
  }
  function roomElementForKey(key){return roomSceneObjects().find(el=>roomObjectKey(el)===key)||null;}
  function readRoomTranslate(el){
    const raw=getComputedStyle(el).translate;
    if(!raw||raw==='none')return{x:0,y:0};
    const values=raw.match(/-?(?:\d+\.?\d*|\.\d+)px/g)||[];
    return{x:parseFloat(values[0])||0,y:parseFloat(values[1])||0};
  }
  function applyAllRoomLayouts(){
    if(!scene)return;
    const bounds=scene.getBoundingClientRect();
    roomSceneObjects().forEach(el=>{
      const key=roomObjectKey(el);if(!key)return;
      const p=state.decorLayout&&state.decorLayout[key];
      if(!p)return;
      if(Number.isFinite(p.x)&&Number.isFinite(p.y)){
        el.style.left=p.x+'%';el.style.top=p.y+'%';el.style.right='auto';el.style.bottom='auto';
      }
      if(Number.isFinite(p.dx)&&Number.isFinite(p.dy)){
        el.style.translate=(p.dx/100*bounds.width)+'px '+(p.dy/100*bounds.height)+'px';
      }
      if(Number.isFinite(p.scale))el.style.scale=String(Math.max(.55,Math.min(1.5,p.scale)));
    });
  }
  function selectRoomObject(key,el){
    if(!key||!el)return;
    selectedRoomKey=key;
    scene.querySelectorAll('.room-object-selected').forEach(node=>node.classList.remove('room-object-selected'));
    el.classList.add('room-object-selected');
    $('editorSelected').textContent=roomObjectLabel(key);
    const saved=state.decorLayout[key]||{};
    const scale=key==='pet'?(Number(state.petScale)||1):(Number(saved.scale)||1);
    sizeInput.value=String(Math.round(scale*100));
    roomEditorSizeValue.textContent=Math.round(scale*100)+'%';
    sizeInput.disabled=false;
  }
  function resetRoomLayout(fullRoom=false){
    state.decorLayout={};
    state.petScale=1;
    roomSceneObjects().forEach(el=>{
      el.style.left='';el.style.top='';el.style.right='';el.style.bottom='';
      el.style.translate='';el.style.scale='';
    });
    if(fullRoom){
      state.decorEquipped={wallpaper:'wallpaper_pink',sofa:'sofa_basic',tv:'tv_basic'};
      state.decorOwned=[...new Set([...(state.decorOwned||[]),'wallpaper_pink','sofa_basic','tv_basic'])];
    }
    selectedRoomKey=null;
    scene.querySelectorAll('.room-object-selected').forEach(node=>node.classList.remove('room-object-selected'));
    $('editorSelected').textContent='Выбери предмет в комнате';
    sizeInput.value='100';sizeInput.disabled=true;roomEditorSizeValue.textContent='100%';
    renderRoomDecor();save();
  }
  function startRoomEdit(){
    if(roomEditing)return;
    if(!roomEditorOverlay||!roomEditorStage||!scene){toast('Не удалось открыть редактор комнаты');return;}
    $('modal').classList.remove('open');
    if(!roomEditorPlaceholder){
      roomEditorPlaceholder=document.createComment('room-scene-home');
      scene.parentNode.insertBefore(roomEditorPlaceholder,scene);
    }
    roomEditorStage.appendChild(scene);
    roomEditorOverlay.hidden=false;
    roomEditing=true;
    document.body.classList.add('room-editor-open');
    scene.classList.add('room-editing');
    selectedRoomKey=null;
    $('editorSelected').textContent='Выбери предмет в комнате';
    sizeInput.value='100';sizeInput.disabled=true;roomEditorSizeValue.textContent='100%';
    applyAllRoomLayouts();
    try{tg&&tg.expand&&tg.expand();}catch(_){}
  }
  function finishRoomEdit(){
    if(!roomEditing)return;
    if(activeRoomDrag)finishRoomDrag();
    roomEditing=false;
    scene.classList.remove('room-editing');
    scene.querySelectorAll('.room-object-selected').forEach(node=>node.classList.remove('room-object-selected'));
    if(roomEditorPlaceholder&&roomEditorPlaceholder.parentNode){
      roomEditorPlaceholder.parentNode.insertBefore(scene,roomEditorPlaceholder);
      roomEditorPlaceholder.remove();
      roomEditorPlaceholder=null;
      applyAllRoomLayouts();
    }
    roomEditorOverlay.hidden=true;
    document.body.classList.remove('room-editor-open');
    selectedRoomKey=null;
    save();
  }
  function finishRoomDrag(){
    if(!activeRoomDrag)return;
    const drag=activeRoomDrag;
    activeRoomDrag=null;
    try{if(scene.hasPointerCapture(drag.pointerId))scene.releasePointerCapture(drag.pointerId);}catch(_){}
    save();
  }

  $('editRoomBtn').onclick=startRoomEdit;
  $('finishRoomEdit').onclick=finishRoomEdit;
  $('roomStock').onclick=()=>{resetRoomLayout(true);toast('Комната возвращена к стандартному виду ♡');};

  sizeInput.addEventListener('input',()=>{
    if(!roomEditing||!selectedRoomKey)return;
    const scale=Math.max(.55,Math.min(1.5,Number(sizeInput.value)/100));
    const el=roomElementForKey(selectedRoomKey);
    if(selectedRoomKey==='pet')state.petScale=scale;
    else{
      state.decorLayout[selectedRoomKey]=state.decorLayout[selectedRoomKey]||{};
      state.decorLayout[selectedRoomKey].scale=scale;
    }
    if(el)el.style.scale=String(scale);
    roomEditorSizeValue.textContent=Math.round(scale*100)+'%';
  });
  sizeInput.addEventListener('change',save);

  scene.addEventListener('pointerdown',e=>{
    if(!roomEditing||e.button!==undefined&&e.button!==0)return;
    let el=e.target;
    while(el&&el.parentElement!==scene)el=el.parentElement;
    if(!el||el.parentElement!==scene||el.hidden||getComputedStyle(el).display==='none')return;
    const key=roomObjectKey(el);if(!key)return;
    e.preventDefault();e.stopPropagation();
    selectRoomObject(key,el);
    const current=readRoomTranslate(el);
    activeRoomDrag={
      pointerId:e.pointerId,el,key,
      pointerX:e.clientX,pointerY:e.clientY,
      baseX:current.x,baseY:current.y
    };
    try{scene.setPointerCapture(e.pointerId);}catch(_){}
  },true);
  scene.addEventListener('pointermove',e=>{
    if(!roomEditing||!activeRoomDrag||activeRoomDrag.pointerId!==e.pointerId)return;
    e.preventDefault();
    const drag=activeRoomDrag;
    const dx=drag.baseX+(e.clientX-drag.pointerX);
    const dy=drag.baseY+(e.clientY-drag.pointerY);
    drag.el.style.translate=dx+'px '+dy+'px';
    const bounds=scene.getBoundingClientRect();
    state.decorLayout[drag.key]=state.decorLayout[drag.key]||{};
    state.decorLayout[drag.key].dx=bounds.width?dx/bounds.width*100:0;
    state.decorLayout[drag.key].dy=bounds.height?dy/bounds.height*100:0;
  },true);
  scene.addEventListener('pointerup',e=>{
    if(activeRoomDrag&&activeRoomDrag.pointerId===e.pointerId)finishRoomDrag();
  },true);
  scene.addEventListener('pointercancel',e=>{
    if(activeRoomDrag&&activeRoomDrag.pointerId===e.pointerId)finishRoomDrag();
  },true);
  scene.addEventListener('lostpointercapture',e=>{
    if(activeRoomDrag&&activeRoomDrag.pointerId===e.pointerId)finishRoomDrag();
  },true);
  window.addEventListener('resize',()=>{if(roomEditing)applyAllRoomLayouts();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&roomEditing)finishRoomEdit();});
  function daily() {
    const today=new Date().toDateString();
    if(state.careDay!==today){state.careDay=today;state.careDone=false;}
    if(state.careDone)return toast('Ты уже позаботилась о котике сегодня ♡');
    state.careDone=true;state.coins+=Math.floor(35+state.rebirths*15);state.happy=clamp(state.happy+10);gainXP(15);save();render();toast('Ежедневная забота: бонус получен 🪙');
  }
  document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{
    const tab=b.dataset.tab;
    document.querySelectorAll('.nav-item').forEach(x=>x.classList.toggle('active',x===b));
    // Always dismiss the previous full-screen panel before opening another section.
    $('modal').classList.remove('open');
    if(tab==='home') return;
    if(tab==='shop') shop();
    else if(tab==='room') room();
    else if(tab==='profile') profile();
    else if(tab==='rebirth') bedShop();
  }));
  function dateKey(d) { return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
  function updateLoginStreak() {
    const key = dateKey(new Date());
    let increased = false;
    if (state.streakDate !== key) {
      if (state.streakDate) {
        const previous = new Date(state.streakDate+'T00:00:00'), current = new Date(key+'T00:00:00');
        const gap = Math.round((current-previous)/86400000);
        state.loginStreak = gap === 1 ? state.loginStreak + 1 : 1;
      } else state.loginStreak = 1;
      state.streakDate = key; state.streakBest = Math.max(state.streakBest || 0, state.loginStreak);
      increased = true;
      save();
    }
    if (increased) {
      const overlay = $('streakOverlay');
      if (overlay) {
        $('streakPopupValue').textContent = state.loginStreak;
        const streakCopy = overlay.querySelector('.streak-pop p');
        if (streakCopy) streakCopy.textContent = state.ownerGender === 'male' ? 'Ты снова заглянул к своему котику ♡' : 'Ты снова заглянула к своему котику ♡';
        overlay.classList.add('show');
        $('streakPopupClose').onclick = () => overlay.classList.remove('show');
      }
    }
  }
  function setCloudStatus(message) {}
  function finishGame() {
    // Если в сохранении уже есть прогресс, не запускаем знакомство с котиком повторно.
    const hasExistingProgress =
      Number(state.coins) > 120 || Number(state.level) > 1 || Number(state.xp) > 0 ||
      Number(state.totalEarned) > 0 || Number(state.totalClicks) > 0 ||
      (Array.isArray(state.owned) && state.owned.length > 0) ||
      Number(state.rebirths) > 0 || Number(state.visits) > 0 ||
      !!state.ownerName || (state.name && state.name !== 'Пончик');
    if (hasExistingProgress && (!state.onboardingDone || !state.ownerName)) {
      state.onboardingDone = true;
      if (!state.ownerName) state.ownerName = 'Хозяин';
    }
    gameReady = true;
    applyOffline();
    updateLoginStreak();
    render();
    // Onboarding is shown only after co-op status/invite checks have finished.
    // This prevents a first-time invitee from seeing the box before the invite modal.
    $('intro').classList.remove('open');
  }
  function validSave(value) {
    return value && typeof value === 'object' && Number.isFinite(Number(value.level)) &&
      Number(value.level) >= 1 && Number.isFinite(Number(value.coins)) &&
      Number(value.coins) >= 0;
  }
  async function startCloudSync() {
    cloudReady = false;
    const localState = normalizeState(JSON.parse(JSON.stringify(state)));
    let serverResetAt = null;

    // The Worker is the global reset authority. Telegram CloudStorage is per-user,
    // so every player checks this marker before their cloud save is accepted.
    if (COOP_API_URL && tg?.initData) {
      try {
        const marker = await coopApi('load');
        serverResetAt = Math.max(0, Number(marker.resetAt) || 0);
      } catch (e) {
        console.warn('Tabby Love global reset marker unavailable:', e);
      }
    }

    const resetIsNeeded = snapshot =>
      serverResetAt !== null && serverResetAt > Number(snapshot?.globalResetAt || 0);

    const applyGlobalReset = previous => {
      try {
        localStorage.removeItem(COOP_PENDING_KEY);
        localStorage.removeItem(COOP_PERSONAL_KEY);
      } catch {}
      pendingCoopInviteToken = '';
      personalCoopState = null;
      activeCoop = null;
      return createGlobalResetState(previous, serverResetAt);
    };

    if (!(tg && tg.CloudStorage)) {
      state = resetIsNeeded(localState) ? applyGlobalReset(localState) : localState;
      finishGame();
      save();
      toast('Облако Telegram недоступно — пока используется сохранение на этом устройстве.');
      return;
    }

    let resetApplied = false;
    let resetSnapshot = null;
    try {
      const cloudSave = await readTelegramCloudSave();
      const cloudResetAt = Number(cloudSave?.globalResetAt || 0);
      const localResetAt = Number(localState.globalResetAt || 0);
      const currentCloud = !!cloudSave &&
        (serverResetAt === null || cloudResetAt >= serverResetAt);
      const currentLocal = serverResetAt !== null && localResetAt >= serverResetAt;

      if (serverResetAt !== null && serverResetAt > 0 && !currentCloud && !currentLocal) {
        state = applyGlobalReset(cloudSave || localState);
        resetApplied = true;
        resetSnapshot = JSON.parse(JSON.stringify(state));
        await writeTelegramCloudSave(state);
      } else if (currentCloud) {
        state = normalizeState(cloudSave);
      } else if (currentLocal) {
        state = localState;
      } else if (cloudSave) {
        state = normalizeState(cloudSave);
      } else {
        // First connection or an empty cloud save: transfer the local save.
        state = localState;
        await writeTelegramCloudSave(state);
      }
      if (!resetApplied && serverResetAt !== null && serverResetAt > 0 &&
          Number(state.globalResetAt || 0) >= serverResetAt &&
          (!cloudSave || cloudResetAt < serverResetAt)) {
        await writeTelegramCloudSave(state);
      }
      cloudReady = true;
    } catch (e) {
      console.warn('Tabby Love Telegram CloudStorage unavailable:', e);
      if (resetApplied && resetSnapshot) {
        state = normalizeState(resetSnapshot);
      } else if (resetIsNeeded(localState)) {
        state = applyGlobalReset(localState);
      } else {
        state = localState;
      }
      cloudReady = false;
    }

    finishGame();
    save();
    if (!cloudReady) {
      toast('Не удалось подключить облако Telegram — прогресс пока хранится на этом устройстве.');
    }
  }
  setInterval(()=>{
    if (!gameReady || (activeCoop && !activeCoop.isTickOwner)) return;
    const earned = totalIncomePerSecond();
    state.coins = Math.floor(state.coins) + earned; state.totalEarned = Math.floor(state.totalEarned) + earned;
    save(); render();
  },1000);
  state.needsAt = state.needsAt || Date.now();
  setInterval(()=>{
    if (!gameReady || (activeCoop && !activeCoop.isTickOwner)) return;
    const now = Date.now();
    const elapsed = Math.max(0, now - state.needsAt);
    state.needsAt = now;
    decayNeeds(elapsed);
    save(); render();
  },1000);
  const idleCatLines = ['Мур-р-р… ♡','Мяу!','Пур-пур-пур~','Мрр? Ты здесь?','Мяу-мяу, привет!','Так уютно…','*тихонько мурлычет*','Погладь меня ещё ♡','Мур! Хорошего дня!','Мяу, я тут!'];
  setInterval(()=>{
    if (!gameReady || document.visibilityState === 'hidden') return;
    const speech = $('speech');
    if (speech && !speech.classList.contains('show')) {
      bubble(idleCatLines[Math.floor(Math.random() * idleCatLines.length)]);
    }
  }, 12000);
  let appWasHidden=false;
  document.addEventListener('visibilitychange',()=>{
    if (document.visibilityState === 'hidden') {
      appWasHidden=true; save(); queueCloudSave({ immediate: true });
    } else if(appWasHidden) {
      appWasHidden=false;
      const now=Date.now(), elapsed=Math.max(0,now-(state.needsAt||now));
      if(elapsed>1000){decayNeeds(elapsed);state.needsAt=now;save();render();}
    }
  });
  if(tg && typeof tg.onEvent==='function'){
    try{tg.onEvent('activated',()=>{window.location.reload();});}catch(e){}
  }
  window.addEventListener('pagehide',()=>{
    save();
    queueCloudSave({ immediate: true });
  });
  render();
  applyLanguage();
  startCloudSync().then(async()=>{
    await startCoopSystem();
    // Run the box only for a genuinely new solo player, after checking
    // whether this Telegram account is already in a co-op or has an invite.
    if (!activeCoop && !coopLaunchToken() && Number(state.introVersion || 0) < 1) {
      startIntro();
    } else {
      $('intro').classList.remove('open');
    }
  }).catch(error=>{
    console.warn('Co-op startup failed:', error);
    if (!activeCoop && !coopLaunchToken() && Number(state.introVersion || 0) < 1) startIntro();
  });
})();