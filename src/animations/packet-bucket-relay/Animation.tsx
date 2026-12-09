import { MotionMark } from "../../components/MotionMark";
import { Stepper } from "../../components/Stepper";
import { usePanel } from "../../components/usePanel";
import { HOPS, NODE_X, NODE_Y, NODES, SEGMENTS, STEPS, TABLES, type Table } from "./data";

const ink = "#292c29";
const muted = "#6b6b6b";
const faint = "#8a8a8a";
const border = "#d8d8d8";
const line = "#b9b9b9";
const accent = "#d15a40";
const accentBg = "#f8ebe7";
const info = "#577c99";
const infoBg = "#e7eef3";
const warn = "#e0b54d";
const warnBg = "#f8efd4";
const subtle = "#f7f7f5";

function RoutingCard({ table, compact }: { table: Table; compact: boolean }) {
  return (
    <section className="relay-table">
      <h3>
        {table.owner}の経路表（{table.place}）
      </h3>
      <div className="table-wrap">
        <table className={compact ? "table relay-compact" : "table"}>
          <thead>
            <tr>
              <th>宛先ネットワーク</th>
              <th>ネクストホップ</th>
              <th>出力インタフェース</th>
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, index) => {
              const hit = index === table.hit;
              return (
                <tr key={row.dest} className={hit ? "row-current" : undefined}>
                  <td>
                    {hit ? <span className="relay-hit">▶ </span> : null}
                    {row.dest}
                  </td>
                  <td>{row.next}</td>
                  <td>{row.iface}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function Animation() {
  const panel = usePanel(STEPS.length, 2600);
  const step = Math.min(panel.step, STEPS.length - 1);
  const current = STEPS[step]!;
  const shown = current.owner === "全部" ? [TABLES.PC!, TABLES["ルータ1"]!, TABLES["ルータ2"]!] : [TABLES[current.owner]!];
  const compact = shown.length > 1;
  const macChanged = step === 4 || step === 6;
  const px = NODE_X[current.pkt] ?? NODE_X[0]!;

  return (
    <>
      <p>
        PCからWebサーバまで、パケットが隣の機器へ順に渡される様子を1手ずつ見ます。IPアドレスは最初から最後まで同じで、MACアドレスだけ、区間を渡るたびに付け替わります。
      </p>
      <div className="player">
        <MotionMark />
        <div className="step-copy" aria-live="polite">
          <p className="step-index">
            手順 {step + 1} / {STEPS.length}：{current.title}
          </p>
          <p className="step-explain">{current.body}</p>
          <p className="relay-why">
            <strong>なぜこの相手？ </strong>
            {current.why}
          </p>
        </div>
        <p className="note">※ アドレスは説明用の例です</p>
        <div className="diagram-scroll">
          <svg viewBox="0 0 1000 420" role="img" aria-label="パケットが隣の機器へ渡される図">
            {SEGMENTS.map((segment, index) => (
              <g key={segment.name}>
                <line
                  x1={NODE_X[index]! + 70}
                  y1={NODE_Y}
                  x2={NODE_X[index + 1]! - 70}
                  y2={NODE_Y}
                  stroke={line}
                  strokeWidth={3}
                />
                <text x={(NODE_X[index]! + NODE_X[index + 1]!) / 2} y={NODE_Y - 62} textAnchor="middle" fontSize={13} fill={muted}>
                  {segment.name}
                </text>
                <text x={(NODE_X[index]! + NODE_X[index + 1]!) / 2} y={NODE_Y - 45} textAnchor="middle" fontSize={12} fill={faint}>
                  {segment.net}
                </text>
              </g>
            ))}
            {NODES.map((node, index) => {
              const on = index === current.active;
              return (
                <g key={node.name}>
                  <rect
                    x={NODE_X[index]! - 70}
                    y={NODE_Y - 38}
                    width={140}
                    height={76}
                    rx={6}
                    fill={on ? accentBg : subtle}
                    stroke={on ? accent : border}
                    strokeWidth={on ? 2.5 : 1}
                  />
                  <text x={NODE_X[index]} y={NODE_Y - 12} textAnchor="middle" fontSize={16} fontWeight={700} fill={ink}>
                    {node.name}
                  </text>
                  <text x={NODE_X[index]} y={NODE_Y + 8} textAnchor="middle" fontSize={11} fill={muted}>
                    {node.l1}
                  </text>
                  <text x={NODE_X[index]} y={NODE_Y + 25} textAnchor="middle" fontSize={11} fill={faint}>
                    {node.l2}
                  </text>
                  <text x={NODE_X[index]} y={NODE_Y + 58} textAnchor="middle" fontSize={13} fontWeight={700} fill={ink}>
                    {node.loc1}
                  </text>
                  {node.loc2 ? (
                    <text x={NODE_X[index]} y={NODE_Y + 75} textAnchor="middle" fontSize={12} fill={muted}>
                      {node.loc2}
                    </text>
                  ) : null}
                </g>
              );
            })}
            {current.ask ? (
              <g>
                <path
                  d={`M ${NODE_X[current.ask.from]} ${NODE_Y + 88} Q ${(NODE_X[current.ask.from]! + NODE_X[current.ask.to]!) / 2} ${NODE_Y + 165} ${NODE_X[current.ask.to]} ${NODE_Y + 88}`}
                  fill="none"
                  stroke={warn}
                  strokeWidth={2}
                  strokeDasharray="6 5"
                />
                <text
                  x={(NODE_X[current.ask.from]! + NODE_X[current.ask.to]!) / 2}
                  y={NODE_Y + 168}
                  textAnchor="middle"
                  fontSize={13}
                  fontWeight={700}
                  fill={ink}
                >
                  {current.ask.text}
                </text>
              </g>
            ) : null}
            <g className="relay-packet" transform={`translate(${px} 0)`}>
              <rect x={-62} y={30} width={124} height={26} rx={5} fill={current.mac ? warnBg : subtle} stroke={current.mac ? warn : border} />
              <text x={0} y={48} textAnchor="middle" fontSize={12} fontWeight={700} fill={current.mac ? ink : faint}>
                {current.mac ? `MAC ${current.mac.src}→${current.mac.dst}` : "MAC（なし）"}
              </text>
              <rect x={-62} y={58} width={124} height={26} rx={5} fill={infoBg} stroke={info} />
              <text x={0} y={76} textAnchor="middle" fontSize={11} fontWeight={700} fill={ink}>
                IP .1.10→203.0.113.5
              </text>
              <line x1={0} y1={86} x2={0} y2={NODE_Y - 40} stroke={line} strokeWidth={1} strokeDasharray="2 3" />
            </g>
          </svg>
        </div>
        <div className="relay-layers">
          <section>
            <p className="note">
              <i className="chip-swatch is-cmp" /> データリンク層（MAC）・区間ごと
            </p>
            <p className="relay-value">
              {current.mac ? `${current.mac.src} → ${current.mac.dst}` : "―"}
              {macChanged ? <span className="relay-changed">付け替えた</span> : null}
            </p>
            <p className="note">{current.macNote}</p>
          </section>
          <section>
            <p className="note">
              <i className="chip-swatch is-move" /> ネットワーク層（IP）・エンドツーエンド
            </p>
            <p className="relay-value">192.168.1.10 → 203.0.113.5</p>
            <p className="note">最初から最後まで変わらない</p>
          </section>
        </div>
        <p className="relay-history">
          <span>MACの履歴：</span>
          {HOPS.map((hop, index) => (
            <span key={hop.mac} className={step >= hop.at ? "relay-hop on" : "relay-hop"}>
              {["①", "②", "③"][index]} {step >= hop.at ? hop.mac : "…"}
            </span>
          ))}
        </p>
        <section className="relay-routes">
          <h2>経路表（ルーティングテーブル）</h2>
          {compact ? <p className="note">到着：3台がそれぞれ使った行をまとめて表示しています</p> : null}
          {shown.map((table) => (
            <RoutingCard key={table.owner} table={table} compact={compact} />
          ))}
          <aside className="callout">
            <p className="callout-lead">経路表の読み方</p>
            <p>
              <span className="relay-hit">▶</span> 宛先203.0.113.5に当てはまる行（選ばれた行）
            </p>
            <p>
              <strong>最長一致：</strong>
              宛先に当てはまる行が複数あるときは、プレフィックスが最も長い行を使う。
            </p>
            <p>
              <strong>デフォルトルート 0.0.0.0/0：</strong>
              どの宛先にも当てはまるが最も短いので、ほかに一致がなければ使う「その他はこちら」の行。
            </p>
          </aside>
        </section>
        <Stepper
          step={step}
          count={STEPS.length}
          titles={STEPS.map((item) => item.title)}
          auto={panel.auto}
          speed={panel.speed}
          onPrev={panel.goPrev}
          onNext={panel.goNext}
          onReset={panel.reset}
          onAuto={panel.setAuto}
          onSelect={panel.setStep}
          onSpeed={panel.setSpeed}
        />
      </div>
    </>
  );
}
