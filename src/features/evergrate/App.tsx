import { useState, type FormEvent } from 'react';
import { Check, ChefHat, Clipboard, Info, MapPin, Sparkles } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import { Card } from '../../components/ui/card';
import { coupons, ingredientGroups, preparationSteps, recipes } from './domain/content';
import { illustrationDataUri, type IllustrationScene } from './domain/illustrations';
import './styles.css';

function Illustration({ scene, alt, size = 'tile', className = '' }: { scene: IllustrationScene; alt: string; size?: 'hero' | 'tile' | 'side'; className?: string }) {
  return <img className={`evergrate-illustration ${className}`} src={illustrationDataUri(scene, size)} alt={alt} loading="lazy" />;
}

export default function Evergrate() {
  const [email, setEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState('');
  const [copyStatus, setCopyStatus] = useState('');

  function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const address = email.trim();
    if (!address) return;
    setNewsletterStatus(`收到！(${address}) 目前係示範 UI，未接後端。`);
    setEmail('');
  }

  async function copyCoupon(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopyStatus(`已複製優惠碼 ${code}`);
    } catch {
      setCopyStatus(`剪貼簿未能使用；請手動複製優惠碼 ${code}。`);
    }
  }

  return <article className="content-layout evergrate-app" lang="zh-Hant">
    <nav className="evergrate-section-nav" aria-label="頁面內容">
      <a href="#how">點用</a><a href="#recipes">食譜</a><a href="#dip-oven">Dip &amp; 焗盤</a><a href="#coupon">優惠券</a>
    </nav>

    <section className="evergrate-hero" aria-labelledby="evergrate-intro">
      <div className="evergrate-hero-copy">
        <p className="evergrate-eyebrow">Rezepte für die Tellerreibe</p>
        <h2 id="evergrate-intro">轉個手就整到新鮮餸。</h2>
        <p className="evergrate-lead">evergrate 磨蓉碟：磨蒜、磨薑、磨芝士、磨香料……由準備到上碟，一條龍搞掂。</p>
        <div className="evergrate-actions"><Button href="#recipes">即刻睇食譜</Button><Button href="#what-can-grate" variant="outline">可以磨咩？</Button></div>
        <ol className="evergrate-tags" aria-label="使用流程"><li><Badge variant="secondary">放上磨蓉板</Badge></li><li><Badge variant="secondary">預備</Badge></li><li><Badge variant="secondary">開始！</Badge></li></ol>
      </div>
      <div className="evergrate-hero-media"><div className="evergrate-image-frame"><Illustration scene="hero" size="hero" alt="evergrate 磨蓉碟與新鮮食材插畫" /></div><p className="evergrate-fineprint">插畫以內置 SVG 生成，毋須外部圖片服務。</p></div>
    </section>

    <section className="evergrate-section" id="what-can-grate" aria-labelledby="grate-title">
      <header className="evergrate-section-head"><div><p className="evergrate-kicker">材料指南</p><h2 id="grate-title">可以磨咩？（我哋試過 OK）</h2></div><p>以下係常見材料分類，方便你即刻上手。</p></header>
      <div className="evergrate-ingredient-grid">{ingredientGroups.map(group => <Card className="evergrate-info-card" key={group.title}>
        <h3>{group.title}</h3><Illustration scene={group.scene} alt={group.alt} />
        <ul className="evergrate-pill-list">{group.items.map(item => <li key={item}>{item}</li>)}</ul>
      </Card>)}</div>
    </section>

    <section className="evergrate-section evergrate-alt-section" id="how" aria-labelledby="how-title">
      <header className="evergrate-section-head"><div><p className="evergrate-kicker">三個步驟</p><h2 id="how-title">點用？</h2></div><p>濕料／乾料處理唔同：濕料先弄濕表面，乾料就直接磨。</p></header>
      <div className="evergrate-how-grid"><ol className="evergrate-steps">{preparationSteps.map((step, index) => <li key={step.title}><span className="evergrate-step-number">{index + 1}</span><div><h3>{step.title}</h3><p>{step.text}</p></div></li>)}</ol><div className="evergrate-image-frame"><Illustration scene="how" size="side" alt="磨蓉碟三步使用流程插畫" /></div></div>
    </section>

    <section className="evergrate-section" id="recipes" aria-labelledby="recipes-title">
      <header className="evergrate-section-head"><div><p className="evergrate-kicker">由準備到上碟</p><h2 id="recipes-title">食譜</h2></div><p>五款家常做法，將即磨蒜、薑、芝士同香料用喺唔同菜式。</p></header>
      <div className="evergrate-recipe-grid">{recipes.map(recipe => <Card className="evergrate-recipe" id={`r-${recipe.id}`} key={recipe.id}>
        <header className="evergrate-recipe-head"><h3>{recipe.name}</h3><Badge variant="outline">{recipe.grated}</Badge></header>
        <div className="evergrate-image-frame"><Illustration scene={recipe.scene} alt={`${recipe.name}插畫`} /></div>
        {recipe.note && <p className="evergrate-recipe-note"><Info aria-hidden="true" />{recipe.note}</p>}
        <div className="evergrate-recipe-body"><div><h4>材料</h4><ul>{recipe.ingredients.map(item => <li key={item}>{item}</li>)}</ul></div><div><h4>做法</h4><ol>{recipe.method.map(step => <li key={step}>{step}</li>)}</ol></div></div>
      </Card>)}</div>
    </section>

    <section className="evergrate-section evergrate-alt-section" id="dip-oven" aria-labelledby="dip-title">
      <div className="evergrate-split"><div><p className="evergrate-kicker">磨・拌・焗・上枱</p><h2 id="dip-title">Dip &amp; 焗盤</h2><p className="evergrate-lead">XL 加大磨蓉面，適合做醬、醃料、焗菜：Tzatziki、Bruschetta、Guacamole，或者焗 feta、蝦、魚、肉、蔬菜都得。</p>
        <ul className="evergrate-checklist"><li><Check aria-hidden="true" />磨蓉＋即拌：少洗幾隻碗</li><li><Check aria-hidden="true" />一盤到底：入焗爐／直接上枱</li><li><Check aria-hidden="true" />大件食材／大份量都 handle 到</li></ul>
        <div className="evergrate-actions"><Button href="#coupon">睇優惠券</Button><Button href="#newsletter" variant="outline">訂閱食譜</Button></div>
      </div><div className="evergrate-image-frame"><Illustration scene="dip" size="side" alt="Dip 及焗盤用法插畫" /></div></div>
    </section>

    <section className="evergrate-section" id="newsletter" aria-labelledby="newsletter-title">
      <div className="evergrate-newsletter-grid">
        <Card className="evergrate-info-card evergrate-newsletter-card"><p className="evergrate-kicker">食譜更新</p><h2 id="newsletter-title">將磨蓉碟嘅實力榨到盡</h2><p className="evergrate-lead">訂閱 Newsletter，食譜直接送上門（即：送入你 inbox）。</p>
          <form onSubmit={subscribe} className="evergrate-form"><label htmlFor="evergrate-email">電郵地址</label><div><Input id="evergrate-email" name="email" type="email" placeholder="name@example.com" autoComplete="email" required value={email} onChange={event => setEmail(event.currentTarget.value)} /><Button type="submit">訂閱</Button></div><p className="evergrate-fineprint">呢個示範表單只做 UI；要真係收集電郵，需要後端／第三方服務（例如 Mailchimp）。</p><p className="evergrate-status" role="status" aria-live="polite">{newsletterStatus}</p></form>
        </Card>
        <Card className="evergrate-info-card evergrate-social-card"><p className="evergrate-kicker">社群</p><h2>Instagram 社群</h2><p className="evergrate-lead">食譜・貼士・抽獎同更多。分享你嘅「好味瞬間」。</p><div className="evergrate-social-content"><Illustration scene="qr-ig" alt="Instagram QR 示意圖，並非可掃描的真實 QR code" /><p>呢度係純示意 QR 插畫，唔可以掃描。你日後提供真 QR 圖片就可以換上。</p></div><Button href="#recipes" variant="outline">返回食譜</Button></Card>
      </div>
    </section>

    <section className="evergrate-section evergrate-alt-section" id="coupon" aria-labelledby="coupon-title">
      <header className="evergrate-section-head"><div><p className="evergrate-kicker">優惠資料</p><h2 id="coupon-title">優惠券</h2></div><p>來源頁提供的優惠資料；有效期至 2026 年 4 月 6 日，現已過期。</p></header>
      <div className="evergrate-expiry-note"><Info aria-hidden="true" /><span>以下價格和優惠碼保留作參考，並非目前有效的優惠。</span></div>
      <div className="evergrate-coupon-grid">{coupons.map(coupon => <Card className="evergrate-coupon" key={coupon.id}>
        <Illustration scene={coupon.scene} alt={`${coupon.title}優惠券插畫`} /><h3>{coupon.title}</h3><p className="evergrate-price"><strong>{coupon.price}</strong><del>{coupon.was}</del></p><div className="evergrate-code-row"><code>{coupon.id}</code><Button variant="outline" onClick={() => copyCoupon(coupon.id)}><Clipboard aria-hidden="true" />複製 code</Button></div><p className="evergrate-fineprint">適用於 evergrate.de · 已於 2026 年 4 月 6 日到期</p>
      </Card>)}</div>
      <p className="evergrate-status" role="status" aria-live="polite">{copyStatus}</p>
    </section>

    <footer className="evergrate-footer"><div><ChefHat aria-hidden="true" /><strong>evergrate</strong><span>磨蓉碟食譜（廣東話網站版本）</span></div><a href="#how"><MapPin aria-hidden="true" />回到使用指南</a><p><Sparkles aria-hidden="true" />食譜內容和價格資訊保留自原始指南；圖片由瀏覽器本地生成。</p></footer>
  </article>;
}
