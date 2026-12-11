/* ===== イベントの一覧（ここを書きかえる） =====
   date：開催日（年-月-日） / time：はじまる時間 / end：終わる時間
   genre：run（Run） / pickle（Pickle） / other（Other：逃走中・HYROX など）
   place：場所 / fee：参加費（無料・3,000円 など）
   luma：ルマのリンク。まだ無いときは "" にすると「準備中」と出ます
   status：申し込み状況を手で決めたいときだけ書く（open＝募集中 / few＝残りわずか / full＝満員 / closed＝受付終了 / soon＝準備中）
           書かなければ、ルマの状況（status.json・GitHub Actions が30分ごとに自動更新）で決まります
           ※ status.json はボットが書きかえるので、手元から上げ直さないこと
   img：写真のファイル（朝ラン以外の特別なイベントは写真を入れる） / pos：写真のどこを見せるか
   desc：ひとこと説明 / note：小さい注意書き
   終わる時間を過ぎたイベントは、自動で表示されなくなります */
const EVENTS = [
  { date:"2026-12-12", time:"8:00",  end:"9:00",  genre:"run",    title:"代々木公園朝ラン", place:"代々木公園 原宿門前の時計台", fee:"無料", luma:"https://luma.com/io6hirv1" },
  { date:"2026-12-13", time:"9:00",  end:"10:00", genre:"other",  title:"代々木公園逃走中", place:"代々木公園 原宿門前の時計台", fee:"無料", luma:"https://luma.com/ryq32tge",
    img:"img/ev-tosochu.jpg", pos:"center 40%", desc:"ハンターから逃げきれるか。公園を走り回るゲーム会です。今回がはじめての開催です。", note:"※ テレビ番組とは関係のない、手作りのイベントです。" },
  { date:"2026-12-19", time:"8:00",  end:"9:00",  genre:"run",    title:"代々木公園朝ラン", place:"代々木公園 原宿門前の時計台", fee:"無料", luma:"https://luma.com/kpvx3fly" },
  { date:"2026-12-26", time:"8:00",  end:"9:00",  genre:"run",    title:"代々木公園朝ラン", place:"代々木公園 原宿門前の時計台", fee:"無料", luma:"https://luma.com/ur7jd8nv" },
  { date:"2027-01-02", time:"8:00",  end:"9:00",  genre:"run",    title:"代々木公園朝ラン", place:"代々木公園 原宿門前の時計台", fee:"無料", luma:"https://luma.com/ckw4y5lz" },
  { date:"2027-01-09", time:"8:00",  end:"9:00",  genre:"run",    title:"代々木公園朝ラン", place:"代々木公園 原宿門前の時計台", fee:"無料", luma:"https://luma.com/duzzhj5a" },
  { date:"2027-01-09", time:"17:00", end:"18:00", genre:"other",  title:"HYROX体験会", place:"赤坂 BOND GYM", fee:"4,500円・定員14名", luma:"https://luma.com/yr4uy2h7",
    img:"img/ev-hyrox.jpg", pos:"center", desc:"流行りのHYROXを、ジムのコーチが一から教えます。体力に自信がなくてもOKです。", note:"※ 終わったあとは、行ける人だけでご飯に行きます（参加は自由）。" },
  { date:"2027-01-16", time:"8:00",  end:"9:00",  genre:"run",    title:"代々木公園朝ラン", place:"代々木公園 原宿門前の時計台", fee:"無料", luma:"https://luma.com/7bwk27hm" },
  { date:"2027-01-23", time:"8:00",  end:"9:00",  genre:"run",    title:"代々木公園朝ラン", place:"代々木公園 原宿門前の時計台", fee:"無料", luma:"https://luma.com/75pcmd2f" },
  { date:"2027-01-30", time:"8:00",  end:"9:00",  genre:"run",    title:"代々木公園朝ラン", place:"代々木公園 原宿門前の時計台", fee:"無料", luma:"https://luma.com/c79nviom" },
  { date:"2027-01-30", time:"16:00", end:"17:00", genre:"pickle", title:"ピックルボールイベント", place:"pickle9 青山パークナイン店", fee:"3,000円・定員8名", luma:"https://luma.com/xdfowcv4",
    img:"img/ev-pickle-aoyama.jpg", pos:"center", desc:"テニス・卓球・バドミントンを組み合わせた、アメリカ発祥のラケットスポーツ。板状の「パドル」と、穴のあいたボールで打ち合います。運動が苦手でも大丈夫です。" },
];
