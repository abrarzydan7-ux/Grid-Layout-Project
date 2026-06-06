let contacts = JSON.parse(localStorage.getItem('chub_contacts') || '[]');
  let editId = null;

  const PALETTE = ['#7c3aed','#f97316','#ef4444','#06b6d4','#8b5cf6','#ec4899','#14b8a6','#f59e0b','#3b82f6','#84cc16'];
  function avatarColor(name) {
    let h = 0; for (let c of name) h = (h * 31 + c.charCodeAt(0)) & 0xffffffff;
    return PALETTE[Math.abs(h) % PALETTE.length];
  }
  function initials(name) {
    const parts = name.trim().split(' ');
    return parts.length >= 2 ? (parts[0][0] + parts[parts.length-1][0]).toUpperCase() : name.slice(0,2).toUpperCase();
  }
  function save() { localStorage.setItem('chub_contacts', JSON.stringify(contacts)); }
  function id() { return Date.now().toString(36) + Math.random().toString(36).slice(2); }
  function renderAll() { renderStats(); renderContacts(); renderSidebar(); }
  function renderStats() {
    const total = contacts.length;
    const favs  = contacts.filter(c=>c.favorite).length;
    const emerg = contacts.filter(c=>c.emergency).length;
    document.getElementById('statsRow').innerHTML = `
      <div class="stat-card">
        <div class="stat-icon blue">
        <i class="fa-solid fa-users"></i>
        </div>
        <div>
        <div class="stat-label">Total</div>
        <div class="stat-value">${total}</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon orange"><i class="fa-solid fa-star"></i></div>
        <div><div class="stat-label">Favorites</div>
        <div class="stat-value">${favs}</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon red"><i class="fa-solid fa-heart-pulse"></i></div>
        <div><div class="stat-label">Emergency</div>
        <div class="stat-value">${emerg}</div>
        </div>
      </div>
    `;
  }
 
  function renderContacts() {
    const q = document.getElementById('searchInput').value.toLowerCase();
    const list = document.getElementById('contactsList');
    const sub  = document.getElementById('sectionSub');
    let filtered = contacts.filter(c =>
      c.name.toLowerCase().includes(q) ||
      (c.phone||'').includes(q) ||
      (c.email||'').toLowerCase().includes(q)
    );
    sub.textContent = `Manage and organize your ${filtered.length} contact${filtered.length!==1?'s':''}`;
    if (!filtered.length) {
      list.innerHTML = `<div class="no-results"><i class="fa-solid fa-magnifying-glass"></i><div style="font-weight:700;margin-bottom:4px;">No contacts found</div><div style="font-size:.8rem;">Try a different search term.</div></div>`;
      return;
    }
    list.innerHTML = filtered.map((c, i) => `
      <div class="contact-card" style="animation-delay:${i*0.04}s">
        <div class="d-flex align-items-center gap-3">
          <div class="contact-avatar" style="background:${avatarColor(c.name)}">
            ${initials(c.name)}
            ${c.favorite ? '<div class="fav-badge"><i class="fa-solid fa-star"></i></div>' : ''}
          </div>
          <div>
            <div class="contact-name">${c.name}</div>
            ${c.phone ? `<div class="contact-detail"><i class="fa-solid fa-phone"></i>${c.phone}</div>` : ''}
            ${c.email ? `<div class="contact-detail"><i class="fa-regular fa-envelope email-icon"></i>${c.email}</div>` : ''}
            ${c.location ? `<div class="contact-detail"><i class="fa-solid fa-location-dot loc-icon"></i>${c.location}</div>` : ''}
            ${c.tag ? `<span class="tag ${c.tag}">${c.tag.charAt(0).toUpperCase()+c.tag.slice(1)}</span>` : ''}
          </div>
        </div>
        <div class="action-row">
          ${c.phone ? `<button class="act-btn call" title="Call" onclick="window.open('tel:${c.phone}')"><i class="fa-solid fa-phone"></i></button>` : ''}
          ${c.email ? `<button class="act-btn mail" title="Email" onclick="window.open('mailto:${c.email}')"><i class="fa-regular fa-envelope"></i></button>` : ''}
          <div class="spacer"></div>
          <button class="act-btn fav ${c.favorite?'favorited':''}" title="Favorite" onclick="toggleFav('${c.id}')"><i class="fa-solid fa-star"></i></button>
          <button class="act-btn like ${c.liked?'liked':''}" title="Like" onclick="toggleLike('${c.id}')"><i class="fa-solid fa-heart"></i></button>
          <button class="act-btn edit" title="Edit" onclick="openEdit('${c.id}')"><i class="fa-solid fa-pen"></i></button>
          <button class="act-btn del" title="Delete" onclick="deleteContact('${c.id}')"><i class="fa-solid fa-trash"></i></button>
        </div>
      </div>
    `).join('');
  }
 
  function renderSidebar() {
    const favs = contacts.filter(c=>c.favorite);
    const emrg = contacts.filter(c=>c.emergency);
 
    document.getElementById('favList').innerHTML = favs.length ? favs.map(c=>`
      <div class="fav-contact-row">
        <div class="fav-mini-avatar" style="background:${avatarColor(c.name)}">${initials(c.name)}</div>
        <div>
          <div class="fav-name">${c.name}</div>
          ${c.phone ? `<div class="fav-phone">${c.phone}</div>` : ''}
        </div>
        ${c.phone ? `<button class="fav-call-btn" onclick="window.open('tel:${c.phone}')"><i class="fa-solid fa-phone"></i></button>` : ''}
      </div>
    `).join('') : '<div class="empty-state">No favorite contacts yet</div>';
 
    document.getElementById('emergencyList').innerHTML = emrg.length ? emrg.map(c=>`
      <div class="fav-contact-row">
        <div class="fav-mini-avatar" style="background:${avatarColor(c.name)}">${initials(c.name)}</div>
        <div>
          <div class="fav-name">${c.name}</div>
          ${c.phone ? `<div class="fav-phone">${c.phone}</div>` : ''}
        </div>
        ${c.phone ? `<button class="fav-call-btn" style="background:#fef2f2;color:#ef4444;" onclick="window.open('tel:${c.phone}')"><i class="fa-solid fa-phone"></i></button>` : ''}
      </div>
    `).join('') : '<div class="empty-state">No emergency contacts</div>';
  }

  function toggleFav(cid) {
    const c = contacts.find(x=>x.id===cid);
    if (c) { c.favorite = !c.favorite; save(); renderAll(); }
  }
  function toggleLike(cid) {
    const c = contacts.find(x=>x.id===cid);
    if (c) { c.liked = !c.liked; save(); renderContacts(); }
  }
  function deleteContact(cid) {
    if (confirm('Delete this contact?')) {
      contacts = contacts.filter(x=>x.id!==cid); save(); renderAll();
    }
  }
  function openModal(prefill) {
    editId = null;
    document.getElementById('modalTitle').textContent = 'Add New Contact';
    document.getElementById('fName').value = '';
    document.getElementById('lName').value = '';
    document.getElementById('fPhone').value = '';
    document.getElementById('fEmail').value = '';
    document.getElementById('fLocation').value = '';
    document.getElementById('fTag').value = 'friends';
    document.getElementById('fFav').checked = false;
    document.getElementById('fEmergency').checked = false;
    document.getElementById('modalOverlay').classList.add('open');
  }
  function openEdit(cid) {
    const c = contacts.find(x=>x.id===cid);
    if (!c) return;
    editId = cid;
    const parts = c.name.split(' ');
    document.getElementById('modalTitle').textContent = 'Edit Contact';
    document.getElementById('fName').value = parts[0]||'';
    document.getElementById('lName').value = parts.slice(1).join(' ')||'';
    document.getElementById('fPhone').value = c.phone||'';
    document.getElementById('fEmail').value = c.email||'';
    document.getElementById('fLocation').value = c.location||'';
    document.getElementById('fTag').value = c.tag||'friends';
    document.getElementById('fFav').checked = !!c.favorite;
    document.getElementById('fEmergency').checked = !!c.emergency;
    document.getElementById('modalOverlay').classList.add('open');
  }
  function closeModal() { document.getElementById('modalOverlay').classList.remove('open'); }
  function handleOverlayClick(e) { if (e.target===document.getElementById('modalOverlay')) closeModal(); }
 
  function saveContact() {
    const fn = document.getElementById('fName').value.trim();
    const ln = document.getElementById('lName').value.trim();
    const name = [fn, ln].filter(Boolean).join(' ');
    if (!name) { document.getElementById('fName').focus(); return; }
    const data = {
      name,
      phone: document.getElementById('fPhone').value.trim(),
      email: document.getElementById('fEmail').value.trim(),
      location: document.getElementById('fLocation').value.trim(),
      tag: document.getElementById('fTag').value,
      favorite: document.getElementById('fFav').checked,
      emergency: document.getElementById('fEmergency').checked,
    };
    if (editId) {
      const idx = contacts.findIndex(x=>x.id===editId);
      if (idx!==-1) contacts[idx] = {...contacts[idx], ...data};
    } else {
      contacts.unshift({id: id(), ...data});
    }
    save(); closeModal(); renderAll();
  }
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeModal();
  });
 
  renderAll();