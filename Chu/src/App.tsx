import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle, ArrowDown, ArrowLeft, ArrowRight, Check, ChevronDown, ExternalLink,
  Feather, Loader2, LockKeyhole, LogOut, Mail, Menu, Plus, Search,
  Settings, ShieldCheck, Trash2, X,
} from 'lucide-react';
import {
  AdminActivity, Artwork, Category, ContactMessage, isSupabaseConfigured, News, Role,
  SiteSetting, supabase,
} from './lib/supabase';
import { portfolioCategories, portfolioWorks, teachingExperience, PortfolioCategory, PortfolioWork } from './data/resume';

const isAdminRoute = window.location.pathname.startsWith('/admin');
const formatDate = (date: string) => new Date(date).toLocaleDateString('zh-TW', { year: 'numeric', month: 'long', day: 'numeric' });
const getErrorMessage = (reason: unknown, fallback: string) => reason instanceof Error ? reason.message : fallback;

function Notice({ children, error = false }: { children: string; error?: boolean }) {
  return <div className={`notice ${error ? 'notice-error' : ''}`} role={error ? 'alert' : 'status'}>{error ? <AlertCircle size={18} /> : <Check size={18} />}{children}</div>;
}

function artworkStoragePath(imageUrl: string) {
  try {
    const prefix = '/storage/v1/object/public/artworks/';
    const pathname = new URL(imageUrl).pathname;
    return pathname.startsWith(prefix) ? decodeURIComponent(pathname.slice(prefix.length)) : null;
  } catch {
    return null;
  }
}

function Loading({ label = '正在載入…' }: { label?: string }) {
  return <div className="loading"><Loader2 className="spin" size={23} />{label}</div>;
}

function DatabaseMessage() {
  return <main className="setup-error"><span className="seal">新</span><h1>先與資料庫相遇</h1><p>此網站需要 Supabase 連線才能讀取內容。請複製 <code>.env.example</code> 為 <code>.env.local</code>，並填入專案 URL 與公開 anon key。</p><a className="button button-dark" href="/">返回首頁</a></main>;
}

function usePublicContent() {
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [news, setNews] = useState<News[]>([]);
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!supabase) { setLoading(false); return; }
    let active = true;
    Promise.all([
      supabase.from('artworks').select('*, category:categories(*)').eq('published', true).order('created_at', { ascending: false }),
      supabase.from('categories').select('*').order('name'),
      supabase.from('news').select('*').eq('published', true).order('published_at', { ascending: false }),
      supabase.from('site_settings').select('*'),
    ]).then(([art, cat, updates, config]) => {
      if (!active) return;
      const failed = [art.error, cat.error, updates.error, config.error].find(Boolean);
      if (failed) setError(failed.message);
      else {
        setArtworks((art.data ?? []) as Artwork[]);
        setCategories((cat.data ?? []) as Category[]);
        setNews((updates.data ?? []) as News[]);
        setSettings(Object.fromEntries((config.data ?? []).map((item) => [(item as SiteSetting).key, (item as SiteSetting).value])));
      }
      setLoading(false);
    }).catch((reason: unknown) => {
      if (active) { setError(reason instanceof Error ? reason.message : '資料載入失敗'); setLoading(false); }
    });
    return () => { active = false; };
  }, []);
  return { artworks, categories, news, settings, loading, error };
}

function Header({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  const headerClass = window.location.pathname === '/resume' ? 'site-header resume-site-header' : 'site-header';
  return <header className={headerClass}><a className="wordmark" href="/"><span className="mark">株</span><span>{name}<small>YICHU STUDIO · ARTIST</small></span></a>
    <button className="mobile-toggle icon-button" onClick={() => setOpen(!open)} aria-label={open ? '關閉選單' : '開啟選單'}>{open ? <X /> : <Menu />}</button>
    <nav className={open ? 'main-nav nav-open' : 'main-nav'} aria-label="主要導覽">
      <a href="/">首頁</a><a href="/resume">個人履歷</a><a href="/portfolio">作品集</a><a href="/artworks">浮世繪</a><a href="/contact">聯絡方式</a><a className="nav-cta" href="/portfolio">瀏覽創作 <ArrowRight size={14} /></a>
    </nav>
  </header>;
}

function Footer({ settings, name }: { settings: Record<string, string>; name: string }) {
  return <footer className="site-footer"><div className="footer-inner">
    <div><a className="wordmark wordmark-light" href="/"><span className="mark">株</span><span>{name}<small>YICHU STUDIO · ARTIST</small></span></a><p className="footer-copy">編劇、導演、表演者。<br />在故事與表演之間，持續創作。</p></div>
    <div className="footer-links"><a href="/resume">個人履歷</a><a href="/portfolio">作品集</a><a href="/about">關於浮世繪</a></div>
    <div className="footer-contact"><span>聯絡一株</span><a href={`mailto:${settings.contact_email || 'yichustudio@gmail.com'}`}><Mail size={15} />{settings.contact_email || 'yichustudio@gmail.com'}</a>{settings.instagram && <a href={settings.instagram} target="_blank" rel="noreferrer"><ExternalLink size={15} /> INSTAGRAM <ExternalLink size={12} /></a>}<a href="https://www.facebook.com/debbie12326" target="_blank" rel="noreferrer"><ExternalLink size={15} /> FACEBOOK <ExternalLink size={12} /></a><a href="https://www.facebook.com/GrassingTheatre" target="_blank" rel="noreferrer"><ExternalLink size={15} /> 草搞場 <ExternalLink size={12} /></a></div>
  </div><div className="footer-bottom"><span>© {new Date().getFullYear()} {name}. 用心刻印，慢慢流傳。</span><a href="/admin">管理入口</a></div></footer>;
}

function SectionHeading({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) {
  return <div className="section-heading"><span className="eyebrow">{eyebrow}</span><h2>{title}</h2>{text && <p>{text}</p>}</div>;
}

function ArtCard({ art }: { art: Artwork }) {
  return <a className="art-card" href={`/artworks/${art.id}`}><div className="art-image"><img src={art.image_url} alt={art.title} loading="lazy" /><span className="image-seal">新</span></div><div className="art-meta"><span>{art.category?.name || '版畫作品'}</span><span>{new Date(art.created_at).getFullYear()}</span></div><h3>{art.title}</h3><p>{art.description}</p><span className="card-link">閱讀作品 <ArrowRight size={15} /></span></a>;
}

function HomePage({ content }: { content: ReturnType<typeof usePublicContent> }) {
  const { artworks, news, settings, loading, error } = content;
  const featured = artworks.filter((art) => art.featured).slice(0, 3);
  const selection = featured.length ? featured : artworks.slice(0, 3);
  const name = settings.site_name || '一株浮世';
  return <>
    <Header name={name} />
    <main>
      <section className="hero"><div className="hero-art" aria-hidden="true"><img src={settings.hero_image || '/artworks/fuji.svg'} alt="" /></div><div className="hero-grain" />
        <div className="hero-content"><span className="hero-kicker"><span />當代浮世繪藝術工作室</span><h1>{settings.hero_title || <>在浪之間<br /><em>看見新世界。</em></>}</h1><p>{settings.hero_subtitle || '拾起木刻版畫的精神，以今日的色彩與線條，刻畫一場仍在發生的浮世。'}</p><div className="hero-actions"><a className="button button-red" href="/artworks">探索作品 <ArrowRight size={17} /></a><a className="text-link light-link" href="/about">認識新浮世 <ArrowDown size={16} /></a></div></div>
        <div className="hero-caption"><span>浮世之美，刻印當下</span><span>EST. 2024</span></div><span className="hero-seal">新</span>
      </section>
      {error && <div className="content-alert"><AlertCircle size={16} />資料載入失敗：{error}</div>}
      <section className="intro-band"><div className="intro-symbol">浮<br />世<br />繪</div><div><span className="eyebrow">A LIVING PRINT</span><p>浮世，是轉瞬即逝的日常；版畫，讓它在紙上長久停留。<br className="desktop-break" />我們在古老與新生之間，尋找一種仍能呼吸的美。</p></div><a className="round-link" href="/about" aria-label="閱讀品牌故事"><ArrowRight /></a></section>
      <section className="section works-section"><SectionHeading eyebrow="SELECTED WORKS / 精選創作" title="刻下此刻，留給未來。" text="從山海到城市日常，每一道刻痕，都是對時間的另一種提問。" />
        {loading ? <Loading /> : selection.length ? <div className="art-grid">{selection.map((art) => <ArtCard key={art.id} art={art} />)}</div> : <div className="empty-state"><Feather /><p>第一幅作品正在醞釀，敬請期待。</p></div>}
        <div className="center-action"><a href="/artworks" className="button button-outline">瀏覽所有作品 <ArrowRight size={15} /></a></div>
      </section>
      <section className="story-section"><div className="story-art"><img src="/artworks/crane.svg" alt="夕陽之下，鶴展翅掠過山海的版畫插畫" loading="lazy" /><span className="story-stamp">刻・印</span></div><div className="story-copy"><span className="eyebrow">OUR PHILOSOPHY / 創作理念</span><h2>古老的技藝，<br />不必停留在古老。</h2><p>{settings.story || '承襲浮世繪的木刻精神，我們以當代的眼光重新雕琢山海、自然與城市日常。讓古老技藝繼續生長，讓每一張版畫，都成為這個時代的風景。'}</p><a className="text-link" href="/about">閱讀品牌故事 <ArrowRight size={16} /></a><a className="text-link" href="/resume">認識創作者：李憶銖（一株） <ArrowRight size={16} /></a></div></section>
      <section className="section news-section"><SectionHeading eyebrow="FROM THE STUDIO / 工作室近況" title="紙上的新消息。" />
        {loading ? <Loading /> : news.length ? <div className="news-list">{news.slice(0, 3).map((item) => <a href={`/news/${item.id}`} className="news-item" key={item.id}><time>{formatDate(item.published_at || item.created_at)}</time><h3>{item.title}</h3><ArrowRight size={18} /></a>)}</div> : <div className="empty-state"><p>目前沒有最新消息，請稍後再來看看。</p></div>}
      </section>
      <section className="closing-cta"><span className="eyebrow">LET'S MAKE SOMETHING LAST</span><h2>一封信，也能開始一場創作。</h2><a className="button button-light" href="/contact">與工作室聯繫 <ArrowRight size={16} /></a></section>
    </main>
    <Footer settings={settings} name={name} />
  </>;
}

function InnerShell({ children, settings }: { children: React.ReactNode; settings: Record<string, string> }) {
  return <><Header name={settings.site_name || '一株浮世'} /><main className="inner-main">{children}</main><Footer settings={settings} name={settings.site_name || '一株浮世'} /></>;
}

function ArtworksPage({ content }: { content: ReturnType<typeof usePublicContent> }) {
  const { artworks, categories, loading, error, settings } = content;
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const items = useMemo(() => artworks.filter((art) => (filter === 'all' || art.category_id === filter) && `${art.title} ${art.description} ${art.category?.name ?? ''}`.toLowerCase().includes(query.toLowerCase())), [artworks, filter, query]);
  return <InnerShell settings={settings}><div className="page-intro"><span className="eyebrow">THE COLLECTION / 作品集</span><h1>刻下的風景，<br /><em>尚未說完。</em></h1><p>每一張版畫，都是一段持續發生的浮世。</p></div>
    <div className="filter-toolbar"><div className="filter-chips"><button className={filter === 'all' ? 'chip active' : 'chip'} onClick={() => setFilter('all')}>全部作品</button>{categories.map((category) => <button key={category.id} className={filter === category.id ? 'chip active' : 'chip'} onClick={() => setFilter(category.id)}>{category.name}</button>)}</div><label className="search-field"><Search size={17} /><input placeholder="搜尋作品…" value={query} onChange={(event) => setQuery(event.target.value)} /><span className="sr-only">搜尋作品</span></label></div>
    {error && <Notice error>{error}</Notice>}{loading ? <Loading /> : items.length ? <div className="art-grid collection-grid">{items.map((art) => <ArtCard key={art.id} art={art} />)}</div> : <div className="empty-state"><Search /><h3>沒有找到相符的作品</h3><p>試試其他關鍵字，或選擇不同分類。</p><button className="text-link" onClick={() => { setFilter('all'); setQuery(''); }}>清除篩選 <X size={15} /></button></div>}</InnerShell>;
}

function ArtworkPage({ content, id }: { content: ReturnType<typeof usePublicContent>; id: string }) {
  const art = content.artworks.find((item) => item.id === id);
  const related = content.artworks.filter((item) => item.id !== id && item.category_id === art?.category_id).slice(0, 3);
  if (content.loading) return <InnerShell settings={content.settings}><Loading /></InnerShell>;
  if (!art) return <InnerShell settings={content.settings}><div className="empty-state page-empty"><h2>這幅作品暫時不在展間。</h2><a className="button button-outline" href="/artworks">返回作品集</a></div></InnerShell>;
  return <InnerShell settings={content.settings}><a className="back-link" href="/artworks"><ArrowLeft size={16} />返回作品集</a><article className="detail-layout"><div className="detail-image"><img src={art.image_url} alt={art.title} /></div><div className="detail-copy"><span className="eyebrow">{art.category?.name || '版畫作品'}</span><h1>{art.title}</h1><time>{formatDate(art.created_at)}</time><div className="detail-rule" /><p>{art.description}</p><span className="detail-edition">NEO UKIYO-E / 版畫作品</span></div></article>{related.length > 0 && <section className="section related-section"><SectionHeading eyebrow="MORE TO EXPLORE" title="沿著這道線，再看一會。" /><div className="art-grid">{related.map((item) => <ArtCard art={item} key={item.id} />)}</div></section>}</InnerShell>;
}

function AboutPage({ settings }: { settings: Record<string, string> }) {
  return <InnerShell settings={settings}><div className="page-intro about-intro"><span className="eyebrow">ABOUT THE STUDIO / 關於新浮世</span><h1>木刻，是一種<br /><em>觀看世界的方法。</em></h1><p>從江戶的版木，到今天的紙上風景。</p></div><section className="about-feature"><img src="/artworks/fuji.svg" alt="日輪與富士山的浮世繪風格原創插畫" /><div><span className="eyebrow">OUR STORY / 品牌故事</span><h2>在舊的邊緣，刻出新的可能。</h2><p>{settings.story || '新浮世是一間當代版畫工作室。從浮世繪的線條、套色與留白出發，我們重新觀看熟悉的風景，讓傳統手藝與今日生活在同一張紙上相遇。'}</p><p>一筆刻刀，一層顏色；每一次手工套印，都留下一點無法複製的差異。那不是瑕疵，而是創作仍然有溫度的證明。</p></div></section><section className="ukiyoe-intro"><div className="ukiyoe-seal">江<br />戶</div><div><span className="eyebrow">A SHORT HISTORY OF UKIYO-E / 浮世繪藝術</span><h2>從江戶庶民的生活，印向世界。</h2><p>浮世繪（Ukiyo-e）興起於十七世紀的日本江戶時代，以木版套印描繪城市風景、戲劇、人物與四季。它不只是一種畫風，更是一套由繪師、雕師、摺師與版元共同完成的出版工藝。</p><p>一幅多色版畫需要將不同色版依序套印；細微的紙張、墨色與版位差異，讓每一張印痕都有自己的呼吸。今天，我們延續這種合作與手作的精神，讓浮世繪成為仍在變化的當代語言。</p></div></section><section className="principles"><SectionHeading eyebrow="A PRINTMAKER'S WAY" title="三道刻痕，三種凝視。" /><div className="principle-grid"><article><span>一</span><h3>在傳統之中</h3><p>向木版畫的工藝致意，不複製形式，而是理解它如何感受世界。</p></article><article><span>二</span><h3>在日常之中</h3><p>讓海、風、街景與生活片刻，成為每個人都能靠近的風景。</p></article><article><span>三</span><h3>在時間之中</h3><p>以手工留下印痕，也為每一次相遇留下一個值得珍藏的此刻。</p></article></div></section><section className="closing-cta"><span className="eyebrow">A LIVING TRADITION</span><h2>一起，讓這場浮世繼續下去。</h2><a className="button button-light" href="/artworks">走進作品集 <ArrowRight size={16} /></a></section></InnerShell>;
}

function NewsPage({ content, id }: { content: ReturnType<typeof usePublicContent>; id: string }) {
  const item = content.news.find((newsItem) => newsItem.id === id);
  if (content.loading) return <InnerShell settings={content.settings}><Loading /></InnerShell>;
  if (!item) return <InnerShell settings={content.settings}><div className="empty-state page-empty"><h2>這則消息暫時找不到。</h2><a className="button button-outline" href="/">返回首頁</a></div></InnerShell>;
  return <InnerShell settings={content.settings}><a className="back-link" href="/"><ArrowLeft size={16} />返回首頁</a><article className="news-detail"><span className="eyebrow">FROM THE STUDIO / 工作室消息</span><time>{formatDate(item.published_at || item.created_at)}</time><h1>{item.title}</h1><div className="detail-rule" /><p>{item.body}</p><a className="text-link" href="/contact">與工作室聯繫 <ArrowRight size={16} /></a></article></InnerShell>;
}

function PortfolioLink({ work, label = '作品集' }: { work: PortfolioWork; label?: string }) {
  return <a className="portfolio-link" href={`/portfolio#${work.id}`} aria-label={`${work.title}，前往作品集`} title="查看作品集"><span>{label}</span><ArrowRight size={14} /></a>;
}

function ExperienceList({ works }: { works: PortfolioWork[] }) {
  const grouped = new Map<string, PortfolioWork[]>();
  works.forEach((work) => {
    const yearWorks = grouped.get(work.year) ?? [];
    yearWorks.push(work);
    grouped.set(work.year, yearWorks);
  });
  return <div className="experience-list">{Array.from(grouped.entries()).map(([year, yearWorks]) => <section className="experience-year" key={year}><h3>{year}</h3><div>{yearWorks.map((work) => <article className="experience-row" key={work.id}><PortfolioLink work={work} label={work.title} /><span className="experience-role">{work.role}</span>{work.note && <span className="experience-note">{work.note}</span>}</article>)}</div></section>)}</div>;
}

function ResumePage() {
  useEffect(() => {
    document.title = '一株浮世 — 李憶銖・編劇／導演／表演者';
  }, []);
  const stageWorks = portfolioWorks.filter((work) => work.category === 'stage');
  const textWorks = portfolioWorks.filter((work) => work.category === 'text');
  const screenWorks = portfolioWorks.filter((work) => work.category === 'screen');
  const otherWorks = portfolioWorks.filter((work) => work.category === 'other');
  const settings = { contact_email: 'yichustudio@gmail.com' };
  return <><Header name="一株浮世" /><main className="resume-main">
    <section className="resume-hero"><div className="resume-hero-art" aria-hidden="true"><img src="/artworks/crane.svg" alt="" /></div><div className="resume-hero-content"><span className="eyebrow">YICHU STUDIO / 跨域創作者</span><h1>李憶銖<small>一株</small></h1><p className="resume-roles">編劇 ・ 導演 ・ 表演者</p><p className="resume-intro">致力於話語藝術、故事新編，以及各種表演形式的融合與開發。<br />在故事、舞台與觀眾之間，持續尋找新的觀看方式。</p><div className="hero-actions"><a className="button button-red" href="/portfolio">瀏覽作品集 <ArrowRight size={16} /></a><a className="text-link light-link" href="#biography">認識一株 <ArrowDown size={15} /></a></div></div><div className="resume-hero-seal">一<br />株</div><span className="hero-caption"><span>讓故事，在不同的形式裡繼續發生。</span><span>YICHU · TAIWAN</span></span></section>
    <section className="resume-profile" id="biography"><div className="profile-seal">一<br />株</div><div><span className="eyebrow">BIOGRAPHY / 創作者簡介</span><p>李憶銖，別名一株，跨域創作者、編劇、導演、表演者，<a href="https://www.facebook.com/GrassingTheatre" target="_blank" rel="noreferrer">草搞場</a>團長。畢業於臺北藝術大學戲劇學系、臺灣大學劇本創作研究所。</p><p>編劇及導演作品曾入選鐵玫瑰藝術節、戲曲藝術節、新人新視野、新點子實驗劇展，並數次獲得台新藝術獎季提名。編劇作品獲台北文學獎劇本組首獎，並入圍電視節目劇本創作獎及金鐘電視電影獎。</p></div><div className="profile-contact"><span className="eyebrow">GET IN TOUCH</span><a href="mailto:yichustudio@gmail.com"><Mail size={16} />yichustudio@gmail.com</a><a href="https://www.facebook.com/debbie12326" target="_blank" rel="noreferrer"><ExternalLink size={15} />FACEBOOK</a><a href="https://www.facebook.com/GrassingTheatre" target="_blank" rel="noreferrer"><ExternalLink size={15} />草搞場</a></div></section>
    <section className="resume-section"><div className="resume-section-heading"><span className="eyebrow">ON STAGE / {stageWorks.length} PRODUCTIONS</span><h2>劇場編、導、演作品</h2><p>從落語到掌中戲，持續探索表演與說故事的各種可能。</p></div><ExperienceList works={stageWorks} /></section>
    <section className="resume-section resume-section-alt"><div className="resume-section-heading"><span className="eyebrow">WORDS FOR THE STAGE / {textWorks.length} WORKS</span><h2>劇場編劇、文本、顧問作品</h2></div><ExperienceList works={textWorks} /></section>
    <section className="resume-section"><div className="resume-section-heading"><span className="eyebrow">FOR SCREEN / {screenWorks.length} WORKS</span><h2>影視編劇作品</h2></div><ExperienceList works={screenWorks} /></section>
    <section className="resume-section resume-section-alt"><div className="resume-section-heading"><span className="eyebrow">TEACHING / {teachingExperience.length} PROGRAMS</span><h2>戲劇、寫作教學經歷</h2><p>透過戲劇與寫作工作坊，陪伴不同年齡與背景的創作者發展故事。</p></div><ul className="teaching-list">{teachingExperience.map((item) => <li key={item}><Feather size={15} /><span>{item}</span></li>)}</ul></section>
    <section className="resume-section"><div className="resume-section-heading"><span className="eyebrow">OTHER WRITING / {otherWorks.length} WORKS</span><h2>其他文字創作</h2></div><ExperienceList works={otherWorks} /></section>
    <section className="resume-education"><span className="eyebrow">EDUCATION / 學歷</span><p>國立臺北藝術大學｜戲劇學系</p><p>國立臺灣大學｜劇本創作研究所</p><a className="button button-dark" href="/portfolio">探索完整作品集 <ArrowRight size={16} /></a></section>
    <section className="closing-cta"><span className="eyebrow">A STORY IS NEVER ONLY ONE THING</span><h2>讓我們從一個故事開始。</h2><a className="button button-light" href="mailto:yichustudio@gmail.com">聯絡一株 <Mail size={15} /></a></section>
  </main><Footer settings={settings} name="一株浮世" /></>;
}

function PortfolioPage() {
  const [filter, setFilter] = useState<PortfolioCategory | 'all'>('all');
  useEffect(() => {
    document.title = '作品集 — 一株浮世';
    const hash = decodeURIComponent(window.location.hash.slice(1));
    if (hash) requestAnimationFrame(() => document.getElementById(hash)?.scrollIntoView({ block: 'center' }));
  }, []);
  const works = filter === 'all' ? portfolioWorks : portfolioWorks.filter((work) => work.category === filter);
  const settings = { contact_email: 'yichustudio@gmail.com' };
  return <><Header name="一株浮世" /><main className="portfolio-main"><div className="portfolio-intro"><a className="back-link" href="/resume"><ArrowLeft size={15} />回到個人履歷</a><span className="eyebrow">SELECTED WORKS / 創作作品</span><h1>故事的每一種<br /><em>可能。</em></h1><p>劇場演出、編劇文本、影視作品與文字創作。點選作品可查看履歷紀錄。</p><span className="portfolio-count">{portfolioWorks.length} 項作品紀錄</span></div><div className="portfolio-filters"><button className={filter === 'all' ? 'chip active' : 'chip'} onClick={() => setFilter('all')}>全部作品</button>{portfolioCategories.map((category) => <button key={category.id} className={filter === category.id ? 'chip active' : 'chip'} onClick={() => setFilter(category.id)}>{category.label}</button>)}</div><div className="portfolio-entries">{works.map((work) => <article className="portfolio-entry" key={work.id} id={work.id}><span className="portfolio-year">{work.year}</span><div className="portfolio-entry-main"><span className="eyebrow">{portfolioCategories.find((category) => category.id === work.category)?.label}</span><h2>{work.title}</h2>{work.note && <span className="portfolio-honour">{work.note}</span>}</div><span className="portfolio-entry-role">{work.role}</span></article>)}</div><div className="portfolio-back"><a className="button button-outline" href="/resume"><ArrowLeft size={15} />返回個人履歷</a></div></main><Footer settings={settings} name="一株浮世" /></>;
}

function ContactPage({ settings }: { settings: Record<string, string> }) {
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) { setError('尚未設定 Supabase，無法送出訊息。'); return; }
    setSubmitting(true); setError(''); setSuccess(false);
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const payload = { name: String(form.get('name') ?? '').trim(), email: String(form.get('email') ?? '').trim(), subject: String(form.get('subject') ?? '').trim(), message: String(form.get('message') ?? '').trim() };
    try {
      const { error: sendError } = await supabase.from('contact_messages').insert(payload);
      if (sendError) setError(`訊息送出失敗：${sendError.message}`);
      else { setSuccess(true); formElement.reset(); }
    } catch (reason: unknown) {
      setError(`訊息送出失敗：${getErrorMessage(reason, '無法連線，請稍後再試。')}`);
    } finally {
      setSubmitting(false);
    }
  }
  return <InnerShell settings={settings}><div className="page-intro"><span className="eyebrow">CONTACT / 聯絡一株</span><h1>一個故事，<br /><em>從一封信開始。</em></h1><p>編劇、導演、表演與創作合作邀約，歡迎聯繫。</p></div><div className="contact-layout"><form className="contact-form" onSubmit={submit}><div className="form-row"><label>姓名<input name="name" autoComplete="name" required maxLength={100} placeholder="怎麼稱呼你？" /></label><label>Email<input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="your@email.com" /></label></div><label>主旨<input name="subject" required maxLength={200} placeholder="這次想聊些什麼？" /></label><label>訊息<textarea name="message" rows={6} required minLength={10} maxLength={5000} placeholder="請在這裡寫下你的訊息…" /></label><button className="button button-dark" type="submit" disabled={submitting}>{submitting ? <><Loader2 className="spin" size={16} />送出中…</> : <>送出訊息 <ArrowRight size={16} /></>}</button>{success && <Notice>謝謝你的來信！我們已經收到訊息，會盡快回覆。</Notice>}{error && <Notice error>{error}</Notice>}</form><aside className="contact-aside"><span className="seal">株</span><span className="eyebrow">YICHU STUDIO</span><h2>故事不只一種，<br />讓我們一起說。</h2><p>編劇、導演、表演與合作洽詢，歡迎來信或透過 Facebook 聯繫。</p><a href="mailto:yichustudio@gmail.com"><Mail size={17} />yichustudio@gmail.com</a><a href="https://www.facebook.com/debbie12326" target="_blank" rel="noreferrer"><ExternalLink size={17} />FACEBOOK</a><a href="https://www.facebook.com/GrassingTheatre" target="_blank" rel="noreferrer"><ExternalLink size={17} />草搞場</a></aside></div></InnerShell>;
}

type AdminSection = 'dashboard' | 'artworks' | 'categories' | 'news' | 'messages' | 'settings';
const sectionNames: Record<AdminSection, string> = { dashboard: '總覽', artworks: '作品管理', categories: '分類管理', news: '最新消息', messages: '聯絡訊息', settings: '網站設定' };

function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageIsError, setMessageIsError] = useState(false);
  const [forgot, setForgot] = useState(false);
  async function signIn(event: FormEvent) {
    event.preventDefault();
    if (!supabase) return;
    setLoading(true); setMessage('');
    try {
      if (forgot) {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/admin` });
        setMessage(error ? error.message : '如帳號存在，已寄送密碼重設連結。');
        setMessageIsError(Boolean(error));
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        setMessage(error ? '登入失敗，請檢查電子郵件與密碼。' : '驗證成功，正在開啟管理後台…');
        setMessageIsError(Boolean(error));
        if (!error) window.location.reload();
      }
    } catch (reason: unknown) {
      setMessage(getErrorMessage(reason, '驗證服務目前無法使用。'));
      setMessageIsError(true);
    } finally {
      setLoading(false);
    }
  }
  return <main className="login-page"><a className="wordmark" href="/"><span className="mark">新</span><span>新浮世<small>STUDIO ADMINISTRATION</small></span></a><div className="login-card"><span className="eyebrow">管理員入口 / ADMIN</span><h1>{forgot ? '重設密碼' : '歡迎回到工作室。'}</h1><p>{forgot ? '輸入你的管理員 Email，我們會寄送重設連結。' : '請使用工作室管理員帳號登入。'}</p><form onSubmit={signIn}><label>Email<input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>{!forgot && <label>密碼<input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} /></label>}<button disabled={loading} className="button button-dark">{loading ? <Loader2 className="spin" size={16} /> : <LockKeyhole size={16} />}{forgot ? '寄送重設連結' : '登入管理後台'}</button></form>{message && <Notice error={messageIsError}>{message}</Notice>}<button className="text-link login-toggle" onClick={() => { setForgot(!forgot); setMessage(''); setMessageIsError(false); }}>{forgot ? '返回登入' : '忘記密碼？'}</button></div><a className="back-link login-back" href="/"><ArrowLeft size={15} />返回網站</a></main>;
}

function AdminApp() {
  const [sessionReady, setSessionReady] = useState(false);
  const [userId, setUserId] = useState('');
  const [role, setRole] = useState<Role | null>(null);
  const [section, setSection] = useState<AdminSection>('dashboard');
  const [error, setError] = useState('');
  useEffect(() => {
    const client = supabase;
    if (!client) { setSessionReady(true); return; }
    let active = true;
    client.auth.getSession().then(async ({ data }) => {
      if (!active) return;
      if (data.session?.user) {
        setUserId(data.session.user.id);
        const { data: profile, error: profileError } = await client.from('profiles').select('role').eq('id', data.session.user.id).maybeSingle();
        if (profileError) setError(profileError.message);
        else if (profile?.role === 'admin' || profile?.role === 'editor') setRole(profile.role);
      }
      setSessionReady(true);
    }).catch((reason: unknown) => { if (active) { setError(reason instanceof Error ? reason.message : '驗證失敗'); setSessionReady(true); } });
    const { data: listener } = client.auth.onAuthStateChange((_event, session) => {
      if (session?.user) { setUserId(session.user.id); setSessionReady(true); }
      else { setUserId(''); setRole(null); setSessionReady(true); }
    });
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, []);
  if (!isSupabaseConfigured || !supabase) return <DatabaseMessage />;
  if (!sessionReady) return <main className="login-page"><Loading label="正在驗證管理員身分…" /></main>;
  if (!userId || !role) return <>{(error || userId) && <div className="auth-error"><Notice error>{error || '此帳號尚未獲得後台權限，請聯絡網站管理員授予角色。'}</Notice></div>}<AdminLogin /></>;
  return <AdminDashboard key={userId} role={role} section={section} setSection={setSection} />;
}

function AdminDashboard({ role, section, setSection }: { role: Role; section: AdminSection; setSection: (section: AdminSection) => void }) {
  const [collapsed, setCollapsed] = useState(false);
  const [counts, setCounts] = useState({ artworks: 0, messages: 0, unread: 0, news: 0 });
  const [error, setError] = useState('');
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    if (!supabase) return;
    Promise.all([
      supabase.from('artworks').select('*', { count: 'exact', head: true }),
      supabase.from('contact_messages').select('*', { count: 'exact', head: true }),
      supabase.from('contact_messages').select('*', { count: 'exact', head: true }).eq('read', false),
      supabase.from('news').select('*', { count: 'exact', head: true }),
    ]).then(([artworks, messages, unread, news]) => {
      const failed = [artworks.error, messages.error, unread.error, news.error].find(Boolean);
      if (failed) setError(failed.message);
      else setCounts({ artworks: artworks.count ?? 0, messages: messages.count ?? 0, unread: unread.count ?? 0, news: news.count ?? 0 });
    }).catch((reason: unknown) => setError(reason instanceof Error ? reason.message : '讀取統計失敗'));
  }, [refresh]);
  async function signOut() { if (supabase) { const { error: signOutError } = await supabase.auth.signOut(); if (signOutError) setError(signOutError.message); else window.location.assign('/admin'); } }
  const menu: AdminSection[] = role === 'admin' ? ['dashboard', 'artworks', 'categories', 'news', 'messages', 'settings'] : ['dashboard', 'artworks', 'news', 'messages'];
  return <div className={`admin-layout ${collapsed ? 'sidebar-collapsed' : ''}`}><aside className="admin-sidebar"><a className="wordmark admin-brand" href="/"><span className="mark">新</span>{!collapsed && <span>新浮世<small>STUDIO ADMIN</small></span>}</a><nav>{menu.map((item) => <button key={item} onClick={() => setSection(item)} className={section === item ? 'admin-nav-item selected' : 'admin-nav-item'} title={sectionNames[item]}><span className="admin-nav-icon">{({ dashboard: '◫', artworks: '▧', categories: '◉', news: '≋', messages: '✉', settings: '⚙' } as Record<string, string>)[item]}</span>{!collapsed && <>{sectionNames[item]}{item === 'messages' && counts.unread > 0 && <span className="unread-dot">{counts.unread}</span>}</>}</button>)}</nav><div className="sidebar-bottom"><button className="admin-nav-item" onClick={() => setCollapsed(!collapsed)}><ChevronDown className={collapsed ? 'collapse-icon collapsed' : 'collapse-icon'} size={17} />{!collapsed && '收合側邊欄'}</button><button className="admin-nav-item" onClick={signOut}><LogOut size={17} />{!collapsed && '登出'}</button><a className="admin-nav-item" href="/"><ExternalLink size={16} />{!collapsed && '瀏覽網站'}</a></div></aside><main className="admin-content"><div className="admin-topbar"><div><span className="eyebrow">NEO UKIYO-E / STUDIO</span><p><ShieldCheck size={15} />{role === 'admin' ? '管理員' : '編輯者'}</p></div><a href="/" className="admin-view-link">檢視網站 <ExternalLink size={14} /></a></div>{error && <Notice error>{error}</Notice>}<div className="admin-section-heading"><div><span className="eyebrow">工作室管理</span><h1>{sectionNames[section]}</h1></div></div>{section === 'dashboard' ? <AdminOverview counts={counts} onOpen={setSection} /> : <AdminContent section={section} role={role} refresh={() => setRefresh((value) => value + 1)} />}</main></div>;
}

function AdminOverview({ counts, onOpen }: { counts: { artworks: number; messages: number; unread: number; news: number }; onOpen: (section: AdminSection) => void }) {
  const [latestArtworks, setLatestArtworks] = useState<Artwork[]>([]);
  const [latestMessages, setLatestMessages] = useState<ContactMessage[]>([]);
  const [activity, setActivity] = useState<AdminActivity[]>([]);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!supabase) return;
    Promise.all([supabase.from('artworks').select('id,title,created_at,published,featured').order('created_at', { ascending: false }).limit(5), supabase.from('contact_messages').select('*').order('created_at', { ascending: false }).limit(5), supabase.from('admin_activity').select('*, actor:profiles(display_name)').order('created_at', { ascending: false }).limit(6)]).then(([artworks, messages, logs]) => {
      if (artworks.error || messages.error || logs.error) setError(artworks.error?.message || messages.error?.message || logs.error?.message || '讀取失敗');
      else { setLatestArtworks((artworks.data ?? []) as Artwork[]); setLatestMessages((messages.data ?? []) as ContactMessage[]); setActivity((logs.data ?? []) as AdminActivity[]); }
    }).catch((reason: unknown) => setError(reason instanceof Error ? reason.message : '讀取失敗'));
  }, []);
  const actionLabels = { INSERT: '新增', UPDATE: '更新', DELETE: '刪除' };
  const entityLabels: Record<string, string> = { artworks: '作品', categories: '分類', news: '消息', site_settings: '網站設定', contact_messages: '聯絡訊息' };
  return <><div className="stat-grid">{[['作品總數', counts.artworks, 'artworks'], ['最新消息', counts.news, 'news'], ['聯絡訊息', counts.messages, 'messages'], ['未讀訊息', counts.unread, 'messages']].map(([label, count, key]) => <button key={String(label)} className="stat-card" onClick={() => onOpen(key as AdminSection)}><span>{label}</span><strong>{count}</strong><ArrowRight size={16} /></button>)}</div>{error && <Notice error>{error}</Notice>}<div className="dashboard-panels"><section className="admin-panel"><div className="panel-title"><h2>最新作品</h2><button onClick={() => onOpen('artworks')}>管理作品 <ArrowRight size={14} /></button></div>{latestArtworks.length ? latestArtworks.map((item) => <div className="activity-row" key={item.id}><span className="activity-mark">版</span><div><b>{item.title}</b><small>{formatDate(item.created_at)}</small></div><span className={item.published ? 'status-pill live' : 'status-pill'}>{item.published ? '已發布' : '草稿'}</span></div>) : <div className="admin-empty">尚未建立作品</div>}</section><section className="admin-panel"><div className="panel-title"><h2>最新聯絡訊息</h2><button onClick={() => onOpen('messages')}>查看全部 <ArrowRight size={14} /></button></div>{latestMessages.length ? latestMessages.map((item) => <div className="activity-row" key={item.id}><span className="activity-mark">{item.name.slice(0, 1)}</span><div><b>{item.subject}</b><small>{item.name} · {formatDate(item.created_at)}</small></div>{!item.read && <span className="unread-indicator">未讀</span>}</div>) : <div className="admin-empty">目前沒有聯絡訊息</div>}</section><section className="admin-panel"><div className="panel-title"><h2>最近管理操作</h2></div>{activity.length ? activity.map((item) => <div className="activity-row" key={item.id}><span className="activity-mark">{actionLabels[item.action]}</span><div><b>{actionLabels[item.action]}{entityLabels[item.entity] || item.entity}：{item.details.title || item.details.name || item.details.key || '資料'}</b><small>{item.actor?.display_name || '工作室管理員'} · {formatDate(item.created_at)}</small></div></div>) : <div className="admin-empty">尚無管理操作紀錄</div>}</section></div></>;
}

function AdminContent({ section, role, refresh }: { section: AdminSection; role: Role; refresh: () => void }) {
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [news, setNews] = useState<News[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [settings, setSettings] = useState<SiteSetting[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [noticeIsError, setNoticeIsError] = useState(false);
  const [editing, setEditing] = useState<Artwork | News | Category | null>(null);
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [reloadVersion, setReloadVersion] = useState(0);
  function reload() {
    setReloadVersion((version) => version + 1);
    refresh();
  }
  function showNotice(message: string, isError = false) {
    setNotice(message);
    setNoticeIsError(isError);
  }
  useEffect(() => {
    if (!supabase) return;
    let active = true;
    setLoading(true);
    setError('');
    async function load() {
      if (!supabase) return;
      if (section === 'artworks') {
        const { data, error: resultError } = await supabase.from('artworks').select('*, category:categories(*)').order('created_at', { ascending: false });
        if (resultError) throw resultError;
        if (active) setArtworks((data ?? []) as Artwork[]);
      } else if (section === 'categories') {
        const { data, error: resultError } = await supabase.from('categories').select('*').order('name');
        if (resultError) throw resultError;
        if (active) setCategories((data ?? []) as Category[]);
      } else if (section === 'news') {
        const { data, error: resultError } = await supabase.from('news').select('*').order('created_at', { ascending: false });
        if (resultError) throw resultError;
        if (active) setNews((data ?? []) as News[]);
      } else if (section === 'messages') {
        const { data, error: resultError } = await supabase.from('contact_messages').select('*').order('created_at', { ascending: false });
        if (resultError) throw resultError;
        if (active) setMessages((data ?? []) as ContactMessage[]);
      } else if (section === 'settings') {
        const { data, error: resultError } = await supabase.from('site_settings').select('*').order('key');
        if (resultError) throw resultError;
        if (active) setSettings((data ?? []) as SiteSetting[]);
      }
      if (active) setLoading(false);
    }
    load().catch((reason: unknown) => { if (active) { setError(reason instanceof Error ? reason.message : '讀取失敗'); setLoading(false); } });
    return () => { active = false; };
  }, [section, reloadVersion]);

  async function remove(table: string, id: string) {
    if (!supabase || !window.confirm('確定刪除這筆資料？此操作無法復原。')) return;
    const artwork = table === 'artworks' ? artworks.find((item) => item.id === id) : undefined;
    const { error: deleteError } = await supabase.from(table).delete().eq('id', id);
    if (deleteError) setError(deleteError.message);
    else {
      const path = artwork && artworkStoragePath(artwork.image_url);
      let cleanupError = '';
      if (path) {
        const { error: storageError } = await supabase.storage.from('artworks').remove([path]);
        if (storageError) cleanupError = `資料已刪除，但圖片清理失敗：${storageError.message}`;
      }
      showNotice(cleanupError || '資料已刪除。', Boolean(cleanupError));
      reload();
    }
  }
  async function toggleMessage(item: ContactMessage) {
    if (!supabase) return;
    const { error: updateError } = await supabase.from('contact_messages').update({ read: !item.read }).eq('id', item.id);
    if (updateError) setError(updateError.message); else { showNotice('訊息狀態已更新。'); reload(); }
  }
  async function saveRecord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true); setError('');
    const data = new FormData(event.currentTarget);
    let table = '';
    let payload: Record<string, unknown> = {};
    let uploadedImagePath: string | null = null;
    if (section === 'artworks') {
      table = 'artworks';
      let imageUrl = (editing as Artwork | null)?.image_url || '';
      const file = data.get('image');
      if (file instanceof File && file.size > 0) {
        if (file.size > 10 * 1024 * 1024) { setError('圖片大小不可超過 10 MB。'); setBusy(false); return; }
        if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) { setError('請選擇 JPG、PNG、WebP 或 GIF 圖片。'); setBusy(false); return; }
        const path = `${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '-')}`;
        const { error: uploadError } = await supabase.storage.from('artworks').upload(path, file, { upsert: false, contentType: file.type });
        if (uploadError) { setError(`圖片上傳失敗：${uploadError.message}`); setBusy(false); return; }
        uploadedImagePath = path;
        imageUrl = supabase.storage.from('artworks').getPublicUrl(path).data.publicUrl;
      }
      if (!imageUrl) { setError('請上傳作品圖片。'); setBusy(false); return; }
      const title = String(data.get('title') ?? '').trim();
      const published = data.get('published') === 'on';
      payload = { title, slug: String(data.get('slug') ?? '').trim() || title.toLowerCase().replace(/[^a-z0-9\u4e00-\u9fa5]+/g, '-').replace(/^-|-$/g, ''), description: String(data.get('description') ?? '').trim(), image_url: imageUrl, category_id: String(data.get('category_id') ?? '') || null, published, featured: published && data.get('featured') === 'on' };
    } else if (section === 'categories') {
      table = 'categories';
      const name = String(data.get('name') ?? '').trim();
      payload = { name, slug: String(data.get('slug') ?? '').trim() || name.toLowerCase().replace(/[^a-z0-9\u4e00-\u9fa5]+/g, '-'), description: String(data.get('description') ?? '').trim() || null };
    } else {
      table = 'news';
      const existingNews = editing as News | null;
      const published = data.get('published') === 'on';
      payload = {
        title: String(data.get('title') ?? '').trim(),
        body: String(data.get('body') ?? '').trim(),
        published,
        published_at: published ? (existingNews?.published_at || new Date().toISOString()) : null,
      };
    }
    const current = editing as (Artwork | News | Category | null);
    const result = current ? await supabase.from(table).update(payload).eq('id', current.id) : await supabase.from(table).insert(payload);
    setBusy(false);
    if (result.error) {
      if (uploadedImagePath) await supabase.storage.from('artworks').remove([uploadedImagePath]);
      setError(result.error.message);
    }
    else {
      const oldImage = current && 'image_url' in current ? artworkStoragePath(current.image_url) : null;
      const newImage = typeof payload.image_url === 'string' ? payload.image_url : '';
      let cleanupError = '';
      if (oldImage && newImage && current && 'image_url' in current && newImage !== current.image_url) {
        const { error: storageError } = await supabase.storage.from('artworks').remove([oldImage]);
        if (storageError) cleanupError = `內容已儲存，但舊圖片清理失敗：${storageError.message}`;
      }
      setEditing(null);
      setCreating(false);
      showNotice(cleanupError || '內容已成功儲存。', Boolean(cleanupError));
      reload();
    }
  }
  async function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true); setError('');
    const data = new FormData(event.currentTarget);
    const keys = ['site_name', 'hero_title', 'hero_subtitle', 'hero_image', 'story', 'contact_email', 'instagram'];
    const rows = keys.map((key) => ({ key, value: String(data.get(key) ?? '').trim(), updated_at: new Date().toISOString() }));
    const { error: saveError } = await supabase.from('site_settings').upsert(rows, { onConflict: 'key' });
    setBusy(false);
    if (saveError) setError(saveError.message); else { showNotice('網站設定已儲存。'); reload(); }
  }
  if (loading) return <Loading />;
  return <div className="admin-data">
    {notice && <Notice error={noticeIsError}>{notice}</Notice>}{error && <Notice error>{error}</Notice>}
    {section === 'artworks' && <><div className="table-actions"><p>共 {artworks.length} 件作品</p><button className="button button-dark button-small" onClick={() => { setEditing(null); setCreating(true); }}><Plus size={16} />新增作品</button></div>{creating || editing instanceof Object && 'image_url' in editing ? <RecordForm section="artworks" value={editing as Artwork | null} categories={categories} busy={busy} onCancel={() => { setCreating(false); setEditing(null); }} onSubmit={saveRecord} /> : artworks.length ? <div className="table-wrap"><table><thead><tr><th>作品</th><th>分類</th><th>狀態</th><th>精選</th><th>操作</th></tr></thead><tbody>{artworks.map((item) => <tr key={item.id}><td><div className="table-art"><img src={item.image_url} alt="" /><span>{item.title}</span></div></td><td>{item.category?.name || '未分類'}</td><td><span className={item.published ? 'status-pill live' : 'status-pill'}>{item.published ? '已發布' : '草稿'}</span></td><td>{item.featured ? '首頁精選' : '—'}</td><td className="row-actions"><button onClick={() => { setEditing(item); setCreating(false); }}>編輯</button><button className="delete-action" onClick={() => remove('artworks', item.id)} aria-label={`刪除${item.title}`}><Trash2 size={16} /></button></td></tr>)}</tbody></table></div> : <AdminEmpty text="尚無作品，新增第一件作品吧。" />}</>}
    {section === 'categories' && <>{role === 'admin' && <div className="table-actions"><p>共 {categories.length} 個分類</p><button className="button button-dark button-small" onClick={() => { setEditing(null); setCreating(true); }}><Plus size={16} />新增分類</button></div>}{creating || editing && 'description' in editing && !('image_url' in editing) && !('body' in editing) ? <RecordForm section="categories" value={editing as Category | null} categories={categories} busy={busy} onCancel={() => { setCreating(false); setEditing(null); }} onSubmit={saveRecord} /> : categories.length ? <div className="table-wrap"><table><thead><tr><th>名稱</th><th>網址代稱</th><th>描述</th>{role === 'admin' && <th>操作</th>}</tr></thead><tbody>{categories.map((item) => <tr key={item.id}><td>{item.name}</td><td>{item.slug}</td><td>{item.description || '—'}</td>{role === 'admin' && <td className="row-actions"><button onClick={() => { setEditing(item); setCreating(false); }}>編輯</button><button className="delete-action" onClick={() => remove('categories', item.id)} aria-label={`刪除分類${item.name}`}><Trash2 size={16} /></button></td>}</tr>)}</tbody></table></div> : <AdminEmpty text="目前還沒有分類。" />}</>}
    {section === 'news' && <><div className="table-actions"><p>共 {news.length} 則消息</p><button className="button button-dark button-small" onClick={() => { setEditing(null); setCreating(true); }}><Plus size={16} />新增消息</button></div>{creating || editing && 'body' in editing ? <RecordForm section="news" value={editing as News | null} categories={categories} busy={busy} onCancel={() => { setCreating(false); setEditing(null); }} onSubmit={saveRecord} /> : news.length ? <div className="table-wrap"><table><thead><tr><th>標題</th><th>建立日期</th><th>狀態</th><th>操作</th></tr></thead><tbody>{news.map((item) => <tr key={item.id}><td>{item.title}</td><td>{formatDate(item.created_at)}</td><td><span className={item.published ? 'status-pill live' : 'status-pill'}>{item.published ? '已發布' : '草稿'}</span></td><td className="row-actions"><button onClick={() => { setEditing(item); setCreating(false); }}>編輯</button><button className="delete-action" onClick={() => remove('news', item.id)} aria-label={`刪除${item.title}`}><Trash2 size={16} /></button></td></tr>)}</tbody></table></div> : <AdminEmpty text="目前沒有最新消息。" />}</>}
    {section === 'messages' && messages.length ? <div className="message-list">{messages.map((item) => <article className={item.read ? 'message-card read' : 'message-card'} key={item.id}><div className="message-head"><div><span className="eyebrow">{formatDate(item.created_at)} / {item.read ? '已讀' : '未讀'}</span><h3>{item.subject}</h3></div><div className="row-actions"><button onClick={() => toggleMessage(item)}>{item.read ? '標為未讀' : '標為已讀'}</button>{role === 'admin' && <button className="delete-action" onClick={() => remove('contact_messages', item.id)} aria-label="刪除訊息"><Trash2 size={16} /></button>}</div></div><a href={`mailto:${item.email}`}>{item.name} · {item.email}</a><p>{item.message}</p></article>)}</div> : section === 'messages' ? <AdminEmpty text="目前沒有聯絡訊息。" /> : null}
    {section === 'settings' && <SettingsForm settings={settings} busy={busy} onSubmit={saveSettings} />}
  </div>;
}

function RecordForm({ section, value, categories, busy, onCancel, onSubmit }: { section: 'artworks' | 'categories' | 'news'; value: Artwork | News | Category | null; categories: Category[]; busy: boolean; onCancel: () => void; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  const art = value && 'image_url' in value ? value : null;
  const category = value && 'slug' in value && 'name' in value && !('description' in value && 'image_url' in value) && !('body' in value) ? value as Category : null;
  const update = value && 'body' in value ? value as News : null;
  return <form className="record-form" onSubmit={onSubmit}><div className="form-row"><label>標題／名稱<input name={section === 'categories' ? 'name' : 'title'} required maxLength={200} defaultValue={section === 'categories' ? category?.name : art?.title || update?.title} /></label>{section !== 'categories' && <label>網址代稱（Slug）<input name="slug" defaultValue={art?.slug || ''} placeholder="可留空以自動建立" /></label>}</div>
    {section === 'artworks' && <><label>作品描述<textarea name="description" rows={4} required maxLength={5000} defaultValue={art?.description} /></label><div className="form-row"><label>作品分類<select name="category_id" defaultValue={art?.category_id || ''}><option value="">未分類</option>{categories.map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}</select></label><label>作品圖片<input type="file" name="image" accept=".jpg,.jpeg,.png,.webp,.gif" required={!art} />{art && <span className="field-hint">未選擇新檔案時保留現有圖片。</span>}</label></div>{art && <img className="edit-preview" src={art.image_url} alt="目前作品圖片" />}</>}
    {section === 'categories' && <label>分類說明<textarea name="description" rows={3} defaultValue={category?.description || ''} /></label>}
    {section === 'news' && <label>消息內容<textarea name="body" rows={6} required defaultValue={update?.body} /></label>}
    {section !== 'categories' && <label className="check-label"><input type="checkbox" name="published" defaultChecked={art?.published ?? update?.published ?? false} />發布到網站</label>}
    {section === 'artworks' && <label className="check-label"><input type="checkbox" name="featured" defaultChecked={art?.featured ?? false} />設為首頁精選</label>}
    <div className="form-actions"><button type="button" className="button button-outline button-small" onClick={onCancel}>取消</button><button disabled={busy} className="button button-dark button-small">{busy ? <Loader2 className="spin" size={15} /> : <Check size={15} />}儲存</button></div></form>;
}

function SettingsForm({ settings, busy, onSubmit }: { settings: SiteSetting[]; busy: boolean; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  const values = Object.fromEntries(settings.map((item) => [item.key, item.value]));
  return <form className="record-form settings-form" onSubmit={onSubmit}><p>設定會即時用於網站首頁、聯絡頁與頁尾。首頁主視覺圖片請填公開可讀的圖片網址。</p><div className="form-row"><label>網站名稱<input name="site_name" defaultValue={values.site_name || '一株浮世'} required /></label><label>聯絡 Email<input type="email" name="contact_email" defaultValue={values.contact_email || 'yichustudio@gmail.com'} /></label></div><label>首頁主標題<input name="hero_title" defaultValue={values.hero_title || ''} placeholder="留空使用預設標題" /></label><label>首頁副標題<textarea name="hero_subtitle" rows={3} defaultValue={values.hero_subtitle || ''} /></label><label>首頁主視覺圖片 URL<input type="url" name="hero_image" defaultValue={values.hero_image || ''} placeholder="https://…" /></label><label>品牌介紹<textarea name="story" rows={5} defaultValue={values.story || ''} /></label><label>Instagram 連結<input type="url" name="instagram" defaultValue={values.instagram || ''} placeholder="https://instagram.com/…" /></label><button className="button button-dark" disabled={busy}>{busy ? <Loader2 className="spin" size={16} /> : <Settings size={16} />}儲存網站設定</button></form>;
}

function AdminEmpty({ text }: { text: string }) { return <div className="admin-empty large"><Feather size={24} /><p>{text}</p></div>; }

function PublicApp() {
  const content = usePublicContent();
  const path = window.location.pathname;
  if (path === '/artworks') return <ArtworksPage content={content} />;
  if (path.startsWith('/artworks/')) return <ArtworkPage content={content} id={decodeURIComponent(path.split('/')[2] || '')} />;
  if (path.startsWith('/news/')) return <NewsPage content={content} id={decodeURIComponent(path.split('/')[2] || '')} />;
  if (path === '/about') return <AboutPage settings={content.settings} />;
  if (path === '/contact') return <ContactPage settings={content.settings} />;
  return <HomePage content={content} />;
}

export default function App() {
  const path = window.location.pathname;
  if (path === '/' || path === '/resume') return <ResumePage />;
  if (path === '/portfolio') return <PortfolioPage />;
  if (!isSupabaseConfigured) return <DatabaseMessage />;
  if (isAdminRoute) return <AdminApp />;
  return <PublicApp />;
}
