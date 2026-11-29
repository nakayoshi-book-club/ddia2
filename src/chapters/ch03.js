const box = (title, sub, cls = "") => `<div class="box ${cls}"><b>${title}</b>${sub ? `<span>${sub}</span>` : ""}</div>`;
const arrow = (label = "") => `<span class="arrow">${label} →</span>`;
const chips = words => `<div class="row">${words.map(w => `<span class="chip pages">${w}</span>`).join("")}</div>`;

// 図：本の図をSVGで描き起こしたもの。色はテーマの変数を使うので、ダークモードでも読める
const svg = (w, h, label, max, body) =>
  `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}" style="width:100%;max-width:${max}px;font-family:var(--f-body);display:block">${body}</svg>`;
const defs = id => `<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--muted)"/></marker></defs>`;
const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size || 11}" fill="${o.fill || "var(--ink)"}" text-anchor="${o.anchor || "start"}"${o.bold ? ' font-weight="700"' : ""}>${s}</text>`;
const R = (x, y, w, h, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 4}" fill="${o.fill || "var(--bg)"}" stroke="${o.stroke || "var(--line)"}" stroke-width="${o.sw || 1}"${o.dash ? ' stroke-dasharray="4 3"' : ""}/>`;
const L = (x1, y1, x2, y2, o = {}) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${o.stroke || "var(--muted)"}" stroke-width="${o.sw || 1.2}"${o.m ? ` marker-end="url(#${o.m})"` : ""}${o.dash ? ' stroke-dasharray="4 3"' : ""}/>`;
const ACC = { fill: "var(--accent-soft)", stroke: "var(--accent)" };
const OK = { fill: "var(--ok-soft)", stroke: "var(--ok)" };

// 箱（中心 cx, cy）と、箱から箱へ引く矢印。矢印の端は箱の縁で止める
const HW = 46, HH = 13;
const node = (n, o = {}) => R(n.x - HW, n.y - HH, HW * 2, HH * 2, o) + T(n.x, n.y + 4, n.t, { anchor: "middle", size: 10.5, bold: o.bold });
const edge = (a, b, m, o = {}) => {
  const dx = b.x - a.x, dy = b.y - a.y;
  const t = Math.min(dx ? HW / Math.abs(dx) : 9, dy ? HH / Math.abs(dy) : 9);
  const g = 2 / Math.hypot(dx, dy);
  let s = L(a.x + dx * t, a.y + dy * t, b.x - dx * (t + g), b.y - dy * (t + g), { m, ...o });
  if (o.label) s += T((a.x + b.x) / 2 + (o.lx || 0), (a.y + b.y) / 2 + (o.ly || 0), o.label, { anchor: "middle", size: 9.5, fill: o.lfill || "var(--muted)" });
  return s;
};

const FIG = {
  // 履歴書：1人のユーザーにぶら下がる一対多のツリー
  tree: () => {
    const root = { x: 230, y: 20, t: "ユーザー 251" };
    const kids = [{ x: 80, y: 80, t: "positions" }, { x: 230, y: 80, t: "education" }, { x: 380, y: 80, t: "contact_info" }];
    const leaves = [
      [{ x: 50, y: 140, t: "職歴1" }, { x: 150, y: 140, t: "職歴2" }],
      [{ x: 250, y: 140, t: "学歴1" }, { x: 350, y: 140, t: "学歴2" }],
      [{ x: 450, y: 140, t: "Webサイト" }],
    ];
    let s = defs("ah-tree") + node(root, { ...ACC, bold: 1 });
    kids.forEach((k, i) => {
      s += edge(root, k, "ah-tree") + node(k);
      leaves[i].forEach(l => { s += edge(k, l, "ah-tree") + node(l, { dash: 1 }); });
    });
    s += T(250, 176, "職歴も学歴も、ほかのユーザーとは共有しない。だから1つのドキュメントに収まる", { anchor: "middle", size: 10, fill: "var(--muted)" });
    return svg(500, 182, "履歴書のデータは、1人のユーザーを根として職歴・学歴・連絡先がぶら下がるツリーになる", 500, s);
  },
  // 多対多：ユーザーと組織を関連テーブルでつなぐ
  m2m: () => {
    const col = (x, title, rows, o = {}) => {
      let s = R(x, 10, 130, 22 + rows.length * 18, o) + T(x + 65, 25, title, { anchor: "middle", bold: 1 });
      rows.forEach((r, i) => { s += T(x + 10, 46 + i * 18, r, { size: 10 }); });
      return s;
    };
    let s = defs("ah-m2m");
    s += col(0, "users", ["user_id", "first_name", "last_name"]);
    s += col(180, "positions", ["user_id", "org_id", "job_title", "start / end"], ACC);
    s += col(360, "organizations", ["org_id", "name", "logo_url"]);
    s += L(180, 42, 134, 42, { m: "ah-m2m" }) + L(310, 60, 356, 42, { m: "ah-m2m" });
    s += T(245, 122, "関連テーブル：1行が「誰が・どこで・何をしていたか」", { anchor: "middle", size: 10, fill: "var(--accent)" });
    s += T(245, 138, "user_id と org_id の両方にインデックスを張ると、ユーザーからも組織からも引ける", { anchor: "middle", size: 10, fill: "var(--muted)" });
    return svg(490, 144, "多対多の関係：usersとorganizationsを、両方のIDを持つpositionsテーブルでつなぐ", 500, s);
  },
  // タイムラインのハイドレーション
  hydrate: () => {
    let s = defs("ah-hyd");
    s += T(0, 12, "あらかじめ作っておいたタイムライン", { size: 10, fill: "var(--muted)" });
    ["post 8 / user 3", "post 7 / user 9", "post 5 / user 3"].forEach((t, i) => { s += R(0, 20 + i * 30, 124, 24, ACC) + T(62, 36 + i * 30, t, { anchor: "middle", size: 10 }); });
    s += T(62, 124, "IDだけを持つ", { anchor: "middle", size: 10, fill: "var(--accent)", bold: 1 });
    const src = [["投稿の本文", "post_id で引く"], ["投稿者のプロフィール", "user_id で引く"], ["いいね・返信の数", "1秒に何度も変わる"]];
    src.forEach(([a, b], i) => {
      const y = 14 + i * 38;
      s += L(124, 56, 196, y + 15, { m: "ah-hyd" });
      s += R(200, y, 140, 30) + T(270, y + 13, a, { anchor: "middle", size: 10.5, bold: 1 }) + T(270, y + 25, b, { anchor: "middle", size: 9, fill: "var(--muted)" });
      s += L(340, y + 15, 384, 56, { m: "ah-hyd" });
    });
    s += R(388, 30, 100, 52, OK) + T(438, 52, "画面に出す", { anchor: "middle", bold: 1 }) + T(438, 68, "最新の値で表示", { anchor: "middle", size: 9.5, fill: "var(--ok)" });
    s += T(270, 138, "読むときに引いて埋める（ハイドレーション）", { anchor: "middle", size: 10, fill: "var(--muted)" });
    return svg(490, 144, "ハイドレーション：タイムラインには投稿と投稿者のIDだけを持ち、本文、プロフィール、いいねの数は読むときに引く", 500, s);
  },
  // スタースキーマ
  star: () => {
    const c = { x: 245, y: 96 };
    const dims = [
      { x: 70, y: 28, t: "dim_date", d: "いつ（祝日かどうかも）" }, { x: 420, y: 28, t: "dim_product", d: "何を（ブランド、カテゴリ）" },
      { x: 70, y: 164, t: "dim_store", d: "どこで" }, { x: 420, y: 164, t: "dim_customer", d: "誰が" },
      { x: 245, y: 196, t: "dim_promotion", d: "どの販促で" },
    ];
    let s = "";
    dims.forEach(d => { s += L(c.x, c.y, d.x, d.y); });
    dims.forEach(d => { s += R(d.x - 68, d.y - 18, 136, 36) + T(d.x, d.y - 3, d.t, { anchor: "middle", bold: 1, size: 10.5 }) + T(d.x, d.y + 11, d.d, { anchor: "middle", size: 9, fill: "var(--muted)" }); });
    s += R(c.x - 82, c.y - 40, 164, 80, ACC) + T(c.x, c.y - 22, "fact_sales（ファクト）", { anchor: "middle", bold: 1 });
    ["1行 ＝ 1回の購入（イベント）", "日付・商品・店舗などのID", "quantity, net_price"].forEach((t, i) => { s += T(c.x, c.y - 4 + i * 15, t, { anchor: "middle", size: 9.5, fill: i ? "var(--muted)" : "var(--accent)" }); });
    return svg(490, 218, "スタースキーマ：中央のファクトテーブルが、周りのディメンションテーブルを外部キーで参照する", 500, s);
  },
  // グラフ：ルーシーとアランの例
  graph: () => {
    const N = {
      na: { x: 56, y: 18, t: "North America" }, us: { x: 56, y: 62, t: "United States" }, idaho: { x: 56, y: 106, t: "Idaho（州）" },
      eu: { x: 304, y: 18, t: "Europe" }, uk: { x: 220, y: 62, t: "United Kingdom" }, eng: { x: 220, y: 106, t: "England" }, lon: { x: 220, y: 150, t: "London（市）" },
      fr: { x: 400, y: 62, t: "France" }, nor: { x: 400, y: 106, t: "Normandie" }, man: { x: 400, y: 150, t: "Manche（県）" }, lo: { x: 400, y: 194, t: "Saint-Lô（市）" },
      lucy: { x: 96, y: 246, t: "Lucy" }, alain: { x: 300, y: 246, t: "Alain" },
    };
    const within = [["idaho", "us"], ["us", "na"], ["lon", "eng"], ["eng", "uk"], ["uk", "eu"], ["lo", "man"], ["man", "nor"], ["nor", "fr"], ["fr", "eu"]];
    let s = defs("ah-gr");
    within.forEach(([a, b]) => { s += edge(N[a], N[b], "ah-gr"); });
    s += T(14, 43, "within", { size: 9, fill: "var(--muted)" }) + T(170, 87, "within", { size: 9, fill: "var(--muted)" }) + T(446, 87, "within", { size: 9, fill: "var(--muted)", anchor: "end" });
    const a = { stroke: "var(--accent)", sw: 1.8, lfill: "var(--accent)" };
    s += edge(N.lucy, N.idaho, "ah-gr", { ...a, label: "born_in", lx: -30, ly: 2 });
    s += edge(N.lucy, N.lon, "ah-gr", { ...a, label: "lives_in", lx: -24, ly: -4 });
    s += edge(N.alain, N.lon, "ah-gr", { ...a, label: "lives_in", lx: 26, ly: 2 });
    s += edge(N.alain, N.lo, "ah-gr", { ...a, label: "born_in", lx: 44, ly: 6 });
    s += L(N.lucy.x + HW, N.lucy.y, N.alain.x - HW, N.alain.y, { stroke: "var(--ok)", sw: 1.8 }) + T(198, 262, "married", { anchor: "middle", size: 9.5, fill: "var(--ok)" });
    Object.entries(N).forEach(([k, n]) => { s += node(n, k === "lucy" || k === "alain" ? { ...ACC, bold: 1 } : {}); });
    return svg(456, 268, "図3-6 グラフの例：アイダホ生まれのLucyと、サン＝ロー生まれのAlainが、結婚してロンドンに住んでいる。場所はwithinの辺で、国や大陸に含まれる", 480, s);
  },
  // イベントソーシング
  events: () => {
    let s = defs("ah-ev");
    s += R(0, 46, 84, 44) + T(42, 64, "コマンド", { anchor: "middle", bold: 1 }) + T(42, 80, "「予約したい」という依頼", { anchor: "middle", size: 9.5, fill: "var(--muted)" });
    s += L(84, 68, 108, 68, { m: "ah-ev" }) + T(96, 60, "検証", { anchor: "middle", size: 9, fill: "var(--muted)" });
    s += T(112, 12, "イベントログ（追記だけ。書き換えない）", { size: 10, fill: "var(--muted)" });
    ["registrations_opened", "seats_reserved", "booking_payment_confirmed", "booking_canceled"].forEach((t, i) => { s += R(112, 20 + i * 26, 150, 22, ACC) + T(187, 35 + i * 26, t, { anchor: "middle", size: 9 }); });
    s += T(187, 136, "信頼できる唯一の情報源", { anchor: "middle", size: 10, bold: 1, fill: "var(--accent)" });
    [["予約のステータス", "顧客の予約確認"], ["主催者のダッシュボード", "予約済みの席数のチャート"], ["バッジの印刷用ファイル", "参加者の名前"]].forEach(([a, b], i) => {
      const y = 14 + i * 40;
      s += L(262, 68, 318, y + 16, { m: "ah-ev" });
      s += R(322, y, 150, 32, OK) + T(397, y + 14, a, { anchor: "middle", size: 10.5, bold: 1 }) + T(397, y + 26, b, { anchor: "middle", size: 9, fill: "var(--muted)" });
    });
    s += T(397, 142, "マテリアライズドビュー（読み取り用）", { anchor: "middle", size: 10, fill: "var(--ok)" });
    return svg(474, 148, "イベントソーシング：コマンドを検証してイベントとしてログに追記し、ログから読み取り用のマテリアライズドビューを複数作る", 500, s);
  },
};

const CODE = {
  json: `<pre>{
  "user_id":    251,
  "first_name": "Barack",
  "last_name":  "Obama",
  "region_id":  "us:91",
  "positions": [
    {"job_title": "President",
     "organization": "United States of America"},
    {"job_title": "US Senator (D-IL)",
     "organization": "United States Senate"}
  ],
  "education": [
    {"school_name": "Harvard University",
     "start": 1988, "end": 1991}, …
  ],
  "contact_info": {"website": "https://barackobama.com", …}
}</pre>`,
  schema: `<pre>if (user &amp;&amp; user.name &amp;&amp; !user.first_name) {
  // 2023年12月8日より前に書かれたドキュメントには
  // first_name がない
  user.first_name = user.name.split(" ")[0];
}</pre>`,
  alter: `<pre>ALTER TABLE users ADD COLUMN first_name text DEFAULT NULL;
UPDATE users SET first_name = split_part(name, ' ', 1);</pre>`,
  cypher: `<pre>MATCH
  (person) -[:BORN_IN]-&gt;  () -[:WITHIN*0..]-&gt; (:Location {name:'United States'}),
  (person) -[:LIVES_IN]-&gt; () -[:WITHIN*0..]-&gt; (:Location {name:'Europe'})
RETURN person.name</pre>`,
  graphql: `<pre>query ChatApp {
  channels {
    name
    recentMessages(latest: 50) {
      timestamp
      content
      sender  { fullName imageUrl }
      replyTo { content sender { fullName } }
    }
  }
}</pre>`,
};

const SLIDES = [
  { type: "cover" },
  { type: "intro", id: "models", sec: "3章 はじめに", title: "どのデータモデルをいつ使うか" },
  { type: "intro", id: "rel", sec: "3.1 リレーショナルモデル", title: "リレーショナル：データを表に分け、IDでつなぐ", badge: "データモデル 1 / 5" },
  { type: "intro", id: "doc", sec: "3.1 ドキュメントモデル", title: "ドキュメント：ひとまとまりのデータを、JSONでまるごと持つ", badge: "データモデル 2 / 5" },
  { type: "intro", id: "norm", sec: "3.1.2 正規化、非正規化、結合", title: "同じ情報を1か所に置くか、使う場所ごとにコピーするか", badge: "補足 1 / 2：リレーショナルとドキュメントの比較", variant: "supplement" },
  { type: "intro", id: "schema", sec: "3.1.3〜3.1.5 多対多、スキーマ", title: "多対多の関係と、データの形（スキーマ）", badge: "補足 2 / 2：リレーショナルとドキュメントの比較", variant: "supplement" },
  { type: "intro", id: "graph", sec: "3.2 グラフ型データモデル", title: "グラフ：ものを点、つながりを線で表す", badge: "データモデル 3 / 5" },
  { type: "intro", id: "es", sec: "3.3 イベントソーシングとCQRS", title: "イベントソーシング：起きたことを記録していく", badge: "データモデル 4 / 5" },
  { type: "intro", id: "df", sec: "3.4 データフレーム、行列、配列", title: "データフレーム：表を行列に変える", badge: "データモデル 5 / 5" },
  {
    type: "q", sec: "3章 はじめに", title: "クエリを変えずに速くなった",
    aside: () => `<div class="label">用語：宣言型クエリ言語</div>
      <div class="tbl-wrap wrap" style="max-height:none"><table>
        <thead><tr><th></th><th>宣言型（SQLなど）</th><th>命令型（ふつうのプログラム）</th></tr></thead>
        <tbody>
          <tr><td style="white-space:nowrap">書くもの</td><td>欲しいデータの<b>条件や形</b></td><td>データを取り出す<b>手順</b></td></tr>
          <tr><td style="white-space:nowrap">実行の方法</td><td>クエリオプティマイザが決める</td><td>書いた人が決める</td></tr>
        </tbody></table></div>
      <p class="hint">この章で出てくるSQLやCypherは宣言型。手順を書かず、欲しい結果の条件だけを書くので、DBが複数のCPUコアやマシンで並列に実行しやすい。</p>`,
    prompt: "DB（データベース）のバージョンを上げたら、アプリのSQL（Structured Query Language）は1行も変えていないのに、いくつかのクエリが速くなった。こうなった理由として最も適切なのは？",
    choices: [
      { text: "SQLは書いた手順どおりに動く命令型の言語で、新しいバージョンでは、その手順の1つ1つが速くなったから", ok: false, note: "SQLは手順を書く言語ではありません。同じSQLでも、どの順番で何を読むかはDBが決めています。" },
      { text: "宣言型の言語は命令型よりハードウェアに近く、CPU（中央処理装置）の命令にそのまま対応しているから", ok: false, note: "逆です。宣言型は、実行の方法を隠した、より抽象度の高い書き方です。" },
      { text: "SQLは欲しい結果の条件だけを書く言語で、どう取り出すかはDBのクエリオプティマイザが決めているから", ok: true, note: "宣言型のクエリは、エンジンの実装の詳細を隠します。そのため、クエリを書き換えなくても、DBの側で実行の方法を改善できます。" },
      { text: "宣言型のクエリは並列に実行できないので、1つのCPUコアが速くなった分が、そのまま効いてくるから", ok: false, note: "宣言型のクエリは結果の条件しか決めていないので、むしろ並列に実行しやすい、と本は述べています。" },
    ],
    takeaway: "宣言型のクエリは<b>「何が欲しいか」だけを書き、「どう取るか」はDBに任せる</b>。短く書けて、実装が隠れ、並列化もしやすい。",
  },
  {
    type: "q", sec: "3.1.1 オブジェクトリレーショナルミスマッチ", title: "コメント100件で101回のクエリ", ref: "rel",
    prompt: "ORM（オブジェクトリレーショナルマッピング）を使った記事ページで、コメントを100件表示する。コメントの一覧は1回のクエリで取れているが、各コメントの投稿者名を表示するたびにORMが投稿者を1件ずつ取りにいき、合計101回のクエリが走っていた。本の考え方に沿った説明はどれ？",
    choices: [
      { text: "ORMは常に最適なSQL（Structured Query Language）を出すので、原因はDB（データベース）の設定にある", ok: false, note: "ORMは、書き方によっては効率の悪いクエリを生成します。これはN+1クエリ問題と呼ばれる、ORMでよくある落とし穴です。" },
      { text: "ORMでもオブジェクトと表の違いは隠しきれない。発行されるSQLを意識し、結合でまとめて取るように書く", ok: true, note: "N+1クエリ問題です。ORMは2つのモデルの違いを完全には隠せないので、開発者は結局、両方の表現を考える必要があります。" },
      { text: "リレーショナルモデルそのものの限界なので、ORMをやめてSQLを手で書いても、同じ101回になる", ok: false, note: "SQLを手で書けば、コメントと投稿者を結合して1回のクエリで取れます。問題はモデルではなく、ORMが発行するクエリにあります。" },
      { text: "ORMには利点がほとんどないので、すべてのアクセスをSQLの手書きに置き換えるべきだ", ok: false, note: "ORMには、定型のコードを減らせる、結果をキャッシュできる、スキーマの移行を助けてくれる、といった利点もあります。" },
    ],
    takeaway: "ORMはミスマッチを<b>減らすが、なくしはしない</b>。便利さと引き換えに、発行されるSQLが見えにくくなる。",
  },
  {
    type: "q", sec: "3.1.4 スターとスノーフレーク：分析のためのスキーマ", title: "ディメンションを畳み込む", ref: "rel",
    aside: () => `<div class="label">図3-5 スタースキーマ</div>${FIG.star()}`,
    prompt: "データウェアハウスで、ディメンションテーブルをなくし、その内容をファクトテーブルの列として取り込む「One Big Table（OBT）」という設計に変えることにした。本の考え方に沿った説明はどれ？",
    choices: [
      { text: "正規化を崩すことになるので、OLTP（オンライントランザクション処理）でも分析でも避けるべき設計である", ok: false, note: "正規化はOLTPに、非正規化は分析に向くことが多い、と本は述べています。分析では、非正規化はよく使われる選択肢です。" },
      { text: "結合がなくなりクエリが速くなりうるうえ、同じ値を何度も持たずに済むので、ストレージも節約できる", ok: false, note: "前半は正しいですが、ディメンションの値をファクトテーブルの各行にコピーするので、ストレージは余計に使います。" },
      { text: "ファクトテーブルがディメンションを参照しなくなるので、「いつ・どこで・何を」で絞り込む分析ができなくなってしまう", ok: false, note: "ディメンションの列はファクトテーブルの中に入っているので、同じように絞り込めます。" },
      { text: "ストレージは増えるが、結合がなくなりクエリが速くなりうる。過去の記録は変わらないので、食い違いも起きにくい", ok: true, note: "非正規化の主な難点は、書き込みのコストと、コピーの食い違いです。変わらない過去の記録なら、その難点が小さくなります。" },
    ],
    takeaway: "ファクトは<b>起きた出来事</b>、ディメンションは<b>誰が・何を・いつ・どこで</b>。スノーフレークは正規化の方向、One Big Tableは非正規化の方向。",
  },
  {
    type: "q", sec: "3.1.1 オブジェクトリレーショナルミスマッチ", title: "プロフィールを1つのドキュメントで", ref: "doc",
    aside: () => `<div class="label">図3-2 ツリー構造を作る一対多の関係</div>${FIG.tree()}`,
    prompt: "職歴・学歴・連絡先を持つプロフィールを保存する。画面には、いつも1人分のプロフィールをまるごと表示する。1人分のプロフィールを、JSON（JavaScript Object Notation）ドキュメント1つにまとめて持つことの説明として正しいのは？",
    choices: [
      { text: "職歴や学歴は1人にぶら下がる一対多のツリーなので、1回の読み込みでプロフィール全体が取れる", ok: true, note: "ツリー全体を一度に読み込む使い方では、ドキュメントモデルが自然です。これを複数のテーブルに分解すると、スキーマもアプリのコードも面倒になります。" },
      { text: "1つにまとめるだけで、「ある会社で働いたことのある人を全員探す」クエリも、全ドキュメントを読まずに実行できる", ok: false, note: "これは多対多の関係を逆向きにたどるクエリです。ドキュメントの中の組織IDにインデックスを張らなければ、全ユーザーのドキュメントを読むことになります。" },
      { text: "ドキュメントの中にある「2番目の職歴」を、ほかのドキュメントから直接参照しやすくなる", ok: false, note: "ドキュメントモデルは、ドキュメントの中にネストした項目を直接参照するのが苦手です。「ユーザー251の職歴の2番目」のように、たどり方で指すことになります。" },
      { text: "JSONにはスキーマがないので、表に分けるよりも、ディスクの使用量が必ず少なくなる", ok: false, note: "本が挙げる利点は、ディスクの使用量ではありません。スキーマの柔軟性、局所性、アプリのオブジェクトとの近さです。" },
    ],
    takeaway: "<b>一対多のツリーを、まるごと読み書きする</b>なら、ドキュメントモデルが合う。関係がツリーに収まらなくなると、話が変わる。",
  },
  {
    type: "q", sec: "3.1.5 どのモデルをいつ使うか", title: "大きなドキュメントの中のカウンター", ref: "doc",
    prompt: "1件あたり数MBあるドキュメントの中に閲覧数のカウンターを置き、閲覧のたびに1ずつ増やしている。画面で使うのは、ドキュメントのごく一部だけ。本の指摘に沿うのはどれ？",
    choices: [
      { text: "ドキュメントは1か所にまとめて保存されるので、どんな大きさでも、どんな使い方でも局所性の利点がある", ok: false, note: "局所性の利点があるのは、ドキュメントの大部分を同時に使うときだけです。一部しか使わないなら、大きなドキュメントは無駄になります。" },
      { text: "関連するデータを近くにまとめて置く仕組みはドキュメントデータベースにしかなく、リレーショナルでは同じことができない", ok: false, note: "局所性はドキュメントモデルだけのものではありません。同じ仕組みは、親のテーブルの中に子の行を入れ子に置けるリレーショナルDBや、ワイドカラム型のDBのカラムファミリーにもあります。" },
      { text: "DBは一部だけ使うときも全体を読み、更新でも全体を書き直すことが多い。小さな更新の繰り返しは避ける", ok: true, note: "局所性は、ドキュメントの大部分をまとめて読むときには利点になりますが、大きなドキュメントの一部だけを読み書きするときには、かえって負担になります。" },
      { text: "ドキュメントデータベースは、変更されたフィールドだけをその場で書き換えるので、大きさは更新の速さに関係しない", ok: false, note: "更新のときは、ドキュメント全体を書き直すことが多い、と本は述べています。" },
    ],
    takeaway: "局所性が効くのは<b>ドキュメントの大部分を一度に使うとき</b>。ドキュメントは小さめに保ち、頻繁な小さな更新は避ける。",
  },
  {
    type: "q", sec: "3.1.2 正規化、非正規化、結合", title: "地域の名前が変わった", ref: "norm",
    prompt: "プロフィールの地域を、文字列（「Washington, DC, United States」）ではなくID（us:91）で持ち、地域の名前は、地域のテーブルに1か所だけ置いている（正規化）。名前の文字列を各プロフィールにコピーして持つ形（非正規化）と比べた説明として正しいのは？",
    choices: [
      { text: "正規化した形は、コピーがないぶん、読み取りも書き込みも非正規化した形より速い", ok: false, note: "正規化すると、読むときにIDから名前を引く結合が必要になります。読み取りは、コピーを持っている非正規化の方が速くなります。" },
      { text: "非正規化した形は、各プロフィールが名前を自分で持つので、地域の名前が変わったときの書き直しが少ない", ok: false, note: "コピーが多いほど、変更のときに書き直す場所が増えます。一部だけ更新されて食い違うリスクもあります。" },
      { text: "IDは人間にとって意味を持つので、地域の名前が変わったら、各プロフィールのIDも変える必要がある", ok: false, note: "IDは人間にとって意味を持たないので、名前が変わっても変える必要がありません。これがIDを使う利点です。" },
      { text: "正規化した形は、名前の変更が1か所で済み、食い違いも起きない。その代わり、読むときに結合が要る", ok: true, note: "人間にとって意味のある情報を1か所にだけ置くのが正規化です。書き込みは速く、整合性も保ちやすい一方で、読むときに結合が要ります。" },
    ],
    takeaway: "<b>正規化は書き込みが速く、読み取りが遅い。非正規化はその逆</b>。非正規化したデータは導出データの一種で、コピーを揃えておく仕組みが要る。",
  },
  {
    type: "q", sec: "3.1.2 正規化、非正規化、結合", title: "タイムラインに何を入れるか", ref: "norm",
    aside: () => `<div class="label">ハイドレーション</div>${FIG.hydrate()}`,
    prompt: "2章のSNS（ソーシャルネットワーキングサービス）では、各ユーザーのホームタイムラインをあらかじめ作っておく。このとき、タイムラインには投稿のIDと投稿者のIDだけを入れ、投稿の本文、投稿者のプロフィール、いいねの数は、読むときに取りにいく。こうする理由として最も適切なのは？",
    choices: [
      { text: "いいねの数やプロフィールの画像はよく変わるので、タイムラインにコピーしても、すぐに古くなるから", ok: true, note: "表示するのは最新の値であるべきなので、よく変わる値をタイムラインにコピーしても意味がありません。コピーすれば、ストレージのコストも大きく増えます。" },
      { text: "非正規化は常に避けるべきもので、本当はタイムラインそのものも、あらかじめ作らない方がよいから", ok: false, note: "タイムラインそのものが、読み取りを速くするための非正規化（導出データ）です。本は、非正規化を避けよとは述べていません。" },
      { text: "IDから引く処理はフォローしている人数に比例して重くなるが、それでも表示の正確さの方を優先したから", ok: false, note: "ハイドレーションは並列にしやすく、コストは、フォローしている人の数やフォロワーの数によりません。本は、むしろスケールさせやすい操作だと述べています。" },
      { text: "投稿の本文まで入れると1件が大きくなりすぎて、DB（データベース）に保存できなくなるから", ok: false, note: "保存できるかどうかの問題ではありません。変わる値のコピーを、どれだけ書き直すことになるかの問題です。" },
    ],
    takeaway: "非正規化は<b>するかしないかの二択ではない</b>。よく変わるものはIDだけ持ち、読むときに引く（<b>ハイドレーション</b>）。読む頻度と書く頻度を見て決める。",
  },
  {
    type: "q", sec: "3.1.3 多対一と多対多のリレーションシップ", title: "この会社で働いたことのある人", ref: "schema",
    aside: () => `<div class="label">図3-3 リレーショナルモデルでの多対多</div>${FIG.m2m()}`,
    prompt: "ユーザーと組織は多対多の関係にある。「あるユーザーの職歴にある組織」と「ある組織で働いたことのあるユーザー」の両方を、効率よく引きたい。正しい説明はどれ？",
    choices: [
      { text: "ドキュメントモデルでは、ドキュメントの中の値にインデックスを張れないので、全ユーザーのドキュメントを読むしかない", ok: false, note: "多くのドキュメントデータベースや、JSON（JavaScript Object Notation）をサポートするリレーショナルDBは、ドキュメントの中の値にインデックスを張れます。" },
      { text: "表なら関連テーブルのユーザーIDと組織IDの両方に、ドキュメントなら職歴の中の組織IDにインデックスを張る", ok: true, note: "多対多の関係は、どちらの向きにも引く必要があります。IDによる参照と、両方向のインデックスで対応します。" },
      { text: "各ユーザーのドキュメントに組織の名前とロゴをコピーしておけば、どちらの向きのクエリにもインデックスは要らない", ok: false, note: "コピーしても「この組織にいた人」を探すにはインデックスが要ります。さらに、組織の名前やロゴが変わるたびに、全員のドキュメントを書き直すことになります。" },
      { text: "多対多の関係はドキュメントモデルでは表せないので、この用途にはリレーショナルモデルしか使えない", ok: false, note: "ほかのドキュメントのIDを持つことで表現できます。ただし、読むときに結合が必要です。DBが結合をサポートしなければ、アプリのコードで行います。" },
    ],
    takeaway: "多対多の関係は<b>ツリーに収まらない</b>。IDで参照し、結合し、<b>両方向から引けるようにインデックスを張る</b>。",
  },
  {
    type: "q", sec: "3.1.5 どのモデルをいつ使うか", title: "氏名から下の名前を分ける", ref: "schema",
    aside: () => `<div class="label">ドキュメントデータベース：読むときにアプリで扱う</div>${CODE.schema}
      <div class="label">リレーショナルDB：スキーマを変えて、データを移す</div>${CODE.alter}`,
    prompt: "これまでユーザーの氏名を1つのフィールドnameに入れていたが、下の名前（first_name）を別のフィールドに持ちたくなった。ドキュメントDBとリレーショナルDBでの対応を比べた説明として正しいのは？",
    choices: [
      { text: "ドキュメントDBでは新しい形で書き始め、古い形は読むコードで扱う。スキーマは読むコードの側にある", ok: true, note: "これがスキーマオンリードです。「スキーマレス」という呼び方は誤解を招きます。データの構造は、読むコードが決めています。" },
      { text: "ドキュメントDBにはスキーマがないので、アプリのコードは、古い形のドキュメントのことを何も考えなくてよい", ok: false, note: "古い形のドキュメントは残っています。読む側のコードが、どちらの形が来ても扱えるようにする必要があります。" },
      { text: "リレーショナルDBではALTER TABLEが必要で、どのDBでも、表の大きさに比例した長い停止時間が避けられない", ok: false, note: "ほとんどのリレーショナルDBでは、デフォルト値付きの列の追加は、大きなテーブルでも速く終わります。遅くなりがちなのは、すべての行を書き換えるUPDATEの方です。" },
      { text: "スキーマオンリードは静的な（コンパイル時の）型検査に、スキーマオンライトは動的な（実行時の）型検査に似ている", ok: false, note: "逆です。スキーマオンライトは書き込むときにDBが検査するので静的な型検査に、スキーマオンリードは読むときに解釈するので動的な型検査に似ています。" },
    ],
    takeaway: "<b>スキーマオンライト</b>はDBが書き込みのときに構造を保証する。<b>スキーマオンリード</b>は読むコードが構造を解釈する。項目の形がばらばらなデータには、後者が向く。",
  },
  {
    type: "q", sec: "3.2.1 プロパティグラフ", title: "アレルギーの情報を足す", ref: "graph",
    aside: () => `<div class="label">図3-6 グラフ構造のデータ（今あるグラフ）</div>${FIG.graph()}`,
    prompt: "人と場所を頂点、「生まれた」「住んでいる」「含まれる」を辺として持つプロパティグラフがある。ここに、人の食物アレルギーと、食品に含まれるアレルゲンの情報を足したい。正しい説明はどれ？",
    choices: [
      { text: "頂点の種類ごとに、結べる相手がスキーマで決まっているので、まず人の頂点の定義を変更する必要がある", ok: false, note: "プロパティグラフには、どの種類のものを結べるかを制限するスキーマがありません。どの頂点も、どの頂点とも辺で結べます。" },
      { text: "辺は1つの向きにしかたどれないので、「このアレルゲンを持つ人」を探すには、逆向きの辺も別に保存する", ok: false, note: "どの頂点からでも、入ってくる辺と出ていく辺の両方を効率よく見つけられます。そのため、グラフは前向きにも後ろ向きにもたどれます。" },
      { text: "1つのグラフには1種類の関係しか持てないので、アレルギー用のグラフを、今あるグラフとは別に作る必要がある", ok: false, note: "関係の種類ごとに違うラベルを使うことで、1つのグラフに、さまざまな種類の情報を持たせられます。" },
      { text: "アレルゲンと食品の頂点を足し、人・アレルゲン・食品を新しいラベルの辺で結ぶ。今ある頂点や辺は変えない", ok: true, note: "グラフは発展性に優れています。機能を足すときに、データ構造の変化に合わせてグラフを広げていけます。" },
    ],
    takeaway: "プロパティグラフは<b>どの頂点もどの頂点とも結べ、両方向にたどれ、ラベルで種類を分けられる</b>。だから、形の違うデータを後から足しやすい。",
  },
  {
    type: "q", sec: "3.2.3 SQLによるグラフクエリ", title: "Cypherなら4行、SQLなら31行", ref: "graph",
    aside: () => `<div class="label">Cypher：アメリカで生まれ、ヨーロッパに住んでいる人</div>${CODE.cypher}
      <p class="hint"><b>:WITHIN*0..</b> は「WITHINの辺を0回以上たどる」という意味。</p>`,
    prompt: "「アメリカで生まれ、いまヨーロッパに住んでいる人」を探す。Cypherなら4行で書けるクエリが、SQL（Structured Query Language）では再帰共通テーブル式（WITH RECURSIVE）を使った31行になる。主な理由はどれ？",
    choices: [
      { text: "リレーショナルデータベースは、頂点と辺のようなグラフのデータを、そもそもテーブルに保存できないから", ok: false, note: "頂点のテーブルと辺のテーブルの2つで保存できます。保存できないのではなく、たどるクエリが書きにくいのです。" },
      { text: "「含まれる」の辺を何回たどれば国や大陸に着くかが事前にわからず、結合の回数を固定できないから", ok: true, note: "住んでいる場所は、市かもしれないし州かもしれません。たどる回数が決まらないクエリは、SQLでは再帰共通テーブル式で書くことになり、長くなります。" },
      { text: "SQLは宣言型ではないので、辺をたどる手順を1つずつ、すべて自分で書かなければならないから", ok: false, note: "SQLも宣言型です。再帰共通テーブル式も、どう実行するかはオプティマイザが決めます。" },
      { text: "CypherはNeo4jでしか動かないので、ほかのデータベースでは、SQLに書き直すしかないから", ok: false, note: "CypherはopenCypherとして公開され、Neo4j以外のグラフDBや、PostgreSQLの拡張でも使えます。" },
    ],
    takeaway: "同じクエリでも、<b>データモデルに合った言語なら短く書ける</b>。たどる回数が決まらない経路は、グラフのクエリ言語の得意分野。",
  },
  {
    type: "q", sec: "3.2.6 GraphQL", title: "GraphQLでできないこと", ref: "graph",
    aside: () => `<div class="label">チャットアプリのクエリ</div>${CODE.graphql}`,
    prompt: "チャットアプリのクライアントが、GraphQLで画面に必要なデータを取っている。GraphQLでは、CypherやSPARQLと違って、再帰的なクエリや任意の検索条件をわざと書けないようにしてある。その理由として最も適切なのは？",
    choices: [
      { text: "GraphQLはグラフデータベースの上でしか動かず、グラフデータベースが再帰をサポートしていないから", ok: false, note: "GraphQLは、どんな種類のDBの上にも実装できます。また、グラフDBは再帰的にたどるクエリを得意としています。" },
      { text: "クライアントにフィールドを選ばせると、画面を変えるたびに、サーバー側のコードも変える必要が出てくるから", ok: false, note: "逆です。クライアントが必要な形を指定できるので、サーバー側を変えずに画面を変えられるのが、GraphQLの利点です。" },
      { text: "クエリは利用者の端末から届くので、重いクエリを許すと、サービスを落とす攻撃に使われかねないから", ok: true, note: "GraphQLは、意図的に制限を強くしています。それでも、認可やレート制限、性能を確保するための仕組みは別に必要です。" },
      { text: "GraphQLのレスポンスはIDによる参照しか返せないので、深くネストした構造をそもそも表せないから", ok: false, note: "レスポンスは、クエリと同じ形のJSON（JavaScript Object Notation）です。送信者の名前などは、IDではなく値として、メッセージごとに重複して入ります。" },
    ],
    takeaway: "GraphQLは<b>クライアントが欲しい形のJSONを指定する</b>ための言語。信頼できない相手から届くので、<b>表現力をわざと絞っている</b>。",
  },
  {
    type: "q", sec: "3.3 イベントソーシングとCQRS", title: "集計のバグを見つけた", ref: "es",
    aside: () => `<div class="label">図3-8 イベントログからビューを導出する</div>${FIG.events()}`,
    prompt: "カンファレンスの予約システムを、イベントソーシングで作っている。主催者のダッシュボードに予約済みの席数を出すマテリアライズドビューのコードにバグがあり、数字がずれていた。対応として最も適切なのは？",
    choices: [
      { text: "ビューのコードを直してからビューを捨て、イベントログを最初から同じ順序で処理して作り直す", ok: true, note: "マテリアライズドビューはイベントログから導出したものなので、いつでも捨てて作り直せます。これがイベントソーシングの大きな利点です。" },
      { text: "ビューに出ている数字に合うように、イベントログの中の過去のイベントを書き換える", ok: false, note: "イベントは起きたことの記録で、書き換えません。間違っているのはビューを作るコードで、イベントではありません。" },
      { text: "ずれた数字をビューの上で手で直し、今後はイベントログではなく、ビューを信頼できる唯一の情報源として扱う", ok: false, note: "信頼できる唯一の情報源は、イベントログです。ビューを手で直すと、ログから再現できない状態が生まれます。" },
      { text: "イベントログを消し、今のビューの状態を、新しいログの最初のイベントとして記録し直す", ok: false, note: "これでは、バグのある状態を出発点にしてしまいます。過去のイベントを失うので、あとで別のビューを作ることもできなくなります。" },
    ],
    takeaway: "<b>イベントログが正で、ビューは導出データ</b>。ビューは何度でも作り直せるので、バグを直したり、新しい読み方を後から足したりできる。",
  },
  {
    type: "q", sec: "3.3 イベントソーシングとCQRS", title: "作り直したら金額が変わった", ref: "es",
    prompt: "イベントを処理するときに、外部のサービスから現在の為替レートを取り、金額を円に換算している。バグを直すためにマテリアライズドビューを作り直したら、過去の予約の金額が変わってしまった。本の考え方に沿う対策はどれ？",
    choices: [
      { text: "ビューは一度作ったら作り直さないことにして、過去の予約の金額が変わらないようにする", ok: false, note: "作り直せることは、イベントソーシングの主な利点です。それを捨てるのではなく、作り直しても同じ結果になるようにします。" },
      { text: "金額が変わったのは最新のレートを反映した結果なので、作り直した後の金額を正しい値として扱う", ok: false, note: "イベントの処理は、何度やり直しても同じ結果になる必要があります。作り直すたびに金額が変わるビューは、ログから再現できません。" },
      { text: "イベントログをやめて、現在の状態だけを表に持つ。そうすれば、作り直しそのものが起きない", ok: false, note: "金額は変わらなくなりますが、ビューを作り直せる、意図が記録に残る、といった利点もすべて失います。" },
      { text: "換算に使ったレートをイベントに含めるか、日時を指定して過去のレートを引けるようにする", ok: true, note: "イベントの処理は、何度やり直しても同じ結果になる必要があります。外部の情報に頼るときは、その値をイベントに含めるか、過去の時点の値を引けるようにします。" },
    ],
    takeaway: "イベントの処理は<b>決定的</b>（同じ入力なら何度でも同じ結果）でなければならない。外部の情報への依存、個人データの削除、メール送信のような外部への副作用の3つが、イベントソーシングの難しいところ。",
  },
  {
    type: "q", sec: "3.4 データフレーム、行列、配列", title: "評価の表を行列にする", ref: "df",
    aside: () => RATINGS,
    prompt: "映画の評価を、（ユーザーID、映画ID、評価）の行を持つテーブルで保存している。機械学習のために、ユーザーを行、映画を列とする行列に変換した。正しい説明はどれ？",
    choices: [
      { text: "行列にすると、ユーザーIDと映画IDを行と列の位置で表せるので、保存に必要なデータの大きさは必ず小さくなる", ok: false, note: "列は映画の数だけ増えます。素直に持てば、もとのテーブルよりずっと大きくなります。" },
      { text: "1人が評価する映画はごく一部なので、行列の大半は空になる。こうした行列は疎な配列として持つ", ok: true, note: "映画が数千本あっても、1人が評価するのはそのごく一部です。空のところを持たない疎な配列を使えば、効率よく扱えます。" },
      { text: "行列には数値しか入らないので、ジャンルのような数値でないデータは、機械学習には一切使えない", ok: false, note: "ジャンルごとに列を作り、当てはまるなら1、そうでなければ0を入れる、ワンホットエンコーディングで数値にできます。" },
      { text: "この変換はどのリレーショナルデータベースでも、SQL（Structured Query Language）1文で簡単に書ける", ok: false, note: "数千の列を持つ表や、行と列を入れ替える変換は、SQLが苦手とするところです。データフレームは、こうした変換のための演算を備えています。" },
    ],
    takeaway: "データフレームは<b>リレーショナルな表を、行列や多次元配列に変換する</b>ための道具。数値でないデータは、ワンホットエンコーディングなどで数値にする。",
  },
  { type: "end" },
];

const RATINGS = `<div class="label">図3-9 映画の評価を行列に変換する</div>
  <div class="tbl-wrap" style="max-height:none"><table>
    <thead><tr><th>user_id</th><th>movie_id</th><th>rating</th></tr></thead>
    <tbody><tr><td>1</td><td>3</td><td class="num">4</td></tr><tr><td>1</td><td>5</td><td class="num">2</td></tr><tr><td>2</td><td>1</td><td class="num">5</td></tr><tr><td>3</td><td>3</td><td class="num">3</td></tr><tr><td>4</td><td>4</td><td class="num">5</td></tr></tbody></table></div>
  <div class="label">↓ ユーザーを行、映画を列にした行列（空欄は評価なし）</div>
  <div class="tbl-wrap" style="max-height:none"><table>
    <thead><tr><th></th><th style="text-align:center">映画1</th><th style="text-align:center">映画2</th><th style="text-align:center">映画3</th><th style="text-align:center">映画4</th><th style="text-align:center">映画5</th><th style="text-align:center">…</th></tr></thead>
    <tbody>
      <tr><td>ユーザー1</td><td></td><td></td><td style="text-align:center"><b>4</b></td><td></td><td style="text-align:center"><b>2</b></td><td></td></tr>
      <tr><td>ユーザー2</td><td style="text-align:center"><b>5</b></td><td></td><td></td><td></td><td></td><td></td></tr>
      <tr><td>ユーザー3</td><td></td><td></td><td style="text-align:center"><b>3</b></td><td></td><td></td><td></td></tr>
      <tr><td>ユーザー4</td><td></td><td></td><td></td><td style="text-align:center"><b>5</b></td><td></td><td></td></tr>
    </tbody></table></div>`;

const mini = (name, head, rows) => `<div class="tbl-wrap" style="max-height:none"><table>
    <thead><tr><th colspan="${head.length}">${name}</th></tr><tr>${head.map(h => `<th>${h}</th>`).join("")}</tr></thead>
    <tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;

const INTRO_BODY = {
  models: () => `<div class="grid">
      <div class="col">
        <p class="prompt">アプリが扱うデータは、表、JSON（JavaScript Object Notation）、グラフなど、いろいろな形で保存できます。どの形で持つかによって、速く読み書きできる操作や、あとからデータの形を変えやすいかどうかが変わります。</p>
        <p class="prompt">この章では、データの持ち方（<b>データモデル</b>）を5つ取り上げ、<b>どんなデータを、どう使うときに、どれが合うか</b>を比べます。</p>
        <div class="tbl-wrap wrap" style="max-height:none"><table>
          <thead><tr><th>データモデル</th><th>データの持ち方</th><th>この章の例</th></tr></thead>
          <tbody>
            <tr><td style="white-space:nowrap"><b>リレーショナル</b></td><td>行と列の表で持ち、表どうしをIDでつなぐ</td><td>ユーザーの表と組織の表</td></tr>
            <tr><td style="white-space:nowrap"><b>ドキュメント</b></td><td>関連するデータを1つにまとめ、JSONでまるごと持つ</td><td>1人分の履歴書</td></tr>
            <tr><td style="white-space:nowrap"><b>グラフ</b></td><td>ものを点、つながりを線で持つ</td><td>人の生まれた場所と住んでいる場所</td></tr>
            <tr><td style="white-space:nowrap"><b>イベントソーシング</b></td><td>起きた出来事を順に記録し、画面に出す形はその記録から作る</td><td>カンファレンスの予約</td></tr>
            <tr><td style="white-space:nowrap"><b>データフレーム</b></td><td>分析のために、表を数値の行列に変える</td><td>映画の評価</td></tr>
          </tbody></table></div>
        <p class="hint">それぞれのモデルには、データを取り出すための言語がある。例：SQL（Structured Query Language）、Cypher、GraphQL。用語は、このあとのスライドで1つずつ説明する。</p>
      </div>
      <div class="col">
        <div class="label">この章の流れ</div>
        <div class="flow" style="flex-direction:column;align-items:stretch">${box("3.1 リレーショナルモデルとドキュメントモデル", "表とJSONは、それぞれどんなデータに向くか", "accent")}${box("3.2 グラフ型データモデル", "つながりの多いデータを、点と線で持つ", "accent")}${box("3.3 イベントソーシングとCQRS（コマンドクエリ責務分離）", "記録するための形と、読むための形を分ける", "accent")}${box("3.4 データフレーム、行列、配列", "分析や機械学習のために、表を行列に変える", "accent")}</div>
      </div>
    </div>`,
  rel: () => `<div class="grid">
      <div class="col">
        <p class="prompt">データを行と列の<b>表（テーブル）</b>で持ち、SQL（Structured Query Language）で問い合わせるモデルです。1970年に提案され、今も多くのアプリで使われています。</p>
        <div class="row" style="align-items:flex-start">${mini("users", ["user_id", "first_name", "region_id"], [["251", "Barack", "<b>us:91</b>"]])}${mini("regions", ["id", "region_name"], [["<b>us:91</b>", "Washington, DC, United States"]])}</div>
        <pre>SELECT users.*, regions.region_name
FROM users
JOIN regions ON users.region_id = regions.id
WHERE users.user_id = 251;</pre>
        <p class="hint">ほかの表にあるデータは、IDで参照する。表示するときに、<b>結合（JOIN）</b>でIDから中身を取り出す。</p>
        <div class="label">アプリのコードと表のずれを埋める：ORM（オブジェクトリレーショナルマッピング）</div>
        <ul class="points">
          <li>アプリはデータをオブジェクトとして扱うが、DB（データベース）は表で持つ。両者の間の変換を肩代わりするのが<b>ORM</b>（ActiveRecord、Hibernateなど）。</li>
          <li>ORMを使えば、変換のための決まりきったコードを書かずに済む。クエリの結果のキャッシュや、表の構成を変えるときのデータの移行も手伝ってくれる。</li>
          <li>便利な反面、実際にどんなSQLが発行されているかが見えにくい。代表的な落とし穴が<b>N+1クエリ問題</b>。コメント100件を1回のクエリで取ったあと、投稿者の名前を1件ずつ引いて、合計101回のクエリになる。SQLを手で書けば、結合1回で済む。</li>
        </ul>
      </div>
      <div class="col">
        <div class="label">分析での使い方：スタースキーマ（図3-5）</div>
        ${FIG.star()}
        <ul class="points">
          <li>中央の<b>ファクトテーブル</b>は、1行が1つの出来事（1回の購入）。</li>
          <li>周りの<b>ディメンションテーブル</b>は、その出来事の「いつ・どこで・何を・誰が」。ファクトテーブルの各行が、ディメンションテーブルの行をIDで指す。</li>
          <li><b>One Big Table</b>：ディメンションの中身をファクトテーブルに入れてしまい、結合をなくす形。同じ値のコピーが増えるが、クエリが速くなることがある。</li>
          <li>分析のデータは過去の記録で、あとから変わらない。だから、コピーどうしが食い違う心配が小さい。</li>
        </ul>
      </div>
    </div>`,
  doc: () => `<div class="grid">
      <div class="col">
        <p class="prompt">ひとまとまりのデータを、<b>JSON（JavaScript Object Notation）のドキュメント</b>としてまるごと持つモデルです。MongoDBなどのドキュメントデータベースによって広まり、今では多くのリレーショナルDB（データベース）もJSONを扱えます。</p>
        <div class="label">例3-1 履歴書（LinkedInのプロフィール）を1つのJSONで持つ</div>
        ${CODE.json}
      </div>
      <div class="col">
        ${FIG.tree()}
        <ul class="points">
          <li>1人に職歴や学歴が複数ある関係を<b>一対多</b>と呼ぶ。一対多の関係は、1人を根にした<b>ツリー</b>になる。</li>
          <li>表で持つと、users、positions、educationなどの表に分かれ、プロフィールを出すたびに複数のクエリか結合が要る。JSONなら<b>1回の読み込み</b>で全体が取れる。関連するデータが1か所にまとまっていることを<b>局所性</b>と呼ぶ。</li>
        </ul>
        <div class="label">局所性が効くのは、ドキュメントの大部分を一度に使うときだけ</div>
        <ul class="points">
          <li>DBは、一部しか要らなくてもドキュメント全体を読み込む。更新するときも、全体を書き直すことが多い。</li>
          <li>だから、ドキュメントは小さめに保つ。大きなドキュメントの一部を何度も書き換える使い方は避ける。</li>
          <li>苦手なこと：ドキュメントの中の項目（「この人の2番目の職歴」など）を、ほかのデータから直接指すこと。</li>
        </ul>
        <p class="hint">局所性は、ドキュメントモデルだけのものではない。Google Spannerのように、親の表の行の中に子の行を入れ子にして置けるリレーショナルデータベースもある。</p>
        <p class="takeaway"><b>一対多のツリーを、まるごと読み書きする</b>なら、ドキュメントが合う。</p>
      </div>
    </div>`,
  norm: () => `<div class="grid">
      <div class="col">
        <p class="prompt">プロフィールの地域の名前を、地域の表（regions）に1か所だけ置き、各ユーザーからはID（us:91）で指す形を<b>正規化</b>と呼びます。各ユーザーのデータに文字列「Washington, DC, United States」としてコピーして持つ形が<b>非正規化</b>です。</p>
        <div class="tbl-wrap wrap" style="max-height:none"><table>
          <thead><tr><th></th><th>正規化（1か所に置く）</th><th>非正規化（コピーする）</th></tr></thead>
          <tbody>
            <tr><td style="white-space:nowrap">地域の名前が変わったら</td><td>1か所を直せばよい</td><td>コピーをすべて直す。直し漏れると食い違う</td></tr>
            <tr><td style="white-space:nowrap">表示するとき</td><td>結合で、IDから名前を取り出す</td><td>そのまま出せるので速い</td></tr>
            <tr><td style="white-space:nowrap">向く用途</td><td>日々の注文や更新をさばくアプリ（OLTP：オンライントランザクション処理）</td><td>分析</td></tr>
          </tbody></table></div>
        <p class="hint">IDは人間にとって意味を持たないので、地域の名前が変わっても、IDは変えなくてよい。コピーのように、元のデータから作ったデータを<b>導出データ</b>と呼ぶ。元のデータが変わったら、コピーも直す仕組みが要る。リレーショナルは正規化に、ドキュメントは非正規化に寄りやすい。</p>
      </div>
      <div class="col">
        <div class="label">2章のホームタイムラインで考える</div>
        ${FIG.hydrate()}
        <ul class="points">
          <li>2章では、読むたびにフォロー先の投稿を集める代わりに、各ユーザーのタイムラインをあらかじめ作っておいた。このように、クエリの結果を前もって計算して保存しておいたものを<b>マテリアライズドビュー</b>と呼ぶ。マテリアライズドビューも、非正規化の一種。</li>
          <li>ただし、タイムラインに入れるのは投稿のIDと投稿者のIDだけ。投稿の本文、投稿者のプロフィール、いいねの数は、表示のたびにIDから取り出す。このように、IDから中身を取り出して埋めることを<b>ハイドレーション</b>と呼ぶ。</li>
          <li>いいねの数のようによく変わる値は、コピーしてもすぐ古くなる。画面には最新の値を出したいので、コピーせず、表示のたびに取り出す。</li>
          <li>IDから取り出す処理は並列にしやすく、かかる時間は、フォローしている人の数によらない。読むときに結合が要っても、速いサービスは作れる。</li>
        </ul>
        <p class="takeaway">正規化と非正規化は、どちらか一方を選ぶものではない。<b>読む頻度と書く頻度、値の変わりやすさ</b>を見て、どこまでコピーするかを決める。</p>
      </div>
    </div>`,
  schema: () => `<div class="grid">
      <div class="col">
        <div class="label">多対多の関係</div>
        <p class="prompt">1人が複数の組織で働き、1つの組織に複数の人がいる関係を<b>多対多</b>と呼びます。この関係は1人を根にしたツリーに収まらないので、組織のデータは別の表やドキュメントに置き、人のデータからIDで指します。</p>
        ${FIG.m2m()}
        <ul class="points">
          <li><b>インデックス</b>は、本の索引にあたる仕組み。ある値を持つ行やドキュメントを、全件を読まずに見つけられる（詳しくは4章）。</li>
          <li>「この人がいた組織」も「この組織にいた人」もすぐ引けるように、ユーザーIDと組織IDの両方にインデックスを張る。多くのドキュメントデータベースも、JSONの中の値にインデックスを張れる。</li>
          <li>ドキュメントでも、組織をIDで指せば多対多を表せる。ただし、読むときに結合が要る。</li>
        </ul>
      </div>
      <div class="col">
        <div class="label">データの形（スキーマ）を、いつ確かめるか</div>
        <p class="prompt">データにどんな項目があり、それぞれがどんな型か。この形を<b>スキーマ</b>と呼びます。書き込むときにスキーマを確かめるのが<b>スキーマオンライト</b>、読むときに確かめるのが<b>スキーマオンリード</b>です。</p>
        <div class="tbl-wrap wrap" style="max-height:none"><table>
          <thead><tr><th></th><th>スキーマオンライト</th><th>スキーマオンリード</th></tr></thead>
          <tbody>
            <tr><td style="white-space:nowrap">確かめるのは</td><td>書き込むときに、DB（データベース）が</td><td>読むときに、アプリのコードが</td></tr>
            <tr><td style="white-space:nowrap">主に使うDB</td><td>リレーショナル</td><td>ドキュメント</td></tr>
            <tr><td style="white-space:nowrap">項目を変えるとき</td><td>ALTER TABLEで列を足し、既存のデータを新しい形に書き換える</td><td>新しい形で書き始め、古い形は読むコードで扱う</td></tr>
            <tr><td style="white-space:nowrap">似ているもの</td><td>プログラミング言語の静的な型検査（コンパイル時）</td><td>動的な型検査（実行時）</td></tr>
          </tbody></table></div>
        <ul class="points">
          <li>多くのDBでは、列を足すALTER TABLEは大きな表でも速く終わる。時間がかかるのは、全行を書き換えるUPDATEの方。</li>
          <li>スキーマオンリードは「スキーマレス」とも呼ばれるが、形がないわけではない。<b>読むコードが形を前提にしている</b>。</li>
          <li>項目の形がそろわないデータには、スキーマオンリードが向く。たとえば、データの種類が多すぎて種類ごとに表を作れないときや、外部のシステムがデータの形を決めるとき。</li>
        </ul>
        <p class="takeaway">最近はリレーショナルデータベースがJSONを、ドキュメントデータベースが結合を取り入れ、両者は近づいている。</p>
      </div>
    </div>`,
  graph: () => `<div class="grid">
      <div class="col">
        <p class="prompt">ものを<b>頂点</b>（点）、つながりを<b>辺</b>（線）で持つモデルです。SNS（ソーシャルネットワーキングサービス）の人間関係やWebのリンクのように、何でも何にでもつながるデータに向きます。</p>
        <div class="label">図3-6 グラフの例</div>
        ${FIG.graph()}
        <p class="hint">LucyとAlainの、生まれた場所と住んでいる場所。場所どうしは「within（含まれる）」の辺で、市 → 州や国 → 大陸とつながる。</p>
      </div>
      <div class="col">
        <div class="label">グラフの3つの性質</div>
        <ul class="points">
          <li>どの頂点も、どの頂点とも辺で結べる。何と何を結べるかを縛るスキーマはない。</li>
          <li>頂点から、出ていく辺も入ってくる辺もすぐ見つかる。<b>辺を順方向にも逆方向にもたどれる</b>。</li>
          <li>辺に種類（ラベル）を付ければ、1つのグラフに<b>いろいろな情報をあとから足せる</b>。</li>
        </ul>
        <div class="label">辺をたどる回数が決まらないクエリ</div>
        <p class="prompt">「アメリカで生まれ、ヨーロッパに住んでいる人」を探すとき、登録されている場所が市か州かによって、withinの辺を何回たどるかが変わります。グラフ用の言語Cypherなら4行で書けますが、SQL（Structured Query Language）では再帰（WITH RECURSIVE）が要り、31行になります。</p>
        ${CODE.cypher}
        <div class="label">GraphQL：名前にグラフとあるが、グラフデータベース用ではない</div>
        <ul class="points">
          <li>アプリが、画面に必要なデータを<b>欲しい形のJSON（JavaScript Object Notation）</b>で指定して取るための言語。どんなDB（データベース）の上にも作れる。</li>
          <li>クエリは利用者の端末から送られてくるので、重いクエリで攻撃されないよう、<b>再帰や自由な検索条件はわざと書けないようにしてある</b>。</li>
        </ul>
      </div>
    </div>`,
  es: () => `<div class="grid">
      <div class="col">
        <p class="prompt">データを書き換える代わりに、<b>起きた出来事（イベント）を順にログへ追記</b>していくモデルです。画面に出すための形は、ログから作ります。</p>
        <div class="label">図3-8 カンファレンスの予約システム</div>
        ${FIG.events()}
        <ul class="points">
          <li>ログに書いたイベントは、あとから書き換えない。起きた事実なので、イベントの名前は過去形にする（seats_reserved：席が予約された）。</li>
          <li>ログから作った読み取り用のデータも、2章のタイムラインと同じく<b>マテリアライズドビュー</b>と呼ぶ。ビューは画面ごとに作れ、いくつ持ってもよい。</li>
          <li>このように、記録するための形と読むための形を分けることを<b>CQRS（コマンドクエリ責務分離）</b>と呼ぶ。</li>
        </ul>
      </div>
      <div class="col">
        <div class="label">よいところ</div>
        <ul class="points">
          <li><b>ビューは作り直せる</b>。ビューを作るコードにバグがあれば、コードを直してビューを捨て、ログを最初から同じ順序で処理し直せばよい。</li>
          <li>「予約がキャンセルされた」のように、<b>なぜ変わったのか</b>が記録に残る。</li>
          <li>新しい画面が要るときも、今あるログから新しいビューを作れる。</li>
        </ul>
        <div class="label">気をつけること</div>
        <ul class="points">
          <li>ビューは、何度作り直しても同じ結果にならなければいけない。為替レートのような<b>外部の情報</b>を使うなら、その値をイベントに含めておくか、過去の時点の値を引けるようにする。</li>
          <li>ログを書き換えないという原則と、個人データを消してほしいという依頼がぶつかる。</li>
          <li>ビューを作り直すたびに、確認のメールが送り直されないようにする。</li>
        </ul>
        <p class="takeaway"><b>ログが元の記録で、ビューはログから作ったもの</b>。だから、ビューはいつでも作り直せる。</p>
      </div>
    </div>`,
  df: () => `<div class="grid">
      <div class="col">
        <p class="prompt">R、Pythonのpandas、Apache Sparkなどで使う、表に似たデータの持ち方です。データサイエンティストが、分析や機械学習の準備に使います。</p>
        <ul class="points">
          <li>SQL（Structured Query Language）のように1つの文で書くのではなく、絞り込み、結合、集計などの<b>操作を順に重ねて</b>、データの形を整えていく。</li>
          <li>よくある使い方が、<b>表を行列に変える</b>こと。多くの機械学習のアルゴリズムは、数値の行列を入力にとる。</li>
          <li>行列には数値しか入らない。ジャンルのような項目は、ジャンルごとに列を作り、当てはまれば1、そうでなければ0を入れる（<b>ワンホットエンコーディング</b>）。</li>
          <li>評価の行列は、ほとんどの欄が空になる。1人が評価する映画は、ごく一部だから。こうした行列は、値のある欄だけを記録する<b>疎な配列</b>として扱う。</li>
          <li>評価の行列は映画1本ごとに1列になるので、数千列になることもある。これほど列の多い表は、リレーショナルデータベースでは扱いにくい。</li>
        </ul>
      </div>
      <div class="col">
        ${RATINGS}
        <p class="takeaway">1つのモデルですべてをまかなうことはできない。<b>データの形と使い方に合ったモデルを選ぶ</b>。</p>
      </div>
    </div>`,
};

const CH = {
  no: 3,
  book: "データ指向アプリケーションデザイン 第2版",
  store: "ddia2-ch3-quiz",
  h1: "データモデルとクエリ言語",
  lede: () => `リレーショナル、ドキュメント、グラフ、イベントソーシング、データフレーム。データの形と使い方に合ったモデルを選ぶ、という3章の考え方を${QUESTIONS.length}問のクイズで確かめます。`,
  cards: [
    { h: "暗記ではなく使い分け", p: "用語の定義を当てる問題ではありません。「このデータ、この使い方なら、どのモデルがどう効くか」を考えて選んでください。" },
    { h: "基礎に戻れる", p: "問題の上にある「基礎：…」を押すと、その問題に関係するおさらいスライドに戻れます。" },
  ],
  points: [
    "どのデータモデルを使うかで、問題の捉え方まで変わる。宣言型のクエリ言語では「何が欲しいか」だけを書き、「どう取るか」はDB（データベース）に任せる。",
    "一対多のツリーをまるごと読み書きするならドキュメント。多くの人が同じ地域に住む（多対一）、多くの人が多くの組織で働く（多対多）といった関係が増えたら、IDで参照して結合する。",
    "正規化は書き込みが速く、読み取りに結合が要る。非正規化はその逆。どこまで非正規化するかは、読む頻度と書く頻度で決める。",
    "分析では、ファクトとディメンションに分けるスタースキーマが定番。過去の記録は変わらないので、非正規化しやすい。",
    "スキーマオンリードでも、スキーマは読む側のコードの中にある。局所性が効くのは、ドキュメントの大部分を一度に使うときだけ。",
    "グラフは、どの頂点もどの頂点とも結べる。辺を何回たどるかが決まらないクエリは、グラフのクエリ言語が得意。",
    "イベントソーシングでは、イベントログが元の記録で、ビューはそこから作ったデータ（導出データ）。作り直せることが強みで、外部の情報の扱いと個人データの削除が難所。",
    "データフレームは、表を行列や配列に変換して、分析や機械学習につなぐ。",
  ],
};
