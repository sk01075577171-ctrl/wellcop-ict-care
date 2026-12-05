const key='wellcop-maintenance-demo-v1';
const initial={buildings:[{id:'b1',name:'예시 한빛빌딩',address:'예시 주소 · 업무시설',equipment:'CCTV · 통신 배선 · 출입통제'},{id:'b2',name:'예시 다온센터',address:'예시 주소 · 복합시설',equipment:'네트워크 · 영상설비'}],requests:[{id:'M-1001',building:'예시 한빛빌딩',equipment:'CCTV',type:'정기 점검',description:'영상 저장 상태 및 연결 상태 확인',date:'2026-11-12',status:'일정 확정',assignee:'예시 김담당',result:'',action:''},{id:'M-1002',building:'예시 다온센터',equipment:'네트워크',type:'유지보수',description:'네트워크 연결 상태 점검 요청',date:'2026-11-18',status:'접수',assignee:'미배정',result:'',action:''},{id:'M-1003',building:'예시 한빛빌딩',equipment:'출입통제',type:'정기 점검',description:'출입 장치 작동 확인',date:'2026-10-22',status:'완료',assignee:'예시 이담당',result:'정상',action:'장치 작동 및 연결 상태 확인'}]};
let state;try{state=JSON.parse(localStorage.getItem(key))||structuredClone(initial)}catch{state=structuredClone(initial)}state.requests.forEach(r=>{if(r.desiredDate===undefined){r.desiredDate=r.status==='접수'?r.date||'':'';if(r.status==='접수')r.date=''}});const app=document.querySelector('#app'),dialog=document.querySelector('#modal'),modal=document.querySelector('#modal-content');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const save=()=>{try{localStorage.setItem(key,JSON.stringify(state));return true}catch{alert('브라우저 저장소를 사용할 수 없습니다. 변경 내용이 새로고침 후 사라질 수 있습니다.');return false}};const badge=s=>`<span class="badge ${s==='완료'?'done':s==='진행 중'?'progress':''}">${esc(s)}</span>`;const row=r=>`<div class="list-row"><div><strong>${esc(r.building)} · ${esc(r.equipment)}</strong><span class="small">${esc(r.id)} · ${esc(r.date?'확정 '+r.date:r.desiredDate?'희망 '+r.desiredDate:'일정 미정')} · ${esc(r.type)}</span></div>${badge(r.status)}</div>`;
// Dialog history lets the device Back button return to the previous screen.
const modalHistory=new Map();let modalSequence=0,currentModalId=null;
function rememberModal(){if(currentModalId===null||!dialog.open)return;const snapshot=modalHistory.get(currentModalId);if(snapshot)snapshot.fields=Array.from(modal.querySelectorAll('[name]'),el=>({name:el.name,value:el.value,checked:el.checked}));}
function recordModal(){currentModalId=++modalSequence;modalHistory.set(currentModalId,{html:modal.innerHTML,fields:[]});history.pushState({wellcopModal:currentModalId},'');}
function closeModal(){if(history.state?.wellcopModal!=null)history.back();else{currentModalId=null;dialog.close();}}
window.addEventListener('popstate',event=>{if(!event.state||!('wellcopModal' in event.state))return;rememberModal();currentModalId=event.state.wellcopModal;const snapshot=modalHistory.get(currentModalId);if(snapshot){modal.innerHTML=snapshot.html;if(!dialog.open)dialog.showModal();for(const field of snapshot.fields){const el=Array.from(modal.querySelectorAll('[name]')).find(x=>x.name===field.name);if(el){el.value=field.value;if('checked'in el)el.checked=field.checked;}}}else if(dialog.open)dialog.close();});
dialog.addEventListener('cancel',event=>{event.preventDefault();closeModal()});
function render(){customer();updateShareNote()}
function guide(){return `<section class="section guide" id="guide"><div class="heading"><div><span class="eyebrow">GUIDE FOR BUILDING MANAGERS</span><h2>우리 건물, 무엇부터 확인할까요?</h2><p>한국정보통신공사협회의 공개 제도 안내를 바탕으로 정리했습니다.</p></div></div><div class="grid"><article class="card"><span class="guide-num">01</span><h3>대상 건축물 확인</h3><p>건축물의 용도와 연면적, 완공일 및 예외 적용 여부를 함께 살펴봐야 합니다. 연면적만으로 대상 여부를 단정할 수 없습니다.</p></article><article class="card" id="inspection-prep"><span class="guide-num">02</span><h3>설비와 관리 현황 확인</h3><p>케이블·네트워크·영상정보처리기기·출입통제 등 현장 설비와 설치 현황, 기존 점검 기록을 확인합니다.</p></article><article class="card"><span class="guide-num">03</span><h3>점검과 관리자 검토</h3><p>유지보수·관리 점검과 성능점검은 구분됩니다. 관리자 선임, 교육 이수, 위탁·대행 가능 범위는 현장별로 확인해야 합니다.</p></article></div><div class="card guide-details"><div><h3>공개 안내에서 살펴볼 내용</h3><p>협회 안내에는 매년 관리 및 성능점검 계획 수립, 유지보수·관리 점검의 반기별 기록, 성능점검의 매년 1회 이상 실시와 기록 보존에 관한 내용이 안내되어 있습니다. 대상 여부와 세부 의무는 최신 법령 및 시설 조건에 따라 확인하세요.</p><p class="small">안내 확인: 2026년 11월 8일 · 제도 안내는 변경될 수 있습니다. 이 데모는 법률 자문이나 법정 의무 이행을 보증하지 않습니다.</p><button class="source-link guide-button" data-action="law-guide">제도 안내 앱에서 자세히 보기 →</button></div><div class="guide-call" id="consultation"><b>관리 현황을 함께 정리해 보세요</b><p>건물 용도·연면적·설비 목록과 기존 점검 기록을 준비하면 상담에 도움이 됩니다.</p><button class="secondary" data-action="consult">상담 준비하기</button><a class="primary call-link" href="tel:16614112">1661-4112 상담</a><a class="source-link" href="mailto:well4112@naver.com?subject=%EC%A0%95%EB%B3%B4%ED%86%B5%EC%8B%A0%EC%84%A4%EB%B9%84%20%EC%83%81%EB%8B%B4">이메일 상담 작성</a><span class="small">실제 상담 연결은 전화 앱에서 진행됩니다.</span></div></div></section><section class="section"><div class="heading"><div><span class="eyebrow">FOR YOUR TEAM</span><h2>함께 확인하면 상담이 쉬워집니다</h2><p>건물 관리에는 현장 담당자와 결정·예산 담당자의 관점이 모두 필요합니다.</p></div></div><div class="grid"><article class="card"><h3>현장 관리 담당자</h3><p>설비 종류, 장애 이력, 기존 점검 기록과 현장 접근 가능 시간을 정리합니다.</p></article><article class="card"><h3>관리 책임·결정 담당자</h3><p>대상 여부, 관리 범위, 관리자 선임 및 자격 확인 필요사항을 검토합니다.</p></article><article class="card"><h3>예산·구매 담당자</h3><p>점검 범위, 산출 기준, 일정과 후속 조치 비용을 견적 협의 시 확인합니다.</p></article></div><p class="sub">역할은 시설마다 겸할 수 있으며, 실제 적용 여부와 제공 범위는 상담을 통해 확인합니다.</p></section><section class="section"><div class="heading"><div><span class="eyebrow">HOW IT WORKS</span><h2>현장에 맞춰 살펴보는 순서</h2><p>서비스 범위와 비용은 현장 확인 후 협의합니다.</p></div></div><div class="steps"><div><b>01</b><strong>현장 상담</strong><span>건물과 설비 현황 확인</span></div><div><b>02</b><strong>관리 범위 협의</strong><span>점검·관리 필요사항 정리</span></div><div><b>03</b><strong>일정 및 담당 협의</strong><span>자격과 현장별 배정 확인</span></div><div><b>04</b><strong>결과 확인</strong><span>점검 내용과 후속 조치 검토</span></div></div><div class="notice" style="margin-top:16px">위 과정은 제안하는 상담 흐름입니다. 실제 제공 범위, 유지보수관리자 교육 이수와 현장별 배정은 계약 전 확인이 필요합니다.</div></section>`}
function customer(){const upcoming=state.requests.filter(r=>r.status!=='완료');app.innerHTML=`<section class="hero"><div><span class="eyebrow">2024년 7월 19일 제도 시행</span><h1>정보통신설비 관리,<br>우리 건물도 확인해야 합니다</h1><p>웰캅은 정보통신설비 유지보수·관리와 점검 준비를 안내합니다.<br>대상 건축물의 관리주체는 건물 용도·규모와 적용 시기부터 확인해야 합니다.</p><p class="hero-caution">적용 대상과 의무는 건물의 용도·연면적·유예 및 예외에 따라 달라집니다.</p><div class="hero-actions"><button class="primary" data-action="consult">상담 준비하기</button><button class="secondary" data-action="law-guide">제도 자세히 보기</button><a class="hero-phone" href="tel:16614112">전화 상담 1661-4112</a></div></div><div class="hero-art network-art" aria-hidden="true"><svg viewBox="0 0 380 250" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="200" cy="125" r="115" fill="#d9e5ec"/><circle cx="200" cy="125" r="88" stroke="#b8cbd7" stroke-width="1.5" stroke-dasharray="4 8"/><path d="M193 65V42H274M249 122H307V87M151 151H95V182" stroke="#86a2b3" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="274" cy="42" r="5" fill="#b9440d"/><circle cx="307" cy="87" r="5" fill="#b9440d"/><circle cx="95" cy="182" r="5" fill="#b9440d"/><rect x="131" y="43" width="122" height="176" rx="14" fill="#18384d"/><rect x="142" y="54" width="100" height="154" rx="8" fill="#f9fcfd"/><rect x="151" y="65" width="82" height="31" rx="5" fill="#d9e7ed"/><rect x="151" y="104" width="82" height="31" rx="5" fill="#d9e7ed"/><rect x="151" y="143" width="82" height="31" rx="5" fill="#d9e7ed"/><path d="M161 78h29M161 117h29M161 156h29" stroke="#64899c" stroke-width="3" stroke-linecap="round"/><circle cx="220" cy="80" r="3" fill="#c64b11"/><circle cx="220" cy="119" r="3" fill="#c64b11"/><circle cx="220" cy="158" r="3" fill="#c64b11"/><path d="M162 192h61" stroke="#9db5c1" stroke-width="3" stroke-linecap="round"/><rect x="269" y="96" width="54" height="42" rx="9" fill="#fff" stroke="#bbccd5" stroke-width="2"/><path d="M279 124l9-10 7 6 8-11 10 15" stroke="#708fa0" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><rect x="54" y="133" width="53" height="43" rx="10" fill="#fff" stroke="#bbccd5" stroke-width="2"/><path d="M69 148c7-7 16-7 23 0M73 154c4-4 11-4 15 0" stroke="#728fa0" stroke-width="2.5" stroke-linecap="round"/><circle cx="80.5" cy="160" r="2.5" fill="#c64b11"/><circle cx="286" cy="54" r="20" fill="#fff"/><path d="M277 54l6 6 12-13" stroke="#b9440d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></div></section>${promotionSection()}${guide()}<section class="section"><div class="heading"><div><h2>관리 화면 체험하기</h2><p>아래 기능은 예시 데이터로 작동하며 실제 접수는 전송되지 않습니다.</p></div></div><div class="grid"><div class="card quick"><div class="icon">▤</div><div><h3>설비 현황표</h3><p>점검 대상 설비를 예시로 정리</p></div><a class="link" href="inventory.html">작성하기 →</a></div><div class="card quick"><div class="icon">＋</div><div><h3>예시 접수</h3><p>점검 요청 흐름을 체험</p></div><button data-action="new">접수하기 →</button></div><div class="card quick"><div class="icon">▦</div><div><h3>점검 일정</h3><p>예정된 방문 일정을 확인</p></div><button data-action="scroll" data-target="schedule">확인하기 →</button></div><div class="card quick"><div class="icon">≡</div><div><h3>점검 결과</h3><p>완료된 작업의 기록과 보고서</p></div><button data-action="scroll" data-target="results">확인하기 →</button></div></div></section><section class="section layout"><div class="card" id="schedule"><div class="heading"><div><h2>진행 중인 관리</h2><p>접수 및 예정된 점검을 확인하세요.</p></div><span class="badge">${upcoming.length}건</span></div>${upcoming.map(row).join('')||'<p>진행 중인 예시 접수가 없습니다.</p>'}</div><div class="card"><div class="heading"><div><h2>내 건물과 설비</h2><p>관리 대상 예시</p></div></div>${state.buildings.map(b=>`<div class="list-row"><div><strong>${esc(b.name)}</strong><span class="small">${esc(b.address)}<br>${esc(b.equipment)}</span></div><span class="badge">관리 중</span></div>`).join('')}</div></section><section class="section" id="results"><div class="heading"><div><h2>최근 점검 결과</h2><p>점검 기록과 보고서를 미리 확인할 수 있습니다.</p></div></div><div class="card">${state.requests.filter(r=>r.status==='완료').map(r=>`<div class="list-row"><div><strong>${esc(r.building)} · ${esc(r.equipment)}</strong><span class="small">${esc(r.date)} · 결과 ${esc(r.result||'미기록')}</span></div><button class="link" data-action="report" data-id="${esc(r.id)}">보고서 보기 →</button></div>`).join('')||'<p>완료된 점검이 없습니다.</p>'}</div></section><section class="section"><div class="card"><span class="eyebrow">ABOUT WELLCOP</span><h3>설치 이후의 운영까지 함께</h3><p>통신 배선과 설비, CCTV 및 보안 시스템을 현장 환경에 맞춰 상담하고 점검·사후관리를 연결합니다. 제공 범위는 현장 확인 후 정합니다.</p><p class="small">정보통신공사업 등록 550379 · 2026.10.15 기준 기술자 6명(특급 2, 고급 2, 기능계 2). 유지보수관리자 교육 이수 및 현장별 배정은 별도 확인이 필요합니다.</p></div></section>`}
function openModal(content){rememberModal();modal.innerHTML=`<div class="modal"><div class="modal-head"><h2>${content.title}</h2><button class="close" data-action="close" aria-label="닫기">×</button></div>${content.body}</div>`;if(!dialog.open)dialog.showModal();recordModal()}
function shareUrl(){if(!['http:','https:'].includes(location.protocol)||/^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.|169\.254\.|\[?::1\]?$)/i.test(location.hostname)||location.hostname.endsWith('.local'))return '';return location.origin+location.pathname}
let kakaoReady=false;
function setupKakao(){const key=window.WELLCOP_KAKAO_JS_KEY;if(!key||!shareUrl())return;const script=document.createElement('script');script.src='https://t1.kakaocdn.net/kakao_js_sdk/2.8.4/kakao.min.js';script.integrity='sha384-BGX7Wb16GmRFagri4bLJV2DgipVZaU2AI812GZtHtHzzDQJnfHasDXN5houxv45w';script.crossOrigin='anonymous';script.onload=()=>{try{if(!window.Kakao.isInitialized())window.Kakao.init(key);kakaoReady=true;updateShareNote()}catch{console.warn('카카오 공유 초기화에 실패했습니다.')}};script.onerror=()=>console.warn('카카오 공유 SDK를 불러오지 못했습니다.');document.head.appendChild(script)}
function updateShareNote(){const url=shareUrl(),note=document.getElementById('share-note');const label=document.getElementById('kakao-label');if(label)label.textContent=kakaoReady?'카카오톡 공유':'카카오톡 문구 복사';if(note)note.textContent=url?(kakaoReady?'카카오톡 공유창에서 대상을 선택하세요. 문자·이메일은 기기의 작성 앱이 열려야 합니다.':'카카오톡 직접 공유는 연동 준비 중입니다. 문구를 복사해 대화창에 붙여넣어 주세요. 문자·이메일은 기기의 작성 앱이 열려야 합니다.'):'공유 준비 중: 이 화면은 내 컴퓨터에서만 열리는 로컬 데모입니다. 실제 홍보 페이지를 공개 주소로 게시한 후 공유할 수 있습니다.';document.querySelectorAll('.share-actions button').forEach(button=>{button.disabled=!url;button.setAttribute('aria-describedby','share-note')})}
function manualShare(value){openModal({title:'공유 문구 직접 복사',body:`<p class="sub">아래 내용을 선택해 복사한 다음 원하는 앱에 붙여넣어 주세요.</p><label>공유 내용<textarea readonly rows="5">${esc(value)}</textarea></label><div class="actions"><button class="secondary" data-action="close">닫기</button></div>`})}
const promotionMaterials = [
  {
    id: 'building-owner',
    title: '건물주 핵심안내',
    description: '건물의 유지관리 대상 확인, 관리자 선임·신고, 업무 위탁과 정기점검을 한 번에 살펴보세요.',
    file: 'materials/building-owner-guide.html',
  },
  {
    id: 'overview',
    title: '웰캅 정보통신설비 유지보수·관리 안내',
    description: '건물의 통신 배선·네트워크·CCTV 등 정보통신설비 관리와 점검 절차를 확인해 보세요.',
  },
  {
    id: 'guide',
    title: '정보통신설비 유지관리 제도 안내',
    description: '건축물의 용도와 연면적, 적용 시기와 예외 등 유지관리 대상 확인에 필요한 항목을 안내합니다.',
  },
  {
    id: 'inspection-prep',
    title: '정보통신설비 점검 준비 안내',
    description: '점검 전 설비 목록, 설치 현황, 기존 점검 기록을 확인해 주세요.',
  },
  {
    id: 'consultation',
    title: '웰캅 정보통신설비 유지관리 상담 안내',
    description: '건물 용도와 연면적, 설비 목록을 준비하시면 현장에 맞는 점검과 관리 범위를 상담할 수 있습니다.',
  },
];
let selectedPromotion = promotionMaterials[0];

function promotionPayload() {
  const base = shareUrl();
  const { id, title, description, file } = selectedPromotion;
  const url = base && (file ? base.replace(/[^/]*$/, '') + file : id === 'overview' ? base : base + '#' + id);
  const text = '[웰캅] ' + title.replace(/^웰캅 /, '') + '\n' + description + '\n상담 1661-4112\n#웰캅 #정보통신설비유지보수';
  return { title, text, url, message: url ? text + '\n' + url : text };
}

function promotionDocumentLink() {
  const material = selectedPromotion;
  const href = material.file || (material.id === 'overview' ? '#app' : '#' + material.id);
  return `<a class="source-link" href="${href}">선택한 자료 열기</a>`;
}

function promotionSection() {
  return `<section class="section share-section promotion" id="promotion" aria-labelledby="promotion-title">
    <div class="share-intro">
      <h2 id="promotion-title">홍보 자료</h2>
      <label for="promotion-material">보낼 자료</label>
      <select id="promotion-material">${promotionMaterials.map(material =>
        `<option value="${material.id}"${material === selectedPromotion ? ' selected' : ''}>${esc(material.title)}</option>`
      ).join('')}</select>
      <div id="promotion-document">${promotionDocumentLink()}</div>
      <p class="small" id="share-note"></p>
    </div>
    <div class="promotion-compose">
      <h3>보낼 내용 미리보기</h3>
      <p id="promotion-preview" aria-live="polite">${esc(promotionPayload().message)}</p>
      <div class="share-actions" role="group" aria-label="홍보 자료 보내기">
        <button type="button" class="share-button kakao" data-action="share-kakao" id="kakao-label">카카오톡 문구 복사</button>
        <button type="button" class="share-button" data-action="share-sms">문자 작성</button>
        <button type="button" class="share-button" data-action="share-email">메일 작성</button>
        <button type="button" class="share-button" data-action="share-native">기기에서 공유</button>
        <button type="button" class="share-button" data-action="share-message">문구 복사</button>
        <button type="button" class="share-button" data-action="share-copy">링크 복사</button>
      </div>
    </div>
    <div class="promotion-compose">
      <h3>현장 사례 공유 준비</h3>
      <p class="small">공개할 수 있는 문구와 사진만 직접 선택하세요. 고객명·연락처·주소 등은 제외하고 사진 공개 동의를 확인하세요. 관리자 자료는 불러오지 않습니다.</p>
      <label for="case-text">게시할 문구</label>
      <textarea id="case-text" rows="5" maxlength="1500" placeholder="예: 통신설비 점검 과정과 작업 내용을 작성해 주세요."></textarea>
      <label for="case-images">공개할 사진 (선택)</label>
      <input id="case-images" type="file" accept="image/*" multiple>
      <p class="small">사진은 이 페이지에 저장되지 않습니다. 기기 공유창에서 카카오톡·인스타그램·네이버 앱을 선택하세요. 앱별로 사진과 문구 전달 범위가 다를 수 있어 게시 전 확인해야 합니다.</p>
      <div class="share-actions"><button type="button" class="share-button" data-action="share-case-native">현장 사례 공유</button><button type="button" class="share-button" data-action="share-case-copy">현장 사례 문구 복사</button></div>
    </div>
  </section>`;
}

async function shareCase(action) {
  const value = document.getElementById('case-text').value.trim();
  if (!value) { alert('공개할 현장 사례 문구를 입력해 주세요.'); return; }
  const message = value + '\n\n웰캅 상담 1661-4112\nhttps://wellcop-ict-care.sk01075577171.chatgpt.site/';
  const files = Array.from(document.getElementById('case-images').files || []);
  if (action === 'share-case-native' && navigator.share) {
    if (files.length && (!navigator.canShare || !navigator.canShare({files}))) {
      alert('이 기기에서는 선택한 사진을 공유창으로 전달할 수 없습니다. 문구를 복사한 뒤 SNS 앱에서 사진을 직접 선택해 주세요.'); return;
    }
    try { await navigator.share({text:message,...(files.length ? {files} : {})}); return; }
    catch (error) { if (error.name === 'AbortError') return; }
  }
  if (files.length && action === 'share-case-native') { alert('이 기기에서는 사진을 공유할 수 없습니다. 문구를 복사하고 SNS 앱에서 사진을 직접 선택해 주세요.'); return; }
  try { await navigator.clipboard.writeText(message); alert('문구를 복사했습니다. SNS 앱에서 내용을 확인한 뒤 게시해 주세요.'); }
  catch { manualShare(message); }
}

async function shareAction(action) {
  const { title, text, url, message } = promotionPayload();
  if (!url) return;
  if (action === 'share-kakao' && kakaoReady) {
    try {
      window.Kakao.Share.sendDefault({
        objectType: 'text',
        text,
        link: { mobileWebUrl: url, webUrl: url },
        buttonTitle: '자료 보기',
      });
      return;
    } catch {
      // Offer the same text for manual sharing if the SDK call fails.
    }
  }
  if (action === 'share-sms') {
    const agent = navigator.userAgent || '';
    const ios = /iPhone|iPad|iPod/.test(agent) ||
      (/Macintosh/.test(agent) && navigator.maxTouchPoints > 1);
    location.href = 'sms:' + (ios ? '&' : '?') + 'body=' + encodeURIComponent(message);
    return;
  }
  if (action === 'share-email') {
    location.href = 'mailto:?subject=' + encodeURIComponent(title) +
      '&body=' + encodeURIComponent(message.replace(/\n/g, '\r\n'));
    return;
  }
  if (action === 'share-native' && navigator.share) {
    try {
      await navigator.share({ title, text, url });
      return;
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
  }
  const value = action === 'share-copy' ? url : message;
  try {
    await navigator.clipboard.writeText(value);
    alert(action === 'share-copy' ? '링크를 복사했습니다.' :
      action === 'share-kakao' ? '문구를 복사했습니다. 카카오톡 대화창에 붙여넣어 주세요.' :
        '공유 문구를 복사했습니다.');
  } catch {
    manualShare(value);
  }
}
function lawGuide(){openModal({title:'정보통신설비 유지보수·관리제도 안내',body:`<div class="law-content"><div class="notice">2024년 7월 19일 시행된 제도입니다. 건축물별 적용 여부와 시기는 용도·규모·예외 및 유예 조건을 확인해야 합니다.</div><h3>어떤 제도인가요?</h3><p>관리주체가 건축물 등의 정보통신설비를 유지보수·관리하고, 설비 운용에 필요한 성능을 점검하는 제도입니다.</p><h3>우리 건물이 대상인가요?</h3><p>협회는 원칙적으로 연면적 5,000㎡ 이상 건축물과 별도로 고시된 학교시설 등을 안내합니다. 공동주택과 학교시설에는 별도 예외·조건이 있으므로 건축물 용도, 규모, 완공일과 최신 기준을 함께 확인해야 합니다.</p><h3>규모별 유예기한</h3><ul><li>연면적 30,000㎡ 이상: 2025년 7월 18일</li><li>10,000㎡ 이상 30,000㎡ 미만: 2026년 7월 18일</li><li>5,000㎡ 이상 10,000㎡ 미만: 2027년 7월 18일</li></ul><p class="small">협회 안내의 유예기한입니다. 건물별 적용과 의무 이행 시점은 개별 조건을 확인하세요.</p><h3>무엇을 준비하나요?</h3><ul><li>매년 유지보수·관리와 성능점검 계획을 수립하고 설비 설치 현황을 관리합니다.</li><li>유지보수·관리 점검은 반기별 기록, 성능점검은 매년 1회 이상 실시하고 점검표를 기록·보존하도록 안내합니다.</li><li>시설 규모에 맞는 유지보수·관리자 선임, 교육 이수 및 위탁·대행 가능 여부를 확인합니다.</li></ul><h3>대상 설비 예시</h3><p>케이블·배관·단자함, 네트워크, 방송음향, 출입통제, 영상정보처리기기, 통신 전원·접지 등입니다. 실제 대상 설비는 현장에서 확인해야 합니다.</p><div class="notice">미이행 시 과태료 등 불이익이 발생할 수 있습니다. 위반 내용, 적용 대상과 금액은 관련 법령과 현장 사정에 따라 확인해야 합니다.</div><p class="small">한국정보통신공사협회 공개 안내 기준 · 확인일 2026년 11월 8일. 변경된 법령과 실제 적용 여부는 별도로 확인하세요. 이 내용은 법률 자문이나 의무 이행 보증이 아닙니다.</p><p><a class="source-link" href="https://ictis.kica.or.kr/maintenance/jedo/jedoInfo" target="_blank" rel="noopener noreferrer">출처: 한국정보통신공사협회 제도 안내</a></p></div><div class="actions"><button class="secondary" data-action="close">닫기</button><button class="primary" data-action="guide-consult">상담 준비하기</button></div>`})}
function consult(){openModal({title:'상담 준비하기',body:`<p class="sub">선택한 내용은 저장하거나 전송하지 않습니다. 실제 고객정보를 입력하지 않는 예시 기능입니다.</p><form id="consult-form"><div class="form-grid"><label>시설 유형<select name="facility"><option>업무시설</option><option>상업시설</option><option>공공·교육시설</option><option>기타·확인 필요</option></select></label><label>확인하는 역할<select name="role"><option>현장 관리 담당</option><option>관리 책임·결정 담당</option><option>예산·구매 담당</option><option>기타·복수 역할</option></select></label><label class="full">가장 먼저 확인할 내용<select name="concern"><option>제도 대상 여부</option><option>설비 목록과 현황</option><option>점검 일정과 기록</option><option>서비스 범위와 견적</option></select></label></div><div class="actions"><button type="button" class="secondary" data-action="close">취소</button><button class="primary">준비사항 보기</button></div></form>`})}
function consultResult(d){const items={'제도 대상 여부':'건축물 용도, 연면적, 사용승인일과 예외 여부를 확인할 자료','설비 목록과 현황':'설치 현황표, 설비 종류와 기존 도면 등 현재 보유한 자료','점검 일정과 기록':'기존 점검일, 점검표, 조치 이력과 현장 방문 가능 시간','서비스 범위와 견적':'관리 대상 설비, 원하는 업무 범위, 일정 및 견적 검토 기준'};const role={'현장 관리 담당':'설비 위치와 장애·조치 이력을 살펴보세요.','관리 책임·결정 담당':'관리 범위와 관리자 선임 관련 확인사항을 검토하세요.','예산·구매 담당':'업무 범위, 견적 조건과 추가 조치 비용을 확인하세요.','기타·복수 역할':'현장·결정·예산 관련 확인사항을 함께 살펴보세요.'};modal.innerHTML=`<div class="modal"><div class="modal-head"><h2>상담 준비 요약</h2><button class="close" data-action="close" aria-label="닫기">×</button></div><p class="sub">선택: ${esc(d.facility)} · ${esc(d.role)} · ${esc(d.concern)}</p><div class="notice" style="margin-top:18px">이 결과는 상담 준비 안내이며 법적 대상 판정, 자격 확인 또는 견적이 아닙니다.</div><div class="report"><b>먼저 준비할 내용</b><p>${esc(items[d.concern]||'건물과 설비 현황 자료를 확인하세요.')}</p><b>역할별 확인사항</b><p>${esc(role[d.role]||'현장 상황을 확인하세요.')}</p><b>다음 단계</b><p>보유한 자료를 기준으로 웰캅과 점검 범위 및 현장별 확인사항을 상담하세요.</p></div><div class="actions"><button class="secondary" data-action="consult-again">다시 선택</button><a class="primary call-link" href="tel:16614112">1661-4112 전화 상담</a></div></div>`}
function requestForm(){openModal({title:'유지보수 접수',body:`<p class="sub">예시 건물에 대한 연습용 접수입니다. 실제 고객정보를 입력하지 마세요.</p><form id="new-form"><div class="form-grid"><label>건물명<input name="building" list="building-suggestions" required maxlength="80" placeholder="예: 예시 한빛빌딩" autocomplete="off"><datalist id="building-suggestions">${state.buildings.map(b=>`<option value="${esc(b.name)}"></option>`).join('')}</datalist></label><label>설비<input name="equipment" required maxlength="60" placeholder="예: CCTV"></label><label>요청 종류<select name="type"><option>유지보수 요청</option><option>유지보수·관리 점검</option><option>성능점검</option><option>장애 확인</option></select></label><label>희망일<input type="date" name="desiredDate"></label><label class="full">요청 내용<textarea name="description" required maxlength="500" placeholder="예시 증상 또는 점검할 내용을 입력하세요."></textarea></label></div><div class="actions"><button type="button" class="secondary" data-action="close">취소</button><button class="primary">예시 접수 등록</button></div></form>`})}
function report(r){openModal({title:'점검 보고서 미리보기',body:`<p class="sub">예시 보고서 · 실제 점검 증빙이나 법정 서식이 아닙니다.</p><div class="report"><span class="eyebrow">WELLCOP INSPECTION</span><h3>정보통신설비 점검 결과</h3><p>접수번호: ${esc(r.id)}<br>건물: ${esc(r.building)}<br>요청 종류: ${esc(r.type)}<br>요청 내용: ${esc(r.description)}<br>설비: ${esc(r.equipment)}<br>점검일: ${esc(r.date)}<br>담당자: ${esc(r.assignee)}<br>점검 결과: ${esc(r.result||'미기록')}</p><hr><b>점검 및 조치 내용</b><p class="preserve-lines">${esc(r.action||'기록 없음')}</p><small>웰캅 · 1661-4112</small></div><div class="actions"><button class="secondary" data-action="close">닫기</button><button class="primary" data-action="print">인쇄</button></div>`})}
document.addEventListener('change', event => {
  if (event.target.id !== 'promotion-material') return;
  const material = promotionMaterials.find(item => item.id === event.target.value);
  if (!material) return;
  selectedPromotion = material;
  document.getElementById('promotion-preview').textContent = promotionPayload().message;
  document.getElementById('promotion-document').innerHTML = promotionDocumentLink();
});
document.addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(!b)return;const a=b.dataset.action,r=state.requests.find(x=>x.id===b.dataset.id);if(a.startsWith('share-case-')){shareCase(a);return}if(a.startsWith('share-')){shareAction(a);return}if(a==='new')requestForm();if(a==='law-guide')lawGuide();if(a==='guide-consult'){consult()}if(a==='consult')consult();if(a==='consult-again'){consult()}if(a==='report'&&r)report(r);if(a==='close')closeModal();if(a==='scroll')document.getElementById(b.dataset.target)?.scrollIntoView({behavior:'smooth'});if(a==='print')window.print();});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target,d=Object.fromEntries(new FormData(f));if(f.id==='consult-form'){rememberModal();consultResult(d);recordModal();return}if(f.id==='new-form'){d.building=d.building.trim();d.equipment=d.equipment.trim();d.description=d.description.trim();if(!d.building||!d.equipment||!d.description){alert('건물명, 설비와 요청 내용을 입력하세요.');return}state.requests.unshift({id:'M-'+(Math.max(1000,...state.requests.map(r=>Number(r.id.slice(2))))+1),...d,date:'',status:'접수',assignee:'미배정',result:'',action:''})}else return;const persisted=save();closeModal();render();const toast=document.querySelector('#toast');toast.textContent=persisted?'이 브라우저의 예시 데이터에 저장했습니다.':'임시 변경 상태입니다. 새로고침하면 사라집니다.';toast.style.display='block';setTimeout(()=>toast.style.display='none',3000)});history.replaceState({wellcopModal:null},'');render();setupKakao();
