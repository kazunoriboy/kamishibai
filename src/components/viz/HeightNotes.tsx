import { countRows, threeWayRows } from "../../lib/height-steps";

export function HeightNotes() {
  return (
    <>
      <section className="block">
        <h2>比較回数の目安</h2>
        <p className="note">選択ソートは並びによらず n(n−1)/2 回。マージソートとヒープソートの大きい人数は、乱数の種を固定した1例です。</p>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>人数</th>
                <th>選択ソート</th>
                <th>マージソート</th>
                <th>ヒープソート</th>
              </tr>
            </thead>
            <tbody>
              {countRows.map((row) => (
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
        <h2>3つのやり方</h2>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>やり方</th>
                <th>速さ</th>
                <th>追加の場所</th>
                <th>元の順</th>
                <th>向いているとき</th>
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
    </>
  );
}
