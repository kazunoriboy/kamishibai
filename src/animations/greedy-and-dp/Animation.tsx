import { LessonFrame } from "../../components/LessonFrame";

const dpCols = [0, 100, 200, 300, 400, 500, 600, 700, 800, 900];
const dpRows: { label: string; keep: number[]; added: number[]; merged: number[]; dropped: number[] }[] = [
  { label: "商品なし", keep: [0], added: [0], merged: [], dropped: [] },
  { label: "＋200円", keep: [0, 200], added: [200], merged: [], dropped: [] },
  { label: "＋300円", keep: [0, 200, 300, 500], added: [300, 500], merged: [], dropped: [] },
  { label: "＋400円", keep: [0, 200, 300, 400, 500, 600], added: [400, 600], merged: [], dropped: [700, 900] },
  { label: "＋100円", keep: [0, 100, 200, 300, 400, 500, 600], added: [100], merged: [300, 400, 500, 600], dropped: [700] },
];
const stepNotes = [
  "何も買わなければ0円。メモは「0」だけ。",
  "200円を追加。メモの0に200を足して、200が増える。メモは2個。",
  "300円を追加。メモの0と200に300を足して、300と500が増える。メモは4個。",
  "400円を追加。足すと400、600、700、900。600以上は一番小さい600だけ残し、700と900は捨てる。メモは6個。この時点で答えは600円。",
  "100円も追加。足すと100、300、400、500、600、700。300〜600はもうメモにあるのでまとめる。700は捨てる。新しく増えるのは100だけ。メモは7個。この行の足し算は6回（総当たりなら8回）。",
];
const compareRows = [
  ["3個（200・300・400）", "1+2+4 = 7回", "1+2+4 = 7回", "同じ"],
  ["4個（＋100）", "1+2+4+8 = 15回", "1+2+4+6 = 13回", "ほぼ同じ"],
  ["10個", "1,023回", "70回以下", "差が開く"],
  ["30個", "1,073,741,823回（約10億）", "210回以下", "桁違い"],
];
const threeWayRows = [
  ["総当たり", "必ず正解", "商品が1つ増えるたびに2倍。すぐ爆発"],
  ["貪欲法", "外れることがある", "一番速い。並べて順に取るだけ"],
  ["DP", "必ず正解", "少ないうちは総当たりと同じくらい。商品が増えても1品あたり7回までで爆発しない"],
];

export default function Animation() {
  return (
    <>
      <section className="block">
        <h2>買い足しの条件</h2>
        <p>送料無料まであと600円。いくつかの商品から選んで、合計を600円にできるだけ近づける。足りないのはダメ。超えたぶんは損。同じ商品は1回しか買わない。</p>
      </section>
      <section className="block">
        <h2>全部の組み合わせを書く</h2>
        <p>組み合わせを全部書くと、必ず正解に着きます。ただし商品が1つ増えるたびに通り数が2倍になります。10億通りを書いていたら、送料より先に終わりません。</p>
      </section>
      <section className="block">
        <h2>高い順・安い順が外れる理由</h2>
        <p>商品は200円、300円、400円。高い順だと、まず400円。残り200円。次に高い300円を入れると700円で、100円余計です。安い順だと、200円と300円で500円。まだ足りないので400円を入れると900円で、300円余計です。</p>
        <p>正解は400円と200円で、600円ぴったり。高い順は次に300円を取って「400と200」を飛び越え、安い順は最後に400円が残ります。どちらも、先に取ったものがいい組み合わせをつぶします。貪欲法は戻らないので、それに気づけません。</p>
      </section>
      <section className="block">
        <h2>作れた金額だけをメモする</h2>
        <p>動的計画法は、小さい問題の答えをメモして、大きい問題に使い回します。書くのは「今作れる金額」だけです。商品は200円、300円、400円、そのあと100円。同じ金額は1つにまとめ、600円以上は一番小さいものだけ残して捨てます。</p>
        <p>捨てていい理由は、商品を足すと金額は増えるだけだからです。700円や900円から何を足しても、600円より安くはなりません。400円を追加するとき、200円や300円を買うか買わないかを数え直さず、前のメモに400を足すだけです。</p>
        <p>商品が少ないうちは、足し算の回数は総当たりとほぼ同じです。4品なら総当たりは1、2、4、8で合計15回、DPは1、2、4、6で合計13回。捨てた分は次に持ち越さないので、100円刻みならメモは多くても7個。1品あたりの足し算は7回で頭打ちになります。商品10個なら総当たりは約1,000回、DPは70回以下。商品30個なら総当たりは約10億回、DPは210回以下です。</p>
      </section>
      <section className="block">
        <h2>3つの解き方</h2>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>解き方</th>
                <th>正解する？</th>
                <th>速さ</th>
              </tr>
            </thead>
            <tbody>
              {threeWayRows.map((row) => (
                <tr key={row[0]}>
                  {row.map((cell, index) => (
                    <td key={index}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="block">
        <h2>DPテーブル</h2>
        <p>行は「どこまで商品を検討したか」、列は「合計金額」、○は「その金額をぴったり作れる」です。前の行の○は残し、○の金額＋その商品の値段の欄にも○を付けます。すでに○ならまとめ、600円以上は一番小さい○だけ残します。</p>
        <ul className="legend-list">
          <li><i className="chip-swatch is-move" /> ○ その行で新しく増えた金額</li>
          <li><i className="chip-swatch is-done" /> ○まとめ もうメモにあるので1つにまとめた</li>
          <li><i className="chip-swatch" /> ×捨 600円以上で一番小さくないので捨てた</li>
          <li><i className="chip-swatch is-cmp" /> ◎ 答え（600円）</li>
        </ul>
        <LessonFrame notes={stepNotes}>
          {(step) => (
            <div className="table-wrap">
              <table className="table dp-table">
                <thead>
                  <tr>
                    <th>検討した商品</th>
                    {dpCols.map((col) => (
                      <th key={col} className={col === 600 ? "dp-target" : undefined}>
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {dpRows.map((row, rowIndex) => {
                    const shown = rowIndex <= step;
                    return (
                      <tr key={row.label} className={shown ? undefined : "dp-dim"}>
                        <th>{row.label}</th>
                        {dpCols.map((col) => {
                          const has = shown && row.keep.includes(col);
                          const cur = rowIndex === step;
                          const isNew = has && cur && row.added.includes(col);
                          const isMerged = has && cur && row.merged.includes(col);
                          const isDropped = shown && cur && row.dropped.includes(col);
                          const isAnswer = has && rowIndex === step && step >= 3 && col === 600;
                          let mark = has ? "○" : "";
                          let kind = "";
                          if (isNew) kind = "dp-new";
                          if (isMerged) {
                            kind = "dp-merge";
                            mark = "○まとめ";
                          }
                          if (isDropped) {
                            kind = "dp-drop";
                            mark = "×捨";
                          }
                          if (isAnswer) {
                            kind = "dp-answer";
                            mark = isMerged ? "◎まとめ" : "◎";
                          }
                          return (
                            <td key={col} className={kind}>
                              {mark}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </LessonFrame>
      </section>
      <section className="block">
        <h2>足し算の回数</h2>
        <p className="note">あと600円、100円刻み。総当たりはそれまでの組み合わせ全部に、DPはメモの数だけ足します。</p>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>商品の数</th>
                <th>総当たりの足し算</th>
                <th>DPの足し算</th>
                <th>ひとこと</th>
              </tr>
            </thead>
            <tbody>
              {compareRows.map((row) => (
                <tr key={row[0]}>
                  {row.map((cell, index) => (
                    <td key={index}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="block">
        <h2>貪欲法と動的計画法の見分け</h2>
        <ol>
          <li>今の一番いい選択が、あとの選択肢を潰さない？ 潰さないなら貪欲法でいい。</li>
          <li>大きい問題の答えを、小さい問題の答えから作れる？ 作れるなら動的計画法。</li>
          <li>一番の答えが必要？ だいたいでいい？ だいたいでいいなら、貪欲法も現実的。</li>
        </ol>
        <div className="flow">
          <div className="flow-box">
            <b>問い①</b> 今の一番いい選択が、あとの選択肢を潰さない？（小さい反例を探してみる）
          </div>
          <div className="flow-split">
            <div>
              <p className="flow-arrow">↓ 潰さないと言える</p>
              <div className="flow-box ok">
                <b>貪欲法</b>でいい。速くて簡単。例: 試食ブースを終わるのが早い順に回る
              </div>
            </div>
            <div>
              <p className="flow-arrow">↓ 反例がすぐ作れる</p>
              <div className="flow-box">
                <b>問い②</b> 大きい問題の答えを、小さい問題の答えから作れる？
              </div>
              <div className="flow-split">
                <div>
                  <p className="flow-arrow">↓ はい</p>
                  <div className="flow-box info">
                    <b>動的計画法</b>。例: 送料の買い足し
                  </div>
                </div>
                <div>
                  <p className="flow-arrow">↓ いいえ</p>
                  <div className="flow-box">小さければ総当たり、大きければ別の工夫</div>
                </div>
              </div>
            </div>
          </div>
          <p className="flow-arrow">＋ どこでも確認</p>
          <div className="flow-box warn">
            <b>問い③</b> 一番の答えが必要？ だいたいでいい？ → だいたいでいいなら、貪欲も現実的
          </div>
        </div>
        <p>試食ブースは、終わるのが一番早いものから回ると、あとに残る時間が一番長くなります。早く終わるほど残り時間が増えるので、あとの選択肢を潰しません。送料の買い足しは逆で、高いものを先に取ると「400と200」の道が消えます。</p>
        <p className="note">問い①で「潰さない」と言える性質を貪欲選択性、問い②を最適部分構造、問い③の「だいたいでいい答え」を近似といいます。</p>
      </section>
    </>
  );
}
