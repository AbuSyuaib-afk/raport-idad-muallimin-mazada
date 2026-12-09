import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, GraduationCap, Users, ArrowLeft, Search, ExternalLink, ShieldCheck, Settings, LogOut, Plus, Pencil, Trash2, X, Menu, Home, FileSpreadsheet, LockKeyhole } from 'lucide-react';
import { initialLinks } from './data';
import { isSupabaseConfigured, supabase } from './supabase';

const fmt = (s) => s === 'ikhwan' ? 'Ikhwan' : 'Akhwat';
const roleName = (s) => s === 'wali-kelas' ? 'Wali Kelas' : 'Pengajar';

function App(){
  const [page,setPage] = useState('home');
  const [audience,setAudience] = useState('ikhwan');
  const [role,setRole] = useState('wali-kelas');
  const [links,setLinks] = useState(initialLinks);
  const [search,setSearch] = useState('');
  const [session,setSession] = useState(null);
  const [loginEmail,setLoginEmail] = useState('');
  const [loginPassword,setLoginPassword] = useState('');
  const [loginError,setLoginError] = useState('');
  const [saving,setSaving] = useState(false);
  const [edit,setEdit] = useState(null);
  const [notice,setNotice] = useState('');

  useEffect(()=>{
    if(!isSupabaseConfigured) return;
    supabase.auth.getSession().then(({data})=>setSession(data.session));
    const {data:{subscription}} = supabase.auth.onAuthStateChange((_event,s)=>setSession(s));
    return ()=>subscription.unsubscribe();
  },[]);
  useEffect(()=>{
    if(!isSupabaseConfigured) return;
    supabase.from('app_links').select('*').order('audience').order('role').order('name').then(({data,error})=>{
      if(!error && data?.length) setLinks(data.map(x=>({id:x.id,audience:x.audience,role:x.role,name:x.name,category:x.category,url:x.url})));
    });
  },[]);
  const visible = useMemo(()=>links.filter(x=>x.audience===audience && x.role===role && (role!=='pengajar' || x.name.toLowerCase().includes(search.toLowerCase()))),[links,audience,role,search]);
  const groupedClasses = useMemo(()=>{
    const map = new Map();
    visible.forEach(x=>{if(!map.has(x.name)) map.set(x.name,[]);map.get(x.name).push(x);});
    return [...map.entries()];
  },[visible]);

  const go = (p)=>{setPage(p);setSearch('');setNotice('');window.scrollTo({top:0,behavior:'smooth'});};
  const openAudience = (a)=>{setAudience(a);go('choose-role');};
  const openRole = (r)=>{setRole(r);go('list');};
  const spreadsheet = (url)=>window.open(url,'_blank','noopener,noreferrer');
  const signIn = async(e)=>{
    e.preventDefault();setLoginError('');
    if(!isSupabaseConfigured){setLoginError('Supabase belum dikonfigurasi. Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY terlebih dahulu.');return;}
    const {error}=await supabase.auth.signInWithPassword({email:loginEmail,password:loginPassword});
    if(error)setLoginError(error.message);else go('admin');
  };
  const signOut = async()=>{if(supabase) await supabase.auth.signOut();setSession(null);go('home');};
  const saveLink = async(e)=>{
    e.preventDefault(); if(!edit)return;
    if(!/^https:\/\/docs\.google\.com\/spreadsheets\//.test(edit.url)){setNotice('Masukkan URL Google Spreadsheet yang valid.');return;}
    setSaving(true);setNotice('');
    const payload={audience:edit.audience,role:edit.role,name:edit.name.trim(),category:edit.category.trim(),url:edit.url.trim()};
    if(isSupabaseConfigured){
      const result=edit.id ? await supabase.from('app_links').update(payload).eq('id',edit.id).select().single() : await supabase.from('app_links').insert(payload).select().single();
      if(result.error){setNotice(result.error.message);setSaving(false);return;}
      setLinks(old=>edit.id?old.map(x=>x.id===edit.id?{...payload,id:edit.id}:x):[...old,{...payload,id:result.data.id}]);
    }else{
      const id=edit.id || crypto.randomUUID();
      setLinks(old=>edit.id?old.map(x=>x.id===edit.id?{...payload,id}:x):[...old,{...payload,id}]);
      localStorage.setItem('mazada-links',JSON.stringify(edit.id?links.map(x=>x.id===id?{...payload,id}:x):[...links,{...payload,id}]));
    }
    setEdit(null);setSaving(false);setNotice('Data berhasil disimpan.');
  };
  const deleteLink = async(item)=>{
    if(!confirm(`Hapus tautan ${item.name} (${item.category})?`))return;
    if(isSupabaseConfigured){const {error}=await supabase.from('app_links').delete().eq('id',item.id);if(error){setNotice(error.message);return;}}
    const next=links.filter(x=>x.id!==item.id);setLinks(next);if(!isSupabaseConfigured)localStorage.setItem('mazada-links',JSON.stringify(next));
    setNotice('Data berhasil dihapus.');
  };
  useEffect(()=>{if(!isSupabaseConfigured){try{const saved=JSON.parse(localStorage.getItem('mazada-links')||'null');if(saved)setLinks(saved);}catch{}}},[]);

  return <div className="app-shell">
    <header className="topbar">
      <button className="brand" onClick={()=>go('home')} aria-label="Beranda">
        <div className="brand-mark"><GraduationCap size={25}/></div>
        <div><strong>ZAADUL MA’AD</strong><span>PONDOK PESANTREN</span></div>
      </button>
      <div className="top-actions">
        <span className="academic-pill">I’DAD MUALLIMIN</span>
        <button className="icon-button" title="Administrator" onClick={()=>go(session?'admin':'login')}><Settings size={18}/></button>
      </div>
    </header>

    <main className="main">
      {page!=='home' && <button className="back-link" onClick={()=>go(page==='admin'?'home':page==='login'?'home':page==='choose-role'?'home':page==='list'?'choose-role':'home')}><ArrowLeft size={16}/> Kembali</button>}
      {page==='home' && <section className="hero">
        <div className="hero-orbit orbit-one"></div><div className="hero-orbit orbit-two"></div>
        <div className="crest"><GraduationCap size={38}/></div>
        <div className="eyebrow">PORTAL AKADEMIK PESANTREN</div>
        <h1>RAPORT <em>I’DAD MUALLIMIN</em></h1>
        <p className="hero-school">PONDOK PESANTREN ZAADUL MA’AD</p>
        <div className="gold-rule"><span></span>✦<span></span></div>
        <p className="hero-desc">Pusat akses pengelolaan nilai dan administrasi raport santri.</p>
        <div className="audience-grid">
          <button className="audience-card" onClick={()=>openAudience('ikhwan')}>
            <span className="card-icon"><Users size={22}/></span><span><b>IKHWAN</b><small>Santri Putra</small></span><span className="card-arrow">↗</span>
          </button>
          <button className="audience-card" onClick={()=>openAudience('akhwat')}>
            <span className="card-icon"><Users size={22}/></span><span><b>AKHWAT</b><small>Santri Putri</small></span><span className="card-arrow">↗</span>
          </button>
        </div>
        <div className="hero-foot"><span><span className="live-dot"></span> SISTEM PENGELOLAAN NILAI</span><span>MAZADA • I’DAD MUALLIMIN</span></div>
      </section>}

      {page==='choose-role' && <section className="content-panel narrow">
        <div className="section-kicker">PILIH MENU</div><h2>Menu {fmt(audience)}</h2><p className="muted">Silakan pilih akses sesuai tugas Anda.</p>
        <div className="role-grid">
          <button className="role-card" onClick={()=>openRole('wali-kelas')}><div className="role-icon"><BookOpen/></div><b>WALI KELAS</b><small>Akses nilai PAS dan PTS per kelas</small><span className="role-cta">Buka menu <span>→</span></span></button>
          <button className="role-card" onClick={()=>openRole('pengajar')}><div className="role-icon"><GraduationCap/></div><b>PENGAJAR</b><small>Akses spreadsheet mata pelajaran</small><span className="role-cta">Buka menu <span>→</span></span></button>
        </div>
      </section>}

      {page==='list' && <section className="content-panel">
        <div className="list-heading"><div><div className="section-kicker">{fmt(audience).toUpperCase()} / {roleName(role).toUpperCase()}</div><h2>{role==='wali-kelas'?'Daftar Kelas':'Daftar Mata Pelajaran'}</h2><p className="muted">{role==='wali-kelas'?'Pilih file penilaian sesuai kelas dan jenis ujian.':'Cari mata pelajaran, lalu buka spreadsheet penilaian.'}</p></div>
          <div className="list-count"><strong>{role==='wali-kelas'?groupedClasses.length:visible.length}</strong><span>{role==='wali-kelas'?'KELAS':'MAPEL'}</span></div></div>
        {role==='pengajar' && <div className="search-wrap"><Search size={18}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Cari mata pelajaran..." /><kbd>/</kbd></div>}
        {role==='wali-kelas' ? <div className="class-grid">{groupedClasses.map(([name,items])=><article className="class-card" key={name}><div className="class-top"><span className="class-icon"><BookOpen size={20}/></span><span className="class-tag">WALI KELAS</span></div><h3>{name}</h3><p>Spreadsheet penilaian santri</p><div className="exam-actions">{['PAS','PTS'].map(cat=>{const item=items.find(x=>x.category===cat);return <button disabled={!item} key={cat} onClick={()=>item&&spreadsheet(item.url)}>{cat}<ExternalLink size={14}/></button>})}</div></article>)}</div>
        : <div className="subject-grid">{visible.map(item=><button className="subject-row" key={item.id||item.name} onClick={()=>spreadsheet(item.url)}><span className="subject-icon"><FileSpreadsheet size={18}/></span><span className="subject-name">{item.name}</span><span className="open-label">Buka <ExternalLink size={13}/></span></button>)}</div>}
        {visible.length===0 && <div className="empty-state">Tidak ada data yang cocok dengan pencarian.</div>}
      </section>}

      {page==='login' && <section className="content-panel narrow login-panel"><div className="login-icon"><LockKeyhole/></div><div className="section-kicker">AREA TERBATAS</div><h2>Administrator</h2><p className="muted">Masuk untuk mengelola data dan tautan spreadsheet.</p>
        <form className="login-form" onSubmit={signIn}><label>Email administrator<input type="email" value={loginEmail} onChange={e=>setLoginEmail(e.target.value)} required placeholder="admin@domain.com"/></label><label>Password<input type="password" value={loginPassword} onChange={e=>setLoginPassword(e.target.value)} required placeholder="Masukkan password"/></label>{loginError&&<div className="error-note">{loginError}</div>}<button className="primary-button" type="submit">Masuk ke Dashboard <ArrowLeft size={16}/></button></form>
        {!isSupabaseConfigured&&<p className="setup-note">Mode demo: konfigurasi Supabase diperlukan untuk login admin yang aman dan penyimpanan online.</p>}
      </section>}

      {page==='admin' && <section className="content-panel admin-panel">
        <div className="admin-heading"><div><div className="section-kicker">PANEL KONTROL</div><h2>Kelola Spreadsheet</h2><p className="muted">Atur tautan kelas dan mata pelajaran.</p></div><button className="outline-button" onClick={signOut}><LogOut size={15}/> Keluar</button></div>
        {!isSupabaseConfigured&&<div className="warning-note">Mode lokal aktif. Perubahan tersimpan pada browser ini saja. Hubungkan Supabase agar perubahan tersimpan online dan dapat diakses semua perangkat.</div>}
        {notice&&<div className="success-note">{notice}</div>}
        <div className="admin-toolbar"><div className="admin-filters"><select value={audience} onChange={e=>setAudience(e.target.value)}><option value="ikhwan">Ikhwan</option><option value="akhwat">Akhwat</option></select><select value={role} onChange={e=>setRole(e.target.value)}><option value="wali-kelas">Wali Kelas</option><option value="pengajar">Pengajar</option></select></div><button className="primary-button small" onClick={()=>setEdit({audience,role,name:'',category:role==='wali-kelas'?'PAS':'Mata Pelajaran',url:''})}><Plus size={16}/> Tambah Data</button></div>
        <div className="admin-table">{links.filter(x=>x.audience===audience&&x.role===role).map(item=><div className="admin-row" key={item.id||item.name+item.category}><div><b>{item.name}</b><small>{item.category} · {fmt(item.audience)}</small></div><div className="row-actions"><button title="Edit" onClick={()=>setEdit({...item})}><Pencil size={15}/></button><button title="Hapus" onClick={()=>deleteLink(item)}><Trash2 size={15}/></button></div></div>)}</div>
        {edit&&<div className="modal-backdrop" onClick={()=>setEdit(null)}><form className="edit-modal" onSubmit={saveLink} onClick={e=>e.stopPropagation()}><div className="modal-head"><h3>{edit.id?'Edit Data':'Tambah Data'}</h3><button type="button" onClick={()=>setEdit(null)}><X/></button></div><label>Kelompok<select value={edit.audience} onChange={e=>setEdit({...edit,audience:e.target.value})}><option value="ikhwan">Ikhwan</option><option value="akhwat">Akhwat</option></select></label><label>Jenis menu<select value={edit.role} onChange={e=>setEdit({...edit,role:e.target.value,category:e.target.value==='wali-kelas'?'PAS':'Mata Pelajaran'})}><option value="wali-kelas">Wali Kelas</option><option value="pengajar">Pengajar</option></select></label><label>Nama kelas / mata pelajaran<input value={edit.name} onChange={e=>setEdit({...edit,name:e.target.value})} required placeholder="Contoh: IM 1 / Ushul Fikih"/></label><label>Kategori<input value={edit.category} onChange={e=>setEdit({...edit,category:e.target.value})} required placeholder="PAS, PTS, atau Mata Pelajaran"/></label><label>URL Google Spreadsheet<input type="url" value={edit.url} onChange={e=>setEdit({...edit,url:e.target.value})} required placeholder="https://docs.google.com/spreadsheets/..."/></label>{notice&&<div className="error-note">{notice}</div>}<button className="primary-button" disabled={saving}>{saving?'Menyimpan...':'Simpan Data'}</button></form></div>}
      </section>}
    </main>
    <footer className="footer"><div className="footer-brand"><div className="mini-crest"><GraduationCap size={18}/></div><span><b>ZAADUL MA’AD</b><small>RAPORT I’DAD MUALLIMIN</small></span></div><span className="footer-copy">© {new Date().getFullYear()} Pondok Pesantren Zaadul Ma’ad</span><button className="admin-link" onClick={()=>go(session?'admin':'login')}><ShieldCheck size={14}/> Admin</button></footer>
  </div>;
}
export default App;
